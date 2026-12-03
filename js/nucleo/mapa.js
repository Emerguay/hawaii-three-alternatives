// =============================================================================
// js/nucleo/mapa.js  ·  v2: LA PLANCHA CARTOGRAFICA
// -----------------------------------------------------------------------------
// La portada es ahora una lamina de atlas seria, no un cartel: las ocho islas
// con su costa FIEL (simplificada a mano desde la geografia real, no manchas),
// proyectadas sobre una reticula de coordenadas (162°W–154.5°W, 23°N–18.5°N,
// escala lineal simple), con marco de plancha, norte, y los trece capitulos
// como marcadores numerados sobrios anclados a su lugar real con una linea
// guia. NADA se mueve en reposo: ni olas, ni sol, ni pulsos. Es la portada de
// un analisis territorial de maestria, y se tiene que poder proyectar al lado
// de un paper sin sonrojo.
//
// La costa de cada isla va tenida con su color legal (HRS §5-16.5, variante
// tinta) — el color es sistema, no adorno — y los marcadores van en el color
// de su ACTO, que es el hilo del relato.
//
// API intacta: montarMapa(el, nodos, op) -> { marcarVisitado, resaltar }.
// Todo el estilo vive en css/13-mapa.css; aqui no se inyecta nada.
// =============================================================================

import { ACTO_POR_MOKU } from '../../contenido/manifiesto.js';
import { montarMapa3D } from './mapa3d.js';

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* --- El marco de la plancha --------------------------------------------------
   ViewBox 1200x760. Neatline en (60,60)-(1150,720). Proyeccion lineal:
   x = 60 + (162 - lonW) * 145.3   ·   y = 60 + (23 - lat) * 146.7           */
const MARCO = { x0: 60, y0: 60, x1: 1150, y1: 720 };

/* --- Las ocho islas: costas simplificadas A MANO desde la forma real --------
   Cada una con su cresta interior (la cordillera que la define) y el nombre. */
const ISLAS = [
  {
    id: 'kauai', nombre: 'Kauaʻi', nx: 423, ny: 243,
    costa: 'M 399 185 C 403 174 418 166 432 170 C 446 173 452 183 451 196 C 450 210 441 221 426 223 C 411 225 398 216 396 203 C 395 197 396 190 399 185 Z',
    cresta: 'M 412 196 C 420 190 431 191 438 199'
  },
  {
    id: 'niihau', nombre: 'Niʻihau', nx: 322, ny: 254,
    costa: 'M 321 205 C 326 202 331 207 332 214 C 334 224 333 234 328 238 C 323 241 318 236 318 228 C 318 220 318 209 321 205 Z',
    cresta: ''
  },
  {
    id: 'oahu', nombre: 'Oʻahu', nx: 628, ny: 330,
    costa: 'M 598 272 C 608 258 630 250 650 247 C 663 246 674 258 678 272 C 681 282 684 290 684 297 C 683 304 675 309 667 310 C 660 311 653 309 648 307 C 645 303 643 300 640 301 C 637 302 636 306 633 309 C 625 312 615 309 610 305 C 602 299 597 287 598 272 Z',
    cresta: 'M 652 254 C 662 265 672 281 678 294 M 611 295 C 613 283 617 273 623 265'
  },
  {
    id: 'molokai', nombre: 'Molokaʻi', nx: 784, ny: 312,
    costa: 'M 737 336 C 739 329 748 326 760 326 L 815 324 C 824 324 831 326 833 331 C 834 336 828 341 818 342 L 762 345 C 750 346 739 343 737 336 Z',
    cresta: 'M 790 331 C 804 328 818 329 826 333'
  },
  {
    id: 'lanai', nombre: 'Lānaʻi', nx: 775, ny: 385,
    costa: 'M 786 368 C 792 362 803 361 810 366 C 817 372 818 382 812 389 C 806 395 795 395 789 389 C 783 383 782 374 786 368 Z',
    cresta: ''
  },
  {
    id: 'kahoolawe', nombre: 'Kahoʻolawe', nx: 822, ny: 442,
    costa: 'M 831 416 C 835 410 845 408 853 411 C 860 413 862 419 858 424 C 853 428 841 429 835 426 C 830 423 829 420 831 416 Z',
    cresta: ''
  },
  {
    id: 'maui', nombre: 'Maui', nx: 915, ny: 445,
    costa: 'M 833 370 C 834 358 845 350 857 352 C 868 354 874 363 872 373 C 871 379 867 383 871 385 C 878 380 889 376 901 376 C 923 375 943 384 948 398 C 952 411 941 423 922 426 C 903 429 884 424 874 414 C 868 408 866 400 862 395 C 856 393 849 392 843 388 C 835 383 832 377 833 370 Z',
    cresta: 'M 893 396 C 905 390 922 392 934 402 M 846 364 C 852 361 859 363 862 369'
  },
  {
    id: 'hawaii', nombre: 'Hawaiʻi', nx: 1012, ny: 672,
    costa: 'M 973 492 C 988 487 1008 492 1024 503 C 1044 516 1062 533 1072 549 C 1080 559 1088 561 1088 566 C 1087 577 1074 589 1060 603 C 1046 618 1028 636 1012 645 C 1004 649 996 650 990 644 C 975 630 961 610 952 588 C 946 572 944 556 949 540 C 954 522 962 505 973 492 Z',
    cresta: 'M 1008 540 l 9 -9 l 9 9 M 992 588 l 9 -9 l 9 9'
  }
];

