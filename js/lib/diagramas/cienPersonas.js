// =============================================================================
// cienPersonas v2 - lamina pintada para 03 makaainana (cien personas)
// -----------------------------------------------------------------------------
// Cien figuritas de pie, en filas por grupo, sobre una estera lauhala tendida
// en la costa: cielo, cordillera, mar y dos palmeras encuadran la cuenta.
// Cada fila lleva su cifra exacta del dossier con rotulo y linea guia; la
// linea discontinua marca la mitad, y la animacion levanta primero a la
// gente y despues dibuja la linea que ninguna fila alcanza. Colores solo por
// tokens; movimiento solo por clases del proyecto (t-brote, t-trazo,
// t-fluye, dib-bruma). Mismos hechos que la version anterior: nada nuevo.
// =============================================================================

const TRAZO = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';

/** Una persona en dos trazos: cuerpo grueso + cabeza. (x,y) son los pies. */
function persona(x, y, color, retardo) {
  return `
  <g class="t-brote" style="--retardo:${retardo.toFixed(2)}s">
    <path d="M${x} ${y} L${x} ${y - 11}" fill="none" stroke="${color}" stroke-width="4.8" stroke-linecap="round"/>
    <circle cx="${x}" cy="${y - 17.2}" r="3.4" fill="${color}"/>
  </g>`;
}

/** Una palmera de cartel: tronco curvo, seis frondas y dos cocos. */
function palma(x, y, esc, voltear, retardo) {
  const sx = voltear ? -esc : esc;
  return `
  <g class="t-brote" style="--retardo:${retardo.toFixed(2)}s" transform="translate(${x} ${y}) scale(${sx} ${esc})">
    <path d="M0 0 C 4 -40 2 -80 14 -112" ${TRAZO} stroke="var(--tinta-suave)" stroke-width="5"/>
    <g ${TRAZO} stroke="var(--verde-wao)" stroke-width="3.6">
      <path d="M14 -112 C 2 -128 -18 -134 -38 -130"/>
      <path d="M14 -112 C 6 -132 -6 -142 -24 -146"/>
      <path d="M14 -112 C 18 -134 30 -142 48 -144"/>
      <path d="M14 -112 C 28 -128 44 -132 62 -126"/>
      <path d="M14 -112 C 22 -118 40 -116 54 -106"/>
      <path d="M14 -112 C 4 -116 -12 -112 -26 -102"/>
    </g>
    <circle cx="12" cy="-109" r="4" fill="var(--tierra-roja)"/>
    <circle cx="20" cy="-106" r="4" fill="var(--tierra-roja)"/>
  </g>`;
}

