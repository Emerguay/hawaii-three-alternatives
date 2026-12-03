/* ===========================================================================
   rail.js  ·  NUCLEO · el rail mauka-makai
   ---------------------------------------------------------------------------
   Una regla fina en el margen con el gradiente altitudinal de las islas, que
   nombra el estrato del ahupuaʻa en el que esta el lector. El visor se lee
   BAJANDO de la montana al mar: mauka arriba, makai abajo.

   Siete estratos, en este orden y no en otro:
     kua lono · wao akua · wao nahele · wao kanaka · kula kai · kahakai · kai

   LA EXCEPCION QUE HAY QUE SOPORTAR. El rail baja siempre menos una vez: en
   la seccion del ʻōʻō (§9 wao-akua) SUBE, porque el refugio del ave estaba
   arriba y Kauaʻi se queda sin montana. Eso se pide asi:

       rail.fijarEstrato('wao akua', { invertido: true })

   y entonces fijarProgreso(0 -> 1) mueve el cursor de abajo hacia arriba, y
   el chevron del cursor apunta hacia arriba.

   HAY UN SEGUNDO MODO, el del hilo conductor: el rail se enciende entero dos
   veces, en la apertura (§1 kai, el hotspot va del fondo del oceano a la
   cumbre) y en Kahoʻolawe (§11, la reserva es la isla completa y dos millas
   de mar). Eso es { pleno: true }.

   MOVIL. Por debajo de 768 px el rail deja de ser una regla vertical en el
   margen y pasa a ser una barra fina fija ARRIBA, con el mismo comportamiento
   y el mismo rotulo. No hay que llamar a nada: el cambio es CSS, y el unico
   trabajo de JS es poner data-orientacion para que quien quiera lo consulte.

   REGLAS DEL PROYECTO QUE CUMPLE ESTE ARCHIVO
     - Cero dependencias. Modulo ES nativo. Funciona sobre file://.
     - Ni un hex: todo color es var(--x) de 00-tokens.css.
     - Comentarios e identificadores en espanol sin tildes (ASCII puro); los
       terminos en ʻolelo Hawaiʻi con su ʻokina U+02BB y sus kahako.
     - Sin setInterval, sin requestAnimationFrame propio (el rail no anima por
       frames: mueve el cursor con una transicion CSS de --dur-media, que
       01-base.css ya corta a 0,01 ms con prefers-reduced-motion).
     - Accesible: el canvas... aqui no hay canvas. El dibujo es decorativo y
       va con aria-hidden; el DATO (en que estrato estoy) existe en texto
       visible y se anuncia a lectores de pantalla cuando cambia.

   NOTA DE HONESTIDAD, QUE ES PARTE DEL DISENO. Las siete bandas del rail
   miden lo mismo. El rail nombra el ORDEN mauka-makai, no mide altitud:
   repartir la regla en bandas desiguales seria una afirmacion cuantitativa
   sin fuente en el dossier. Por eso tampoco se escribe ni una cota en
   metros ni en pies en ninguna parte de este archivo.

   GLOSAS. El rail no trae glosas escritas: las traducciones son prosa y la
   prosa sale de los modulos de contenido, no del nucleo. Si se quieren,
   se pasan por opciones.estratos (ver mas abajo). El dossier solo respalda
   tres: wao akua "the wilderness of the gods and/or ghosts", wao kanaka la
   zona donde los humanos trabajan y cultivan, kahakai la costa.
   =========================================================================== */


/* ---------------------------------------------------------------------------
   LOS SIETE ESTRATOS, DE MAUKA A MAKAI
   ---------------------------------------------------------------------------
   Se exporta para que el nucleo pueda validar el campo "estrato" de cada
   modulo de contenido antes de montar nada, y para que la seccion 13 pueda
   dibujar la leyenda sin volver a escribir la lista.
   Las claves son ASCII (ninguno de los siete nombres lleva ʻokina ni kahako).
   --------------------------------------------------------------------------- */
export const ESTRATOS = [
  'kua lono',
  'wao akua',
  'wao nahele',
  'wao kanaka',
  'kula kai',
  'kahakai',
  'kai'
];

/** Indice por clave normalizada, para no recorrer el array a cada rato. */
const INDICE = ESTRATOS.reduce((acc, n, i) => { acc[n] = i; return acc; }, {});


