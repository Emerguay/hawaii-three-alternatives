// =============================================================================
// kahoolawe(), lamina 11: la reserva de Kahoʻolawe y lo que sigue sin limpiar.
// Atlas de dia visto desde lo alto: isla de ceniza con trama fina y crater,
// anillo de dos millas como espuma discontinua que camina alrededor, la zona
// nunca limpiada en rayado de --alerta (trama, no relleno) y la casilla de
// transferencia vacia y punteada. Solo tokens var(--*); el movimiento lo ponen
// las clases del proyecto (t-trazo / t-brote / t-fluye / dib-bruma).
// =============================================================================

export function kahoolawe() {
  const T = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';

  // contorno de la isla en planta y recorte de la zona sin limpiar (se reusan)
  const islaD = 'M 284 332 C 292 304, 340 272, 414 260 C 492 248, 582 256, 636 286 C 668 304, 672 332, 648 354 C 616 382, 544 400, 470 402 C 398 404, 330 390, 300 366 C 284 354, 278 344, 284 332 Z';
  const zonaD = 'M 508 262 C 568 256, 616 268, 644 290 C 666 308, 664 336, 640 356 C 612 378, 560 390, 516 392 C 528 350, 526 304, 508 262 Z';
  const anilloD = 'M 140 330 A 330 150 0 1 1 800 330 A 330 150 0 1 1 140 330';

  // olas sueltas repartidas por el mar: [x, y, paso]
  const olas = [[84, 184, 1.3], [520, 148, 1.9], [858, 238, 1.5], [162, 342, 2.2], [420, 506, 1.7], [876, 470, 1.4]].map((o, i) => `
  <path class="t-fluye" ${T} style="--retardo:${(0.9 + i * 0.18).toFixed(2)}s; --paso:${o[2]}s"
        d="M${o[0]} ${o[1]} q 22 -9 44 0 q 22 9 44 0"
        stroke="var(--espuma)" stroke-width="2.6" opacity=".7"/>`).join('');

  // carcavas de erosion en la ladera sur: la tierra roja que se va al mar
  const surcos = [[348, 344], [394, 356], [442, 362], [492, 364], [540, 356]].map((s, i) => `
  <path class="t-trazo" ${T} style="--retardo:${(1.0 + i * 0.08).toFixed(2)}s"
        d="M${s[0]} ${s[1]} q 3 14 -2 26" stroke="var(--tierra-roja)" stroke-width="1.5" opacity=".65"/>`).join('');

  return `
<svg class="dib dib-alt" viewBox="0 0 960 540" role="img"
     aria-label="Kahoʻolawe seen from above: an ash-painted island inside a dashed two-mile ring of foam, a hatched area that was never cleared, and an empty dotted box for the transfer that is still pending">

  <defs>
    <!-- trama fina de ceniza para la piel de la isla -->
    <pattern id="kahoCeniza" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(44)">
      <path d="M 0 0 L 0 7" stroke="var(--lava-4)" stroke-width="0.8" opacity=".5"/>
    </pattern>
    <!-- rayado de alerta: la herida se dibuja, no se pinta de plano -->
    <pattern id="kahoAlerta" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-36)">
      <path d="M 0 0 L 0 9" stroke="var(--alerta)" stroke-width="2" opacity=".9"/>
    </pattern>
  </defs>

  <!-- ============ EL PAISAJE: manana clara sobre mar abierto ============ -->
  <rect x="0" y="0" width="960" height="120" fill="var(--cielo)" opacity=".55"/>
  <g class="t-brote" style="--retardo:.1s">
    <circle cx="886" cy="56" r="22" fill="var(--acento-calido)" opacity=".9"/>
    <circle cx="886" cy="56" r="31" fill="none" stroke="var(--acento-calido)" stroke-width="2" opacity=".35"/>
  </g>
  <g class="dib-bruma">
    <ellipse cx="712" cy="82" rx="64" ry="14" fill="var(--espuma)" opacity=".85"/>
    <ellipse cx="774" cy="94" rx="44" ry="11" fill="var(--espuma)" opacity=".7"/>
  </g>
  <!-- siluetas vecinas en el horizonte, sin nombre -->
  <path d="M 560 120 L 598 108 L 638 120 Z" fill="var(--oceano-profundo)" opacity=".28"/>
  <path d="M 648 120 L 696 100 L 762 93 L 828 106 L 868 120 Z" fill="var(--oceano-profundo)" opacity=".38"/>
  <!-- el mar por bandas planas -->
  <rect x="0" y="120" width="960" height="420" fill="var(--oceano)" opacity=".85"/>
  <rect x="0" y="120" width="960" height="84" fill="var(--oceano-profundo)" opacity=".35"/>
  <path d="M0 120 h 960" stroke="var(--espuma)" stroke-width="3" opacity=".7"/>

  <!-- ============ EL MECANISMO: anillo, isla, herida, casilla ============ -->
  <!-- el agua de la reserva, un grado mas clara que el mar abierto -->
  <ellipse cx="470" cy="330" rx="330" ry="150" fill="var(--laguna)" opacity=".3"/>

  <!-- el anillo de dos millas: banda suave + espuma en guiones que caminan -->
  <path class="t-trazo" ${T} style="--retardo:.4s"
        d="${anilloD}" stroke="var(--espuma)" stroke-width="7" opacity=".3"/>
  <path class="t-fluye" ${T} style="--retardo:.8s; --paso:1.8s"
        d="${anilloD}" stroke="var(--espuma)" stroke-width="3.2"/>

  <!-- sombra de bajio y la isla vista desde arriba -->
  <ellipse cx="488" cy="348" rx="208" ry="84" fill="var(--oceano-profundo)" opacity=".3"/>
  <g class="t-brote" style="--retardo:.5s">
    <path d="${islaD}" fill="var(--isla-kahoolawe)" stroke="var(--tinta)" stroke-width="2.4"/>
    <!-- piel de ceniza: trama fina sobre toda la isla -->
    <path d="${islaD}" fill="url(#kahoCeniza)" opacity=".5"/>
    <!-- la silla de tierra roja, pelada por el viento -->
    <path d="M 342 300 C 378 282, 428 276, 462 282 C 452 304, 448 322, 452 338 C 414 338, 372 328, 348 316 Z"
          fill="var(--tierra-roja)" opacity=".4"/>
    <!-- el crater de la cumbre -->
    <ellipse cx="474" cy="296" rx="38" ry="17" fill="var(--lava-2)" opacity=".8"
             stroke="var(--tinta-suave)" stroke-width="1.6"/>
    <ellipse cx="474" cy="298" rx="19" ry="8" fill="var(--lava-4)" opacity=".85"/>
  </g>
  ${surcos}

  <!-- lo nunca limpiado: rayado de alerta sobre velo minimo -->
  <g class="t-brote" style="--retardo:1.3s">
    <path d="${zonaD}" fill="var(--alerta)" opacity=".12"/>
    <path d="${zonaD}" fill="url(#kahoAlerta)" stroke="var(--alerta)" stroke-width="2.2"/>
  </g>
  ${olas}

  <!-- ============ ROTULOS CON GUIA ============ -->
  <text x="40" y="58" class="dib-mano">The reserve is the island and two miles of sea.</text>

  <g>
    <path d="M 262 222 L 316 272" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="218" y="216" class="dib-rotulo" text-anchor="middle" style="font-weight:600">Kahoʻolawe</text>
  </g>
  <g>
    <path d="M 812 166 L 736 232" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="926" y="158" class="dib-rotulo" text-anchor="end">two miles seaward · HRS ch. 6K</text>
  </g>
  <g class="t-brote" style="--retardo:1.7s">
    <path d="M 822 322 L 658 316" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="882" y="312" class="dib-titulin" text-anchor="middle"
          style="font-size:21px; fill:var(--alerta)">6,692 acres</text>
    <text x="882" y="332" class="dib-rotulo" text-anchor="middle">never cleared</text>
  </g>

  <!-- la casilla que falta: un papel en blanco con su recuadro sin marcar -->
  <g class="t-brote" style="--retardo:2.2s">
    <rect x="44" y="448" width="380" height="56" rx="9" fill="var(--espuma)" opacity=".35"/>
    <rect x="44" y="448" width="380" height="56" rx="9" fill="none"
          stroke="var(--acento-calido)" stroke-width="2.4" stroke-dasharray="2 8" stroke-linecap="round"/>
    <rect x="62" y="464" width="24" height="24" rx="5" fill="none"
          stroke="var(--acento-calido)" stroke-width="2" stroke-dasharray="2 7" stroke-linecap="round"/>
    <text x="100" y="482" class="dib-rotulo" style="fill:var(--acento-calido)">transfer to the sovereign entity: pending</text>
  </g>

  <!-- leyenda de honestidad -->
  <text x="930" y="526" class="dib-rotulo" text-anchor="end" style="opacity:.7">
    Island shape, zones and ring are schematic, not a survey.
  </text>
</svg>`;
}
