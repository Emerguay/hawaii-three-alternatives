// =============================================================================
// js/lib/dibujos2.js
// -----------------------------------------------------------------------------
// Las laminas que faltaban. Mismo contrato que dibujos.js: cada funcion
// devuelve SVG, los colores salen de los tokens y el movimiento lo ponen las
// clases t-trazo / t-brote / t-alza, que anima 08-dibujos.css y 09-lamina.css.
//
// Regla de la casa: un dibujo solo afirma lo que el dossier sostiene. Donde la
// cifra no esta verificada, la figura se queda sin eje o sin numero y lo dice.
// =============================================================================

// LAMINAS PINTADAS v2 (oct-2026): cada una vive en js/lib/diagramas/ y aqui
// solo se reexporta, para que seccion.js no cambie ni una linea. Las
// versiones de alambre quedan renombradas *V1 como historial, sin exportar.
import { cadena } from './diagramas/cadena.js';
import { dosTercios } from './diagramas/dosTercios.js';
import { cienPersonas } from './diagramas/cienPersonas.js';
import { relevo } from './diagramas/relevo.js';
import { quienDecide } from './diagramas/quienDecide.js';
import { haena } from './diagramas/haena.js';
import { kahoolawe } from './diagramas/kahoolawe.js';
import { molokai } from './diagramas/molokai.js';
import { kuleana } from './diagramas/kuleana.js';

export { cadena, dosTercios, cienPersonas, relevo, quienDecide, haena, kahoolawe, molokai, kuleana };

const T = 'fill="none" stroke-linecap="round" stroke-linejoin="round"';

/* ===========================================================================
   1 · KAI  ·  la cadena y el punto caliente
   Las islas envejecen hacia el noroeste porque la placa se mueve sobre un
   penacho fijo. Se dibujan de la mas vieja a la mas joven, y la ultima se
   queda encendida: es la que todavia esta creciendo.
   =========================================================================== */
function cadenaV1() {
  const islas = [
    { x: 70,  y: 118, r: 11, n: 'Kure' },
    { x: 130, y: 132, r: 9,  n: '' },
    { x: 190, y: 146, r: 13, n: '' },
    { x: 252, y: 160, r: 10, n: '' },
    { x: 318, y: 176, r: 18, n: 'Kauaʻi' },
    { x: 374, y: 190, r: 16, n: 'Oʻahu' },
    { x: 428, y: 204, r: 21, n: 'Maui' },
    { x: 492, y: 222, r: 30, n: 'Hawaiʻi' }
  ];
  const pts = islas.map((i, k) => `
    <g class="t-brote" style="--retardo:${(0.3 + k * 0.16).toFixed(2)}s">
      <ellipse cx="${i.x}" cy="${i.y}" rx="${i.r}" ry="${i.r * 0.62}"
               fill="var(--verde-wao)" opacity="${(0.68 + k * 0.04).toFixed(2)}"
               stroke="var(--espuma)" stroke-width=".8" stroke-opacity=".35"/>
      ${i.n ? `<text x="${i.x}" y="${i.y - i.r * 0.62 - 7}" class="dib-rotulo" text-anchor="middle">${i.n}</text>` : ''}
    </g>`).join('');

  return `
<svg class="dib dib-cadena" viewBox="0 0 600 310" role="img"
     aria-label="The island chain ageing to the north-west over a fixed hotspot">
  <path d="M0 250 Q 150 238, 300 250 T 600 250 L600 310 L0 310 Z" fill="var(--oceano-profundo)" opacity=".85"/>

  <!-- la direccion de la placa -->
  <path class="t-trazo" ${T} d="M540 72 L96 72" stroke="var(--tinta-tenue)" stroke-width="1.6" opacity=".5"/>
  <path class="t-trazo" style="--retardo:.2s" ${T} d="M110 66 L96 72 L110 78" stroke="var(--tinta-tenue)" stroke-width="1.6" opacity=".5"/>
  <text x="318" y="60" class="dib-rotulo" text-anchor="middle">the plate moves north-west</text>

  ${pts}

  <!-- EL PUNTO CALIENTE: fijo, debajo de la isla mas joven -->
  <g class="t-brote" style="--retardo:1.7s">
    <ellipse cx="492" cy="268" rx="34" ry="13" fill="var(--acento)" opacity=".28"/>
    <ellipse cx="492" cy="262" rx="18" ry="8" fill="var(--acento-calido)" opacity=".7"/>
    <path ${T} d="M492 258 L492 240" stroke="var(--acento-calido)" stroke-width="3" opacity=".8"/>
    <text x="492" y="292" class="dib-rotulo" text-anchor="middle">the hotspot stays</text>
  </g>

  <text x="70" y="248" class="dib-rotulo" text-anchor="middle">older</text>
  <text x="520" y="248" class="dib-rotulo" text-anchor="middle">younger</text>
</svg>`;
}