/* --- Donde va cada marcador --------------------------------------------------
   x,y: el marcador (numerado). ax,ay: su ancla en el territorio real, unida
   por una linea guia fina. Separados para que ningun rotulo pise una costa
   ni a otro rotulo. `lado` empuja el rotulo si hace falta. */
const SELLOS = {
  kai:         { x: 195,  y: 420 },
  'wao-akua':  { x: 340,  y: 112, ax: 420, ay: 190 },
  haena:       { x: 520,  y: 138, ax: 428, ay: 172 },
  lahui:       { x: 718,  y: 222, ax: 660, ay: 305 },
  konohiki:    { x: 528,  y: 210, ax: 630, ay: 280 },
  makaainana:  { x: 520,  y: 388, ax: 612, ay: 306 },
  kahakai:     { x: 662,  y: 395, ax: 655, ay: 312 },
  molokai:     { x: 880,  y: 262, ax: 800, ay: 326 },
  wai:         { x: 1012, y: 328, ax: 930, ay: 382 },
  kahoolawe:   { x: 760,  y: 498, ax: 836, ay: 424 },
  mahele:      { x: 882,  y: 560, ax: 950, ay: 560 },
  'wao-kanaka':{ x: 1030, y: 440, ax: 1028, ay: 512 },
  kuleana:     { x: 1064, y: 662 }
};

const ISLA_DE = {
  kai: null, lahui: 'oahu', makaainana: 'oahu', mahele: 'hawaii',
  'wao-kanaka': 'hawaii', konohiki: 'oahu', kahakai: 'oahu', wai: 'maui',
  'wao-akua': 'kauai', haena: 'kauai', kahoolawe: 'kahoolawe',
  molokai: 'molokai', kuleana: null
};

/* --- La plancha: mar, reticula, marco, norte, notas -------------------------- */

