// =============================================================================
// js/nucleo/alternativa.js  ·  LA PAGINA DE UNA ALTERNATIVA (#/alt/<id>)
// -----------------------------------------------------------------------------
// Es lo que mas puntua (15/30). Cada alternativa es una pagina con su PROPIO
// scroll vertical, secciones a pantalla completa con scroll-snap y un indice
// lateral de puntos. Orden de las secciones:
//   1 portada     el sol de la alternativa, foto en duotono, particulas de luz
//   2 preguntas   Who / Where / How / Why: cuatro tarjetas que se voltean
//   3 lugar       mapa de situacion con las costas reales + lamina pintada
//   4 cronologia  linea que se dibuja, hitos escalonados y pulsables
//   5 cifras      grafico propio de cada alternativa + contadores con fuente
//   6 galeria     fotos con credito y visor ampliado con flechas
//   7 vinculos    red de iniciativas alrededor del sol, con explicacion
//   8 cierre      por que es post-desarrollo, frase grande, siguiente
//
// CONTRATO (app.js):
//   const v = construirAlternativa(id, { alVolver(){}, alIr(idAlt){} });
//   v = { elemento: HTMLElement, destruir(){} }
//
// Reglas que se cumplen aqui: colores solo por var(--token) (el lienzo los
// lee con getComputedStyle); sin animar transform sobre SVG con atributo
// transform (se usan rotate/scale sueltas); nada de fill-mode both en texto;
// todo lo que se enciende se apaga en destruir().
// =============================================================================

import { ALTERNATIVAS, ALT_POR_ID } from '../../contenido/alternativas.js';
import { COSTAS, NOMBRES_ISLA } from '../../contenido/islas-geo.js';
import { haena as laminaHaena } from '../lib/diagramas/haena.js';
import { kahoolawe as laminaKahoolawe } from '../lib/diagramas/kahoolawe.js';
import { activar } from '../lib/dibujos.js';

/* --- Utilidades ------------------------------------------------------------ */

let SERIE = 0;

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function md(s) {
  return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
}

function fmt(n) {
  return Math.round(n).toLocaleString('en-US');
}

const ROTULOS = [
  ['portada', 'Cover'],
  ['preguntas', 'Who, where, how, why'],
  ['lugar', 'The place'],
  ['cronologia', 'Timeline'],
  ['cifras', 'In numbers'],
  ['galeria', 'Gallery'],
  ['vinculos', 'Connections'],
  ['cierre', 'Why it matters']
];

const CLASES = {
  hito: 'Milestone',
  perdida: 'Loss',
  clima: 'Climate',
  pendiente: 'Pending'
};

/* --- Dibujos: el sol --------------------------------------------------------
   Disco con degradado, halo que respira, dos coronas de rayos que giran en
   sentidos opuestos y un anillo de texto. Todo centrado en 0,0 para que las
   rotaciones CSS (propiedad rotate suelta, transform-box fill-box) giren en
   su sitio. */

function solSVG(uid, a, op = {}) {
  const largos = [];
  for (let i = 0; i < 48; i++) largos.push(i % 4 === 0 ? 40 : (i % 2 ? 16 : 26));
  const rayos = largos.map((L, i) =>
    `<path d="M -1.8 -47 L 0 ${-(47 + L)} L 1.8 -47 Z" transform="rotate(${(i * 7.5).toFixed(1)})"/>`).join('');
  const rayos2 = Array.from({ length: 24 }, (_, i) =>
    `<path d="M -3.4 -44 L 0 -${i % 2 ? 66 : 74} L 3.4 -44 Z" transform="rotate(${(i * 15 + 3.75).toFixed(2)})"/>`).join('');
  const aro = `ALTERNATIVE ${a.n} · ${a.nombre.toUpperCase()} · `;
  const texto = op.texto === false ? '' : `
    <g class="alt-sol__aro">
      <path id="${uid}-aro" d="M 0 -82 A 82 82 0 1 1 -0.01 -82" fill="none"/>
      <text class="alt-sol__letra"><textPath href="#${uid}-aro" textLength="510" lengthAdjust="spacing">${esc(aro + aro)}</textPath></text>
    </g>`;
  return `
  <svg class="alt-sol" viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
    <defs>
      <radialGradient id="${uid}-halo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" style="stop-color: var(--tono); stop-opacity: .55"/>
        <stop offset="45%" style="stop-color: var(--tono); stop-opacity: .18"/>
        <stop offset="100%" style="stop-color: var(--tono); stop-opacity: 0"/>
      </radialGradient>
      <radialGradient id="${uid}-disco" cx="38%" cy="34%" r="70%">
        <stop offset="0%" style="stop-color: var(--espuma)"/>
        <stop offset="28%" style="stop-color: color-mix(in srgb, var(--tono) 55%, var(--espuma))"/>
        <stop offset="70%" style="stop-color: var(--tono)"/>
        <stop offset="100%" style="stop-color: color-mix(in srgb, var(--tono) 72%, var(--tierra-roja))"/>
      </radialGradient>
    </defs>
    <circle class="alt-sol__halo" r="98" fill="url(#${uid}-halo)"/>
    <g class="alt-sol__rayos2">${rayos2}</g>
    <g class="alt-sol__rayos">${rayos}</g>
    <circle class="alt-sol__disco" r="40" fill="url(#${uid}-disco)"/>
    <circle r="40" fill="none" class="alt-sol__canto"/>
    ${texto}
  </svg>`;
}

/* --- Emblemas propios (logo: null) ------------------------------------------
   No se copia ningun logo registrado: son sellos dibujados para el visor. */

function rutaCosta(clave, cx, cy, ancho) {
  const pts = COSTAS[clave];
  if (!pts || !pts.length) return '';
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const e = ancho / Math.max(x1 - x0, y1 - y0);
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  return 'M' + pts.map(([x, y]) => `${(cx + (x - mx) * e).toFixed(1)} ${(cy + (y - my) * e).toFixed(1)}`).join(' L') + ' Z';
}

function emblema(a) {
  if (a.logo && a.logo.src) {
    return `<span class="alt-emb alt-emb--logo${a.logo.foto ? ' alt-emb--foto' : ''}"><img src="${a.logo.src}" alt="${esc(a.logo.alt || a.nombre)}" decoding="async"></span>`;
  }
  let dibujo = '';
  if (a.id === 'kahoolawe') {
    const isla = rutaCosta('kahoolawe', 0, 2, 48);
    dibujo = `
      <path d="${isla}" class="alt-emb__anillo" />
      <path d="${isla}" class="alt-emb__tierra" />
      <g class="alt-emb__linea">
        <path d="M -3 -14 h 6 M -4.5 -11 h 9 M -6 -8 h 12" />
      </g>`;
  } else if (a.id === 'haena') {
    dibujo = `
      <g class="alt-emb__linea">
        <path d="M -30 -2 L -21 -15 L -15 -9 L -8 -26 L -1 -12 L 6 -18 L 14 -6 L 22 -13 L 30 -2" />
        <path d="M -32 6 q 8 -6 16 0 t 16 0 t 16 0 t 16 0" />
        <path d="M -32 26 h 64" stroke-dasharray="3 4" />
      </g>
      <path class="alt-emb__tierra" d="M -9 16 q 9 -7 19 0 q -10 7 -19 0 Z M 10 16 l 6 -4 v 8 Z" />`;
  } else {
    dibujo = `
      <g class="alt-emb__linea">
        <path d="M -26 8 q 26 26 52 0" />
        <path d="M -22 12 q 22 18 44 0" />
        <path d="M -28 6 q 28 14 56 0" />
        <path d="M -8 -6 a 10 10 0 0 1 16 0" />
        <path d="M -15 -14 a 20 20 0 0 1 30 0" />
        <path d="M -22 -22 a 30 30 0 0 1 44 0" />
      </g>
      <circle class="alt-emb__tierra" cx="-7" cy="6" r="4.5"/>
      <circle class="alt-emb__tierra" cx="2" cy="4" r="5"/>
      <circle class="alt-emb__tierra" cx="10" cy="7" r="4"/>`;
  }
  return `
  <svg class="alt-emb" viewBox="-60 -60 120 120" role="img" aria-label="Emblem drawn for ${esc(a.nombre)}">
    <circle r="57" class="alt-emb__fondo"/>
    <circle r="50" class="alt-emb__punteado"/>
    ${dibujo}
    <text y="44" text-anchor="middle" class="alt-emb__num">N° ${esc(a.n)}</text>
  </svg>`;
}

