// =============================================================================
// js/nucleo/bibliografia-overlay.js
// -----------------------------------------------------------------------------
// LA BIBLIOGRAFIA COMO VELO. Las secciones ya no imprimen fuentes: todas viven
// aqui, en un overlay a pantalla completa que se abre desde un boton tenue de
// la portada (abajo a la derecha, a la izquierda de los mandos +/-/casa).
//
// CONTRATO (app.js lo cablea):
//   montarBotonBibliografia(document.body)  crea el boton; solo se ve con
//                                           body[data-estado="nube"] (CSS)
//   abrirBibliografiaOverlay(grupoId?)      abre el velo, opcionalmente en un
//                                           grupo ('kahoolawe', 'kai', ...)
//
// DATOS
//   - Alternativas: ALTERNATIVAS[].fuentes, objetos completos {autor, anio,
//     titulo, donde, url, consultado}. Tambien se acepta una clave de FUENTES
//     (string) o un objeto {clave}. Si la lista esta vacia el grupo se pinta
//     igual, con una nota honesta.
//   - Capitulos: SECCIONES del manifiesto, con las claves [[...]] y
//     cifras[].fuente, barridas con la MISMA logica que bibliografia.js
//     (textosCitables / clavesDe), resueltas contra contenido/fuentes.js.
//
// Dos vistas: "By chapter" (grupos en orden del relato, citas en orden de
// aparicion) y "A to Z" (fuentes unicas, cada una con los capitulos que la
// citan). Filtro de busqueda sin tildes ni ʻokina, contador vivo, Escape /
// X / clic fuera para cerrar, foco atrapado mientras esta abierto.
// =============================================================================

import FUENTES from '../../contenido/fuentes.js';
import * as MAN from '../../contenido/manifiesto.js';
import * as ALT from '../../contenido/alternativas.js';

// --- utilidades --------------------------------------------------------------

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Minusculas, sin diacriticos, sin ʻokina ni apostrofos: para buscar. */
function norma(s) {
  return String(s == null ? '' : s)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[ʻ‘’']/g, '')
    .toLowerCase();
}

const MESES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function fecha(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '').trim());
  if (!m) return String(iso || '');
  return `${Number(m[3])} ${MESES[Number(m[2]) - 1]} ${m[1]}`;
}

function anfitrion(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return 'source'; }
}

const TIPOS = {
  libro: 'Book', capitulo: 'Chapter', articulo: 'Article', ley: 'Law',
  reglamento: 'Regulation', informe: 'Report', pagina: 'Web page', dato: 'Dataset',
  prensa: 'Press', archivo: 'Archive', grabacion: 'Recording',
  diccionario: 'Dictionary', mapa: 'Map', curso: 'Course'
};

// --- recoleccion de claves (misma logica que bibliografia.js) ---------------

function textosCitables(s) {
  const t = [];
  if (s.entradilla) t.push(s.entradilla);
  if (s.ficha) for (const k of ['who', 'where', 'how', 'why']) if (s.ficha[k]) t.push(s.ficha[k]);
  if (Array.isArray(s.texto)) t.push(...s.texto);
  if (s.destacado) {
    if (s.destacado.cita) t.push(s.destacado.cita);
    if (s.destacado.atribucion) t.push(s.destacado.atribucion);
  }
  if (Array.isArray(s.cifras)) for (const c of s.cifras) if (c && c.etiqueta) t.push(c.etiqueta);
  if (s.vinculo) {
    if (s.vinculo.texto) t.push(s.vinculo.texto);
    if (Array.isArray(s.vinculo.iniciativas)) t.push(...s.vinculo.iniciativas);
  }
  return t;
}

function clavesDe(datos) {
  const vistos = new Set();
  const orden = [];
  const mete = (k) => {
    k = String(k || '').trim();
    if (k && !vistos.has(k)) { vistos.add(k); orden.push(k); }
  };
  for (const texto of textosCitables(datos)) {
    for (const m of String(texto).matchAll(/\[\[([^\]]+)\]\]/g)) mete(m[1]);
  }
  if (Array.isArray(datos.cifras)) {
    for (const c of datos.cifras) if (c && c.fuente) mete(c.fuente);
  }
  return orden;
}

// --- referencias normalizadas -----------------------------------------------

