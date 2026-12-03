// =============================================================================
// js/lib/dibujos.js
// -----------------------------------------------------------------------------
// Las ilustraciones. SVG dibujado a mano, sin librerias y sin imagenes: todo
// son trazos que el navegador puede animar.
//
// Cada funcion devuelve una cadena de SVG. Los colores salen de los tokens
// (currentColor o var(--x)), nunca van quemados dentro del dibujo.
//
// Las clases `t-trazo`, `t-balanceo`, `t-brote` y `t-late` las anima
// css/08-dibujos.css. Si el lector pide menos movimiento, esa hoja las apaga
// y los dibujos se quedan quietos, enteros y legibles.
// =============================================================================

// Laminas pintadas v2: ahupuaa y costaResorts viven en diagramas/ y aqui se
// reexportan; las versiones de alambre quedan como *V1, sin exportar.
import { ahupuaa } from './diagramas/ahupuaa.js';
import { costaResorts } from './diagramas/costaResorts.js';

/* ===========================================================================
   EL ʻŌʻŌ DE KAUAʻI  ·  Moho braccatus
   ---------------------------------------------------------------------------
   Dibujado contra la descripcion de la especie, no de memoria:
     · plumaje negro, con brillo cuando le da la luz
     · MECHONES AMARILLOS en los muslos; de ahi "braccatus", el que lleva
       calzones. Es el rasgo que lo identifica y por eso va a tamano grande
     · pico largo y curvado hacia abajo
     · cola larga y escalonada
     · posado en ʻohiʻa lehua, el arbol de su bosque de altura
   El canto sale del pico y se queda sin respuesta: el silencio de la derecha
   es parte del dibujo, no un hueco.
   =========================================================================== */