/* --- Iconos de las cuatro preguntas (trazo con pathLength=1) --------------- */

const ICONOS = {
  who: `
    <circle cx="20" cy="24" r="5.5" pathLength="1"/><circle cx="32" cy="19" r="6.5" pathLength="1"/><circle cx="44" cy="24" r="5.5" pathLength="1"/>
    <path pathLength="1" d="M10 46 q 10 -16 20 0 M22 46 q 10 -21 20 0 M34 46 q 10 -16 20 0"/>
    <path pathLength="1" d="M6 52 h 52"/>`,
  where: `
    <circle cx="32" cy="32" r="22" pathLength="1"/>
    <circle cx="32" cy="32" r="14" pathLength="1"/>
    <path pathLength="1" d="M32 6 v 8 M32 50 v 8 M6 32 h 8 M50 32 h 8"/>
    <path pathLength="1" d="M32 20 c -6 0 -9 4 -9 8 c 0 6 9 14 9 14 c 0 0 9 -8 9 -14 c 0 -4 -3 -8 -9 -8 Z"/>
    <circle cx="32" cy="28" r="2.6" pathLength="1"/>`,
  how: `
    <path pathLength="1" d="M16 10 h 28 a 6 6 0 0 1 6 6 v 34 h -30 a 6 6 0 0 1 -6 -6 Z"/>
    <path pathLength="1" d="M22 20 h 20 M22 27 h 20 M22 34 h 12"/>
    <circle cx="42" cy="44" r="6" pathLength="1"/>
    <path pathLength="1" d="M39 49 l -3 8 l 6 -3 l 6 3 l -3 -8"/>`,
  why: `
    <path pathLength="1" d="M12 40 a 20 20 0 0 1 40 0"/>
    <path pathLength="1" d="M32 12 v 5 M14 22 l 4 3 M50 22 l -4 3"/>
    <path pathLength="1" d="M32 56 v -18"/>
    <path pathLength="1" d="M32 44 c -8 0 -12 -5 -12 -11 c 7 0 12 4 12 11 Z"/>
    <path pathLength="1" d="M32 40 c 7 0 11 -5 11 -10 c -6 0 -11 4 -11 10 Z"/>
    <path pathLength="1" d="M8 56 h 48"/>`
};

const PREGUNTAS = [
  ['who', 'Who', 'Who implements it'],
  ['where', 'Where', 'Where it happens'],
  ['how', 'How', 'How it came about'],
  ['why', 'Why', 'Why it is an alternative']
];

/* --- Mapa de situacion con las costas reales --------------------------------
   Proyeccion del visor (viewBox 1200x760):
     x = 60 + (162 - lonOeste) * 145.3 ;  y = 60 + (23 - latNorte) * 146.7  */

const PX = (lonO) => 60 + (162 - lonO) * 145.3;
const PY = (latN) => 60 + (23 - latN) * 146.7;

function rutaIslaMapa(clave) {
  const pts = COSTAS[clave];
  return 'M' + pts.map(([x, y]) => `${x} ${y}`).join(' L') + ' Z';
}

// Encuadre de cada mapa: Kahoʻolawe se mira de cerca (Maui Nui) para que se
// vea el anillo de dos millas; las otras dos necesitan el archipielago entero.
const ENCUADRE = {
  kahoolawe: [712, 316, 266, 168],
  defecto: [290, 128, 850, 562]
};

function mapaSituacion(a, uid) {
  const [vx, vy, vw, vh] = ENCUADRE[a.id] || ENCUADRE.defecto;
  const k = vw / 850;   // escala de letra y trazo respecto al mapa completo
  const reticula = [];
  for (let lon = 154; lon <= 161; lon++) {
    const x = PX(lon);
    if (x < vx || x > vx + vw) continue;
    reticula.push(`<line x1="${x.toFixed(1)}" y1="${vy}" x2="${x.toFixed(1)}" y2="${vy + vh}"/>`);
    reticula.push(`<text x="${(x + 4 * k).toFixed(1)}" y="${(vy + vh - 12 * k).toFixed(1)}" class="alt-mapa__grado">${lon}° W</text>`);
  }
  for (let lat = 18; lat <= 23; lat++) {
    const y = PY(lat);
    if (y < vy || y > vy + vh) continue;
    reticula.push(`<line x1="${vx}" y1="${y.toFixed(1)}" x2="${vx + vw}" y2="${y.toFixed(1)}"/>`);
    reticula.push(`<text x="${(vx + 6 * k).toFixed(1)}" y="${(y - 4 * k).toFixed(1)}" class="alt-mapa__grado">${lat}° N</text>`);
  }

  const claves = Object.keys(COSTAS);
  // islas "eco": las que tienen alguna chincheta de la alternativa dentro de su caja
  const cajas = {};
  for (const k of claves) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of COSTAS[k]) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    cajas[k] = [x0, y0, x1, y1];
  }
  const eco = new Set();
  const dentro = (l, c) => {
    const [x0, y0, x1, y1] = cajas[c];
    return l.x >= x0 - 4 && l.x <= x1 + 4 && l.y >= y0 - 4 && l.y <= y1 + 4;
  };
  for (const l of a.lugares || []) {
    if (cajas[a.isla] && dentro(l, a.isla)) continue;   // la chincheta es de la isla propia
    const c = claves.find((q) => dentro(l, q));
    if (c) eco.add(c);
  }
  const islas = claves.map((k, i) => {
    const cls = k === a.isla ? ' alt-mapa__isla--activa' : eco.has(k) ? ' alt-mapa__isla--eco' : '';
    return `<path class="alt-mapa__isla${cls}" style="--i:${i}" pathLength="1" d="${rutaIslaMapa(k)}"/>`;
  }).join('');

  // nombres de isla, en el centro de su caja
  const nombres = claves.map((c) => {
    const pts = COSTAS[c];
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    const debajo = c === 'kahoolawe' || c === 'lanai' || c === 'niihau';
    const ty = debajo ? y1 + 15 * k : y0 - 7 * k;
    return `<text class="alt-mapa__nombre${c === a.isla ? ' alt-mapa__nombre--activa' : ''}" x="${((x0 + x1) / 2).toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle">${esc(NOMBRES_ISLA[c] || c)}</text>`;
  }).join('');

  // reserva de dos millas: el mismo contorno con un trazo de 2 x 2 millas
  // (2 millas = 3,2 km = unas 4,3-4,5 unidades de viewBox a esta latitud; el
  // trazo centrado sobre la costa sobresale la mitad de su grosor)
  const reserva = a.id === 'kahoolawe' ? `
    <path class="alt-mapa__reserva-borde" d="${rutaIslaMapa('kahoolawe')}"/>
    <path class="alt-mapa__reserva" d="${rutaIslaMapa('kahoolawe')}"/>
    <text class="alt-mapa__nota" x="842" y="452" text-anchor="middle">The reserve: the island + 2 miles of sea</text>` : '';

  const aotearoa = a.id === 'punana' ? `
    <path class="alt-mapa__viaje" pathLength="1" d="M 300 690 C 420 600 470 470 600 380"/>
    <path class="alt-mapa__punta" d="M 600 380 l -12 1 l 6 -10 Z"/>
    <text class="alt-mapa__nota" x="306" y="640">From Aotearoa, far to the southwest:</text>
    <text class="alt-mapa__nota alt-mapa__nota--fuerte" x="306" y="657">Te Kōhanga Reo, 1982</text>` : '';

  const lugares = a.lugares || [];
  const pines = lugares.map((l, i) => {
    const izq = l.x > vx + vw * 0.72;
    // si una chincheta anterior esta pegada, este rotulo baja bajo el punto
    const pegada = lugares.slice(0, i).some((o) => Math.hypot(o.x - l.x, o.y - l.y) < 30 * k);
    const ty = pegada ? l.y + 18 * k : l.y - 8 * k;
    return `
    <g class="alt-mapa__pin" style="--i:${i}">
      <circle class="alt-mapa__onda" cx="${l.x}" cy="${l.y}" r="${(9 * k).toFixed(2)}"/>
      <circle class="alt-mapa__onda alt-mapa__onda--2" cx="${l.x}" cy="${l.y}" r="${(9 * k).toFixed(2)}"/>
      <circle class="alt-mapa__punto" cx="${l.x}" cy="${l.y}" r="${(4.2 * k).toFixed(2)}"/>
      <text class="alt-mapa__lugar" x="${(l.x + (izq ? -10 : 10) * k).toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${izq ? 'end' : 'start'}">${esc(l.nombre)}</text>
      <title>${esc(l.nombre)}: ${esc(l.nota)}</title>
    </g>`;
  }).join('');

  return `
  <svg class="alt-mapa" viewBox="${vx} ${vy} ${vw} ${vh}" style="--k:${k.toFixed(3)}" role="img" aria-labelledby="${uid}-mapa-t">
    <title id="${uid}-mapa-t">Locator map of ${a.id === 'kahoolawe' ? 'Maui Nui' : 'the Hawaiian archipelago'} with ${esc(a.nombre)} highlighted</title>
    <defs>
      <radialGradient id="${uid}-mar" cx="60%" cy="40%" r="75%">
        <stop offset="0%" style="stop-color: var(--plataforma)"/>
        <stop offset="100%" style="stop-color: color-mix(in srgb, var(--mar-atlas) 45%, var(--plataforma))"/>
      </radialGradient>
    </defs>
    <rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="url(#${uid}-mar)"/>
    <g class="alt-mapa__reticula">${reticula.join('')}</g>
    <circle class="alt-mapa__solhalo" cx="${a.sol.x}" cy="${a.sol.y}" r="${(40 * k).toFixed(1)}"/>
    ${reserva}
    <g class="alt-mapa__islas">${islas}</g>
    <g>${nombres}</g>
    ${aotearoa}
    ${pines}
    <text class="alt-mapa__pie" x="${(vx + vw - 8 * k).toFixed(1)}" y="${(vy + vh - 26 * k).toFixed(1)}" text-anchor="end">Coastlines: US Census Bureau 2023, public domain</text>
  </svg>`;
}

