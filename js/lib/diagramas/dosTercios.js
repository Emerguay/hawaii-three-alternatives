// =============================================================================
// dosTercios v2, 02 lāhui: la anexion sin dos tercios
// El umbral deja de ser una raya: es un dintel fisico colocado a dos tercios
// de la altura, con un capitolio en silueta detras y un estanque al pie.
// El tratado de 1897 es una pila de votos-pergamino que se levanta y SE PARA
// bajo la viga; la joint resolution de 1898 sube por una brecha abierta en la
// propia viga y sigue de largo, con su ruta punteada en movimiento.
// Hechos en pantalla: exactamente los rotulos de la version anterior.
// =============================================================================

const T = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';

/** Una pila de hojas apiladas con leve vaiven. (cx, yBase) es el pie. */
function pila(cx, yBase, ancho, n, trazo) {
  let hojas = '';
  for (let i = 0; i < n; i++) {
    const dx = (i % 2 === 0 ? -3 : 3) + (i % 3 === 0 ? 1 : 0);
    const x = (cx - ancho / 2 + dx).toFixed(0);
    const y = (yBase - (i + 1) * 14).toFixed(0);
    hojas += `
    <rect x="${x}" y="${y}" width="${ancho}" height="12" rx="2"
          fill="var(--espuma)" stroke="${trazo}" stroke-width="1.2" opacity=".95"/>`;
  }
  return hojas;
}