/**
 * normalizarEstrato(nombre) -> clave canonica o null
 *
 * Admite 'wao-akua', 'WAO_AKUA', ' Wao  Akua ' y 'wao akua': todas dan
 * 'wao akua'. Asi el nucleo puede pasar tal cual el id de la seccion
 * (`wao-akua`) o el campo "estrato" del contenido, sin normalizar antes.
 * Devuelve null si no es ninguno de los siete.
 */
export function normalizarEstrato(nombre) {
  if (typeof nombre !== 'string') return null;
  const clave = nombre
    .toLowerCase()
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return (clave in INDICE) ? clave : null;
}


/* ---------------------------------------------------------------------------
   EL CSS DEL RAIL
   ---------------------------------------------------------------------------
   Se inyecta una sola vez en <head> con un id de guarda, de modo que montar
   dos rails (no deberia pasar, pero es barato) no duplique las reglas.
   Vive aqui y no en un archivo del directorio css/ a proposito: el rail es
   una pieza de nucleo autocontenida, y quien escriba el index.html solo
   tiene que importar este modulo. Ni un color literal: todo var(--x).

   LA GEOMETRIA, EN DOS VARIABLES Y NADA MAS
     --rail-pos : 0..1, posicion del cursor a lo largo de la regla, SIEMPRE
                  medida de mauka (0) a makai (1), pase lo que pase con
                  invertido. Lo calcula JS.
     --rail-banda : 0..6, indice del estrato activo. Lo calcula JS y sirve
                  para colocar la marca de banda sin siete reglas CSS.
   --------------------------------------------------------------------------- */

const ID_ESTILOS = 'estilos-rail-mauka-makai';