/* --- Lamina propia de ʻAha Pūnana Leo ---------------------------------------
   Un helecho que sube del nido: cada pinna es una etapa con fecha de la
   fuente (ʻAha Pūnana Leo, Our History; Wilson 2021). Usa las clases del
   sistema de dibujos (t-trazo, t-brote) para que activar() la anime. */

function laminaPunana() {
  const etapas = [
    { x: 250, y: 392, t1: 'Pūnana Leo', t2: 'language nest · Kekaha 1984', lado: 1 },
    { x: 430, y: 300, t1: 'Kaiapuni', t2: 'public immersion classes · 1987', lado: -1 },
    { x: 612, y: 214, t1: 'Nāwahīokalaniʻōpuʻu', t2: 'K-12 campus at Keaʻau · 1995', lado: 1 },
    { x: 760, y: 140, t1: 'Ka Haka ʻUla O Keʻelikōlani', t2: 'UH Hilo · lab-school law 1996', lado: -1 }
  ];
  const hojas = [];
  const pasos = [[200, 430], [240, 396], [290, 364], [340, 336], [392, 312], [446, 288], [500, 262], [552, 238], [604, 216], [654, 190], [700, 168], [742, 146]];
  pasos.forEach(([x, y], i) => {
    const e = 0.6 + i * 0.05;
    for (const s of [-1, 1]) {
      hojas.push(`<path class="t-brote alt-lam__pinna" style="--retardo:${(0.6 + i * 0.09).toFixed(2)}s" transform="translate(${x} ${y}) rotate(${s > 0 ? -62 : 118}) scale(${e.toFixed(2)})" d="M0 0 C 14 -10 34 -10 48 0 C 34 8 14 8 0 0 Z"/>`);
    }
  });
  const rotulos = etapas.map((p, i) => {
    const dx = p.lado > 0 ? 22 : -22;
    const ancla = p.lado > 0 ? 'start' : 'end';
    return `
    <g class="t-brote" style="--retardo:${(1.1 + i * 0.35).toFixed(2)}s">
      <circle cx="${p.x}" cy="${p.y}" r="11" class="alt-lam__estacion"/>
      <circle cx="${p.x}" cy="${p.y}" r="4.5" class="alt-lam__nucleo"/>
      <text x="${p.x + dx}" y="${p.y - 4}" text-anchor="${ancla}" class="alt-lam__t1">${esc(p.t1)}</text>
      <text x="${p.x + dx}" y="${p.y + 17}" text-anchor="${ancla}" class="alt-lam__t2">${esc(p.t2)}</text>
    </g>`;
  }).join('');

  return `
<svg class="dib dib-alt alt-lam" viewBox="0 0 960 540" role="img" aria-label="A fern rising from a woven nest through four stages: Pūnana Leo 1984, Kaiapuni 1987, Nāwahī campus 1995, the Hawaiian language college at UH Hilo">
  <defs>
    <linearGradient id="alt-lam-cielo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" style="stop-color: color-mix(in srgb, var(--sol-punana) 22%, var(--lava-0))"/>
      <stop offset="100%" style="stop-color: var(--lava-0)"/>
    </linearGradient>
    <radialGradient id="alt-lam-sol" cx="50%" cy="50%" r="50%">
      <stop offset="0%" style="stop-color: var(--sol-punana); stop-opacity: .9"/>
      <stop offset="60%" style="stop-color: var(--sol-punana); stop-opacity: .25"/>
      <stop offset="100%" style="stop-color: var(--sol-punana); stop-opacity: 0"/>
    </radialGradient>
  </defs>
  <rect width="960" height="540" fill="url(#alt-lam-cielo)"/>
  <circle cx="842" cy="96" r="120" fill="url(#alt-lam-sol)"/>
  <circle cx="842" cy="96" r="38" class="alt-lam__disco"/>
  <path d="M0 470 C 180 430 360 452 520 470 C 700 490 840 462 960 448 L 960 540 L 0 540 Z" class="alt-lam__loma"/>
  <path d="M0 500 C 200 480 420 500 600 510 C 760 518 880 500 960 494 L 960 540 L 0 540 Z" class="alt-lam__loma2"/>

  <g class="alt-lam__nido">
    <path class="t-trazo" style="--retardo:.05s" d="M120 440 C 150 482 250 482 282 440"/>
    <path class="t-trazo" style="--retardo:.15s" d="M112 436 C 150 470 250 474 290 434"/>
    <path class="t-trazo" style="--retardo:.25s" d="M126 452 C 160 490 240 490 276 450"/>
    <path class="t-trazo" style="--retardo:.35s" d="M118 446 C 170 456 230 470 286 442"/>
    <path class="t-trazo" style="--retardo:.45s" d="M124 438 C 180 470 220 450 284 446"/>
  </g>

  <path class="t-trazo alt-lam__tallo" style="--retardo:.4s" d="M200 432 C 260 390 330 340 420 300 C 520 254 600 222 680 176 C 730 148 770 120 790 96 C 806 76 798 58 780 58 C 764 58 758 72 766 82 C 772 90 784 86 782 78"/>
  ${hojas.join('')}
  ${rotulos}

  <text x="40" y="62" class="dib-mano">The language climbs from the nest.</text>
  <text x="40" y="94" class="alt-lam__t2">Schematic. Stages and dates: ʻAha Pūnana Leo, Our History; Wilson 2021.</text>
</svg>`;
}

/* --- Graficos propios de la seccion de cifras ------------------------------ */

function graficoKahoolawe() {
  // Mosaico de limpieza tal como lo da la KIRC: 10 % a cuatro pies, el resto
  // del ~75 % solo en superficie, 25 % sin limpiar. Ningun total derivado.
  return `
  <figure class="alt-barra" aria-label="Ordnance clearance as the commission reports it">
    <figcaption class="alt-graf__tit">Ordnance clearance, as the commission reports it (2004)</figcaption>
    <div class="alt-barra__pista">
      <span class="alt-barra__tramo alt-barra__tramo--a" style="--w:10"><b>10 %</b></span>
      <span class="alt-barra__tramo alt-barra__tramo--b" style="--w:65"><b>~65 %</b></span>
      <span class="alt-barra__tramo alt-barra__tramo--c" style="--w:25"><b>25 %</b></span>
    </div>
    <ul class="alt-barra__ley">
      <li><i class="alt-barra__m alt-barra__m--a"></i><b>10 %</b> clear to four feet · 2,647 acres</li>
      <li><i class="alt-barra__m alt-barra__m--b"></i><b>~65 %</b> clear at the surface only (about 75 % is clear at the surface in all)</li>
      <li><i class="alt-barra__m alt-barra__m--c"></i><b>25 %</b> not cleared, unsafe without escort · 6,692 acres</li>
    </ul>
  </figure>`;
}

