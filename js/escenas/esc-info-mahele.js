// =============================================================================
// js/escenas/esc-info-mahele.js  ·  infografia compacta del capitulo 04 (dic-2026)
// -----------------------------------------------------------------------------
// UNA IDEA: dos geometrias sobre la misma costa. Arriba, un abanico de cunas
// de ahupuaʻa que bajan de la cumbre al mar (wao nahele, wao kanaka, kahakai,
// kai), cruzadas por su kahawai y separadas por sus ahu. Un tirador lleva el
// ano a 1848: cada tramo de tierra se desprende y cae en una reticula de
// parcelas rectangulares, el color se drena al gris del dato ausente y el
// mar se queda donde estaba. Al soltar, la geometria vuelve despacio al
// ahupuaʻa (la unica animacion que se deshace sola: restitucion).
//
// Abajo, dos lecturas que reaccionan al mismo tirador:
//   - kuleana: la palabra que era a la vez derecho, deber y parcela; al
//     avanzar hacia 1848 se apagan sus acepciones de deber.
//   - la barra de la tenencia a mediados de los sesenta (Midkiff 1984); al
//     pasar el raton por un tramo, las parcelas del catastro se tinen en esa
//     proporcion (proporcion, no lugar: lo dice el pie).
//
// Interacciones: (1) tirador con retorno, (2) zonas, kahawai y ahu que se
// revelan al pasar, (3) tramos de la barra que tinen el catastro.
// Todo texto visible sale de datos (info, escenaDatos, destacado).
// ARCHIVO EN UTF-8. La ʻokina es U+02BB. No editar con PowerShell.
// =============================================================================

export const meta = { id: 'info-mahele' };

const NS = 'http://www.w3.org/2000/svg';

/* ---------------------------------------------------------------------------
   Geometria del abanico, en unidades del viewBox (1000 x 440)
   --------------------------------------------------------------------------- */
const VB_W = 1000;
const VB_H = 440;
const CX = 500;
const CY = -92;            // la cumbre queda justo encima del marco
const TH = 58;             // medio angulo del abanico, en grados
const N = 9;               // cunas (esquema, no recuento)
const HUECO = 0.55;        // grados de aire a cada lado: la linde
const BORDES = [96, 168, 236, 292, 344, 386];   // 5 filas de tierra
const FILA_ZONA = [0, 0, 1, 1, 2];               // fila -> estrato
const R_COSTA = 386;
const R_LAGUNA = 432;
const R_MAR = 540;
const ZONAS = ['wao-nahele', 'wao-kanaka', 'kahakai', 'kai'];

// Color base de cada fila: verde del bosque, tierra roja cultivada, arena.
const BASE_FILA = [
  'color-mix(in oklab, var(--verde-wao) 78%, var(--relieve-6))',
  'color-mix(in oklab, var(--verde-wao) 80%, var(--relieve-3))',
  'color-mix(in oklab, var(--tierra-roja) 72%, var(--arena-costa))',
  'color-mix(in oklab, var(--tierra-roja) 48%, var(--arena-costa))',
  'var(--arena-costa)'
];
// Tinte de cada tramo de la barra sobre las parcelas.
const TINTE = {
  estado: 'var(--acento-calido)',
  grandes18: 'var(--isla-maui-t)',
  grandes: 'var(--isla-maui)',
  resto: 'var(--isla-molokai)'
};
const GRIS = 'var(--isla-kahoolawe-d)';

// Catastro: reticula de 9 columnas por 5 filas.
const CEL_W = 70;
const CEL_H = 39;
const PASO_X = 82;
const PASO_Y = 48;
const X0 = (VB_W - (N * PASO_X - (PASO_X - CEL_W))) / 2;
const Y0 = 114;
const DESFASE = 0.7;       // mauka se fractura primero