const CSS = `
/* ---- contenedor ------------------------------------------------------- */
.rail {
  --rail-pos: 0;
  --rail-banda: 6;
  --rail-grosor: 3px;
  position: fixed;
  z-index: 40;
  display: flex;
  pointer-events: none;   /* el rail informa, no se pulsa */
  font-family: var(--fuente-texto);
}

/* ---- la regla: la rampa altitudinal ---------------------------------- */
.rail__regla {
  position: relative;
  border-radius: var(--r-s);
  overflow: hidden;
  box-shadow: var(--sombra-s);
}

/* La rampa de color. De arriba abajo: roca desnuda de la cumbre, bosque de
   los dos wao, tierra trabajada del wao kanaka y el kula kai, espuma de la
   rompiente, agua somera y mar abierto. Solo tokens de paisaje. */
.rail__rampa {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to bottom,
    var(--lava-5)         0%,
    var(--tinta-tenue)    6%,
    var(--verde-wao)      20%,
    var(--verde-wao)      44%,
    var(--tierra-roja)    60%,
    var(--espuma)         72%,
    var(--oceano)         82%,
    var(--oceano-profundo) 100%
  );
}

/* El velo cubre la parte NO recorrida de la regla: la que el lector todavia
   no ha visitado. Al avanzar, el rail se va destapando.
   Sin invertir, lo no recorrido queda por debajo del cursor. */
.rail__velo {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(var(--rail-pos) * 100%);
  bottom: 0;
  background: var(--lava-0);
  /* Medido en pantalla: a 0,66 la parte no recorrida desaparecia del todo
     sobre --lava-0 y el rail dejaba de leerse como una regla. A 0,55 el
     camino que queda por delante se intuye y el recorrido sigue destacando. */
  opacity: 0.55;
  transition: top var(--dur-media) var(--curva),
              bottom var(--dur-media) var(--curva),
              opacity var(--dur-media) var(--curva);
}
/* Invertido (seccion del ʻōʻō): se recorre hacia arriba, asi que lo no
   recorrido queda POR ENCIMA del cursor. */
.rail--invertido .rail__velo {
  top: 0;
  bottom: calc((1 - var(--rail-pos)) * 100%);
}
/* Pleno (apertura y Kahoʻolawe): la regla entera encendida. */
.rail--pleno .rail__velo { opacity: 0; }
.rail--pleno .rail__regla { box-shadow: var(--sombra-s), 0 0 0 1px var(--acento); }

/* ---- las siete bandas, como mojones de ahupuaʻa ----------------------- */
/* Frontera de ahupuaʻa: linea de pequenos mojones, no un trazo
   administrativo continuo. Seis fronteras entre siete bandas. */
.rail__bandas {
  position: absolute;
  inset: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}
.rail__banda {
  position: absolute;
  left: 0;
  right: 0;
  height: calc(100% / 7);
  top: calc(var(--i) * 100% / 7);
  border-top: 1px solid var(--borde);
}
.rail__banda:first-child { border-top: 0; }

/* La banda activa: un filo de acento al canto interior de la regla. */
.rail__banda[data-activa="si"] {
  box-shadow: inset 0 0 0 1px var(--acento);
}

/* ---- el cursor: un ahu, no un pin lagrimiforme ------------------------ */
/* ahupuaʻa es ahu (mojon de piedra) mas puaʻa; el marcador del visor es el
   mojon. El chevron de dentro dice en que direccion se recorre. */
.rail__cursor {
  position: absolute;
  top: calc(var(--rail-pos) * 100%);
  left: 50%;
  width: 18px;
  height: 18px;
  margin: -9px 0 0 -9px;
  color: var(--tinta);
  filter: drop-shadow(0 0 3px var(--lava-0));
  transition: top var(--dur-media) var(--curva),
              left var(--dur-media) var(--curva);
}
.rail__cursor svg { display: block; width: 100%; height: 100%; }
.rail__ahu { fill: currentColor; }
.rail__chevron {
  fill: none;
  stroke: var(--acento);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  transform-origin: 50% 50%;
  transition: transform var(--dur-media) var(--curva);
}
/* Baja: chevron hacia abajo. Sube (ʻōʻō): se gira media vuelta. */
.rail--invertido .rail__chevron { transform: rotate(180deg); }

/* ---- el rotulo -------------------------------------------------------- */
.rail__rotulo {
  margin: 0;
  color: var(--tinta-suave);
  font-size: var(--t-xs);
  line-height: 1.25;
  transition: opacity var(--dur-media) var(--curva);
}
.rail__nombre {
  display: block;
  color: var(--tinta);
  /* .haw de 02-tipografia.css ya pone el medio grado de peso y prohibe la
     cursiva, el letter-spacing y la particion de palabra. Aqui solo se
     refuerza que NO se capitaliza por ser hawaiano (Maʻemaʻe Toolkit). */
  text-transform: none;
  letter-spacing: 0;
}
.rail__glosa {
  display: block;
  color: var(--tinta-tenue);
  font-size: var(--t-xs);
}
.rail__rotulo[hidden] { display: none; }

/* =======================================================================
   ESCRITORIO Y TABLET: regla vertical en el margen derecho
   ======================================================================= */
@media (min-width: 768px) {
  .rail {
    top: 0;
    right: 0;
    height: 100%;
    width: var(--e-8);
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--e-3);
  }
  .rail__regla {
    width: var(--rail-grosor);
    height: min(62vh, 520px);
    flex: 0 0 auto;
  }
  /* El rotulo gira y se lee de abajo arriba, pegado a la regla: ocupa el
     margen sin robar ancho a la columna de texto. */
  .rail__rotulo {
    writing-mode: vertical-rl;
    transform: rotate(180deg);
    text-align: center;
    max-height: 30vh;
  }
}

/* =======================================================================
   MOVIL (< 768 px): barra fina horizontal arriba
   -----------------------------------------------------------------------
   La rampa se vuelve de izquierda (mauka) a derecha (makai), el velo y el
   cursor cambian de eje, y el rotulo se pone al lado en una linea. Nunca
   produce scroll horizontal: el rail es position fixed y no mide mas que
   el 100 % del ancho.
   ======================================================================= */
@media (max-width: 767px) {
  .rail {
    top: 0;
    left: 0;
    right: 0;
    width: 100%;
    max-width: 100%;
    flex-direction: row;
    align-items: center;
    gap: var(--e-2);
    padding: var(--e-1) var(--e-3);
    box-sizing: border-box;
    background: var(--vidrio);
    border-bottom: 1px solid var(--borde);
    backdrop-filter: blur(6px);
  }
  .rail__regla {
    flex: 1 1 auto;
    min-width: 0;
    height: var(--rail-grosor);
  }
  .rail__rampa {
    background: linear-gradient(
      to right,
      var(--lava-5)         0%,
      var(--tinta-tenue)    6%,
      var(--verde-wao)      20%,
      var(--verde-wao)      44%,
      var(--tierra-roja)    60%,
      var(--espuma)         72%,
      var(--oceano)         82%,
      var(--oceano-profundo) 100%
    );
  }
  .rail__velo {
    top: 0;
    bottom: 0;
    left: calc(var(--rail-pos) * 100%);
    right: 0;
    transition: left var(--dur-media) var(--curva),
                right var(--dur-media) var(--curva),
                opacity var(--dur-media) var(--curva);
  }
  .rail--invertido .rail__velo {
    left: 0;
    right: calc((1 - var(--rail-pos)) * 100%);
  }
  .rail__banda {
    top: 0;
    bottom: 0;
    height: auto;
    left: calc(var(--i) * 100% / 7);
    width: calc(100% / 7);
    right: auto;
    border-top: 0;
    border-left: 1px solid var(--borde);
  }
  .rail__banda:first-child { border-left: 0; }
  .rail__cursor {
    top: 50%;
    left: calc(var(--rail-pos) * 100%);
  }
  /* En horizontal el chevron apunta a makai (derecha) y, invertido, a mauka. */
  .rail__chevron { transform: rotate(-90deg); }
  .rail--invertido .rail__chevron { transform: rotate(90deg); }
  .rail__rotulo {
    flex: 0 0 auto;
    max-width: 42%;
    text-align: right;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  /* A 375 px la glosa no cabe sin empujar la barra: se oculta y se queda
     solo el nombre del estrato. El dato sigue en el aria-live. */
  .rail__glosa { display: none; }
}
`;