function graficoHaena() {
  return `
  <figure class="alt-puertas" aria-label="Two unequal gates into Hāʻena State Park">
    <figcaption class="alt-graf__tit">Two unequal gates into the same park</figcaption>
    <div class="alt-puertas__par">
      <div class="alt-puerta alt-puerta--residente">
        <span class="alt-puerta__arco" aria-hidden="true"></span>
        <p class="alt-puerta__quien">Hawaiʻi resident</p>
        <p class="alt-puerta__precio">$0</p>
        <ul><li>No reservation needed</li><li>30 parking stalls held back</li></ul>
      </div>
      <div class="alt-puerta alt-puerta--visita">
        <span class="alt-puerta__arco" aria-hidden="true"></span>
        <p class="alt-puerta__quien">Non-resident visitor</p>
        <p class="alt-puerta__precio">$5 <small>per person</small> + $10 <small>per vehicle</small></p>
        <ul><li>Compulsory reservation, up to 30 days ahead</li><li>Daily cap; since 19 April 2021, every occupant booked</li></ul>
      </div>
    </div>
  </figure>`;
}

function graficoPunana() {
  return `
  <figure class="alt-semillero" aria-label="36 dots for the Hawaiian-speaking children counted in 1983, beside 4,313 dots for the students learning in Hawaiian in 2024-25">
    <figcaption class="alt-graf__tit">One dot, one child. 1983 beside 2024-25</figcaption>
    <div class="alt-semillero__lienzo">
      <canvas aria-hidden="true"></canvas>
      <p class="alt-semillero__r alt-semillero__r--a"><b>36</b> children under 18 who spoke Hawaiian, 1983</p>
      <p class="alt-semillero__r alt-semillero__r--b"><b>4,313</b> students learning in Hawaiian, preschool to grade 12, 2024-25</p>
    </div>
  </figure>`;
}

/* --- Particulas de luz (portada) -------------------------------------------- */

