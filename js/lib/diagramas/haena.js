// =============================================================================
// haena(), lamina 10 · Hāʻena: la regla viaja hacia arriba
// -----------------------------------------------------------------------------
// Vista aerea pintada de la ensenada: el ahupuaʻa baja de la cresta al mar,
// el arrecife es una banda de laguna, el area de pesca comunitaria un poligono
// con borde de espuma, y el torniquete tiene dos puertas desiguales. La regla
// se escribe abajo, en la arena, y la flecha gorda la sube hasta el sello.
// Mismos hechos que la version anterior: ni un numero ni un nombre nuevo.
// =============================================================================

const T = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';

/** Una persona vista de pie: cabeza llena y cuerpo de un trazo. (x,y) es la base. */
function persona(x, y, color, retardo) {
  return `
  <g class="t-brote" style="--retardo:${retardo.toFixed(2)}s" transform="translate(${x} ${y})">
    <circle cx="0" cy="-17" r="3.4" fill="${color}"/>
    <path d="M0 -13 L0 -3 M0 -11 L-5 -6 M0 -11 L5 -6 M0 -3 L-4 5 M0 -3 L4 5"
          fill="none" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>
  </g>`;
}

/** Un arbol del bosque del ahupuaʻa: tronco fino y copa de tres bolas. */
function arbol(x, y, e, retardo, copa) {
  return `
  <g class="t-brote" style="--retardo:${retardo.toFixed(2)}s" transform="translate(${x} ${y}) scale(${e})">
    <path d="M0 0 C -1 -6 -1 -10 0 -15" fill="none" stroke="var(--tinta-suave)" stroke-width="2"/>
    <circle cx="-5" cy="-18" r="6" fill="${copa}" opacity=".88"/>
    <circle cx="5" cy="-19" r="7" fill="${copa}" opacity=".78"/>
    <circle cx="0" cy="-24" r="6" fill="${copa}" opacity=".95"/>
  </g>`;
}

/** Un pez pequeno de dos trazos, para poblar el area de pesca. */
function pez(x, y, retardo) {
  return `
  <g class="t-brote" style="--retardo:${retardo.toFixed(2)}s" transform="translate(${x} ${y})">
    <path d="M0 0 q 7 -5 15 0 q -8 5 -15 0 Z M15 0 l 6 -4 l 0 8 Z"
          fill="var(--espuma)" opacity=".85"/>
  </g>`;
}