/** Inyecta el CSS una sola vez. */
function aseguraEstilos() {
  if (document.getElementById(ID_ESTILOS)) return;
  const st = document.createElement('style');
  st.id = ID_ESTILOS;
  st.textContent = CSS;
  document.head.appendChild(st);
}


/* ---------------------------------------------------------------------------
   EL AHU DEL CURSOR, EN SVG INLINE
   ---------------------------------------------------------------------------
   Tres piedras apiladas que estrechan hacia arriba, mas un chevron. Dibujado
   a mano con poligonos: ni una libreria, ni un archivo externo, ni un color
   literal (todo por CSS: fill currentColor y stroke var(--acento)).
   --------------------------------------------------------------------------- */
const SVG_AHU = `
<svg viewBox="0 0 18 18" aria-hidden="true" focusable="false">
  <g class="rail__ahu">
    <polygon points="2.5,15.5 15.5,15.5 14,12.8 4,12.8" />
    <polygon points="4.4,12 13.6,12 12.3,9.3 5.7,9.3" />
    <polygon points="6,8.5 12,8.5 10.8,6.2 7.2,6.2" />
  </g>
  <polyline class="rail__chevron" points="6.2,2.3 9,5 11.8,2.3" />
</svg>`;


/* ===========================================================================
   montarRail(el, opciones)
   ===========================================================================

   @param {HTMLElement} el
          Contenedor VACIO donde se dibuja el rail. El rail escribe dentro de
          el y no toca nada de fuera. Recomendado en el index.html:

              <div id="rail"></div>

          (La clase .rail la pone este modulo; el contenedor es position
          fixed, asi que da igual donde este en el <body>. Ponlo despues del
          enlace .salto y antes del contenido para que el orden de tabulacion
          no se rompa: el rail no es focalizable, pero su rotulo se lee.)

   @param {Object} [opciones]
     @param {boolean} [opciones.reducido=false]
            prefers-reduced-motion. Con true el cursor y el velo se colocan
            sin transicion: el rail pinta su estado final, nunca anima.
            (01-base.css ya corta las transiciones globalmente; esto es el
            cinturon ademas del tirante, como exige el contrato de escenas.)
     @param {string} [opciones.estrato='kai']
            estrato inicial. Admite 'wao-akua' o 'wao akua' indistintamente.
     @param {number} [opciones.progreso=0]
            progreso inicial 0..1.
     @param {boolean} [opciones.rotulo=true]
            false deja el rail sin rotulo visible (sigue habiendo anuncio
            para lectores de pantalla).
     @param {Object<string,{glosa?:string, etiqueta?:string}>} [opciones.estratos]
            glosas y rotulos alternativos por estrato, que es por donde entra
            el TEXTO desde los modulos de contenido. Ejemplo:
                { 'wao akua': { glosa: 'the wilderness of the gods' } }
            Lo que no se pase, no se escribe: el rail no inventa traducciones.
     @param {(texto:string)=>void} [opciones.anuncia]
            si se pasa (lo normal: ctx.anuncia del nucleo), el rail delega en
            ella los anuncios de cambio de estrato. Si no se pasa, el rail
            crea su propia region .solo-lectores con aria-live="polite".

   @returns {{
     destruir: () => void,
     fijarEstrato: (nombre: string|null, opciones?: {invertido?: boolean, pleno?: boolean}) => string|null,
     fijarProgreso: (p: number) => void,
     elemento: HTMLElement,
     estratoActual: () => string|null,
     orientacion: () => 'vertical'|'horizontal'
   }}

   COMO LO ENCHUFA EL NUCLEO, de una pieza:

       import { montarRail } from './nucleo/rail.js';
       import { crearProgreso } from './nucleo/progreso.js';

       const rail = montarRail(document.getElementById('rail'), {
         reducido: matchMedia('(prefers-reduced-motion: reduce)').matches,
         estrato: 'kai',
         anuncia: ctxGlobal.anuncia
       });

       const progreso = crearProgreso(document.getElementById('recorrido'));

       // por cada seccion, con su campo "estrato" y su id:
       progreso.observar(seccionEl, (p) => {
         if (seccionEl !== seccionEnFoco) return;
         rail.fijarProgreso(p);
       });

       // al entrar en una seccion (el nucleo decide cual manda; con dos
       // secciones a la vista en pantalla, la del centro del viewport):
       rail.fijarEstrato(datos.estrato, {
         invertido: datos.id === 'wao-akua',   // la unica subida del visor
         pleno: datos.id === 'kai' || datos.id === 'kahoolawe'
       });

   =========================================================================== */
