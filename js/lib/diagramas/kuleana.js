// =============================================================================
// kuleana() -- lamina 13 · kuleana, nuestra posicion
// Tres figuras en una orilla pintada, de espaldas, mirando el mar. La linea
// mauka-makai se completa a sus pies en dos mitades (tierra verde, mar azul),
// con rosa de los vientos sobre el agua y cartucho de firma de atlas arriba.
// Mismo contrato que dibujos2.js: tokens var(--*), animacion t-* del CSS del
// proyecto, texto en ingles. Lamina de cierre: no afirma ningun dato nuevo.
// =============================================================================

const T = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';

/** Una persona de espaldas: losa redondeada + cabeza. (x) centro, pies en y=470. */
function persona(x, alt, color, retardo) {
  const hombros = 470 - alt;
  const cabeza = hombros - 13;
  return `
  <g class="t-brote" style="--retardo:${retardo.toFixed(2)}s">
    <ellipse cx="${x}" cy="471" rx="19" ry="4" fill="var(--tinta)" opacity=".12"/>
    <path d="M${x - 15} 470 L${x - 15} ${hombros + 14} Q ${x - 15} ${hombros}, ${x} ${hombros} Q ${x + 15} ${hombros}, ${x + 15} ${hombros + 14} L${x + 15} 470 Z"
          fill="${color}" opacity=".92" stroke="var(--tinta)" stroke-width="2" stroke-linejoin="round"/>
    <circle cx="${x}" cy="${cabeza}" r="10" fill="var(--tinta-suave)" stroke="var(--tinta)" stroke-width="2"/>
  </g>`;
}