/** Una clave de FUENTES -> referencia. */
function refDeClave(k) {
  if (k === 'calculo-propio') {
    return {
      uid: 'k:' + k, clave: k, propia: true,
      autor: 'The authors', anio: '2026',
      titulo: 'Our own arithmetic on the published figures cited alongside it',
      donde: 'This viewer', url: '', consultado: '', tipo: ''
    };
  }
  const f = FUENTES[k];
  if (!f) {
    return { uid: 'k:' + k, clave: k, pendiente: true, autor: '', anio: '', titulo: k, donde: '', url: '', consultado: '', tipo: '' };
  }
  return {
    uid: 'k:' + k, clave: k,
    autor: f.autor || f.institucion || '',
    anio: f.anio || f.ano || '',
    titulo: f.titulo || k,
    donde: f.donde || '',
    url: f.url || '',
    consultado: f.consultado || '',
    tipo: f.tipo || ''
  };
}

/** Una entrada de alternativas[].fuentes (objeto, clave o {clave}). */
function refDeObjeto(o) {
  if (typeof o === 'string') return refDeClave(o);
  if (!o || typeof o !== 'object') return null;
  if (o.clave && !o.titulo) return refDeClave(o.clave);
  const autor = o.autor || o.institucion || '';
  const anio = o.anio || o.ano || '';
  const titulo = o.titulo || '';
  if (!autor && !titulo && !o.url) return null;
  return {
    uid: o.clave ? 'k:' + o.clave : 'o:' + norma(autor + '|' + anio + '|' + titulo + '|' + (o.url || '')),
    clave: o.clave || '',
    pendiente: !!o.pendiente,
    autor, anio, titulo: titulo || o.url,
    donde: o.donde || '', url: o.url || '', consultado: o.consultado || '', tipo: o.tipo || ''
  };
}

/** Construye la estructura completa: bloques (alternativas, actos) con grupos. */
function recolectar() {
  const ALTS = Array.isArray(ALT.ALTERNATIVAS) ? ALT.ALTERNATIVAS : [];
  const SECS = Array.isArray(MAN.SECCIONES) ? MAN.SECCIONES : [];
  const ACTOS = Array.isArray(MAN.ACTOS) ? MAN.ACTOS : [];
  const bloques = [];

  bloques.push({
    id: 'alternativas',
    kicker: 'The heart of this work',
    titulo: 'The three alternatives',
    sub: 'Alternatives to development, not development alternatives',
    grupos: ALTS.map((a) => ({
      id: a.id, tipo: 'alt',
      n: a.n || '',
      titulo: a.nombre || a.titulo || a.id,
      sub: a.titulo && a.titulo !== a.nombre ? a.titulo : (a.lugar || ''),
      href: '#/alt/' + a.id,
      enlace: 'Open the alternative',
      color: `var(${a.tono || '--sol-haena'})`,
      refs: (Array.isArray(a.fuentes) ? a.fuentes : []).map(refDeObjeto).filter(Boolean)
    }))
  });

  const grupoDeSeccion = (s) => ({
    id: s.id, tipo: 'cap',
    n: String(s.n == null ? '' : s.n).padStart(2, '0'),
    titulo: s.tituloEn || s.titulo || s.id,
    sub: s.tituloEn ? (s.titulo || '') : '',
    haw: !!s.tituloEn,
    href: '#/' + s.id,
    enlace: 'Open the chapter',
    color: `var(--isla-${s.isla || 'kahoolawe'})`,
    refs: clavesDe(s).map(refDeClave)
  });

  const usados = new Set();
  for (const acto of ACTOS) {
    const propias = SECS.filter((s) => s.moku === acto.moku);
    if (!propias.length) continue;
    propias.forEach((s) => usados.add(s.id));
    bloques.push({
      id: 'acto-' + acto.moku,
      kicker: `Act ${acto.n}${acto.anios ? ' · ' + acto.anios : ''}`,
      titulo: acto.titulo || acto.sub || '',
      sub: acto.sub || '',
      color: acto.color ? `var(${acto.color})` : '',
      grupos: propias.map(grupoDeSeccion)
    });
  }
  const sueltas = SECS.filter((s) => !usados.has(s.id));
  if (sueltas.length) {
    bloques.push({
      id: 'acto-otros', kicker: 'Context', titulo: 'Further chapters', sub: '',
      grupos: sueltas.map(grupoDeSeccion)
    });
  }

  // Indice de fuentes unicas para la vista A to Z.
  const unicas = new Map();
  for (const b of bloques) {
    for (const g of b.grupos) {
      for (const r of g.refs) {
        r.busca = norma([r.autor, r.anio, r.titulo, r.donde, r.clave, TIPOS[r.tipo] || '', g.titulo, g.sub].join(' '));
        if (!unicas.has(r.uid)) unicas.set(r.uid, { ref: r, grupos: [] });
        const u = unicas.get(r.uid);
        if (!u.grupos.includes(g)) u.grupos.push(g);
      }
    }
  }
  return { bloques, unicas };
}