export function oo(op = {}) {
  const canto = op.canto !== false;
  const id = op.id || 'oo';
  return `
<svg class="dib dib-oo" viewBox="0 0 420 320" role="img"
     aria-label="Kauaʻi ʻōʻō perched on an ʻōhiʻa lehua branch, calling">
  <defs>
    <linearGradient id="${id}-pluma" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%"  stop-color="var(--tinta-tenue)"/>
      <stop offset="45%" stop-color="var(--tinta-suave)"/>
      <stop offset="100%" stop-color="var(--tinta)"/>
    </linearGradient>
    <radialGradient id="${id}-bruma" cx="50%" cy="50%" r="50%">
      <stop offset="0%"   stop-color="var(--espuma)" stop-opacity=".16"/>
      <stop offset="62%"  stop-color="var(--verde-wao)" stop-opacity=".10"/>
      <stop offset="100%" stop-color="var(--verde-wao)" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${id}-claro" cx="42%" cy="26%" r="62%">
      <stop offset="0%"   stop-color="var(--acento-calido)" stop-opacity=".16"/>
      <stop offset="100%" stop-color="var(--acento-calido)" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <!-- EL BOSQUE DETRAS. Tres planos de profundidad: cresta lejana, bruma y
       cresta cercana. Es lo que convierte un dibujo plano en un lugar. -->
  <clipPath id="${id}-marco"><rect x="0" y="0" width="420" height="320"/></clipPath>
  <g class="dib-fondo" aria-hidden="true" clip-path="url(#${id}-marco)">
    <!-- Dos crestas, SIN base recta: se cierran muy por debajo del lienzo y se
         extienden fuera por los lados, de modo que no dejan un canto visible.
         La version anterior dibujaba losas con borde, que es peor que no
         tener fondo. -->
    <path d="M-40 198 C 40 168, 108 184, 160 166 C 214 148, 262 168, 312 156
             C 358 146, 406 160, 460 148 L460 420 L-40 420 Z"
          fill="var(--verde-wao)" opacity=".28"/>
    <path d="M-40 232 C 44 208, 116 220, 176 206 C 240 190, 292 208, 344 200
             C 388 193, 424 200, 460 194 L460 420 L-40 420 Z"
          fill="var(--verde-wao)" opacity=".45"/>
    <!-- La bruma, con los extremos a cero: una banda con canto no es bruma. -->
    <ellipse class="dib-bruma" cx="210" cy="196" rx="250" ry="48"
             fill="url(#${id}-bruma)" opacity=".8"/>
    <!-- helechos sueltos, apenas insinuados -->
    <g stroke="var(--verde-wao)" stroke-width="2" fill="none" opacity=".22" stroke-linecap="round">
      <path d="M26 306 q 10 -34 2 -56 M26 288 q -14 -8 -20 -20 M28 268 q 14 -10 18 -22"/>
      <path d="M398 310 q -10 -32 -2 -54 M396 294 q 14 -8 20 -20"/>
    </g>
  </g>

  <!-- rama de ʻohiʻa. Pasa justo bajo las patas, a y=236. -->
  <g class="dib-rama">
    <path class="t-trazo" d="M14 254 C 90 250, 160 240, 268 234"
          fill="none" stroke="var(--tierra-roja)" stroke-width="9"
          stroke-linecap="round"/>
    <path class="t-trazo" d="M96 248 C 110 226, 112 206, 106 188"
          fill="none" stroke="var(--tierra-roja)" stroke-width="5"
          stroke-linecap="round" style="--retardo:.35s"/>
  </g>

  <!-- lehua: las flores son penachos de estambres, no petalos -->
  <g class="dib-lehua t-brote" style="--retardo:.8s">
    <g transform="translate(104,184)">
      ${penacho()}
    </g>
  </g>
  <g class="dib-lehua t-brote" style="--retardo:1.05s">
    <g transform="translate(40,250) scale(.74)">
      ${penacho()}
    </g>
  </g>

  <!-- hojas sobre la rama -->
  <path class="t-brote" style="--retardo:.95s" d="M236 236 q 26 -16 44 -4 q -18 20 -44 4 z"
        fill="var(--verde-wao)" opacity=".85"/>
  <path class="t-brote" style="--retardo:1.15s" d="M78 250 q -24 -14 -42 -2 q 18 18 42 2 z"
        fill="var(--verde-wao)" opacity=".7"/>

  <!-- EL AVE. Esbelta y de cola larga, que es como era: unos 20 cm, y mas de
       la mitad de ese largo es cola. Se balancea sobre las patas, apoyadas
       en la rama. -->
  <g class="dib-ave t-balanceo">
    <!-- COLA: larga, escalonada y con las plumas marcadas -->
    <path d="M250 186 L368 238 L372 250 L356 248 L246 202 Z"
          fill="url(#${id}-pluma)"/>
    <path d="M254 192 L358 243 M258 199 L350 247" fill="none"
          stroke="var(--tinta)" stroke-width="1.2" opacity=".55"/>

    <!-- CUERPO: ovalo alargado e inclinado, no una bola -->
    <path d="M146 158
             C 146 136, 164 124, 186 126
             C 220 129, 250 148, 258 176
             C 262 192, 250 202, 232 200
             C 200 196, 170 186, 154 174
             C 147 168, 146 163, 146 158 Z"
          fill="url(#${id}-pluma)"/>

    <!-- ALA plegada sobre el flanco -->
    <path d="M178 148 C 208 150, 236 164, 248 184
             C 234 192, 204 186, 182 172 Z"
          fill="var(--tinta-suave)" opacity=".95"/>
    <path d="M182 152 C 208 155, 232 167, 243 183" fill="none"
          stroke="var(--espuma)" stroke-width="1.1" opacity=".3"/>

    <!-- MECHON AMARILLO DEL MUSLO: "braccatus", el que lleva calzones.
         Es el rasgo que da nombre a la especie, asi que va bien visible. -->
    <g class="dib-tufo t-late">
      <path d="M192 184 q 20 6 20 26 q -4 12 -16 4 q -12 -14 -4 -30 z"
            fill="var(--acento-calido)"/>
      <path d="M200 188 q 12 10 10 24" fill="none"
            stroke="var(--tinta)" stroke-width="1" opacity=".4"/>
    </g>

    <!-- CABEZA: pequena y redonda, bien separada del cuerpo -->
    <circle cx="156" cy="142" r="25" fill="var(--tinta-suave)"/>
    <path d="M150 162 q 14 8 28 2" fill="none" stroke="var(--tinta)"
          stroke-width="1.2" opacity=".4"/>

    <!-- PICO: largo y curvado hacia abajo -->
    <path d="M133 136 C 112 128, 92 120, 70 112
             C 92 124, 112 134, 134 144 Z" fill="var(--tinta)"/>
    <path d="M133 137 C 112 129, 92 121, 70 112" fill="none"
          stroke="var(--tinta)" stroke-width="2.6" stroke-linecap="round"/>

    <!-- OJO -->
    <circle cx="160" cy="136" r="5.6" fill="var(--espuma)" opacity=".92"/>
    <circle cx="161" cy="136" r="2.9" fill="var(--tinta)"/>

    <!-- PATAS: bajan hasta la rama y la agarran -->
    <path d="M196 200 L192 232 M212 198 L216 232" fill="none"
          stroke="var(--tinta)" stroke-width="3" stroke-linecap="round"/>
    <path d="M186 234 q 6 6 12 0 M210 234 q 6 6 12 0" fill="none"
          stroke="var(--tinta)" stroke-width="2.4" stroke-linecap="round"/>
  </g>

  ${canto ? `
  <!-- EL CANTO. Tres arcos que se dibujan solos saliendo del pico... -->
  <g class="dib-canto" fill="none" stroke="var(--acento-calido)" stroke-linecap="round">
    <path class="t-trazo" style="--retardo:1.4s" d="M74 110 q -14 -12 -10 -28"
          stroke-width="2.6" opacity=".9"/>
    <path class="t-trazo" style="--retardo:1.6s" d="M62 104 q -22 -18 -16 -44"
          stroke-width="2.2" opacity=".65"/>
    <path class="t-trazo" style="--retardo:1.8s" d="M50 100 q -30 -24 -22 -58"
          stroke-width="1.8" opacity=".4"/>
  </g>

  <!-- ...y la respuesta que no llega: una linea plana que se queda sola. -->
  <g class="dib-silencio">
    <path class="t-trazo" style="--retardo:2.4s" d="M268 92 L404 92"
          fill="none" stroke="var(--tinta-tenue)" stroke-width="1.4"
          stroke-dasharray="3 7" opacity=".55"/>
  </g>` : ''}
</svg>`;
}