/* ===========================================================================
   2 · LĀHUI  ·  los dos tercios que nunca llegaron
   El tratado de anexion de 1897 no alcanzo la mayoria de dos tercios que exige
   la Constitucion, asi que se recurrio a una resolucion conjunta ordinaria.
   La barra sube y se para debajo de la linea: la animacion es lo que NO paso.
   =========================================================================== */
function dosTerciosV1() {
  return `
<svg class="dib dib-votos" viewBox="0 0 600 320" role="img"
     aria-label="A bar that rises and stops below the two-thirds threshold">
  <!-- la linea del umbral, dibujada primero: el liston esta puesto de antemano -->
  <path class="t-trazo" ${T} d="M60 104 L540 104" stroke="var(--alerta)"
        stroke-width="2.4" stroke-dasharray="10 7"/>
  <text x="548" y="99" class="dib-rotulo" text-anchor="end"
        style="fill:var(--alerta)">two-thirds required by the Constitution</text>

  <!-- la barra que se queda corta -->
  <g class="t-alza" style="--retardo:.9s">
    <rect x="150" y="168" width="130" height="104" rx="4" fill="var(--tinta-suave)" opacity=".8"/>
  </g>
  <text x="215" y="292" class="dib-rotulo" text-anchor="middle">votes for the 1897 treaty</text>

  <!-- y la via que si se uso -->
  <g class="t-alza" style="--retardo:1.9s">
    <rect x="360" y="132" width="130" height="140" rx="4" fill="var(--acento)" opacity=".72"/>
  </g>
  <text x="425" y="292" class="dib-rotulo" text-anchor="middle">simple majority · joint resolution, 1898</text>

  <path class="t-trazo" ${T} style="--retardo:2.6s" d="M60 272 L540 272"
        stroke="var(--tinta-tenue)" stroke-width="1.4" opacity=".6"/>

  <text x="300" y="40" class="dib-titulin" text-anchor="middle">The threshold was never crossed.</text>
</svg>`;
}

/* ===========================================================================
   3 · MAKAʻĀINANA  ·  cien personas y una despensa
   Cien figuras: ninguna mayoria llega a la mitad. Y al lado, el plato.
   =========================================================================== */
function cienPersonasV1() {
  // Proporciones redondeadas a personas enteras sobre 100, segun el dossier.
  const grupos = [
    { n: 37, c: 'var(--isla-oahu)',   t: 'Asian alone' },
    { n: 25, c: 'var(--isla-niihau)', t: 'White alone' },
    { n: 25, c: 'var(--isla-maui)',   t: 'Two or more races' },
    { n: 11, c: 'var(--isla-kauai)',  t: 'Native Hawaiian / Pacific Islander alone' },
    { n: 2,  c: 'var(--isla-kahoolawe)', t: 'other' }
  ];
  let i = 0, celdas = '';
  grupos.forEach((g, gi) => {
    for (let k = 0; k < g.n && i < 100; k++, i++) {
      const col = i % 20, fila = Math.floor(i / 20);
      celdas += `<circle class="t-brote" style="--retardo:${(0.2 + i * 0.012).toFixed(2)}s"
        cx="${30 + col * 17}" cy="${70 + fila * 19}" r="6" fill="${g.c}" opacity=".85"/>`;
    }
  });
  const leyenda = grupos.map((g, k) =>
    `<g class="t-brote" style="--retardo:${(1.6 + k * 0.12).toFixed(2)}s">
       <circle cx="34" cy="${210 + k * 20}" r="6" fill="${g.c}"/>
       <text x="48" y="${214 + k * 20}" class="dib-rotulo">${g.n} · ${g.t}</text>
     </g>`).join('');

  return `
<svg class="dib dib-cien" viewBox="0 0 600 320" role="img"
     aria-label="One hundred figures: no group reaches half">
  <text x="30" y="40" class="dib-titulin">No group is a majority.</text>
  ${celdas}
  ${leyenda}
  <text x="30" y="310" class="dib-rotulo" style="opacity:.7">
    Rounded to whole people out of 100 · the same community is 11 or 27 depending on how you ask
  </text>
</svg>`;
}