function pintarPlancha() {
  // V4: MAR A SANGRE COMPLETA. Ya no hay marco: el oceano llena toda la
  // pantalla (sabana sobredimensionada + overflow visible) y la reticula de
  // grados se extiende con el, de borde a borde. Las tarjetas (panel, ficha)
  // flotan ENCIMA del mar. Los meridianos y paralelos siguen clavados a su
  // grado real respecto a las islas.
  return `
  <defs>
    <linearGradient id="mapa-mar" gradientUnits="userSpaceOnUse"
                    x1="0" y1="-120" x2="0" y2="860">
      <stop offset="0"   stop-color="var(--laguna)" stop-opacity=".55"/>
      <stop offset=".22" stop-color="var(--oceano)" stop-opacity=".9"/>
      <stop offset="1"   stop-color="var(--oceano-profundo)"/>
    </linearGradient>
    <!-- Luz estatica desde el NO y vineta en las esquinas: profundidad sin
         un solo movimiento. -->
    <radialGradient id="mapa-luz" gradientUnits="userSpaceOnUse"
                    cx="420" cy="140" r="900">
      <stop offset="0" stop-color="var(--espuma)" stop-opacity=".16"/>
      <stop offset=".55" stop-color="var(--espuma)" stop-opacity="0"/>
    </radialGradient>
    <!-- Sombreado de relieve: luz desde el NO, sombra hacia el SE. -->
    <linearGradient id="mapa-relieve" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0"   stop-color="var(--espuma)" stop-opacity=".65"/>
      <stop offset=".45" stop-color="var(--espuma)" stop-opacity="0"/>
      <stop offset="1"   stop-color="var(--tinta)" stop-opacity=".22"/>
    </linearGradient>
  </defs>

  <!-- el oceano entero, desbordando la caja por los cuatro lados -->
  <rect x="-4000" y="-4000" width="9200" height="9200" fill="var(--oceano-profundo)"/>
  <rect x="-4000" y="-4000" width="9200" height="9200" fill="url(#mapa-mar)"/>`;
}

/* La reticula y la anotacion del NO viajan DENTRO del grupo escalado del
   mundo: asi cada linea sigue clavada a su grado real respecto a las islas. */
function pintarReticula() {
  const meridianos = [162, 161, 160, 159, 158, 157, 156, 155, 154].map((l) => {
    const x = 60 + (162 - l) * 145.3;
    return `
    <line x1="${x}" y1="-2000" x2="${x}" y2="2600" class="mapa-reticula"/>
    <text x="${x}" y="78" class="mapa-grado" text-anchor="middle">${l}°W</text>`;
  }).join('');
  const paralelos = [23, 22, 21, 20, 19, 18].map((la) => {
    const y = 60 + (23 - la) * 146.7;
    return `
    <line x1="-2600" y1="${y}" x2="3400" y2="${y}" class="mapa-reticula"/>
    <text x="1128" y="${y - 7}" class="mapa-grado" text-anchor="end">${la}°N</text>`;
  }).join('');

  return `
  ${meridianos}
  ${paralelos}
  <!-- la cadena sigue hundiendose hacia el noroeste: anotacion, no adorno -->
  <g class="mapa-nota-no">
    <line x1="238" y1="152" x2="128" y2="102" class="mapa-nota-no__linea"/>
    <path d="M 136 110 L 126 100 L 140 99" class="mapa-nota-no__linea" fill="none"/>
    <text x="-140" y="128" class="mapa-anotacion">the chain continues NW,</text>
    <text x="-140" y="146" class="mapa-anotacion">older islands already below the sea</text>
  </g>`;
}

/* La luz, la vineta y el norte quedan FUERA del mundo: pertenecen a la
   lamina, no a la geografia. */
function pintarAmbiente() {
  return `
  <rect x="-4000" y="-4000" width="9200" height="9200" fill="url(#mapa-luz)" pointer-events="none"/>
  <g class="mapa-norte" transform="translate(1114 102)">
    <circle r="22" class="mapa-norte__disco"/>
    <line x1="0" y1="12" x2="0" y2="-13"/>
    <path d="M -5 -5 L 0 -15 L 5 -5 Z"/>
    <text y="34" text-anchor="middle">N</text>
  </g>`;
}

function pintarIslas() {
  // Relieve por capas, como una maqueta de carton: plataforma somera (dos
  // aureolas de espuma), sombra de papel recortado hacia el SE, tierra con
  // su costa legal, y el hillshade NO->SE encima. Volumen sin caricatura.
  return ISLAS.map((i) => `
  <g class="mapa-isla" data-isla="${i.id}" aria-hidden="true">
    <path d="${i.costa}" class="mapa-isla__plataforma mapa-isla__plataforma--honda"/>
    <path d="${i.costa}" class="mapa-isla__plataforma"/>
    <path d="${i.costa}" class="mapa-isla__sombra" transform="translate(5 8)"/>
    <path d="${i.costa}" class="mapa-isla__tierra" style="stroke: var(--isla-${i.id}-t)"/>
    <path d="${i.costa}" class="mapa-isla__relieve"/>
    ${i.cresta ? `<path d="${i.cresta}" class="mapa-isla__cresta"/>` : ''}
    <text x="${i.nx}" y="${i.ny}" class="mapa-isla__nombre">${i.nombre}</text>
  </g>`).join('');
}