// --- pintado de una tarjeta -------------------------------------------------

function tarjetaHTML(r, i, citadoEn) {
  const clases = ['bov-ref'];
  if (r.pendiente) clases.push('bov-ref--pendiente');
  if (r.propia) clases.push('bov-ref--propia');
  const tipo = TIPOS[r.tipo];
  const meta = [];
  if (r.url) {
    meta.push(`<a class="bov-ref__enlace" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(anfitrion(r.url))}<span aria-hidden="true"> ↗</span></a>`);
  }
  if (r.consultado) meta.push(`<span class="bov-ref__fecha">accessed ${esc(fecha(r.consultado))}</span>`);
  if (r.pendiente) meta.push('<span class="bov-ref__aviso">entry pending consolidation</span>');

  const chips = citadoEn && citadoEn.length
    ? `<p class="bov-ref__citado"><span>Cited in</span> ${citadoEn.map((g) =>
        `<a href="${esc(g.href)}" class="bov-chip" style="--c:${g.color}">${g.n ? esc(g.n) + ' · ' : ''}${esc(g.titulo)}</a>`).join('')}</p>`
    : '';

  return `
    <li class="${clases.join(' ')}" style="--i:${Math.min(i, 18)}" data-busca="${esc(r.busca || '')}">
      <span class="bov-ref__n" aria-hidden="true">${i + 1}</span>
      <div class="bov-ref__cuerpo">
        <p class="bov-ref__cabeza">
          ${r.autor ? `<span class="bov-ref__autor">${esc(r.autor)}</span>` : ''}
          ${r.anio ? `<span class="bov-ref__anio">${esc(r.anio)}</span>` : ''}
          ${tipo ? `<span class="bov-ref__tipo">${esc(tipo)}</span>` : ''}
        </p>
        <p class="bov-ref__titulo">${r.pendiente ? `<code>${esc(r.clave)}</code>` : `<cite>${esc(r.titulo)}</cite>`}</p>
        ${r.donde ? `<p class="bov-ref__donde">${esc(r.donde)}</p>` : ''}
        ${meta.length ? `<p class="bov-ref__meta">${meta.join('<span class="bov-sep" aria-hidden="true">·</span>')}</p>` : ''}
        ${chips}
      </div>
    </li>`;
}

// --- el sol pequeno de las alternativas (SVG sin atributo transform) --------

function solSVG(color) {
  let rayos = '';
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const x1 = 12 + Math.cos(a) * 7.2, y1 = 12 + Math.sin(a) * 7.2;
    const x2 = 12 + Math.cos(a) * 10.6, y2 = 12 + Math.sin(a) * 10.6;
    rayos += `<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}"/>`;
  }
  return `<svg class="bov-sol" viewBox="0 0 24 24" aria-hidden="true" style="--c:${color}">
    <g class="bov-sol__rayos">${rayos}</g><circle cx="12" cy="12" r="5.2"/></svg>`;
}

// --- estado del modulo -------------------------------------------------------

let datos = null;
let velo = null;
let boton = null;
let vista = 'capitulo';
let abierto = false;
let focoPrevio = null;
let espia = null;

function asegurarCSS() {
  // Si index.html no enlaza 19-biblio.css (o el empaquetador no lo metio),
  // se anade aqui. La marca --biblio-ov la define esa hoja.
  try {
    const v = getComputedStyle(document.documentElement).getPropertyValue('--biblio-ov');
    if (v && v.trim()) return;
    if (document.querySelector('link[href*="19-biblio"]')) return;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = './css/19-biblio.css';
    document.head.appendChild(l);
  } catch (e) { /* nada */ }
}

// --- el boton ------------------------------------------------------------------