/* ===========================================================================
   5 · WAO KANAKA  ·  el relevo
   Una curva cae a cero y otra sube. Se cruzan, y el cruce se rotula fijo.
   Sin numeros en los ejes: la serie real no es anual y no se puede dibujar
   como si lo fuera.
   =========================================================================== */
function relevoV1() {
  return `
<svg class="dib dib-relevo" viewBox="0 0 600 310" role="img"
     aria-label="Plantation acreage falling to zero while visitor arrivals rise">
  <path class="t-trazo" ${T} d="M60 260 L545 260" stroke="var(--tinta-tenue)" stroke-width="1.4" opacity=".6"/>

  <!-- la plantacion que muere -->
  <path class="t-trazo" style="--retardo:.3s" ${T}
        d="M60 92 C 160 104, 250 150, 330 196 C 400 236, 460 256, 520 259"
        stroke="var(--verde-wao)" stroke-width="4"/>
  <text x="66" y="80" class="dib-rotulo" style="fill:var(--verde-wao)">cane and pineapple in production</text>

  <!-- el turismo que sube -->
  <path class="t-trazo" style="--retardo:.9s" ${T}
        d="M60 254 C 150 240, 230 206, 300 172 C 380 134, 460 104, 540 86"
        stroke="var(--acento)" stroke-width="4"/>
  <text x="540" y="74" class="dib-rotulo" text-anchor="end" style="fill:var(--acento)">visitor arrivals</text>

  <!-- EL CRUCE: rotulo fijo, no emergente -->
  <g class="t-brote" style="--retardo:2.1s">
    <circle cx="315" cy="184" r="8" fill="none" stroke="var(--acento-calido)" stroke-width="2.6"/>
    <path ${T} d="M315 176 L315 132" stroke="var(--acento-calido)" stroke-width="1.6" opacity=".7"/>
    <text x="315" y="124" class="dib-titulin" text-anchor="middle" style="font-size:17px">
      No loan. A deed of title, and then an airline.
    </text>
  </g>

  <text x="60" y="284" class="dib-rotulo">1980</text>
  <text x="540" y="284" class="dib-rotulo" text-anchor="end">2026</text>
  <text x="300" y="302" class="dib-rotulo" text-anchor="middle" style="opacity:.65">
    Shape of the two series, not a plotted scale: the published figures are not annual.
  </text>
</svg>`;
}

/* ===========================================================================
   6 · KONOHIKI  ·  quien decide sobre que
   Cuatro recursos abajo. Arriba, los que mandan. El grosor es una codificacion
   del grupo y la leyenda lo dice: no es una medicion.
   =========================================================================== */