export function dosTercios() {
  return `
<svg class="dib dib-votos" viewBox="0 0 960 540" role="img"
     aria-label="A painted capitol scene: a lintel fixed two thirds of the way up, the stack of votes for the 1897 treaty rising and stopping below it, and the 1898 joint resolution rising through a breach beside it">

  <!-- ============ EL PAISAJE ============ -->
  <rect x="0" y="0" width="960" height="300" fill="var(--cielo)" opacity=".5"/>
  <g class="dib-bruma">
    <ellipse cx="170" cy="78" rx="78" ry="18" fill="var(--espuma)" opacity=".85"/>
    <ellipse cx="236" cy="92" rx="48" ry="13" fill="var(--espuma)" opacity=".7"/>
    <ellipse cx="764" cy="64" rx="62" ry="15" fill="var(--espuma)" opacity=".8"/>
  </g>

  <!-- el capitolio en silueta, sin nombre: el lugar donde se vota -->
  <circle cx="480" cy="150" r="5" fill="var(--oceano-profundo)" opacity=".22"/>
  <rect x="472" y="154" width="16" height="34" fill="var(--oceano-profundo)" opacity=".22"/>
  <path d="M330 300 L330 262 L430 262 L430 246 L452 246 L452 208 Q 480 162 508 208 L508 246 L530 246 L530 262 L630 262 L630 300 Z"
        fill="var(--oceano-profundo)" opacity=".22"/>
  <rect x="408" y="300" width="144" height="10" fill="var(--oceano-profundo)" opacity=".16"/>
  <rect x="386" y="310" width="188" height="10" fill="var(--oceano-profundo)" opacity=".12"/>

  <!-- cesped, explanada de losas y estanque que refleja -->
  <path d="M0 308 Q 480 294 960 308 L960 368 L0 368 Z" fill="var(--verde-wao)" opacity=".32"/>
  <rect x="0" y="368" width="960" height="124" fill="var(--lava-2)" opacity=".8"/>
  <path ${T} d="M0 424 L960 424 M0 458 L960 458" stroke="var(--tinta-tenue)" stroke-width="1" opacity=".2"/>
  <rect x="0" y="492" width="960" height="48" fill="var(--oceano)" opacity=".5"/>
  <path d="M0 492 h 960" stroke="var(--espuma)" stroke-width="2.5" opacity=".7"/>
  <ellipse cx="480" cy="514" rx="56" ry="9" fill="var(--espuma)" opacity=".14"/>

  <!-- ============ EL MECANISMO ============ -->
  <!-- soportes, y la vara izquierda medida en tercios (marcas mudas) -->
  <rect x="92" y="244" width="9" height="226" fill="var(--tinta-suave)" opacity=".9"/>
  <rect x="858" y="244" width="9" height="226" fill="var(--tinta-suave)" opacity=".9"/>
  <path class="t-trazo" style="--retardo:.5s" ${T} d="M96 224 L96 134"
        stroke="var(--tinta-tenue)" stroke-width="2" stroke-dasharray="5 5"/>
  <path ${T} d="M86 357 L106 357 M86 244 L106 244" stroke="var(--tinta-suave)" stroke-width="2"/>
  <path ${T} d="M86 134 L106 134" stroke="var(--tinta-tenue)" stroke-width="2"/>

  <!-- LA VIGA: el dintel esta puesto de antemano, con una brecha a la derecha -->
  <path d="M64 226 L588 226 l9 5 l-8 4 l8 5 l-9 4 L64 244 Z"
        fill="var(--tierra-roja)" opacity=".92" stroke="var(--tinta)" stroke-width="1.2"/>
  <path d="M702 226 L896 226 L896 244 L702 244 l-8 -4 l8 -5 l-9 -4 Z"
        fill="var(--tierra-roja)" opacity=".92" stroke="var(--tinta)" stroke-width="1.2"/>
  <path ${T} d="M80 235 L560 235 M716 235 L880 235" stroke="var(--tinta)" stroke-width="1" opacity=".18"/>
  <path class="t-trazo" ${T} d="M64 221 L588 221" stroke="var(--alerta)" stroke-width="2.2" stroke-dasharray="9 6"/>
  <path class="t-trazo" style="--retardo:.3s" ${T} d="M702 221 L896 221" stroke="var(--alerta)" stroke-width="2.2" stroke-dasharray="9 6"/>

  <!-- EL TRATADO DE 1897: la pila de votos sube... y se para bajo la viga -->
  <g class="t-alza" style="--retardo:.9s">
    ${pila(300, 470, 160, 11, 'var(--tinta-suave)')}
    <rect x="240" y="298" width="120" height="16" rx="8"
          fill="var(--espuma)" stroke="var(--tinta-suave)" stroke-width="1.4"/>
    <ellipse cx="240" cy="306" rx="6" ry="8" fill="var(--espuma)" stroke="var(--tinta-suave)" stroke-width="1.4"/>
    <ellipse cx="360" cy="306" rx="6" ry="8" fill="var(--espuma)" stroke="var(--tinta-suave)" stroke-width="1.4"/>
    <rect x="294" y="296" width="12" height="20" fill="var(--acento-calido)" opacity=".9"/>
    <path ${T} d="M300 316 L300 325" stroke="var(--acento-calido)" stroke-width="1.6"/>
    <circle cx="300" cy="331" r="6" fill="var(--tierra-roja)"/>
  </g>
  <!-- el hueco que nunca se lleno, en punteado mudo -->
  <path class="t-trazo" style="--retardo:1.7s" ${T} d="M300 292 L300 250"
        stroke="var(--tinta-tenue)" stroke-width="1.4" stroke-dasharray="4 4"/>
  <!-- el escribiente que mira el hueco -->
  <g class="t-brote" style="--retardo:1.6s">
    <circle cx="200" cy="420" r="7" fill="var(--tinta)"/>
    <path ${T} d="M200 427 L200 452 M200 433 L187 443 M200 433 L214 424 M200 452 L192 469 M200 452 L208 469"
          stroke="var(--tinta)" stroke-width="2.6"/>
  </g>

  <!-- LA JOINT RESOLUTION DE 1898: pasa por la brecha y sigue de largo -->
  <g class="t-alza" style="--retardo:1.9s">
    ${pila(645, 470, 110, 20, 'var(--acento)')}
    <rect x="596" y="176" width="98" height="14" rx="2"
          fill="var(--acento)" opacity=".88" stroke="var(--tinta)" stroke-width="1"/>
    <path d="M639 190 l0 16 l6 -6 l6 6 l0 -16 Z" fill="var(--acento)" opacity=".88"/>
  </g>
  <!-- quien trae la siguiente hoja -->
  <g class="t-brote" style="--retardo:2.2s">
    <circle cx="762" cy="428" r="7" fill="var(--tinta)"/>
    <path ${T} d="M762 435 L762 458 M762 440 L777 434 M762 442 L750 450 M762 458 L752 472 M762 458 L770 472"
          stroke="var(--tinta)" stroke-width="2.6"/>
    <rect x="772" y="426" width="17" height="12" rx="1.5" fill="var(--espuma)" stroke="var(--tinta-suave)" stroke-width="1.2"/>
  </g>
  <!-- la ruta que esquiva la puerta: guiones que caminan hacia la cupula -->
  <path class="t-trazo" style="--retardo:2.3s" ${T}
        d="M788 462 C 744 428, 690 352, 656 252 C 642 208, 590 170, 536 160"
        stroke="var(--tinta-tenue)" stroke-width="1.2" opacity=".55"/>
  <path class="t-fluye" ${T} style="--retardo:2.6s; --paso:1.5s"
        d="M788 462 C 744 428, 690 352, 656 252 C 642 208, 590 170, 536 160"
        stroke="var(--acento-calido)" stroke-width="2.6"/>
  <path class="t-trazo" style="--retardo:2.9s" ${T} d="M550 150 L534 160 L549 169"
        stroke="var(--acento-calido)" stroke-width="2.4"/>

  <!-- ============ ROTULOS CON GUIA ============ -->
  <text x="40" y="52" class="dib-mano">The threshold was never crossed.</text>

  <g>
    <path d="M382 204 L414 222" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="126" y="200" class="dib-rotulo" style="fill:var(--alerta)">two-thirds required by the Constitution</text>
  </g>
  <text x="300" y="487" class="dib-rotulo" text-anchor="middle">votes for the 1897 treaty</text>
  <text x="645" y="487" class="dib-rotulo" text-anchor="middle">simple majority · joint resolution, 1898</text>
  <g>
    <path d="M712 330 L694 342" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="718" y="328" class="dib-rotulo">the route used instead</text>
  </g>

  <!-- leyenda de honestidad -->
  <text x="930" y="528" class="dib-rotulo" text-anchor="end" style="opacity:.7">
    Schematic heights: the legal bar, not a count of votes.
  </text>
</svg>`;
}