export function montarBotonBibliografia(raiz = document.body) {
  asegurarCSS();
  if (boton && boton.isConnected) return boton;
  boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'biblio-boton';
  boton.setAttribute('aria-haspopup', 'dialog');
  boton.setAttribute('aria-label', 'Open the bibliography');
  boton.innerHTML = `
    <svg class="biblio-boton__libro" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3.5 5.5c3-.9 5.9-.6 8.5 1.1v12.6c-2.6-1.7-5.5-2-8.5-1.1z"/>
      <path d="M20.5 5.5c-3-.9-5.9-.6-8.5 1.1v12.6c2.6-1.7 5.5-2 8.5-1.1z"/>
    </svg>
    <span class="biblio-boton__texto">Bibliography</span>`;
  boton.addEventListener('click', () => abrirBibliografiaOverlay());
  raiz.appendChild(boton);
  return boton;
}

// --- el velo -------------------------------------------------------------------

function construirVelo() {
  datos = recolectar();
  velo = document.createElement('div');
  velo.className = 'bov';
  velo.hidden = true;
  velo.setAttribute('role', 'dialog');
  velo.setAttribute('aria-modal', 'true');
  velo.setAttribute('aria-labelledby', 'bov-titulo');

  const soles = (Array.isArray(ALT.ALTERNATIVAS) ? ALT.ALTERNATIVAS : [])
    .map((a) => solSVG(`var(${a.tono || '--sol-haena'})`)).join('');

  velo.innerHTML = `
  <div class="bov__hoja">
    <header class="bov__cabeza">
      <div class="bov__titular">
        <p class="bov__kicker"><span class="bov__soles">${soles}</span>Sources of this viewer</p>
        <h2 class="bov__titulo" id="bov-titulo">Bibliography</h2>
        <svg class="bov__ola" viewBox="0 0 320 14" preserveAspectRatio="none" aria-hidden="true">
          <path d="M2 8 C 22 1, 42 1, 62 8 S 102 15, 122 8 S 162 1, 182 8 S 222 15, 242 8 S 282 1, 318 7"/>
        </svg>
      </div>
      <div class="bov__mandos">
        <label class="bov__buscar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>
          <input type="search" placeholder="Search author, title, year, chapter" aria-label="Filter references" autocomplete="off" spellcheck="false">
        </label>
        <div class="bov__vistas" role="tablist" aria-label="Arrangement">
          <button type="button" role="tab" data-vista="capitulo" aria-selected="true">By chapter</button>
          <button type="button" role="tab" data-vista="az" aria-selected="false">A to Z</button>
        </div>
        <p class="bov__contador" aria-live="polite"></p>
      </div>
      <button type="button" class="bov__cerrar" aria-label="Close the bibliography">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </header>
    <div class="bov__cuerpo">
      <nav class="bov__indice" aria-label="Bibliography sections"></nav>
      <div class="bov__lista" tabindex="-1"></div>
    </div>
  </div>`;

  document.body.appendChild(velo);

  // Clic fuera de la hoja: cierra.
  velo.addEventListener('pointerdown', (e) => {
    if (e.target === velo) cerrarBibliografiaOverlay();
  });
  velo.querySelector('.bov__cerrar').addEventListener('click', cerrarBibliografiaOverlay);

  const campo = velo.querySelector('.bov__buscar input');
  campo.addEventListener('input', () => {
    filtrar(campo.value);
    velo.querySelector('.bov__lista').scrollTop = 0;
  });

  for (const b of velo.querySelectorAll('.bov__vistas button')) {
    b.addEventListener('click', () => {
      if (vista === b.dataset.vista) return;
      vista = b.dataset.vista;
      for (const o of velo.querySelectorAll('.bov__vistas button')) o.setAttribute('aria-selected', String(o === b));
      pintar();
      filtrar(campo.value);
    });
  }

  // Un enlace interno (capitulo o alternativa) cierra el velo y navega.
  velo.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#/"]');
    if (a) cerrarBibliografiaOverlay(true);
  });

  // Indice: salto suave al grupo.
  velo.querySelector('.bov__indice').addEventListener('click', (e) => {
    const a = e.target.closest('[data-ir]');
    if (!a) return;
    e.preventDefault();
    irA(a.dataset.ir);
  });

  pintar();
}