/* --- El marcador de un capitulo ---------------------------------------------- */

function pintarSello(nd, visitado) {
  const p = SELLOS[nd.id] || { x: 160, y: 680 };
  const acto = ACTO_POR_MOKU.get(nd.moku);
  const color = acto ? `var(${acto.color})` : 'var(--acento)';
  const hilo = p.ax != null
    ? `<line class="mapa-sello__hilo" x1="${p.ax}" y1="${p.ay}" x2="${p.x}" y2="${p.y}"/>`
    : '';

  return `
  <g class="mapa-sello${visitado ? ' mapa-sello--visto' : ''}" data-id="${nd.id}"
     style="--sello-color: ${color}; --isla-sello: var(--isla-${nd.isla || 'kahoolawe'})"
     tabindex="0" role="link"
     aria-label="${esc(`Chapter ${String(nd.n).padStart(2, '0')} · ${nd.corto || nd.titulo}. ${nd.titulo_en || ''}`)}">
    ${hilo}
    <g class="mapa-sello__cuerpo" transform="translate(${p.x} ${p.y})">
      <!-- la zona de toque: PLANA y generosa. El pin visual va en 3D y su
           hit-testing no es de fiar; esta si. -->
      <circle class="mapa-sello__toca" cy="-16" r="30"/>
      <!-- la sombra en el plano del mar: el pin esta ELEVADO sobre ella -->
      <ellipse class="mapa-sello__suelo" cx="0" cy="2.5" rx="10" ry="4"/>
      <!-- el pin entero es una cartela erguida (billboard): se contra-inclina
           respecto al plano y mantiene su tamano al hacer zoom -->
      <g class="mapa-sello__pin">
        <circle class="mapa-sello__anillo-sig" cy="-24" r="19"/>
        <line class="mapa-sello__mastil" x1="0" y1="0" x2="0" y2="-12"/>
        <circle class="mapa-sello__disco" cy="-24" r="13"/>
        <text y="-20" class="mapa-sello__n" text-anchor="middle">${String(nd.n).padStart(2, '0')}</text>
        <path class="mapa-sello__visto" d="M 7 -16 l 3.5 3.5 l 6 -7" fill="none"/>
        <text y="16" class="mapa-sello__rotulo" text-anchor="middle">${esc(nd.corto || '')}</text>
      </g>
    </g>
  </g>`;
}

/* --- La ficha de vista previa (fija; en reposo ensena el siguiente) ---------- */

function pintarFicha(nd, visitado, textos, esSiguiente) {
  const acto = ACTO_POR_MOKU.get(nd.moku);
  const estado = esSiguiente ? 'up next' : (visitado ? textos.visitado : textos.noVisitado);
  return `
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
      <span class="mapa-ficha__entrar">Enter →</span>
    </span>`;
}

/* --- API ---------------------------------------------------------------------- */

/**
 * La portada: primero el ARCHIPIELAGO EN 3D (WebGL propio, mapa3d.js); si el
 * navegador no da WebGL o algo falla al montarlo, cae sin drama al mapa SVG
 * plano de abajo, que sigue completo.
 */
export function montarMapa(el, nodos, op = {}) {
  try {
    return montarMapa3D(el, nodos, op);
  } catch (e) {
    console.warn('[mapa] sin 3D, cayendo al mapa plano:', e && e.message);
    el.innerHTML = '';
    el.classList.remove('mapa', 'mapa3d');
  }
  return montarMapaSVG(el, nodos, op);
}

