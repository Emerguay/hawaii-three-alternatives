// =============================================================================
// quienDecide v2 -- 06 konohiki: quien decide sobre que
// -----------------------------------------------------------------------------
// Lamina pintada al nivel de aguaDesviada(): paisaje de isla al fondo, tres
// sellos de poder arriba (escritura y cerca; capitolio; estrella esquematica),
// cuatro vinetas de recurso abajo (tierra arada, acequia, plano de
// zonificacion, alambrada) y los hilos de decision cayendo de unos a otras.
// Cada hilo conserva el grosor del original: codificacion cualitativa propia,
// no una medicion, y la nota al pie lo repite. Sin cifras, anos ni nombres
// propios nuevos; la frase del IMF se queda como la frase a mano.
// =============================================================================

const T = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';

export function quienDecide() {
  const actores = [
    { x: 210, c: 'var(--acento)' },          // terratenientes
    { x: 480, c: 'var(--isla-oahu)' },       // el Estado
    { x: 750, c: 'var(--isla-kahoolawe)' }   // el gobierno federal
  ];
  const recursos = [
    { x: 148, t: 'land' }, { x: 362, t: 'water' },
    { x: 576, t: 'zoning' }, { x: 790, t: 'military ground' }
  ];
  // [actor, recurso, grosor]: la misma codificacion cualitativa del original
  const lazos = [[0, 0, 9], [0, 2, 7], [1, 1, 5], [1, 2, 6], [2, 3, 10], [2, 0, 4]];

  const hilos = lazos.map(([a, r, w], k) => {
    const d = `M${actores[a].x} 218 C ${actores[a].x} 276, ${recursos[r].x} 300, ${recursos[r].x} 356`;
    return `
  <path class="t-trazo" style="--retardo:${(0.6 + k * 0.18).toFixed(2)}s" ${T}
        d="${d}" stroke="${actores[a].c}" stroke-width="${w}" opacity=".42"/>
  <path class="t-fluye" style="--retardo:${(1.05 + k * 0.18).toFixed(2)}s; --paso:${(2.5 - w * 0.13).toFixed(2)}s" ${T}
        d="${d}" stroke="${actores[a].c}" stroke-width="${Math.max(1.6, w * 0.38).toFixed(1)}"/>`;
  }).join('');

  return `
<svg class="dib dib-decide" viewBox="0 0 960 540" role="img"
     aria-label="Three painted seals for landowners, the State and the federal government, with threads of decision running down to land, water, zoning and military ground; thread thickness is a qualitative coding, not a measurement">

  <!-- ============ EL PAISAJE ============ -->
  <rect x="0" y="0" width="960" height="300" fill="var(--cielo)" opacity=".5"/>
  <path d="M0 232 Q 110 150 220 196 Q 320 232 430 198 Q 560 162 680 210 Q 800 248 960 206 L960 310 L0 310 Z"
        fill="var(--oceano-profundo)" opacity=".2"/>
  <path d="M0 282 Q 160 226 330 258 Q 500 288 660 258 Q 820 232 960 268 L960 320 L0 320 Z"
        fill="var(--verde-wao)" opacity=".38"/>
  <rect x="0" y="300" width="960" height="200" fill="var(--lava-2)" opacity=".75"/>
  <rect x="0" y="500" width="960" height="40" fill="var(--oceano)" opacity=".85"/>
  <path d="M0 500 h960" stroke="var(--espuma)" stroke-width="3" opacity=".7"/>
  <path d="M120 518 q10 -7 20 0 M560 524 q10 -7 20 0 M840 514 q10 -7 20 0" ${T}
        stroke="var(--espuma)" stroke-width="2" opacity=".6"/>
  <g class="dib-bruma">
    <ellipse cx="884" cy="66" rx="58" ry="15" fill="var(--espuma)" opacity=".85"/>
    <ellipse cx="920" cy="78" rx="38" ry="11" fill="var(--espuma)" opacity=".7"/>
  </g>

  <!-- ============ LOS HILOS: QUIEN DECIDE SOBRE QUE ============ -->
  ${hilos}

  <!-- ============ LOS TRES SELLOS ============ -->
  <!-- terratenientes: la escritura con su lacre y la cerca -->
  <g class="t-brote" style="--retardo:.25s" transform="translate(210 78)">
    <path d="M-56 2 h112 v62 q0 34 -56 50 q-56 -16 -56 -50 Z"
          fill="var(--acento)" fill-opacity=".14" stroke="var(--acento)" stroke-width="2.4"/>
    <rect x="-36" y="16" width="40" height="50" rx="3" fill="var(--espuma)" stroke="var(--tinta-suave)" stroke-width="1.6"/>
    <path d="M-28 28 h24 M-28 38 h24 M-28 48 h16" ${T} stroke="var(--tinta-tenue)" stroke-width="1.6"/>
    <circle cx="-8" cy="57" r="4" fill="var(--acento-calido)"/>
    <path d="M14 36 v32 M30 32 v36 M46 36 v32" ${T} stroke="var(--tinta)" stroke-width="2.6"/>
    <path d="M8 46 L52 41 M8 60 L52 55" ${T} stroke="var(--tinta)" stroke-width="2"/>
    <rect x="-66" y="108" width="132" height="26" rx="5" fill="var(--espuma)" stroke="var(--tinta-suave)" stroke-width="1.4"/>
    <text x="0" y="126" class="dib-rotulo" text-anchor="middle" style="font-weight:600">landowners</text>
  </g>
  <!-- el Estado: un capitolio de columnas y cupula -->
  <g class="t-brote" style="--retardo:.45s" transform="translate(480 78)">
    <path d="M-56 2 h112 v62 q0 34 -56 50 q-56 -16 -56 -50 Z"
          fill="var(--isla-oahu)" fill-opacity=".14" stroke="var(--isla-oahu)" stroke-width="2.4"/>
    <rect x="-38" y="58" width="76" height="10" fill="var(--espuma)" stroke="var(--tinta-suave)" stroke-width="1.4"/>
    <path d="M-28 58 v-24 M-14 58 v-24 M0 58 v-24 M14 58 v-24 M28 58 v-24" fill="none" stroke="var(--espuma)" stroke-width="5"/>
    <rect x="-34" y="28" width="68" height="6" fill="var(--espuma)" stroke="var(--tinta-suave)" stroke-width="1.2"/>
    <path d="M-18 28 a18 18 0 0 1 36 0 Z" fill="var(--espuma)" stroke="var(--tinta-suave)" stroke-width="1.4"/>
    <path d="M0 10 v-6" ${T} stroke="var(--tinta-suave)" stroke-width="2"/>
    <rect x="-56" y="108" width="112" height="26" rx="5" fill="var(--espuma)" stroke="var(--tinta-suave)" stroke-width="1.4"/>
    <text x="0" y="126" class="dib-rotulo" text-anchor="middle" style="font-weight:600">the State</text>
  </g>
  <!-- el gobierno federal: sello redondo con estrella esquematica -->
  <g class="t-brote" style="--retardo:.65s" transform="translate(750 78)">
    <circle cx="0" cy="56" r="58" fill="var(--isla-kahoolawe)" fill-opacity=".14" stroke="var(--isla-kahoolawe)" stroke-width="2.4"/>
    <circle cx="0" cy="56" r="45" fill="none" stroke="var(--tinta-suave)" stroke-width="1.4" stroke-dasharray="6 5" opacity=".75"/>
    <path d="M0 30 L6.1 47.6 L24.7 48 L9.9 59.2 L15.3 77 L0 66.4 L-15.3 77 L-9.9 59.2 L-24.7 48 L-6.1 47.6 Z"
          fill="var(--isla-kahoolawe)" fill-opacity=".55" stroke="var(--tinta)" stroke-width="1.6" stroke-linejoin="round"/>
    <rect x="-96" y="108" width="192" height="26" rx="5" fill="var(--espuma)" stroke="var(--tinta-suave)" stroke-width="1.4"/>
    <text x="0" y="126" class="dib-rotulo" text-anchor="middle" style="font-weight:600">the federal government</text>
  </g>

  <!-- ============ LAS CUATRO VINETAS DE RECURSO ============ -->
  <!-- tierra arada: surcos en perspectiva -->
  <g class="t-brote" style="--retardo:1.7s">
    <rect x="62" y="356" width="172" height="84" rx="6" fill="var(--espuma)" fill-opacity=".55" stroke="var(--tinta-suave)" stroke-width="1.6"/>
    <path d="M68 398 h160 v36 h-160 Z" fill="var(--tierra-roja)" opacity=".28"/>
    <path d="M68 398 q 44 -16 92 -9 q 42 6 68 1 v 8 h -160 Z" fill="var(--verde-wao)" opacity=".4"/>
    <path d="M76 428 q 72 -9 144 0 M84 417 q 64 -8 128 0 M92 407 q 56 -7 112 0 M100 399 q 48 -6 96 0" ${T}
          stroke="var(--tierra-roja)" stroke-width="2.4" opacity=".85"/>
    <text x="148" y="458" class="dib-rotulo" text-anchor="middle" style="font-weight:600">land</text>
  </g>
  <!-- la acequia: canal, compuerta y agua -->
  <g class="t-brote" style="--retardo:1.9s">
    <rect x="276" y="356" width="172" height="84" rx="6" fill="var(--espuma)" fill-opacity=".55" stroke="var(--tinta-suave)" stroke-width="1.6"/>
    <rect x="282" y="396" width="160" height="24" fill="var(--laguna)" opacity=".85"/>
    <path d="M282 396 h160 M282 420 h160" ${T} stroke="var(--tinta-suave)" stroke-width="1.6"/>
    <path d="M290 408 h144" ${T} stroke="var(--espuma)" stroke-width="2.4" stroke-dasharray="10 8" opacity=".9"/>
    <rect x="300" y="382" width="10" height="16" rx="1" fill="var(--tinta-suave)"/>
    <path d="M305 382 v-8" ${T} stroke="var(--tinta-suave)" stroke-width="2.4"/>
    <path d="M346 390 l3 -9 M352 390 l1 -8 M402 388 l3 -9 M408 388 l1 -8" ${T} stroke="var(--verde-wao)" stroke-width="2"/>
    <text x="362" y="458" class="dib-rotulo" text-anchor="middle" style="font-weight:600">water</text>
  </g>
  <!-- el plano de zonificacion: parcelas con linde discontinua -->
  <g class="t-brote" style="--retardo:2.1s">
    <rect x="490" y="356" width="172" height="84" rx="6" fill="var(--espuma)" fill-opacity=".55" stroke="var(--tinta-suave)" stroke-width="1.6"/>
    <path d="M496 362 h58 v36 h-58 Z" fill="var(--isla-kauai)" opacity=".45"/>
    <path d="M554 362 h102 v26 h-102 Z" fill="var(--isla-maui)" opacity=".4"/>
    <path d="M496 398 h58 v36 h-58 Z" fill="var(--verde-wao)" opacity=".35"/>
    <path d="M554 388 h102 v46 h-102 Z" fill="var(--tierra-roja)" opacity=".28"/>
    <path d="M554 362 v72 M496 398 h58 M554 388 h102" ${T} stroke="var(--tinta-suave)" stroke-width="1.4" stroke-dasharray="5 4"/>
    <text x="576" y="458" class="dib-rotulo" text-anchor="middle" style="font-weight:600">zoning</text>
  </g>
  <!-- la alambrada militar sobre tierra roja -->
  <g class="t-brote" style="--retardo:2.3s">
    <rect x="704" y="356" width="172" height="84" rx="6" fill="var(--espuma)" fill-opacity=".55" stroke="var(--tinta-suave)" stroke-width="1.6"/>
    <path d="M710 430 q 56 -20 120 -12 q 24 3 40 9 v 7 h -160 Z" fill="var(--tierra-roja)" opacity=".26"/>
    <path d="M726 428 v-40 M790 428 v-46 M854 428 v-40" ${T} stroke="var(--tinta-suave)" stroke-width="3.4"/>
    <path d="M726 396 q 32 -7 64 -8 q 32 1 64 7 M726 412 q 32 -5 64 -6 q 32 1 64 5" ${T} stroke="var(--tinta)" stroke-width="1.6"/>
    <path d="M748 386 l7 7 m0 -7 l-7 7 M776 384 l7 7 m0 -7 l-7 7 M808 384 l7 7 m0 -7 l-7 7 M836 386 l7 7 m0 -7 l-7 7" ${T}
          stroke="var(--tinta)" stroke-width="1.4"/>
    <text x="790" y="458" class="dib-rotulo" text-anchor="middle" style="font-weight:600">military ground</text>
  </g>

  <!-- ============ ROTULOS CON GUIA, LEYENDA Y NOTA ============ -->
  <text x="40" y="46" class="dib-mano">There is no IMF here. Someone else sets the terms.</text>
  <g>
    <path d="M144 118 L170 132" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="40" y="114" class="dib-rotulo">deed and fence</text>
  </g>
  <g>
    <path d="M544 92 L502 90" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="548" y="96" class="dib-rotulo">the capitol</text>
  </g>
  <g>
    <path d="M802 256 L770 276" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="944" y="252" class="dib-rotulo" text-anchor="end">the heaviest thread</text>
  </g>
  <g class="t-brote" style="--retardo:2.5s">
    <text x="880" y="286" class="dib-rotulo" text-anchor="middle" style="font-weight:600">how to read</text>
    <path d="M820 304 h36" ${T} stroke="var(--tinta-suave)" stroke-width="3"/>
    <text x="864" y="309" class="dib-rotulo">a small say</text>
    <path d="M820 326 h36" ${T} stroke="var(--tinta-suave)" stroke-width="9"/>
    <text x="864" y="331" class="dib-rotulo">a large say</text>
  </g>
  <text x="932" y="492" class="dib-rotulo" text-anchor="end" style="opacity:.7">
    Seals and scenes are schematic; thread thickness is our own qualitative coding from cited files, not a measurement.
  </text>
</svg>`;
}