export function montarRail(el, opciones) {

  const op = opciones || {};
  const reducido = op.reducido === true;
  const conRotulo = op.rotulo !== false;
  const textos = op.estratos || {};
  const anunciaFuera = typeof op.anuncia === 'function' ? op.anuncia : null;

  if (!el || el.nodeType !== 1) {
    console.warn('[rail] montarRail(el, opciones) necesita un elemento contenedor');
    /* Se devuelve un objeto inerte con la misma forma, para que el nucleo no
       tenga que comprobar null en cada llamada. */
    return {
      destruir() {},
      fijarEstrato() { return null; },
      fijarProgreso() {},
      elemento: null,
      estratoActual() { return null; },
      orientacion() { return 'vertical'; }
    };
  }

  aseguraEstilos();

  /* --- Construccion del DOM ---------------------------------------------- */

  el.classList.add('rail');
  el.innerHTML = '';

  /* La regla, con su rampa, su velo y sus siete bandas. Todo decorativo:
     el dato va en el rotulo y en el aria-live, no en el dibujo. */
  const regla = document.createElement('div');
  regla.className = 'rail__regla';
  regla.setAttribute('aria-hidden', 'true');

  const rampa = document.createElement('div');
  rampa.className = 'rail__rampa';
  regla.appendChild(rampa);

  const bandas = document.createElement('ul');
  bandas.className = 'rail__bandas';
  bandas.setAttribute('role', 'presentation');
  const nodosBanda = ESTRATOS.map((nombre, i) => {
    const li = document.createElement('li');
    li.className = 'rail__banda';
    li.style.setProperty('--i', String(i));
    li.dataset.estrato = nombre;
    li.dataset.activa = 'no';
    bandas.appendChild(li);
    return li;
  });
  regla.appendChild(bandas);

  const velo = document.createElement('div');
  velo.className = 'rail__velo';
  regla.appendChild(velo);

  const cursor = document.createElement('div');
  cursor.className = 'rail__cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = SVG_AHU;
  regla.appendChild(cursor);

  el.appendChild(regla);

  /* El rotulo: el UNICO texto visible del rail. El nombre del estrato va con
     .haw porque es ʻolelo Hawaiʻi; la glosa, si la hay, va en texto normal. */
  const rotulo = document.createElement('p');
  rotulo.className = 'rail__rotulo';
  const nombreEl = document.createElement('span');
  nombreEl.className = 'rail__nombre haw';
  nombreEl.lang = 'haw';
  const glosaEl = document.createElement('span');
  glosaEl.className = 'rail__glosa';
  rotulo.appendChild(nombreEl);
  rotulo.appendChild(glosaEl);
  if (!conRotulo) rotulo.hidden = true;
  el.appendChild(rotulo);

  /* Region de anuncios propia, solo si el nucleo no ha pasado la suya. */
  let vivo = null;
  if (!anunciaFuera) {
    vivo = document.createElement('p');
    vivo.className = 'solo-lectores';
    vivo.setAttribute('aria-live', 'polite');
    vivo.setAttribute('aria-atomic', 'true');
    el.appendChild(vivo);
  }

  /* Con movimiento reducido se desactivan las transiciones de las tres piezas
     que se mueven. El rail salta a su estado final, que es lo correcto. */
  if (reducido) {
    velo.style.transition = 'none';
    cursor.style.transition = 'none';
    const ch = cursor.querySelector('.rail__chevron');
    if (ch) ch.style.transition = 'none';
  }

  /* --- Orientacion (solo informativa; el cambio real lo hace el CSS) ------ */

  const mq = window.matchMedia('(max-width: 767px)');
  function aplicaOrientacion() {
    el.dataset.orientacion = mq.matches ? 'horizontal' : 'vertical';
  }
  aplicaOrientacion();
  /* addEventListener en MediaQueryList no existe en navegadores viejos: se
     deja la reserva de addListener para no perder el dato en ellos. */
  if (typeof mq.addEventListener === 'function') {
    mq.addEventListener('change', aplicaOrientacion);
  } else if (typeof mq.addListener === 'function') {
    mq.addListener(aplicaOrientacion);
  }

  /* --- Estado ------------------------------------------------------------- */

  let estrato = normalizarEstrato(op.estrato) || 'kai';
  let invertido = false;
  let pleno = false;
  let p = 0;
  let destruido = false;

  /* --- Pintado ------------------------------------------------------------ */

  /** Coloca el cursor y el velo. pos siempre se mide de mauka (0) a makai (1);
      invertido no cambia la geometria de la regla, solo de que lado queda lo
      ya recorrido y hacia donde apunta el chevron. */
  function pintaPosicion() {
    const pos = invertido ? (1 - p) : p;
    el.style.setProperty('--rail-pos', String(pos));
  }

  function pintaEstrato() {
    const i = (estrato && estrato in INDICE) ? INDICE[estrato] : -1;
    el.style.setProperty('--rail-banda', String(i < 0 ? 6 : i));
    el.dataset.estrato = estrato || '';
    for (let k = 0; k < nodosBanda.length; k++) {
      nodosBanda[k].dataset.activa = (k === i) ? 'si' : 'no';
    }
    const conf = textos[estrato] || {};
    const etiqueta = typeof conf.etiqueta === 'string' ? conf.etiqueta : estrato;
    nombreEl.textContent = estrato ? etiqueta : '';
    glosaEl.textContent = (estrato && typeof conf.glosa === 'string') ? conf.glosa : '';
  }

  function pintaModos() {
    el.classList.toggle('rail--invertido', invertido);
    el.classList.toggle('rail--pleno', pleno);
  }

  /** Anuncia el cambio de estrato. Se anuncia el estrato y, la unica vez que
      pasa, que el recorrido SUBE: es informacion, no adorno. */
  function anuncia(texto) {
    if (!texto) return;
    if (anunciaFuera) { anunciaFuera(texto); return; }
    if (vivo) {
      /* Se limpia primero para que dos secciones con el mismo estrato
         vuelvan a anunciarse. */
      vivo.textContent = '';
      vivo.textContent = texto;
    }
  }

  /* --- API --------------------------------------------------------------- */

  /**
   * fijarEstrato(nombre, opciones)
   * @param {string|null} nombre  uno de ESTRATOS, en cualquier grafia
   *        ('wao-akua', 'Wao Akua', 'wao akua'). null borra el rotulo.
   * @param {{invertido?: boolean, pleno?: boolean}} [opc]
   *        invertido: el recorrido sube (solo la seccion del ʻōʻō).
   *        pleno: la regla entera encendida (apertura y Kahoʻolawe).
   *        Lo que no se pasa se pone a false: cada seccion declara su estado
   *        completo y no hereda el de la anterior.
   * @returns {string|null} la clave canonica aplicada, o null si el nombre no
   *        es ninguno de los siete (en ese caso se avisa por consola y se
   *        conserva el estrato anterior, para no dejar el rail mudo).
   */
  function fijarEstrato(nombre, opc) {
    if (destruido) return estrato;
    const o = opc || {};
    const antes = estrato;
    const subeAntes = invertido;

    if (nombre === null) {
      estrato = null;
    } else {
      const clave = normalizarEstrato(nombre);
      if (!clave) {
        console.warn('[rail] estrato desconocido: ' + nombre +
          '. Esperaba uno de: ' + ESTRATOS.join(', '));
      } else {
        estrato = clave;
      }
    }

    invertido = o.invertido === true;
    pleno = o.pleno === true;

    pintaModos();
    pintaEstrato();
    pintaPosicion();   /* invertido cambia la lectura de p: hay que recolocar */

    if (estrato !== antes || invertido !== subeAntes) {
      const conf = textos[estrato] || {};
      const etiqueta = typeof conf.etiqueta === 'string' ? conf.etiqueta : estrato;
      /* El anuncio se compone con los nombres de estrato y nada mas: ni una
         frase de prosa escrita en el nucleo. El sentido de la marcha se
         anuncia con los propios terminos, mauka (hacia la montana) y makai
         (hacia el mar), que son los dos del eje del visor. */
      anuncia(etiqueta
        ? (etiqueta + ' · ' + (invertido ? 'mauka' : 'makai'))
        : '');
    }
    return estrato;
  }

  /**
   * fijarProgreso(p)
   * @param {number} valor  0..1, el progreso de la seccion activa. Es el
   *        valor que llega de ctx.alProgreso / progreso.observar().
   *        Se recorta solo, y un NaN se trata como 0.
   */
  function fijarProgreso(valor) {
    if (destruido) return;
    let v = (typeof valor === 'number' && isFinite(valor)) ? valor : 0;
    if (v < 0) v = 0; else if (v > 1) v = 1;
    if (Math.abs(v - p) < 0.0005) return;   /* no se repinta por nada */
    p = v;
    pintaPosicion();
  }

  /** estratoActual() — la clave canonica del estrato en pantalla, o null. */
  function estratoActual() {
    return estrato;
  }

  /** orientacion() — 'vertical' en escritorio, 'horizontal' por debajo de
      768 px. Solo lo necesita quien quiera alinear algo con el rail. */
  function orientacion() {
    return mq.matches ? 'horizontal' : 'vertical';
  }

  /**
   * destruir() — quita el listener de media query y vacia el contenedor.
   * Idempotente. No borra el <style> inyectado: es compartido y no cuesta
   * nada dejarlo (y si se vuelve a montar un rail, ya esta puesto).
   */
  function destruir() {
    if (destruido) return;
    destruido = true;
    if (typeof mq.removeEventListener === 'function') {
      mq.removeEventListener('change', aplicaOrientacion);
    } else if (typeof mq.removeListener === 'function') {
      mq.removeListener(aplicaOrientacion);
    }
    el.innerHTML = '';
    el.classList.remove('rail', 'rail--invertido', 'rail--pleno');
    el.removeAttribute('data-estrato');
    el.removeAttribute('data-orientacion');
    el.style.removeProperty('--rail-pos');
    el.style.removeProperty('--rail-banda');
  }

  /* --- Estado inicial ----------------------------------------------------- */

  pintaModos();
  pintaEstrato();
  fijarProgreso(typeof op.progreso === 'number' ? op.progreso : 0);
  pintaPosicion();

  return {
    destruir,
    fijarEstrato,
    fijarProgreso,
    elemento: el,
    estratoActual,
    orientacion
  };
}