function quienDecideV1() {
  const recursos = [
    { x: 110, t: 'land' }, { x: 250, t: 'water' },
    { x: 390, t: 'zoning' }, { x: 520, t: 'military ground' }
  ];
  const actores = [
    { x: 120, t: 'landowners', g: 9,  c: 'var(--acento)' },
    { x: 300, t: 'the State',  g: 5,  c: 'var(--isla-oahu)' },
    { x: 480, t: 'the federal government', g: 8, c: 'var(--isla-kahoolawe)' }
  ];
  const lazos = [
    [0, 0, 9], [0, 2, 7], [1, 1, 5], [1, 2, 6], [2, 3, 10], [2, 0, 4]
  ];
  const hilos = lazos.map(([a, r, w], k) =>
    `<path class="t-trazo" style="--retardo:${(0.6 + k * 0.18).toFixed(2)}s" ${T}
       d="M${actores[a].x} 104 C ${actores[a].x} 170, ${recursos[r].x} 150, ${recursos[r].x} 214"
       stroke="${actores[a].c}" stroke-width="${w}" opacity=".5"/>`).join('');

  return `
<svg class="dib dib-decide" viewBox="0 0 600 320" role="img"
     aria-label="Who decides over land, water, zoning and military ground">
  <text x="300" y="34" class="dib-titulin" text-anchor="middle">There is no IMF here. Someone else sets the terms.</text>
  ${hilos}
  ${actores.map((a, k) => `
    <g class="t-brote" style="--retardo:${(0.2 + k * 0.14).toFixed(2)}s">
      <rect x="${a.x - 74}" y="68" width="148" height="34" rx="17" fill="${a.c}" opacity=".22"
            stroke="${a.c}" stroke-width="1.6"/>
      <text x="${a.x}" y="90" class="dib-rotulo" text-anchor="middle">${a.t}</text>
    </g>`).join('')}
  ${recursos.map((r, k) => `
    <g class="t-brote" style="--retardo:${(1.5 + k * 0.12).toFixed(2)}s">
      <rect x="${r.x - 56}" y="214" width="112" height="32" rx="6" fill="var(--lava-3)"
            stroke="var(--borde)" stroke-width="1"/>
      <text x="${r.x}" y="235" class="dib-rotulo" text-anchor="middle">${r.t}</text>
    </g>`).join('')}
  <text x="300" y="296" class="dib-rotulo" text-anchor="middle" style="opacity:.7">
    Thickness is our own qualitative coding from cited files. It is not a measurement.
  </text>
</svg>`;
}

/* ===========================================================================
   8 · WAI  ·  el agua que se va por otro lado
   ---------------------------------------------------------------------------
   V2, EL EJEMPLAR del nuevo contrato de laminas pintadas. Ya no es un
   esquema de tres trazos: es un PAISAJE con el mecanismo dentro.
     · fondo: cielo, cordillera con lluvia, ladera, mar
     · el cauce BAJA VIVO (t-fluye: los guiones caminan)
     · la toma parte el agua: canal gordo rojo hacia la cana, hilo al kalo
     · los loʻi son terrazas con plantas de kalo dibujadas, no tres ovalos
     · cada pieza lleva rotulo con linea guia, y hay leyenda de lectura
   Los grosores son cualitativos y la nota lo dice: aqui no hay caudales
   medidos, hay un reparto documentado en los autos judiciales.
   =========================================================================== */

/** Una planta de kalo: tallos y hojas en corazon. (x,y) es la base. */
function kalo(x, y, e = 1, retardo = 0) {
  return `
  <g class="t-brote" style="--retardo:${retardo.toFixed(2)}s" transform="translate(${x} ${y}) scale(${e})">
    <path d="M0 0 C -2 -10 -6 -16 -12 -22 M0 0 C 0 -12 0 -18 2 -26 M0 0 C 2 -10 7 -15 12 -20"
          fill="none" stroke="var(--verde-wao)" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M-12 -22 c -7 -9 -2 -19 6 -17 c 9 2 10 13 1 19 c -3 2 -6 1 -7 -2 Z"
          fill="var(--verde-wao)" opacity=".92"/>
    <path d="M2 -26 c -6 -11 2 -21 10 -17 c 9 4 7 16 -3 20 c -3 1 -6 0 -7 -3 Z"
          fill="var(--isla-molokai)" opacity=".9"/>
    <path d="M12 -20 c 0 -11 10 -15 15 -8 c 5 7 -2 16 -11 14 c -3 -1 -4 -3 -4 -6 Z"
          fill="var(--verde-wao)" opacity=".8"/>
  </g>`;
}