function crearParticulas(canvas, raiz, reducido) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, ps = [], raf = 0, activo = false, ultimo = 0, colores = [];
  const ro = 'ResizeObserver' in window ? new ResizeObserver(medir) : null;

  function leerColores() {
    const cs = getComputedStyle(raiz);
    colores = [cs.getPropertyValue('--tono').trim(), cs.getPropertyValue('--crema-foto').trim()].filter(Boolean);
  }

  function sembrar() {
    const n = Math.round(Math.max(24, Math.min(80, (w * h) / 15000)));
    ps = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      r: 0.7 + Math.random() * 2.3, v: 5 + Math.random() * 18,
      f: Math.random() * Math.PI * 2, a: 0.25 + Math.random() * 0.55,
      c: Math.random() < 0.65 ? 0 : 1
    }));
  }

  function medir() {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    leerColores();
    sembrar();
    pintar(0);
  }

  function pintar(dt) {
    ctx.clearRect(0, 0, w, h);
    if (!colores.length) return;
    for (const p of ps) {
      p.y -= p.v * dt;
      p.f += dt * 0.5;
      if (p.y < -12) { p.y = h + 12; p.x = Math.random() * w; }
      const x = p.x + Math.sin(p.f) * 10;
      const al = p.a * (0.7 + 0.3 * Math.sin(p.f * 0.6));
      ctx.fillStyle = colores[p.c] || colores[0];
      ctx.globalAlpha = al * 0.16;
      ctx.beginPath(); ctx.arc(x, p.y, p.r * 3.4, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = al;
      ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function bucle(t) {
    if (!activo) return;
    const dt = Math.min(0.05, (t - ultimo) / 1000);
    ultimo = t;
    pintar(dt);
    raf = requestAnimationFrame(bucle);
  }

  return {
    iniciar() { if (ro) ro.observe(canvas); medir(); },
    encender() {
      if (activo || reducido) return;
      activo = true; ultimo = performance.now();
      raf = requestAnimationFrame(bucle);
    },
    apagar() { activo = false; cancelAnimationFrame(raf); },
    destruir() { activo = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); }
  };
}

/* --- El semillero: 36 frente a 4.313, en espiral de girasol ----------------- */

function crearSemillero(fig, raiz, reducido) {
  const canvas = fig.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const N1 = 36, N2 = 4313, ORO = Math.PI * (3 - Math.sqrt(5));
  let w = 0, h = 0, raf = 0, prog = reducido ? 1 : 0, arrancado = reducido;
  const ro = 'ResizeObserver' in window ? new ResizeObserver(() => { medir(); pintar(); }) : null;

  function medir() {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return false;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return true;
  }

  function pintar() {
    if (!w) return;
    const cs = getComputedStyle(raiz);
    const tono = cs.getPropertyValue('--tono').trim();
    const tinta = cs.getPropertyValue('--tinta').trim();
    const tenue = cs.getPropertyValue('--tinta-tenue').trim();
    ctx.clearRect(0, 0, w, h);
    // el disco grande a la derecha, el nido pequeno a la izquierda: misma
    // separacion entre puntos, asi el area es honesta
    const R = Math.min(h * 0.44, w * 0.3);
    const paso = R / Math.sqrt(N2);
    const rp = Math.max(0.9, paso * 0.4);
    const cx2 = w * 0.66, cy = h * 0.5;
    const cx1 = w * 0.17;
    const n2 = Math.round(N2 * prog);
    ctx.fillStyle = tono;
    for (let i = 0; i < n2; i++) {
      const r = paso * Math.sqrt(i + 0.5), t = i * ORO;
      ctx.beginPath(); ctx.arc(cx2 + r * Math.cos(t), cy + r * Math.sin(t), rp, 0, Math.PI * 2); ctx.fill();
    }
    // los 36 primeros del disco grande van en tinta: los de entonces, dentro de los de ahora
    ctx.fillStyle = tinta;
    for (let i = 0; i < Math.min(N1, n2); i++) {
      const r = paso * Math.sqrt(i + 0.5), t = i * ORO;
      ctx.beginPath(); ctx.arc(cx2 + r * Math.cos(t), cy + r * Math.sin(t), rp, 0, Math.PI * 2); ctx.fill();
    }
    // el nido de 1983
    const n1 = Math.round(N1 * Math.min(1, prog * 4));
    for (let i = 0; i < n1; i++) {
      const r = paso * Math.sqrt(i + 0.5), t = i * ORO;
      ctx.beginPath(); ctx.arc(cx1 + r * Math.cos(t), cy + r * Math.sin(t), rp, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = tenue;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.arc(cx1, cy, paso * Math.sqrt(N1) + 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx1 + paso * 6 + 16, cy); ctx.lineTo(cx2 - R - 14, cy); ctx.stroke();
    ctx.setLineDash([]);
  }

  return {
    iniciar() { if (ro) ro.observe(canvas); if (medir()) pintar(); },
    arrancar() {
      if (arrancado) { pintar(); return; }
      arrancado = true;
      const t0 = performance.now(), dur = 3200;
      const paso = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        prog = 1 - Math.pow(1 - k, 2.2);
        pintar();
        if (k < 1) raf = requestAnimationFrame(paso);
      };
      raf = requestAnimationFrame(paso);
    },
    destruir() { cancelAnimationFrame(raf); if (ro) ro.disconnect(); }
  };
}

/* =============================================================================
   LA PAGINA
   ============================================================================= */

export function construirAlternativa(id, op = {}) {
  const a = ALT_POR_ID.get(id) || ALTERNATIVAS[0];
  const i = ALTERNATIVAS.indexOf(a);
  const luego = ALTERNATIVAS[(i + 1) % ALTERNATIVAS.length];
  const uid = `alt${++SERIE}-${a.id}`;
  const reducido = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const fuentes = new Map((a.fuentes || []).map((f) => [f.id, f]));
  const fotos = a.fotos || [];
  const heroe = fotos[0];

  const limpiezas = [];
  const rafs = new Set();
  const enVista = new Map();   // seccion -> callback de primera vez

  function fuenteChip(clave) {
    const f = fuentes.get(clave);
    if (!f) return '';
    const txt = `${f.autor}${f.anio ? ', ' + f.anio : ''}`;
    return f.url
      ? `<a class="alt-fuente" href="${esc(f.url)}" target="_blank" rel="noopener noreferrer" title="${esc(f.titulo)}">Source: ${esc(txt)}</a>`
      : `<span class="alt-fuente" title="${esc(f.titulo)}">Source: ${esc(txt)}</span>`;
  }

  const ojo = `<span class="alt-s__ojo">Alternative ${esc(a.n)} · ${esc(a.nombre)}</span>`;

  /* --- 1 · Portada ---------------------------------------------------------- */
  const secPortada = `
  <section class="alt-s alt-portada visto" data-s="portada" aria-label="Cover">
    ${heroe ? `<img class="alt-portada__foto" src="${heroe.src}" alt="" decoding="async">` : ''}
    <div class="alt-portada__tinte" aria-hidden="true"></div>
    <canvas class="alt-portada__luz" aria-hidden="true"></canvas>
    <div class="alt-portada__sol revela" style="--i:1">${solSVG(uid, a)}</div>
    <div class="alt-portada__texto">
      <p class="alt-portada__ante revela" style="--i:0">Alternatives to development · Hawaiʻi</p>
      <h1 class="alt-portada__titulo revela" style="--i:1">
        <span class="alt-portada__num">Alternative ${esc(a.n)}</span>
        <span class="alt-portada__nombre">${esc(a.nombre)}</span>
      </h1>
      <p class="alt-portada__oficial revela" style="--i:2">${esc(a.titulo)}</p>
      <p class="alt-portada__lema revela" style="--i:3">${esc(a.lema)}</p>
      <div class="alt-portada__pie revela" style="--i:4">
        ${emblema(a)}
        <div>
          <p class="alt-portada__lugar">${esc(a.lugar)}</p>
          ${heroe ? `<p class="alt-portada__credito">Photo: ${esc(heroe.credito)}</p>` : ''}
        </div>
      </div>
    </div>
    <button type="button" class="alt-portada__bajar" data-ir-s="1" aria-label="Scroll to the four questions">
      <span>Scroll</span>
      <svg viewBox="0 0 24 40" aria-hidden="true"><rect x="1.5" y="1.5" width="21" height="37" rx="10.5"/><circle class="alt-portada__rueda" cx="12" cy="11" r="2.6"/></svg>
    </button>
  </section>`;

  /* --- 2 · Las cuatro preguntas ---------------------------------------------- */
  const cartas = PREGUNTAS.map(([k, corto, largo], n) => `
    <div class="alt-carta revela" style="--i:${n}" role="button" tabindex="0" aria-pressed="false" data-carta="${k}">
      <div class="alt-carta__giro">
        <div class="alt-carta__cara alt-carta__cara--frente">
          <span class="alt-carta__n">0${n + 1}</span>
          <svg class="alt-carta__icono" viewBox="0 0 64 64" aria-hidden="true">${ICONOS[k]}</svg>
          <h3 class="alt-carta__q">${corto}</h3>
          <p class="alt-carta__sub">${largo}</p>
          <p class="alt-carta__clave">${esc((a.claves || {})[k] || '')}</p>
          <span class="alt-carta__giro-txt">Turn the card ↻</span>
        </div>
        <div class="alt-carta__cara alt-carta__cara--dorso">
          <h3 class="alt-carta__q alt-carta__q--dorso">${corto}<span> · ${largo}</span></h3>
          <p class="alt-carta__texto">${md((a.ficha || {})[k] || '')}</p>
          <span class="alt-carta__giro-txt">Turn back ↺</span>
        </div>
      </div>
    </div>`).join('');

  const secPreguntas = `
  <section class="alt-s alt-preguntas" data-s="preguntas" aria-labelledby="${uid}-q">
    <header class="alt-s__cab">
      ${ojo}
      <h2 id="${uid}-q" class="alt-s__tit revela">Who, where, how, and why it is an alternative</h2>
      <button type="button" class="alt-boton alt-boton--suave revela" style="--i:1" data-girar-todas aria-pressed="false">Turn all four</button>
    </header>
    <div class="alt-cartas">${cartas}</div>
  </section>`;

  /* --- 3 · El lugar ------------------------------------------------------------ */
  let laminaSVG = '';
  try {
    laminaSVG = a.id === 'haena' ? laminaHaena() : a.id === 'kahoolawe' ? laminaKahoolawe() : laminaPunana();
  } catch (e) {
    console.warn('[alternativa] la lamina no se pudo dibujar', e);
  }
  const secLugar = `
  <section class="alt-s alt-lugar" data-s="lugar" aria-labelledby="${uid}-l">
    <header class="alt-s__cab">
      ${ojo}
      <h2 id="${uid}-l" class="alt-s__tit revela">The place</h2>
      <p class="alt-s__entrada revela" style="--i:1">${esc(a.entradaLugar || (a.claves && a.claves.where))}</p>
    </header>
    <div class="alt-lugar__rejilla">
      <figure class="alt-lugar__mapa revela" style="--i:1">${mapaSituacion(a, uid)}</figure>
      <figure class="alt-lugar__lamina revela" style="--i:2">${laminaSVG}</figure>
    </div>
  </section>`;

  /* --- 4 · Cronologia ----------------------------------------------------------- */
  const crono = a.cronologia || [];
  const hitos = crono.map((c, n) => `
    <li class="alt-crono__hito alt-crono__hito--${esc(c.clase || 'hito')} revela" style="--i:${n}">
      <button type="button" data-hito="${n}" aria-pressed="${n === 0}" aria-label="${esc(c.anio)}${c.fecha ? ', ' + esc(c.fecha) : ''}: ${esc(c.texto)}">
        <span class="alt-crono__anio">${esc(c.anio)}</span>
        <span class="alt-crono__punto" aria-hidden="true"></span>
      </button>
      <p class="alt-crono__movil"><b>${esc(c.anio)}${c.fecha ? ' · ' + esc(c.fecha) : ''}</b> ${esc(c.texto)}</p>
    </li>`).join('');
  const usadas = [...new Set(crono.map((c) => c.clase || 'hito'))];
  const secCrono = `
  <section class="alt-s alt-crono" data-s="cronologia" aria-labelledby="${uid}-c">
    <header class="alt-s__cab">
      ${ojo}
      <h2 id="${uid}-c" class="alt-s__tit revela">Timeline</h2>
      <ul class="alt-crono__leyenda revela" style="--i:1">${usadas.map((k) => `<li class="alt-crono__ley alt-crono__ley--${k}"><i></i>${CLASES[k] || k}</li>`).join('')}</ul>
    </header>
    <div class="alt-crono__marco" style="--n:${crono.length}">
      <span class="alt-crono__linea" aria-hidden="true"></span>
      <span class="alt-crono__sol" aria-hidden="true"></span>
      <ol class="alt-crono__pista">${hitos}</ol>
    </div>
    <div class="alt-crono__detalle revela" style="--i:3" aria-live="polite">
      <p class="alt-crono__d-anio"></p>
      <div>
        <p class="alt-crono__d-tipo"></p>
        <p class="alt-crono__d-texto"></p>
      </div>
      <div class="alt-crono__flechas">
        <button type="button" class="alt-crono__f" data-paso="-1" aria-label="Previous milestone">←</button>
        <button type="button" class="alt-crono__f" data-paso="1" aria-label="Next milestone">→</button>
      </div>
    </div>
    <p class="alt-crono__ayuda revela" style="--i:4">Hover or tap a year to read it.</p>
  </section>`;

  /* --- 5 · Cifras ------------------------------------------------------------- */
  const grafico = a.id === 'kahoolawe' ? graficoKahoolawe() : a.id === 'haena' ? graficoHaena() : graficoPunana();
  const anioHoy = new Date().getFullYear();
  // las cifras que el grafico ya ensena no se repiten como tarjeta
  const tarjetas = (a.cifras || []).filter((c) => !c.enGrafico).map((c, n) => {
    const fin = c.desde ? anioHoy - c.desde : parseFloat(String(c.valor).replace(/,/g, ''));
    const numerico = Number.isFinite(fin);
    const shown = c.desde ? fmt(fin) : esc(c.valor);
    return `
    <div class="alt-cifra revela" style="--i:${n}">
      <p class="alt-cifra__valor">${c.prefijo ? `<span class="alt-cifra__pre${c.prefijo.length > 2 ? ' alt-cifra__pre--linea' : ''}">${esc(c.prefijo)}</span>` : ''}<span class="alt-cifra__num" ${numerico ? `data-fin="${fin}"` : ''}>${shown}</span>${c.sufijo ? `<span class="alt-cifra__pre">${esc(c.sufijo)}</span>` : ''}</p>
      <p class="alt-cifra__unidad">${esc(c.unidad)}</p>
      <p class="alt-cifra__etq">${c.desde ? `${esc(c.desde)} → ${anioHoy}: ` : ''}${esc(c.etiqueta)}</p>
      ${fuenteChip(c.fuente)}
    </div>`;
  }).join('');
  const secCifras = `
  <section class="alt-s alt-cifras" data-s="cifras" aria-labelledby="${uid}-n">
    <header class="alt-s__cab">
      ${ojo}
      <h2 id="${uid}-n" class="alt-s__tit revela">In numbers</h2>
    </header>
    <div class="alt-cifras__graf revela" style="--i:1">${grafico}</div>
    <div class="alt-cifras__rejilla">${tarjetas}</div>
  </section>`;

  /* --- 6 · Galeria -------------------------------------------------------------- */
  const figs = fotos.map((f, n) => `
    <figure class="alt-foto alt-foto--${n} revela" style="--i:${n}">
      <button type="button" class="alt-foto__boton" data-foto="${n}" aria-label="Enlarge photo: ${esc(f.pie)}">
        <img src="${f.src}" alt="${esc(f.alt)}" loading="lazy" decoding="async"${f.pos ? ` style="object-position:${esc(f.pos)}"` : ''}>
        <span class="alt-foto__lupa" aria-hidden="true">⤢</span>
      </button>
      <figcaption>
        <span class="alt-foto__pie">${esc(f.pie)}</span>
        <span class="alt-foto__cred">${f.url ? `<a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.credito)}</a>` : esc(f.credito)}</span>
      </figcaption>
    </figure>`).join('');
  const secGaleria = `
  <section class="alt-s alt-galeria" data-s="galeria" aria-labelledby="${uid}-g">
    <header class="alt-s__cab">
      ${ojo}
      <h2 id="${uid}-g" class="alt-s__tit revela">Gallery</h2>
      ${a.notaFotos ? `<p class="alt-s__entrada alt-galeria__nota revela" style="--i:1">${esc(a.notaFotos)}</p>` : ''}
    </header>
    <div class="alt-galeria__rejilla">${figs}</div>
  </section>`;

  /* --- 7 · Vinculos ------------------------------------------------------------ */
  const vins = a.vinculos || [];
  const nodos = vins.map((v, n) => {
    const ang = (-90 + (n * 360) / vins.length) * Math.PI / 180;
    const x = 50 + 38 * Math.cos(ang), y = 50 + 38 * Math.sin(ang);
    const otra = v.alt ? ALT_POR_ID.get(v.alt) : null;
    const estilo = `left:${x.toFixed(2)}%; top:${y.toFixed(2)}%;${otra ? ` --tono-nodo: var(${otra.tono});` : ''} --i:${n}`;
    return {
      x, y,
      html: `
      <button type="button" class="alt-red__nodo${otra ? ' alt-red__nodo--alt' : ''} revela" style="${estilo}" data-vin="${n}" aria-pressed="${n === 0}">
        <span class="alt-red__bola" aria-hidden="true">${otra ? esc(otra.n) : ''}</span>
        <span class="alt-red__nombre">${esc(v.nombre)}</span>
      </button>`
    };
  });
  const lineas = nodos.map((p, n) => `
      <line class="alt-red__linea" data-linea="${n}" style="--i:${n}" pathLength="1" x1="50" y1="50" x2="${p.x.toFixed(2)}" y2="${p.y.toFixed(2)}"/>
      <line class="alt-red__flujo" style="--i:${n}" pathLength="1" x1="50" y1="50" x2="${p.x.toFixed(2)}" y2="${p.y.toFixed(2)}"/>`).join('');
  const secVinculos = `
  <section class="alt-s alt-vinculos" data-s="vinculos" aria-labelledby="${uid}-v">
    <header class="alt-s__cab">
      ${ojo}
      <h2 id="${uid}-v" class="alt-s__tit revela">Connections</h2>
      <p class="alt-s__entrada revela" style="--i:1">Who this alternative is linked to, and through what. Hover or tap an initiative.</p>
    </header>
    <div class="alt-vinculos__rejilla">
      <div class="alt-red">
        <svg class="alt-red__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <circle cx="50" cy="50" r="38" class="alt-red__orbita"/>
          <circle cx="50" cy="50" r="24" class="alt-red__orbita alt-red__orbita--2"/>
          ${lineas}
        </svg>
        <div class="alt-red__centro" aria-hidden="true">
          <span class="alt-red__centro-sol"></span>
          <span class="alt-red__centro-txt">${esc(a.nombre)}</span>
        </div>
        ${nodos.map((p) => p.html).join('')}
      </div>
      <article class="alt-red__panel" aria-live="polite">
        <p class="alt-red__donde"></p>
        <h3 class="alt-red__tit"></h3>
        <p class="alt-red__texto"></p>
        <div class="alt-red__pie"></div>
      </article>
    </div>
  </section>`;

  /* --- 8 · Cierre -------------------------------------------------------------- */
  const listaFuentes = (a.fuentes || []).map((f) => `
    <li>${esc(f.autor)} (${esc(f.anio)}). <em>${esc(f.titulo)}</em>. ${esc(f.donde)}.${f.url ? ` <a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.url)}</a>` : ''}${f.consultado ? ` Accessed ${esc(f.consultado)}.` : ''}</li>`).join('');
  // el giro: quien decide, que cambia, el limite (tres bloques cortos)
  const giro = a.giro && a.giro.lead ? a.giro : null;
  const bloquesGiro = giro ? [
    ['decide', 'Who decides'],
    ['cambia', 'What changes'],
    ['limite', 'The limit']
  ].map(([k, r], n) => `
        <article class="alt-giro__b alt-giro__b--${k} revela" style="--i:${n + 1}">
          <h3 class="alt-giro__r"><span>0${n + 1}</span>${r}</h3>
          <p>${md(giro[k] || '')}</p>
        </article>`).join('') : '';
  const secCierre = `
  <section class="alt-s alt-cierre" data-s="cierre" aria-labelledby="${uid}-p">
    <div class="alt-cierre__ocaso" aria-hidden="true">${solSVG(uid + '-o', a, { texto: false })}</div>
    <div class="alt-cierre__cuerpo">
      ${ojo}
      <h2 id="${uid}-p" class="alt-s__tit revela">An alternative <em>to</em> development, not a development alternative</h2>
      ${giro ? `
      <p class="alt-cierre__lead revela" style="--i:1">${md(giro.lead)}</p>
      <div class="alt-giro">${bloquesGiro}</div>` : `
      <p class="alt-cierre__texto revela" style="--i:1">${md(a.posdesarrollo)}</p>`}
      ${a.cierre ? `
      <blockquote class="alt-cierre__cita${a.cierre.frase.length > 80 ? ' alt-cierre__cita--larga' : ''} revela" style="--i:2">
        <p>${esc(a.cierre.frase)}</p>
        <footer>${esc(a.cierre.atribucion)}</footer>
      </blockquote>` : ''}
      <details class="alt-cierre__fuentes revela" style="--i:3">
        <summary>Sources for this page (${(a.fuentes || []).length})</summary>
        <ol>${listaFuentes}</ol>
      </details>
      <p class="alt-cierre__siguiente revela" style="--i:4">
        <button type="button" class="alt-siguiente" data-siguiente style="--tono-boton: var(${luego.tono})"><span>Next</span> ${esc(luego.n)} · ${esc(luego.nombre)} →</button>
      </p>
    </div>
  </section>`;

  /* --- Montaje --------------------------------------------------------------- */
  const el = document.createElement('article');
  el.className = 'alt' + (reducido ? ' alt--quieto' : ' alt--anima');
  el.dataset.alt = a.id;
  el.setAttribute('aria-label', `Alternative ${a.n}: ${a.nombre}`);
  el.style.setProperty('--tono', `var(${a.tono})`);
  el.style.setProperty('--isla-c', `var(--isla-${a.isla})`);
  el.style.setProperty('--isla-c-t', `var(--isla-${a.isla}-t)`);
  el.style.setProperty('--isla-c-d', `var(--isla-${a.isla}-d)`);

  el.innerHTML = `
    <div class="alt__pista" tabindex="-1">
      ${secPortada}${secPreguntas}${secLugar}${secCrono}${secCifras}${secGaleria}${secVinculos}${secCierre}
    </div>
    <nav class="alt__indice" aria-label="Sections of this page">
      ${ROTULOS.map(([k, r], n) => `<button type="button" data-ir-s="${n}" aria-label="${r}"><span class="alt__indice-r">${r}</span></button>`).join('')}
    </nav>
    <div class="alt-caja" hidden role="dialog" aria-modal="true" aria-label="Enlarged photo">
      <button type="button" class="alt-caja__cerrar" aria-label="Close">×</button>
      <button type="button" class="alt-caja__flecha alt-caja__flecha--a" aria-label="Previous photo">‹</button>
      <figure class="alt-caja__fig">
        <img alt="">
        <figcaption><span class="alt-caja__pie"></span><span class="alt-caja__cred"></span><span class="alt-caja__n"></span></figcaption>
      </figure>
      <button type="button" class="alt-caja__flecha alt-caja__flecha--b" aria-label="Next photo">›</button>
    </div>`;

  const pista = el.querySelector('.alt__pista');
  const secciones = [...el.querySelectorAll('.alt-s')];
  const puntos = [...el.querySelectorAll('.alt__indice button')];

  function escuchar(obj, ev, fn, opc) {
    obj.addEventListener(ev, fn, opc);
    limpiezas.push(() => obj.removeEventListener(ev, fn, opc));
  }

  function irSeccion(n) {
    const s = secciones[Math.max(0, Math.min(secciones.length - 1, n))];
    if (!s) return;
    pista.scrollTo({ top: s.offsetTop, behavior: reducido ? 'auto' : 'smooth' });
  }

  function seccionActual() {
    const y = pista.scrollTop + pista.clientHeight * 0.4;
    let k = 0;
    secciones.forEach((s, n) => { if (s.offsetTop <= y) k = n; });
    return k;
  }

  /* --- Navegacion: indice, flecha de portada, teclado -------------------------- */
  escuchar(el, 'click', (e) => {
    const b = e.target.closest('[data-ir-s]');
    if (b && el.contains(b)) { irSeccion(+b.dataset.irS); return; }
    if (e.target.closest('[data-volver]')) { if (op.alVolver) op.alVolver(); return; }
    if (e.target.closest('[data-siguiente]')) { if (op.alIr) op.alIr(luego.id); }
  });

  /* --- Cartas que se voltean ------------------------------------------------------ */
  const cartasEl = [...el.querySelectorAll('.alt-carta')];
  const botonTodas = el.querySelector('[data-girar-todas]');
  function girar(c, estado) {
    const v = typeof estado === 'boolean' ? estado : c.getAttribute('aria-pressed') !== 'true';
    c.setAttribute('aria-pressed', String(v));
  }
  function sincronizarTodas() {
    const todas = cartasEl.every((c) => c.getAttribute('aria-pressed') === 'true');
    botonTodas.setAttribute('aria-pressed', String(todas));
    botonTodas.textContent = todas ? 'Turn all back' : 'Turn all four';
  }
  cartasEl.forEach((c) => {
    escuchar(c, 'click', (e) => {
      if (e.target.closest('a')) return;
      girar(c); sincronizarTodas();
    });
    escuchar(c, 'keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); girar(c); sincronizarTodas(); }
    });
  });
  escuchar(botonTodas, 'click', () => {
    const v = botonTodas.getAttribute('aria-pressed') !== 'true';
    cartasEl.forEach((c, n) => {
      if (reducido) girar(c, v);
      else { const t = setTimeout(() => girar(c, v), n * 110); limpiezas.push(() => clearTimeout(t)); }
    });
    botonTodas.setAttribute('aria-pressed', String(v));
    botonTodas.textContent = v ? 'Turn all back' : 'Turn all four';
  });

  /* --- Cronologia ---------------------------------------------------------------- */
  const dAnio = el.querySelector('.alt-crono__d-anio');
  const dTipo = el.querySelector('.alt-crono__d-tipo');
  const dTexto = el.querySelector('.alt-crono__d-texto');
  const detalle = el.querySelector('.alt-crono__detalle');
  const botonesHito = [...el.querySelectorAll('[data-hito]')];
  const marcoCrono = el.querySelector('.alt-crono__marco');
  let hitoActual = 0, autoCrono = 0;
  function verHito(n) {
    const c = crono[n];
    if (!c) return;
    hitoActual = n;
    botonesHito.forEach((b, k) => b.setAttribute('aria-pressed', String(k === n)));
    dAnio.textContent = c.anio;
    dTipo.textContent = [c.fecha, CLASES[c.clase] || ''].filter(Boolean).join(' · ');
    dTexto.textContent = c.texto;
    detalle.dataset.clase = c.clase || 'hito';
    marcoCrono.style.setProperty('--k', n);
  }
  // La primera vez que se ve, la cronologia se recorre sola una vez y se
  // para en el ultimo hito; cualquier gesto del lector la detiene.
  function pararAuto() { clearInterval(autoCrono); autoCrono = 0; }
  limpiezas.push(pararAuto);
  function arrancarAuto() {
    if (reducido || crono.length < 2) return;
    verHito(0);
    autoCrono = setInterval(() => {
      if (hitoActual >= crono.length - 1) { pararAuto(); return; }
      verHito(hitoActual + 1);
    }, 2400);
  }
  botonesHito.forEach((b) => {
    const n = +b.dataset.hito;
    escuchar(b, 'click', () => { pararAuto(); verHito(n); });
    escuchar(b, 'mouseenter', () => { pararAuto(); verHito(n); });
    escuchar(b, 'focus', () => { pararAuto(); verHito(n); });
  });
  el.querySelectorAll('[data-paso]').forEach((b) => escuchar(b, 'click', () => {
    pararAuto();
    verHito((hitoActual + (+b.dataset.paso) + crono.length) % crono.length);
  }));
  verHito(0);

  /* --- Contadores ---------------------------------------------------------------- */
  function contar(nodo) {
    const fin = parseFloat(nodo.dataset.fin);
    if (!Number.isFinite(fin)) return;
    if (reducido) { nodo.textContent = fmt(fin); return; }
    const t0 = performance.now(), dur = 1700;
    const paso = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - k, 3);
      nodo.textContent = fmt(fin * e);
      if (k < 1) { const r = requestAnimationFrame(paso); rafs.add(r); }
    };
    nodo.textContent = '0';
    rafs.add(requestAnimationFrame(paso));
  }

  /* --- Galeria y visor ampliado ---------------------------------------------------- */
  const caja = el.querySelector('.alt-caja');
  const cajaImg = caja.querySelector('img');
  const cajaPie = caja.querySelector('.alt-caja__pie');
  const cajaCred = caja.querySelector('.alt-caja__cred');
  const cajaN = caja.querySelector('.alt-caja__n');
  let fotoActual = 0, foco = null;
  function verFoto(n) {
    if (!fotos.length) return;
    fotoActual = (n + fotos.length) % fotos.length;
    const f = fotos[fotoActual];
    cajaImg.src = f.src;
    cajaImg.alt = f.alt;
    cajaPie.textContent = f.pie;
    cajaCred.innerHTML = f.url ? `<a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.credito)}</a>` : esc(f.credito);
    cajaN.textContent = `${fotoActual + 1} / ${fotos.length}`;
  }
  function abrirCaja(n) {
    foco = document.activeElement;
    verFoto(n);
    caja.hidden = false;
    requestAnimationFrame(() => caja.classList.add('alt-caja--abierta'));
    caja.querySelector('.alt-caja__cerrar').focus();
  }
  function cerrarCaja() {
    caja.classList.remove('alt-caja--abierta');
    caja.hidden = true;
    if (foco && foco.focus) foco.focus();
  }
  el.querySelectorAll('[data-foto]').forEach((b) => escuchar(b, 'click', () => abrirCaja(+b.dataset.foto)));
  escuchar(caja.querySelector('.alt-caja__cerrar'), 'click', cerrarCaja);
  escuchar(caja.querySelector('.alt-caja__flecha--a'), 'click', () => verFoto(fotoActual - 1));
  escuchar(caja.querySelector('.alt-caja__flecha--b'), 'click', () => verFoto(fotoActual + 1));
  escuchar(caja, 'click', (e) => { if (e.target === caja) cerrarCaja(); });

  /* --- Red de vinculos -------------------------------------------------------------- */
  const panel = el.querySelector('.alt-red__panel');
  const pDonde = panel.querySelector('.alt-red__donde');
  const pTit = panel.querySelector('.alt-red__tit');
  const pTexto = panel.querySelector('.alt-red__texto');
  const pPie = panel.querySelector('.alt-red__pie');
  const botonesVin = [...el.querySelectorAll('[data-vin]')];
  const lineasVin = [...el.querySelectorAll('[data-linea]')];
  function verVinculo(n) {
    const v = vins[n];
    if (!v) return;
    botonesVin.forEach((b, k) => b.setAttribute('aria-pressed', String(k === n)));
    lineasVin.forEach((l, k) => l.classList.toggle('activa', k === n));
    pDonde.textContent = v.donde || '';
    pTit.textContent = v.nombre;
    pTexto.innerHTML = md(v.texto);
    const otra = v.alt ? ALT_POR_ID.get(v.alt) : null;
    // sin boton para saltar a otra alternativa: confundia; el unico salto
    // es el "Next" corto del final de la pagina
    pPie.innerHTML = v.fuente ? fuenteChip(v.fuente) : '';
    panel.style.setProperty('--tono-panel', otra ? `var(${otra.tono})` : 'var(--tono)');
  }
  botonesVin.forEach((b) => {
    const n = +b.dataset.vin;
    escuchar(b, 'click', () => verVinculo(n));
    escuchar(b, 'mouseenter', () => verVinculo(n));
    escuchar(b, 'focus', () => verVinculo(n));
  });
  verVinculo(0);

  /* --- Teclado de la pagina ------------------------------------------------------------ */
  function alTeclear(e) {
    if (!el.isConnected || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (!caja.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); cerrarCaja(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); verFoto(fotoActual - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); verFoto(fotoActual + 1); }
      return;
    }
    const t = e.target;
    if (t && t !== document.body && !el.contains(t)) return;   // otro velo encima
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    const k = e.key;
    let destino = null;
    if (k === 'ArrowDown' || k === 'PageDown') destino = seccionActual() + 1;
    else if (k === 'ArrowUp' || k === 'PageUp') destino = seccionActual() - 1;
    else if (k === 'Home') destino = 0;
    else if (k === 'End') destino = secciones.length - 1;
    else if (k === ' ' && !(t && t.closest && t.closest('button, [role="button"], a, summary'))) destino = seccionActual() + (e.shiftKey ? -1 : 1);
    if (destino === null) return;
    e.preventDefault();
    irSeccion(destino);
  }
  escuchar(document, 'keydown', alTeclear);

  /* --- Lo que se enciende al entrar en pantalla ---------------------------------------- */
  const particulas = crearParticulas(el.querySelector('.alt-portada__luz'), el, reducido);
  const semFig = el.querySelector('.alt-semillero');
  const semillero = semFig ? crearSemillero(semFig, el, reducido) : null;

  enVista.set('lugar', (s) => {
    try { activar(s); } catch (e) { console.warn('[alternativa] activar', e); }
    // La seccion ya esta en pantalla: si el observador comun de dibujos.js no
    // llega a disparar (raiz de scroll anidada, pestana en segundo plano), la
    // lamina se enciende igual y no se queda en blanco.
    const t = setTimeout(() => s.querySelectorAll('.dib').forEach((d) => d.classList.add('dib--visible')), 700);
    limpiezas.push(() => clearTimeout(t));
  });
  enVista.set('cronologia', () => {
    const t = setTimeout(arrancarAuto, 2200);   // tras dibujarse la linea
    limpiezas.push(() => clearTimeout(t));
  });
  enVista.set('cifras', (s) => {
    s.querySelectorAll('[data-fin]').forEach(contar);
    if (semillero) semillero.arrancar();
  });

  let ioVisto = null, ioActivo = null;
  const hechos = new Set();
  const marcarVisto = (s) => {
    s.classList.add('visto');
    if (hechos.has(s)) return;
    hechos.add(s);
    const fn = enVista.get(s.dataset.s);
    if (fn) fn(s);
  };

  function arrancarObservadores() {
    particulas.iniciar();
    if (semillero) semillero.iniciar();
    if (!('IntersectionObserver' in window)) {
      secciones.forEach(marcarVisto);
      particulas.encender();
      return;
    }
    ioVisto = new IntersectionObserver((ents) => {
      for (const en of ents) {
        if (en.isIntersecting) marcarVisto(en.target);
        if (en.target.dataset.s === 'portada') {
          if (en.isIntersecting) particulas.encender(); else particulas.apagar();
        }
      }
    }, { root: pista, threshold: 0.18 });
    ioActivo = new IntersectionObserver((ents) => {
      for (const en of ents) {
        if (!en.isIntersecting) continue;
        const n = secciones.indexOf(en.target);
        puntos.forEach((p, k) => p.classList.toggle('activo', k === n));
        el.dataset.oscuro = en.target.dataset.s === 'portada' ? '1' : '0';
      }
    }, { root: pista, threshold: 0.55 });
    secciones.forEach((s) => { ioVisto.observe(s); ioActivo.observe(s); });
  }

  // Red de seguridad: si el IntersectionObserver o los fotogramas no llegan
  // (pestana en segundo plano, vista emulada), el scroll y un temporizador
  // marcan como vistas las secciones que esten en pantalla. Ningun texto se
  // queda escondido por depender de un solo mecanismo.
  function comprobar() {
    const alto = pista.clientHeight || window.innerHeight;
    const y0 = pista.scrollTop, y1 = y0 + alto;
    for (const s of secciones) {
      if (s.offsetTop < y1 - alto * 0.15 && s.offsetTop + s.offsetHeight > y0 + alto * 0.15) marcarVisto(s);
    }
  }
  let tScroll = 0;
  escuchar(pista, 'scroll', () => {
    if (tScroll) return;
    tScroll = setTimeout(() => { tScroll = 0; comprobar(); }, 160);
  }, { passive: true });
  limpiezas.push(() => clearTimeout(tScroll));

  // Salto directo a una seccion: ?s=<n> en la url (1 = portada ... 8 = cierre).
  // El router de app.js no admite #/alt/<id>/<n>, asi que se lee la query,
  // que no toca la ruta. Sirve para revisar y para enlazar una seccion.
  function saltoInicial() {
    let n = NaN;
    try { n = parseInt(new URLSearchParams(location.search).get('s'), 10); } catch { /* sin url */ }
    if (!Number.isFinite(n) || n < 2 || n > secciones.length) return;
    const s = secciones[n - 1];
    const fijar = () => { pista.scrollTop = s.offsetTop; marcarVisto(s); };
    fijar();
    const t = setTimeout(fijar, 400);
    limpiezas.push(() => clearTimeout(t));
  }

  // El elemento aun no esta en el documento: se espera a que app.js lo
  // inserte para medir lienzos y observar.
  let intentos = 0, arrancado = false;
  const esperar = () => {
    if (arrancado) return;
    if (el.isConnected) {
      arrancado = true;
      arrancarObservadores();
      saltoInicial();
      return;
    }
    if (++intentos < 120) rafs.add(requestAnimationFrame(esperar));
  };
  rafs.add(requestAnimationFrame(esperar));
  const tEsperar = setTimeout(() => { esperar(); comprobar(); }, 600);
  const tComprobar = setTimeout(comprobar, 1800);
  limpiezas.push(() => { clearTimeout(tEsperar); clearTimeout(tComprobar); });

  // Pestana oculta: las particulas descansan.
  escuchar(document, 'visibilitychange', () => {
    if (document.hidden) particulas.apagar();
    else if (secciones[0].getBoundingClientRect().bottom > 0 && pista.scrollTop < pista.clientHeight * 0.8) particulas.encender();
  });

  return {
    elemento: el,
    destruir() {
      for (const f of limpiezas.splice(0)) { try { f(); } catch { /* nada */ } }
      for (const r of rafs) cancelAnimationFrame(r);
      rafs.clear();
      if (ioVisto) ioVisto.disconnect();
      if (ioActivo) ioActivo.disconnect();
      particulas.destruir();
      if (semillero) semillero.destruir();
    }
  };
}

export default { construirAlternativa };
