// =============================================================================
// ahupuaa(), seccion 04 mahele · la cuna mauka-makai
// -----------------------------------------------------------------------------
// Paisaje en corte, al nivel del ejemplar aguaDesviada(): cumbre con bosque
// (wao akua), ladera con lo'i de kalo, gente y casas (wao kanaka), orilla con
// canoa y pesca (kahakai) y mar con arrecife (kai); el arroyo baja vivo de la
// cumbre al mar. El mecanismo llega al final: la reja catastral del Mahele se
// dibuja ENCIMA con t-trazo discontinuo y parte la cuna en rectangulos.
// Colores solo por tokens. Sin cifras ni nombres nuevos: el original no
// afirmaba ninguno.
// =============================================================================

const T = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';

/** Un arbol del bosque de cumbre: tronco, copa en tres masas y una lehua. */
function arbol(x, y, e = 1, retardo = 0) {
  return `
  <g class="t-brote" style="--retardo:${retardo.toFixed(2)}s" transform="translate(${x} ${y}) scale(${e})">
    <path d="M0 0 L0 -15" ${T} stroke="var(--tierra-roja)" stroke-width="2.6"/>
    <circle cx="-7" cy="-19" r="8" fill="var(--verde-wao)" opacity=".72"/>
    <circle cx="8" cy="-20" r="8" fill="var(--verde-wao)" opacity=".84"/>
    <circle cx="0" cy="-27" r="10" fill="var(--verde-wao)" opacity=".95"/>
    <circle cx="4" cy="-31" r="2" fill="var(--isla-hawaii)"/>
  </g>`;
}

/** Una mata de kalo: tres tallos y hojas en corazon. (x,y) es la base. */
function plantaKalo(x, y, e = 1, retardo = 0) {
  return `
  <g class="t-brote" style="--retardo:${retardo.toFixed(2)}s" transform="translate(${x} ${y}) scale(${e})">
    <path d="M0 0 C -2 -9 -5 -14 -10 -19 M0 0 C 0 -11 0 -16 1 -23 M0 0 C 2 -9 6 -13 10 -17"
          ${T} stroke="var(--verde-wao)" stroke-width="2"/>
    <path d="M-10 -19 c -6 -8 -1 -17 5 -15 c 8 2 9 12 1 17 c -3 2 -5 1 -6 -2 Z" fill="var(--verde-wao)" opacity=".92"/>
    <path d="M1 -23 c -5 -10 2 -19 9 -15 c 8 4 6 14 -3 18 c -3 1 -5 0 -6 -3 Z" fill="var(--isla-molokai)" opacity=".9"/>
    <path d="M10 -17 c 0 -10 9 -13 13 -7 c 4 6 -2 14 -10 12 c -2 -1 -3 -3 -3 -5 Z" fill="var(--verde-wao)" opacity=".8"/>
  </g>`;
}

/** Una casa de la ladera: muro bajo y techo alto de paja. (x,y) es el suelo.
    Coordenadas absolutas: t-alza anima transform y no debe pisar un translate. */
function hale(x, y, e = 1, retardo = 0) {
  const w = 15 * e, h = 13 * e, c = 23 * e, v = 6 * e;
  return `
  <g class="t-alza" style="--retardo:${retardo.toFixed(2)}s">
    <rect x="${(x - w).toFixed(1)}" y="${(y - h).toFixed(1)}" width="${(w * 2).toFixed(1)}" height="${h.toFixed(1)}"
          fill="var(--lava-3)" stroke="var(--tinta)" stroke-width="1.2"/>
    <path d="M${(x - w - v).toFixed(1)} ${(y - h).toFixed(1)} L${x} ${(y - h - c).toFixed(1)} L${(x + w + v).toFixed(1)} ${(y - h).toFixed(1)} Z"
          fill="var(--tierra-roja)" opacity=".95" stroke="var(--tinta)" stroke-width="1.4" stroke-linejoin="round"/>
    <rect x="${(x - 4 * e).toFixed(1)}" y="${(y - 10 * e).toFixed(1)}" width="${(8 * e).toFixed(1)}" height="${(10 * e).toFixed(1)}"
          fill="var(--lava-0)" opacity=".85"/>
  </g>`;
}

