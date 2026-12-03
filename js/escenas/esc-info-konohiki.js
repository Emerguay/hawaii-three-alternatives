// =============================================================================
// js/escenas/esc-info-konohiki.js  ·  infografia compacta del capitulo 06 (dic-2026)
// -----------------------------------------------------------------------------
// UNA IDEA: "quien decide" no es el Estado. Un bipartito de diecisiete actores
// contra cuatro recursos (tierra, agua, zonificacion, suelo militar). Al entrar,
// todas las cintas salen del Estado (lo que supone un lector europeo) y luego
// migran a su actor real con el peso que les da el grupo: las mas gruesas
// acaban en los grandes propietarios y en defensa federal. Debajo, la silla
// vacia del Banco Mundial y el FMI, con lineas fantasma que no llegan a nada.
//
// INTERACCIONES
//   1. Conmutador "lo que se supone / lo que dicen los expedientes" (anima).
//   2. Pasar o pulsar un actor, una cinta o un recurso: resalta y abre su
//      ficha a la derecha (quien propone, aprueba, vigila; el expediente).
//   3. Tres hilos para seguir: la isla de un solo inversor, la silla vacia y
//      el sindicato que gana sin voto.
//
// REGLA: el grosor es codificacion cualitativa del grupo, NO una medicion. La
// leyenda va impresa siempre al pie de la ficha, junto al diagrama.
// Datos: SOLO escenaDatos y el bloque info del contenido. Ni un numero nuevo.
// ARCHIVO EN UTF-8. La ʻokina es U+02BB. No editar con PowerShell.
// =============================================================================

export const meta = { id: 'info-konohiki' };

// Semianchos no: anchos de trazo en px por peso (expedientes) y el uniforme
// del estado supuesto. Se reescalan si un puerto no tiene sitio.
const ANCHO = { 0: 1, 1: 2.2, 2: 4.4, 3: 7 };
const ANCHO_SUPUESTO = 2.4;
const HUECO = 1.2;

