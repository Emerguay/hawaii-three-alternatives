// =============================================================================
// relevo() · 05 WAO KANAKA · la plantacion muere, el turismo llega
// -----------------------------------------------------------------------------
// V2 pintada, al nivel de aguaDesviada(): un litoral con sol, bruma y mar.
// Las dos curvas SIGUEN siendo el dato y hacen de horizonte doble: a su
// izquierda un canaveral que se seca hasta el rastrojo y un ingenio apagado;
// a su derecha torres de hotel que se alzan y el avion del cruce. Sin escala
// anual: la nota de honestidad lo dice, igual que en el original.
// Ojo: nada de atributos transform en elementos t-brote / t-alza, porque la
// animacion CSS los pisa al rellenar hacia delante; todo va en coordenadas
// absolutas.
// =============================================================================

const TRZ = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';

/** Un tallo de cana con sus hojas, inclinado ang grados, en coords absolutas.
    Base en (x, 437). Sin transform: la rotacion se calcula aqui. */
function cana(x, h, ang, retardo, op) {
  const a = ang * Math.PI / 180, C = Math.cos(a), S = Math.sin(a);
  const px = (vx, vy) => (x + vx * C - vy * S).toFixed(1);
  const py = (vx, vy) => (437 + vx * S + vy * C).toFixed(1);
  const hojas = h > 24
    ? [[0.38, -8, -8], [0.6, 9, -8], [0.82, -7, -7]]
    : [[0.55, -6, -6]];
  const dHojas = hojas.map(([f, vx, vy]) => {
    const lx = (vx * C - vy * S).toFixed(1), ly = (vx * S + vy * C).toFixed(1);
    return ' M' + px(0, -h * f) + ' ' + py(0, -h * f) + ' l ' + lx + ' ' + ly;
  }).join('');
  return `
  <g class="t-brote" style="--retardo:${retardo.toFixed(2)}s">
    <path d="M${x} 437 L${px(0, -h)} ${py(0, -h)}${dHojas}" fill="none"
          stroke="var(--acento-calido)" stroke-width="2.6" stroke-linecap="round" opacity="${op}"/>
  </g>`;
}

/** Una torre de hotel que se levanta (t-alza). Pie fijo en y=440. */
function torre(x, cima, w, retardo) {
  let ventanas = '';
  const cols = [x + 8, x + w / 2 - 4, x + w - 16];
  for (let fy = cima + 14; fy < 424; fy += 24) {
    for (const cx of cols) {
      ventanas += `<rect x="${cx}" y="${fy}" width="8" height="11" fill="var(--oceano)" opacity=".5"/>`;
    }
  }
  return `
  <g class="t-alza" style="--retardo:${retardo.toFixed(2)}s">
    <rect x="${x}" y="${cima}" width="${w}" height="${440 - cima}" rx="3"
          fill="var(--espuma)" opacity=".96" stroke="var(--tinta-suave)" stroke-width="2"/>
    <path d="M${x - 4} ${cima} L${x + w + 4} ${cima}" fill="none"
          stroke="var(--tinta-suave)" stroke-width="2.6" stroke-linecap="round"/>
    ${ventanas}
  </g>`;
}