/** Un penacho de lehua: estambres radiales, que es como es la flor de verdad. */
function penacho() {
  let p = '';
  for (let i = 0; i < 13; i++) {
    const a = (-Math.PI * 0.92) + (i / 12) * Math.PI * 1.84;
    const L = 15 + (i % 3) * 3.5;
    const x = Math.cos(a) * L;
    const y = Math.sin(a) * L;
    p += `<path d="M0 0 L${x.toFixed(1)} ${y.toFixed(1)}" stroke="var(--isla-hawaii)" stroke-width="1.7" stroke-linecap="round"/>`
       + `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.9" fill="var(--acento-calido)"/>`;
  }
  return `<g class="lehua">${p}<circle cx="0" cy="0" r="3.4" fill="var(--verde-wao)"/></g>`;
}

/* ===========================================================================
   EMBLEMAS DE SECCION
   Uno por nodo. Trazo suelto, nada de iconos de interfaz: son dibujos.
   =========================================================================== */

const TRAZO = 'fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';

const EMBLEMAS = {
  // el mar: tres olas que se dibujan una tras otra
  kai: `<path class="t-trazo" ${TRAZO} d="M8 44 q 14 -14 28 0 t 28 0 t 28 0"/>
        <path class="t-trazo" style="--retardo:.2s" ${TRAZO} d="M8 62 q 14 -14 28 0 t 28 0 t 28 0" opacity=".6"/>
        <path class="t-trazo" style="--retardo:.4s" ${TRAZO} d="M8 26 q 14 -14 28 0 t 28 0 t 28 0" opacity=".35"/>`,

  // el pueblo: una cadena de figuras tomadas de la mano
  lahui: `<circle class="t-brote" cx="26" cy="26" r="9" fill="currentColor"/>
          <circle class="t-brote" style="--retardo:.15s" cx="60" cy="26" r="9" fill="currentColor"/>
          <path class="t-trazo" style="--retardo:.3s" ${TRAZO} d="M18 46 q 8 18 26 18 q 18 0 26 -18"/>
          <path class="t-trazo" style="--retardo:.45s" ${TRAZO} d="M12 72 q 32 -10 64 0" opacity=".55"/>`,

  // la gente y la despensa: una hoja de kalo
  makaainana: `<path class="t-brote" d="M44 76 C 14 64, 10 30, 44 14 C 78 30, 74 64, 44 76 Z" fill="currentColor" opacity=".82"/>
               <path class="t-trazo" style="--retardo:.3s" ${TRAZO} d="M44 76 L44 30 M44 46 L26 32 M44 46 L62 32" stroke-width="3"/>`,

  // el reparto: una franja que se parte en rectangulos
  mahele: `<path class="t-trazo" ${TRAZO} d="M12 72 C 26 40, 42 20, 44 10"/>
           <path class="t-trazo" style="--retardo:.15s" ${TRAZO} d="M44 10 C 48 22, 62 44, 76 72" opacity=".75"/>
           <path class="t-trazo" style="--retardo:.4s" ${TRAZO} d="M20 50 L68 50 M30 66 L58 66" stroke-width="3" opacity=".5"/>`,

  // el relevo: una cana de azucar
  // el refugio que no existio: una pluma suelta
  'wao-akua': `<path class="t-trazo" ${TRAZO} d="M58 14 C 34 34, 24 58, 28 78"/>
              <path class="t-trazo" style="--retardo:.2s" ${TRAZO} d="M52 26 q -18 6 -22 22 M56 42 q -16 6 -20 20" stroke-width="3" opacity=".6"/>
              <circle class="t-brote" style="--retardo:.5s" cx="64" cy="22" r="6" fill="var(--acento-calido)"/>`,

  'wao-kanaka': `<path class="t-trazo" ${TRAZO} d="M44 80 L44 16"/>
                 <path class="t-trazo" style="--retardo:.2s" ${TRAZO} d="M44 62 q -20 -6 -26 -22 M44 44 q 20 -6 26 -22" stroke-width="4" opacity=".7"/>
                 <path class="t-trazo" style="--retardo:.4s" ${TRAZO} d="M30 80 L58 80" stroke-width="3" opacity=".45"/>`,

  // quien decide: una mano abierta sobre la tierra
  konohiki: `<path class="t-trazo" ${TRAZO} d="M30 78 L30 40 M44 78 L44 30 M58 78 L58 38"/>
             <path class="t-trazo" style="--retardo:.3s" ${TRAZO} d="M18 78 q 26 10 52 0" opacity=".6"/>`,

  // la costa construida: volumenes sobre una linea de playa
  kahakai: `<path class="t-trazo" ${TRAZO} d="M8 70 q 20 -8 36 0 t 36 0" opacity=".7"/>
            <path class="t-brote" d="M22 70 L22 44 L36 44 L36 70 Z" fill="currentColor" opacity=".85"/>
            <path class="t-brote" style="--retardo:.2s" d="M44 70 L44 28 L58 28 L58 70 Z" fill="currentColor"/>
            <path class="t-brote" style="--retardo:.35s" d="M62 70 L62 52 L74 52 L74 70 Z" fill="currentColor" opacity=".7"/>`,

  // el agua: una gota y el cauce desviado
  wai: `<path class="t-brote" d="M44 12 C 60 36, 70 48, 70 58 A 26 26 0 0 1 18 58 C 18 48, 28 36, 44 12 Z" fill="currentColor" opacity=".85"/>
        <path class="t-trazo" style="--retardo:.35s" ${TRAZO} d="M22 78 q 22 -8 44 0" stroke-width="3" opacity=".6"/>`,

  // los refugios: el recinto del puʻuhonua
  puuhonua: `<path class="t-trazo" ${TRAZO} d="M14 74 L14 36 q 30 -22 60 0 L74 74"/>
             <path class="t-trazo" style="--retardo:.3s" ${TRAZO} d="M34 74 L34 52 q 10 -8 20 0 L54 74" stroke-width="3.6" opacity=".7"/>`,

  // nosotros: el kuleana, una mano que sostiene
  kuleana: `<path class="t-trazo" ${TRAZO} d="M16 48 q 28 -26 56 0"/>
            <path class="t-trazo" style="--retardo:.2s" ${TRAZO} d="M26 64 q 18 -16 36 0" opacity=".7"/>
            <circle class="t-brote" style="--retardo:.45s" cx="44" cy="76" r="7" fill="currentColor"/>`
};