function pintar() {
  const lista = velo.querySelector('.bov__lista');
  const indice = velo.querySelector('.bov__indice');
  if (espia) { espia.disconnect(); espia = null; }

  if (vista === 'az') {
    const todas = [...datos.unicas.values()].sort((a, b) =>
      norma(a.ref.autor || a.ref.titulo).localeCompare(norma(b.ref.autor || b.ref.titulo)) ||
      String(a.ref.anio).localeCompare(String(b.ref.anio)));
    const porLetra = new Map();
    for (const u of todas) {
      let l = norma(u.ref.autor || u.ref.titulo).replace(/[^a-z0-9]/g, '').charAt(0).toUpperCase() || '#';
      if (/[0-9]/.test(l)) l = '#';
      if (!porLetra.has(l)) porLetra.set(l, []);
      porLetra.get(l).push(u);
    }
    let html = '';
    let nav = '<p class="bov-indice__rotulo">Index</p><ol class="bov-indice__letras">';
    for (const [l, us] of porLetra) {
      const id = 'bov-l-' + (l === '#' ? 'num' : l);
      nav += `<li><a href="#${id}" data-ir="${id}" class="bov-indice__letra">${esc(l)}</a></li>`;
      html += `<section class="bov-grupo bov-grupo--letra" id="${id}" data-grupo="${id}">
        <header class="bov-grupo__cab"><h3 class="bov-grupo__letra">${esc(l)}</h3></header>
        <ol class="bov-grupo__refs">${us.map((u, i) => tarjetaHTML(u.ref, i, u.grupos)).join('')}</ol>
      </section>`;
    }
    nav += '</ol>';
    indice.innerHTML = nav;
    lista.innerHTML = html + '<p class="bov__vacio" hidden></p>' + pieHTML();
  } else {
    let html = '';
    let nav = '';
    for (const b of datos.bloques) {
      nav += `<p class="bov-indice__rotulo"${b.color ? ` style="--c:${b.color}"` : ''}>${esc(b.kicker)}<span>${esc(b.titulo)}</span></p><ol class="bov-indice__grupos">`;
      html += `<div class="bov-bloque${b.id === 'alternativas' ? ' bov-bloque--alt' : ''}" data-bloque="${esc(b.id)}">
        <header class="bov-bloque__cab"${b.color ? ` style="--c:${b.color}"` : ''}>
          <p class="bov-bloque__kicker">${esc(b.kicker)}</p>
          <h3 class="bov-bloque__titulo">${esc(b.titulo)}</h3>
          ${b.sub && b.sub !== b.titulo ? `<p class="bov-bloque__sub">${esc(b.sub)}</p>` : ''}
        </header>`;
      for (const g of b.grupos) {
        const gid = 'bov-g-' + g.id;
        nav += `<li><a href="#${gid}" data-ir="${gid}" class="bov-indice__grupo" style="--c:${g.color}">
          ${g.tipo === 'alt' ? solSVG(g.color) : '<span class="bov-indice__punto" aria-hidden="true"></span>'}
          <span class="bov-indice__nombre"><span class="bov-indice__n">${esc(g.n)}</span> ${esc(g.titulo)}</span>
          <span class="bov-indice__cuenta" data-cuenta="${esc(g.id)}">${g.refs.length}</span></a></li>`;
        html += `<section class="bov-grupo bov-grupo--${g.tipo}" id="${gid}" data-grupo="${gid}" style="--c:${g.color}">
          <header class="bov-grupo__cab">
            ${g.tipo === 'alt' ? solSVG(g.color) : `<span class="bov-grupo__n">${esc(g.n)}</span>`}
            <div class="bov-grupo__nombres">
              <h4 class="bov-grupo__titulo">${g.tipo === 'alt' && g.n ? `<span class="bov-grupo__altn">${esc(g.n)}</span> ` : ''}${esc(g.titulo)}</h4>
              ${g.sub ? `<p class="bov-grupo__sub${g.haw ? ' haw' : ''}">${esc(g.sub)}</p>` : ''}
            </div>
            <a class="bov-grupo__abrir" href="${esc(g.href)}">${esc(g.enlace)} <span aria-hidden="true">→</span></a>
          </header>
          ${g.refs.length
            ? `<ol class="bov-grupo__refs">${g.refs.map((r, i) => tarjetaHTML(r, i)).join('')}</ol>`
            : `<p class="bov-grupo__nada">${g.tipo === 'alt'
                ? 'The sources for this alternative are being consolidated and will appear here.'
                : 'This chapter cites no sources.'}</p>`}
        </section>`;
      }
      nav += '</ol>';
      html += '</div>';
    }
    indice.innerHTML = nav;
    lista.innerHTML = html + '<p class="bov__vacio" hidden></p>' + pieHTML();
  }

  entrar(lista);
  vigilar();
}