export function aguaDesviada() {
  const canas = Array.from({ length: 9 }, (_, i) => {
    const x = 610 + i * 36, y = 170 + (i % 3) * 8;
    return `
    <g class="t-brote" style="--retardo:${(1.0 + i * 0.07).toFixed(2)}s">
      <path d="M${x} ${y} l 0 -34 M${x} ${y - 10} l -8 -9 M${x} ${y - 18} l 9 -8 M${x} ${y - 26} l -7 -8"
            fill="none" stroke="var(--acento-calido)" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>
    </g>`;
  }).join('');

  const lluvia = Array.from({ length: 7 }, (_, i) =>
    `<path class="t-trazo" style="--retardo:${(0.2 + i * 0.06).toFixed(2)}s"
       d="M${96 + i * 22} ${54 + (i % 2) * 8} l -7 16" ${T}
       stroke="var(--oceano)" stroke-width="2" opacity=".55"/>`).join('');

  return `
<svg class="dib dib-agua" viewBox="0 0 960 540" role="img"
     aria-label="A painted valley: the stream leaves the mountain, a gate splits it, the thick channel feeds the plantation and a trickle reaches the taro terraces">

  <!-- ============ EL PAISAJE ============ -->
  <!-- cielo -->
  <rect x="0" y="0" width="960" height="250" fill="var(--cielo)" opacity=".5"/>
  <!-- cordillera lejana y cercana -->
  <path d="M0 150 Q 70 54 150 108 Q 200 140 250 118 Q 330 86 420 150 L 420 250 L 0 250 Z"
        fill="var(--oceano-profundo)" opacity=".25"/>
  <path d="M0 190 Q 90 76 190 150 Q 260 196 340 180 L 340 250 L 0 250 Z"
        fill="var(--verde-wao)" opacity=".5"/>
  <!-- la nube que deja la lluvia en la cumbre -->
  <g class="dib-bruma">
    <ellipse cx="150" cy="44" rx="86" ry="22" fill="var(--espuma)" opacity=".9"/>
    <ellipse cx="208" cy="56" rx="56" ry="16" fill="var(--espuma)" opacity=".75"/>
  </g>
  ${lluvia}
  <!-- la ladera de cana (tierra seca) y el llano del kalo -->
  <path d="M340 250 L 960 250 L 960 420 L 480 420 Q 400 420 340 330 Z"
        fill="var(--lava-3)" opacity=".7"/>
  <path d="M0 250 L 340 250 Q 420 420 480 420 L 960 420 L 960 470 L 0 470 Z"
        fill="var(--lava-2)" opacity=".8"/>
  <!-- el mar al pie -->
  <rect x="0" y="470" width="960" height="70" fill="var(--oceano)" opacity=".85"/>
  <path d="M0 470 h 960" stroke="var(--espuma)" stroke-width="3" opacity=".7"/>

  <!-- ============ EL MECANISMO ============ -->
  <!-- el cauce vivo que baja de la montana -->
  <path class="t-trazo" ${T} d="M150 96 C 180 150, 210 200, 252 248"
        stroke="var(--oceano)" stroke-width="16" opacity=".9"/>
  <path class="t-fluye" ${T} style="--retardo:.6s; --paso:1.4s"
        d="M150 96 C 180 150, 210 200, 252 248"
        stroke="var(--espuma)" stroke-width="4"/>

  <!-- LA TOMA: una compuerta de mamposteria parte el agua en dos -->
  <g class="t-brote" style="--retardo:.9s">
    <rect x="240" y="238" width="30" height="26" rx="3" fill="var(--tinta-suave)"/>
    <rect x="247" y="228" width="16" height="12" rx="2" fill="var(--tinta)"/>
    <path d="M255 228 l 0 -14" stroke="var(--tinta)" stroke-width="3"/>
  </g>

  <!-- el canal de la plantacion: GORDO, recto, rojo de tierra -->
  <path class="t-trazo" ${T} style="--retardo:1.1s"
        d="M268 252 C 420 252, 520 236, 580 222 C 680 200, 790 196, 900 196"
        stroke="var(--tierra-roja)" stroke-width="13" opacity=".95"/>
  <path class="t-fluye" ${T} style="--retardo:1.5s; --paso:1.1s"
        d="M268 252 C 420 252, 520 236, 580 222 C 680 200, 790 196, 900 196"
        stroke="var(--acento-calido)" stroke-width="3.4"/>
  ${canas}

  <!-- el hilo que queda, cayendo hacia los loʻi -->
  <path class="t-trazo" ${T} style="--retardo:1.8s"
        d="M254 264 C 258 300, 266 330, 282 356"
        stroke="var(--oceano)" stroke-width="3.6"/>
  <path class="t-fluye" ${T} style="--retardo:2.1s; --paso:2.6s"
        d="M254 264 C 258 300, 266 330, 282 356"
        stroke="var(--espuma)" stroke-width="1.6"/>

  <!-- LOS LOʻI: tres terrazas escalonadas con su kalo -->
  ${[0, 1, 2].map((i) => `
  <g class="t-brote" style="--retardo:${(2.2 + i * 0.2).toFixed(2)}s">
    <path d="M${240 + i * 68} ${372 + i * 30} q 60 -16 128 0 q 6 14 0 22 q -66 14 -128 0 q -6 -12 0 -22 Z"
          fill="var(--oceano)" opacity="${(0.62 - i * 0.16).toFixed(2)}"
          stroke="var(--tinta-suave)" stroke-width="2"/>
  </g>
  ${kalo(282 + i * 68, 382 + i * 30, 0.9, 2.5 + i * 0.22)}
  ${kalo(330 + i * 68, 378 + i * 30, 1.05, 2.65 + i * 0.22)}`).join('')}

  <!-- ============ ROTULOS CON GUIA ============ -->
  <text x="40" y="42" class="dib-mano">The stream was not dry. It was taken.</text>

  <g style="opacity:.95">
    <path d="M330 120 L 238 150" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="336" y="124" class="dib-rotulo">the stream, mauka to makai</text>
  </g>
  <g>
    <path d="M306 212 L 262 240" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="312" y="214" class="dib-rotulo">the intake gate</text>
  </g>
  <text x="740" y="170" class="dib-rotulo" text-anchor="middle"
        style="fill:var(--tierra-roja); font-weight:600">plantation ditch, most of the flow</text>
  <text x="742" y="246" class="dib-rotulo" text-anchor="middle">sugar cane, far from the valley</text>
  <g>
    <path d="M420 330 L 330 368" stroke="var(--tinta-tenue)" stroke-width="1.4" fill="none"/>
    <text x="426" y="332" class="dib-rotulo">what the loʻi kalo receive</text>
  </g>
  <text x="480" y="508" class="dib-rotulo" text-anchor="middle" style="fill:var(--espuma)">
    the courts have ordered water returned, stream by stream, Nā Wai ʻEhā
  </text>

  <!-- leyenda de honestidad -->
  <text x="930" y="530" class="dib-rotulo" text-anchor="end" style="opacity:.7">
    Widths show the documented split, not measured flow.
  </text>
</svg>`;
}

