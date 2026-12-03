// =============================================================================
// js/nucleo/seccion.js
// -----------------------------------------------------------------------------
// Pinta un capitulo de CONTEXTO. Desde la version "alternativas" (dic-2026)
// cada capitulo son DOS diapositivas que se recorren en vertical:
//
//   1 · CUBIERTA   la foto de epoca a sangre con duotono, y encima el acto,
//                  "Chapter 0X / 09", el titulo ingles grande, el nombre
//                  hawaiano, la entradilla y la frase de la foto. Credito.
//   2 · LO CLAVE   lo mas sorprendente del capitulo: la rueda 3D de
//                  cronologia si la tiene; si no, su escena animada. Al lado,
//                  una tira de 2-3 cifras con fuente corta, y el relevo
//                  "Next chapter" (en el ultimo, a la Alternativa 01).
//
// Fuera (siguen en el contenido, ya no se pintan): ficha, dossier, enlaces,
// bibliografia por seccion e infografia duplicada. El analisis completo vive
// en los modulos de contenido y en la bibliografia unificada.
//
// NO sabe nada de Hawaii. Todo el texto visible sale del modulo de contenido.
// La escena la monta el nucleo (app.js) dentro del hueco que deja aqui.
// =============================================================================

import FUENTES from '../../contenido/fuentes.js';
import GLOSARIO from '../../contenido/glosario.js';
import { FOTOS } from '../../contenido/fotos.js';
import { ANILLOS } from '../../contenido/anillos.js';
import { ACTO_POR_MOKU } from '../../contenido/manifiesto.js';
import { ALTERNATIVAS } from '../../contenido/alternativas.js';

/* --- Texto ---------------------------------------------------------------- */

/** Escapa SIEMPRE antes de formatear. */
function escapar(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * El mini formateador. Soporta, y nada mas:
 *   **negrita**  *cursiva*  [texto](url)  [[clave-de-fuente]]  {{termino}}
 * Las claves de fuente se convierten en un superindice numerado; los terminos
 * entre llaves, en una palabra glosada desde el glosario.
 */
export function formatear(s, refs = []) {
  let t = escapar(s);

  t = t.replace(/\[\[([^\]]+)\]\]/g, (_, clave) => {
    const k = clave.trim();
    const f = FUENTES[k];
    let i = refs.indexOf(k);
    if (i === -1) { refs.push(k); i = refs.length - 1; }
    const rotulo = f ? tituloCorto(f) : k;
    return `<sup class="nota-ref" title="${escapar(rotulo)}">${i + 1}</sup>`;
  });

  t = t.replace(/\{\{([^}]+)\}\}/g, (_, term) => {
    const k = term.trim();
    const g = GLOSARIO[k];
    const glosa = g ? (g.glosa || g.definicion || '') : '';
    return glosa
      ? `<span class="haw haw-glosa" tabindex="0" role="note" aria-label="${escapar(k + ': ' + glosa)}">${escapar(k)}<span class="haw-globo">${escapar(glosa)}</span></span>`
      : `<span class="haw">${escapar(k)}</span>`;
  });

  t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  return t;
}

function tituloCorto(f) {
  const a = f.autor || f.institucion || '';
  const y = f.anio || f.ano || '';
  const t = f.titulo || '';
  return [a, y ? `(${y})` : '', t].filter(Boolean).join(' ');
}

/** La fuente en una linea: el titulo del documento (en ingles, que es como
    estan escritos) recortado, y el anio. Sin entrada, la clave tal cual. */
function fuenteBreve(clave) {
  const f = FUENTES[clave];
  // Clave aun sin entrada en fuentes.js (pendiente de consolidar, ver
  // herramientas/fuentes-pendientes.md): se ensena tal cual, sin inventar.
  if (!f) return `<code class="clave__pendiente" title="Entry pending consolidation in the bibliography">${escapar(clave)}</code>`;
  let t = String(f.titulo || f.institucion || f.autor || clave);
  if (t.length > 58) t = t.slice(0, 56).replace(/[\s,;:·]+\S*$/, '') + '…';
  const y = f.anio || f.ano || '';
  return escapar(y ? `${t}, ${y}` : t);
}

function el(tag, clase, html) {
  const n = document.createElement(tag);
  if (clase) n.className = clase;
  if (html != null) n.innerHTML = html;
  return n;
}

