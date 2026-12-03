// =============================================================================
// lamina 07 · kahakai, la costa que se llena
// -----------------------------------------------------------------------------
// La isometria de bloques por ano se conserva, pero ahora vive en un paisaje
// pintado: cielo con sol, cordillera al fondo, llano, arena, laguna y una
// rompiente cuya espuma camina. Los anos (1962-2019) son los del esquema
// verificado; las alturas y separaciones siguen siendo dibujo, no catastro,
// y la nota de abajo a la derecha lo dice.
// Colores solo por tokens de la paleta; animacion solo con clases de la casa.
// =============================================================================

const T = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';
const GUIA = 'fill="none" stroke="var(--tinta-tenue)" stroke-width="1.4"';

/* Un bloque isometrico de hotel: tres caras separadas por luz, ventanas en
   diagonal y el ano rotulado sobre el techo. (x,y) es el centro de la base. */
function bloque(x, y, w, d, h, anio, retardo) {
  const hw = w / 2, hd = d / 2;
  const bS = [x, y + hd], bE = [x + hw, y], bO = [x - hw, y];
  const tN = [x, y - hd - h], tE = [x + hw, y - h], tS = [x, y + hd - h], tO = [x - hw, y - h];
  const P = (a) => a.map((p) => p.join(',')).join(' ');
  let ventanas = '';
  const filas = Math.max(1, Math.floor(h / 16));
  for (let i = 1; i <= filas; i++) {
    const yy = Math.round(y - (h * i) / (filas + 1));
    ventanas += `<path d="M${x} ${yy + hd} L${x + hw} ${yy}" stroke="var(--acento)" stroke-width="1.2" opacity=".42"/>`;
    ventanas += `<path d="M${x} ${yy + hd} L${x - hw} ${yy}" stroke="var(--acento)" stroke-width="1.2" opacity=".28"/>`;
  }
  return `<g class="t-alza" style="--retardo:${retardo.toFixed(2)}s">
    <polygon points="${P([bS, bE, tE, tS])}" fill="var(--tinta-suave)" opacity=".8"/>
    <polygon points="${P([bS, bO, tO, tS])}" fill="var(--tinta-tenue)" opacity=".62"/>
    <polygon points="${P([tN, tE, tS, tO])}" fill="var(--tinta)" opacity=".92"/>
    <polygon points="${P([bS, bE, tE, tN, tO, bO])}" fill="none" stroke="var(--lava-0)" stroke-width="1.1" opacity=".45"/>
    ${ventanas}
    <text x="${x}" y="${y - hd - h - 10}" class="dib-rotulo" text-anchor="middle">${anio}</text>
  </g>`;
}

/* Una palmera: tronco de tierra roja, cinco frondas y su coco. Coordenadas
   absolutas a proposito: la animacion de t-brote pisa el atributo transform,
   asi que la posicion y la escala van cocidas en el propio trazado. */
function palma(x, y, s, retardo) {
  const n = (v) => (Math.round(v * 10) / 10).toString();
  const tx = n(x + 2 * s), ty = n(y - 48 * s);
  const fronda = (dx1, dy1, dx2, dy2) =>
    `<path d="M${tx} ${ty} q ${n(dx1 * s)} ${n(dy1 * s)} ${n(dx2 * s)} ${n(dy2 * s)}"/>`;
  return `<g class="t-brote" style="--retardo:${retardo.toFixed(2)}s">
    <path d="M${x} ${y} c ${n(-4 * s)} ${n(-18 * s)}, ${n(-2 * s)} ${n(-34 * s)}, ${n(2 * s)} ${n(-48 * s)}"
          ${T} stroke="var(--tierra-roja)" stroke-width="${n(3.6 * s)}"/>
    <g ${T} stroke="var(--verde-wao)" stroke-width="${n(3 * s)}">
      ${fronda(-18, -7, -27, 4)}${fronda(18, -7, 27, 4)}
      ${fronda(-13, -15, -24, -17)}${fronda(13, -15, 24, -17)}
      ${fronda(1, -16, 3, -22)}
    </g>
    <circle cx="${n(x + 1 * s)}" cy="${n(y - 45 * s)}" r="${n(2.6 * s)}" fill="var(--tierra-roja)"/>
  </g>`;
}