export function cienPersonas() {
  // Proporciones redondeadas a personas enteras sobre 100, segun el dossier.
  // Cifras, nombres y colores identicos a la version anterior: son los hechos.
  const grupos = [
    { n: 37, c: 'var(--isla-oahu)',      t: 'Asian alone' },
    { n: 25, c: 'var(--isla-niihau)',    t: 'White alone' },
    { n: 25, c: 'var(--isla-maui)',      t: 'Two or more races' },
    { n: 11, c: 'var(--isla-kauai)',     t: 'Native Hawaiian / Pacific Islander alone' },
    { n: 2,  c: 'var(--isla-kahoolawe)', t: 'other' }
  ];

  // Una fila por grupo; al final de cada fila, su cifra-leyenda con guia.
  let filas = '';
  grupos.forEach((g, gi) => {
    const y = 312 + gi * 42, base = 0.5 + gi * 0.28;
    for (let k = 0; k < g.n; k++) filas += persona(96 + k * 14.5, y, g.c, base + k * 0.015);
    const fin = 96 + (g.n - 1) * 14.5;
    filas += `
  <g class="t-brote" style="--retardo:${(base + g.n * 0.015 + 0.25).toFixed(2)}s">
    <path d="M${fin + 7} ${y - 7} L${fin + 16} ${y - 7}" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="${fin + 21}" y="${y - 3}" class="dib-rotulo">${g.n} · ${g.t}</text>
  </g>`;
  });

  // El tejido de la estera: bandas horizontales trenzadas y cintas verticales.
  let tejido = '';
  for (let f = 0; f < 11; f++) {
    tejido += `<path d="M76 ${286 + f * 20} H 888" fill="none" stroke="var(--tierra-roja)" stroke-width="9" opacity=".08" stroke-dasharray="26 26" stroke-dashoffset="${f % 2 ? 26 : 0}"/>`;
  }
  for (let v = 0; v < 17; v++) {
    tejido += `<path d="M${100 + v * 48} 280 V 500" fill="none" stroke="var(--tierra-roja)" stroke-width="12" opacity=".05"/>`;
  }

  return `
<svg class="dib dib-cien" viewBox="0 0 960 540" role="img"
     aria-label="One hundred painted figures standing in rows on a woven mat by the shore; a dashed half line shows that no group reaches it">

  <!-- ============ EL PAISAJE ============ -->
  <!-- cielo, sol y nube a la deriva -->
  <rect x="0" y="0" width="960" height="196" fill="var(--cielo)" opacity=".5"/>
  <circle class="t-brote" cx="764" cy="64" r="30" fill="var(--acento-calido)" opacity=".4"/>
  <g class="dib-bruma">
    <ellipse cx="560" cy="52" rx="74" ry="16" fill="var(--espuma)" opacity=".9"/>
    <ellipse cx="614" cy="66" rx="46" ry="12" fill="var(--espuma)" opacity=".72"/>
  </g>
  <!-- cordillera lejana y cercana, apoyadas en el horizonte -->
  <path d="M0 196 Q 110 84 210 150 Q 268 186 330 150 Q 420 96 520 196 Z" fill="var(--oceano-profundo)" opacity=".22"/>
  <path d="M0 196 Q 150 108 280 170 Q 340 192 420 196 Z" fill="var(--verde-wao)" opacity=".5"/>
  <!-- el mar, con su espuma que deriva, y la orilla -->
  <rect x="0" y="196" width="960" height="56" fill="var(--oceano)" opacity=".8"/>
  <path class="t-fluye" ${TRAZO} style="--retardo:.4s; --paso:3.2s" d="M0 226 H 960" stroke="var(--espuma)" stroke-width="2.2" opacity=".55"/>
  <path d="M0 252 H 960" stroke="var(--espuma)" stroke-width="3" opacity=".8"/>
  <rect x="0" y="252" width="960" height="288" fill="var(--lava-2)" opacity=".85"/>
  <rect x="0" y="252" width="960" height="16" fill="var(--lava-3)" opacity=".6"/>
  ${palma(46, 268, 1.2, false, 0.2)}
  ${palma(916, 266, 1.05, true, 0.35)}

  <!-- ============ LA ESTERA Y LAS CIEN PERSONAS ============ -->
  <g class="t-brote" style="--retardo:.15s">
    <rect x="64" y="272" width="836" height="236" rx="12" fill="var(--acento-calido)" opacity=".18"/>
    ${tejido}
    <rect x="64" y="272" width="836" height="236" rx="12" fill="none" stroke="var(--tierra-roja)" stroke-width="2.6" opacity=".8"/>
    <rect x="74" y="282" width="816" height="216" rx="8" fill="none" stroke="var(--tierra-roja)" stroke-width="1.3" stroke-dasharray="3 7" opacity=".5"/>
  </g>
  ${filas}

  <!-- LA MITAD: la linea que nadie cruza, y el lado de la estera que queda vacio -->
  <rect class="t-brote" style="--retardo:2.45s" x="814" y="274" width="84" height="232" fill="var(--alerta)" opacity=".06"/>
  <path class="t-trazo" style="--retardo:2.3s" ${TRAZO} d="M814 268 V 512" stroke="var(--alerta)" stroke-width="2.4" stroke-dasharray="10 7"/>
  <g class="t-brote" style="--retardo:2.55s">
    <path d="M810 262 L814 270" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="806" y="266" class="dib-rotulo" text-anchor="end" style="fill:var(--alerta)">half, no group reaches this line</text>
  </g>

  <!-- la comunidad que cambia segun como se pregunte, anclada a su fila -->
  <g class="t-brote" style="--retardo:2.75s">
    <path d="M570 418 C 460 448, 345 452, 250 440" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="578" y="414" class="dib-rotulo">the same community is 11 or 27,</text>
    <text x="578" y="432" class="dib-rotulo">depending on how you ask</text>
  </g>

  <!-- ============ ROTULOS ============ -->
  <text x="40" y="48" class="dib-mano">No group is a majority.</text>
  <text x="42" y="82" class="dib-titulin">The whole population, scaled to one hundred people on one lauhala mat.</text>

  <!-- leyenda de honestidad -->
  <text x="930" y="530" class="dib-rotulo" text-anchor="end" style="opacity:.7">
    Schematic, rounded to whole people out of 100.
  </text>
</svg>`;
}