/** Un coral del arrecife: ramas cortas sobre el fondo, puntas calidas. */
function coral(x, y, e = 1, retardo = 0) {
  return `
  <g class="t-brote" style="--retardo:${retardo.toFixed(2)}s" transform="translate(${x} ${y}) scale(${e})">
    <path d="M0 0 L0 -13 M0 -6 L-8 -15 M0 -8 L8 -16 M-8 -15 L-10 -22 M8 -16 L12 -21"
          ${T} stroke="var(--tierra-roja)" stroke-width="2.4"/>
    <circle cx="0" cy="-13" r="1.8" fill="var(--acento-calido)"/>
    <circle cx="-10" cy="-22" r="1.8" fill="var(--acento-calido)"/>
    <circle cx="12" cy="-21" r="1.8" fill="var(--acento-calido)"/>
  </g>`;
}

/** Un pez pequeno nadando hacia la izquierda. */
function pez(x, y, e = 1, retardo = 0) {
  return `
  <g class="t-brote" style="--retardo:${retardo.toFixed(2)}s" transform="translate(${x} ${y}) scale(${e})">
    <path d="M-7 0 q 7 -5 14 0 q -7 5 -14 0 Z" fill="var(--espuma)" opacity=".9"/>
    <path d="M-7 0 L-12 -4 L-12 4 Z" fill="var(--espuma)" opacity=".72"/>
    <circle cx="4" cy="-0.8" r="0.9" fill="var(--tinta)"/>
  </g>`;
}