const NS = 'http://www.w3.org/2000/svg';

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function lerp(a, b, t) { return a + (b - a) * t; }
function suave(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

// Grupo de examen de cada actor, a partir de su categoriaExamen.
function grupoDe(a) {
  const c = String(a.categoriaExamen || '');
  if (c === 'government') return 'gobierno';
  if (c.indexOf('domestic interests: landowners') === 0) return 'interno';
  if (c.indexOf('foreign') === 0) return 'capital';
  return 'otros';
}

// Iconos pintados de los cuatro recursos (viewBox 0 0 48 48). Los colores van
// por clase en 22-info-konohiki.css: aqui no hay ni un color literal.
const ICONOS = {
  tierra: `
    <circle class="kh-i-sol" cx="33" cy="15" r="5"/>
    <path class="kh-i-monte2" d="M4 36 L17 20 L24 27 L31 18 L44 36 Z"/>
    <path class="kh-i-monte" d="M4 38 L14 28 L22 34 L30 26 L44 38 Z"/>
    <path class="kh-i-suelo" d="M4 38 H44 V42 H4 Z"/>`,
  agua: `
    <path class="kh-i-gota" d="M24 7 C24 7 13 20 13 27 a11 11 0 0 0 22 0 C35 20 24 7 24 7 Z"/>
    <path class="kh-i-brillo" d="M19 27 a5 5 0 0 0 5 5"/>
    <path class="kh-i-ola" d="M5 40 q4 -3 8 0 t8 0 t8 0 t8 0 t8 0"/>`,
  zonificacion: `
    <rect class="kh-i-z1" x="8" y="8" width="15" height="15" rx="2"/>
    <rect class="kh-i-z2" x="25" y="8" width="15" height="15" rx="2"/>
    <rect class="kh-i-z3" x="8" y="25" width="15" height="15" rx="2"/>
    <rect class="kh-i-z4" x="25" y="25" width="15" height="15" rx="2"/>
    <path class="kh-i-linde" d="M24 6 V42 M6 24 H42"/>`,
  'suelo-militar': `
    <path class="kh-i-terreno" d="M4 38 Q14 30 24 34 T44 32 V42 H4 Z"/>
    <circle class="kh-i-mira" cx="24" cy="21" r="11"/>
    <circle class="kh-i-mira" cx="24" cy="21" r="5"/>
    <path class="kh-i-mira" d="M24 6 V13 M24 29 V36 M9 21 H16 M32 21 H39"/>`
};

export function montar(el, datos, ctx) {
  const d = (datos && datos.escenaDatos) || {};
  const info = (datos && datos.info) || {};
  const reducido = !!(ctx && ctx.reducido);
  const anuncia = function (t) { try { if (ctx && ctx.anuncia) ctx.anuncia(t); } catch (e) { /* nada */ } };

  const recursos = Array.isArray(d.recursos) ? d.recursos : [];
  const actores = Array.isArray(d.actores) ? d.actores : [];
  const vinculos = Array.isArray(d.vinculos) ? d.vinculos : [];
  const leyenda = d.leyenda || {};
  const escala = Array.isArray(leyenda.escala) ? leyenda.escala : [];
  const rot = d.rotulos || {};
  const celdas = Array.isArray(rot.celdas) ? rot.celdas : [];
  const ausente = d.ausente || null;
  const anim = d.animacion || {};
  const cortos = info.cortos || {};
  const grupos = info.grupos || {};
  const modosTxt = info.modos || {};

  const iActor = new Map(actores.map(function (a, i) { return [a.id, i]; }));
  const iRecurso = new Map(recursos.map(function (r, i) { return [r.id, i]; }));
  const links = vinculos
    .filter(function (v) { return iActor.has(v.actor) && iRecurso.has(v.recurso); })
    .map(function (v, k) { return Object.assign({ k: k, ai: iActor.get(v.actor), ri: iRecurso.get(v.recurso) }, v); });
  const iEstado = iActor.has('estado') ? iActor.get('estado') : 0;
  const pesoMax = actores.map(function (a) {
    return links.reduce(function (m, l) { return l.actor === a.id ? Math.max(m, l.peso || 0) : m; }, 0);
  });
  const rotuloPeso = function (p) {
    const e = escala.find(function (x) { return x.peso === p; });
    return e ? e.rotulo : '';
  };
  const corto = function (a) { return cortos[a.id] || a.rotulo; };

  // ------------------------------------------------------------ el marcado
  let listaHtml = '';
  let grupoPrevio = '';
  actores.forEach(function (a, i) {
    const g = grupoDe(a);
    if (g !== grupoPrevio) {
      listaHtml += `<li class="kh__grupo kh__grupo--${g}" aria-hidden="true">${esc(grupos[g] || '')}</li>`;
      grupoPrevio = g;
    }
    listaHtml += `<li class="kh__fila" style="--i:${i}"><button type="button" class="kh__actor kh__actor--${g}${pesoMax[i] === 3 ? ' kh__actor--decide' : ''}" data-actor="${esc(a.id)}" aria-label="${esc(a.rotulo)}"><span class="kh__nombre">${esc(corto(a))}</span></button></li>`;
  });
  if (ausente) {
    listaHtml += `<li class="kh__grupo kh__grupo--fmi" aria-hidden="true">${esc(grupos.fmi || ausente.categoriaExamen || '')}</li>`;
    listaHtml += `<li class="kh__fila kh__fila--vacia" style="--i:${actores.length}"><button type="button" class="kh__actor kh__actor--vacio" data-fmi="1" aria-label="${esc(ausente.rotulo + ', ' + ausente.veredicto)}"><span class="kh__nombre">${esc(ausente.rotulo)}</span><span class="kh__sello">${esc(info.vacioCorto || ausente.veredicto || '')}</span></button></li>`;
  }

  const recursosHtml = recursos.map(function (r, i) {
    return `<button type="button" class="kh__recurso" data-recurso="${esc(r.id)}" style="--i:${i}">
      <svg class="kh__icono" viewBox="0 0 48 48" aria-hidden="true">${ICONOS[r.id] || ''}</svg>
      <span class="kh__rnombre">${esc(r.rotulo)}</span></button>`;
  }).join('');

  const escalaHtml = escala.map(function (e) {
    const w = ANCHO[e.peso] || 1;
    return `<li><svg viewBox="0 0 34 10" aria-hidden="true"><line class="kh__muestra kh__muestra--p${e.peso}" x1="2" y1="5" x2="32" y2="5" style="stroke-width:${w}"/></svg>${esc(e.rotulo)}</li>`;
  }).join('');

  el.innerHTML = `
  <div class="info info--konohiki">
    <header class="info__cabeza">
      <h2 class="info__titulo">${esc(info.titulo || datos.tituloEn || '')}</h2>
      <p class="info__lema">${esc(info.lema || '')}</p>
    </header>
    <div class="info__lienzo kh">
      <div class="kh__mapa">
        <div class="kh__modos" role="group" aria-label="${esc(rot.control || '')}">
          <button type="button" class="kh__modo" data-modo="supuesto" aria-pressed="false">${esc(modosTxt.supuesto || '')}</button>
          <button type="button" class="kh__modo" data-modo="archivo" aria-pressed="true">${esc(modosTxt.archivo || '')}</button>
          <span class="kh__modo-luz" aria-hidden="true"></span>
        </div>
        <div class="kh__red" role="img" aria-label="${esc(d.textoAlternativo || rot.diagrama || '')}">
          <svg class="kh__cintas" aria-hidden="true"><g class="kh__fantasmas"></g><g class="kh__trazos"></g><g class="kh__golpes"></g></svg>
          <ol class="kh__actores">${listaHtml}</ol>
          <div class="kh__recursos">${recursosHtml}</div>
        </div>
      </div>
      <aside class="kh__ficha" aria-live="polite">
        <div class="kh__cuerpo"></div>
        <div class="kh__leyenda">
          <p class="kh__ley-titulo">${esc(leyenda.titulo || '')}</p>
          <ul class="kh__escala">${escalaHtml}</ul>
          <p class="kh__ley-texto">${esc(leyenda.texto || '')}</p>
        </div>
      </aside>
    </div>
    <p class="info__pie" title="${esc(info.pie || '')}">${esc(info.pie || '')}</p>
  </div>`;

  const raiz = el.querySelector('.info--konohiki');
  const red = raiz.querySelector('.kh__red');
  const svg = raiz.querySelector('.kh__cintas');
  const gFant = svg.querySelector('.kh__fantasmas');
  const gTraz = svg.querySelector('.kh__trazos');
  const gGolpe = svg.querySelector('.kh__golpes');
  const cuerpo = raiz.querySelector('.kh__cuerpo');
  const botonesActor = Array.from(raiz.querySelectorAll('.kh__actor[data-actor]'));
  const botonFmi = raiz.querySelector('.kh__actor[data-fmi]');
  const botonesRec = Array.from(raiz.querySelectorAll('.kh__recurso'));
  const botonesModo = Array.from(raiz.querySelectorAll('.kh__modo'));

  // Un trazo visible y uno ancho e invisible (para acertar con el raton).
  const trazos = links.map(function (l) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('class', `kh__cinta kh__cinta--p${l.peso || 0}`);
    p.dataset.k = l.k;
    gTraz.appendChild(p);
    const h = document.createElementNS(NS, 'path');
    h.setAttribute('class', 'kh__golpe');
    h.dataset.k = l.k;
    gGolpe.appendChild(h);
    return { p: p, h: h };
  });
  const vacios = (ausente && Array.isArray(ausente.recursosVacios) ? ausente.recursosVacios : [])
    .filter(function (id) { return iRecurso.has(id); })
    .map(function (id) {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('class', 'kh__fantasma');
      gFant.appendChild(p);
      return { ri: iRecurso.get(id), p: p };
    });

  // ------------------------------------------------------------ geometria
  let geo = null;

  function apilar(lista, centro, anchoDe) {
    // lista ya ordenada; devuelve el centro de cada trazo en el puerto
    const total = lista.reduce(function (s, l) { return s + anchoDe(l); }, 0) + HUECO * Math.max(0, lista.length - 1);
    let y = centro - total / 2;
    const out = new Map();
    lista.forEach(function (l) {
      const w = anchoDe(l);
      out.set(l.k, y + w / 2);
      y += w + HUECO;
    });
    return out;
  }

  function medir() {
    const r = red.getBoundingClientRect();
    if (r.width < 10 || r.height < 10) { geo = null; return; }
    svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
    const yA = botonesActor.map(function (b) { const q = b.getBoundingClientRect(); return q.top - r.top + q.height / 2; });
    const altoFila = botonesActor.length ? botonesActor[0].getBoundingClientRect().height : 20;
    const xA = botonesActor.length ? botonesActor[0].getBoundingClientRect().right - r.left + 5 : 0;
    const iconos = botonesRec.map(function (b) { return b.querySelector('.kh__icono').getBoundingClientRect(); });
    const yR = iconos.map(function (q) { return q.top - r.top + q.height / 2; });
    const xR = iconos.map(function (q) { return q.left - r.left - 4; });
    const altoR = iconos.map(function (q) { return q.height; });

    // Escala: ningun puerto de recurso desborda su icono x1,6 ni una fila
    // de actor de mas de dos trazos se sale de su altura.
    let factor = 1;
    recursos.forEach(function (rr, ri) {
      const ls = links.filter(function (l) { return l.ri === ri; });
      const tot = ls.reduce(function (s, l) { return s + ANCHO[l.peso || 0]; }, 0) + HUECO * (ls.length - 1);
      const cabe = Math.max(altoR[ri] * 1.6, 30);
      if (tot > cabe) factor = Math.min(factor, cabe / tot);
    });
    actores.forEach(function (a, ai) {
      const ls = links.filter(function (l) { return l.ai === ai; });
      const tot = ls.reduce(function (s, l) { return s + ANCHO[l.peso || 0]; }, 0) + HUECO * (ls.length - 1);
      if (tot > altoFila * 1.1) factor = Math.min(factor, (altoFila * 1.1) / tot);
    });
    const wF = function (l) { return ANCHO[l.peso || 0] * factor; };
    const wA = function () { return ANCHO_SUPUESTO * Math.min(1, factor * 1.1); };

    // Puertos de origen en los expedientes: por actor, ordenados por recurso.
    const sF = new Map();
    actores.forEach(function (a, ai) {
      const ls = links.filter(function (l) { return l.ai === ai; }).sort(function (x, y) { return x.ri - y.ri; });
      apilar(ls, yA[ai], wF).forEach(function (v, k) { sF.set(k, v); });
    });
    // Puerto de origen supuesto: todo sale del Estado, ordenado por recurso.
    const todos = links.slice().sort(function (x, y) { return (x.ri - y.ri) || (x.ai - y.ai); });
    const sA = apilar(todos, yA[iEstado], wA);
    // Puertos de destino, ordenados por actor.
    const tF = new Map(), tA = new Map();
    recursos.forEach(function (rr, ri) {
      const ls = links.filter(function (l) { return l.ri === ri; }).sort(function (x, y) { return x.ai - y.ai; });
      apilar(ls, yR[ri], wF).forEach(function (v, k) { tF.set(k, v); });
      apilar(ls, yR[ri], wA).forEach(function (v, k) { tA.set(k, v); });
    });
    const fila = raiz.querySelector('.kh__actor--vacio');
    let fmi = null;
    if (fila) {
      const q = fila.getBoundingClientRect();
      fmi = { x: q.right - r.left + 5, y: q.top - r.top + q.height / 2 };
    }
    geo = { xA: xA, xR: xR, yR: yR, sF: sF, sA: sA, tF: tF, tA: tA, wF: wF, wA: wA, fmi: fmi };
  }

  function curva(x0, y0, x1, y1) {
    const cx = x0 + (x1 - x0) * 0.52;
    return `M${x0.toFixed(1)} ${y0.toFixed(1)} C${cx.toFixed(1)} ${y0.toFixed(1)} ${cx.toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }

  let m = reducido ? 1 : 0;        // 0 supuesto, 1 expedientes
  let opac = reducido ? 1 : 0;     // entrada de las cintas
  function dibujar() {
    if (!geo) return;
    const t = suave(m);
    links.forEach(function (l, i) {
      const y0 = lerp(geo.sA.get(l.k), geo.sF.get(l.k), t);
      const y1 = lerp(geo.tA.get(l.k), geo.tF.get(l.k), t);
      const w = lerp(geo.wA(l), geo.wF(l), t);
      const dd = curva(geo.xA, y0, geo.xR[l.ri], y1);
      trazos[i].p.setAttribute('d', dd);
      trazos[i].p.style.strokeWidth = w.toFixed(2);
      trazos[i].h.setAttribute('d', dd);
    });
    if (geo.fmi) {
      vacios.forEach(function (v) {
        v.p.setAttribute('d', curva(geo.fmi.x, geo.fmi.y, geo.xR[v.ri], geo.yR[v.ri] + 6));
      });
    }
    raiz.classList.toggle('kh--supuesto', t < 0.5);
    svg.style.opacity = opac.toFixed(3);
  }

  // ------------------------------------------------------------ resaltado
  function resaltar(f) {
    // f: { actor, recurso, k, fmi } o null
    raiz.classList.toggle('kh--foco', !!f);
    links.forEach(function (l, i) {
      const on = !!f && ((f.actor != null && l.actor === f.actor) || (f.recurso != null && l.recurso === f.recurso) || (f.k != null && l.k === f.k));
      trazos[i].p.classList.toggle('es-foco', on);
    });
    vacios.forEach(function (v) { v.p.classList.toggle('es-foco', !!(f && f.fmi)); });
    const activos = new Set(), recAct = new Set();
    if (f) {
      links.forEach(function (l) {
        const on = (f.actor != null && l.actor === f.actor) || (f.recurso != null && l.recurso === f.recurso) || (f.k != null && l.k === f.k);
        if (on) { activos.add(l.actor); recAct.add(l.recurso); }
      });
      if (f.fmi && ausente) (ausente.recursosVacios || []).forEach(function (id) { recAct.add(id); });
    }
    botonesActor.forEach(function (b) { b.classList.toggle('es-foco', activos.has(b.dataset.actor)); });
    if (botonFmi) botonFmi.classList.toggle('es-foco', !!(f && f.fmi));
    botonesRec.forEach(function (b) { b.classList.toggle('es-foco', recAct.has(b.dataset.recurso)); });
  }
  let fijo = null;   // seleccion fija (clic)
  function soltarHover() { resaltar(fijo); }

  // ------------------------------------------------------------ la ficha
  function pips(p) {
    return `<span class="kh__peso" aria-label="${esc(rotuloPeso(p))}">${[1, 2, 3].map(function (n) { return `<i class="${n <= p ? 'on' : ''}"></i>`; }).join('')}</span>`;
  }
  const cerrar = `<button type="button" class="kh__cerrar" data-volver="1" aria-label="${esc(info.volver || '')}" title="${esc(info.volver || '')}">×</button>`;

  function fichaLectura() {
    const enArchivo = modo === 'archivo';
    const hilos = (info.hilos || []).map(function (h) {
      return `<button type="button" class="kh__hilo" data-hilo="${esc(h.id)}">${esc(h.rotulo)}</button>`;
    }).join('');
    // Quien sale de verdad: en el supuesto, solo el Estado; en los
    // expedientes, los actores con al menos un vinculo de peso 3.
    const salen = enArchivo
      ? actores.filter(function (a, i) { return pesoMax[i] === 3; })
      : actores.filter(function (a, i) { return i === iEstado; });
    const chips = salen.map(function (a) {
      return `<button type="button" class="kh__sale kh__sale--${grupoDe(a)}" data-actor="${esc(a.id)}">${esc(corto(a))}</button>`;
    }).join('');
    cuerpo.innerHTML = `
      <div class="kh__lectura">
        <div class="kh__titular"><p class="kh__kicker">${esc(enArchivo ? modosTxt.archivo : modosTxt.supuesto)}</p>
        <p class="kh__frase">${esc(enArchivo ? anim.estadoFinal : anim.estadoInicial)}</p></div>
        <div class="kh__salen"><span class="kh__hilos-tit">${esc(enArchivo ? info.pesados : info.supuestoSale)}</span>${chips}</div>
        ${enArchivo && anim.rotuloFinal ? `<p class="kh__pregunta">${esc(anim.rotuloFinal)}</p>` : ''}
        <p class="kh__pista"><span class="kh__dedo" aria-hidden="true"></span>${esc(info.pista || '')}</p>
        <div class="kh__hilos"><span class="kh__hilos-tit">${esc(info.hilosTitulo || '')}</span>${hilos}</div>
      </div>`;
  }

  function fichaActor(id, kPref) {
    const a = actores[iActor.get(id)];
    if (!a) return;
    const ls = links.filter(function (l) { return l.actor === id; });
    let l = ls.find(function (x) { return x.k === kPref; }) || ls[0];
    if (!l) return;
    const rec = recursos[l.ri];
    // Fila del vinculo: el recurso (o pestanas si hay varios), el peso y su rotulo.
    const recHtml = ls.length > 1
      ? `<span class="kh__pestanas" role="tablist">${ls.map(function (x) {
        return `<button type="button" role="tab" class="kh__pest" data-actor-k="${x.k}" aria-selected="${x.k === l.k}">${esc(recursos[x.ri].rotulo)}</button>`;
      }).join('')}</span>`
      : `<span class="kh__vrec">${esc(rec.rotulo)}</span>`;
    const filas = celdas.map(function (c) {
      return `<div class="kh__celda"><dt>${esc(c.rotulo)}</dt><dd>${esc(l[c.clave] || '')}</dd></div>`;
    }).join('');
    const conf = rot.confianza || {};
    cuerpo.innerHTML = `
      <div class="kh__expediente kh__expediente--${grupoDe(a)}">
        ${cerrar}
        <p class="kh__kicker">${esc(a.categoriaExamen || '')}</p>
        <h3 class="kh__nombre-g">${esc(a.rotulo)}</h3>
        ${l.nota ? '' : `<p class="kh__resumen">${esc(a.resumen || '')}</p>`}
        <div class="kh__vinculo">${recHtml}${pips(l.peso || 0)}<span class="kh__vrot">${esc(rotuloPeso(l.peso || 0))}</span></div>
        <dl class="kh__celdas">${filas}</dl>
        ${l.nota ? `<p class="kh__nota">${esc(l.nota)}</p>` : ''}
        <button type="button" class="kh__archivo" data-abre="1" aria-expanded="false" title="${esc(l.expediente || '')}"><span class="kh__archivo-txt"><b>${esc(rot.expediente || '')}.</b> ${esc(l.expediente || '')}</span></button>
        <p class="kh__conf">${esc(conf.titulo || '')}: <b>${esc(conf[l.confianza] || l.confianza || '')}</b></p>
      </div>`;
    anuncia(a.rotulo + '. ' + (rec.rotulo || '') + ', ' + rotuloPeso(l.peso || 0));
    return l;
  }

  function fichaRecurso(id) {
    const r = recursos[iRecurso.get(id)];
    if (!r) return;
    const ls = links.filter(function (l) { return l.recurso === id; })
      .sort(function (x, y) { return (y.peso - x.peso) || (x.ai - y.ai); });
    const lista = ls.map(function (l) {
      const a = actores[l.ai];
      return `<li><button type="button" class="kh__quien" data-actor-k="${l.k}">${pips(l.peso || 0)}<span>${esc(corto(a))}</span></button></li>`;
    }).join('');
    const vac = ausente && (ausente.recursosVacios || []).indexOf(id) >= 0
      ? `<li><button type="button" class="kh__quien kh__quien--vacio" data-fmi="1">${pips(0)}<span>${esc(ausente.rotulo)}</span></button></li>` : '';
    cuerpo.innerHTML = `
      <div class="kh__expediente kh__expediente--recurso">
        ${cerrar}
        <div class="kh__rcab"><svg class="kh__icono kh__icono--g" viewBox="0 0 48 48" aria-hidden="true">${ICONOS[r.id] || ''}</svg>
        <div><p class="kh__kicker">${esc(info.recursoTitulo || '')}</p><h3 class="kh__nombre-g">${esc(r.rotulo)}</h3></div></div>
        <p class="kh__resumen">${esc(r.nota || '')}</p>
        <ul class="kh__quienes">${lista}${vac}</ul>
      </div>`;
    anuncia(r.rotulo + '. ' + (r.nota || ''));
  }

  function fichaFmi() {
    if (!ausente) return;
    cuerpo.innerHTML = `
      <div class="kh__expediente kh__expediente--fmi">
        ${cerrar}
        <p class="kh__kicker">${esc(rot.categoria || '')}: ${esc(ausente.categoriaExamen || '')}</p>
        <h3 class="kh__nombre-g">${esc(ausente.rotulo)}</h3>
        <p class="kh__estampa">${esc(ausente.veredicto || '')}</p>
        <p class="kh__resumen kh__resumen--largo">${esc(ausente.texto || '')}</p>
        <p class="kh__nota kh__nota--grupo">${esc(ausente.nota || '')}</p>
      </div>`;
    anuncia(ausente.rotulo + '. ' + (ausente.veredicto || ''));
  }

  function seleccionar(s) {
    fijo = s;
    botonesActor.forEach(function (b) { b.classList.toggle('es-activo', !!(s && s.actor === b.dataset.actor)); });
    if (botonFmi) botonFmi.classList.toggle('es-activo', !!(s && s.fmi));
    botonesRec.forEach(function (b) { b.classList.toggle('es-activo', !!(s && s.recurso === b.dataset.recurso && s.actor == null)); });
    if (!s) fichaLectura();
    else if (s.fmi) fichaFmi();
    else if (s.actor) {
      const l = fichaActor(s.actor, s.k);
      if (l) { s.k = null; }
    } else if (s.recurso) fichaRecurso(s.recurso);
    resaltar(s);
    cuerpo.classList.remove('kh__cuerpo--entra');
    void cuerpo.offsetWidth;
    if (!reducido) cuerpo.classList.add('kh__cuerpo--entra');
  }

  function porK(k) { return links.find(function (l) { return l.k === Number(k); }); }

  // ------------------------------------------------------------ modos
  let modo = 'archivo';
  let objetivo = 1;
  let quitarRaf = null;
  function paso(dt) {
    const v = Math.min(1, (dt || 16) / 260);
    m += (objetivo - m) * v;
    if (Math.abs(objetivo - m) < 0.002) {
      m = objetivo;
      dibujar();
      if (quitarRaf) { quitarRaf(); quitarRaf = null; }
      return;
    }
    dibujar();
  }
  function ponerModo(nuevo, animar) {
    modo = nuevo;
    objetivo = nuevo === 'archivo' ? 1 : 0;
    botonesModo.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.modo === nuevo)); });
    raiz.dataset.modo = nuevo;
    if (!fijo) fichaLectura();
    if (!animar || reducido || !ctx || !ctx.raf) { m = objetivo; dibujar(); return; }
    if (!quitarRaf) quitarRaf = ctx.raf(paso);
  }

  // ------------------------------------------------------------ eventos
  function alClic(ev) {
    const t = ev.target.closest('button');
    if (!t || !raiz.contains(t)) return;
    if (t.dataset.modo) { ponerModo(t.dataset.modo, true); anuncia(t.textContent); return; }
    if (t.dataset.volver) { seleccionar(null); return; }
    if (t.dataset.abre) {
      const abierto = t.getAttribute('aria-expanded') === 'true';
      t.setAttribute('aria-expanded', String(!abierto));
      return;
    }
    if (t.dataset.hilo) {
      if (t.dataset.hilo === 'fmi') seleccionar({ fmi: true });
      else seleccionar({ actor: t.dataset.hilo });
      return;
    }
    if (t.dataset.fmi) { seleccionar(fijo && fijo.fmi ? null : { fmi: true }); return; }
    if (t.dataset.actorK != null && t.dataset.actorK !== '') {
      const l = porK(t.dataset.actorK);
      if (l) seleccionar({ actor: l.actor, k: l.k });
      return;
    }
    if (t.dataset.actor) {
      seleccionar(fijo && fijo.actor === t.dataset.actor ? null : { actor: t.dataset.actor });
      return;
    }
    if (t.dataset.recurso) {
      seleccionar(fijo && fijo.recurso === t.dataset.recurso && fijo.actor == null ? null : { recurso: t.dataset.recurso });
    }
  }
  function alEncima(ev) {
    const t = ev.target;
    if (t.classList && t.classList.contains('kh__golpe')) {
      const l = porK(t.dataset.k);
      if (l) resaltar({ k: l.k });
      return;
    }
    const b = t.closest && t.closest('.kh__actor, .kh__recurso');
    if (!b || !red.contains(b)) return;
    if (b.dataset.fmi) resaltar({ fmi: true });
    else if (b.dataset.actor) resaltar({ actor: b.dataset.actor });
    else if (b.dataset.recurso) resaltar({ recurso: b.dataset.recurso });
  }
  function alSalir(ev) {
    const t = ev.target;
    if ((t.classList && t.classList.contains('kh__golpe')) || (t.closest && t.closest('.kh__actor, .kh__recurso'))) soltarHover();
  }
  function alClicCinta(ev) {
    const t = ev.target;
    if (!t.classList || !t.classList.contains('kh__golpe')) return;
    const l = porK(t.dataset.k);
    if (l) seleccionar({ actor: l.actor, k: l.k });
  }
  raiz.addEventListener('click', alClic);
  svg.addEventListener('click', alClicCinta);
  red.addEventListener('pointerover', alEncima);
  red.addEventListener('pointerout', alSalir);
  red.addEventListener('focusin', alEncima);
  red.addEventListener('focusout', alSalir);

  let ro = null;
  if (typeof ResizeObserver === 'function') {
    ro = new ResizeObserver(function () { medir(); dibujar(); });
    ro.observe(red);
  }
  medir();
  fichaLectura();
  raiz.dataset.modo = 'archivo';
  dibujar();

  // Entrada: primero aparecen las cintas saliendo del Estado, luego migran.
  if (ctx && typeof ctx.alProgreso === 'function') {
    ctx.alProgreso(function (p) {
      if (reducido || p >= 1) {
        if (modo === 'archivo' && !quitarRaf) m = 1;
        opac = 1;
        raiz.classList.add('kh--dentro');
        if (!geo) medir();
        dibujar();
        return;
      }
      if (p <= 0) {
        if (quitarRaf) { quitarRaf(); quitarRaf = null; }
        modo = 'archivo'; objetivo = 1;
        botonesModo.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.modo === 'archivo')); });
        raiz.dataset.modo = 'archivo';
        m = 0; opac = 0;
        raiz.classList.remove('kh--dentro');
        if (!fijo) fichaLectura();
        medir(); dibujar();
        return;
      }
      raiz.classList.add('kh--dentro');
      opac = suave(p / 0.25);
      if (modo === 'archivo' && !quitarRaf) m = suave((p - 0.38) / 0.55);
      if (!geo) medir();
      dibujar();
    });
  } else {
    m = 1; opac = 1; raiz.classList.add('kh--dentro'); dibujar();
  }

  return {
    destruir() {
      if (quitarRaf) { try { quitarRaf(); } catch (e) { /* nada */ } quitarRaf = null; }
      if (ro) ro.disconnect();
      raiz.removeEventListener('click', alClic);
      svg.removeEventListener('click', alClicCinta);
      red.removeEventListener('pointerover', alEncima);
      red.removeEventListener('pointerout', alSalir);
      red.removeEventListener('focusin', alEncima);
      red.removeEventListener('focusout', alSalir);
      el.innerHTML = '';
    }
  };
}