function rad(g) { return g * Math.PI / 180; }
function lim(x) { return x < 0 ? 0 : (x > 1 ? 1 : x); }
function suave(x) { x = lim(x); return x * x * (3 - 2 * x); }
function salida(x) { x = lim(x); return 1 - Math.pow(1 - x, 3); }
function azar(k) { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function pt(r, gr) { return [CX + r * Math.sin(rad(gr)), CY + r * Math.cos(rad(gr))]; }
function f1(n) { return Math.round(n * 10) / 10; }

function el(tag, attrs, padre) {
  const n = document.createElementNS(NS, tag);
  if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (padre) padre.appendChild(n);
  return n;
}
function h(tag, clase, texto) {
  const n = document.createElement(tag);
  if (clase) n.className = clase;
  if (texto != null && texto !== '') n.textContent = String(texto);
  return n;
}
/** Sector anular (para el mar). */
function sector(r0, r1, a0, a1) {
  const p0 = pt(r0, a0), p1 = pt(r0, a1), p2 = pt(r1, a1), p3 = pt(r1, a0);
  return `M${f1(p0[0])},${f1(p0[1])} A${r0},${r0} 0 0 0 ${f1(p1[0])},${f1(p1[1])} L${f1(p2[0])},${f1(p2[1])} A${r1},${r1} 0 0 1 ${f1(p3[0])},${f1(p3[1])} Z`;
}

/* ---------------------------------------------------------------------------
   MONTAR
   --------------------------------------------------------------------------- */
export function montar(raizEl, datos, ctx) {
  const C = ctx || {};
  const reducido = !!C.reducido;
  const anuncia = typeof C.anuncia === 'function' ? C.anuncia : function () {};
  const D = (datos && datos.escenaDatos) || {};
  const A = D.ahupuaa || {};
  const K = D.kuleana || {};
  const F = D.fractura || {};
  const I = D.interfaz || {};
  const INFO = (datos && datos.info) || {};
  const estratos = Array.isArray(A.estratos) ? A.estratos : [];
  const quitar = [];
  let muerto = false;

  function on(n, ev, fn, op) { n.addEventListener(ev, fn, op); quitar.push(() => n.removeEventListener(ev, fn, op)); }

  /* ---- esqueleto ---------------------------------------------------------- */
  const raiz = h('div', 'info info--mahele');
  const cab = h('header', 'info__cabeza');
  cab.appendChild(h('h2', 'info__titulo', INFO.titulo || datos.titulo));
  if (INFO.lema) cab.appendChild(h('p', 'info__lema', INFO.lema));
  raiz.appendChild(cab);

  const lienzo = h('div', 'info__lienzo mh-lienzo');
  raiz.appendChild(lienzo);
  raiz.appendChild(h('p', 'info__pie', INFO.pie || I.esquemaAviso || ''));

  /* ---- la lamina: abanico + catastro --------------------------------------- */
  const lamina = h('div', 'mh-lamina');
  lienzo.appendChild(lamina);

  const svg = el('svg', {
    class: 'mh-svg', viewBox: `0 0 ${VB_W} ${VB_H}`, preserveAspectRatio: 'xMidYMid meet',
    role: 'img', 'aria-label': D.textoAlternativo || ''
  }, lamina);

  const defs = el('defs', null, svg);
  const sombra = el('filter', { id: 'mh-sombra', x: '-20%', y: '-20%', width: '140%', height: '160%' }, defs);
  el('feDropShadow', { dx: '0', dy: '5', stdDeviation: '4', 'flood-color': 'rgb(92,61,24)', 'flood-opacity': '0.28' }, sombra);
  const gradMar = el('radialGradient', { id: 'mh-mar', cx: String(CX), cy: String(CY), r: String(R_MAR), gradientUnits: 'userSpaceOnUse' }, defs);
  el('stop', { offset: String(R_COSTA / R_MAR), style: 'stop-color:var(--laguna)' }, gradMar);
  el('stop', { offset: String(R_LAGUNA / R_MAR), style: 'stop-color:var(--oceano)' }, gradMar);
  el('stop', { offset: '1', style: 'stop-color:var(--oceano-profundo)' }, gradMar);

  // Mascara que funde los extremos del mar con el papel.
  const gradBorde = el('linearGradient', { id: 'mh-borde-g', x1: '0', x2: '1', y1: '0', y2: '0' }, defs);
  [['0', '0'], ['0.09', '1'], ['0.91', '1'], ['1', '0']].forEach(([o, a]) => {
    el('stop', { offset: o, 'stop-color': 'white', 'stop-opacity': a }, gradBorde);
  });
  const mascara = el('mask', { id: 'mh-borde', maskUnits: 'userSpaceOnUse', x: '0', y: '0', width: String(VB_W), height: String(VB_H) }, defs);
  el('rect', { x: '0', y: '0', width: String(VB_W), height: String(VB_H), fill: 'url(#mh-borde-g)' }, mascara);

  // El mar: no se fractura. La tierra se va, la orilla se queda.
  const gMar = el('g', { class: 'mh-mar', mask: 'url(#mh-borde)' }, svg);
  const mar = el('path', { d: sector(R_COSTA - 2, R_MAR, -TH - 4, TH + 4), fill: 'url(#mh-mar)', class: 'mh-z', 'data-zona': 'kai' }, gMar);
  for (let k = 0; k < 5; k++) {   // el oleaje grabado, como en un atlas
    const r = R_LAGUNA + 14 + k * 19;
    const a = pt(r, -TH - 3), b = pt(r, TH + 3);
    el('path', { d: `M${f1(a[0])},${f1(a[1])} A${r},${r} 0 0 0 ${f1(b[0])},${f1(b[1])}`, class: 'mh-ola', 'stroke-dasharray': `${10 + k * 3} ${7 + k * 2}` }, gMar);
  }
  const ca = pt(R_COSTA, -TH - 4), cb = pt(R_COSTA, TH + 4);
  el('path', { d: `M${f1(ca[0])},${f1(ca[1])} A${R_COSTA},${R_COSTA} 0 0 0 ${f1(cb[0])},${f1(cb[1])}`, class: 'mh-espuma' }, gMar);

  // La cumbre.
  const cumbre = el('circle', { cx: CX, cy: CY, r: BORDES[0] - 1, class: 'mh-cumbre' }, svg);

  // Las cunas: cada una un <g> (para la entrada), con sus 5 parcelas.
  const gTierra = el('g', { class: 'mh-tierra' }, svg);
  const paso = (2 * TH) / N;
  const celdas = [];
  const cunas = [];
  // Reparto de duenos por proporcion (49 / 47 / 4 sobre 45 parcelas): 22, 21 (9 de ellas
  // para los 18 grandes, mas del 40 % de ese tramo) y 2. Orden barajado y fijo.
  const orden = [];
  for (let s = 0; s < N * 5; s++) orden.push(s);
  orden.sort((a, b) => azar(a + 7) - azar(b + 7));
  const dueno = new Array(N * 5);
  orden.forEach((s, k) => {
    dueno[s] = k < 22 ? 'estado' : (k < 31 ? 'grandes18' : (k < 43 ? 'grandes' : 'resto'));
  });

  for (let i = 0; i < N; i++) {
    const g = el('g', { class: 'mh-cuna' }, gTierra);
    cunas.push(g);
    const a0 = -TH + i * paso + HUECO;
    const a1 = -TH + (i + 1) * paso - HUECO;
    for (let j = 0; j < 5; j++) {
      const r0 = BORDES[j], r1 = BORDES[j + 1];
      const pa = [];
      for (let k = 0; k <= 4; k++) pa.push(pt(r0, a0 + (a1 - a0) * k / 4));
      for (let k = 4; k >= 0; k--) pa.push(pt(r1, a0 + (a1 - a0) * k / 4));
      // destino rectangular, girado un poco sobre su centro
      const s = i * 5 + j;
      const cx = X0 + i * PASO_X + CEL_W / 2 + (azar(s) - 0.5) * 8;
      const cy = Y0 + j * PASO_Y + CEL_H / 2 + (azar(s + 31) - 0.5) * 8;
      const giro = rad((azar(s + 57) - 0.5) * 9);
      const cs = Math.cos(giro), sn = Math.sin(giro);
      const pb = [];
      const loc = [];
      for (let k = 0; k <= 4; k++) loc.push([-CEL_W / 2 + CEL_W * k / 4, -CEL_H / 2]);
      for (let k = 4; k >= 0; k--) loc.push([-CEL_W / 2 + CEL_W * k / 4, CEL_H / 2]);
      loc.forEach(([x, y]) => pb.push([cx + x * cs - y * sn, cy + x * sn + y * cs]));
      const poly = el('polygon', { class: 'mh-celda mh-z', 'data-zona': ZONAS[FILA_ZONA[j]] }, g);
      celdas.push({ poly, pa, pb, j, s, base: BASE_FILA[j], dueno: dueno[s], ult: '' });
    }
  }

  // Curvas de nivel en el bosque: grabado fino que se apaga al fracturar.
  const gNivel = el('g', { class: 'mh-nivel' }, svg);
  [120, 146, 196, 216].forEach((r) => {
    const a = pt(r, -TH + 1), b = pt(r, TH - 1);
    el('path', { d: `M${f1(a[0])},${f1(a[1])} A${r},${r} 0 0 0 ${f1(b[0])},${f1(b[1])}` }, gNivel);
  });

  // Lindes entre cunas, en el color de la isla del capitulo.
  const gLindes = el('g', { class: 'mh-lindes' }, svg);
  for (let i = 1; i < N; i++) {
    const a = -TH + i * paso;
    const p0 = pt(BORDES[0], a), p1 = pt(R_COSTA - 16, a);
    el('line', { x1: f1(p0[0]), y1: f1(p0[1]), x2: f1(p1[0]), y2: f1(p1[1]) }, gLindes);
  }

  // Kahawai: uno por cuna, del bosque a la muliwai.
  const gRios = el('g', { class: 'mh-rios' }, svg);
  const rios = [];
  for (let i = 0; i < N; i++) {
    const mid = -TH + (i + 0.5) * paso;
    let d = '';
    for (let k = 0; k <= 24; k++) {
      const r = 104 + (R_COSTA + 16 - 104) * k / 24;
      const a = mid + 1.5 * Math.sin(r * 0.05 + i * 1.9) * (r / R_COSTA);
      const p = pt(r, a);
      d += (k ? ' L' : 'M') + f1(p[0]) + ',' + f1(p[1]);
    }
    const halo = el('path', { d, class: 'mh-rio-halo mh-z', 'data-zona': 'kahawai' }, gRios);
    const rio = el('path', { d, class: 'mh-rio mh-z', 'data-zona': 'kahawai' }, gRios);
    rios.push({ rio, halo, largo: 0 });
  }

  // Ahu: el mojon de piedras con la figura del puaʻa, en cada linde de costa.
  const gAhu = el('g', { class: 'mh-ahus' }, svg);
  // (se salta la linde central: alli van los rotulos de los estratos)
  const LINDE_ROT = Math.round(N / 2 - 0.5);
  for (let i = 1; i < N; i++) {
    if (i === LINDE_ROT) continue;
    const p = pt(R_COSTA - 7, -TH + i * paso);
    const g = el('g', { class: 'mh-ahu mh-z', 'data-zona': 'ahu', transform: `translate(${f1(p[0])},${f1(p[1])})` }, gAhu);
    el('circle', { r: '13', class: 'mh-ahu-diana' }, g);
    el('path', { d: 'M-7,4 L7,4 L4.5,-1 L-4.5,-1 Z M-4,-1.5 L4,-1.5 L2,-6 L-2,-6 Z' }, g);
    el('circle', { cx: '0', cy: '-8.6', r: '2.3' }, g);
  }

  // Rotulos de los estratos, sobre la linde central, con halo de papel.
  const gRot = el('g', { class: 'mh-rotulos' }, svg);
  const radiosRot = [(BORDES[0] + BORDES[2]) / 2 + 6, (BORDES[2] + BORDES[4]) / 2, (BORDES[4] + BORDES[5]) / 2 + 1, (R_COSTA + R_MAR) / 2 - 18];
  const rotulos = estratos.slice(0, 4).map((e, k) => {
    const p = pt(radiosRot[k], -paso / 2);
    const t = el('text', { x: f1(p[0]), y: f1(p[1] + 5), class: 'mh-rot mh-rot--' + k, 'text-anchor': 'middle' }, gRot);
    t.textContent = e.haw || '';
    return t;
  });

  // Eje mauka / makai, al margen derecho.
  let gEje = null;
  if (I.ejeMauka && I.ejeMakai) {
    gEje = el('g', { class: 'mh-eje' }, svg);
    el('line', { x1: '978', y1: '40', x2: '978', y2: '300' }, gEje);
    el('path', { d: 'M972,292 L978,304 L984,292' }, gEje);
    const tA = el('text', { x: '978', y: '28', 'text-anchor': 'middle' }, gEje); tA.textContent = I.ejeMauka;
    const tB = el('text', { x: '978', y: '322', 'text-anchor': 'middle' }, gEje); tB.textContent = I.ejeMakai;
  }

  /* ---- capas HTML sobre la lamina ----------------------------------------- */
  const ficha = h('div', 'mh-ficha');
  ficha.setAttribute('aria-live', 'polite');
  const fichaT = h('p', 'mh-ficha__t');
  const fichaG = h('p', 'mh-ficha__g');
  const invita = h('p', 'mh-ficha__invita', INFO.pistaTocar || '');
  invita.setAttribute('aria-hidden', 'true');
  ficha.append(fichaT, fichaG, invita);
  lamina.appendChild(ficha);

  const sello = h('div', 'mh-sello');
  sello.setAttribute('aria-hidden', 'true');
  sello.append(h('span', 'mh-sello__anio', F.anio || ''), h('span', 'mh-sello__rot', F.rotulo || ''));
  lamina.appendChild(sello);

  // El tirador, sobre el mar.
  const tir = h('div', 'mh-tirador');
  const extA = h('span', 'mh-tirador__ext', A.termino || '');
  const rango = document.createElement('input');
  rango.type = 'range'; rango.min = '0'; rango.max = '1000'; rango.step = '1'; rango.value = '0';
  rango.className = 'mh-rango';
  rango.setAttribute('aria-label', INFO.tirador || I.tiradorEtiqueta || '');
  const extB = h('span', 'mh-tirador__ext mh-tirador__ext--b', F.anio || '');
  const pista = h('span', 'mh-tirador__pista', INFO.pistaTirador || '');
  tir.append(extA, rango, extB, pista);
  lamina.appendChild(tir);


  /* ---- banda inferior: kuleana + la barra ---------------------------------- */
  const banda = h('div', 'mh-banda');
  lienzo.appendChild(banda);

  // kuleana
  const kCaja = h('section', 'mh-k');
  const kCab = h('p', 'mh-eti', INFO.kuleanaTitulo || '');
  const kPal = h('p', 'mh-k__palabra');
  kPal.append(h('span', null, K.termino || 'kuleana'), h('small', null, K.clase || ''));
  const kLista = h('p', 'mh-k__lista');
  const deber = new Set(INFO.kuleanaDeber || []);
  const propiedad = new Set(['title', 'property', 'estate', 'portion', 'claim', 'ownership', 'tenure']);
  const acepciones = String(K.glosa || '').split(';')[0].split(',').map((s) => s.trim()).filter(Boolean);
  acepciones.forEach((w, k) => {
    const s = h('span', 'mh-k__w' + (deber.has(w) ? ' mh-k__w--deber' : '') + (propiedad.has(w) ? ' mh-k__w--prop' : ''), w);
    s.style.setProperty('--i', k);
    kLista.appendChild(s);
  });
  const kRem = h('p', 'mh-k__remate');
  const kRemA = h('span', 'mh-k__antes', INFO.kuleanaRemate || K.remate || '');
  const kRemB = h('span', 'mh-k__despues', INFO.kuleanaDespues || '');
  kRem.append(kRemA, kRemB);
  kCaja.append(kCab, kPal, kLista, kRem);
  banda.appendChild(kCaja);

  // la barra de la tenencia
  const bCaja = h('section', 'mh-b');
  bCaja.appendChild(h('p', 'mh-eti', INFO.barraTitulo || I.resultadoTitulo || ''));
  const barra = h('div', 'mh-b__barra');
  barra.setAttribute('role', 'group');
  barra.setAttribute('aria-label', INFO.barraTitulo || '');
  const tramos = (INFO.barra || []).map((t) => {
    const b = h('button', 'mh-b__tramo mh-b__tramo--' + t.id);
    b.type = 'button';
    b.style.flexGrow = String(t.pct);
    b.dataset.id = t.id;
    b.setAttribute('aria-label', `${t.nombre}: ${t.rotulo}. ${t.nota}`);
    b.appendChild(h('span', 'mh-b__pct', t.rotulo));
    if (t.id === 'grandes') {
      const sub = h('span', 'mh-b__sub');
      sub.setAttribute('aria-hidden', 'true');
      b.appendChild(sub);
    }
    barra.appendChild(b);
    return { b, t };
  });
  bCaja.appendChild(barra);
  const llave = h('div', 'mh-b__llave');
  llave.setAttribute('aria-hidden', 'true');
  const tE = (INFO.barra || []).find((t) => t.id === 'estado');
  const tG = (INFO.barra || []).find((t) => t.id === 'grandes');
  const llE = h('span', 'mh-b__ll mh-b__ll--estado', tE ? tE.nombre : '');
  const llG = h('span', 'mh-b__ll mh-b__ll--grandes');
  llG.append(h('b', null, tG ? tG.nombre : ''), h('i', null, INFO.barraSub || ''));
  if (tE) llE.style.flexGrow = String(tE.pct);
  if (tG) llG.style.flexGrow = String(tG.pct + 4);
  llave.append(llE, llG);
  bCaja.appendChild(llave);
  const bNota = h('p', 'mh-b__nota', INFO.barraPista || '');
  bNota.setAttribute('aria-live', 'polite');
  bCaja.appendChild(bNota);
  banda.appendChild(bCaja);

  raizEl.appendChild(raiz);

  // Largo de cada rio, para dibujarlos al entrar.
  rios.forEach((r) => {
    try { r.largo = r.rio.getTotalLength(); } catch (e) { r.largo = 400; }
    r.rio.style.strokeDasharray = r.largo + ' ' + r.largo;
  });

  /* ---- estado ------------------------------------------------------------- */
  let t = 0;               // 0 ahupuaʻa, 1 catastro de 1848
  let entrada = reducido ? 1 : 0;
  let manual = false;
  let agarrado = false;
  let anim = null;         // {desde, hasta, dur, ac}
  let foco = '';           // zona bajo el raton
  let tinte = '';          // tramo de la barra bajo el raton
  let sucio = true;
  let dicho = 'base';

  function irA(hasta, dur) {
    if (reducido || dur <= 0) { anim = null; t = hasta; sucio = true; return; }
    anim = { desde: t, hasta, dur, ac: 0 };
  }

  /* ---- pintar ------------------------------------------------------------- */
  function pintar() {
    if (muerto) return;
    lienzo.style.setProperty('--t', t.toFixed(3));
    raiz.classList.toggle('mh--1848', t > 0.5);

    // entrada: las cunas aparecen de izquierda a derecha, los rios se dibujan
    for (let i = 0; i < N; i++) {
      const a = suave((entrada - i * 0.035) / 0.2);
      cunas[i].style.opacity = a.toFixed(3);
    }
    const dib = suave((entrada - 0.28) / 0.34);
    rios.forEach((r) => { r.rio.style.strokeDashoffset = (r.largo * (1 - dib)).toFixed(1); });

    const tintado = tinte ? (TINTE[tinte] ? tinte : '') : '';
    for (let c = 0; c < celdas.length; c++) {
      const cel = celdas[c];
      const u = (cel.j + 0.5) / 5;
      const e = salida(t * (1 + DESFASE) - u * DESFASE);
      const lev = Math.sin(Math.PI * e) * 22;
      let s = '';
      for (let k = 0; k < 10; k++) {
        const a = cel.pa[k], b = cel.pb[k];
        s += f1(a[0] + (b[0] - a[0]) * e) + ',' + f1(a[1] + (b[1] - a[1]) * e - lev) + ' ';
      }
      cel.poly.setAttribute('points', s);
      let destino = GRIS;
      if (tintado) {
        const coincide = cel.dueno === tintado || (tintado === 'grandes' && cel.dueno === 'grandes18');
        if (coincide) destino = TINTE[cel.dueno];
      }
      const pct = Math.round(e * (destino === GRIS ? 72 : 92));
      const fill = pct > 0 ? `color-mix(in oklab, ${cel.base}, ${destino} ${pct}%)` : cel.base;
      if (fill !== cel.ult) { cel.poly.style.fill = fill; cel.ult = fill; }
      cel.poly.style.strokeOpacity = (0.55 * e).toFixed(2);
    }
    gTierra.style.filter = t > 0.08 ? 'url(#mh-sombra)' : '';

    // lo que pertenece al ahupuaʻa se apaga con la fractura
    const resto = 1 - suave(t * 1.4);
    gLindes.style.opacity = (0.6 * resto).toFixed(3);
    gAhu.style.opacity = (resto * suave((entrada - 0.5) / 0.3)).toFixed(3);
    gRios.style.opacity = resto.toFixed(3);
    gNivel.style.opacity = (0.5 * resto).toFixed(3);
    cumbre.style.opacity = resto.toFixed(3);
    if (gEje) gEje.style.opacity = resto.toFixed(3);
    rotulos.forEach((r, k) => {
      const u = k / 3;
      r.style.opacity = (k === 3 ? 1 : (1 - suave(t * 1.9 - u * 0.6))) * suave((entrada - 0.4 - k * 0.06) / 0.25);
    });
    sello.style.opacity = suave((t - 0.25) / 0.5).toFixed(3);
    sello.style.translate = `0 ${((1 - suave((t - 0.25) / 0.5)) * 8).toFixed(1)}px`;
    invita.hidden = !!foco || t > 0.5;

    rango.value = String(Math.round(t * 1000));
    rango.style.setProperty('--v', (t * 100).toFixed(1) + '%');
    actualizarFicha();

    if (t > 0.92 && dicho !== 'f') { dicho = 'f'; anuncia((F.rotulo || '') + (F.anio ? ', ' + F.anio : '')); }
    else if (t < 0.04 && dicho !== 'base') { dicho = 'base'; anuncia(A.termino || ''); }
  }

  /* ---- la ficha de lectura (arriba a la izquierda) ------------------------ */
  const glosas = {};
  estratos.forEach((e) => { glosas[e.id] = { t: e.haw, g: e.glosa }; });
  if (A.transversal) glosas.kahawai = { t: A.transversal.haw, g: A.transversal.glosa };
  if (INFO.ahuGlosa) {
    const partes = INFO.ahuGlosa.split(': ');
    glosas.ahu = { t: partes[0], g: partes.slice(1).join(': ') };
  }
  let fichaUlt = '';
  function actualizarFicha() {
    let tt, gg;
    if (foco && glosas[foco]) { tt = glosas[foco].t; gg = glosas[foco].g; }
    else if (t > 0.5) { tt = (F.rotulo || '') + (F.anio ? ', ' + F.anio : ''); gg = String(F.texto || '').split('. ')[0] + '.'; }
    else { tt = A.termino || ''; gg = A.glosa || ''; }
    const k = tt + '|' + gg;
    if (k === fichaUlt) return;
    fichaUlt = k;
    fichaT.textContent = tt;
    fichaG.textContent = gg;
    ficha.classList.remove('mh-ficha--nueva');
    void ficha.offsetWidth;
    ficha.classList.add('mh-ficha--nueva');
  }

  /* ---- bucle -------------------------------------------------------------- */
  let quitarRaf = null;
  if (typeof C.raf === 'function') {
    quitarRaf = C.raf(function (_t, dt) {
      if (muerto) return;
      if (anim) {
        anim.ac += dt || 16;
        const x = lim(anim.ac / anim.dur);
        const f = anim.hasta < anim.desde ? suave(x) : salida(x);
        t = anim.desde + (anim.hasta - anim.desde) * f;
        if (x >= 1) anim = null;
        sucio = true;
      }
      if (sucio) { sucio = false; pintar(); }
    });
  }
  function pedir() { sucio = true; if (!quitarRaf) pintar(); }

  /* ---- interaccion 1: el tirador, que se deshace solo --------------------- */
  function alEntrada() {
    manual = true;
    anim = null;
    t = Number(rango.value) / 1000;
    pedir();
  }
  function agarrar() { manual = true; agarrado = true; anim = null; }
  function soltar() {
    if (!agarrado) return;
    agarrado = false;
    if (tinte) return;                 // la barra lo sostiene
    if (t > 0.001) irA(0, reducido ? 0 : 2400 * Math.max(0.4, t));
    pedir();
  }
  on(rango, 'input', alEntrada);
  on(rango, 'pointerdown', agarrar);
  on(rango, 'keydown', (e) => { if (e.key !== 'Tab') agarrar(); });
  on(rango, 'keyup', soltar);
  on(rango, 'blur', soltar);
  on(window, 'pointerup', soltar);
  on(window, 'pointercancel', soltar);

  /* ---- interaccion 2: zonas, kahawai y ahu -------------------------------- */
  function ponerFoco(z) {
    if (z === foco) return;
    foco = z;
    svg.classList.toggle('mh-svg--foco', !!z);
    svg.querySelectorAll('.mh-z').forEach((n) => {
      n.classList.toggle('es-foco', !!z && n.getAttribute('data-zona') === z);
    });
    if (z) manual = true;
    pedir();
  }
  on(svg, 'pointerover', (e) => {
    const n = e.target && e.target.closest ? e.target.closest('[data-zona]') : null;
    ponerFoco(n ? n.getAttribute('data-zona') : '');
  });
  on(svg, 'pointerleave', () => ponerFoco(''));

  /* ---- interaccion 3: la barra tine el catastro --------------------------- */
  function ponerTinte(id) {
    if (id === tinte) return;
    tinte = id;
    manual = true;
    tramos.forEach(({ b, t: tr }) => b.classList.toggle('es-activo', tr.id === id));
    bCaja.classList.toggle('mh-b--activa', !!id);
    const tr = (INFO.barra || []).find((x) => x.id === id);
    bNota.textContent = tr ? `${tr.nombre}: ${tr.nota}.` : (INFO.barraPista || '');
    if (id) irA(1, reducido ? 0 : 900 * (1 - t) + 200);
    else if (!agarrado && t > 0.001) irA(0, reducido ? 0 : 2400 * Math.max(0.4, t));
    pedir();
  }
  tramos.forEach(({ b, t: tr }) => {
    on(b, 'pointerenter', () => ponerTinte(tr.id));
    on(b, 'focus', () => ponerTinte(tr.id));
    on(b, 'click', () => ponerTinte(tr.id));
  });
  on(barra, 'pointerleave', () => ponerTinte(''));
  on(barra, 'focusout', (e) => { if (!barra.contains(e.relatedTarget)) ponerTinte(''); });

  /* ---- entrada con alProgreso: crecer, dibujar y un amago de 1848 --------- */
  let quitarProg = null;
  if (typeof C.alProgreso === 'function') {
    quitarProg = C.alProgreso(function (p) {
      if (muerto) return;
      entrada = reducido ? 1 : p;
      if (!manual && !reducido) {
        // amago: el abanico tiembla hacia 1848 y vuelve, para invitar a tocar
        const x = (p - 0.62) / 0.34;
        t = x > 0 && x < 1 ? 0.3 * Math.sin(Math.PI * x) : 0;
      }
      pedir();
    });
  } else {
    entrada = 1;
  }
  pintar();

  return {
    destruir() {
      muerto = true;
      quitar.forEach((f) => f());
      if (typeof quitarRaf === 'function') quitarRaf();
      if (typeof quitarProg === 'function') quitarProg();
      if (raiz.parentNode) raiz.parentNode.removeChild(raiz);
    }
  };
}