export function ahupuaa() {
  // la lluvia que la nube deja en la cumbre
  const lluvia = Array.from({ length: 6 }, (_, i) =>
    `<path class="t-trazo" style="--retardo:${(0.2 + i * 0.06).toFixed(2)}s"
       d="M${112 + i * 22} ${56 + (i % 2) * 9} l -6 15" ${T} stroke="var(--oceano)" stroke-width="2" opacity=".55"/>`).join('');

  // el bosque de la cumbre, arbol a arbol
  const bosque = [
    [96, 170, 0.8], [126, 146, 1], [158, 126, 1.1], [192, 124, 0.95],
    [226, 142, 1.05], [258, 164, 0.85], [286, 186, 0.7]
  ].map((a, i) => arbol(a[0], a[1], a[2], 0.5 + i * 0.1)).join('');

  // tres terrazas de lo'i escalonadas ladera abajo, con su kalo
  const banca = [[336, 206], [394, 246], [452, 286]];
  const terrazas = banca.map((b, i) => `
  <g class="t-brote" style="--retardo:${(1.5 + i * 0.2).toFixed(2)}s">
    <path d="M${b[0] - 52} ${b[1]} q 52 -14 104 0 q 6 11 0 18 q -52 12 -104 0 q -6 -9 0 -18 Z"
          fill="var(--oceano)" opacity="${(0.6 - i * 0.14).toFixed(2)}" stroke="var(--tinta-suave)" stroke-width="1.8"/>
  </g>
  ${plantaKalo(b[0] - 18, b[1] + 3, 0.9, 1.8 + i * 0.2)}
  ${plantaKalo(b[0] + 22, b[1] - 1, 1, 1.95 + i * 0.2)}`).join('');

  // la reja catastral: cae al final, encima de todo, en trazo discontinuo
  const rejaV = [236, 416, 596, 776].map((x, i) =>
    `<path class="t-trazo" style="--retardo:${(3.3 + i * 0.25).toFixed(2)}s" ${T}
       d="M${x} 64 L${x} ${500 + i * 10}" stroke="var(--alerta)" stroke-width="2" stroke-dasharray="9 7" opacity=".8"/>`).join('');
  const rejaH = [204, 366].map((y, i) =>
    `<path class="t-trazo" style="--retardo:${(4.35 + i * 0.25).toFixed(2)}s" ${T}
       d="M56 ${y} L${904 + i * 28} ${y}" stroke="var(--alerta)" stroke-width="2" stroke-dasharray="9 7" opacity=".8"/>`).join('');

  const olas = [700, 772, 850].map((x, i) =>
    `<path class="t-trazo" style="--retardo:${(0.9 + i * 0.12).toFixed(2)}s" ${T}
       d="M${x} 442 q 13 -6 26 0" stroke="var(--espuma)" stroke-width="1.6" opacity=".55"/>`).join('');

  return `
<svg class="dib dib-ahupuaa" viewBox="0 0 960 540" role="img"
     aria-label="A painted cross-section of one ahupuaʻa, from the forested summit to the reef: loʻi kalo and houses on the slope, a canoe at the shore, and the Māhele survey grid drawing itself across the whole wedge">

  <!-- ============ EL PAISAJE ============ -->
  <rect x="0" y="0" width="960" height="300" fill="var(--cielo)" opacity=".5"/>
  <!-- la tierra lejana, al otro lado del agua -->
  <path d="M300 236 Q 430 150 560 196 Q 680 236 800 224 Q 890 216 960 228 L960 436 L300 436 Z"
        fill="var(--oceano-profundo)" opacity=".15"/>
  <!-- la nube que riega la cumbre -->
  <g class="dib-bruma">
    <ellipse cx="150" cy="48" rx="70" ry="18" fill="var(--espuma)" opacity=".9"/>
    <ellipse cx="205" cy="58" rx="44" ry="13" fill="var(--espuma)" opacity=".75"/>
  </g>
  ${lluvia}
  <!-- el mar, con su fondo que se hunde -->
  <rect x="640" y="436" width="320" height="104" fill="var(--oceano)" opacity=".8"/>
  <rect x="868" y="436" width="92" height="104" fill="var(--oceano-profundo)" opacity=".5"/>
  <!-- la cuna entera, de la cumbre al fondo del mar -->
  <path d="M0 540 L0 208 Q 66 136 148 94 Q 184 76 214 96 C 292 156 392 244 492 318 C 556 366 610 402 660 436 C 756 486 858 504 960 512 L960 540 Z"
        fill="var(--lava-2)" opacity=".85"/>
  <path class="t-trazo" ${T}
        d="M0 208 Q 66 136 148 94 Q 184 76 214 96 C 292 156 392 244 492 318 C 556 366 610 402 660 436 C 756 486 858 504 960 512"
        stroke="var(--tinta)" stroke-width="2.4" opacity=".85"/>
  <!-- la playa y la espuma de la orilla -->
  <path d="M612 414 Q 640 424 666 440 L 650 446 Q 620 432 600 424 Z" fill="var(--espuma)" opacity=".85"/>
  <path class="t-trazo" style="--retardo:.8s" ${T} d="M652 436 q 10 -5 20 0" stroke="var(--espuma)" stroke-width="2" opacity=".7"/>
  <!-- WAO AKUA: la faja de bosque de la cumbre -->
  <path d="M64 180 Q 110 118 148 100 Q 184 82 212 100 Q 248 128 288 170 Q 230 190 160 196 Q 104 196 64 180 Z"
        fill="var(--verde-wao)" opacity=".4"/>
  ${bosque}

  <!-- ============ EL MECANISMO ============ -->
  <!-- el arroyo que baja vivo de la cumbre al mar, por los lo'i -->
  <path class="t-trazo" ${T} style="--retardo:.9s"
        d="M206 112 C 244 162 288 200 334 222 C 372 240 412 262 452 288 C 520 332 588 392 652 432"
        stroke="var(--oceano)" stroke-width="7" opacity=".85"/>
  <path class="t-fluye" ${T} style="--retardo:1.2s; --paso:1.6s"
        d="M206 112 C 244 162 288 200 334 222 C 372 240 412 262 452 288 C 520 332 588 392 652 432"
        stroke="var(--espuma)" stroke-width="2.4"/>
  <!-- WAO KANAKA: terrazas, una persona con su palo de cavar, dos casas -->
  ${terrazas}
  <g class="t-brote" style="--retardo:2.2s">
    <circle cx="346" cy="216" r="4.5" fill="var(--tinta)"/>
    <path d="M347 221 C 349 228 349 235 348 243 M348 227 L359 235 M348 229 L338 237 M348 243 L342 253 M348 243 L354 253"
          ${T} stroke="var(--tinta)" stroke-width="2.4"/>
    <path d="M363 221 L351 255" ${T} stroke="var(--tierra-roja)" stroke-width="2.2"/>
  </g>
  ${hale(515, 338, 1, 2.3)}
  ${hale(560, 372, 0.85, 2.45)}
  <!-- KAHAKAI y KAI: la laguna, la canoa con su pescador, el arrecife -->
  <path d="M664 438 L812 438 C 772 462 714 452 664 438 Z" fill="var(--laguna)" opacity=".5"/>
  <path d="M660 436 L960 436" ${T} stroke="var(--espuma)" stroke-width="3" opacity=".7"/>
  ${olas}
  <g class="t-brote" style="--retardo:2.5s" transform="translate(736 430)">
    <path d="M-32 0 C -18 7 18 7 32 0 L 24 -3 C 10 3 -10 3 -24 -3 Z" fill="var(--tinta)" opacity=".92"/>
    <path d="M-12 2 L-20 13 M14 2 L6 13 M-28 14 L14 14" ${T} stroke="var(--tinta)" stroke-width="2.4" opacity=".85"/>
    <circle cx="2" cy="-14" r="4" fill="var(--tinta)"/>
    <path d="M2 -10 C 0 -6 0 -4 2 -2 M4 -8 L16 6" ${T} stroke="var(--tinta)" stroke-width="2.2"/>
    <path d="M-28 -2 C -34 10 -33 22 -31 36" ${T} stroke="var(--tinta-tenue)" stroke-width="1.3"/>
  </g>
  ${pez(706, 470, 0.8, 2.7)}
  ${coral(798, 494, 1, 1.1)}
  ${coral(846, 502, 1.2, 1.25)}
  ${coral(898, 508, 0.9, 1.4)}
  ${pez(812, 470, 1, 2.9)}
  ${pez(868, 484, 0.8, 3.05)}
  <!-- la flecha mauka-makai, en el aire sobre la ladera -->
  <path class="t-trazo" style="--retardo:2.8s" ${T} d="M398 150 L690 352" stroke="var(--tinta-tenue)" stroke-width="1.6"/>
  <path class="t-trazo" style="--retardo:3.05s" ${T} d="M410 145 L397 149 L405 161 M676 341 L689 351 L673 349"
        stroke="var(--tinta-tenue)" stroke-width="1.6"/>
  <!-- LA REJA DEL MAHELE: cae encima del corte y lo parte en rectangulos -->
  ${rejaV}
  ${rejaH}
  <rect class="t-brote" style="--retardo:4.9s" x="416" y="204" width="180" height="162" fill="var(--alerta)" opacity=".1"/>

  <!-- ============ ROTULOS CON GUIA ============ -->
  <text x="40" y="46" class="dib-mano">One land from the summit to the sea, then the grid.</text>
  <g>
    <path d="M292 90 L240 120" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="296" y="86" class="dib-rotulo">wao akua, the upland forest</text>
  </g>
  <g>
    <path d="M516 186 L468 252" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="520" y="182" class="dib-rotulo">wao kanaka, loʻi kalo and houses</text>
  </g>
  <g>
    <path d="M684 400 L650 426" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="688" y="396" class="dib-rotulo">kahakai, shore and canoe</text>
  </g>
  <g>
    <path d="M866 414 L844 478" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="866" y="408" class="dib-rotulo" text-anchor="middle">kai, the reef</text>
  </g>
  <text x="392" y="134" class="dib-rotulo" text-anchor="end">mauka</text>
  <text x="700" y="374" class="dib-rotulo">makai</text>
  <g class="t-brote" style="--retardo:3.6s">
    <path d="M604 100 L597 118" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="608" y="96" class="dib-rotulo" style="fill:var(--alerta)">the Māhele grid falls across the whole wedge</text>
  </g>

  <!-- leyenda de honestidad -->
  <text x="930" y="528" class="dib-rotulo" text-anchor="end" style="opacity:.7">
    Schematic cut: zones and parcels drawn to be read, not measured.
  </text>
</svg>`;
}