const dos = (n) => String(n).padStart(2, '0');

/* --- Diapositiva 1: la cubierta ------------------------------------------- */

function cubierta(datos, total) {
  const acto = ACTO_POR_MOKU.get(datos.moku);
  const f = FOTOS[datos.id];
  const d = diapo('portada', 'cubierta');

  if (f) {
    const fondo = el('div', 'cubierta__fondo');
    fondo.style.setProperty('--enfoque', f.enfoque || '50% 45%');
    fondo.innerHTML = `
      <img class="cubierta__img${f.encaje === 'contain' ? ' cubierta__img--entera' : ''}"
           src="${f.src}" alt="${escapar(f.alt)}" decoding="async">
      ${f.encaje === 'contain' ? `<img class="cubierta__eco" src="${f.src}" alt="" aria-hidden="true" decoding="async">` : ''}
      <div class="cubierta__duo" aria-hidden="true"></div>
      <div class="cubierta__luz" aria-hidden="true"></div>
      <div class="cubierta__velo" aria-hidden="true"></div>
      <div class="cubierta__grano" aria-hidden="true"></div>`;
    d.insertBefore(fondo, d.firstChild);
  }

  const c = d.querySelector('.diapo__centro');
  const cab = el('header', 'cubierta__texto');

  const meta = el('p', 'cubierta__meta');
  if (acto) {
    meta.innerHTML =
      `<span class="cubierta__acto" style="--acto-color:var(${acto.color})"><b>Act ${escapar(acto.n)}</b> · ${escapar(acto.titulo)}</span>`;
  }
  meta.innerHTML += `<span class="cubierta__n">Chapter ${dos(datos.n)} <i>/</i> ${dos(total)}</span>`;
  cab.appendChild(meta);

  const h1 = el('h1', 'cubierta__titulo');
  h1.textContent = datos.tituloEn || datos.titulo || '';
  cab.appendChild(h1);

  if (datos.titulo) {
    cab.appendChild(el('p', 'cubierta__haw', `<span class="haw">${escapar(datos.titulo)}</span>`));
  }
  if (datos.entradilla) {
    cab.appendChild(el('p', 'cubierta__entradilla', formatear(datos.entradilla, [])));
  }
  if (f && f.frase) {
    const q = el('blockquote', 'cubierta__frase');
    q.appendChild(el('p', null, escapar(f.frase)));
    cab.appendChild(q);
  }
  c.appendChild(cab);

  if (f) {
    const pie = el('p', 'cubierta__credito', f.credito);
    if (f.nota) pie.title = f.nota;
    d.appendChild(pie);
  }

  // La invitacion a bajar: una linea que respira, no un boton mas.
  const baja = el('p', 'cubierta__baja', '<span>Scroll</span><i aria-hidden="true"></i>');
  baja.setAttribute('aria-hidden', 'true');
  d.appendChild(baja);
  return d;
}

/* --- Diapositiva 2: lo mas sorprendente ----------------------------------- */

/** Elige 2-3 cifras: las que el contenido marca en `clave` (indices), o las
    primeras de confianza alta. Nunca inventa: solo filtra las que hay. */
function cifrasClave(datos) {
  const todas = Array.isArray(datos.cifras) ? datos.cifras.filter((c) => c && c.valor != null) : [];
  if (Array.isArray(datos.clave) && datos.clave.length) {
    const elegidas = datos.clave.map((i) => datos.cifras[i]).filter((c) => c && c.valor != null);
    if (elegidas.length) return elegidas.slice(0, 3);
  }
  const altas = todas.filter((c) => c.confianza === 'alta');
  return (altas.length >= 2 ? altas : todas).slice(0, 3);
}

/** El nivel de confianza del contenido viene en espanol; en pantalla, ingles. */
const CONFIANZA = {
  media: 'confidence: medium',
  baja: 'confidence: low',
  propia: 'our own calculation'
};

/* Las 2-3 cifras clave en un solo hueco: una a la vista, las otras como
   fichas para pulsar, y avanzan solas cada 4,5 s mientras la diapositiva
   esta activa (se paran con el raton encima). Compacto: el panel lateral ya
   no se desplaza. */