function montarMapaSVG(el, nodos, op = {}) {
  const visitados = op.visitados || new Set();
  const anuncia = op.anuncia || (() => {});
  const alElegir = op.alElegir || (() => {});
  const textos = Object.assign(
    { visitado: 'read', noVisitado: 'not read yet' },
    op.textos || {}
  );

  el.classList.add('mapa');
  el.innerHTML = `
  <svg class="mapa__svg" viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid meet"
       role="group" aria-label="Sea chart of the Hawaiian islands with the thirteen chapters pinned to their true places.">
    ${pintarPlancha()}
    <!-- LA CAMARA: pan y zoom actuan sobre este grupo. Dentro, el mundo
         (reticula, islas, capitulos) un 12% mas grande de base. -->
    <g class="mapa-camara">
      <g class="mapa-mundo" transform="translate(620 400) scale(1.12) translate(-620 -400)">
        ${pintarReticula()}
        ${pintarIslas()}
        <g class="mapa-sellos">
          ${nodos.map((nd) => pintarSello(nd, visitados.has(nd.id))).join('')}
        </g>
      </g>
    </g>
    ${pintarAmbiente()}
  </svg>
  <div class="mapa-mandos" role="group" aria-label="Map view controls">
    <button type="button" data-acc="mas" aria-label="Zoom in">+</button>
    <button type="button" data-acc="menos" aria-label="Zoom out">−</button>
    <button type="button" data-acc="reset" aria-label="Reset the view">⌂</button>
  </div>
  <p class="mapa-pista" aria-hidden="true">drag to pan · scroll to zoom</p>
  <aside class="mapa-ficha" hidden aria-hidden="true"></aside>`;

  const svg = el.querySelector('.mapa__svg');
  const ficha = el.querySelector('.mapa-ficha');
  const sellos = new Map(
    [...el.querySelectorAll('.mapa-sello')].map((g) => [g.dataset.id, g])
  );
  const porId = new Map(nodos.map((nd) => [nd.id, nd]));

  function siguienteSinLeer() {
    return nodos.find((nd) => !visitados.has(nd.id)) || nodos[0];
  }

  function marcarSiguiente() {
    const sig = siguienteSinLeer();
    for (const nd of nodos) {
      const g = sellos.get(nd.id);
      if (g) g.classList.toggle('mapa-sello--siguiente', nd === sig);
    }
  }
  marcarSiguiente();

  /* La ficha es un panel FIJO: en reposo, el siguiente capitulo sin leer;
     al pasar por un marcador cambia en seco; al salir se queda. Estable. */
  let fichaId = null;

  function abrirFicha(id, esSiguiente = false) {
    if (id === fichaId) return;
    const nd = porId.get(id);
    if (!nd) return;
    fichaId = id;
    ficha.innerHTML = pintarFicha(nd, visitados.has(id), textos, esSiguiente);
    ficha.style.setProperty('--isla-ficha', `var(--isla-${nd.isla || 'kahoolawe'})`);
    ficha.style.setProperty('--isla-ficha-t', `var(--isla-${nd.isla || 'kahoolawe'}-t)`);
    const acto = ACTO_POR_MOKU.get(nd.moku);
    ficha.style.setProperty('--sello-color', acto ? `var(${acto.color})` : 'var(--acento)');
    ficha.hidden = false;
  }

  abrirFicha(siguienteSinLeer().id, true);

  /* --- LA CAMARA: deslizar, acercar, alejar ------------------------------
     Pan con el puntero (en cualquier punto del mar), zoom con la rueda
     ANCLADO AL CURSOR, doble clic para acercar, botones para tactil y un
     reset. Los pins mantienen su tamano en pantalla via --k (contra-escala
     en CSS): al acercarte crece el territorio, no la senaletica. ---------- */
  const camara = el.querySelector('.mapa-camara');
  const LIM = { kMin: 0.8, kMax: 3.2 };
  let k = 1, tx = 0, ty = 0;
  let arrastro = false;          // el ultimo gesto fue un arrastre, no un clic

  function aplicarCamara() {
    // El centro del mundo no puede salirse del encuadre.
    tx = Math.max(170 - 620 * k, Math.min(1030 - 620 * k, tx));
    ty = Math.max(140 - 400 * k, Math.min(620 - 400 * k, ty));
    camara.setAttribute('transform', `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) scale(${k.toFixed(3)})`);
    svg.style.setProperty('--k', k.toFixed(3));
  }

  /** Punto del raton en coordenadas del viewBox (antes de la camara). */
  function puntoVista(e) {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const m = svg.getScreenCTM();
    return m ? pt.matrixTransform(m.inverse()) : { x: 600, y: 380 };
  }

  function zoomEn(px, py, factor) {
    const k2 = Math.max(LIM.kMin, Math.min(LIM.kMax, k * factor));
    tx = px - ((px - tx) * k2) / k;
    ty = py - ((py - ty) * k2) / k;
    k = k2;
    aplicarCamara();
  }

  let panId = null, px0 = 0, py0 = 0, movido = 0;
  svg.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    panId = e.pointerId; movido = 0;
    px0 = e.clientX; py0 = e.clientY;
    // OJO: la captura se toma solo cuando el gesto ES un arrastre; tomarla
    // aqui redirigiria el click y los pins dejarian de abrirse.
  });
  svg.addEventListener('pointermove', (e) => {
    if (e.pointerId !== panId) return;
    const dx = e.clientX - px0, dy = e.clientY - py0;
    px0 = e.clientX; py0 = e.clientY;
    movido += Math.abs(dx) + Math.abs(dy);
    if (movido > 4) {
      if (!arrastro) { try { svg.setPointerCapture(e.pointerId); } catch {} }
      arrastro = true;
      el.classList.add('mapa--agarrado');
      // px de pantalla -> unidades de viewBox (encaje meet)
      const esc = Math.min(svg.clientWidth / 1200, svg.clientHeight / 760) || 1;
      tx += dx / esc; ty += dy / esc;
      aplicarCamara();
    }
  });
  const soltar = () => {
    panId = null;
    el.classList.remove('mapa--agarrado');
    setTimeout(() => { arrastro = false; }, 0);   // el click llega despues
  };
  svg.addEventListener('pointerup', soltar);
  svg.addEventListener('pointercancel', soltar);

  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    const p = puntoVista(e);
    zoomEn(p.x, p.y, e.deltaY < 0 ? 1.18 : 1 / 1.18);
  }, { passive: false });

  svg.addEventListener('dblclick', (e) => {
    const p = puntoVista(e);
    zoomEn(p.x, p.y, 1.5);
  });

  for (const boton of el.querySelectorAll('.mapa-mandos button')) {
    boton.addEventListener('click', () => {
      const acc = boton.dataset.acc;
      if (acc === 'mas') zoomEn(600, 380, 1.3);
      else if (acc === 'menos') zoomEn(600, 380, 1 / 1.3);
      else { k = 1; tx = 0; ty = 0; aplicarCamara(); }
    });
  }

  aplicarCamara();

  for (const [id, g] of sellos) {
    g.addEventListener('pointerenter', () => abrirFicha(id));
    g.addEventListener('focus', () => {
      abrirFicha(id);
      const nd = porId.get(id);
      if (nd) anuncia(`${nd.titulo}. ${nd.titulo_en || ''}`);
    });
    g.addEventListener('click', () => { if (!arrastro) alElegir(id); });
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alElegir(id); }
    });
  }

  return {
    marcarVisitado(id) {
      visitados.add(id);
      const g = sellos.get(id);
      if (g) g.classList.add('mapa-sello--visto');
      marcarSiguiente();
    },
    resaltar(ids) {
      const juego = ids ? new Set(ids) : null;
      svg.classList.toggle('mapa--resalta', !!juego);
      for (const [id, g] of sellos) {
        g.classList.toggle('mapa-sello--eco', !!juego && juego.has(id));
      }
    },
    destruir() { el.innerHTML = ''; el.classList.remove('mapa'); }
  };
}

export default { montarMapa };
