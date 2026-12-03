// =============================================================================
// js/nucleo/mapa3d.js  ·  EL ARCHIPIELAGO EN TRES DIMENSIONES
// -----------------------------------------------------------------------------
// WebGL escrito a mano, sin una sola libreria: el contrato del visor (cero
// dependencias, un archivo, offline) se mantiene. Que hay aqui:
//
//   · Las ocho islas como RELIEVE de atlas fisico: costas reales (Census 1:500k,
//     contenido/islas-geo.js), una sola malla de alturas sobre todo el
//     archipielago. La altura sale de la distancia firmada a la costa (rampa
//     costera) y de gaussianas en las cumbres reales (Mauna Kea, Mauna Loa,
//     Haleakala, Waialeale...), con un ruido de erosion suave. El shader la
//     pinta en franjas hipsometricas verdes con bordes de acuarela, curvas de
//     nivel a tinta, sombreado con luz del noroeste, arena en la orilla y la
//     plataforma somera celeste que se deshace sobre el mar.
//   · El mar como disco lavado en acuarela y la reticula de grados encima.
//   · CAMARA ORBITAL: arrastrar desliza, boton derecho orbita, la rueda
//     acerca, botones +/−/⌂.
//   · LOS TRES SOLES (contenido/alternativas.js): uno por alternativa, flotando
//     sobre su lugar con un hilo de luz hasta el suelo. Se pintan en dos
//     lienzos 2D encima del GL (halo en modo 'screen' + disco), con rayos que
//     giran, halo que respira y particulas de luz. Ademas son TRES LUCES
//     PUNTUALES en los shaders: tinen el relieve cercano y dejan un reflejo
//     que riela en el agua. Cada sol es un <button> proyectado (clic, teclado).
//   · Bucle requestAnimationFrame SOLO con la portada visible
//     (body[data-estado="nube"]) y la pestana a la vista; con
//     prefers-reduced-motion los soles quedan quietos y se pinta al interactuar.
//   · Las chinchetas de los capitulos (los nodos que llegan del manifiesto)
//     como HTML proyectado: texto nitido, clic nativo, orden por profundidad.
//     Los nombres de las islas igual, en cursiva de atlas.
//
// Si WebGL no esta disponible, mapa.js cae al mapa SVG de siempre.
// =============================================================================

import { ACTO_POR_MOKU } from '../../contenido/manifiesto.js';
import { COSTAS, NOMBRES_ISLA, CUMBRES } from '../../contenido/islas-geo.js';
import { ALTERNATIVAS } from '../../contenido/alternativas.js';

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* --- geografia compartida con el mapa plano (unidades de viewBox) ---------- */

/* Las ocho islas: costa real (COSTAS, viewBox) y donde va su nombre. El
   nombre se escribe sobre el MAR, junto a la costa, como en un atlas: asi
   no pisa las cumbres rotuladas. */
const ISLAS = [
  { id: 'niihau',    rot: [312, 254] },
  { id: 'kauai',     rot: [420, 245] },
  { id: 'oahu',      rot: [612, 322] },
  { id: 'molokai',   rot: [790, 309] },
  { id: 'lanai',     rot: [768, 405] },
  { id: 'maui',      rot: [958, 392] },
  { id: 'kahoolawe', rot: [822, 441] },
  { id: 'hawaii',    rot: [1128, 498] }
].map((i) => ({ ...i, nombre: NOMBRES_ISLA[i.id], costa: COSTAS[i.id] }));

/* Donde se clava cada capitulo. Solo se crean chinchetas para los nodos que
   llegan (SECCIONES del manifiesto); Hāʻena y Kahoʻolawe ya no son chinchetas
   sino soles, y Molokaʻi y Kuleana salieron del relato. */
/* Reparto de dic-2026 (2): x,y es donde se planta la chincheta, en el mar
   libre; ax,ay su sitio real en la isla, unido por una linea guia punteada.
   tipo: 'ola' (01, una ola que corre dentro de la cabeza y ondas en el agua),
   'gota' (08, una gota que baja por el mastil). orbita: el 09 persigue a un
   ave roja que vuela en elipse alrededor de Kauaʻi. */
const SELLOS = {
  kai:         { x: 560,  y: 640, tipo: 'ola' },
  'wao-akua':  { orbita: { cx: 424, cy: 272, rx: 104, ry: 50 } },
  konohiki:    { x: 470,  y: 520, ax: 618, ay: 300 },
  kahakai:     { x: 664,  y: 398, ax: 652, ay: 324 },
  wai:         { x: 1066, y: 312, ax: 918, ay: 372, tipo: 'gota' }
};

/* PILAS: dos capitulos de la misma isla en UN icono, cabezas apiladas sobre
   un solo mastil (el primero abajo, como una cronologia que crece), rotulos
   a un lado. Una linea guia lleva al sitio real. */
const PILAS = [
  { ids: ['lahui', 'makaainana'], x: 598, y: 128, ax: 640, ay: 318, lado: 'der' },
  { ids: ['mahele', 'wao-kanaka'], x: 800, y: 735, ax: 972, ay: 566, lado: 'izq' }
];

/* LOS SOLES: altura sobre el suelo, radio del disco y su vaiven (mundo 3D) */
const SOL_ALTO = 1.1;
const SOL_RADIO = 0.125;
const SOL_ORBITA = 0.085;
const SOL_VAIVEN = 0.05;

/* viewBox -> mundo 3D: x este, z sur, y arriba. 100 unidades = 1 unidad 3D. */
const CX = 660, CY = 400;
const aMundo = (vx, vy) => [(vx - CX) / 100, (vy - CY) / 100];

/* --- algebra minima ---------------------------------------------------------- */

function perspectiva(fovY, asp, n, f) {
  const t = 1 / Math.tan(fovY / 2);
  return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0];
}

function mirarA(ojo, centro) {
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const nor = (v) => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const z = nor(sub(ojo, centro));
  const x = nor(cruz([0, 1, 0], z));
  const y = cruz(z, x);
  return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0,
          -(x[0] * ojo[0] + x[1] * ojo[1] + x[2] * ojo[2]),
          -(y[0] * ojo[0] + y[1] * ojo[1] + y[2] * ojo[2]),
          -(z[0] * ojo[0] + z[1] * ojo[1] + z[2] * ojo[2]), 1];
}

function porMatriz(a, b) {   // a*b, column-major 4x4
  const r = new Array(16);
  for (let c = 0; c < 4; c++) for (let f = 0; f < 4; f++) {
    r[c * 4 + f] = a[f] * b[c * 4] + a[4 + f] * b[c * 4 + 1] + a[8 + f] * b[c * 4 + 2] + a[12 + f] * b[c * 4 + 3];
  }
  return r;
}

// inversa 4x4 por Gauss-Jordan; sirve igual en column-major (inv(At) = inv(A)t)
function invierte(m) {
  const a = Array.from(m), r = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  for (let c = 0; c < 4; c++) {
    let piv = c;
    for (let f = c + 1; f < 4; f++) if (Math.abs(a[f * 4 + c]) > Math.abs(a[piv * 4 + c])) piv = f;
    if (Math.abs(a[piv * 4 + c]) < 1e-12) return null;
    if (piv !== c) {
      for (let k = 0; k < 4; k++) {
        [a[c * 4 + k], a[piv * 4 + k]] = [a[piv * 4 + k], a[c * 4 + k]];
        [r[c * 4 + k], r[piv * 4 + k]] = [r[piv * 4 + k], r[c * 4 + k]];
      }
    }
    const d = a[c * 4 + c];
    for (let k = 0; k < 4; k++) { a[c * 4 + k] /= d; r[c * 4 + k] /= d; }
    for (let f = 0; f < 4; f++) {
      if (f === c) continue;
      const q = a[f * 4 + c];
      if (!q) continue;
      for (let k = 0; k < 4; k++) { a[f * 4 + k] -= q * a[c * 4 + k]; r[f * 4 + k] -= q * r[c * 4 + k]; }
    }
  }
  return r;
}

function proyecta(m, p) {    // -> {x,y en ndc, w}
  const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
  return {
    x: (m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w,
    y: (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w,
    w
  };
}

/* --- EL RELIEVE: una malla de alturas para todo el archipielago -------------
   Rejilla regular (paso PASO en unidades de viewBox) que solo se calcula en
   la caja de cada isla ampliada con la plataforma. Para cada vertice:
     d = distancia FIRMADA a la costa mas cercana (+ tierra, - mar)
     e = altitud en metros: gaussianas de las cumbres reales de SU isla
         (norma p=3, para que dos volcanes se fundan sin pliegue), un escudo
         bajo que sube desde la costa, rampa costera y erosion de ruido.
   El shader recibe d y e por vertice: con d pinta orilla y plataforma, con e
   las franjas hipsometricas. Nada se recalcula por frame. ------------------- */

const PASO = 2;            // viewBox por celda (unos 1,4 km)
const PLATAFORMA = 11;     // ancho de la plataforma somera, en viewBox
const ESCALA_V = 0.000082; // metros -> unidades de mundo (relieve exagerado)
const Y_MAR = 0.006;       // la plataforma flota un pelo sobre el disco del mar

function ruidoValor(x, y) {
  const h = (i, j) => {
    const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  const i = Math.floor(x), j = Math.floor(y);
  let fx = x - i, fy = y - j;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = h(i, j), b = h(i + 1, j), c = h(i, j + 1), d = h(i + 1, j + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;   // 0..1
}
function fbm(x, y) {
  return (ruidoValor(x, y) * 0.5 + ruidoValor(x * 2.03, y * 2.03) * 0.25 +
          ruidoValor(x * 4.11, y * 4.11) * 0.125 + ruidoValor(x * 8.3, y * 8.3) * 0.0625) / 0.9375;
}

function distFirmada(px, py, pol) {
  let dmin = Infinity, dentro = false;
  for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
    const [ax, ay] = pol[j], [bx, by] = pol[i];
    if ((by > py) !== (ay > py) && px < ((ax - bx) * (py - by)) / (ay - by) + bx) dentro = !dentro;
    const ex = bx - ax, ey = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * ex + (py - ay) * ey) / (ex * ex + ey * ey || 1)));
    const qx = ax + ex * t - px, qy = ay + ey * t - py;
    const dd = qx * qx + qy * qy;
    if (dd < dmin) dmin = dd;
  }
  const d = Math.sqrt(dmin);
  return dentro ? d : -d;
}

function altitud(cumbres, x, y, d) {
  let s3 = 0;
  for (const c of cumbres) {
    const dx = x - c.x, dy = y - c.y;
    const u = (dx * c.cs + dy * c.sn) / c.sx, v = (-dx * c.sn + dy * c.cs) / c.sy;
    const g = c.m * Math.exp(-0.5 * (u * u + v * v));
    s3 += g * g * g;
  }
  const picos = Math.cbrt(s3);
  const escudo = 120 * (1 - Math.exp(-d / 7));
  let e = Math.max(picos, escudo);
  e *= 1 - Math.exp(-d / 2.6);                              // la rampa de la costa
  // erosion: valles radiales suaves y un grano de ladera
  const n = fbm(x * 0.075, y * 0.075);
  const r = 1 - Math.abs(ruidoValor(x * 0.16 + 7.3, y * 0.16 - 2.1) * 2 - 1);
  e *= 0.84 + 0.22 * n - 0.1 * r * Math.min(1, d / 10);
  return Math.max(0, e);
}

function construyeRelieve(islas) {
  // caja global
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const i of islas) for (const [x, y] of i.costa) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  const M = PLATAFORMA + PASO * 2;
  x0 -= M; y0 -= M; x1 += M; y1 += M;
  const NX = Math.ceil((x1 - x0) / PASO) + 1, NZ = Math.ceil((y1 - y0) / PASO) + 1;
  const D = new Float32Array(NX * NZ).fill(-PLATAFORMA * 2);
  const E = new Float32Array(NX * NZ);

  for (const isla of islas) {
    let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
    for (const [x, y] of isla.costa) {
      bx0 = Math.min(bx0, x); by0 = Math.min(by0, y); bx1 = Math.max(bx1, x); by1 = Math.max(by1, y);
    }
    const cumbres = CUMBRES.filter((c) => c.isla === isla.id)
      .map((c) => ({ ...c, cs: Math.cos(c.giro), sn: Math.sin(c.giro) }));
    const i0 = Math.max(0, Math.floor((bx0 - PLATAFORMA - x0) / PASO) - 1);
    const i1 = Math.min(NX - 1, Math.ceil((bx1 + PLATAFORMA - x0) / PASO) + 1);
    const j0 = Math.max(0, Math.floor((by0 - PLATAFORMA - y0) / PASO) - 1);
    const j1 = Math.min(NZ - 1, Math.ceil((by1 + PLATAFORMA - y0) / PASO) + 1);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = x0 + i * PASO, y = y0 + j * PASO;
      const d = distFirmada(x, y, isla.costa);
      const k = j * NX + i;
      if (d > D[k]) {
        D[k] = d;
        E[k] = d > 0 ? altitud(cumbres, x, y, d) : 0;
      }
    }
  }

  // alturas de mundo y normales por diferencias centrales
  const Y = new Float32Array(NX * NZ);
  for (let k = 0; k < Y.length; k++) Y[k] = Y_MAR + E[k] * ESCALA_V;
  const paso = PASO / 100;
  const nor = new Float32Array(NX * NZ * 3);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const k = j * NX + i;
    const yl = Y[j * NX + Math.max(0, i - 1)], yr = Y[j * NX + Math.min(NX - 1, i + 1)];
    const yu = Y[Math.max(0, j - 1) * NX + i], yd = Y[Math.min(NZ - 1, j + 1) * NX + i];
    let nx = -(yr - yl) / (2 * paso), nz = -(yd - yu) / (2 * paso), ny = 1;
    const l = Math.hypot(nx, ny, nz);
    nor[k * 3] = nx / l; nor[k * 3 + 1] = ny / l; nor[k * 3 + 2] = nz / l;
  }

  // triangulos: solo las celdas que tocan la plataforma o la tierra
  const v = [];
  const vert = (i, j) => {
    const k = j * NX + i;
    const [wx, wz] = aMundo(x0 + i * PASO, y0 + j * PASO);
    v.push(wx, Y[k], wz, nor[k * 3], nor[k * 3 + 1], nor[k * 3 + 2], E[k], D[k]);
  };
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) {
    const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1;
    if (Math.max(D[a], D[b], D[c], D[d]) < -PLATAFORMA) continue;
    // la diagonal que menos dobla el relieve
    if (Math.abs(Y[a] - Y[d]) < Math.abs(Y[b] - Y[c])) {
      vert(i, j); vert(i + 1, j + 1); vert(i + 1, j);
      vert(i, j); vert(i, j + 1); vert(i + 1, j + 1);
    } else {
      vert(i, j); vert(i, j + 1); vert(i + 1, j);
      vert(i + 1, j); vert(i, j + 1); vert(i + 1, j + 1);
    }
  }

  // altura del terreno en un punto del mundo (bilineal), para pins y rotulos
  function alturaEn(wx, wz) {
    const fx = (wx * 100 + CX - x0) / PASO, fz = (wz * 100 + CY - y0) / PASO;
    if (fx < 0 || fz < 0 || fx >= NX - 1 || fz >= NZ - 1) return 0;
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, t = fz - j;
    const k = j * NX + i;
    const y = Y[k] * (1 - u) * (1 - t) + Y[k + 1] * u * (1 - t) + Y[k + NX] * (1 - u) * t + Y[k + NX + 1] * u * t;
    return y > Y_MAR + 1e-4 ? y : 0;
  }

  return { datos: new Float32Array(v), n: v.length / 8, alturaEn };
}

/* --- color de token -> [r,g,b] ------------------------------------------------ */

function tono(nombre) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(nombre).trim();
  const m = /^#?([0-9a-f]{6})$/i.exec(v.replace('#', '')) ? v.replace('#', '') : '888888';
  const h = /^[0-9a-f]{6}$/i.test(m) ? m : '888888';
  return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
}

/* --- la ficha (compartida conceptualmente con el mapa plano) ------------------ */

