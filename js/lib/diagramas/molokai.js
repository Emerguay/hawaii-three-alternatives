// ============================================================================
// Lamina 12 · MOLOKAI, el no, y lo que si
// A la izquierda, la urbanizacion fantasma de Laau Point: 200 lotes punteados
// exactos sobre la punta costera pintada, y la linea roja que los tacha.
// A la derecha, lo que si existe: 14 casitas ohana con su panel, cuyo cableado
// propio se enciende (t-trazo). Mismo contrato que el ejemplar aguaDesviada:
// paisaje por capas planas, tokens var(--*), clases t-* del CSS comun.
// ============================================================================

const T = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';

/** Casita ohana de frente: cuerpo claro, techo rojo, panel oscuro y nodo. */
function casita(x, y, retardo) {
  return `
  <g class="t-alza" style="--retardo:${retardo.toFixed(2)}s">
    <rect x="${x - 15}" y="${y - 24}" width="30" height="24" fill="var(--espuma)"
          stroke="var(--tinta-suave)" stroke-width="1.4"/>
    <rect x="${x - 4}" y="${y - 13}" width="9" height="13" fill="var(--tinta-suave)" opacity=".8"/>
    <path d="M${x - 19} ${y - 24} L${x} ${y - 38} L${x + 19} ${y - 24} Z"
          fill="var(--tierra-roja)" opacity=".92" stroke="var(--tinta-suave)"
          stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M${x + 3} ${y - 36} L${x + 13} ${y - 28} L${x + 16} ${y - 31} L${x + 6} ${y - 39} Z"
          fill="var(--oceano-profundo)" opacity=".95"/>
    <circle cx="${x}" cy="${y - 38}" r="2.4" fill="var(--acento-calido)"/>
  </g>`;
}