function pieHTML() {
  return `<footer class="bov__pie">
    <p>Every source cited anywhere in this viewer, gathered in one place. Chapters list
    their sources in order of first appearance; image credits are printed on each image.</p>
  </footer>`;
}

/** Entrada escalonada: se pone la clase, y se quita en el siguiente cuadro. */
function entrar(lista) {
  const tarjetas = lista.querySelectorAll('.bov-ref, .bov-grupo__cab, .bov-bloque__cab');
  tarjetas.forEach((t) => t.classList.add('bov-entra'));
  const quitar = () => tarjetas.forEach((t) => t.classList.remove('bov-entra'));
  requestAnimationFrame(() => requestAnimationFrame(quitar));
  setTimeout(quitar, 120);   // por si rAF no corre (pestana oculta, captura)
}

/** Espia de desplazamiento: marca en el indice el grupo visible. */
function vigilar() {
  const lista = velo.querySelector('.bov__lista');
  if (!('IntersectionObserver' in window)) return;
  const enlaces = new Map([...velo.querySelectorAll('.bov__indice [data-ir]')].map((a) => [a.dataset.ir, a]));
  espia = new IntersectionObserver((entradas) => {
    for (const en of entradas) {
      if (!en.isIntersecting) continue;
      const a = enlaces.get(en.target.dataset.grupo);
      if (!a) continue;
      for (const o of enlaces.values()) o.classList.toggle('activo', o === a);
    }
  }, { root: lista, rootMargin: '-8% 0px -70% 0px' });
  lista.querySelectorAll('[data-grupo]').forEach((g) => espia.observe(g));
}

function irA(id) {
  const lista = velo.querySelector('.bov__lista');
  const g = velo.querySelector('#' + CSS.escape(id));
  if (!g) return;
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  lista.scrollTo({ top: g.offsetTop - 12, behavior: reducido ? 'auto' : 'smooth' });
  g.classList.remove('bov-grupo--destello');
  void g.offsetWidth;
  g.classList.add('bov-grupo--destello');
}

function filtrar(q) {
  const t = norma(q).trim();
  const palabras = t ? t.split(/\s+/) : [];
  let vistas = 0, total = 0;
  const unicasVistas = new Set();
  const pendientes = new Set();

  for (const g of velo.querySelectorAll('.bov-grupo')) {
    let enGrupo = 0;
    for (const li of g.querySelectorAll('.bov-ref')) {
      total++;
      const ok = palabras.every((p) => li.dataset.busca.includes(p));
      li.hidden = !ok;
      if (ok) { vistas++; enGrupo++; }
    }
    const conRefs = g.querySelector('.bov-ref');
    g.hidden = !!palabras.length && (!conRefs || enGrupo === 0);
    const cuenta = velo.querySelector(`[data-cuenta="${CSS.escape(g.id.replace(/^bov-g-/, ''))}"]`);
    if (cuenta) cuenta.textContent = palabras.length ? `${enGrupo}` : `${g.querySelectorAll('.bov-ref').length}`;
    const enlace = velo.querySelector(`.bov__indice [data-ir="${CSS.escape(g.id)}"]`);
    if (enlace) enlace.closest('li').classList.toggle('bov-indice--apagado', !!palabras.length && enGrupo === 0);
  }
  for (const b of velo.querySelectorAll('.bov-bloque')) {
    b.hidden = [...b.querySelectorAll('.bov-grupo')].every((g) => g.hidden);
  }
  for (const u of datos.unicas.values()) {
    if (u.ref.pendiente) pendientes.add(u.ref.uid);
    if (!palabras.length || palabras.every((p) => (u.ref.busca || '').includes(p))) unicasVistas.add(u.ref.uid);
  }

  const vacio = velo.querySelector('.bov__vacio');
  vacio.hidden = vistas > 0 || !palabras.length;
  vacio.textContent = `No reference matches “${q.trim()}”.`;

  const c = velo.querySelector('.bov__contador');
  const nUnicas = datos.unicas.size;
  const pend = pendientes.size
    ? ` <span class="bov__pend" title="Cited keys without a consolidated entry yet">${pendientes.size} pending</span>`
    : '';
  if (vista === 'az') {
    c.innerHTML = palabras.length
      ? `<strong>${unicasVistas.size}</strong> of ${nUnicas} sources${pend}`
      : `<strong>${nUnicas}</strong> sources${pend}`;
  } else {
    c.innerHTML = palabras.length
      ? `<strong>${vistas}</strong> of ${total} citations · ${unicasVistas.size} sources${pend}`
      : `<strong>${total}</strong> citations · ${nUnicas} unique sources${pend}`;
  }
}