function pintarFicha(nd, visitado, textos, esSiguiente) {
  const acto = ACTO_POR_MOKU.get(nd.moku);
  const estado = esSiguiente ? 'up next' : (visitado ? textos.visitado : textos.noVisitado);
  return `
    <button type="button" class="ficha3d__cerrar" aria-label="Close">×</button>
    ${nd.foto ? `<span class="mapa-ficha__img" style="--isla-ficha: var(--isla-${nd.isla || 'kahoolawe'})"><img src="${nd.foto}" alt=""></span>` : ''}
    <span class="mapa-ficha__cuerpo">
      <span class="mapa-ficha__alto">
        <span class="mapa-ficha__n">${String(nd.n).padStart(2, '0')}</span>
        <span>${acto ? esc(`Act ${acto.n} · ${acto.titulo}`) : ''}</span>
        <span class="mapa-ficha__visto${esSiguiente ? ' mapa-ficha__visto--siguiente' : ''}">${esc(estado)}</span>
      </span>
      <span class="mapa-ficha__en">${esc(nd.corto || nd.titulo_en || '')}</span>
      <span class="mapa-ficha__haw haw">${esc(nd.titulo)} · <i>${esc(nd.titulo_en || '')}</i></span>
      ${nd.entradilla ? `<span class="mapa-ficha__frase">${esc(nd.entradilla)}</span>` : ''}
      ${nd.rubrica ? `<span class="mapa-ficha__rubrica">${esc(nd.rubrica)}${nd.puntos != null ? ` · ${nd.puntos} pts` : ''}</span>` : ''}
      <a class="mapa-ficha__entrar" href="#/${esc(nd.id)}">Enter the chapter →</a>
    </span>`;
}

/* ============================================================================
   EL MONTAJE
   ============================================================================ */