export function kuleana() {
  // los tres autores, del lado de la montana al lado del mar
  const autores = [
    { x: 420, alt: 58, c: 'var(--verde-wao)',       r: 0.80 },
    { x: 476, alt: 62, c: 'var(--tierra-roja)',     r: 1.00 },
    { x: 534, alt: 52, c: 'var(--oceano-profundo)', r: 1.15 }
  ];
  const figuras = autores.map((a) => persona(a.x, a.alt, a.c, a.r)).join('');

  return `
<svg class="dib dib-kuleana" viewBox="0 0 960 540" role="img"
     aria-label="Three figures stand on a painted shore facing the sea; the mauka-makai line completes at their feet, a green land half meeting a blue sea half, beside a compass rose and a signed atlas cartouche reading This part is ours">

  <!-- ============ EL PAISAJE ============ -->
  <rect x="0" y="0" width="960" height="300" fill="var(--cielo)" opacity=".5"/>
  <g class="t-brote" style="--retardo:.25s">
    <circle cx="706" cy="92" r="43" fill="none" stroke="var(--acento-calido)" stroke-width="2" opacity=".45"/>
    <circle cx="706" cy="92" r="34" fill="var(--acento-calido)" opacity=".9"/>
  </g>
  <path ${T} d="M548 150 c 5 -8, 11 -8, 16 0 c 5 -8, 11 -8, 16 0" stroke="var(--tinta)" stroke-width="2" opacity=".55"/>
  <path ${T} d="M610 128 c 4 -6, 9 -6, 13 0 c 4 -6, 9 -6, 13 0" stroke="var(--tinta)" stroke-width="2" opacity=".4"/>

  <!-- isla lejana, mar por bandas y horizonte -->
  <path d="M330 300 Q 410 244, 492 300 Z" fill="var(--oceano-profundo)" opacity=".25"/>
  <rect x="0" y="300" width="960" height="240" fill="var(--oceano)" opacity=".72"/>
  <rect x="0" y="300" width="960" height="16" fill="var(--oceano-profundo)" opacity=".5"/>
  <path d="M0 300 H 960" stroke="var(--espuma)" stroke-width="1.6" opacity=".5"/>
  <path d="M0 410 Q 300 394, 520 430 Q 700 460, 960 472 L 960 540 L 0 540 Z" fill="var(--laguna)" opacity=".6"/>

  <!-- rosa de los vientos, sobre el agua como en las cartas -->
  <g class="t-brote" style="--retardo:2.8s">
    <circle cx="805" cy="368" r="38" fill="none" stroke="var(--espuma)" stroke-width="1.6" opacity=".9"/>
    <circle cx="805" cy="368" r="31" fill="none" stroke="var(--espuma)" stroke-width="1" stroke-dasharray="2 5" opacity=".55"/>
    <path d="M805 360 L819 354 L813 368 L819 382 L805 376 L791 382 L797 368 L791 354 Z" fill="var(--espuma)" opacity=".5"/>
    <path d="M805 334 L810 363 L839 368 L810 373 L805 402 L800 373 L771 368 L800 363 Z" fill="var(--espuma)" opacity=".95"/>
    <text x="805" y="322" class="dib-rotulo" text-anchor="middle" style="fill:var(--espuma)">N</text>
  </g>

  <!-- la montana (mauka) con su nube, y la playa que baja al agua -->
  <path d="M0 430 L0 150 Q 70 96, 130 148 Q 180 192, 225 258 Q 262 312, 330 356 Q 240 404, 120 422 Q 60 428, 0 430 Z"
        fill="var(--verde-wao)" opacity=".55"/>
  <path d="M0 430 L0 262 Q 60 232, 110 268 Q 170 316, 240 368 Q 160 408, 60 422 Q 28 427, 0 430 Z"
        fill="var(--verde-wao)" opacity=".35"/>
  <g class="dib-bruma">
    <ellipse cx="118" cy="92" rx="68" ry="17" fill="var(--espuma)" opacity=".92"/>
    <ellipse cx="176" cy="108" rx="44" ry="12" fill="var(--espuma)" opacity=".7"/>
  </g>
  <path d="M0 430 Q 240 414, 430 452 Q 620 492, 960 520 L 960 540 L 0 540 Z" fill="var(--lava-2)" opacity=".85"/>
  <path ${T} d="M0 438 Q 240 422, 430 460 Q 620 500, 958 526" stroke="var(--lava-3)" stroke-width="9" opacity=".45"/>
  <path class="t-trazo" ${T} style="--retardo:.4s" d="M0 430 Q 240 414, 430 452 Q 620 492, 960 520"
        stroke="var(--espuma)" stroke-width="3" opacity=".8"/>
  <path class="t-fluye" ${T} style="--retardo:.8s; --paso:2.4s" d="M470 468 Q 660 488, 958 500"
        stroke="var(--espuma)" stroke-width="2.6" opacity=".8"/>
  <path class="t-fluye" ${T} style="--retardo:1.2s; --paso:3.2s" d="M540 444 Q 710 456, 958 464"
        stroke="var(--espuma)" stroke-width="2" opacity=".55"/>

  <!-- la palmera de primer plano, en silueta de tinta -->
  <g class="t-brote" style="--retardo:.45s">
    <path ${T} d="M194 448 C 186 412, 192 376, 220 350" stroke="var(--tinta-suave)" stroke-width="6"/>
    <path ${T} d="M220 350 q 36 -18, 68 -10 M220 350 q 34 0, 60 18 M220 350 q 8 -34, 36 -44
                  M220 350 q -26 -26, -56 -24 M220 350 q -32 -8, -56 10 M220 350 q -4 -36, -24 -52"
          stroke="var(--tinta-suave)" stroke-width="4.5" opacity=".95"/>
    <circle cx="217" cy="354" r="4" fill="var(--tinta-suave)"/>
    <circle cx="227" cy="357" r="4" fill="var(--tinta-suave)"/>
  </g>

  <!-- ============ EL MECANISMO: los cuatro, mirando el mar ============ -->
  ${figuras}
  <path class="t-trazo" ${T} style="--retardo:1.45s" d="M558 424 L600 402"
        stroke="var(--oceano-profundo)" stroke-width="5"/>

  <!-- la linea mauka-makai: dos mitades que se encuentran a sus pies -->
  <path class="t-trazo" ${T} style="--retardo:1.7s" d="M80 470 L474 470" stroke="var(--verde-wao)" stroke-width="6"/>
  <path class="t-trazo" ${T} style="--retardo:1.7s" d="M880 470 L478 470" stroke="var(--oceano)" stroke-width="6"/>
  <g class="t-brote" style="--retardo:2.5s">
    <circle cx="476" cy="470" r="10" fill="none" stroke="var(--acento-calido)" stroke-width="1.6" opacity=".6"/>
    <circle cx="476" cy="470" r="5" fill="var(--acento-calido)"/>
  </g>

  <!-- ============ ROTULOS CON GUIA ============ -->
  <g>
    <path d="M612 266 L552 390" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="618" y="260" class="dib-rotulo">the three of us, facing the sea</text>
  </g>
  <g>
    <path d="M336 516 L468 480" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="252" y="524" class="dib-rotulo" text-anchor="middle">drawn whole at our feet</text>
  </g>
  <g>
    <path d="M86 492 L86 476" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="84" y="506" class="dib-rotulo">mauka · the mountain side</text>
  </g>
  <g>
    <path d="M874 492 L874 476" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="876" y="506" class="dib-rotulo" text-anchor="end" style="fill:var(--espuma)">makai · the sea side</text>
  </g>

  <!-- el cartucho de firma del atlas -->
  <rect x="308" y="26" width="344" height="86" rx="2" fill="var(--espuma)" opacity=".55"/>
  <path class="t-trazo" ${T} style="--retardo:.3s" d="M308 26 h 344 v 86 h -344 Z" stroke="var(--tinta)" stroke-width="1.8"/>
  <path class="t-trazo" ${T} style="--retardo:.55s" d="M314 32 h 332 v 74 h -332 Z" stroke="var(--tinta-tenue)" stroke-width="1"/>
  <text x="480" y="74" class="dib-mano" text-anchor="middle">This part is ours.</text>
  <text x="480" y="98" class="dib-rotulo" text-anchor="middle" style="opacity:.8">kuleana · our position</text>

  <!-- leyenda de honestidad -->
  <text x="930" y="532" class="dib-rotulo" text-anchor="end" style="opacity:.7">
    A schematic shore, not a survey: this closing plate adds no data.
  </text>
</svg>`;
}