export function costaResorts() {
  // Los hitos del esquema original, reescalados al lienzo de 960x540.
  const hitos = [
    { anio: '1962', x: 150, h: 46 },
    { anio: '1971', x: 282, h: 72 },
    { anio: '1988', x: 414, h: 118 },
    { anio: '1991', x: 546, h: 150 },
    { anio: '2005', x: 678, h: 96 },
    { anio: '2019', x: 810, h: 78 }
  ];
  const suelo = 338;
  const edificios = hitos.map((m, i) =>
    bloque(m.x, suelo - i * 5, 84, 46, m.h, m.anio, 1.2 + i * 0.5)).join('');
  const palmas = [
    palma(58, 346, 1.25, 0.35), palma(98, 356, 0.95, 0.5),
    palma(480, 318, 0.8, 0.85), palma(876, 348, 1.1, 0.6), palma(916, 356, 0.85, 0.72)
  ].join('');
  const marcas = hitos.map((m) => `M${m.x} 395 L${m.x} 405`).join(' ');

  return `
<svg class="dib dib-costa" viewBox="0 0 960 540" role="img"
     aria-label="A painted shoreline where hotel blocks rise one after another, by year, among the palms that stood first">

  <!-- ============ EL PAISAJE ============ -->
  <rect x="0" y="0" width="960" height="236" fill="var(--cielo)" opacity=".5"/>

  <!-- el sol, con halo y rayos -->
  <g class="t-brote" style="--retardo:.15s">
    <circle cx="812" cy="86" r="44" fill="var(--acento-calido)" opacity=".22"/>
    <circle cx="812" cy="86" r="24" fill="var(--acento-calido)" opacity=".95"/>
  </g>
  <path class="t-trazo" style="--retardo:.5s" ${T}
        d="M812 50 L812 34 M842 56 L854 44 M848 86 L864 86 M782 56 L770 44 M776 86 L760 86"
        stroke="var(--acento-calido)" stroke-width="2.4" opacity=".55"/>

  <!-- nubes que derivan, y dos aves lejos -->
  <g class="dib-bruma">
    <ellipse cx="250" cy="66" rx="70" ry="16" fill="var(--espuma)" opacity=".9"/>
    <ellipse cx="316" cy="78" rx="44" ry="12" fill="var(--espuma)" opacity=".7"/>
  </g>
  <g class="dib-bruma" style="opacity:.6">
    <ellipse cx="588" cy="54" rx="38" ry="10" fill="var(--espuma)"/>
  </g>
  <path class="t-trazo" style="--retardo:1.6s" ${T} d="M632 118 q 8 -8 16 0 M656 110 q 8 -8 16 0"
        stroke="var(--tinta-suave)" stroke-width="2" opacity=".6"/>

  <!-- cordillera lejana y cercana: el interior que queda a la espalda -->
  <path d="M0 180 Q 110 96 220 146 Q 320 180 430 152 Q 560 120 680 162 Q 800 192 960 168 L960 236 L0 236 Z"
        fill="var(--oceano-profundo)" opacity=".25"/>
  <path d="M0 212 Q 150 134 300 182 Q 430 216 580 196 Q 740 174 960 214 L960 240 L0 240 Z"
        fill="var(--verde-wao)" opacity=".5"/>

  <!-- el llano costero, la arena y el agua por bandas -->
  <path d="M0 232 L960 232 L960 354 Q 700 346 480 352 Q 240 358 0 350 Z" fill="var(--lava-3)" opacity=".7"/>
  <path d="M0 350 Q 240 358 480 352 Q 700 346 960 354 L960 430 L0 430 Z" fill="var(--lava-2)" opacity=".85"/>
  <path d="M24 408 Q 250 400 480 406 T 940 404" ${T} stroke="var(--espuma)" stroke-width="5" opacity=".3"/>
  <path d="M0 420 Q 160 412 320 420 T 640 420 T 960 420 L960 476 L0 476 Z" fill="var(--laguna)" opacity=".8"/>
  <path d="M0 472 L960 472 L960 514 L0 514 Z" fill="var(--oceano)" opacity=".85"/>
  <path d="M0 510 L960 510 L960 540 L0 540 Z" fill="var(--oceano-profundo)" opacity=".9"/>

  <!-- ============ EL AGUA VIVA ============ -->
  <path d="M0 420 Q 160 412 320 420 T 640 420 T 960 420" ${T} stroke="var(--espuma)" stroke-width="3" opacity=".7"/>
  <path class="t-fluye" ${T} style="--retardo:1.1s; --paso:2.6s"
        d="M0 420 Q 160 412 320 420 T 640 420 T 960 420" stroke="var(--espuma)" stroke-width="2.4"/>
  <path d="M0 472 Q 160 464 320 472 T 640 472 T 960 468" ${T} stroke="var(--oceano-profundo)" stroke-width="9" opacity=".45"/>
  <path class="t-fluye" ${T} style="--retardo:.5s; --paso:1.4s"
        d="M0 472 Q 160 464 320 472 T 640 472 T 960 468" stroke="var(--espuma)" stroke-width="4"/>
  <path class="t-fluye" ${T} style="--retardo:.9s; --paso:2.2s"
        d="M0 508 Q 240 502 480 508 T 960 506" stroke="var(--espuma)" stroke-width="2.6" opacity=".65"/>
  <path class="t-trazo" style="--retardo:.4s" ${T} d="M120 436 q 30 -8 60 0" stroke="var(--espuma)" stroke-width="1.8" opacity=".5"/>
  <path class="t-trazo" style="--retardo:.6s" ${T} d="M430 444 q 30 -8 60 0" stroke="var(--espuma)" stroke-width="1.8" opacity=".5"/>
  <path class="t-trazo" style="--retardo:.8s" ${T} d="M700 438 q 30 -8 60 0" stroke="var(--espuma)" stroke-width="1.8" opacity=".5"/>

  <!-- ============ LO QUE HABIA: palmas y una canoa ============ -->
  ${palmas}
  <g class="t-brote" style="--retardo:2.1s">
    <path d="M108 492 C 126 501, 158 501, 176 492 L168 486 L116 486 Z" fill="var(--tinta)" opacity=".9"/>
    <circle cx="142" cy="477" r="4" fill="var(--tinta)"/>
    <path d="M142 481 L142 488 M136 480 L148 492" ${T} stroke="var(--tinta)" stroke-width="2"/>
    <path d="M120 490 L104 499 M160 490 L144 499 M96 500 q 28 8 56 0" ${T} stroke="var(--tinta)" stroke-width="2.4" opacity=".85"/>
  </g>

  <!-- ============ LO QUE SE CONSTRUYE, ANO A ANO ============ -->
  ${edificios}

  <!-- la regla del tiempo, con sus marcas y su flecha -->
  <path class="t-trazo" style="--retardo:.9s" ${T} d="M150 400 L826 400" stroke="var(--tinta-tenue)" stroke-width="1.4" opacity=".55"/>
  <path class="t-trazo" style="--retardo:1.1s" ${T} d="${marcas}" stroke="var(--tinta-tenue)" stroke-width="1.4" opacity=".55"/>
  <path class="t-trazo" style="--retardo:1.6s" ${T} d="M826 400 L844 400 M832 394 L844 400 L832 406" stroke="var(--tinta-tenue)" stroke-width="1.4" opacity=".7"/>

  <!-- ============ ROTULOS CON GUIA ============ -->
  <text x="40" y="52" class="dib-mano">The coast fills in, year by year.</text>

  <g>
    <path d="M60 246 L58 272" ${GUIA}/>
    <text x="36" y="240" class="dib-rotulo">what stood here first</text>
  </g>
  <g>
    <path d="M356 126 L410 180" ${GUIA}/>
    <text x="214" y="120" class="dib-rotulo">hotel blocks, one after another</text>
  </g>
  <g>
    <path d="M240 444 L240 424" ${GUIA}/>
    <text x="240" y="460" class="dib-rotulo" text-anchor="middle">kahakai · the shore</text>
  </g>

  <!-- leyenda de honestidad -->
  <text x="932" y="530" class="dib-rotulo" text-anchor="end" style="opacity:.7; fill:var(--espuma)">
    Drawn as a scheme, not a cadastre; only the years are data.
  </text>
</svg>`;
}