export function relevo() {
  // [x, alto, inclinacion, opacidad]: de pie a la izquierda, cayendo hacia el centro
  const tallos = [
    [96, 58, 0, 0.9], [122, 55, -4, 0.9], [148, 51, 3, 0.88], [174, 47, -6, 0.85],
    [200, 42, 7, 0.82], [226, 36, -13, 0.78], [252, 30, 21, 0.72],
    [278, 24, -34, 0.66], [304, 18, 46, 0.6]
  ];
  const canaveral = tallos.map(([x, h, a, o], k) => cana(x, h, a, 1.0 + k * 0.08, o)).join('');
  const torres = [[560, 340, 52, 1.3], [636, 306, 56, 1.55], [716, 262, 60, 1.8], [800, 200, 64, 2.05]]
    .map(([x, c, w, r]) => torre(x, c, w, r)).join('');

  return `
<svg class="dib dib-relevo" viewBox="0 0 960 540" role="img"
     aria-label="A painted shore between 1980 and 2026: the cane field dries to stubble beside a quiet mill while hotel towers rise, and the falling plantation curve crosses the rising visitor arrivals curve">

  <!-- ============ EL PAISAJE ============ -->
  <rect x="0" y="0" width="960" height="300" fill="var(--cielo)" opacity=".5"/>
  <circle cx="440" cy="110" r="40" fill="var(--acento-calido)" opacity=".28"/>
  <circle cx="440" cy="110" r="24" fill="var(--acento-calido)" opacity=".38"/>
  <!-- cordillera mauka, lejana y cercana -->
  <path d="M0 300 L0 208 Q 90 150 170 212 Q 240 258 330 236 Q 420 214 470 272 L 500 300 Z"
        fill="var(--oceano-profundo)" opacity=".18"/>
  <path d="M0 300 L0 252 Q 80 206 160 258 Q 230 292 290 288 L 300 300 Z"
        fill="var(--verde-wao)" opacity=".4"/>
  <g class="dib-bruma">
    <ellipse cx="640" cy="58" rx="56" ry="15" fill="var(--espuma)" opacity=".9"/>
    <ellipse cx="692" cy="68" rx="34" ry="11" fill="var(--espuma)" opacity=".75"/>
  </g>
  <!-- el llano costero en dos bandas y el mar al pie -->
  <path d="M0 300 L960 300 L960 396 Q 480 384 0 400 Z" fill="var(--lava-3)" opacity=".45"/>
  <path d="M0 400 Q 480 384 960 396 L960 480 L0 480 Z" fill="var(--lava-2)" opacity=".7"/>
  <rect x="0" y="480" width="960" height="60" fill="var(--oceano)" opacity=".85"/>
  <path d="M0 480 h 960" stroke="var(--espuma)" stroke-width="3" opacity=".7"/>
  <path class="t-fluye" ${TRZ} style="--retardo:1.2s; --paso:3.2s"
        d="M30 512 C 180 506, 340 518, 520 510 C 680 505, 820 516, 930 510"
        stroke="var(--espuma)" stroke-width="1.8" opacity=".35"/>

  <!-- ============ IZQUIERDA: el canaveral que se seca ============ -->
  <path d="M74 440 Q 160 400 300 394 Q 410 390 468 420 L 472 440 Z"
        fill="var(--acento-calido)" opacity=".15"/>
  <path d="M104 430 Q 250 414 452 430 M128 420 Q 268 406 430 420"
        fill="none" stroke="var(--tierra-roja)" stroke-width="1.6" opacity=".3"/>
  ${canaveral}
  <path class="t-brote" style="--retardo:1.75s" ${TRZ}
        d="M336 437 l 3 -9 M352 437 l -3 -8 M374 437 l 4 -9 M396 437 l -2 -8 M420 437 l 3 -9"
        stroke="var(--acento-calido)" stroke-width="2" opacity=".55"/>

  <!-- el ingenio, apagado: chimenea sin humo junto al rastrojo -->
  <g class="t-brote" style="--retardo:1.9s">
    <rect x="392" y="404" width="50" height="33" fill="var(--tierra-roja)" opacity=".5"
          stroke="var(--tinta-suave)" stroke-width="1.6"/>
    <path d="M386 404 L417 386 L448 404 Z" fill="var(--tinta-suave)" opacity=".8"/>
    <rect x="432" y="372" width="8" height="24" fill="var(--tinta-suave)" opacity=".9"/>
    <rect x="411" y="420" width="11" height="17" fill="var(--tinta-suave)" opacity=".7"/>
  </g>

  <!-- una palmera en la orilla, entre el rastrojo y los hoteles -->
  <g class="t-brote" style="--retardo:2.3s">
    <path d="M520 478 C 516 460 513 448 505 434" fill="none"
          stroke="var(--tinta-suave)" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M505 434 C 494 426 484 424 474 428 M505 434 C 498 420 500 408 508 398 M505 434 C 512 420 522 412 534 410 M505 434 C 516 428 528 430 538 438 M505 434 C 496 432 486 436 480 444"
          fill="none" stroke="var(--verde-wao)" stroke-width="3" stroke-linecap="round"/>
  </g>

  <!-- ============ DERECHA: los hoteles que se levantan ============ -->
  ${torres}

  <!-- ============ EL DATO: las dos curvas, horizonte doble ============ -->
  <path class="t-trazo" ${TRZ} d="M80 440 L880 440" stroke="var(--tinta-tenue)" stroke-width="1.4" opacity=".6"/>
  <path d="M80 440 l 0 6 M880 440 l 0 6" stroke="var(--tinta-tenue)" stroke-width="1.4" opacity=".6"/>

  <path class="t-trazo" style="--retardo:.3s" ${TRZ}
        d="M80 170 C 240 190, 380 260, 500 318 C 600 364, 740 420, 880 438"
        stroke="var(--verde-wao)" stroke-width="4.5"/>
  <path class="t-trazo" style="--retardo:.9s" ${TRZ}
        d="M80 430 C 220 408, 360 360, 500 318 C 620 280, 760 210, 880 150"
        stroke="var(--acento)" stroke-width="4.5"/>

  <!-- EL CRUCE: rotulo fijo, no emergente -->
  <g class="t-brote" style="--retardo:2.1s">
    <circle cx="500" cy="318" r="9" fill="none" stroke="var(--acento-calido)" stroke-width="2.6"/>
    <path d="M500 307 L500 254" fill="none" stroke="var(--tinta-tenue)" stroke-width="1.4"/>
    <text x="500" y="242" class="dib-titulin" text-anchor="middle" style="font-size:18px">
      No loan. A deed of title, and then an airline.
    </text>
  </g>

  <!-- el avion que llega -->
  <path class="t-fluye" ${TRZ} style="--retardo:2.4s; --paso:1.6s"
        d="M540 92 C 660 74, 764 78, 852 102" stroke="var(--tinta-tenue)" stroke-width="2"/>
  <g class="t-brote" style="--retardo:2.4s">
    <path d="M852 104 L884 109 L852 114 L858 109 Z" fill="var(--tinta-suave)"/>
    <path d="M864 109 L848 96 L858 108 Z M864 110 L848 122 L858 111 Z M854 106 L846 97 L851 108 Z" fill="var(--tinta-suave)"/>
  </g>

  <!-- ============ ROTULOS CON GUIA ============ -->
  <text x="40" y="50" class="dib-mano">The plantation dies. The visitors arrive.</text>

  <g>
    <path d="M150 142 L128 170" fill="none" stroke="var(--tinta-tenue)" stroke-width="1.4"/>
    <text x="156" y="146" class="dib-rotulo" style="fill:var(--verde-wao); font-weight:600">cane and pineapple in production</text>
  </g>
  <g>
    <path d="M848 146 L838 172" fill="none" stroke="var(--tinta-tenue)" stroke-width="1.4"/>
    <text x="856" y="140" class="dib-rotulo" text-anchor="end" style="fill:var(--acento); font-weight:600">visitor arrivals</text>
  </g>

  <text x="80" y="464" class="dib-rotulo">1980</text>
  <text x="880" y="464" class="dib-rotulo" text-anchor="end">2026</text>

  <!-- leyenda de honestidad -->
  <text x="930" y="530" class="dib-rotulo" text-anchor="end" style="opacity:.7">
    Shape of the two series, not a plotted scale: the published figures are not annual.
  </text>
</svg>`;
}