/**
 * Emblema de una seccion.
 * @param {string} id  id de la seccion; las tres alternativas comparten el de puʻuhonua
 * @returns {string} SVG, o cadena vacia si no hay emblema para ese id
 */
export function emblema(id) {
  const clave = (id === 'haena' || id === 'kahoolawe' || id === 'molokai') ? 'puuhonua' : id;
  const d = EMBLEMAS[clave];
  if (!d) return '';
  return `<svg class="dib dib-emblema" viewBox="0 0 88 88" aria-hidden="true">${d}</svg>`;
}

/* ===========================================================================
   LA COSTA QUE SE CONSTRUYE  ·  seccion 7, kahakai
   ---------------------------------------------------------------------------
   Isometria dibujada a mano: cada edificio son tres caras (techo, lado claro,
   lado oscuro) levantadas desde su base. Se alzan EN ORDEN DE ANO, de modo que
   la animacion no es un efecto: es la cronologia del frente de resort.
   Primero esta la costa con su vegetacion; despues deja de estarlo.
   =========================================================================== */

/** Un bloque isometrico. (x,y) es el centro de su base en el suelo. */
function bloque(x, y, w, d, h, op = {}) {
  const hw = w / 2, hd = d / 2;
  // base: rombo
  const bN = [x, y - hd], bE = [x + hw, y], bS = [x, y + hd], bO = [x - hw, y];
  // techo: el mismo rombo subido h
  const tN = [x, y - hd - h], tE = [x + hw, y - h], tS = [x, y + hd - h], tO = [x - hw, y - h];
  const P = (a) => a.map((p) => p.join(',')).join(' ');

  const ventanas = [];
  if (op.ventanas !== false) {
    const filas = Math.max(1, Math.floor(h / 13));
    for (let i = 1; i <= filas; i++) {
      const yy = y - (h * i) / (filas + 1);
      ventanas.push(`<path d="M${x} ${yy + hd} L${x + hw} ${yy}" stroke="var(--acento)" stroke-width="1.1" opacity=".42"/>`);
      ventanas.push(`<path d="M${x} ${yy + hd} L${x - hw} ${yy}" stroke="var(--acento)" stroke-width="1.1" opacity=".28"/>`);
    }
  }

  // Hormigon claro, no marron: sobre el fondo de lava un edificio oscuro
  // simplemente no se ve. Las tres caras se separan por luz, que es lo que
  // hace que el volumen se lea como volumen.
  return `<g class="edificio t-alza" style="--retardo:${op.retardo || 0}s">
    <polygon points="${P([bS, bE, tE, tS])}" fill="var(--tinta-suave)" opacity=".78"/>
    <polygon points="${P([bS, bO, tO, tS])}" fill="var(--tinta-tenue)" opacity=".62"/>
    <polygon points="${P([tN, tE, tS, tO])}" fill="var(--tinta)" opacity=".92"/>
    <polygon points="${P([bS, bE, tE, tN, tO, bO])}" fill="none"
             stroke="var(--lava-0)" stroke-width="1.1" opacity=".45"/>
    ${ventanas.join('')}
    ${op.anio ? `<text x="${x}" y="${y - hd - h - 9}" class="edificio__anio" text-anchor="middle">${op.anio}</text>` : ''}
  </g>`;
}

