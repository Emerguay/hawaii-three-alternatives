// =============================================================================
// cadena(), 01 kai · el archipielago (version pintada)
// Corte de oceano estilo cartel: losa de placa en marcha (guiones t-fluye que
// caminan al noroeste y flecha), penacho fijo encendido que perfora la losa
// bajo la isla joven (volcan con crater, humo y conducto de magma), y hacia el
// noroeste las islas cada vez mas gastadas: domos, un islote, dos mesas
// hundidas y Kure reducida a anillo de coral con laguna. Solo rotulos ya
// verificados: los cinco nombres, older / younger, the plate moves north-west,
// the hotspot stays. Sin cifras: la nota de honestidad lo dice.
// =============================================================================

const T = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';

/** Rotulo con su linea guia fina (tinta tenue). */
function rotuloGuiado(tx, ty, x1, y1, x2, y2, texto, ancla) {
  const a = ancla ? ' text-anchor="' + ancla + '"' : '';
  return `
  <g>
    <path d="M${x1} ${y1} L${x2} ${y2}" fill="none" stroke="var(--tinta-tenue)" stroke-width="1.4"/>
    <text x="${tx}" y="${ty}" class="dib-rotulo"${a}>${texto}</text>
  </g>`;
}

export function cadena() {
  return `
<svg class="dib dib-cadena" viewBox="0 0 960 540" role="img"
     aria-label="A poster cross-section of the ocean: the plate carries the islands north-west over one fixed hotspot; the youngest island is still erupting while the older ones wear down and sink">

  <!-- ============ EL PAISAJE: cielo, mar por capas, manto caliente ============ -->
  <rect x="0" y="0" width="960" height="140" fill="var(--cielo)" opacity=".5"/>
  <g class="dib-bruma">
    <ellipse cx="272" cy="90" rx="56" ry="13" fill="var(--espuma)" opacity=".9"/>
    <ellipse cx="318" cy="100" rx="26" ry="8" fill="var(--espuma)" opacity=".7"/>
  </g>
  <rect x="0" y="140" width="960" height="210" fill="var(--oceano)" opacity=".5"/>
  <rect x="0" y="238" width="960" height="112" fill="var(--oceano-profundo)" opacity=".3"/>
  <rect x="0" y="378" width="960" height="162" fill="var(--tierra-roja)" opacity=".3"/>
  <rect x="0" y="494" width="960" height="46" fill="var(--acento-calido)" opacity=".2"/>
  <ellipse cx="800" cy="544" rx="180" ry="46" fill="var(--acento-calido)" opacity=".4"/>
  <path class="t-trazo" style="--retardo:.15s" ${T} d="M0 140 L960 140"
        stroke="var(--espuma)" stroke-width="3" opacity=".8"/>

  <!-- ============ MECANISMO 1: el penacho que no se mueve ============ -->
  <g class="t-brote" style="--retardo:.4s">
    <path d="M760 540 C 766 492 754 458 778 434 C 758 416 768 392 800 390
             C 832 392 842 416 822 434 C 846 458 834 492 840 540 Z"
          fill="var(--acento-calido)" opacity=".85" stroke="var(--acento)" stroke-width="2"/>
    <path d="M786 540 C 790 498 782 470 796 448 C 786 432 792 412 800 410
             C 808 412 814 432 804 448 C 818 470 810 498 814 540 Z"
          fill="var(--acento)" opacity=".8"/>
  </g>

  <!-- ============ MECANISMO 2: la losa de la placa, en marcha ============ -->
  <path d="M0 346 L960 326 L960 394 L0 414 Z" fill="var(--tinta-suave)" opacity=".92"/>
  <path class="t-fluye" ${T} style="--retardo:.5s; --paso:1.6s" d="M948 340 L12 360"
        stroke="var(--espuma)" stroke-width="2.4"/>
  <path class="t-trazo" ${T} style="--retardo:.35s" d="M38 346 L14 360 L40 372"
        stroke="var(--espuma)" stroke-width="3"/>
  <text x="470" y="388" class="dib-rotulo" text-anchor="middle"
        style="fill:var(--espuma)">the plate moves north-west</text>

  <!-- ============ MECANISMO 3: la cadena, de encendida a gastada ============ -->
  <!-- la isla joven: escudo alto de flancos concavos y crater con muesca -->
  <g class="t-brote" style="--retardo:.9s">
    <path d="M640 342 C 704 330 746 272 782 140 L788 104 L795 109 L801 99 L809 107 L815 103
             C 843 198 878 276 932 340 L932 344 L640 344 Z"
          fill="var(--isla-hawaii)" stroke="var(--tinta)" stroke-width="2"/>
  </g>
  <!-- todavia alta, ya sin brasa -->
  <g class="t-brote" style="--retardo:1.35s">
    <path d="M520 344 C 558 332 574 208 591 120 L599 113 L606 122
             C 622 208 646 302 678 342 L678 344 Z"
          fill="var(--isla-maui)" stroke="var(--tinta)" stroke-width="1.8"/>
  </g>
  <!-- domos redondeados por la erosion -->
  <g class="t-brote" style="--retardo:1.6s">
    <path d="M420 344 C 430 300 452 134 482 130 C 512 134 534 300 544 342 Z"
          fill="var(--isla-oahu)" stroke="var(--tinta)" stroke-width="1.8"/>
  </g>
  <g class="t-brote" style="--retardo:1.85s">
    <path d="M306 344 C 318 296 342 126 374 122 C 406 126 430 296 442 342 Z"
          fill="var(--isla-kauai)" stroke="var(--tinta)" stroke-width="1.8"/>
  </g>
  <!-- un islote que apenas asoma -->
  <g class="t-brote" style="--retardo:2.1s">
    <path d="M232 346 C 240 318 252 135 264 133 C 276 135 288 316 296 344 Z"
          fill="var(--isla-lanai)" opacity=".85" stroke="var(--tinta)" stroke-width="1.4"/>
  </g>
  <!-- dos mesas ya hundidas, cada vez mas hondas -->
  <g class="t-brote" style="--retardo:2.3s">
    <path d="M142 346 Q 150 318 160 186 L 184 184 Q 196 316 204 346 Z"
          fill="var(--tinta-suave)" opacity=".55"/>
  </g>
  <g class="t-brote" style="--retardo:2.45s">
    <path d="M84 348 Q 92 322 100 218 L 122 216 Q 132 320 138 347 Z"
          fill="var(--tinta-suave)" opacity=".45"/>
  </g>
  <!-- Kure: el volcan se fue; queda el anillo de coral y su laguna -->
  <g class="t-brote" style="--retardo:2.6s">
    <path d="M34 348 Q 42 330 48 250 L 86 248 Q 94 330 98 348 Z"
          fill="var(--tinta-suave)" opacity=".35"/>
    <path d="M52 142 L50 250 M84 142 L84 248" ${T}
          stroke="var(--tinta-tenue)" stroke-width="1.2" opacity=".6"/>
    <ellipse cx="68" cy="140" rx="11" ry="3.4" fill="var(--laguna)" opacity=".95"/>
    <path d="M52 141 q 5 -8 11 0 Z" fill="var(--verde-wao)" opacity=".9"/>
    <path d="M74 141 q 5 -8 11 0 Z" fill="var(--verde-wao)" opacity=".9"/>
  </g>

  <!-- velo de agua: lo hundido se ve a traves del mar -->
  <path d="M0 346 L960 326 L960 142 L0 142 Z" fill="var(--oceano)" opacity=".14"/>
  <ellipse cx="802" cy="141" rx="34" ry="4.5" fill="var(--espuma)" opacity=".55"/>
  <ellipse cx="598" cy="141" rx="22" ry="4" fill="var(--espuma)" opacity=".55"/>
  <ellipse cx="482" cy="141" rx="19" ry="3.6" fill="var(--espuma)" opacity=".55"/>
  <ellipse cx="374" cy="141" rx="21" ry="4" fill="var(--espuma)" opacity=".55"/>
  <ellipse cx="264" cy="141" rx="9" ry="3" fill="var(--espuma)" opacity=".5"/>

  <!-- el conducto de magma perfora losa e isla, y arriba el crater humea -->
  <path class="t-trazo" ${T} style="--retardo:1.2s" d="M800 408 C 800 330 799 220 800 106"
        stroke="var(--acento-calido)" stroke-width="4"/>
  <path class="t-fluye" ${T} style="--retardo:1.5s; --paso:1.2s" d="M800 408 C 800 330 799 220 800 106"
        stroke="var(--acento)" stroke-width="2.2"/>
  <g class="t-brote" style="--retardo:1.5s">
    <path d="M792 102 q 8 -20 17 0 q -8 9 -17 0 Z" fill="var(--acento-calido)" opacity=".95"/>
  </g>
  <g class="t-brote" style="--retardo:1.75s">
    <g class="dib-bruma">
      <ellipse cx="812" cy="80" rx="13" ry="8" fill="var(--espuma)" opacity=".9"/>
      <ellipse cx="826" cy="62" rx="17" ry="9.5" fill="var(--espuma)" opacity=".75"/>
      <ellipse cx="842" cy="44" rx="21" ry="11" fill="var(--espuma)" opacity=".6"/>
    </g>
  </g>

  <!-- ============ ROTULOS ============ -->
  <text x="36" y="54" class="dib-mano">Every island was born over the same flame.</text>
  <text x="150" y="76" class="dib-rotulo" text-anchor="middle">older</text>
  <text x="896" y="52" class="dib-rotulo" text-anchor="middle">younger</text>
  ${rotuloGuiado(73, 116, 73, 120, 70, 133, 'Kure', 'middle')}
  ${rotuloGuiado(374, 102, 374, 106, 374, 118, 'Kauaʻi', 'middle')}
  ${rotuloGuiado(482, 112, 482, 116, 482, 126, 'Oʻahu', 'middle')}
  ${rotuloGuiado(598, 98, 598, 102, 598, 110, 'Maui', 'middle')}
  ${rotuloGuiado(878, 164, 874, 160, 856, 186, 'Hawaiʻi')}
  ${rotuloGuiado(704, 468, 712, 462, 764, 444, 'the hotspot stays', 'end')}

  <!-- leyenda de honestidad -->
  <text x="932" y="526" class="dib-rotulo" text-anchor="end" style="opacity:.7">
    A schematic poster section: sizes, depths and spacing are drawn, not measured.
  </text>
</svg>`;
}