/* ===========================================================================
   10-12 · LOS TRES PUʻUHONUA
   Una geometria propia para cada uno. Misma caja, misma altura: las tres
   alternativas tienen que poder compararse de un vistazo.
   =========================================================================== */

/** Hāʻena: el ahupuaʻa y su mar, con el refugio dentro y el torniquete. */
function haenaV1() {
  return `
<svg class="dib dib-alt" viewBox="0 0 600 320" role="img"
     aria-label="The Hāʻena ahupuaʻa, its fishing area and the park gate">
  <path d="M0 150 Q 150 138, 300 150 T 600 150 L600 320 L0 320 Z" fill="var(--oceano-profundo)" opacity=".8"/>
  <path class="t-trazo" ${T} d="M0 150 Q 150 138, 300 150 T 600 150" stroke="var(--tierra-roja)" stroke-width="3"/>

  <!-- el area de pesca: de la orilla a una milla mar adentro -->
  <g class="t-brote" style="--retardo:.5s">
    <path d="M96 152 Q 300 142, 504 152 L504 252 Q 300 262, 96 252 Z"
          fill="var(--isla-kauai)" opacity=".45" stroke="var(--espuma)" stroke-width="2" stroke-opacity=".6"/>
    <text x="300" y="246" class="dib-rotulo" text-anchor="middle">community-based subsistence fishing area</text>
  </g>

  <!-- el puʻuhonua dentro -->
  <g class="t-brote" style="--retardo:1.1s">
    <ellipse cx="236" cy="198" rx="54" ry="26" fill="var(--acento-calido)" opacity=".9"/>
    <text x="236" y="203" class="dib-rotulo" text-anchor="middle" style="fill:var(--lava-0)">Makua Puʻuhonua</text>
  </g>

  <!-- el torniquete asimetrico, en tierra -->
  <g class="t-brote" style="--retardo:1.6s">
    <rect x="150" y="70" width="140" height="52" rx="8" fill="var(--verde-wao)" opacity=".3"
          stroke="var(--verde-wao)" stroke-width="1.6"/>
    <text x="220" y="92" class="dib-rotulo" text-anchor="middle">resident</text>
    <text x="220" y="110" class="dib-titulin" text-anchor="middle" style="font-size:15px">free · no booking</text>
  </g>
  <g class="t-brote" style="--retardo:1.85s">
    <rect x="316" y="70" width="140" height="52" rx="8" fill="var(--alerta)" opacity=".22"
          stroke="var(--alerta)" stroke-width="1.6"/>
    <text x="386" y="92" class="dib-rotulo" text-anchor="middle">visitor</text>
    <text x="386" y="110" class="dib-titulin" text-anchor="middle" style="font-size:15px">capped · booked · paid</text>
  </g>

  <!-- LA FLECHA QUE SUBE: la norma se escribe abajo y se sella arriba -->
  <g class="t-trazo" style="--retardo:2.3s">
    <path ${T} d="M300 236 L300 140" stroke="var(--acento-calido)" stroke-width="3"/>
    <path ${T} d="M290 152 L300 138 L310 152" stroke="var(--acento-calido)" stroke-width="3"/>
  </g>
  <text x="300" y="34" class="dib-titulin" text-anchor="middle">Here the rule travels upward.</text>
</svg>`;
}