// --- teclado y foco --------------------------------------------------------------

function alTeclado(e) {
  if (!abierto) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    cerrarBibliografiaOverlay();
    return;
  }
  if (e.key === '/' && document.activeElement && document.activeElement.tagName !== 'INPUT') {
    e.preventDefault();
    velo.querySelector('.bov__buscar input').focus();
    return;
  }
  if (e.key === 'Tab') {
    const focos = [...velo.querySelectorAll('a[href], button, input, [tabindex="0"]')]
      .filter((el) => !el.closest('[hidden]') && el.offsetParent !== null);
    if (!focos.length) return;
    const primero = focos[0], ultimo = focos[focos.length - 1];
    if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
  }
  // Las flechas del lector no deben pasar las diapositivas debajo del velo.
  if (['ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown'].includes(e.key) && document.activeElement.tagName !== 'INPUT') {
    e.stopPropagation();
  }
}

// --- abrir / cerrar ----------------------------------------------------------------

export function abrirBibliografiaOverlay(grupoId) {
  asegurarCSS();
  if (!velo) construirVelo();
  const yaAbierto = abierto;

  if (!yaAbierto) {
    focoPrevio = document.activeElement;
    // El velo nace del boton: el circulo de recorte parte de su centro.
    const r = boton && boton.isConnected && boton.offsetParent !== null ? boton.getBoundingClientRect() : null;
    const ox = r ? r.left + r.width / 2 : window.innerWidth - 80;
    const oy = r ? r.top + r.height / 2 : window.innerHeight - 40;
    velo.style.setProperty('--ox', ox + 'px');
    velo.style.setProperty('--oy', oy + 'px');

    velo.hidden = false;
    velo.classList.remove('bov--saliendo');
    document.documentElement.classList.add('bov-bloqueo');
    void velo.offsetWidth;
    velo.classList.add('bov--abierto');
    abierto = true;
    document.addEventListener('keydown', alTeclado, true);
    if (boton) boton.setAttribute('aria-expanded', 'true');

    const campo = velo.querySelector('.bov__buscar input');
    filtrar(campo.value);
    entrar(velo.querySelector('.bov__lista'));
    setTimeout(() => {
      const lista = velo.querySelector('.bov__lista');
      if (!grupoId) lista.focus({ preventScroll: true });
    }, 60);
  }

  if (grupoId) {
    if (vista !== 'capitulo') {
      vista = 'capitulo';
      for (const o of velo.querySelectorAll('.bov__vistas button')) o.setAttribute('aria-selected', String(o.dataset.vista === 'capitulo'));
      pintar();
      filtrar(velo.querySelector('.bov__buscar input').value);
    }
    setTimeout(() => irA('bov-g-' + grupoId), yaAbierto ? 0 : 380);
  } else if (!yaAbierto) {
    velo.querySelector('.bov__lista').scrollTop = 0;
  }
}

export function cerrarBibliografiaOverlay(sinFoco) {
  if (!velo || !abierto) return;
  abierto = false;
  document.removeEventListener('keydown', alTeclado, true);
  velo.classList.add('bov--saliendo');
  velo.classList.remove('bov--abierto');
  if (boton) boton.setAttribute('aria-expanded', 'false');
  const fin = () => {
    if (abierto) return;
    velo.hidden = true;
    velo.classList.remove('bov--saliendo');
    document.documentElement.classList.remove('bov-bloqueo');
  };
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(fin, reducido ? 0 : 460);
  if (sinFoco !== true && focoPrevio && focoPrevio.focus && focoPrevio.isConnected) {
    focoPrevio.focus({ preventScroll: true });
  }
}

export default { montarBotonBibliografia, abrirBibliografiaOverlay, cerrarBibliografiaOverlay };