/** Una palmera suelta, para que se vea QUE habia antes. */
function palma(x, y, s = 1, retardo = 0) {
  return `<g class="t-brote" style="--retardo:${retardo}s" transform="translate(${x},${y}) scale(${s})">
    <path d="M0 0 C -3 -16, -2 -30, 0 -42" fill="none" stroke="var(--tierra-roja)" stroke-width="3.4" stroke-linecap="round"/>
    <g stroke="var(--verde-wao)" stroke-width="3" stroke-linecap="round" fill="none">
      <path d="M0 -42 q -16 -6 -24 4"/><path d="M0 -42 q 16 -6 24 4"/>
      <path d="M0 -42 q -12 -14 -22 -16"/><path d="M0 -42 q 12 -14 22 -16"/>
      <path d="M0 -42 q 0 -14 2 -20"/>
    </g>
  </g>`;
}

function costaResortsV1(op = {}) {
  const hitos = op.hitos && op.hitos.length ? op.hitos : [
    { anio: '1962', x: 120, h: 30 },
    { anio: '1971', x: 196, h: 46 },
    { anio: '1988', x: 272, h: 76 },
    { anio: '1991', x: 348, h: 96 },
    { anio: '2005', x: 424, h: 62 },
    { anio: '2019', x: 500, h: 50 }
  ];

  const suelo = 300;
  const edificios = hitos.map((m, i) =>
    bloque(m.x, suelo - i * 3, 54, 30, m.h, { anio: m.anio, retardo: 1 + i * 0.45 })
  ).join('');

  return `
<svg class="dib dib-costa" viewBox="0 0 600 380" role="img"
     aria-label="A shoreline where hotel blocks rise one after another, by year">
  <!-- el mar, delante -->
  <path d="M0 330 Q 150 316, 300 330 T 600 330 L600 380 L0 380 Z"
        fill="var(--oceano-profundo)" opacity=".9"/>
  <path class="t-trazo" d="M0 330 Q 150 316, 300 330 T 600 330"
        fill="none" stroke="var(--oceano)" stroke-width="2.4"/>
  <path class="t-trazo" style="--retardo:.3s" d="M40 348 q 26 -8 52 0 M180 356 q 26 -8 52 0 M380 350 q 26 -8 52 0"
        fill="none" stroke="var(--espuma)" stroke-width="1.6" opacity=".4"/>

  <!-- la linea de costa -->
  <path class="t-trazo" style="--retardo:.15s" d="M0 318 Q 150 304, 300 318 T 600 318"
        fill="none" stroke="var(--tierra-roja)" stroke-width="3" opacity=".8"/>

  <!-- LO QUE HABIA: vegetacion, que queda detras y al borde -->
  ${palma(40, 312, .9, .5)}
  ${palma(566, 312, .8, .65)}
  ${palma(96, 300, .6, .8)}

  <!-- LO QUE SE CONSTRUYO, en orden de ano -->
  ${edificios}

  <!-- la regla del tiempo -->
  <path class="t-trazo" style="--retardo:.9s" d="M96 352 L524 352"
        fill="none" stroke="var(--tinta-tenue)" stroke-width="1.2" opacity=".5"/>
</svg>`;
}