/** Kahoʻolawe: la isla, su anillo de dos millas y la limpieza sin terminar. */
function kahoolaweV1() {
  return `
<svg class="dib dib-alt" viewBox="0 0 600 320" role="img"
     aria-label="Kahoʻolawe, its two-mile reserve ring and the unfinished clearance">
  <text x="300" y="32" class="dib-titulin" text-anchor="middle">The reserve is the island and two miles of sea.</text>

  <!-- el anillo de dos millas -->
  <g class="t-brote" style="--retardo:.4s">
    <ellipse cx="300" cy="180" rx="230" ry="104" fill="var(--oceano)" opacity=".30"
             stroke="var(--oceano)" stroke-width="2" stroke-dasharray="8 6"/>
    <text x="300" y="296" class="dib-rotulo" text-anchor="middle">two miles seaward · HRS ch. 6K</text>
  </g>

  <!-- la isla, partida en las tres clases de limpieza -->
  <g class="t-brote" style="--retardo:1s">
    <path d="M160 180 C 170 136, 250 116, 312 124 C 390 134, 436 160, 430 188
             C 424 218, 340 238, 258 232 C 196 228, 154 210, 160 180 Z"
          fill="var(--isla-niihau)" opacity=".55" stroke="var(--tinta)" stroke-width="2"/>
  </g>
  <g class="t-brote" style="--retardo:1.35s">
    <path d="M300 126 C 376 134, 434 160, 428 190 C 422 216, 360 234, 300 232 Z"
          fill="var(--alerta)" opacity=".72"/>
    <text x="372" y="190" class="dib-titulin" text-anchor="middle" style="font-size:19px">6,692 acres</text>
    <text x="372" y="208" class="dib-rotulo" text-anchor="middle">never cleared</text>
  </g>

  <!-- la casilla vacia -->
  <g class="t-brote" style="--retardo:1.9s">
    <rect x="196" y="252" width="208" height="34" rx="6" fill="none"
          stroke="var(--acento-calido)" stroke-width="2" stroke-dasharray="7 5"/>
    <text x="300" y="274" class="dib-rotulo" text-anchor="middle" style="fill:var(--acento-calido)">
      transfer to the sovereign entity: pending
    </text>
  </g>
</svg>`;
}