export function molokai() {
  // La reja fantasma: filas que se estrechan hacia la punta. Suman 200 justos.
  const filas = [26, 26, 24, 24, 22, 20, 18, 16, 14, 10];
  let lotes = '', n = 0;
  filas.forEach((cant, f) => {
    const cx = 215 - f * 3, y = 288 + f * 15;
    for (let c = 0; c < cant; c++, n++) {
      const x = cx - (cant * 13) / 2 + c * 13;
      lotes += `<rect class="t-brote" style="--retardo:${(0.5 + n * 0.007).toFixed(2)}s"
        x="${x}" y="${y}" width="10" height="11" rx="1.5" fill="none"
        stroke="var(--tinta-tenue)" stroke-width="1.2" stroke-dasharray="3 2.4" opacity=".85"/>`;
    }
  });

  // Las 14 ohana reales, en dos hileras sobre el llano del este.
  const casas = Array.from({ length: 14 }, (_, i) => {
    const x = i < 7 ? 588 + i * 57 : 566 + (i - 7) * 56;
    const y = i < 7 ? 380 : 446;
    return casita(x, y, 2.3 + i * 0.09);
  }).join('');

  return `
<svg class="dib dib-alt" viewBox="0 0 960 540" role="img"
     aria-label="A painted Molokaʻi coast: a dotted grid of two hundred planned lots on Laʻau Point is struck through in red, while fourteen small ʻohana homes light up their own wires">

  <!-- ============ EL PAISAJE ============ -->
  <rect x="0" y="0" width="960" height="250" fill="var(--cielo)" opacity=".5"/>
  <path d="M0 250 Q 80 196 170 208 Q 250 218 330 196 Q 420 168 520 150 Q 620 128 720 118 Q 820 110 900 132 Q 940 144 960 160 L 960 250 Z"
        fill="var(--oceano-profundo)" opacity=".22"/>
  <path d="M430 250 Q 540 200 660 184 Q 780 170 900 196 Q 940 206 960 216 L 960 250 Z"
        fill="var(--isla-molokai)" opacity=".5"/>
  <path d="M0 250 Q 90 214 200 222 Q 300 230 380 246 L 380 250 Z"
        fill="var(--tierra-roja)" opacity=".25"/>
  <g class="dib-bruma">
    <ellipse cx="180" cy="70" rx="62" ry="16" fill="var(--espuma)" opacity=".85"/>
    <ellipse cx="236" cy="82" rx="40" ry="12" fill="var(--espuma)" opacity=".7"/>
    <ellipse cx="560" cy="104" rx="54" ry="14" fill="var(--espuma)" opacity=".8"/>
  </g>
  <g class="t-brote" style="--retardo:.2s">
    <circle cx="700" cy="84" r="20" fill="var(--acento-calido)" opacity=".92"/>
  </g>
  <path class="t-trazo" style="--retardo:.5s" ${T}
        d="M700 52 L700 40 M726 62 L735 53 M732 84 L745 84 M674 62 L665 53 M668 84 L655 84"
        stroke="var(--acento-calido)" stroke-width="2.4"/>

  <!-- el mar, y la punta costera seca que entra en el -->
  <rect x="0" y="464" width="960" height="42" fill="var(--laguna)" opacity=".5"/>
  <rect x="0" y="506" width="960" height="34" fill="var(--oceano)" opacity=".9"/>
  <path d="M0 250 L 430 250 L 430 464 L 322 464 Q 288 468 252 486 Q 224 500 196 514 Q 168 498 136 480 Q 112 468 88 464 L 0 464 Z"
        fill="var(--lava-2)" opacity=".85"/>
  <path d="M150 470 Q 196 452 244 470 Q 222 496 196 510 Q 168 492 150 470 Z"
        fill="var(--tierra-roja)" opacity=".4"/>
  <path d="M430 250 L 960 250 L 960 464 L 430 464 Z" fill="var(--verde-wao)" opacity=".22"/>
  <path ${T} d="M0 464 L 88 464 Q 112 468 136 480 Q 168 498 196 514 Q 224 500 252 486 Q 288 468 322 464 L 960 464"
        stroke="var(--espuma)" stroke-width="3" opacity=".6"/>
  <path class="t-fluye" ${T} style="--paso:3.2s"
        d="M0 464 L 88 464 Q 112 468 136 480 Q 168 498 196 514 Q 224 500 252 486 Q 288 468 322 464 L 960 464"
        stroke="var(--espuma)" stroke-width="1.6"/>

  <!-- ============ EL NO: la urbanizacion fantasma ============ -->
  <text x="228" y="272" class="dib-titulin" text-anchor="middle">200 lots on 500 acres. Never built.</text>
  ${lotes}
  <path class="t-trazo" style="--retardo:2.1s" ${T} d="M56 462 L430 282"
        stroke="var(--alerta)" stroke-width="5"/>
  <path d="M232 442 L232 382" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
  <text x="232" y="456" class="dib-rotulo" text-anchor="middle"
        style="fill:var(--alerta)">March 2008 · the company ends operations on the island</text>

  <!-- ============ EL SI: las catorce ohana y su cableado ============ -->
  ${casas}
  <path class="t-trazo" ${T} style="--retardo:3.6s" d="M588 342 L930 342"
        stroke="var(--acento-calido)" stroke-width="1.8" opacity=".9"/>
  <path class="t-trazo" ${T} style="--retardo:3.78s" d="M930 342 C 952 368 936 396 902 408"
        stroke="var(--acento-calido)" stroke-width="1.8" opacity=".9"/>
  <path class="t-trazo" ${T} style="--retardo:3.95s" d="M902 408 L566 408"
        stroke="var(--acento-calido)" stroke-width="1.8" opacity=".9"/>
  <g class="t-brote" style="--retardo:4.1s">
    <rect x="618" y="256" width="312" height="32" rx="6" fill="none"
          stroke="var(--acento-calido)" stroke-width="2" stroke-dasharray="7 5"/>
    <text x="774" y="277" class="dib-rotulo" text-anchor="middle"
          style="fill:var(--acento-calido)">the grid-scale projects: still unbuilt</text>
  </g>

  <!-- ============ ROTULOS CON GUIA ============ -->
  <text x="40" y="46" class="dib-mano">The island said no. Then it wired its own yes.</text>
  <g>
    <path d="M496 134 L478 158" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="500" y="128" class="dib-rotulo">Molokaʻi</text>
  </g>
  <g>
    <path d="M128 496 L172 508" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="34" y="500" class="dib-rotulo">Laʻau Point</text>
  </g>
  <g>
    <path d="M740 310 L700 338" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="746" y="306" class="dib-rotulo">14 ʻohana wired, off the grid</text>
  </g>

  <!-- nota de honestidad -->
  <text x="932" y="492" class="dib-rotulo" text-anchor="end"
        style="opacity:.7">One square per planned lot; the rest is schematic, not a map.</text>
</svg>`;
}