export function haena() {
  // el bosque dentro de la cuna del ahupuaʻa, copas alternadas
  const sitios = [
    [470, 240, 1.1], [430, 268, 0.95], [510, 262, 1.2], [538, 240, 0.9],
    [588, 292, 1.15], [500, 306, 1.0], [560, 320, 0.9], [452, 296, 1.05]
  ];
  const bosque = sitios.map((s, i) =>
    arbol(s[0], s[1], s[2], 0.5 + i * 0.12,
          i % 2 === 0 ? 'var(--verde-wao)' : 'var(--isla-kauai)')).join('');

  // peces dentro del poligono comunitario
  const peces = [[320, 446], [452, 458], [584, 452], [708, 444]]
    .map((p, i) => pez(p[0], p[1], 1.2 + i * 0.15)).join('');

  // olitas planas sobre la banda de laguna
  const olas = [[140, 372], [300, 380], [460, 384], [620, 384], [780, 377], [893, 366]]
    .map((o, i) => `
    <path class="t-trazo" style="--retardo:${(0.7 + i * 0.08).toFixed(2)}s" ${T}
          d="M${o[0]} ${o[1]} q 7 -5 14 0 m 6 2 q 6 -4 12 0"
          stroke="var(--espuma)" stroke-width="2" opacity=".8"/>`).join('');

  return `
<svg class="dib dib-alt" viewBox="0 0 960 540" role="img"
     aria-label="A painted aerial view of the Hāʻena ahupuaʻa: forest running from the ridge to the sand, a reef lagoon, the community-based subsistence fishing area at sea, the Makua Puʻuhonua on the shore, and the park gate with two doors, residents pass free, visitors are capped, booked and paid, while a thick arrow carries the rule upward to a seal">

  <!-- ============ EL PAISAJE ============ -->
  <rect x="0" y="0" width="960" height="150" fill="var(--cielo)" opacity=".5"/>
  <path d="M0 170 Q 120 70 230 130 Q 320 170 430 118 Q 520 80 640 140 Q 740 180 850 130 Q 905 110 960 150 L960 205 L0 205 Z"
        fill="var(--oceano-profundo)" opacity=".22"/>
  <path d="M0 205 Q 140 105 300 165 Q 430 210 560 150 Q 680 100 820 170 Q 895 205 960 185 L960 232 L0 232 Z"
        fill="var(--verde-wao)" opacity=".45"/>
  <g class="dib-bruma">
    <ellipse cx="620" cy="54" rx="88" ry="20" fill="var(--espuma)" opacity=".9"/>
    <ellipse cx="690" cy="66" rx="54" ry="14" fill="var(--espuma)" opacity=".75"/>
  </g>
  <!-- el llano costero y la cuna verde del ahupuaʻa -->
  <path d="M0 215 L960 200 L960 320 C 700 345 260 345 0 310 Z" fill="var(--lava-2)" opacity=".75"/>
  <path d="M470 162 C 542 208 614 266 688 340 L 302 340 C 362 268 428 212 470 162 Z"
        fill="var(--verde-wao)" opacity=".35"/>
  <path class="t-trazo" ${T} style="--retardo:.3s" d="M470 162 C 542 208 614 266 688 340"
        stroke="var(--tinta-suave)" stroke-width="2" stroke-dasharray="7 5" opacity=".8"/>
  <path class="t-trazo" ${T} style="--retardo:.45s" d="M470 162 C 428 212 362 268 302 340"
        stroke="var(--tinta-suave)" stroke-width="2" stroke-dasharray="7 5" opacity=".8"/>
  ${bosque}
  <!-- la arena, la laguna del arrecife y el mar abierto -->
  <path d="M0 310 C 260 345 700 345 960 320 L 960 336 C 700 361 260 361 0 326 Z"
        fill="var(--lava-1)" opacity=".95"/>
  <path d="M0 326 C 260 361 700 361 960 336 L 960 396 C 700 416 260 416 0 400 Z"
        fill="var(--laguna)" opacity=".85"/>
  ${olas}
  <path d="M0 400 C 260 416 700 416 960 396 L 960 540 L 0 540 Z" fill="var(--oceano)" opacity=".9"/>
  <rect x="0" y="492" width="960" height="48" fill="var(--oceano-profundo)" opacity=".6"/>
  <!-- la rompiente del arrecife: espuma que camina -->
  <path ${T} d="M0 400 C 260 416 700 416 960 396" stroke="var(--espuma)" stroke-width="3" opacity=".9"/>
  <path class="t-fluye" ${T} style="--retardo:.6s; --paso:2.4s"
        d="M0 400 C 260 416 700 416 960 396" stroke="var(--espuma)" stroke-width="1.8"/>

  <!-- ============ EL MECANISMO ============ -->
  <!-- el area de pesca comunitaria, de la orilla mar adentro -->
  <g class="t-brote" style="--retardo:.9s">
    <path d="M150 408 C 400 424 620 424 852 404 L 842 476 C 610 496 390 496 165 478 Z"
          fill="var(--isla-kauai)" opacity=".45"
          stroke="var(--espuma)" stroke-width="2.5" stroke-dasharray="9 6" stroke-opacity=".85"/>
  </g>
  ${peces}
  <text x="500" y="470" class="dib-rotulo" text-anchor="middle"
        style="fill:var(--espuma)">community-based subsistence fishing area</text>

  <!-- el puʻuhonua, ovalo calido junto a la arena -->
  <g class="t-brote" style="--retardo:1.5s">
    <ellipse cx="330" cy="304" rx="54" ry="16" fill="var(--acento-calido)" opacity=".9"/>
  </g>

  <!-- EL TORNIQUETE: una cerca con dos puertas desiguales -->
  <path class="t-trazo" ${T} style="--retardo:1.8s"
        d="M205 222 L205 236 M205 256 L205 268 M205 288 L205 304"
        stroke="var(--tinta-suave)" stroke-width="2" stroke-dasharray="6 5"/>
  <rect x="202" y="232" width="6" height="6" fill="var(--tinta-suave)"/>
  <rect x="202" y="254" width="6" height="6" fill="var(--tinta-suave)"/>
  <rect x="202" y="266" width="6" height="6" fill="var(--tinta-suave)"/>
  <rect x="202" y="286" width="6" height="6" fill="var(--tinta-suave)"/>
  <!-- los dos carriles del camino, que se juntan hacia la playa -->
  <path class="t-trazo" ${T} style="--retardo:1.95s" d="M48 252 C 100 250 150 248 201 248 M209 248 C 250 252 290 262 336 276"
        stroke="var(--lava-3)" stroke-width="7" opacity=".8"/>
  <path class="t-trazo" ${T} style="--retardo:2.05s" d="M48 284 C 100 284 150 282 201 280 M209 280 C 250 280 290 272 336 276"
        stroke="var(--lava-3)" stroke-width="7" opacity=".8"/>
  <path class="t-trazo" ${T} style="--retardo:2.15s" d="M336 276 C 356 286 370 294 384 302"
        stroke="var(--lava-3)" stroke-width="7" opacity=".8"/>
  <!-- puerta del residente: hoja abierta y paso libre -->
  <path class="t-trazo" ${T} style="--retardo:2.25s" d="M205 254 L218 247"
        stroke="var(--verde-wao)" stroke-width="3"/>
  ${persona(176, 250, 'var(--verde-wao)', 2.45)}
  <!-- puerta del visitante: barrera cerrada, caseta de reserva y pago, cola -->
  <path class="t-trazo" ${T} style="--retardo:2.3s" d="M205 268 L205 288"
        stroke="var(--alerta)" stroke-width="3.5"/>
  <g class="t-brote" style="--retardo:2.4s">
    <rect x="212" y="288" width="15" height="13" rx="2" fill="var(--espuma)"
          stroke="var(--alerta)" stroke-width="1.4"/>
    <path d="M215 294 h 9" stroke="var(--alerta)" stroke-width="1.4"/>
  </g>
  ${persona(141, 286, 'var(--alerta)', 2.55)}
  ${persona(164, 286, 'var(--alerta)', 2.65)}

  <!-- la regla se escribe abajo, en la arena, entre vecinos -->
  <g class="t-brote" style="--retardo:2.8s">
    <rect x="638" y="322" width="26" height="32" rx="2" fill="var(--espuma)"
          stroke="var(--tinta)" stroke-width="1.6"/>
    <path d="M643 330 h 16 M643 337 h 16 M643 344 h 10" ${T}
          stroke="var(--tinta-suave)" stroke-width="1.4"/>
  </g>
  ${persona(610, 352, 'var(--tinta)', 2.9)}
  ${persona(688, 350, 'var(--tinta)', 3.0)}

  <!-- LA FLECHA QUE SUBE: del agua de todos al sello de arriba -->
  <path class="t-trazo" ${T} style="--retardo:3.2s"
        d="M700 470 C 712 372 744 236 828 122" stroke="var(--acento)" stroke-width="8"/>
  <path class="t-trazo" ${T} style="--retardo:3.7s"
        d="M810 142 L832 114 L847 144" stroke="var(--acento)" stroke-width="8"/>
  <g class="t-brote" style="--retardo:3.9s">
    <circle cx="856" cy="76" r="24" fill="var(--acento-calido)" opacity=".95"
            stroke="var(--tinta)" stroke-width="2"/>
    <circle cx="856" cy="76" r="16" fill="none" stroke="var(--lava-0)"
            stroke-width="1.6" stroke-dasharray="3 3"/>
    <path d="M847 98 l -7 16 M865 98 l 7 16" ${T} stroke="var(--acento-calido)" stroke-width="4"/>
  </g>

  <!-- ============ ROTULOS CON GUIA ============ -->
  <text x="40" y="52" class="dib-mano">Here the rule travels upward.</text>

  <g>
    <path d="M742 232 L 648 262" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="748" y="236" class="dib-rotulo">the Hāʻena ahupuaʻa</text>
  </g>
  <g>
    <path d="M205 202 L 205 218" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="205" y="196" class="dib-rotulo" text-anchor="middle">the park gate</text>
  </g>
  <g>
    <path d="M96 222 L 150 240" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="34" y="218" class="dib-rotulo" style="fill:var(--verde-wao); font-weight:600">resident, free · no booking</text>
  </g>
  <g>
    <path d="M110 310 L 148 286" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="34" y="322" class="dib-rotulo" style="fill:var(--alerta); font-weight:600">visitor, capped · booked · paid</text>
  </g>
  <g>
    <path d="M400 298 L 372 302" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="406" y="300" class="dib-rotulo">Makua Puʻuhonua</text>
  </g>
  <g>
    <path d="M738 326 L 668 336" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="744" y="322" class="dib-rotulo">the rule is written below</text>
  </g>
  <g>
    <path d="M800 166 L 838 102" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="796" y="176" class="dib-rotulo" text-anchor="end">and sealed above</text>
  </g>
  <text x="84" y="388" class="dib-rotulo" style="fill:var(--espuma)">the reef</text>

  <!-- leyenda de honestidad -->
  <text x="932" y="530" class="dib-rotulo" text-anchor="end" style="opacity:.7">
    Schematic aerial view, areas and distances are not to scale.
  </text>
</svg>`;
}