/* ===========================================================================
   LA ISLA Y SUS AHUPUAʻA  ·  seccion 4, mahele
   Cunas que bajan de la cumbre al mar. Al final, el catastro las parte.
   =========================================================================== */
function ahupuaaV1() {
  let cunas = '';
  const cx = 300, cy = 290, R = 250;
  for (let i = 0; i < 9; i++) {
    const a0 = Math.PI + (i / 9) * Math.PI;
    const a1 = Math.PI + ((i + 1) / 9) * Math.PI;
    const p = (a, r) => `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r * 0.78).toFixed(1)}`;
    const claro = i % 2 === 0;
    cunas += `<path class="t-brote" style="--retardo:${(0.3 + i * 0.09).toFixed(2)}s"
      d="M${cx} ${cy} L${p(a0, R)} A ${R} ${R * 0.78} 0 0 1 ${p(a1, R)} Z"
      fill="var(--${claro ? 'verde-wao' : 'tierra-roja'})" opacity="${claro ? 0.75 : 0.6}"/>`;
  }
  return `
<svg class="dib dib-ahupuaa" viewBox="0 0 600 330" role="img"
     aria-label="An island divided into ahupuaʻa, wedges running from the summit to the sea">
  <path d="M0 292 Q 150 282, 300 292 T 600 292 L600 330 L0 330 Z" fill="var(--oceano-profundo)"/>
  ${cunas}
  <circle class="t-brote" style="--retardo:1.2s" cx="${cx}" cy="${cy}" r="13" fill="var(--lava-5)"/>
  <path class="t-trazo" style="--retardo:1.4s" d="M${cx} ${cy} L${cx} ${cy - 44}"
        fill="none" stroke="var(--acento-calido)" stroke-width="2.4" stroke-linecap="round"/>
</svg>`;
}