export function montarMapa3D(el, nodos, op = {}) {
  const visitados = op.visitados || new Set();
  const anuncia = op.anuncia || (() => {});
  const alElegir = op.alElegir || (() => {});
  const textos = Object.assign({ visitado: 'read', noVisitado: 'not read yet' }, op.textos || {});

  el.classList.add('mapa', 'mapa3d');
  el.innerHTML = `
    <canvas class="mapa3d__lienzo" aria-hidden="true"></canvas>
    <canvas class="mapa3d__halo" aria-hidden="true"></canvas>
    <canvas class="mapa3d__soles" aria-hidden="true"></canvas>
    <div class="mapa3d__capa" aria-hidden="false"></div>
    <div class="mapa-mandos" role="group" aria-label="Map view controls">
      <button type="button" data-acc="mas" aria-label="Zoom in">+</button>
      <button type="button" data-acc="menos" aria-label="Zoom out">−</button>
      <button type="button" data-acc="reset" aria-label="Reset the view">⌂</button>
    </div>
    <p class="mapa-pista" aria-hidden="true">drag to pan · right-drag to orbit · scroll to zoom · click a pin to open it</p>
    <aside class="ficha3d" hidden role="dialog" aria-label="Chapter card"></aside>`;

  const lienzo = el.querySelector('.mapa3d__lienzo');
  const lienzoHalo = el.querySelector('.mapa3d__halo');
  const lienzoSoles = el.querySelector('.mapa3d__soles');
  const capa = el.querySelector('.mapa3d__capa');
  const ficha = el.querySelector('.ficha3d');

  const gl = lienzo.getContext('webgl', { antialias: true, alpha: true });
  if (!gl) throw new Error('sin WebGL');
  const cxHalo = lienzoHalo.getContext('2d');
  const cxSoles = lienzoSoles.getContext('2d');

  const reducido = op.reducido != null ? !!op.reducido
    : !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* --- colores (todos desde tokens) ---------------------------------------- */
  const C = {
    mar: tono('--mar-atlas'),
    hondo: tono('--mar-atlas-hondo'),
    plataforma: tono('--plataforma'),
    arena: tono('--arena-costa'),
    espuma: tono('--espuma'),
    tinta: tono('--tinta-suave'),
    relieve: [1, 2, 3, 4, 5, 6].map((n) => tono(`--relieve-${n}`))
  };

  /* --- geometria ------------------------------------------------------------ */
  const vMar = [];   // pos(3): un abanico de triangulos
  const vLin = [];   // pos(3) color(3) alfa(1)

  // EL MAR: un disco grande; el lavado de acuarela lo pone el shader.
  const R_MAR = 16;
  {
    const SEG = 64;
    for (let s = 0; s < SEG; s++) {
      const a1 = (s / SEG) * Math.PI * 2, a2 = ((s + 1) / SEG) * Math.PI * 2;
      vMar.push(0, 0, 0,
        Math.cos(a1) * R_MAR, 0, Math.sin(a1) * R_MAR,
        Math.cos(a2) * R_MAR, 0, Math.sin(a2) * R_MAR);
    }
  }
  const nMarDisco = vMar.length / 3;
  // Telefono: un anillo exterior (mar hondo) para alejarse en vertical hasta
  // ver todo el archipielago sin que asome el borde del disco. Va al final
  // del buffer; el escritorio no lo dibuja.
  const R_MAR_LEJOS = 110;
  {
    const SEG = 64;
    for (let s = 0; s < SEG; s++) {
      const a1 = (s / SEG) * Math.PI * 2, a2 = ((s + 1) / SEG) * Math.PI * 2;
      const c1 = Math.cos(a1), s1 = Math.sin(a1), c2 = Math.cos(a2), s2 = Math.sin(a2);
      vMar.push(c1 * R_MAR, 0, s1 * R_MAR, c1 * R_MAR_LEJOS, 0, s1 * R_MAR_LEJOS, c2 * R_MAR_LEJOS, 0, s2 * R_MAR_LEJOS,
        c1 * R_MAR, 0, s1 * R_MAR, c2 * R_MAR_LEJOS, 0, s2 * R_MAR_LEJOS, c2 * R_MAR, 0, s2 * R_MAR);
    }
  }

  // LA RETICULA sobre el mar, en espuma tenue (cada grado = 1.453 unidades).
  {
    const paso = 1.453, EXT = 9;
    for (let g = -6; g <= 6; g++) {
      const d = g * paso;
      vLin.push(d, 0.004, -EXT, ...C.espuma, 0.16, d, 0.004, EXT, ...C.espuma, 0.16);
      vLin.push(-EXT, 0.004, d, ...C.espuma, 0.16, EXT, 0.004, d, ...C.espuma, 0.16);
    }
  }
  const nLinCerca = vLin.length / 7;
  // Telefono: la reticula sigue mas alla (solo se dibuja con el mapa estrecho)
  {
    const paso = 1.453, EXT = 9, LEJOS = 40, a = 0.16;
    const seg = (x0, z0, x1, z1) => vLin.push(x0, 0.004, z0, ...C.espuma, a, x1, 0.004, z1, ...C.espuma, a);
    for (let g = -27; g <= 27; g++) {
      const d = g * paso;
      if (Math.abs(g) <= 6) {
        seg(d, -LEJOS, d, -EXT); seg(d, EXT, d, LEJOS);
        seg(-LEJOS, d, -EXT, d); seg(EXT, d, LEJOS, d);
      } else {
        seg(d, -LEJOS, d, LEJOS); seg(-LEJOS, d, LEJOS, d);
      }
    }
  }

  // LAS ISLAS: el relieve de atlas (ver construyeRelieve)
  const relieve = construyeRelieve(ISLAS);
  const alturaEn = relieve.alturaEn;

  /* --- GL ------------------------------------------------------------------- */
  const conDerivadas = !!gl.getExtension('OES_standard_derivatives');

  function programa(vs, fs) {
    const mk = (t, s) => {
      const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn('mapa3d shader:', gl.getShaderInfoLog(o));
      return o;
    };
    const p = gl.createProgram();
    gl.attachShader(p, mk(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    return p;
  }

  const RUIDO_GLSL = `
    float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vn(vec2 p){
      vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(h1(i), h1(i + vec2(1.0, 0.0)), f.x),
                 mix(h1(i + vec2(0.0, 1.0)), h1(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    float fbm(vec2 p){
      return (0.5 * vn(p) + 0.25 * vn(p * 2.03) + 0.125 * vn(p * 4.07) + 0.0625 * vn(p * 8.13)) / 0.9375;
    }`;
  const PRECISION = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
    #else
      precision mediump float;
    #endif`;

  /* LA LUZ DE LOS TRES SOLES (va detras de RUIDO_GLSL, usa vn).
     tinteSoles: luz puntual calida sobre el relieve, con caida suave.
     brilloAgua: el charco de luz sobre el mar y el RIELE (reflejo especular
     sobre una superficie con ondas que derivan con el tiempo). */
  const SOLES_GLSL = `
    uniform vec3 sP[3]; uniform vec3 sC[3]; uniform float sI[3];
    uniform vec3 ojo; uniform float tiempo;
    vec3 tinteSoles(vec3 p, vec3 n){
      vec3 s = vec3(0.0);
      for (int i = 0; i < 3; i++) {
        vec3 L = sP[i] - p;
        float d2 = dot(L, L);
        float att = sI[i] / (1.0 + d2 * 1.7);
        float dif = max(dot(n, L * inversesqrt(d2)), 0.0);
        s += sC[i] * att * (0.3 + 0.7 * dif);
      }
      return s;
    }
    vec3 brilloAgua(vec3 p, float k){
      vec2 q = p.xz * 13.0;
      float a1 = vn(q + vec2(tiempo * 0.32, 0.0)) - vn(q * 1.7 - vec2(0.0, tiempo * 0.27));
      float a2 = vn(q.yx * 1.3 + vec2(0.0, tiempo * 0.3)) - vn(q * 2.2 + 4.0 + tiempo * 0.21);
      vec3 n = normalize(vec3(a1 * 0.2, 1.0, a2 * 0.2));
      vec3 V = normalize(ojo - p);
      vec3 s = vec3(0.0);
      for (int i = 0; i < 3; i++) {
        vec3 L = sP[i] - p;
        float d2 = dot(L, L);
        float dh2 = dot(L.xz, L.xz);
        vec3 H = normalize(L * inversesqrt(d2) + V);
        // el riele: solo cerca del sol, como una columna de chispas hacia el ojo
        float esp = pow(max(dot(n, H), 0.0), 180.0) * sI[i] * exp(-dh2 * 0.5);
        float charco = sI[i] / (1.0 + d2 * 2.6);
        s += sC[i] * (charco * 0.55 + esp * 1.3) + vec3(esp * 0.3);
      }
      return s * k;
    }`;

  // el mar: lavado radial de acuarela, con vetas de pigmento y vineta suave
  const progMar = programa(`
    attribute vec3 pos; uniform mat4 mvp; varying vec2 vP; varying vec3 vW;
    void main(){ vP = pos.xz; vW = pos; gl_Position = mvp * vec4(pos, 1.0); }`, `
    ${PRECISION}
    varying vec2 vP; varying vec3 vW; uniform vec3 mar; uniform vec3 hondo; uniform vec3 plat; uniform float R;
    ${RUIDO_GLSL}
    ${SOLES_GLSL}
    void main(){
      float r = length(vP - vec2(0.3, 0.6)) / R;
      float veta = fbm(vP * 0.55);
      float t = smoothstep(0.05, 0.75, r + (veta - 0.5) * 0.16);
      vec3 c = mix(mix(mar, plat, 0.10), hondo, t);
      c *= 0.95 + 0.1 * fbm(vP * 2.6 + 3.1);           // granulado del pigmento
      c += brilloAgua(vW, 1.0);                         // los soles en el agua
      gl_FragColor = vec4(c, 1.0);
    }`);

  const progLin = programa(`
    attribute vec3 pos; attribute vec4 col;
    uniform mat4 mvp; varying vec4 vCol;
    void main(){ vCol = col; gl_Position = mvp * vec4(pos, 1.0); }`, `
    precision mediump float; varying vec4 vCol;
    void main(){ gl_FragColor = vCol; }`);

  // la tierra y la plataforma: un solo shader sobre la malla de alturas
  const progTierra = programa(`
    attribute vec3 pos; attribute vec3 nor; attribute float ele; attribute float dis;
    uniform mat4 mvp;
    varying vec3 vN; varying float vE; varying float vD; varying vec2 vP; varying vec3 vW;
    void main(){
      vN = nor; vE = ele; vD = dis; vP = pos.xz * 100.0; vW = pos;
      gl_Position = mvp * vec4(pos, 1.0);
    }`, `
    ${conDerivadas ? '#extension GL_OES_standard_derivatives : enable' : ''}
    ${PRECISION}
    varying vec3 vN; varying float vE; varying float vD; varying vec2 vP; varying vec3 vW;
    uniform vec3 r1; uniform vec3 r2; uniform vec3 r3; uniform vec3 r4; uniform vec3 r5; uniform vec3 r6;
    uniform vec3 plat; uniform vec3 mar; uniform vec3 arena; uniform vec3 espuma; uniform vec3 tinta;
    uniform vec3 luz; uniform float ancho;
    ${RUIDO_GLSL}
    ${SOLES_GLSL}
    float banda(float e, float t, float w){ return smoothstep(t - w, t + w, e); }
    void main(){
      float grano = fbm(vP * 0.11);
      float fino = vn(vP * 0.9);

      /* --- el agua somera alrededor de la costa --- */
      if (vD < 0.0) {
        float t = clamp(-vD / ancho, 0.0, 1.0);
        vec3 c = mix(plat, mix(plat, mar, 0.55), smoothstep(0.0, 0.9, t));
        // borde de acuarela: se deshace con un filo irregular y un leve cerco
        float filo = t + (grano - 0.5) * 0.32;
        float a = 1.0 - smoothstep(0.55, 1.0, filo);
        float cerco = smoothstep(0.62, 0.86, filo) * (1.0 - smoothstep(0.86, 1.0, filo));
        c = mix(c, mar * 0.92, cerco * 0.45);
        a = max(a * 0.9, cerco * 0.35);
        // la rompiente: espuma pegada a la orilla y un segundo trazo en el arrecife
        float orilla = 1.0 - smoothstep(0.0, 0.8 + fino * 0.5, -vD);
        float arrecife = 1.0 - smoothstep(0.0, 0.32, abs(-vD - 2.6 - (grano - 0.5) * 1.6));
        c = mix(c, espuma, max(orilla * 0.9, arrecife * 0.3));
        a = max(a, orilla);
        c += brilloAgua(vW, 0.85);                      // el sol riela tambien aqui
        gl_FragColor = vec4(c, a);
        return;
      }

      /* --- la tierra: tinta hipsometrica en franjas --- */
      float e = vE + (grano - 0.5) * 110.0;            // los bordes del pigmento no son rectos
      float w = 14.0;
      vec3 c = r1;
      c = mix(c, r2, banda(e, 150.0, w));
      c = mix(c, r3, banda(e, 400.0, w));
      c = mix(c, r4, banda(e, 800.0, w));
      c = mix(c, r5, banda(e, 1500.0, w));
      c = mix(c, r6, banda(e, 2500.0, w));
      // acuarela: el pigmento se acumula en el borde de cada franja
      float acum = 0.0;
      acum = max(acum, (1.0 - smoothstep(0.0, 70.0, e - 150.0)) * step(150.0, e));
      acum = max(acum, (1.0 - smoothstep(0.0, 90.0, e - 400.0)) * step(400.0, e));
      acum = max(acum, (1.0 - smoothstep(0.0, 120.0, e - 800.0)) * step(800.0, e));
      acum = max(acum, (1.0 - smoothstep(0.0, 160.0, e - 1500.0)) * step(1500.0, e));
      acum = max(acum, (1.0 - smoothstep(0.0, 200.0, e - 2500.0)) * step(2500.0, e));
      c *= 1.0 - 0.09 * acum * step(150.0, e);
      c *= 0.93 + 0.12 * grano;                         // lavado desigual
      ${conDerivadas ? `
      // curvas de nivel a tinta fina en cada umbral
      float fw = max(fwidth(e), 1.0);
      float curva = 0.0;
      curva = max(curva, 1.0 - smoothstep(0.0, fw * 1.1, abs(e - 150.0)));
      curva = max(curva, 1.0 - smoothstep(0.0, fw * 1.1, abs(e - 400.0)));
      curva = max(curva, 1.0 - smoothstep(0.0, fw * 1.1, abs(e - 800.0)));
      curva = max(curva, 1.0 - smoothstep(0.0, fw * 1.1, abs(e - 1500.0)));
      curva = max(curva, 1.0 - smoothstep(0.0, fw * 1.1, abs(e - 2500.0)));
      c = mix(c, tinta, curva * 0.2);` : ''}
      // la orilla de arena
      float playa = 1.0 - smoothstep(0.25, 1.25, vD + (fino - 0.5) * 0.6);
      c = mix(c, arena, playa * 0.92);
      // luz del noroeste; las sombras se van al azul, como en un relieve pintado
      vec3 n = normalize(vN);
      float k = clamp((dot(n, luz) - luz.y) * 1.8, -1.0, 1.0);
      vec3 sombra = c * vec3(0.71, 0.77, 0.89);
      vec3 brillo = c * 1.07 + vec3(0.035, 0.03, 0.015);
      c = k < 0.0 ? mix(c, sombra, -k) : mix(c, brillo, k);
      // los soles: luz calida que tine las laderas que los miran
      vec3 ts = tinteSoles(vW, n);
      c = c * (1.0 + ts * 0.9) + ts * 0.08;
      c *= 0.975 + 0.05 * fino;                         // grano del papel
      gl_FragColor = vec4(c, 1.0);
    }`);

  const bufMar = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, bufMar);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vMar), gl.STATIC_DRAW);
  const nMar = vMar.length / 3;

  const bufLin = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, bufLin);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vLin), gl.STATIC_DRAW);
  const nLin = vLin.length / 7;

  const bufTierra = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, bufTierra);
  gl.bufferData(gl.ARRAY_BUFFER, relieve.datos, gl.STATIC_DRAW);
  const nTierra = relieve.n;

  // atributos y uniformes resueltos UNA vez: la escena queda lista para
  // redibujarse en cada frame sin buscar nada
  const L = {
    mar: { pos: gl.getAttribLocation(progMar, 'pos'), mvp: gl.getUniformLocation(progMar, 'mvp') },
    lin: { pos: gl.getAttribLocation(progLin, 'pos'), col: gl.getAttribLocation(progLin, 'col'),
           mvp: gl.getUniformLocation(progLin, 'mvp') },
    tie: { pos: gl.getAttribLocation(progTierra, 'pos'), nor: gl.getAttribLocation(progTierra, 'nor'),
           ele: gl.getAttribLocation(progTierra, 'ele'), dis: gl.getAttribLocation(progTierra, 'dis'),
           mvp: gl.getUniformLocation(progTierra, 'mvp') }
  };
  // la luz de los soles: los mismos uniformes en el mar y en la tierra
  const uSol = [progMar, progTierra].map((p) => ({
    p,
    sP: gl.getUniformLocation(p, 'sP[0]'), sC: gl.getUniformLocation(p, 'sC[0]'),
    sI: gl.getUniformLocation(p, 'sI[0]'), ojo: gl.getUniformLocation(p, 'ojo'),
    tiempo: gl.getUniformLocation(p, 'tiempo')
  }));
  const luzSP = new Float32Array(9), luzSC = new Float32Array(9), luzSI = new Float32Array(3);
  let luzOjo = [0, 5, 5], luzT = 0;
  {
    const u3 = (p, n, v) => gl.uniform3fv(gl.getUniformLocation(p, n), v);
    gl.useProgram(progMar);
    u3(progMar, 'mar', C.mar); u3(progMar, 'hondo', C.hondo); u3(progMar, 'plat', C.plataforma);
    gl.uniform1f(gl.getUniformLocation(progMar, 'R'), R_MAR * 0.62);
    gl.useProgram(progTierra);
    C.relieve.forEach((c, i) => u3(progTierra, `r${i + 1}`, c));
    u3(progTierra, 'plat', C.plataforma); u3(progTierra, 'mar', C.mar); u3(progTierra, 'arena', C.arena);
    u3(progTierra, 'espuma', C.espuma); u3(progTierra, 'tinta', C.tinta);
    const lz = [-0.52, 0.66, -0.54], ll = Math.hypot(...lz);
    u3(progTierra, 'luz', lz.map((x) => x / ll));      // luz del noroeste
    gl.uniform1f(gl.getUniformLocation(progTierra, 'ancho'), PLATAFORMA);
  }

  function subeLuz(u) {
    gl.uniform3fv(u.sP, luzSP); gl.uniform3fv(u.sC, luzSC); gl.uniform1fv(u.sI, luzSI);
    gl.uniform3fv(u.ojo, luzOjo); gl.uniform1f(u.tiempo, luzT);
  }

  function dibujaEscena(m) {
    // 1 · el mar
    gl.useProgram(progMar);
    subeLuz(uSol[0]);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufMar);
    gl.enableVertexAttribArray(L.mar.pos); gl.vertexAttribPointer(L.mar.pos, 3, gl.FLOAT, false, 12, 0);
    gl.uniformMatrix4fv(L.mar.mvp, false, m);
    gl.drawArrays(gl.TRIANGLES, 0, estrecho() ? nMar : nMarDisco);
    gl.disableVertexAttribArray(L.mar.pos);

    // 2 · la reticula (antes que las islas: la plataforma la vela encima)
    gl.useProgram(progLin);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufLin);
    gl.enableVertexAttribArray(L.lin.pos); gl.vertexAttribPointer(L.lin.pos, 3, gl.FLOAT, false, 28, 0);
    gl.enableVertexAttribArray(L.lin.col); gl.vertexAttribPointer(L.lin.col, 4, gl.FLOAT, false, 28, 12);
    gl.uniformMatrix4fv(L.lin.mvp, false, m);
    gl.drawArrays(gl.LINES, 0, estrecho() ? nLin : nLinCerca);
    gl.disableVertexAttribArray(L.lin.pos); gl.disableVertexAttribArray(L.lin.col);

    // 3 · las islas y su plataforma
    gl.useProgram(progTierra);
    subeLuz(uSol[1]);
    gl.bindBuffer(gl.ARRAY_BUFFER, bufTierra);
    const t = L.tie;
    gl.enableVertexAttribArray(t.pos); gl.vertexAttribPointer(t.pos, 3, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(t.nor); gl.vertexAttribPointer(t.nor, 3, gl.FLOAT, false, 32, 12);
    gl.enableVertexAttribArray(t.ele); gl.vertexAttribPointer(t.ele, 1, gl.FLOAT, false, 32, 24);
    gl.enableVertexAttribArray(t.dis); gl.vertexAttribPointer(t.dis, 1, gl.FLOAT, false, 32, 28);
    gl.uniformMatrix4fv(t.mvp, false, m);
    gl.drawArrays(gl.TRIANGLES, 0, nTierra);
    gl.disableVertexAttribArray(t.pos); gl.disableVertexAttribArray(t.nor);
    gl.disableVertexAttribArray(t.ele); gl.disableVertexAttribArray(t.dis);
  }

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  /* --- la capa HTML: chinchetas y nombres ----------------------------------- */
  const porId = new Map(nodos.map((nd) => [nd.id, nd]));
  const pins = new Map();

  const enSuelo = (vx, vy) => {
    const [wx, wz] = aMundo(vx, vy);
    return [wx, alturaEn(wx, wz), wz];                 // de pie sobre el relieve
  };

  function crearPin(nd, { fila = false, tipo = '' } = {}) {
    const acto = ACTO_POR_MOKU.get(nd.moku);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pin3d' + (fila ? ' pin3d--fila' : '') + (tipo ? ` pin3d--${tipo}` : '') +
      (visitados.has(nd.id) ? ' pin3d--visto' : '');
    b.dataset.id = nd.id;
    // forma por acto: I circulo, II cuadrado, III hexagono (no fiarse solo del color)
    b.dataset.forma = acto && acto.n === 'II' ? 'cuadro' : acto && acto.n === 'III' ? 'hexa' : 'circulo';
    b.style.setProperty('--sello-color', acto ? `var(${acto.color})` : 'var(--acento)');
    b.setAttribute('aria-label', `Chapter ${String(nd.n).padStart(2, '0')} · ${nd.corto || nd.titulo}`);
    const ola = tipo === 'ola' ? '<i class="pin3d__ola" aria-hidden="true"><i></i><i></i></i>' : '';
    b.innerHTML = `
      <span class="pin3d__cabeza">${ola}<b>${String(nd.n).padStart(2, '0')}</b><i class="pin3d__visto"></i></span>
      ${fila ? '' : '<span class="pin3d__mastil"></span><span class="pin3d__sombra"></span>'}
      <span class="pin3d__rotulo">${esc(nd.corto || '')}</span>`;
    return b;
  }

  // las pilas: un icono, varias cabezas
  const pilas = [];
  const enPila = new Set(PILAS.flatMap((g) => g.ids));
  for (const g of PILAS) {
    const miembros = g.ids.map((id) => porId.get(id)).filter(Boolean);
    if (!miembros.length) continue;
    const div = document.createElement('div');
    div.className = `pila3d pila3d--${g.lado}`;
    const filas = document.createElement('div');
    filas.className = 'pila3d__filas';
    div.appendChild(filas);
    div.insertAdjacentHTML('beforeend', '<span class="pin3d__mastil"></span><span class="pin3d__sombra"></span>');
    const w = enSuelo(g.x, g.y);
    miembros.forEach((nd, i) => {
      const b = crearPin(nd, { fila: true });
      filas.appendChild(b);
      pins.set(nd.id, { el: b, w, pila: true, alto: 54 + 34 * i });   // i = 0 abajo
    });
    capa.appendChild(div);
    pilas.push({ el: div, w, ancla: enSuelo(g.ax, g.ay), ids: miembros.map((nd) => nd.id) });
  }

  // el ave roja de Kauaʻi (la persigue el 09)
  let ave = null;
  for (const nd of nodos) {
    if (enPila.has(nd.id)) continue;
    const p = SELLOS[nd.id] || { x: 600, y: 700 };
    const b = crearPin(nd, { tipo: p.tipo || (p.orbita ? 'orbita' : '') });
    capa.appendChild(b);
    if (p.orbita) {
      pins.set(nd.id, { el: b, w: [0, 0, 0], orbita: p.orbita });
      ave = document.createElement('button');
      ave.type = 'button';
      ave.className = 'ave3d';
      ave.tabIndex = -1;
      ave.setAttribute('aria-hidden', 'true');
      ave.style.setProperty('--sello-color', b.style.getPropertyValue('--sello-color'));
      ave.innerHTML = `
        <svg viewBox="-24 -24 48 48" aria-hidden="true">
          <path class="ave3d__ala ave3d__ala--izq" d="M 6 -2.5 C 6.5 -10 3 -18 -3 -21.5 L -5.2 -19.2 L -4.6 -16.4 L -7.2 -15.4 L -6.4 -12.4 L -9 -11.2 L -7.6 -8.4 C -5.6 -6.4 -2.6 -4 -1.5 -2.5 Z"/>
          <path class="ave3d__ala ave3d__ala--der" d="M 6 2.5 C 6.5 10 3 18 -3 21.5 L -5.2 19.2 L -4.6 16.4 L -7.2 15.4 L -6.4 12.4 L -9 11.2 L -7.6 8.4 C -5.6 6.4 -2.6 4 -1.5 2.5 Z"/>
          <path class="ave3d__cuerpo" d="M -5.5 -2 L -15.5 -5.5 Q -18 0 -15.5 5.5 L -5.5 2 Z"/>
          <ellipse class="ave3d__cuerpo" cx="2" cy="0" rx="9" ry="3.8"/>
          <circle class="ave3d__cuerpo" cx="11.2" cy="0" r="3.3"/>
          <path class="ave3d__pico" d="M 14.2 -0.6 C 17.5 -0.8 20 0.6 21.6 3"/>
          <circle class="ave3d__ojo" cx="12.2" cy="-1.5" r="0.75"/>
          <circle class="ave3d__ojo" cx="12.2" cy="1.5" r="0.75"/>
        </svg>`;
      ave.dataset.para = nd.id;
      capa.appendChild(ave);
    } else {
      pins.set(nd.id, {
        el: b, w: enSuelo(p.x, p.y),
        ancla: p.ax != null ? enSuelo(p.ax, p.ay) : null
      });
    }
  }

  const rotulosIsla = [];
  for (const isla of ISLAS) {
    const d = document.createElement('span');
    d.className = 'rotulo3d';
    d.textContent = isla.nombre;
    capa.appendChild(d);
    const [wx, wz] = aMundo(isla.rot[0], isla.rot[1]);
    rotulosIsla.push({ el: d, w: [wx, 0.01, wz] });
  }
  // las cumbres rotuladas: un triangulito de tinta y el nombre, sin cifras
  for (const c of CUMBRES.filter((k) => k.rotulo)) {
    const d = document.createElement('span');
    d.className = 'rotulo3d rotulo3d--cumbre';
    d.innerHTML = `<i aria-hidden="true"></i>${esc(c.nombre)}`;
    capa.appendChild(d);
    const [wx, wz] = aMundo(c.x, c.y);
    rotulosIsla.push({ el: d, w: [wx, alturaEn(wx, wz) + 0.012, wz], cumbre: true });
  }

  /* --- LOS TRES SOLES -----------------------------------------------------------
     Cada alternativa es un sol que flota sobre su lugar (a.sol en viewBox).
     Estado por sol: posicion de mundo de este frame, foco (0..1, sube al
     pasar el raton o con el teclado), particulas y la animacion de entrada.
     El <button> proyectado lleva el rotulo y recibe clic y teclado; el dibujo
     va a los dos lienzos 2D. ------------------------------------------------- */
  const rgb = (v, a) => `rgba(${Math.round(v[0] * 255)}, ${Math.round(v[1] * 255)}, ${Math.round(v[2] * 255)}, ${a.toFixed(3)})`;
  const BLANCO = tono('--espuma');          // el nucleo blanco calido
  const TINTA = tono('--tinta');
  const soles = ALTERNATIVAS.map((a, i) => {
    const [bx, bz] = aMundo(a.sol.x, a.sol.y);
    const col = tono(a.tono);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sol3d';
    b.dataset.alt = a.id;
    b.style.setProperty('--sol', `var(${a.tono})`);
    b.setAttribute('aria-label', `Alternative ${a.n} · ${a.nombre}. ${a.lema || ''}`);
    b.innerHTML = `
      <span class="sol3d__diana" aria-hidden="true"></span>
      <span class="sol3d__rotulo" aria-hidden="true">
        <span class="sol3d__n">Alternative ${esc(a.n)}</span>
        <span class="sol3d__nombre">${esc(a.nombre)}</span>
        ${a.lema ? `<span class="sol3d__lema">${esc(a.lema)}</span>` : ''}
      </span>`;
    capa.appendChild(b);
    // la pantalla que proyecta: imagen flotando sobre el mar, encima del sol
    let pantalla = null;
    const pr = a.proyeccion;
    if (pr && pr.src) {
      pantalla = document.createElement('button');
      pantalla.type = 'button';
      pantalla.className = `proy3d proy3d--${pr.tipo === 'foto' ? 'foto' : 'logo'}`;
      pantalla.tabIndex = -1;                       // el sol ya es el boton accesible
      pantalla.setAttribute('aria-hidden', 'true');
      pantalla.style.setProperty('--sol', `var(${a.tono})`);
      pantalla.style.setProperty('--i', String(i));
      pantalla.innerHTML = `
        <span class="proy3d__pie">${esc(pr.pie || a.nombre)}</span>
        <span class="proy3d__pantalla">
          <img class="proy3d__img" src="${pr.src}" alt="" decoding="async" draggable="false">
          <span class="proy3d__brillo"></span>
        </span>`;
      capa.appendChild(pantalla);
      // no toma el foco al pulsar (el sol es el boton accesible)
      pantalla.addEventListener('mousedown', (e) => e.preventDefault());
      // no se enciende hasta tener la imagen decodificada: nunca un marco vacio
      pantalla.classList.add('proy3d--carga');
      const img = pantalla.querySelector('img');
      const lista = () => pantalla.classList.remove('proy3d--carga');
      (img.decode ? img.decode() : Promise.resolve()).then(lista, lista);
    }
    return {
      a, b, col, pantalla, dx: pr && Number.isFinite(pr.dx) ? pr.dx : 0, proy: null,
      oscuro: col.map((x) => x * 0.78),
      base: [bx, bz], suelo0: alturaEn(bx, bz),
      fase: i * 2.1 + 0.4,                  // cada sol a su compas
      w: [bx, 0, bz], tierra: [bx, 0, bz],
      foco: 0, objetivo: 0, entra: -1,
      parts: [], acum: 0,
      pant: null                            // proyeccion de este frame
    };
  });

  // la luz en los shaders: color fijo, posicion e intensidad por frame
  soles.forEach((s, i) => { luzSC.set(s.col, i * 3); });

  let T = reducido ? 1.2 : 0, tPrev = 0;

  // el ave: angulo en su elipse; se para mientras el raton esta encima (para
  // poder pulsarla) o con la ficha del 09 abierta
  let angAve = 2.2, pausaAve = false;

  function mueveSoles(dt) {
    if (!reducido && !pausaAve && fichaId !== 'wao-akua') angAve += dt * 0.2;
    soles.forEach((s, i) => {
      const f = s.fase;
      const ang = T * 0.3 + f;
      const x = s.base[0] + Math.cos(ang) * SOL_ORBITA;
      const z = s.base[1] + Math.sin(ang) * SOL_ORBITA * 0.8;
      const y = s.suelo0 + SOL_ALTO + Math.sin(T * 0.85 + f * 1.7) * SOL_VAIVEN;
      s.w = [x, y, z];
      s.tierra = [x, alturaEn(x, z) + 0.004, z];
      const k = reducido ? 1 : Math.min(1, dt * 7);
      s.foco += (s.objetivo - s.foco) * k;
      const pulso = 1 + 0.07 * Math.sin(T * 1.6 + f);
      luzSP.set(s.w, i * 3);
      luzSI[i] = (0.95 + 0.7 * s.foco) * pulso * (s.entra >= 0 ? 1 + 2.5 * Math.min(1, (T - s.entra) / 0.5) : 1);
      // particulas: nacen en el borde, se alejan y suben despacio
      if (!reducido) {
        s.acum += dt * (tactil ? 5 : 11 + 10 * s.foco);
        while (s.acum >= 1 && s.parts.length < (tactil ? 22 : 70)) {
          s.acum -= 1;
          const a0 = Math.random() * Math.PI * 2;
          s.parts.push({
            ang: a0, rad: 0.95 + Math.random() * 0.3,
            vr: 0.25 + Math.random() * 0.55,
            giro: (Math.random() - 0.5) * 0.5,
            sube: 0.12 + Math.random() * 0.3,
            vida: 2.2 + Math.random() * 2.8, edad: 0,
            tam: 0.09 + Math.random() * 0.15,
            chispa: Math.random() < 0.35
          });
        }
        if (s.acum > 1) s.acum = 1;
        for (const p of s.parts) {
          p.edad += dt;
          p.rad += p.vr * dt * (1 - p.edad / p.vida * 0.5);
          p.ang += p.giro * dt;
        }
        s.parts = s.parts.filter((p) => p.edad < p.vida);
      }
    });
  }

  const fy = 1 / Math.tan(0.31);   // focal vertical (fov 0.62)

  // Haz de proyector: cono de luz del disco al borde inferior de la pantalla,
  // en el lienzo 'screen' (se suma como luz al mar). Velo ancho + cono + hebras
  // que laten + filos + motas que suben + la luz que golpea la pantalla.
  function haz(h, s, x, y, R, ent) {
    const { cx, fondo, W } = s.proy;
    const col = s.col, f = s.fase;
    const fuerza = 0.8 + 0.5 * s.foco + 0.8 * ent;
    const iz = cx - W * 0.47, de = cx + W * 0.47;
    const y0 = y - R * 0.5, boca = R * 0.55;
    const cono = (abre, alfa0, alfa1) => {
      const g = h.createLinearGradient(x, y0, cx, fondo);
      g.addColorStop(0, rgb(col, alfa0 * fuerza));
      g.addColorStop(0.5, rgb(col, alfa1 * 0.6 * fuerza));
      g.addColorStop(1, rgb(col, alfa1 * fuerza));
      h.fillStyle = g;
      h.beginPath();
      h.moveTo(x - boca * abre, y0);
      h.lineTo(iz - W * (abre - 1) * 0.5, fondo);
      h.lineTo(de + W * (abre - 1) * 0.5, fondo);
      h.lineTo(x + boca * abre, y0);
      h.closePath(); h.fill();
    };
    cono(1.9, 0.14, 0.07);           // el velo
    cono(1, 0.38, 0.2);              // el cono

    // hebras: rayos finos dentro del cono, cada uno con su latido
    const n = 7;
    h.lineCap = 'round';
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n;
      const late = 0.5 + 0.5 * Math.sin(T * 1.1 + k * 1.9 + f);
      const bx = iz + (de - iz) * u, sx = x + (u - 0.5) * 2 * boca * 0.8;
      const g = h.createLinearGradient(sx, y0, bx, fondo);
      g.addColorStop(0, rgb(BLANCO, (0.25 + 0.35 * late) * fuerza));
      g.addColorStop(1, rgb(col, (0.06 + 0.22 * late) * fuerza));
      h.strokeStyle = g;
      h.lineWidth = 0.8 + 1.4 * late;
      h.beginPath(); h.moveTo(sx, y0); h.lineTo(bx, fondo); h.stroke();
    }
    // los dos filos del cono
    h.strokeStyle = rgb(col, 0.5 * fuerza);
    h.lineWidth = 1;
    h.beginPath();
    h.moveTo(x - boca, y0); h.lineTo(iz, fondo);
    h.moveTo(x + boca, y0); h.lineTo(de, fondo);
    h.stroke();

    // motas de luz que suben por el haz
    if (!reducido) {
      for (let k = 0; k < 9; k++) {
        const u = (k * 0.618 + f) % 1;
        const t = (T * 0.2 + k / 9 + f * 0.3) % 1;
        const px = (x + (u - 0.5) * 2 * boca) * (1 - t) + (iz + (de - iz) * u) * t;
        const py = y0 + (fondo - y0) * t;
        const a = Math.sin(t * Math.PI) * 0.9;
        h.fillStyle = rgb(col, a * 0.4);
        h.beginPath(); h.arc(px, py, 3.2, 0, Math.PI * 2); h.fill();
        h.fillStyle = rgb(BLANCO, a);
        h.beginPath(); h.arc(px, py, 1.3, 0, Math.PI * 2); h.fill();
      }
    }

    // donde la luz golpea la pantalla
    h.save();
    h.translate(cx, fondo); h.scale(1, 0.16);
    const g = h.createRadialGradient(0, 0, 0, 0, 0, W * 0.6);
    g.addColorStop(0, rgb(BLANCO, 0.55 * fuerza));
    g.addColorStop(0.35, rgb(col, 0.4 * fuerza));
    g.addColorStop(1, rgb(col, 0));
    h.fillStyle = g;
    h.beginPath(); h.arc(0, 0, W * 0.6, 0, Math.PI * 2); h.fill();
    h.restore();
  }

  // Lineas guia de cartografo: del pie de la chincheta (en el mar) a su sitio
  // real en la isla. Trazo de espuma punteado sobre un filo oscuro (se lee en
  // mar y en tierra) y un punto con aro en el sitio. Y la sombra del ave.
  function dibujaGuias(d) {
    d.save();
    d.lineCap = 'round';
    const resalta = capa.classList.contains('mapa--resalta');
    const brilla = (ids) => !resalta || ids.some((id) => {
      const p = pins.get(id);
      return p && p.el.classList.contains('pin3d--eco');
    });
    for (const g of guiasPant) {
      d.globalAlpha = brilla(g.ids || []) ? 1 : 0.22;
      const len = Math.hypot(g.x1 - g.x0, g.y1 - g.y0);
      if (len < 8) continue;
      // se detiene un poco antes del punto
      const k = Math.max(0, (len - 4 * g.e) / len);
      const xe = g.x0 + (g.x1 - g.x0) * k, ye = g.y0 + (g.y1 - g.y0) * k;
      d.setLineDash([]);
      d.strokeStyle = 'rgba(5, 20, 28, 0.35)';
      d.lineWidth = 2.6 * g.e;
      d.beginPath(); d.moveTo(g.x0, g.y0); d.lineTo(xe, ye); d.stroke();
      d.setLineDash([3.5 * g.e, 3.5 * g.e]);
      d.lineDashOffset = -T * 6;                       // el punteado fluye hacia la isla
      d.strokeStyle = rgb(BLANCO, 0.9);
      d.lineWidth = 1.2 * g.e;
      d.beginPath(); d.moveTo(g.x0, g.y0); d.lineTo(xe, ye); d.stroke();
      d.setLineDash([]);
      d.fillStyle = 'rgba(5, 20, 28, 0.55)';
      d.beginPath(); d.arc(g.x1, g.y1, 3.6 * g.e, 0, Math.PI * 2); d.fill();
      d.fillStyle = rgb(BLANCO, 1);
      d.beginPath(); d.arc(g.x1, g.y1, 2.2 * g.e, 0, Math.PI * 2); d.fill();
    }
    d.globalAlpha = 1;
    if (sombraAve) {
      if (ave) d.globalAlpha = brilla([ave.dataset.para]) ? 1 : 0.22;
      d.fillStyle = 'rgba(5, 20, 28, 0.28)';
      d.beginPath();
      d.ellipse(sombraAve.x, sombraAve.y, 9 * sombraAve.e, 3 * sombraAve.e, 0, 0, Math.PI * 2);
      d.fill();
    }
    d.restore();
  }

  function dibujaSoles() {
    const dpr = lienzo.width / (ancho || 1);
    for (const [cv, cx] of [[lienzoHalo, cxHalo], [lienzoSoles, cxSoles]]) {
      if (cv.width !== lienzo.width || cv.height !== lienzo.height) {
        cv.width = lienzo.width; cv.height = lienzo.height;
        cv.style.width = ancho + 'px'; cv.style.height = alto + 'px';
      }
      cx.setTransform(1, 0, 0, 1, 0, 0);
      cx.clearRect(0, 0, cv.width, cv.height);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    if (!mvp) return;
    dibujaGuias(cxSoles);
    const orden = soles.filter((s) => s.pant).sort((p, q) => q.pant.prof - p.pant.prof);
    for (const s of orden) {
      const { x, y, r, gx, gy } = s.pant;
      const f = s.fase, col = s.col;
      const ent = s.entra >= 0 ? Math.min(1, (T - s.entra) / 0.5) : 0;
      const R = r * (1 + 0.28 * s.foco + 0.9 * ent * ent);
      const h = cxHalo, d = cxSoles;

      /* --- EL HAZ: el sol proyecta su imagen en una pantalla sobre el mar --- */
      if (s.proy && s.proy.fondo < y - R) haz(h, s, x, y, R, ent);

      /* --- HALO (modo screen: luz de verdad sobre el mapa) --- */
      // la mancha de luz en el suelo, aplastada por la perspectiva
      const aplas = Math.max(0.25, Math.min(0.75, Math.sin(pitch)));
      h.save();
      h.translate(gx, gy); h.scale(1, aplas);
      let g = h.createRadialGradient(0, 0, 0, 0, 0, R * 3.4);
      g.addColorStop(0, rgb(col, 0.55 + 0.25 * s.foco));
      g.addColorStop(0.4, rgb(col, 0.18));
      g.addColorStop(1, rgb(col, 0));
      h.fillStyle = g;
      h.beginPath(); h.arc(0, 0, R * 3.4, 0, Math.PI * 2); h.fill();
      h.restore();

      // el hilo de luz hasta el suelo: un velo ancho y un filo fino
      g = h.createLinearGradient(x, y, gx, gy);
      g.addColorStop(0, rgb(col, 0.5)); g.addColorStop(1, rgb(col, 0.08));
      h.strokeStyle = g; h.lineWidth = Math.max(5, R * 0.6); h.lineCap = 'round';
      h.beginPath(); h.moveTo(x, y + R * 0.6); h.lineTo(gx, gy); h.stroke();
      g = h.createLinearGradient(x, y, gx, gy);
      g.addColorStop(0, rgb(BLANCO, 1)); g.addColorStop(0.55, rgb(col, 0.9)); g.addColorStop(1, rgb(col, 0.4));
      h.strokeStyle = g; h.lineWidth = 2;
      h.beginPath(); h.moveTo(x, y + R * 0.9); h.lineTo(gx, gy); h.stroke();
      // gotas de luz que bajan por el hilo
      if (!reducido) {
        for (let k = 0; k < 3; k++) {
          const u = ((T * 0.32 + k / 3 + f) % 1);
          const px = x + (gx - x) * u, py = y + R + (gy - y - R) * u;
          h.fillStyle = rgb(BLANCO, 0.85 * Math.sin(u * Math.PI));
          h.beginPath(); h.arc(px, py, 1.6, 0, Math.PI * 2); h.fill();
        }
      }

      // el halo que respira
      const resp = 1 + 0.09 * Math.sin(T * 1.6 + f);
      const RH = R * (5.6 + 1.6 * s.foco + 3 * ent) * resp;
      g = h.createRadialGradient(x, y, R * 0.6, x, y, RH);
      g.addColorStop(0, rgb(col, 0.8));
      g.addColorStop(0.2, rgb(col, 0.42));
      g.addColorStop(0.55, rgb(col, 0.12));
      g.addColorStop(1, rgb(col, 0));
      h.fillStyle = g;
      h.beginPath(); h.arc(x, y, RH, 0, Math.PI * 2); h.fill();

      // los rayos: doce largos y cortos que giran lento, ocho finos al reves
      const rayos = (n, rot, largo, corto, ancho, alfa) => {
        if (tactil) {
          // tactil: los rayos largos en un trazado y los cortos en otro, cada
          // grupo con UN degradado radial (el mismo perfil) en vez de uno por rayo
          for (const par of [0, 1]) {
            const Lb = (par ? corto : largo) * R;
            const gr = h.createRadialGradient(x, y, 0, x, y, Lb);
            gr.addColorStop(0, rgb(col, alfa)); gr.addColorStop(0.35, rgb(col, alfa * 0.55)); gr.addColorStop(1, rgb(col, 0));
            h.fillStyle = gr;
            h.beginPath();
            for (let k = par; k < n; k += 2) {
              const a0 = rot + (k / n) * Math.PI * 2;
              const L = Lb * (1 + 0.06 * Math.sin(T * 2.1 + k + f));
              h.moveTo(x + Math.cos(a0 - ancho) * R * 0.95, y + Math.sin(a0 - ancho) * R * 0.95);
              h.lineTo(x + Math.cos(a0) * L, y + Math.sin(a0) * L);
              h.lineTo(x + Math.cos(a0 + ancho) * R * 0.95, y + Math.sin(a0 + ancho) * R * 0.95);
              h.closePath();
            }
            h.fill();
          }
          return;
        }
        for (let k = 0; k < n; k++) {
          const a0 = rot + (k / n) * Math.PI * 2;
          const L = (k % 2 ? corto : largo) * R * (1 + 0.06 * Math.sin(T * 2.1 + k + f));
          const gr = h.createLinearGradient(x, y, x + Math.cos(a0) * L, y + Math.sin(a0) * L);
          gr.addColorStop(0, rgb(col, alfa)); gr.addColorStop(0.35, rgb(col, alfa * 0.55)); gr.addColorStop(1, rgb(col, 0));
          h.fillStyle = gr;
          const w = ancho;
          h.beginPath();
          h.moveTo(x + Math.cos(a0 - w) * R * 0.95, y + Math.sin(a0 - w) * R * 0.95);
          h.lineTo(x + Math.cos(a0) * L, y + Math.sin(a0) * L);
          h.lineTo(x + Math.cos(a0 + w) * R * 0.95, y + Math.sin(a0 + w) * R * 0.95);
          h.closePath(); h.fill();
        }
      };
      rayos(12, T * 0.11 + f, 3.1 + s.foco, 2.1 + 0.6 * s.foco, 0.15, 0.7);
      rayos(8, -T * 0.07 + f * 2, 4.2 + 1.2 * s.foco, 3.4, 0.05, 0.42);

      // las particulas de luz
      if (tactil) {
        // tactil: color fijo y alfa global (sin construir un rgba por mota)
        const cCol = s.css || (s.css = rgb(col, 1)), cBla = rgb(BLANCO, 1);
        for (const p of s.parts) {
          const vida = p.edad / p.vida;
          const alfa = Math.sin(Math.min(1, vida) * Math.PI) * (p.chispa ? 1 : 0.75);
          const px = x + Math.cos(p.ang) * p.rad * R;
          const py = y + Math.sin(p.ang) * p.rad * R * 0.9 - p.edad * p.sube * R;
          const tam = Math.max(1, p.tam * R);
          h.globalAlpha = alfa * 0.45; h.fillStyle = cCol;
          h.beginPath(); h.arc(px, py, tam * 2.4, 0, Math.PI * 2); h.fill();
          h.globalAlpha = alfa; h.fillStyle = p.chispa ? cBla : cCol;
          h.beginPath(); h.arc(px, py, tam, 0, Math.PI * 2); h.fill();
        }
        h.globalAlpha = 1;
      } else for (const p of s.parts) {
        const vida = p.edad / p.vida;
        const alfa = Math.sin(Math.min(1, vida) * Math.PI) * (p.chispa ? 1 : 0.75);
        const px = x + Math.cos(p.ang) * p.rad * R;
        const py = y + Math.sin(p.ang) * p.rad * R * 0.9 - p.edad * p.sube * R;
        const tam = Math.max(1, p.tam * R);
        h.fillStyle = rgb(col, alfa * 0.45);
        h.beginPath(); h.arc(px, py, tam * 2.4, 0, Math.PI * 2); h.fill();
        h.fillStyle = rgb(p.chispa ? BLANCO : col, alfa);
        h.beginPath(); h.arc(px, py, tam, 0, Math.PI * 2); h.fill();
      }

      /* --- DISCO (pintura normal: color pleno) --- */
      // corona: el borde se deshace en luz
      g = d.createRadialGradient(x, y, R * 0.8, x, y, R * 1.75);
      g.addColorStop(0, rgb(col, 0.85)); g.addColorStop(0.4, rgb(col, 0.3)); g.addColorStop(1, rgb(col, 0));
      d.fillStyle = g;
      d.beginPath(); d.arc(x, y, R * 1.75, 0, Math.PI * 2); d.fill();
      // el disco: nucleo blanco calido, cuerpo del color del sol, limbo oscuro
      g = d.createRadialGradient(x - R * 0.22, y - R * 0.25, R * 0.05, x, y, R);
      g.addColorStop(0, rgb(BLANCO, 1));
      g.addColorStop(0.28, rgb(BLANCO.map((v, k) => v * 0.55 + col[k] * 0.45), 1));
      g.addColorStop(0.72, rgb(col, 1));
      g.addColorStop(1, rgb(s.oscuro, 1));
      d.fillStyle = g;
      d.beginPath(); d.arc(x, y, R, 0, Math.PI * 2); d.fill();
      // granulado de la fotosfera: un brillo que gira dentro del disco
      g = d.createRadialGradient(
        x + Math.cos(T * 0.6 + f) * R * 0.35, y + Math.sin(T * 0.6 + f) * R * 0.35, 0,
        x, y, R);
      g.addColorStop(0, rgb(BLANCO, 0.35)); g.addColorStop(0.5, rgb(BLANCO, 0)); g.addColorStop(1, rgb(BLANCO, 0));
      d.fillStyle = g;
      d.beginPath(); d.arc(x, y, R, 0, Math.PI * 2); d.fill();

      // el anillo grabado de atlas: circulo fino a tinta con marcas que giran
      const RA = R * 1.95;
      d.strokeStyle = rgb(TINTA, 0.32 + 0.25 * s.foco);
      d.lineWidth = 0.8;
      d.beginPath(); d.arc(x, y, RA, 0, Math.PI * 2); d.stroke();
      d.beginPath();
      const rotA = T * 0.045 + f;
      for (let k = 0; k < 32; k++) {
        const a0 = rotA + (k / 32) * Math.PI * 2;
        const l = k % 8 === 0 ? 6 : (k % 2 === 0 ? 3.2 : 1.8);
        d.moveTo(x + Math.cos(a0) * RA, y + Math.sin(a0) * RA);
        d.lineTo(x + Math.cos(a0) * (RA + l), y + Math.sin(a0) * (RA + l));
      }
      d.stroke();

      // entrada: una onda de luz que se abre
      if (ent > 0) {
        d.strokeStyle = rgb(col, 1 - ent);
        d.lineWidth = 3 * (1 - ent) + 0.5;
        d.beginPath(); d.arc(x, y, R * (1.5 + ent * 9), 0, Math.PI * 2); d.stroke();
      }
    }
  }

  // Escritura de estilo solo si cambia: en reposo la mayoria de pins y
  // rotulos no se mueven, y reescribir transform/zIndex cada fotograma
  // obliga al navegador a recalcular capas sin necesidad.
  function pon(nodo, prop, v) {
    const c = nodo.__estilo || (nodo.__estilo = {});
    if (c[prop] === v) return;
    c[prop] = v;
    if (prop.startsWith('--')) nodo.style.setProperty(prop, v);
    else nodo.style[prop] = v;
  }

  // el rotulo/boton de cada sol, sobre su disco
  function colocaSoles(sitio) {
    for (const s of soles) {
      const p = sitio(s.w), q = sitio(s.tierra);
      if (!p || !q) {
        s.pant = null; s.proy = null; pon(s.b, 'display', 'none');
        if (s.pantalla) s.pantalla.classList.add('proy3d--fuera');
        continue;
      }
      const r = Math.max(9, Math.min(44, (SOL_RADIO * fy * alto * 0.5) / p.prof));
      s.pant = { x: p.x, y: p.y, r, gx: q.x, gy: q.y, prof: p.prof };
      pon(s.b, 'display', '');
      pon(s.b, 'transform', `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`);
      pon(s.b, '--r', (r * (1 + 0.28 * s.foco)).toFixed(1) + 'px');
      pon(s.b, 'zIndex', String(Math.round(4600 - p.prof * 10)));
    }
    if (estrecho()) ladosRotulo(sitio);
    else if (ladosPuestos) {
      ladosPuestos = false;
      for (const s of soles) {
        s.lado = 'abajo'; s.rect = null; s.b.classList.remove(...LADOS_CLASE);
        s.b.style.removeProperty('--rx'); if (s.b.__estilo) delete s.b.__estilo['--rx'];
      }
      for (const g of pilas) {
        if (!g.ladoOrig || g.lado === g.ladoOrig) continue;
        g.lado = g.ladoOrig;
        g.el.classList.toggle('pila3d--der', g.lado === 'der');
        g.el.classList.toggle('pila3d--izq', g.lado === 'izq');
      }
    }
    colocaPantallas(sitio);
  }

  /* TELEFONO: el rotulo de cada sol (ALTERNATIVE 0X + nombre) se pone bajo,
     sobre, a la izquierda o a la derecha del disco, donde menos tape nombres
     de isla, chinchetas y costa, y sin salirse del mar libre. Solo se
     reconsidera con el dedo quieto, y solo cambia si mejora con claridad
     (asi no salta durante un arrastre). El escritorio no lo usa. */
  // arriba/abajo pueden ademas correrse un tercio de su ancho (< izquierda, > derecha)
  const LADOS = ['abajo', 'arriba', 'izq', 'der', 'abajo<', 'abajo>', 'arriba<', 'arriba>'];
  const LADOS_CLASE = ['sol3d--r-arriba', 'sol3d--r-izq', 'sol3d--r-der'];
  const PREF_LADO = { abajo: 0, arriba: 0.6, izq: 1, der: 1, 'abajo<': 0.5, 'abajo>': 0.5, 'arriba<': 1.1, 'arriba>': 1.1 };
  const corrimiento = (lado, w) => (lado.endsWith('<') ? -0.32 * w : lado.endsWith('>') ? 0.32 * w : 0);
  let ladosPuestos = false, costaMuestra = null, ladoT = 0;
  function rectLado(lado, x, y, r, w, h) {
    x += corrimiento(lado, w);
    lado = lado.replace(/[<>]/, '');
    if (lado === 'abajo') { const y0 = y + r * 2.2 + 10; return { x0: x - w / 2, x1: x + w / 2, y0, y1: y0 + h }; }
    if (lado === 'arriba') { const y1 = y - r * 2.2 - 4; return { x0: x - w / 2, x1: x + w / 2, y0: y1 - h, y1 }; }
    if (lado === 'izq') { const x1 = x - r * 1.9 - 8; return { x0: x1 - w, x1, y0: y - h / 2, y1: y + h / 2 }; }
    const x0 = x + r * 1.9 + 8;
    return { x0, x1: x0 + w, y0: y - h / 2, y1: y + h / 2 };
  }
  function ladosRotulo(sitio) {
    // medir el rotulo una vez (con la letra de telefono ya puesta)
    for (const s of soles) {
      if (!s.rw || s.rwClave !== ancho) {
        const ro = s.b.querySelector('.sol3d__rotulo');
        s.rw = (ro && ro.offsetWidth) || 150; s.rh = (ro && ro.offsetHeight) || 44;
        s.rwClave = ancho;
      }
    }
    const ahora = performance.now();
    const libre = !punteros.size && !arrastro;
    if (ladosPuestos && (!libre || ahora - ladoT < 180)) return;
    ladoT = ahora;
    // las pilas: sus rotulos van a un lado; si por ese lado se salen de la
    // pantalla o caen bajo los mandos, pasan al otro (si alli caben mejor)
    const mandos = el.querySelector('.mapa-mandos');
    const cajaM = el.getBoundingClientRect();
    const rM = mandos && mandos.offsetParent !== null ? mandos.getBoundingClientRect() : null;
    for (const g of pilas) {
      if (!g.ladoOrig) {
        g.ladoOrig = g.el.classList.contains('pila3d--der') ? 'der' : 'izq';
        g.lado = g.ladoOrig;
      }
      // el ancho EN PANTALLA (la pila se escala con la distancia)
      g.rw = 0;
      for (const r of g.el.querySelectorAll('.pin3d__rotulo')) g.rw = Math.max(g.rw, r.getBoundingClientRect().width);
      g.rw = (g.rw || 110) + 12;
      const q = sitio(g.w);
      if (!q) continue;
      const fuera = (lado) => {
        const x0 = lado === 'der' ? q.x + 8 : q.x - 8 - g.rw, x1 = lado === 'der' ? q.x + 8 + g.rw : q.x - 8;
        let f = Math.max(0, 4 - x0) + Math.max(0, x1 - (ancho - 4));
        if (rM) {
          const y0 = q.y - 110, y1 = q.y - 30;
          const mx0 = rM.left - cajaM.left, my0 = rM.top - cajaM.top, my1 = rM.bottom - cajaM.top;
          if (y1 > my0 && y0 < my1) f += Math.max(0, x1 - mx0);
        }
        return f;
      };
      const otro = g.lado === 'der' ? 'izq' : 'der';
      let lado = g.lado;
      if (fuera(g.lado) > 2 && fuera(otro) + 8 < fuera(g.lado)) lado = otro;
      else if (g.lado !== g.ladoOrig && fuera(g.ladoOrig) <= 2) lado = g.ladoOrig;
      if (lado !== g.lado) {
        g.lado = lado;
        g.el.classList.toggle('pila3d--der', lado === 'der');
        g.el.classList.toggle('pila3d--izq', lado === 'izq');
      }
    }
    // obstaculos en pantalla: [x, y, peso]
    const obs = [];
    for (const rt of rotulosIsla) {
      if (rt.cumbre) continue;
      const q = sitio(rt.w);
      if (q) obs.push([q.x, q.y, 4], [q.x - 26, q.y, 2], [q.x + 26, q.y, 2]);
    }
    for (const p of pins.values()) {
      if (p.pila) continue;
      const q = sitio(p.w);
      if (q) obs.push([q.x, q.y - 42, 4], [q.x, q.y + 8, 2], [q.x - 36, q.y + 8, 1.5], [q.x + 36, q.y + 8, 1.5]);
    }
    for (const g of pilas) {
      const q = sitio(g.w);
      if (!q) continue;
      obs.push([q.x, q.y - 70, 4], [q.x, q.y - 40, 3]);
      // la fila de rotulos, hacia su lado
      const sg = g.lado === 'izq' ? -1 : 1;
      for (let k = 20; k < (g.rw || 120); k += 24) obs.push([q.x + sg * k, q.y - 88, 2], [q.x + sg * k, q.y - 55, 2]);
    }
    if (!costaMuestra) {
      costaMuestra = [];
      for (const isla of ISLAS) {
        const c = isla.costa || [];
        for (let k = 0; k < c.length; k += 6) costaMuestra.push(aMundo(c[k][0], c[k][1]));
      }
    }
    for (const [wx, wz] of costaMuestra) {
      const q = sitio([wx, 0, wz]);
      if (q) obs.push([q.x, q.y, 0.6]);
    }
    for (const s of soles) if (s.pant) obs.push([s.pant.x, s.pant.y, 6]);
    const arriba = techoPx + 4, abajo = (bajoPx || alto) - 4;
    // los botones sobre el mapa (zoom, casita, bibliografia) cuentan como ya puestos
    const puestos = [];
    const cajaMapa = el.getBoundingClientRect();
    for (const b of document.querySelectorAll('.mapa-mandos, .biblio-boton')) {
      const r = b.getBoundingClientRect();
      if (r.width) puestos.push({ x0: r.left - cajaMapa.left - 8, x1: r.right - cajaMapa.left + 8, y0: r.top - cajaMapa.top - 6, y1: r.bottom - cajaMapa.top + 6 });
    }
    for (const s of soles) {
      if (!s.pant) continue;
      const { x, y } = s.pant, r = s.pant.r * (1 + 0.28 * s.foco);
      const nota = (lado) => {
        const R = rectLado(lado, x, y, r, s.rw, s.rh);
        let n = PREF_LADO[lado];
        for (const [ox, oy, pe] of obs) {
          if (ox > R.x0 - 4 && ox < R.x1 + 4 && oy > R.y0 - 4 && oy < R.y1 + 4) n += pe;
        }
        // en horizontal el panel abierto es una columna: el rotulo no se mete debajo
        const bordeI = apaisado.matches ? izqPx + 4 : 4;
        n += (Math.max(0, bordeI - R.x0) + Math.max(0, R.x1 - (ancho - 4)) +
              Math.max(0, arriba - R.y0) + Math.max(0, R.y1 - abajo)) * 0.6;
        for (const P of puestos) {
          const ix = Math.min(R.x1, P.x1) - Math.max(R.x0, P.x0), iy = Math.min(R.y1, P.y1) - Math.max(R.y0, P.y0);
          if (ix > 0 && iy > 0) n += (ix * iy) / 60;
        }
        return { n, R };
      };
      let mejor = null;
      for (const lado of LADOS) {
        const v = nota(lado);
        if (!mejor || v.n < mejor.n) mejor = { lado, ...v };
      }
      if (ladosPuestos && s.lado && s.lado !== mejor.lado) {
        const actual = nota(s.lado);
        if (actual.n <= mejor.n + 1.5) mejor = { lado: s.lado, ...actual };
      }
      if (s.lado !== mejor.lado || !ladosPuestos) {
        s.lado = mejor.lado;
        s.b.classList.toggle('sol3d--r-arriba', s.lado.startsWith('arriba'));
        s.b.classList.toggle('sol3d--r-izq', s.lado === 'izq');
        s.b.classList.toggle('sol3d--r-der', s.lado === 'der');
      }
      pon(s.b, '--rx', corrimiento(s.lado, s.rw).toFixed(1) + 'px');
      s.rect = mejor.R;
      puestos.push(mejor.R);
    }
    ladosPuestos = true;
  }

  // La pantalla se ancla al sitio FIJO del sol (no a su orbita): queda quieta
  // y el haz de luz es el que sigue al sol. Ancho y desplazamiento en radios
  // de sol, asi que crece y se aleja con el zoom igual que el disco.
  let techoPx = 0;                     // alto de la banda de titulo sobre el mapa
  let lenteY = 0, lenteX = 0;          // desplazamiento de lente (NDC)
  let izqPx = 0;                       // borde derecho de la columna de actos
  const anclaDe = (s) => [s.base[0], s.suelo0 + SOL_ALTO, s.base[1]];
  function colocaPantallas(sitio) {
    // primera pasada: donde iria cada una y cuanto podria medir
    const PIE = 20, MARGEN = techoPx + 14;
    const plan = [];
    let Wc = Infinity;
    for (const s of soles) {
      if (!s.pantalla) continue;
      const ancla = s.pant ? sitio(anclaDe(s)) : null;
      if (!ancla || estrecho() || ancla.x < izqPx || ancla.x > ancho ||
          ancla.y > alto || ancla.y < techoPx) { plan.push({ s }); continue; }
      const rB = Math.max(9, Math.min(44, (SOL_RADIO * fy * alto * 0.5) / ancla.prof));
      const fondoQuieto = ancla.y - rB * 3.2 - 14;
      // si no hay sitio arriba se encoge; se mide sin el vaiven (no parpadea)
      const W = Math.min(300, Math.max(140, rB * 11.5), (fondoQuieto - PIE - MARGEN) * 16 / 11);
      Wc = Math.min(Wc, W);
      plan.push({ s, ancla, rB, fondoQuieto });
    }
    // segunda pasada: las tres del MISMO ancho; si ni encogidas caben, ninguna
    const mostrar = Wc >= 104 && Wc !== Infinity;
    for (const { s, ancla, rB, fondoQuieto } of plan) {
      const pe = s.pantalla;
      if (!mostrar || !ancla) { pe.classList.add('proy3d--fuera'); s.proy = null; continue; }
      const W = Wc;
      const vaiven = reducido ? 0 : Math.sin(T * 0.7 + s.fase) * 3.5;
      const fondo = fondoQuieto + vaiven;
      // de lado: dentro del mar libre, entre la columna de actos y el borde
      const lo = izqPx + W / 2 + 14, hi = ancho - W / 2 - 24;
      if (lo > hi) { pe.classList.add('proy3d--fuera'); s.proy = null; continue; }
      const cx = Math.max(lo, Math.min(hi, ancla.x + s.dx * rB));
      pe.classList.remove('proy3d--fuera');
      pon(pe, 'width', W.toFixed(1) + 'px');
      pon(pe, 'transform', `translate(${cx.toFixed(1)}px, ${fondo.toFixed(1)}px) translate(-50%, -100%)`);
      s.proy = { cx, fondo, W };
    }
  }

  for (const s of soles) {
    const marca = (si) => {
      s.b.classList.toggle('sol3d--foco', si);
      if (s.pantalla) s.pantalla.classList.toggle('proy3d--foco', si);
    };
    const encender = () => { s.objetivo = 1; marca(true); pedir(); };
    const apagar = () => { s.objetivo = 0; marca(false); pedir(); };
    s.b.addEventListener('pointerenter', encender);
    s.b.addEventListener('pointerleave', apagar);
    s.b.addEventListener('focus', () => { encender(); anuncia(`Alternative ${s.a.n}. ${s.a.nombre}. ${s.a.lema || ''}`); });
    s.b.addEventListener('blur', apagar);
    if (s.pantalla) {
      s.pantalla.addEventListener('pointerenter', encender);
      s.pantalla.addEventListener('pointerleave', apagar);
      s.pantalla.addEventListener('click', () => s.b.click());
    }
    s.b.addEventListener('click', () => {
      if (arrastro || s.entra >= 0) return;
      const ir = () => { s.entra = -1; location.hash = `#/alt/${s.a.id}`; };
      if (reducido || !raf) { ir(); return; }
      s.entra = T;
      s.b.classList.add('sol3d--entra');
      setTimeout(() => { s.b.classList.remove('sol3d--entra'); ir(); }, 520);
    });
  }

  /* --- camara orbital --------------------------------------------------------- */
  // encuadre inicial: los tres soles a la vista, Kauaʻi libre del panel de actos
  const BASE = { yaw: -0.38, pitch: 0.63, dist: 9.3, tx: -1.0, tz: 0.45 };
  const DIST0 = BASE.dist;                 // encuadrar() puede alejar BASE.dist en pantallas pequenas
  // Telefono en vertical: la cadena (de Niʻihau a Hawaiʻi) se gira en diagonal
  // y se mira algo mas desde arriba, para que llene la pantalla alta en vez
  // de quedar como una franja fina. El escritorio conserva BASE_ESCRITORIO.
  const BASE_ESCRITORIO = { yaw: BASE.yaw, pitch: BASE.pitch, tx: BASE.tx, tz: BASE.tz };
  const BASE_MOVIL = { yaw: 0.5, pitch: 1.02, tx: 0.85, tz: 0.3 };
  // giros que prueba el encuadre de telefono (BASE_MOVIL.yaw es el preferido)
  const GIROS_MOVIL = [0.35, 0.5, 0.65, 0.8, 0.95, 1.1, 1.25, 1.4];
  let yaw = BASE.yaw, pitch = BASE.pitch, dist = BASE.dist;
  let tx = BASE.tx, tz = BASE.tz;          // el punto del mundo que se mira
  let ancho = 1, alto = 1, mvp = null;
  // mapa estrecho (telefono): se puede alejar mas, con mar y reticula largos
  // telefono en horizontal (apaisado y bajo, tactil): se encuadra como el
  // telefono, con el panel como columna a la izquierda (css/23-movil.css)
  const apaisado = window.matchMedia('(orientation: landscape) and (max-height: 520px) and (pointer: coarse)');
  const estrecho = () => ancho < 760 || apaisado.matches;
  // giros que prueba el encuadre apaisado: la cadena tumbada a lo ancho
  const GIROS_APAISADO = [-0.7, -0.5, -0.35, -0.2, -0.05, 0.1, 0.25, 0.4];
  // el usuario ya movio la camara: los re-encuadres de telefono no la pisan
  let tocada = false;
  let distMaxMovil = 18;
  const distMax = () => (estrecho() ? Math.max(18, distMaxMovil) : 18);

  // la camara sola (sin GL ni DOM): fija mvp para el tamano ancho x alto y
  // devuelve el ojo. El desplazamiento de lente (lenteX, lenteY, en NDC)
  // corre la imagen entera sin cambiar la perspectiva.
  function camara() {
    const ojo = [
      tx + Math.sin(yaw) * Math.cos(pitch) * dist,
      Math.sin(pitch) * dist,
      tz + Math.cos(yaw) * Math.cos(pitch) * dist
    ];
    const vista = mirarA(ojo, [tx, 0, tz]);
    const proy = estrecho() ? perspectiva(0.62, ancho / alto, 0.25, 320)
      : perspectiva(0.62, ancho / alto, 0.1, 80);
    mvp = porMatriz(proy, vista);
    if (lenteX || lenteY) {
      for (let c = 0; c < 4; c++) {
        mvp[c * 4] -= lenteX * mvp[c * 4 + 3];
        mvp[c * 4 + 1] -= lenteY * mvp[c * 4 + 3];
      }
    }
    return ojo;
  }

  // El punto del plano del mar (y = 0) bajo un pixel del mapa, con la camara
  // de ahora (mvp, lente incluida). null si el rayo no llega al mar.
  function sueloBajo(px, py) {
    if (!mvp) return null;
    const inv = invierte(mvp);
    if (!inv) return null;
    const nx = (px / ancho) * 2 - 1, ny = 1 - (py / alto) * 2;
    const desp = (z) => {
      const v = [0, 0, 0, 0];
      for (let r = 0; r < 4; r++) v[r] = inv[r] * nx + inv[4 + r] * ny + inv[8 + r] * z + inv[12 + r];
      return [v[0] / v[3], v[1] / v[3], v[2] / v[3]];
    };
    const a = desp(-1), b = desp(1);
    if (!(a[1] > b[1])) return null;                 // el rayo no baja
    const t = a[1] / (a[1] - b[1]);
    if (!(t >= 0)) return null;
    const x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t;
    if (Math.hypot(x - tx, z - tz) > dist * 6) return null;   // casi en el horizonte
    return [x, z];
  }

  // Pantalla tactil (telefono, tableta): menos pixeles y menos fotogramas en
  // reposo, para que el dedo mande y el mapa no se cuelgue ni caliente.
  const tactil = window.matchMedia('(pointer: coarse)').matches;
  let tUltimo = 0;

  function render(dt = 0) {
    const dpr = Math.min(window.devicePixelRatio || 1, tactil ? 1.25 : 2);
    const cw = el.clientWidth, ch = el.clientHeight;
    if (!cw || !ch) return;
    // en pixeles enteros: con dpr 1.25 (390 x 1.25 = 487.5) la comparacion
    // fallaba SIEMPRE y el lienzo GL se reasignaba en cada fotograma
    const bw = Math.round(cw * dpr), bh = Math.round(ch * dpr);
    if (lienzo.width !== bw || lienzo.height !== bh) {
      lienzo.width = bw; lienzo.height = bh;
      lienzo.style.width = cw + 'px'; lienzo.style.height = ch + 'px';
    }
    ancho = cw; alto = ch;
    avanzaViaje(dt);
    gl.viewport(0, 0, lienzo.width, lienzo.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const ojo = camara();
    const m = new Float32Array(mvp);

    mueveSoles(dt);    // posiciones, foco y particulas de este frame
    luzOjo = ojo; luzT = T;
    dibujaEscena(m);   // mar, reticula, relieve (todo en buffers ya subidos)
    colocar();
    dibujaSoles();
  }

  /* --- EL BUCLE: solo con la portada a la vista ------------------------------
     body[data-estado="nube"] y la pestana visible. En lectura se para; con
     movimiento reducido no hay bucle y se pinta solo al interactuar. ------- */
  let raf = 0, vivo = true;
  const activo = () => vivo && !reducido && document.body.dataset.estado === 'nube' &&
    !document.hidden && el.isConnected;
  function bucle(ms) {
    raf = 0;
    if (!activo()) return;
    if (tactil && panId === null && !viaje && !inercia && ms - tUltimo < 33) { raf = requestAnimationFrame(bucle); return; }
    tUltimo = ms;
    const t = ms / 1000;
    const dt = tPrev ? Math.min(0.05, Math.max(0, t - tPrev)) : 0;
    tPrev = t;
    T += dt;
    render(dt);
    raf = requestAnimationFrame(bucle);
  }
  // VIAJE: la camara de telefono se desliza a su nuevo encuadre (al plegar o
  // abrir el panel) en vez de saltar. INERCIA: tras soltar un arrastre con
  // el dedo, el mapa sigue un poco y frena.
  let viaje = null, inercia = null;
  const suave = (u) => 1 - Math.pow(1 - u, 3);
  function avanzaViaje(dt) {
    if (viaje) {
      const u = Math.min(1, (performance.now() - viaje.t0) / viaje.dur);
      const k = suave(u);
      dist = viaje.d0 + (viaje.d1 - viaje.d0) * k;
      if (viaje.w0 != null) yaw = viaje.w0 + (viaje.w1 - viaje.w0) * k;
      lenteX = viaje.x0 + (viaje.x1 - viaje.x0) * k;
      lenteY = viaje.y0 + (viaje.y1 - viaje.y0) * k;
      if (u >= 1) viaje = null;
    }
    if (inercia && dt > 0) {
      tx += inercia.vx * dt; tz += inercia.vz * dt; acota();
      const fr = Math.exp(-dt * 4.2);
      inercia.vx *= fr; inercia.vz *= fr;
      if (Math.hypot(inercia.vx, inercia.vz) < dist * 0.004) inercia = null;
    }
  }

  let panelAntes = document.body.dataset.panel || '';
  function vigilar() {
    const panelAhora = document.body.dataset.panel || '';
    if (panelAhora !== panelAntes) {
      panelAntes = panelAhora;
      if (estrecho()) encuadrar(true);
    }
    if (document.body.dataset.estado !== 'nube' && typeof callar === 'function') callar();
    if (activo()) {
      if (!raf) { tPrev = 0; raf = requestAnimationFrame(bucle); }
    } else {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      if (vivo && document.body.dataset.estado === 'nube') pedir();
    }
  }
  // con el bucle en marcha no hace falta pintar a mano
  function pedir() { if (!raf) render(0); }
  const vigia = new MutationObserver(vigilar);
  vigia.observe(document.body, { attributes: true, attributeFilter: ['data-estado', 'data-panel'] });
  document.addEventListener('visibilitychange', vigilar);

  const guiasPant = [];        // lineas guia de este frame (pantalla)
  let sombraAve = null;        // la sombra del ave sobre el agua
  function colocar() {
    if (!mvp) return;
    sombraAve = null;
    const sitio = (w) => {
      const p = proyecta(mvp, w);
      if (p.w <= 0) return null;
      return { x: (p.x * 0.5 + 0.5) * ancho, y: (-p.y * 0.5 + 0.5) * alto, prof: p.w };
    };
    const escalaDe = (s) => Math.max(0.62, Math.min(1.15, 9.5 / s.prof));
    const planta = (nodo, s) => {
      pon(nodo, 'display', '');
      pon(nodo, 'transform', `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) translate(-50%, -100%) scale(${escalaDe(s).toFixed(3)})`);
      pon(nodo, 'zIndex', String(Math.round(4000 - s.prof * 100)));
    };
    guiasPant.length = 0;
    const guia = (s, ancla, ids, off = 0) => {
      const a = ancla && sitio(ancla);
      const e = escalaDe(s);
      if (a) guiasPant.push({ x0: s.x, y0: s.y - off * e, x1: a.x, y1: a.y, e, ids });
    };
    // el 09 sobre su elipse, detras del ave; el ave delante, volando
    const elipse = (o, ang, h) => {
      const [x, z] = aMundo(o.cx + o.rx * Math.cos(ang), o.cy + o.ry * Math.sin(ang));
      return [x, Math.max(0.012, alturaEn(x, z)) + h, z];
    };
    for (const p of pins.values()) {
      if (!p.orbita) continue;
      const q = elipse(p.orbita, angAve - 0.95, 0);
      p.w[0] = q[0]; p.w[1] = q[1]; p.w[2] = q[2];   // en su sitio: la ficha lo sigue
      if (ave) {
        const a0 = sitio(elipse(p.orbita, angAve, 0.3));
        const a1 = sitio(elipse(p.orbita, angAve + 0.04, 0.3));
        const g0 = sitio(elipse(p.orbita, angAve, 0));
        if (!a0 || !a1) { pon(ave, 'display', 'none'); continue; }
        pon(ave, 'display', '');
        // vista cenital: la silueta es simetrica, basta girarla hacia su rumbo
        const rumbo = Math.atan2(a1.y - a0.y, a1.x - a0.x);
        pon(ave, 'transform', `translate(${a0.x.toFixed(1)}px, ${a0.y.toFixed(1)}px) translate(-50%, -50%) ` +
          `rotate(${(rumbo * 180 / Math.PI).toFixed(1)}deg) scale(${(escalaDe(a0) * 1.35).toFixed(3)})`);
        pon(ave, 'zIndex', String(Math.round(4000 - a0.prof * 100) - 1));
        if (g0) sombraAve = { x: g0.x, y: g0.y, e: escalaDe(g0) };
      }
    }
    for (const p of pins.values()) {
      if (p.pila) continue;
      const s = sitio(p.w);
      if (!s) { pon(p.el, 'display', 'none'); continue; }
      planta(p.el, s);
      if (p.ancla) {
        // del borde inferior del boton (bajo el rotulo) al centro de la sombra
        if (p.off == null && p.el.offsetHeight) {
          const sombra = p.el.querySelector('.pin3d__sombra');
          p.off = sombra ? p.el.offsetHeight - (sombra.offsetTop + sombra.offsetHeight / 2) : 0;
        }
        guia(s, p.ancla, [p.el.dataset.id], p.off || 0);
      }
    }
    for (const g of pilas) {
      const s = sitio(g.w);
      if (!s) { pon(g.el, 'display', 'none'); continue; }
      planta(g.el, s);
      guia(s, g.ancla, g.ids, 6);
    }
    for (const { el: r, w, cumbre } of rotulosIsla) {
      const s = sitio(w);
      if (!s) { pon(r, 'display', 'none'); continue; }
      pon(r, 'display', '');
      // la cumbre se apoya con su triangulo en el punto; la isla se centra
      pon(r, 'transform', `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) translate(-50%, ${cumbre ? '-100%' : '-50%'})`);
    }
    colocaSoles(sitio);
    // un nombre de isla o de cumbre que cae bajo el rotulo de un sol se retira
    for (const rt of rotulosIsla) {
      const s = rt.el.style.display === 'none' ? null : sitio(rt.w);
      let tapado = false;
      if (s) {
        const yR = s.y - (rt.cumbre ? 14 : 0);
        for (const so of soles) {
          if (!so.pant) continue;
          if (ladosPuestos && so.rect) {
            // telefono: el rectangulo real del rotulo, donde quiera que este
            const R = so.rect;
            if (s.x > R.x0 - 8 && s.x < R.x1 + 8 && yR > R.y0 - 8 && yR < R.y1 + 8) { tapado = true; break; }
            continue;
          }
          const { x, y, r } = so.pant;
          const arriba = y - r * 2.2, abajo = y + r * 2.2 + 72 + 44 * so.foco;
          if (Math.abs(s.x - x) < 120 && yR > arriba && yR < abajo) { tapado = true; break; }
        }
      }
      rt.el.classList.toggle('rotulo3d--tapado', tapado);
    }

    // la ventana flotante, anclada a su chincheta
    if (fichaW && !ficha.hidden) {
      const s = sitio(fichaW);
      if (!s) { pon(ficha, 'display', 'none'); }
      else {
        pon(ficha, 'display', '');
        let e2 = Math.max(0.6, Math.min(1.15, 9.5 / s.prof));
        // telefono apaisado: la ficha nunca mas alta que el mapa (si no, el
        // boton de entrar queda cortado bajo el borde)
        // y bajo el rotulo del canto del ave, que en apaisado vive arriba
        const cantoV = apaisado.matches ? el.querySelector('.mapa-canto:not([hidden])') : null;
        const techoF = cantoV ? Math.max(techoPx, cantoV.offsetTop + cantoV.offsetHeight + 4) : techoPx;
        if (apaisado.matches) {
          const hBase = ficha.offsetHeight || 320;
          const cabe = (el.clientHeight - techoF - 14) / hBase;
          if (cabe > 0) e2 = Math.min(e2, cabe);
        }
        const altoPin = ((pins.get(fichaId) || {}).alto || 84) * Math.max(0.62, Math.min(1.15, 9.5 / s.prof));
        let px = s.x + 14, py = s.y - altoPin;
        const wFicha = (ficha.offsetWidth || 300) * e2;
        const hFicha = (ficha.offsetHeight || 320) * e2;
        // telefono apaisado: la ficha no se mete bajo los mandos + - ⌂ ni bajo
        // Bibliography (columna derecha) ni bajo el panel abierto (izquierda)
        let derecha = ancho - 10, izquierda = 8;
        if (apaisado.matches) {
          const caja0 = el.getBoundingClientRect();
          for (const sel of ['.mapa-mandos', '.biblio-boton']) {
            const n = document.querySelector(sel);
            if (n && n.offsetParent !== null) derecha = Math.min(derecha, n.getBoundingClientRect().left - caja0.left - 8);
          }
          izquierda = izqPx + 8;
        }
        const izq = px + wFicha > derecha;             // sin sitio a la derecha
        if (izq) px = s.x - 14;
        if (apaisado.matches) {
          px = izq ? Math.max(px, izquierda + wFicha) : Math.min(px, derecha - wFicha);
        }
        py = Math.max(py, techoF + hFicha + 8);        // ni por arriba ni bajo la banda
        if (apaisado.matches) py = Math.min(py, el.clientHeight - 6);
        ficha.classList.toggle('ficha3d--izq', izq);
        ficha.style.transform =
          `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px) translate(${izq ? '-100%' : '0'}, -100%) scale(${e2.toFixed(3)})`;
      }
    }
  }

  /* --- interaccion ---------------------------------------------------------
     Convencion GIS: ARRASTRAR DESLIZA el mapa (pan); el boton derecho (o
     Ctrl+arrastre) ORBITA. Los gestos van sobre el contenedor entero, con
     captura DIFERIDA: asi deslizar funciona aunque el dedo caiga sobre una
     chincheta, y el clic de la chincheta sigue vivo si no hubo arrastre. --- */
  let panId = null, px0 = 0, py0 = 0, movido = 0, arrastro = false, giro = false;
  /* Tactil (dedo o lapiz): cada puntero en 'punteros' (coordenadas del mapa).
     Un dedo DESLIZA 1:1 sobre el plano del mar: el punto que estaba bajo el
     dedo sigue bajo el dedo. Dos dedos: PELLIZCO (zoom anclado al punto medio)
     y deslizar con el punto medio. Al soltar, un poco de inercia. El raton
     sigue exactamente como antes. */
  const punteros = new Map();
  let caja = null, muestras = [], tMovPrev = 0;

  // los limites del punto mirado; en el telefono, con la camara mas lejos y
  // girada, el archipielago necesita mas margen (si no, el dedo choca)
  function acota() {
    const m = estrecho() ? 3 : 0;
    tx = Math.max(-4.5 - m, Math.min(5.5 + m, tx));
    tz = Math.max(-3.5 - m, Math.min(4.2 + m, tz));
  }
  // corre la camara para que el suelo que estaba en (xa, ya) quede en (xb, yb)
  function arrastraSuelo(xa, ya, xb, yb) {
    camara();
    const g0 = sueloBajo(xa, ya), g1 = sueloBajo(xb, yb);
    let dX, dZ;
    if (g0 && g1) { dX = g0[0] - g1[0]; dZ = g0[1] - g1[1]; }
    else {
      // cerca del horizonte: la escala del punto mirado
      const k = dist / (fy * (alto || 600) * 0.5);
      const dx = xb - xa, dy = yb - ya;
      const rX = Math.cos(yaw), rZ = -Math.sin(yaw), fX = -Math.sin(yaw), fZ = -Math.cos(yaw);
      dX = -(dx * rX - dy * fX) * k; dZ = -(dx * rZ - dy * fZ) * k;
    }
    const x0 = tx, z0 = tz;
    tx += dX; tz += dZ; acota();
    camara();
    return [tx - x0, tz - z0];
  }
  function quieto() { viaje = null; inercia = null; tocada = true; }

  el.addEventListener('contextmenu', (e) => e.preventDefault());

  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.mapa-mandos')) return;        // los botones, en paz
    if (e.pointerType !== 'mouse') {
      caja = el.getBoundingClientRect();
      const q = { x: e.clientX - caja.left, y: e.clientY - caja.top };
      inercia = null; viaje = null;
      punteros.set(e.pointerId, q);
      muestras = []; tMovPrev = 0;
      if (punteros.size === 1) {
        panId = e.pointerId; movido = 0; giro = false;
        px0 = q.x; py0 = q.y;
      } else {
        // segundo dedo: empieza el pellizco (ya no es un toque)
        arrastro = true; tocada = true;
        el.classList.add('mapa--agarrado');
        for (const id of punteros.keys()) { try { el.setPointerCapture(id); } catch {} }
      }
      return;
    }
    panId = e.pointerId; movido = 0;
    giro = e.button === 2 || e.ctrlKey;                  // derecho u Ctrl: orbita
    px0 = e.clientX; py0 = e.clientY;
  });
  el.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') {
      if (!punteros.has(e.pointerId) || !caja) return;
      const q = { x: e.clientX - caja.left, y: e.clientY - caja.top };
      if (punteros.size >= 2) {
        const [ia, ib] = [...punteros.keys()];
        const oa = punteros.get(ia), ob = punteros.get(ib);
        punteros.set(e.pointerId, q);
        const na = punteros.get(ia), nb = punteros.get(ib);
        const d0 = Math.hypot(oa.x - ob.x, oa.y - ob.y), d1 = Math.hypot(na.x - nb.x, na.y - nb.y);
        const m0x = (oa.x + ob.x) / 2, m0y = (oa.y + ob.y) / 2;
        const m1x = (na.x + nb.x) / 2, m1y = (na.y + nb.y) / 2;
        camara();
        const G = sueloBajo(m0x, m0y);
        if (d0 > 8 && d1 > 8) dist = Math.max(4.2, Math.min(distMax(), dist * d0 / d1));
        camara();
        const P = sueloBajo(m1x, m1y);
        if (G && P) { tx += G[0] - P[0]; tz += G[1] - P[1]; acota(); }
        muestras = []; tMovPrev = 0;
        pedir();
        return;
      }
      if (e.pointerId !== panId) return;
      punteros.set(e.pointerId, q);
      movido += Math.abs(q.x - px0) + Math.abs(q.y - py0);
      if (movido <= 3 && !arrastro) return;              // aun puede ser un toque
      if (!arrastro) { try { el.setPointerCapture(e.pointerId); } catch {} }
      arrastro = true; tocada = true;
      el.classList.add('mapa--agarrado');
      const [mx, mz] = arrastraSuelo(px0, py0, q.x, q.y);
      px0 = q.x; py0 = q.y;
      // la hora del EVENTO (cuando se movio el dedo), no la del manejador: con
      // la CPU lenta el manejador llega tarde y la inercia se perdia
      const ahora = e.timeStamp || performance.now();
      const ant = muestras.length ? muestras[muestras.length - 1].t : (tMovPrev || ahora - 16);
      tMovPrev = ahora;
      muestras.push({ t: ahora, x: mx, z: mz, dt: Math.max(1, ahora - ant) });
      while (muestras.length > 1 && ahora - muestras[0].t > 150) muestras.shift();
      pedir();
      return;
    }
    if (e.pointerId !== panId) return;
    const dx = e.clientX - px0, dy = e.clientY - py0;
    px0 = e.clientX; py0 = e.clientY;
    movido += Math.abs(dx) + Math.abs(dy);
    if (movido > 3) {
      if (!arrastro) { try { el.setPointerCapture(e.pointerId); } catch {} }
      arrastro = true; tocada = true;
      el.classList.add('mapa--agarrado');
      if (giro) {
        yaw -= dx * 0.0052;
        pitch = Math.max(0.22, Math.min(1.25, pitch + dy * 0.004));
      } else {
        // deslizar: el mundo sigue al cursor sobre el plano del mar
        const s = (dist * 1.45) / (alto || 600);
        const rX = Math.cos(yaw), rZ = -Math.sin(yaw);     // derecha en pantalla
        const fX = -Math.sin(yaw), fZ = -Math.cos(yaw);    // fondo en pantalla
        tx -= (dx * rX - dy * fX) * s;
        tz -= (dx * rZ - dy * fZ) * s;
        tx = Math.max(-4.5, Math.min(5.5, tx));
        tz = Math.max(-3.5, Math.min(4.2, tz));
      }
      pedir();
    }
  });
  const soltar = (e) => {
    if (e.pointerType !== 'mouse') {
      if (!punteros.has(e.pointerId)) return;
      punteros.delete(e.pointerId);
      if (punteros.size) {
        // queda un dedo: sigue deslizando desde donde esta, sin salto
        const [id, q] = [...punteros.entries()][0];
        panId = id; px0 = q.x; py0 = q.y; muestras = []; tMovPrev = 0;
        return;
      }
      // inercia: la velocidad de los ultimos ~110 ms, si el dedo no se paro
      const ahora = e.timeStamp || performance.now();
      if (e.type === 'pointerup' && arrastro && !reducido && muestras.length > 0 &&
          ahora - muestras[muestras.length - 1].t < 90) {
        const dt = Math.max(16, muestras.reduce((a, m) => a + m.dt, 0)) / 1000;
        const vx = muestras.reduce((a, m) => a + m.x, 0) / dt;
        const vz = muestras.reduce((a, m) => a + m.z, 0) / dt;
        const v = Math.hypot(vx, vz);
        if (v > dist * 0.12) {
          const k = Math.min(1, (dist * 3) / v);           // sin latigazos
          inercia = { vx: vx * k, vz: vz * k };
        }
      }
      muestras = []; tMovPrev = 0;
    }
    panId = null;
    el.classList.remove('mapa--agarrado');
    setTimeout(() => { arrastro = false; }, 0);
  };
  el.addEventListener('pointerup', soltar);
  el.addEventListener('pointercancel', soltar);

  el.addEventListener('wheel', (e) => {
    e.preventDefault();
    quieto();
    dist = Math.max(4.2, Math.min(distMax(), dist * (e.deltaY > 0 ? 1.11 : 1 / 1.11)));
    pedir();
  }, { passive: false });

  for (const boton of el.querySelectorAll('.mapa-mandos button')) {
    boton.addEventListener('click', () => {
      const acc = boton.dataset.acc;
      if (acc === 'mas') { quieto(); dist = Math.max(4.2, dist / 1.25); }
      else if (acc === 'menos') { quieto(); dist = Math.min(distMax(), dist * 1.25); }
      else {
        viaje = null; inercia = null; tocada = false;
        yaw = BASE.yaw; pitch = BASE.pitch; dist = BASE.dist; tx = BASE.tx; tz = BASE.tz;
        // en el telefono la casita vuelve al encuadre de TODO el archipielago,
        // con el panel como este ahora
        if (estrecho()) { encuadrar(false); return; }
      }
      pedir();
    });
  }

  /* --- LA VENTANA FLOTANTE EN EL MUNDO -----------------------------------
     Vive DENTRO de la escena, anclada a su chincheta con un piquito: clic en
     un pin la abre y se queda; clic en otro pin la cambia; clic en el mar
     (o la ×, o Escape) la cierra. Al acercarte con la rueda crece contigo,
     porque se proyecta y escala igual que los pins. ----------------------- */
  let fichaId = null, fichaW = null;
  function siguienteSinLeer() { return nodos.find((nd) => !visitados.has(nd.id)) || nodos[0]; }

  function abrirFicha(id) {
    const nd = porId.get(id);
    const ancla = pins.get(id);
    if (!nd || !ancla) return;
    if (id !== fichaId) {
      fichaId = id;
      fichaW = ancla.w;
      const esSiguiente = !visitados.has(id) && siguienteSinLeer().id === id;
      ficha.innerHTML = pintarFicha(nd, visitados.has(id), textos, esSiguiente);
      ficha.style.setProperty('--isla-ficha', `var(--isla-${nd.isla || 'kahoolawe'})`);
      ficha.style.setProperty('--isla-ficha-t', `var(--isla-${nd.isla || 'kahoolawe'}-t)`);
      const acto = ACTO_POR_MOKU.get(nd.moku);
      ficha.style.setProperty('--sello-color', acto ? `var(${acto.color})` : 'var(--acento)');
      ficha.hidden = false;
    }
    for (const [pid, { el: pe }] of pins) pe.classList.toggle('pin3d--abierta', pid === id);
    colocar();
  }

  function cerrarFicha() {
    fichaId = null; fichaW = null;
    ficha.hidden = true;
    for (const { el: pe } of pins.values()) pe.classList.remove('pin3d--abierta');
  }

  ficha.addEventListener('click', (e) => {
    if (e.target.closest('.ficha3d__cerrar')) cerrarFicha();
  });

  // clic limpio sobre el MAR (el lienzo): la ventana se despide
  lienzo.addEventListener('click', () => { if (!arrastro) cerrarFicha(); });

  el.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && fichaId) { e.stopPropagation(); cerrarFicha(); }
  });

  for (const [id, { el: pin }] of pins) {
    pin.addEventListener('focus', () => {
      const nd = porId.get(id);
      if (nd) anuncia(`${nd.titulo}. ${nd.titulo_en || ''}`);
    });
    pin.addEventListener('click', () => { if (!arrastro) abrirFicha(id); });
  }
  // el ave y su 09 se paran bajo el raton, para poder pulsarlos
  if (ave) {
    const quieta = (si) => () => { pausaAve = si; ave.classList.toggle('ave3d--quieta', si); };
    const p09 = pins.get(ave.dataset.para);
    for (const nodo of [ave, p09 && p09.el].filter(Boolean)) {
      nodo.addEventListener('pointerenter', quieta(true));
      nodo.addEventListener('pointerleave', quieta(false));
    }
    ave.addEventListener('mousedown', (e) => e.preventDefault());
    ave.addEventListener('click', () => { if (!arrastro) { abrirFicha(ave.dataset.para); cantar(); } });
  }

  /* --- EL CANTO: el ave canta con la grabacion real del ʻōʻō de Kauaʻi --------
     Macaulay Library ML6049, 6 de junio de 1975, C. Fred Zeillemaker. NO se
     aloja (sus terminos lo piden): se escucha en directo desde el servidor de
     Cornell, asi que necesita conexion. Clic en el ave: suena; otro clic: calla.
     Se apaga sola al salir de la portada. */
  const CANTO_URL = 'https://cdn.download.ams.birds.cornell.edu/api/v1/asset/6049/audio';
  let canto = null, avisoCanto = null;
  function avisa(html, cls) {
    if (!avisoCanto) {
      avisoCanto = document.createElement('p');
      avisoCanto.className = 'mapa-canto';
      avisoCanto.setAttribute('role', 'status');
      el.appendChild(avisoCanto);
    }
    avisoCanto.className = 'mapa-canto' + (cls ? ' ' + cls : '');
    avisoCanto.innerHTML = html;
    avisoCanto.hidden = !html;
  }
  function callar() {
    if (canto && !canto.paused) canto.pause();
    if (ave) ave.classList.remove('ave3d--canta');
    avisa('');
  }
  function cantar() {
    if (!ave) return;
    if (canto && !canto.paused) { callar(); return; }
    if (!canto) {
      canto = new Audio();
      canto.preload = 'none';
      canto.src = CANTO_URL;
      canto.addEventListener('ended', callar);
    }
    canto.currentTime = 0;
    avisa('<b>♪</b> Loading the song of the Kauaʻi ʻōʻō…');
    canto.play().then(() => {
      ave.classList.add('ave3d--canta');
      avisa('<b>♪</b> The Kauaʻi ʻōʻō, recorded in the Alakaʻi on 6 June 1975 by C. Fred Zeillemaker. ' +
        'Macaulay Library ML6049, played from the Cornell Lab, not hosted here. <i>Click the bird to stop.</i>');
    }).catch(() => {
      ave.classList.remove('ave3d--canta');
      avisa('The song plays from the Macaulay Library and needs an internet connection.', 'mapa-canto--sin');
      setTimeout(() => { if (canto && canto.paused) avisa(''); }, 5000);
    });
  }

  /* --- siguiente sin leer: anillo estatico -------------------------------------- */
  function marcarSiguiente() {
    const sig = siguienteSinLeer();
    for (const [id, { el: pin }] of pins) {
      pin.classList.toggle('pin3d--siguiente', id === sig.id);
    }
  }
  marcarSiguiente();

  /* --- arranque ------------------------------------------------------------------ */
  // la banda de titulo flota encima del mapa: las pantallas no deben meterse debajo
  // y la columna de actos a la izquierda: las pantallas se quedan en el mar libre
  const banda = document.querySelector('.portada__banda');
  const columna = document.querySelector('.portada__cabeza');
  function medirTecho() {
    techoPx = 0; izqPx = 0;
    const caja = el.getBoundingClientRect();
    if (banda && banda.offsetParent !== null) {
      techoPx = Math.max(0, banda.getBoundingClientRect().bottom - caja.top);
    }
    if (columna && columna.offsetParent !== null) {
      izqPx = Math.max(0, columna.getBoundingClientRect().right - caja.left);
    }
    // telefono: el borde inferior del mar libre. Con el panel abierto, su
    // borde de arriba (sin el translate de la animacion de plegado, que puede
    // estar a medias); plegado, casi todo el alto (deja el boton Open panel).
    bajoPx = caja.height || alto;
    if (apaisado.matches) {
      // horizontal: el panel es una columna a la izquierda. Plegado no cuenta;
      // abierto, su borde derecho sin el translate de la animacion (que puede
      // estar a medias). Abajo solo el margen y, plegado, el boton Open panel.
      const plegado = document.body.dataset.panel === 'cerrado';
      izqPx = 0;
      if (columna && !plegado && columna.offsetParent !== null) {
        let m41 = 0;
        try { m41 = new DOMMatrix(getComputedStyle(columna).transform).m41 || 0; } catch { /* sin DOMMatrix */ }
        izqPx = Math.max(0, columna.getBoundingClientRect().right - m41 - caja.left);
      }
      bajoPx -= plegado ? 50 : 6;
      return;
    }
    if (columna && document.body.dataset.panel !== 'cerrado' && columna.offsetParent !== null) {
      let m42 = 0;
      try { m42 = new DOMMatrix(getComputedStyle(columna).transform).m42 || 0; } catch { /* sin DOMMatrix */ }
      const arriba = columna.getBoundingClientRect().top - m42 - caja.top;
      if (arriba > 40 && arriba < bajoPx) bajoPx = arriba;
    } else bajoPx -= 64;
  }

  /* ENCUADRE DE TELEFONO: el archipielago ENTERO (de Niʻihau a Hawaiʻi, con
     soles y chinchetas) dentro del mar libre: bajo la banda y, con el panel
     abierto, por encima del panel. Se busca la distancia (unas pocas
     iteraciones, la perspectiva casi escala con 1/dist) y luego la lente lo
     centra. El tope de alejamiento sale de aqui: siempre se puede volver a
     verlo todo. Solo mueve la camara si el usuario no la ha tocado. */
  let bajoPx = 0, puntosEncaje = null;
  function encuadreMovil(animar) {
    if (!puntosEncaje) {
      puntosEncaje = [];
      for (const isla of ISLAS) {
        const c = isla.costa || [];
        for (let k = 0; k < c.length; k += 4) {
          const [wx, wz] = aMundo(c[k][0], c[k][1]);
          puntosEncaje.push({ w: [wx, 0, wz], arriba: 6, lado: 0 });
        }
      }
      for (const r of rotulosIsla) if (!r.cumbre) puntosEncaje.push({ w: r.w, arriba: 10, lado: 34 });
      // los soles: sitio arriba y abajo para su rotulo (el encuadre de telefono
      // va justo de ancho, asi que el alto extra sale gratis); de lado, el
      // rotulo se coloca donde quepa (ladosRotulo)
      for (const s of soles) puntosEncaje.push({ w: anclaDe(s), arriba: 112, abajo: 70, lado: 26, sol: true });
      // las chinchetas, con una parte del ancho de su rotulo (con todo, los
      // rotulos fijos en pixeles comerian el mapa; las pilas cambian de lado)
      const anchoDe = (nodo) => {
        let m = 0;
        for (const r of nodo.querySelectorAll('.pin3d__rotulo')) m = Math.max(m, r.offsetWidth || 0);
        return m;
      };
      for (const p of pins.values()) {
        if (p.pila || p.orbita) continue;
        puntosEncaje.push({ w: p.w, arriba: 58, lado: Math.max(14, anchoDe(p.el) * 0.25) });
      }
      for (const g of pilas) puntosEncaje.push({ w: g.w, arriba: 92, lado: 14 });
    }
    const guarda = { yaw, pitch, dist, tx, tz, lenteX, lenteY };
    yaw = BASE.yaw; pitch = BASE.pitch; tx = BASE.tx; tz = BASE.tz;
    lenteX = 0; lenteY = 0;
    const arriba = techoPx + 10, abajo = bajoPx - 10;
    // de lado: en horizontal, a la derecha del panel abierto y sin pisar la
    // columna de mandos del borde derecho; en vertical, todo el ancho
    const izq = apaisado.matches ? izqPx + (izqPx ? 26 : 12) : 12;
    const der = ancho - (apaisado.matches ? 58 : 12);
    const W = Math.max(80, der - izq), H = Math.max(80, abajo - arriba);
    const marco = () => {
      camara();
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const q of puntosEncaje) {
        const p = proyecta(mvp, q.w);
        if (p.w <= 0) continue;
        const x = (p.x * 0.5 + 0.5) * ancho, y = (-p.y * 0.5 + 0.5) * alto;
        // en horizontal (poco alto) el rotulo del sol suele ir de lado: mas margen
        const ld = q.sol && apaisado.matches ? 80 : q.lado;
        x0 = Math.min(x0, x - (q.izq ?? ld)); x1 = Math.max(x1, x + (q.der ?? ld));
        y0 = Math.min(y0, y - q.arriba); y1 = Math.max(y1, y + (q.abajo || 0));
      }
      return { x0, x1, y0, y1 };
    };
    const ajusta = () => {
      let d = 12;
      for (let k = 0; k < 8; k++) {
        dist = d;
        const b = marco();
        const esc = Math.max((b.x1 - b.x0) / W, (b.y1 - b.y0) / H);
        if (!Number.isFinite(esc) || esc <= 0) break;
        if (Math.abs(esc - 1) < 0.01) break;
        d = Math.max(4.2, Math.min(80, d * esc));
      }
      return d;
    };
    // El giro: la cadena se tumba mas o menos segun la forma del mar libre.
    // Con el panel abierto (hueco ancho) queda mas de lado; plegado (hueco
    // alto) se endereza en diagonal y la camara se ACERCA en vez de solo
    // bajar. Se prefiere el giro de siempre si la ganancia es pequena.
    let mejor = null;
    const giros = apaisado.matches ? GIROS_APAISADO : GIROS_MOVIL;
    const giroPref = apaisado.matches ? -0.2 : BASE_MOVIL.yaw;
    for (const gy of giros) {
      yaw = gy;
      const d = ajusta();
      const nota = d * (1 + 0.05 * Math.abs(gy - giroPref));
      if (!mejor || nota < mejor.nota) mejor = { yaw: gy, d, nota };
    }
    yaw = mejor.yaw;
    const d = mejor.d;
    dist = d;
    const b = marco();
    const dx = (izq + der) / 2 - (b.x0 + b.x1) / 2;
    const dy = (arriba + abajo) / 2 - (b.y0 + b.y1) / 2;
    const meta = { d, yaw: mejor.yaw, lx: -2 * dx / ancho, ly: 2 * dy / alto };
    // el tope: algo mas lejos que el encuadre mas abierto (panel plegado o no)
    distMaxMovil = Math.max(distMaxMovil, d * 1.5);
    ({ yaw, pitch, dist, tx, tz, lenteX, lenteY } = guarda);
    if (tocada) { render(0); return; }
    BASE.dist = meta.d; BASE.yaw = meta.yaw;
    pitch = BASE.pitch; tx = BASE.tx; tz = BASE.tz;
    ladosPuestos = false;                         // los rotulos de sol se recolocan
    if (animar && raf && !reducido) {
      viaje = { t0: performance.now(), dur: 480, d0: dist, d1: meta.d,
        w0: yaw, w1: meta.yaw, x0: lenteX, x1: meta.lx, y0: lenteY, y1: meta.ly };
    } else {
      viaje = null;
      yaw = meta.yaw; dist = meta.d; lenteX = meta.lx; lenteY = meta.ly;
    }
    render(0);
  }

  /* Encuadre: el desplazamiento de lente corre la imagen entera sin cambiar
     la perspectiva (exacto en NDC), asi que se calcula directo, sin biseccion
     ni renders de prueba. De lado: los soles dentro del mar libre, a la
     derecha de la columna de actos. Hacia abajo: sitio para las pantallas
     bajo la banda de titulo, sin sacar del cuadro la punta sur de Hawaiʻi.
     Al montar y cuando cambia el tamano del mapa, la banda o la columna. */
  function encuadrar(animar = false) {
    ancho = el.clientWidth || ancho; alto = el.clientHeight || alto;
    medirTecho();
    el.classList.toggle('mapa3d--estrecho', estrecho());
    if (estrecho()) {
      if (!tocada) Object.assign(BASE, BASE_MOVIL);
      encuadreMovil(animar); return;
    }
    if (BASE.yaw !== BASE_ESCRITORIO.yaw) {
      Object.assign(BASE, BASE_ESCRITORIO);
      yaw = BASE.yaw; pitch = BASE.pitch; tx = BASE.tx; tz = BASE.tz; dist = BASE.dist = DIST0;
    }
    lenteX = 0; lenteY = 0;
    if ( izqPx > ancho - 360 || !soles.some((s) => s.pantalla)) {
      if (Math.abs(dist - BASE.dist) < 1e-6) BASE.dist = dist = DIST0;
      render(0); return;
    }
    const aPx = (w) => {
      const p = proyecta(mvp, w);
      return p.w > 0 ? { x: (p.x * 0.5 + 0.5) * ancho, y: (-p.y * 0.5 + 0.5) * alto } : null;
    };
    const libreI = izqPx + 110, libreD = ancho - 150;
    // si los tres soles no caben de lado en el mar libre, el encuadre de la
    // casita se aleja lo justo (solo si el usuario no ha tocado el zoom)
    const enBase = Math.abs(dist - BASE.dist) < 1e-6;
    if (enBase) {
      let d = DIST0;
      for (let k = 0; k < 4; k++) {
        dist = d; camara();
        const xs = soles.map((s) => aPx(anclaDe(s))).filter(Boolean).map((q) => q.x);
        const span = Math.max(...xs) - Math.min(...xs), libre = libreD - libreI;
        if (!xs.length || libre <= 0 || span <= libre) break;
        d = Math.min(14, d * (span / libre) * 1.03);
      }
      BASE.dist = dist = d;
    }
    camara();
    const pts = soles.map((s) => aPx(anclaDe(s))).filter(Boolean);
    if (!pts.length) { render(0); return; }
    const minX = Math.min(...pts.map((q) => q.x)), maxX = Math.max(...pts.map((q) => q.x));
    const minY = Math.min(...pts.map((q) => q.y));
    // de lado
    let dx = 0;
    if (maxX - minX <= libreD - libreI) {
      if (minX < libreI) dx = libreI - minX;
      else if (maxX > libreD) dx = libreD - maxX;
    } else dx = (libreI + libreD) / 2 - (minX + maxX) / 2;
    // hacia abajo
    const quiero = techoPx + Math.max(200, Math.min(290, alto * 0.3));
    const sur = aMundo(978, 661);                       // Ka Lae, el extremo sur
    const pSur = aPx([sur[0], 0, sur[1]]);
    let dy = Math.max(0, quiero - minY);
    if (pSur) dy = Math.min(dy, Math.max(0, alto - 36 - pSur.y));
    lenteX = -2 * dx / ancho;
    lenteY = 2 * dy / alto;
    render(0);
  }

  let vistaClave = '';
  // en el telefono cuenta tambien el borde de arriba del panel
  const claveVista = () => [el.clientWidth, el.clientHeight, Math.round(techoPx), Math.round(izqPx)]
    .concat(el.clientWidth < 760 || apaisado.matches ? [Math.round(bajoPx)] : []).join('x');
  const ro = new ResizeObserver(() => {
    medirTecho();
    const clave = claveVista();
    if (clave !== vistaClave) { vistaClave = clave; encuadrar(); }
    else render(0);   // siempre: un frame nuevo ya
  });
  ro.observe(el);
  if (banda) ro.observe(banda);
  if (columna) ro.observe(columna);
  render(0);
  encuadrar();
  vistaClave = claveVista();
  vigilar();
  // con las letras ya cargadas cambian los anchos de rotulos: se vuelven a
  // medir y el telefono se re-encuadra (si nadie ha movido la camara)
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      puntosEncaje = null; ladosPuestos = false;
      for (const s of soles) s.rw = 0;
      if (estrecho()) encuadrar();
    }).catch(() => {});
  }

  return {
    marcarVisitado(id) {
      visitados.add(id);
      const p = pins.get(id);
      if (p) p.el.classList.add('pin3d--visto');
      marcarSiguiente();
    },
    resaltar(ids) {
      const juego = ids ? new Set(ids) : null;
      capa.classList.toggle('mapa--resalta', !!juego);
      for (const [id, { el: pin }] of pins) {
        pin.classList.toggle('pin3d--eco', !!juego && juego.has(id));
      }
      pedir();   // las guias del lienzo tambien se apagan
    },
    destruir() {
      try { callar(); if (canto) { canto.src = ''; canto = null; } } catch { /* nada */ }
      vivo = false;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      vigia.disconnect();
      document.removeEventListener('visibilitychange', vigilar);
      ro.disconnect();
      for (const s of soles) s.parts.length = 0;
      try {
        for (const b of [bufMar, bufLin, bufTierra]) gl.deleteBuffer(b);
        for (const p of [progMar, progLin, progTierra]) gl.deleteProgram(p);
        const perder = gl.getExtension('WEBGL_lose_context');
        if (perder) perder.loseContext();
      } catch { /* el contexto ya no esta */ }
      el.innerHTML = '';
      el.classList.remove('mapa', 'mapa3d', 'mapa--agarrado');
    }
  };
}

export default { montarMapa3D };