/** Molokaʻi: la urbanizacion fantasma que se borra. */
function molokaiV1() {
  let lotes = '';
  for (let i = 0; i < 40; i++) {
    const c = i % 10, f = Math.floor(i / 10);
    lotes += `<rect class="t-brote" style="--retardo:${(0.4 + i * 0.022).toFixed(2)}s"
      x="${92 + c * 30}" y="${96 + f * 26}" width="24" height="20" rx="2"
      fill="none" stroke="var(--tinta-tenue)" stroke-width="1.2" stroke-dasharray="4 3" opacity=".75"/>`;
  }
  return `
<svg class="dib dib-alt" viewBox="0 0 600 320" role="img"
     aria-label="The Laʻau Point subdivision that was never built, and what came instead">
  <text x="300" y="32" class="dib-titulin" text-anchor="middle">200 lots on 500 acres. Never built.</text>
  ${lotes}

  <!-- la linea que lo tacha -->
  <path class="t-trazo" style="--retardo:1.6s" ${T} d="M80 206 L400 88"
        stroke="var(--alerta)" stroke-width="4"/>
  <text x="300" y="226" class="dib-rotulo" text-anchor="middle" style="fill:var(--alerta)">
    March 2008 · the company ends operations on the island
  </text>

  <!-- lo que si existe hoy: las nanorredes -->
  ${[0, 1, 2, 3].map((i) => `
    <g class="t-brote" style="--retardo:${(2.1 + i * 0.14).toFixed(2)}s">
      <rect x="${150 + i * 78}" y="252" width="56" height="30" rx="3"
            fill="var(--isla-molokai)" opacity=".55"/>
      <path ${T} d="M${150 + i * 78} 262 L${206 + i * 78} 262 M${178 + i * 78} 252 L${178 + i * 78} 282"
            stroke="var(--lava-0)" stroke-width="1" opacity=".45"/>
    </g>`).join('')}
  <text x="300" y="302" class="dib-rotulo" text-anchor="middle">
    14 off-grid ʻohana wired · the grid-scale projects are still unbuilt
  </text>
</svg>`;
}

/* ===========================================================================
   13 · KULEANA  ·  los cuatro y el cierre
   =========================================================================== */
function kuleanaV1() {
  return `
<svg class="dib dib-kuleana" viewBox="0 0 600 300" role="img"
     aria-label="Four of us, and the mauka-makai line completed">
  <text x="300" y="36" class="dib-titulin" text-anchor="middle">This part is ours.</text>
  ${[0, 1, 2, 3].map((i) => `
    <g class="t-brote" style="--retardo:${(0.4 + i * 0.2).toFixed(2)}s">
      <circle cx="${174 + i * 84}" cy="118" r="23" fill="var(--acento)" opacity=".55"/>
      <path d="M${150 + i * 84} 186 q 24 -34 48 0 z" fill="var(--acento)" opacity=".4"/>
    </g>`).join('')}
  <!-- la linea mauka-makai, completa por primera vez -->
  <path class="t-trazo" style="--retardo:1.5s" ${T} d="M70 234 L530 234"
        stroke="var(--verde-wao)" stroke-width="5"/>
  <path class="t-trazo" style="--retardo:2.1s" ${T} d="M70 234 L530 234"
        stroke="var(--oceano)" stroke-width="5" stroke-dasharray="0 230 230 0"/>
  <text x="70" y="262" class="dib-rotulo">mauka</text>
  <text x="530" y="262" class="dib-rotulo" text-anchor="end">makai</text>
</svg>`;
}

export default {
  cadena, dosTercios, cienPersonas, relevo, quienDecide,
  aguaDesviada, haena, kahoolawe, molokai, kuleana
};