/* ===========================================================================
   ARRANQUE
   =========================================================================== */

let observador = null;

/**
 * Prepara los dibujos que haya dentro de `raiz` y los anima cuando entran en
 * pantalla.
 *
 * Hace dos cosas que no se pueden hacer solo con CSS:
 *  1. Mide cada trazo con getTotalLength() y escribe su largo real en --largo.
 *     Sin eso, stroke-dasharray lleva un numero inventado y la linea o se
 *     dibuja a tirones o aparece de golpe.
 *  2. Espera a que el dibujo se vea para arrancar. Si no, el lector se pierde
 *     la animacion de la seccion 9 mientras esta leyendo la 2.
 */
export function activar(raiz) {
  if (!raiz) return;

  for (const svg of raiz.querySelectorAll('.dib')) {
    for (const p of svg.querySelectorAll('.t-trazo')) {
      try {
        const L = Math.ceil(p.getTotalLength()) + 2;
        if (L > 0) p.style.setProperty('--largo', L);
      } catch { /* un nodo sin geometria: se queda con el valor por defecto */ }
    }
  }

  if (!('IntersectionObserver' in window)) {
    for (const svg of raiz.querySelectorAll('.dib')) svg.classList.add('dib--visible');
    return;
  }

  if (!observador) {
    observador = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        e.target.classList.add(e.target.classList.contains('foto') ? 'foto--visible' : 'dib--visible');
        observador.unobserve(e.target);   // se dibuja una vez, no en cada pasada
      }
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  }

  for (const svg of raiz.querySelectorAll('.dib:not(.dib--visible)')) observador.observe(svg);
  // Las fotos se revelan igual que los dibujos, con su propia clase.
  for (const f of raiz.querySelectorAll('.foto:not(.foto--visible)')) observador.observe(f);
}

export default { oo, emblema, costaResorts, ahupuaa, activar };

// Laminas pintadas v2: reexportadas para no tocar a nadie mas.
export { ahupuaa, costaResorts };