function tiraCifras(lista) {
  const caja = el('div', 'clave__cifras');
  const fichas = el('div', 'clave__fichas');
  fichas.setAttribute('role', 'tablist');
  fichas.setAttribute('aria-label', 'Key figures');
  const vistas = el('div', 'clave__vistas');
  const valor = (c) => `${escapar(c.valor)}${c.unidad ? ` <small>${escapar(c.unidad)}</small>` : ''}`;
  const items = lista.map((c) => {
    const b = el('button', 'clave__ficha');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.innerHTML = valor(c);
    fichas.appendChild(b);
    const v = el('div', 'clave__cifra');
    v.setAttribute('role', 'tabpanel');
    v.innerHTML =
      `<span class="clave__valor">${valor(c)}</span>` +
      (c.etiqueta ? `<span class="clave__etiqueta">${formatear(c.etiqueta, [])}</span>` : '') +
      (c.fuente ? `<span class="clave__fuente">Source · ${fuenteBreve(c.fuente)}${c.confianza && c.confianza !== 'alta' ? ` · <em>${escapar(CONFIANZA[c.confianza] || c.confianza)}</em>` : ''}</span>` : '');
    vistas.appendChild(v);
    return { b, v };
  });
  let i = 0, quieto = false;
  const ver = (k) => {
    i = (k + items.length) % items.length;
    items.forEach((it, j) => {
      const si = j === i;
      it.b.classList.toggle('clave__ficha--activa', si);
      it.b.setAttribute('aria-selected', String(si));
      it.v.classList.toggle('clave__cifra--activa', si);
      it.v.hidden = !si;
    });
  };
  items.forEach((it, j) => it.b.addEventListener('click', () => { ver(j); quieto = true; }));
  caja.addEventListener('pointerenter', () => { quieto = true; });
  caja.addEventListener('pointerleave', () => { quieto = false; });
  ver(0);
  if (items.length > 1) {
    const reloj = setInterval(() => {
      if (!caja.isConnected) { clearInterval(reloj); return; }
      if (quieto || document.hidden || !caja.closest('.diapo--activa')) return;
      ver(i + 1);
    }, 4500);
    caja.appendChild(fichas);
  }
  caja.appendChild(vistas);
  return caja;
}

function relevo(datos, orden) {
  const idx = orden.findIndex((s) => s.id === datos.id);
  const luego = idx !== -1 && idx < orden.length - 1 ? orden[idx + 1] : null;
  const a = el('a', 'relevo-cap');
  if (luego) {
    a.href = `#/${luego.id}`;
    a.style.setProperty('--isla', `var(--isla-${luego.isla || 'kahoolawe'})`);
    a.style.setProperty('--isla-t', `var(--isla-${luego.isla || 'kahoolawe'}-t)`);
    a.innerHTML =
      `<span class="relevo-cap__eti">Next chapter</span>` +
      `<span class="relevo-cap__tit">${dos(luego.n)} · ${escapar(luego.tituloEn || luego.titulo)}</span>` +
      `<span class="relevo-cap__haw haw">${escapar(luego.titulo)}</span>` +
      `<span class="relevo-cap__flecha" aria-hidden="true">↓</span>`;
    return a;
  }
  // El ultimo capitulo de contexto entrega el relato a las alternativas.
  const alt = ALTERNATIVAS[0];
  a.href = `#/alt/${alt ? alt.id : ''}`;
  a.classList.add('relevo-cap--alt');
  if (alt) a.style.setProperty('--sol', `var(${alt.tono})`);
  a.innerHTML =
    `<span class="relevo-cap__eti">Act IV · The alternatives</span>` +
    `<span class="relevo-cap__tit">Alternative ${escapar(alt ? alt.n : '01')} · ${escapar(alt ? alt.nombre : '')}</span>` +
    `<span class="relevo-cap__haw">${escapar(alt ? alt.lema : '')}</span>` +
    `<span class="relevo-cap__sol" aria-hidden="true"></span>`;
  return a;
}

function clave(datos, orden) {
  const d = diapo('', 'clave');
  const c = d.querySelector('.diapo__centro');
  c.classList.add('clave');

  /* La figura: la rueda si la hay (es lo que mas impresiona), si no la
     escena animada. Nunca las dos: la rueda ya cuenta el tiempo. */
  const anillo = ANILLOS[datos.id];
  let hueco = null;
  const fig = el('div', 'clave__figura');
  if (anillo) {
    d.dataset.diapo = 'anillo';
    d.classList.add('diapo--anillo');
    const f = el('figure', 'lamina-anillo');
    f.dataset.anillo = datos.id;
    f.innerHTML = `
      <figcaption class="anillo-cab">
        <h2 class="anillo-cab__titulo">${escapar(anillo.titulo)}</h2>
        ${anillo.nota ? `<p class="anillo-cab__nota">${escapar(anillo.nota)}</p>` : ''}
      </figcaption>
      <div class="anillo" role="group" aria-roledescription="3D carousel"
           aria-label="${escapar(anillo.titulo)}"></div>`;
    fig.appendChild(f);
  } else {
    d.dataset.diapo = 'escena';
    d.classList.add('diapo--escena');
    hueco = el('div', 'escena');
    hueco.dataset.escena = datos.escena || '';
    fig.appendChild(hueco);
  }

  /* La columna de datos: titulo corto, las cifras y el relevo. */
  const lado = el('aside', 'clave__lado');
  lado.appendChild(el('p', 'clave__kicker',
    `<span>${dos(datos.n)}</span> What stands out`));
  if (datos.destacado && datos.destacado.cita) {
    const q = el('blockquote', 'clave__cita');
    q.appendChild(el('p', null, formatear(datos.destacado.cita, [])));
    if (datos.destacado.atribucion) q.appendChild(el('cite', null, formatear(datos.destacado.atribucion, [])));
    lado.appendChild(q);
  }
  const cifras = cifrasClave(datos);
  if (cifras.length) lado.appendChild(tiraCifras(cifras));
  // el relevo al siguiente capitulo ya no va aqui: lo dice la etiqueta corta
  // junto a la flecha de bajar (app.js, #flecha-sig), sin repetirse

  c.appendChild(fig);
  c.appendChild(lado);
  return { diapo: d, hueco };
}

function diapo(clave, variante) {
  const s = document.createElement('section');
  s.className = 'diapo' + (variante ? ` diapo--${variante}` : '');
  if (clave) s.dataset.diapo = clave;
  s.tabIndex = -1;
  s.appendChild(el('div', 'diapo__centro'));
  return s;
}

/* --- API ------------------------------------------------------------------ */

/**
 * Construye el DOM de un capitulo de contexto.
 *
 * @param {object} datos  el modulo de contenido de la seccion
 * @param {object} op     { porId: Map, secciones: [] }
 * @returns {{elemento: HTMLElement, hueco: HTMLElement|null}}
 *          `hueco` es el <div> vacio donde el nucleo monta la escena; null si
 *          el capitulo ensena su rueda en vez de la escena.
 */
export function construirSeccion(datos, op = {}) {
  const orden = op.secciones || [];
  const total = orden.length || 9;

  const sec = el('article', 'seccion seccion--vertical');
  sec.id = `sec-${datos.id}`;
  sec.dataset.seccion = datos.id;
  sec.dataset.isla = datos.isla || '';
  sec.dataset.moku = datos.moku || '';
  sec.style.setProperty('--isla', `var(--isla-${datos.isla || 'niihau'})`);
  sec.style.setProperty('--isla-d', `var(--isla-${datos.isla || 'niihau'}-d)`);
  sec.style.setProperty('--isla-t', `var(--isla-${datos.isla || 'niihau'}-t)`);
  const acto = ACTO_POR_MOKU.get(datos.moku);
  if (acto) sec.style.setProperty('--acto-color', `var(${acto.color})`);

  const pista = el('div', 'pista pista--vertical');
  pista.appendChild(cubierta(datos, total));
  const k = clave(datos, orden);
  pista.appendChild(k.diapo);
  sec.appendChild(pista);

  return { elemento: sec, hueco: k.hueco };
}

/** (Compatibilidad: el pase antiguo repartia bloques en diapositivas.) */
export function agruparEnDiapositivas(sec) {
  const bloques = [...sec.children];
  if (!bloques.length) return;
  const pista = el('div', 'pista');
  const d = diapo('datos', 'datos');
  for (const b of bloques) d.firstChild.appendChild(b);
  pista.appendChild(d);
  sec.appendChild(pista);
}

export default { construirSeccion, formatear, agruparEnDiapositivas };
