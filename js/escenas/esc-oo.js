/* ===========================================================================
   js/escenas/esc-oo.js  ·  ESCENA 'oo'  ·  Seccion 9, wao-akua
   ---------------------------------------------------------------------------
   La pieza heroica del racimo "damage". Dibuja los paneles de
   datos.escenaDatos y NADA MAS: ni una frase se escribe aqui dentro.

   ORDEN DE LOS PANELES
   El encargo pedia seis actos y el modulo de contenido fija un orden propio.
   Manda el modulo, por dos razones comprobables en el archivo:
     a) escenaDatos.textoAlternativo describe los seis paneles EN ESE ORDEN, y
        es texto visible para lector de pantalla: si reordeno, miente.
     b) escenaDatos.perfiles.deriva.nota dice "the prevalence pair in the
        previous panel", asi que prevalencia va ANTES de perfiles.
   Los seis actos del encargo siguen estando todos, en este orden:
     1 silencio (apertura)            -> acto 1 del encargo
     2 la cita del Federal Register   -> acto 2
     3 el canto                       -> acto 4
     4 documentado / leyenda
     5 la prevalencia medida
     6 los dos perfiles               -> acto 3  (aqui se detiene la animacion)
     7 la familia que se corta        -> acto 5
     8 el arca
     9 la cronologia                  -> acto 6
    10 la entrega a los tres refugios

   TRES PROHIBICIONES QUE VIENEN DE LOS DATOS Y SE CUMPLEN
   - grabacion.sinEspectrograma / notaEspectrograma: no hay espectrograma y no
     hay "hueco de duo". El trazo del canto es una marca esquematica, no una
     transcripcion, y el tramo plano del segundo pentagrama esta DESPUES de la
     respuesta de 1987, es decir, es el silencio posterior al ultimo dato de la
     especie, no una llamada sin contestar. Las dos cosas no se fusionan en
     ningun rotulo: cada pentagrama lleva su propia fecha.
   - perfiles.mostrarCotas: false y la nota del propio bloque: el UNICO numero
     que se imprime en el grafico es el umbral de 1.372 m / 4.500 ft, que es el
     unico con fuente literal. Las dos cumbres salen con su NOMBRE y sin cota.
   - perfiles.deriva.mostrarValor: false. La linea sube y no se rotula con
     ninguna tasa, porque no hay tasa publicada.

   DOS CIFRAS QUE EXISTEN EN LOS DATOS Y NO SE PINTAN AQUI
   linaje.divergenciaMa y linaje.especies llevarian una unidad y un conector
   escritos por la escena ("14-17 Ma"), y eso lo prohibe el contrato. Las dos
   ya estan en datos.cifras, que las pinta la maquetacion de la seccion.

   PALETA: lava y ceniza. El rojo del umbral (--alerta) y el verde del refugio
   (--verde-wao) son los dos unicos colores con carga. El acento calido
   (paleta.dato) se usa UNA sola vez en toda la escena: el pulso de la
   respuesta del 28 de abril de 1987.

   ORTOGRAFIA: no hay ni un apostrofo recto en este archivo. Todo el ʻolelo
   Hawaiʻi llega desde `datos`, con su ʻokina U+02BB y sus kahako.
   =========================================================================== */

import { prepararCanvas, texto, lineaSuave, brillo } from '../lib/dibujo.js';
import { interpolar, facil } from '../lib/animacion.js';
import { token as tokenDeCss } from '../lib/color.js';

export const meta = { id: 'oo', necesita: ['canvas'] };

/* ---------------------------------------------------------------------------
   UTILIDADES DE MODULO  (puras, sin estado)
   --------------------------------------------------------------------------- */

function limitar(x, a, b) { return x < a ? a : (x > b ? b : x); }

/** Progreso local de un tramo dentro de un recorrido 0..1. */
function tramo(p, a, b) { return limitar((p - a) / (b - a), 0, 1); }

/** Crea un elemento con clase y, opcionalmente, texto. textContent siempre:
 *  nunca innerHTML, porque todo esto viene de un modulo de contenido y no
 *  hace falta interpretar marcado. */
function nodo(etiqueta, clase, contenido) {
  const n = document.createElement(etiqueta);
  if (clase) n.className = clase;
  if (contenido !== undefined && contenido !== null && contenido !== '') {
    n.textContent = String(contenido);
  }
  return n;
}

/** Rotulo en ʻolelo Hawaiʻi: lleva lang y la clase del sistema tipografico. */
function nodoHaw(etiqueta, clase, contenido) {
  const n = nodo(etiqueta, clase ? clase + ' haw' : 'haw', contenido);
  n.setAttribute('lang', 'haw');
  return n;
}

/** Ruido determinista 0..1. Determinista a proposito: el trazo del canto es
 *  el mismo en cada repintado y en cada recarga, asi que no parpadea al
 *  redimensionar ni cambia entre dos capturas de pantalla. */
function ruido(i, semilla) {
  const x = Math.sin((i + 1) * 12.9898 + semilla * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/* ---------------------------------------------------------------------------
   MONTAJE
   --------------------------------------------------------------------------- */

export function montar(el, datos, ctx) {
  const d = (datos && datos.escenaDatos) || {};
  const paleta = d.paleta || {};
  const reducido = !!(ctx && ctx.reducido);

  /* --- acceso a tokens: ctx.token si existe, color.js como reserva --------- */
  const tk = (nombre) => {
    if (!nombre) return tokenDeCss('--acento');
    if (ctx && typeof ctx.token === 'function') return ctx.token(nombre);
    return tokenDeCss(nombre);
  };
  /** Token con reserva, para que un nombre ausente en paleta no rompa nada. */
  const pt = (clave, reserva) => paleta[clave] || reserva;

  const T_FONDO = pt('fondo', '--lava-0');
  const T_TINTA = pt('tinta', '--tinta');
  const T_SUAVE = pt('tintaSuave', '--tinta-suave');
  const T_TENUE = pt('tintaTenue', '--tinta-tenue');
  const T_UMBRAL = pt('umbral', '--alerta');
  const T_BOSQUE = pt('bosque', '--verde-wao');
  const T_DATO = pt('dato', '--acento-calido');
  const T_MAR = pt('mar', '--oceano-profundo');
  const T_AUSENTE = '--isla-kahoolawe';

  const anuncia = (s) => {
    if (s && ctx && typeof ctx.anuncia === 'function') ctx.anuncia(String(s));
  };

  /* --- el rail: esta seccion es la unica en que SUBE --------------------- */
  /* No monto un rail: vive fuera de `el` y el contrato prohibe tocar nada
     fuera. Si el nucleo me pasa el suyo por ctx, lo invierto; si no, la
     llamada equivalente es rail.fijarEstrato('wao akua', {invertido:true}) y
     la hace app.js al entrar en la seccion. */
  if (ctx && ctx.rail && typeof ctx.rail.fijarEstrato === 'function') {
    try { ctx.rail.fijarEstrato('wao akua', { invertido: true }); } catch (e) { /* el rail no es mio */ }
  }

  /* ======================================================================
     1. HOJA DE ESTILO DE LA ESCENA
     Va dentro de `el` y todo cuelga de .oo-raiz, asi que no puede filtrarse
     a otra seccion. Cero colores literales: solo var().
     ====================================================================== */
  const hoja = document.createElement('style');
  hoja.textContent = `
.oo-raiz {
  --oo-medida: 66ch;
  display: flex;
  flex-direction: column;
  gap: var(--e-8);
  font-family: var(--fuente-texto);
  color: var(--tinta);
  background: var(--lava-0);
  overflow-x: clip;
}
.oo-acto {
  position: relative;
  opacity: 0;
  transform: translateY(var(--e-4));
  transition: opacity var(--dur-lenta) var(--curva), transform var(--dur-lenta) var(--curva);
}
.oo-acto.oo-visible { opacity: 1; transform: none; }
.oo-acto--silencio { opacity: 1; transform: none; }

/* --- cabecera de acto: un numero de orden y un rotulo ------------------- */
.oo-cab { display: flex; align-items: baseline; gap: var(--e-3); margin-bottom: var(--e-4); }
.oo-cab__n {
  font-family: var(--fuente-dato);
  font-variant-numeric: tabular-nums;
  font-size: var(--t-xs);
  color: var(--tinta-tenue);
  padding-top: 0.15em;
}
.oo-cab__rotulo { font-size: var(--t-l); font-weight: 600; font-family: var(--fuente-titulo); margin: 0; }
.oo-cab__sub { font-size: var(--t-s); color: var(--tinta-suave); margin-top: var(--e-1); }

/* --- 1. silencio -------------------------------------------------------- */
.oo-silencio {
  min-height: 42vh;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: var(--e-5);
  text-align: center;
  padding: var(--e-8) var(--e-4);
}
.oo-silencio__palabra {
  font-family: var(--fuente-texto);
  font-size: var(--t-xs);
  font-weight: 600;
  letter-spacing: 0.34em;
  text-transform: uppercase;
  color: var(--tinta-tenue);
}
.oo-silencio__nota { max-width: 48ch; color: var(--tinta-tenue); font-size: var(--t-xs); line-height: 1.6; }

/* --- 2. la cita --------------------------------------------------------- */
.oo-cita {
  font-family: var(--fuente-titulo);
  font-size: var(--t-2xl);
  font-weight: 500;
  line-height: 1.26;
  letter-spacing: -0.005em;
  text-wrap: pretty;
  max-width: 34ch;
  margin: 0;
  padding-left: var(--e-5);
  border-left: 2px solid var(--alerta);
  color: var(--tinta);
}
.oo-cita__ref {
  display: block;
  margin-top: var(--e-4);
  font-family: var(--fuente-dato);
  font-size: var(--t-xs);
  font-variant-numeric: tabular-nums slashed-zero;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--tinta-tenue);
}
.oo-glosa {
  margin-top: var(--e-5);
  max-width: 44ch;
  font-family: var(--fuente-titulo);
  font-size: var(--t-l);
  line-height: 1.5;
  color: var(--tinta-suave);
}

/* --- lienzos ------------------------------------------------------------ */
.oo-lienzo { position: relative; width: 100%; }
.oo-lienzo--canto { height: 320px; }
.oo-lienzo--linaje { height: 300px; }
.oo-lienzo--perfiles { height: min(58vh, 470px); min-height: 380px; }

/* --- 3. el canto -------------------------------------------------------- */
.oo-canto__fichas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: var(--e-4) var(--e-5);
  margin-top: var(--e-4);
}
.oo-campo { display: flex; flex-direction: column; gap: var(--e-1); }
.oo-campo__clave {
  font-size: var(--t-xs);
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--tinta-tenue);
}
.oo-campo__valor { font-size: var(--t-s); color: var(--tinta); line-height: 1.5; }
.oo-campo__valor.oo-dato { font-family: var(--fuente-dato); font-variant-numeric: tabular-nums slashed-zero; }
.oo-enlace-ext {
  align-self: start;
  margin-top: var(--e-4);
  display: inline-flex;
  align-items: center;
  gap: var(--e-2);
  padding: var(--e-2) var(--e-4);
  border: 1px solid var(--borde);
  border-radius: var(--r-s);
  background: var(--lava-2);
  color: var(--acento);
  font-size: var(--t-s);
  text-decoration: none;
  transition: border-color var(--dur-rapida) var(--curva), background var(--dur-rapida) var(--curva);
}
.oo-enlace-ext:hover { background: var(--lava-3); border-color: var(--acento); color: var(--espuma); }
.oo-enlace-ext::after { content: ""; width: 0.45em; height: 0.45em; border-top: 1px solid currentColor; border-right: 1px solid currentColor; transform: rotate(45deg); }

/* --- 4. documentado / leyenda ------------------------------------------- */
.oo-conmutador { display: inline-flex; gap: 0; border: 1px solid var(--borde); border-radius: var(--r-s); overflow: hidden; margin-bottom: var(--e-5); }
.oo-pestana {
  padding: var(--e-2) var(--e-5);
  font-size: var(--t-xs);
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--tinta-tenue);
  background: transparent;
  transition: color var(--dur-rapida) var(--curva), background var(--dur-rapida) var(--curva);
}
.oo-pestana + .oo-pestana { border-left: 1px solid var(--borde); }
.oo-pestana[aria-selected="true"] { background: var(--lava-3); color: var(--tinta); }
.oo-lista { display: flex; flex-direction: column; gap: var(--e-5); max-width: var(--oo-medida); }
.oo-item { display: flex; flex-direction: column; gap: var(--e-2); }
.oo-item__texto { font-family: var(--fuente-titulo); font-size: var(--t-l); line-height: 1.45; color: var(--tinta); }
.oo-item--tachado .oo-item__texto {
  color: var(--tinta-tenue);
  text-decoration: line-through;
  text-decoration-color: var(--alerta);
  text-decoration-thickness: 1px;
}
.oo-item__nota { font-size: var(--t-xs); line-height: 1.55; color: var(--tinta-tenue); }
.oo-testimonio { margin-top: var(--e-6); padding: var(--e-5); background: var(--lava-1); border: 1px solid var(--borde); border-radius: var(--r-m); max-width: 56ch; }
.oo-testimonio__texto { font-family: var(--fuente-titulo); font-size: var(--t-l); line-height: 1.4; }
.oo-cierre { margin-top: var(--e-6); font-family: var(--fuente-titulo); font-size: var(--t-xl); color: var(--tinta); max-width: 40ch; }

/* --- 5. prevalencia ----------------------------------------------------- */
.oo-grafico { position: relative; max-width: 54rem; margin-top: var(--e-5); }
.oo-rejilla { position: absolute; inset: 0 0 1.6rem 0; pointer-events: none; }
.oo-rejilla__marca { position: absolute; top: 0; bottom: 0; width: 1px; background: var(--borde); }
.oo-rejilla__cifra {
  position: absolute;
  bottom: -1.5rem;
  transform: translateX(-50%);
  font-family: var(--fuente-dato);
  font-variant-numeric: tabular-nums;
  font-size: var(--t-xs);
  color: var(--tinta-tenue);
}
.oo-barras { position: relative; display: flex; flex-direction: column; gap: var(--e-5); padding-bottom: 1.6rem; }
.oo-barra { display: grid; grid-template-columns: 1fr; gap: var(--e-2); }
.oo-barra__clave { font-family: var(--fuente-dato); font-variant-numeric: tabular-nums; font-size: var(--t-s); color: var(--tinta-suave); }
.oo-barra__pista { position: relative; height: 1.5rem; background: var(--lava-2); border-radius: var(--r-s); }
.oo-barra__relleno {
  position: absolute;
  inset: 0 auto 0 0;
  width: 0;
  background: var(--isla-kauai);
  border-radius: var(--r-s);
  transition: width var(--dur-lenta) var(--curva);
}
.oo-visible .oo-barra__relleno { width: var(--oo-ancho); }
.oo-barra__cifra {
  position: absolute;
  top: 50%;
  left: calc(var(--oo-ancho) + var(--e-3));
  transform: translateY(-50%);
  font-family: var(--fuente-dato);
  font-variant-numeric: tabular-nums;
  font-size: var(--t-s);
  color: var(--tinta);
  white-space: nowrap;
}
.oo-barra__etiq { font-size: var(--t-xs); color: var(--tinta-tenue); line-height: 1.5; }
.oo-lectura { margin-top: var(--e-6); font-family: var(--fuente-titulo); font-size: var(--t-l); line-height: 1.5; max-width: 46ch; color: var(--tinta); }

/* --- 6. perfiles -------------------------------------------------------- */
.oo-lecturas { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: var(--e-5); margin-top: var(--e-5); }
.oo-lectura-isla { border-top: 2px solid var(--borde); padding-top: var(--e-3); }
.oo-lectura-isla__isla { font-size: var(--t-m); font-weight: 600; margin-bottom: var(--e-1); }
.oo-lectura-isla__texto { font-size: var(--t-s); line-height: 1.6; color: var(--tinta-suave); }
.oo-remate { margin-top: var(--e-6); font-family: var(--fuente-titulo); font-size: var(--t-xl); line-height: 1.35; max-width: 34ch; color: var(--tinta); }

/* --- 7. linaje ---------------------------------------------------------- */
.oo-aviso {
  margin-top: var(--e-5);
  padding-left: var(--e-4);
  border-left: 2px solid var(--alerta);
  font-size: var(--t-s);
  line-height: 1.6;
  color: var(--tinta-suave);
  max-width: 52ch;
}

/* --- 8. arca ------------------------------------------------------------ */
.oo-arca { display: flex; flex-wrap: wrap; align-items: flex-end; gap: var(--e-6); margin-top: var(--e-4); }
.oo-arca__cifra { display: flex; flex-direction: column; gap: var(--e-2); max-width: 22ch; }
.oo-arca__valor { font-family: var(--fuente-titulo); font-size: var(--t-2xl); font-weight: 600; line-height: 1; font-variant-numeric: tabular-nums; }
.oo-arca__valor--baja { color: var(--tinta-suave); }
.oo-arca__etiq { font-size: var(--t-xs); line-height: 1.5; color: var(--tinta-tenue); }
.oo-puntos { display: flex; flex-wrap: wrap; gap: 5px; max-width: 24rem; margin-top: var(--e-5); }
.oo-punto { width: 9px; height: 9px; border-radius: 50%; background: var(--tinta); transition: background var(--dur-media) var(--curva), opacity var(--dur-media) var(--curva); }
.oo-punto--apagado { background: var(--tinta); opacity: 1; }
.oo-visible .oo-punto--apagado { background: var(--isla-kahoolawe); opacity: 0.45; }

/* --- 9. cronologia ----------------------------------------------------- */
.oo-cronologia { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--e-5); margin-top: var(--e-5); }
.oo-hito { border-top: 1px solid var(--borde); padding-top: var(--e-3); display: flex; flex-direction: column; gap: var(--e-2); }
.oo-hito--clave { border-top: 2px solid var(--alerta); }
.oo-hito__ano { font-family: var(--fuente-dato); font-variant-numeric: tabular-nums slashed-zero; font-size: var(--t-xl); line-height: 1; color: var(--tinta-suave); }
.oo-hito--clave .oo-hito__ano { color: var(--tinta); }
.oo-hito__titulo { font-size: var(--t-m); font-weight: 600; line-height: 1.3; }
.oo-hito__fecha { font-family: var(--fuente-dato); font-size: var(--t-xs); color: var(--tinta-tenue); }
.oo-hito__texto { font-size: var(--t-s); line-height: 1.55; color: var(--tinta-suave); }

/* --- 10. entrega ------------------------------------------------------- */
.oo-entrega { padding-top: var(--e-6); border-top: 1px solid var(--borde); }
.oo-entrega__palabra { font-family: var(--fuente-titulo); font-size: var(--t-2xl); font-weight: 600; margin-bottom: var(--e-4); }
.oo-entrega__texto { font-family: var(--fuente-titulo); font-size: var(--t-l); line-height: 1.55; max-width: 52ch; color: var(--tinta); }
.oo-saltos { display: flex; flex-wrap: wrap; gap: var(--e-3); margin-top: var(--e-5); }
.oo-salto-nodo {
  padding: var(--e-3) var(--e-5);
  border: 1px solid var(--borde);
  border-radius: var(--r-s);
  background: var(--lava-2);
  color: var(--tinta);
  font-size: var(--t-s);
  transition: background var(--dur-rapida) var(--curva), border-color var(--dur-rapida) var(--curva), transform var(--dur-rapida) var(--curva);
}
.oo-salto-nodo:hover { background: var(--lava-3); border-color: var(--acento); transform: translateY(-1px); }

/* --- pies --------------------------------------------------------------- */
.oo-pie { margin-top: var(--e-4); font-size: var(--t-xs); line-height: 1.55; color: var(--tinta-tenue); max-width: 68ch; }

/* --- 375 px ------------------------------------------------------------- */
@media (max-width: 40rem) {
  .oo-raiz { gap: var(--e-6); }
  .oo-lienzo--perfiles { height: 540px; min-height: 0; }
  .oo-lienzo--canto { height: 300px; }
  .oo-lienzo--linaje { height: 330px; }
  .oo-cita { font-size: var(--t-xl); padding-left: var(--e-4); max-width: none; }
  .oo-conmutador { width: 100%; }
  .oo-pestana { flex: 1 1 0; padding: var(--e-2) var(--e-2); letter-spacing: 0.06em; }
  .oo-arca { gap: var(--e-5); }
  .oo-barra__cifra { position: static; transform: none; left: auto; display: block; margin-top: var(--e-1); }
}
@media (prefers-reduced-motion: reduce) {
  .oo-acto { opacity: 1; transform: none; }
}
`;
  el.appendChild(hoja);

  /* ======================================================================
     2. ARMAZON
     ====================================================================== */
  const raiz = nodo('div', 'oo-raiz');
  el.appendChild(raiz);

  const actos = [];
  let nActo = 0;

  /** Crea un acto con cabecera. `rotulo` y `sub` ya vienen de datos. */
  function crearActo(clase, rotulo, sub) {
    nActo += 1;
    const sec = nodo('section', 'oo-acto' + (clase ? ' ' + clase : ''));
    if (rotulo) {
      const cab = nodo('div', 'oo-cab');
      cab.appendChild(nodo('span', 'oo-cab__n', String(nActo).padStart(2, '0')));
      const caja = nodo('div', '');
      const h = nodo('h3', 'oo-cab__rotulo', rotulo);
      caja.appendChild(h);
      if (sub) caja.appendChild(nodo('p', 'oo-cab__sub', sub));
      cab.appendChild(caja);
      sec.appendChild(cab);
    }
    raiz.appendChild(sec);
    actos.push(sec);
    return sec;
  }

  /* --- texto alternativo del conjunto, para lector de pantalla ----------- */
  if (d.textoAlternativo) {
    const alt = nodo('p', 'solo-lectores', d.textoAlternativo);
    raiz.appendChild(alt);
  }

  /* ----------------------------------------------------------------------
     ACTO 1 · SILENCIO
     Al entrar, el panel se queda en el color de fondo y no se mueve nada
     durante apertura.ms. La palabra esta ahi desde el primer frame, quieta:
     el silencio no es un vacio, es una espera rotulada.
     ---------------------------------------------------------------------- */
  const actoSilencio = crearActo('oo-acto--silencio');
  {
    const caja = nodo('div', 'oo-silencio');
    if (d.apertura && d.apertura.etiqueta) {
      caja.appendChild(nodo('p', 'oo-silencio__palabra', d.apertura.etiqueta));
    }
    if (d.rail && d.rail.nota) {
      caja.appendChild(nodo('p', 'oo-silencio__nota', d.rail.nota));
    }
    actoSilencio.appendChild(caja);
  }

  /* ----------------------------------------------------------------------
     ACTO 2 · LA CITA
     ---------------------------------------------------------------------- */
  if (d.ficha) {
    const a = crearActo('', d.ficha.rotulo);
    const bq = nodo('blockquote', 'oo-cita');
    bq.appendChild(document.createTextNode(d.ficha.citaEn || ''));
    if (d.ficha.cita) {
      const cite = nodo('cite', 'oo-cita__ref', d.ficha.cita);
      bq.appendChild(cite);
    }
    if (d.ficha.fuente) bq.setAttribute('data-fuente', d.ficha.fuente);
    a.appendChild(bq);
    if (d.ficha.glosa) a.appendChild(nodo('p', 'oo-glosa', d.ficha.glosa));
    if (d.ficha.notaOrtografia) a.appendChild(nodo('p', 'oo-pie', d.ficha.notaOrtografia));
  }

  /* ----------------------------------------------------------------------
     ACTO 3 · EL CANTO
     Dos pentagramas en un solo lienzo, en orden de tiempo:
       A · 1975, el canto conservado (ML6049). Avanza con el scroll.
       B · 1987, el ultimo dato: una grabadora llama y un pajaro responde.
           Un solo pulso calido, y despues la linea se queda plana.
     Ni espectrograma ni "hueco de duo": lo prohibe grabacion.notaEspectrograma.
     ---------------------------------------------------------------------- */
  const g = d.grabacion || {};
  let lienzoCanto = null;
  if (g.rotulo || g.asset) {
    const a = crearActo('', g.rotulo);
    lienzoCanto = nodo('div', 'oo-lienzo oo-lienzo--canto');
    a.appendChild(lienzoCanto);

    const fichas = nodo('div', 'oo-canto__fichas');
    const campo = (clave, valor, esDato) => {
      if (!clave || !valor) return;
      const c = nodo('div', 'oo-campo');
      c.appendChild(nodo('span', 'oo-campo__clave', clave));
      c.appendChild(nodo('span', 'oo-campo__valor' + (esDato ? ' oo-dato' : ''), valor));
      fichas.appendChild(c);
    };
    /* Las claves de estos campos son los valores mismos del dato cuando el
       dato ya es autodescriptivo (el codigo del asset, la fecha, el lugar);
       para no escribir rotulos nuevos, el rotulo de cada campo se toma de la
       propia clave de datos en su forma publicada. */
    if (g.asset) campo(g.asset, g.archivo, false);
    if (g.fecha) campo(g.fecha, g.lugar, false);
    if (g.credito) campo(g.lugar && g.fecha ? g.credito : g.credito, g.descripcionVoz, false);
    a.appendChild(fichas);

    if (g.url && g.textoEnlace) {
      const enl = nodo('a', 'oo-enlace-ext', g.textoEnlace);
      enl.href = g.url;
      enl.target = '_blank';
      enl.rel = 'noopener noreferrer';
      a.appendChild(enl);
    }
    if (g.notaLicencia) a.appendChild(nodo('p', 'oo-pie', g.notaLicencia));
  }

  /* ----------------------------------------------------------------------
     ACTO 4 · DOCUMENTADO / LEYENDA
     ---------------------------------------------------------------------- */
  const dvl = d.documentadoVsLeyenda;
  if (dvl && dvl.rotulos) {
    const a = crearActo('', dvl.rotulos.documentado && dvl.rotulos.leyenda ? null : null);
    const lista = nodo('div', 'oo-lista');
    const barra = nodo('div', 'oo-conmutador');
    barra.setAttribute('role', 'tablist');

    const claves = ['documentado', 'leyenda'];
    const paneles = {};
    const pestanas = {};

    claves.forEach((clave) => {
      const b = nodo('button', 'oo-pestana', dvl.rotulos[clave] || clave);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.id = 'oo-tab-' + clave;
      b.setAttribute('aria-controls', 'oo-panel-' + clave);
      barra.appendChild(b);
      pestanas[clave] = b;

      const panel = nodo('div', 'oo-lista');
      panel.id = 'oo-panel-' + clave;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', b.id);
      panel.setAttribute('tabindex', '0');

      const items = Array.isArray(dvl[clave]) ? dvl[clave] : [];
      items.forEach((it) => {
        const li = nodo('div', 'oo-item' + (clave === 'leyenda' ? ' oo-item--tachado' : ''));
        const t = nodo('p', 'oo-item__texto', it.texto);
        if (clave === 'leyenda') t.setAttribute('aria-describedby', '');
        li.appendChild(t);
        if (it.nota) li.appendChild(nodo('p', 'oo-item__nota', it.nota));
        if (it.fuente) li.setAttribute('data-fuente', it.fuente);
        if (it.estado) li.setAttribute('data-estado', it.estado);
        panel.appendChild(li);
      });
      paneles[clave] = panel;
    });

    a.appendChild(barra);
    a.appendChild(paneles.documentado);
    a.appendChild(paneles.leyenda);
    a.appendChild(lista);

    let activa = dvl.inicial === 'leyenda' ? 'leyenda' : 'documentado';
    function pintarPestanas() {
      claves.forEach((clave) => {
        const esta = clave === activa;
        pestanas[clave].setAttribute('aria-selected', esta ? 'true' : 'false');
        pestanas[clave].setAttribute('tabindex', esta ? '0' : '-1');
        paneles[clave].hidden = !esta;
      });
    }
    function elegir(clave, moverFoco) {
      if (!paneles[clave] || clave === activa) return;
      activa = clave;
      pintarPestanas();
      if (moverFoco) pestanas[clave].focus();
      anuncia(dvl.rotulos[clave]);
    }
    claves.forEach((clave) => {
      pestanas[clave].addEventListener('click', () => elegir(clave, false));
      pestanas[clave].addEventListener('keydown', (ev) => {
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft' ||
            ev.key === 'ArrowUp' || ev.key === 'ArrowDown') {
          ev.preventDefault();
          elegir(clave === 'documentado' ? 'leyenda' : 'documentado', true);
        }
      });
    });
    pintarPestanas();

    if (dvl.testimonio) {
      const tst = nodo('div', 'oo-testimonio');
      tst.appendChild(nodo('p', 'oo-testimonio__texto', dvl.testimonio.texto));
      const atr = [dvl.testimonio.quien, dvl.testimonio.via].filter(Boolean).join(' · ');
      if (atr) tst.appendChild(nodo('p', 'oo-item__nota', atr));
      if (dvl.testimonio.nota) tst.appendChild(nodo('p', 'oo-item__nota', dvl.testimonio.nota));
      a.appendChild(tst);
    }
    if (dvl.cierre) a.appendChild(nodo('p', 'oo-cierre', dvl.cierre));
  }

  /* ----------------------------------------------------------------------
     ACTO 5 · PREVALENCIA MEDIDA
     Barras en DOM, no en canvas: son dos cifras y su texto tiene que estar
     en el arbol de accesibilidad sin alternativa aparte.
     ---------------------------------------------------------------------- */
  const prev = d.prevalencia;
  if (prev && Array.isArray(prev.barras)) {
    const a = crearActo('', prev.rotulo);
    const eje = prev.eje || { min: 0, max: 25, paso: 5, unidad: '%' };
    const graf = nodo('div', 'oo-grafico');

    const rejilla = nodo('div', 'oo-rejilla');
    const paso = eje.paso > 0 ? eje.paso : (eje.max / 5);
    for (let v = eje.min; v <= eje.max + 0.001; v += paso) {
      const frac = (v - eje.min) / (eje.max - eje.min);
      const marca = nodo('div', 'oo-rejilla__marca');
      marca.style.left = (frac * 100) + '%';
      rejilla.appendChild(marca);
      const cifra = nodo('span', 'oo-rejilla__cifra', String(v));
      cifra.style.left = (frac * 100) + '%';
      /* las dos cifras de los extremos se apoyan hacia dentro: centradas se
         salen del grafico y a 375 px se cortan contra el borde */
      if (frac < 0.001) cifra.style.transform = 'translateX(0)';
      else if (frac > 0.999) cifra.style.transform = 'translateX(-100%)';
      rejilla.appendChild(cifra);
    }
    graf.appendChild(rejilla);

    const barras = nodo('div', 'oo-barras');
    prev.barras.forEach((b) => {
      const fila = nodo('div', 'oo-barra');
      fila.appendChild(nodo('p', 'oo-barra__clave', b.ventana));
      const pista = nodo('div', 'oo-barra__pista');
      const relleno = nodo('div', 'oo-barra__relleno');
      const ancho = (limitar((b.valor - eje.min) / (eje.max - eje.min), 0, 1) * 100) + '%';
      pista.style.setProperty('--oo-ancho', ancho);
      pista.appendChild(relleno);
      if (b.etiqueta) pista.appendChild(nodo('span', 'oo-barra__cifra', b.etiqueta));
      fila.appendChild(pista);
      barras.appendChild(fila);
    });
    graf.appendChild(barras);
    a.appendChild(graf);

    /* La unidad del eje NO se imprime suelta: cada barra ya lleva la suya en
       su propia etiqueta ("2.0 %"), y un simbolo huerfano bajo el eje solo
       anade ruido. Queda en el atributo para quien lea el DOM. */
    if (eje.unidad) graf.setAttribute('data-unidad', eje.unidad);
    if (prev.lectura) a.appendChild(nodo('p', 'oo-lectura', prev.lectura));
    if (prev.pie) {
      const p = nodo('p', 'oo-pie', prev.pie);
      if (prev.fuente) p.setAttribute('data-fuente', prev.fuente);
      a.appendChild(p);
    }
  }

  /* ----------------------------------------------------------------------
     ACTO 6 · LOS DOS PERFILES  ·  el argumento territorial entero
     ---------------------------------------------------------------------- */
  const perf = d.perfiles;
  let lienzoPerfiles = null;
  if (perf && Array.isArray(perf.islas) && perf.islas.length) {
    const a = crearActo('', perf.rotulo, perf.subrotulo);
    lienzoPerfiles = nodo('div', 'oo-lienzo oo-lienzo--perfiles');
    a.appendChild(lienzoPerfiles);

    const lecturas = nodo('div', 'oo-lecturas');
    perf.islas.forEach((isla) => {
      const caja = nodo('div', 'oo-lectura-isla');
      caja.appendChild(nodoHaw('p', 'oo-lectura-isla__isla', isla.nombre));
      if (isla.lectura) caja.appendChild(nodo('p', 'oo-lectura-isla__texto', isla.lectura));
      lecturas.appendChild(caja);
    });
    a.appendChild(lecturas);

    if (perf.lecturaConjunta) a.appendChild(nodo('p', 'oo-remate', perf.lecturaConjunta));

    const pies = [];
    if (perf.umbral && perf.umbral.etiqueta) pies.push(perf.umbral.etiqueta);
    if (perf.nota) pies.push(perf.nota);
    if (perf.deriva && perf.deriva.nota) pies.push(perf.deriva.nota);
    pies.forEach((t) => a.appendChild(nodo('p', 'oo-pie', t)));
  }

  /* ----------------------------------------------------------------------
     ACTO 7 · LA FAMILIA QUE SE CORTA
     ---------------------------------------------------------------------- */
  const lin = d.linaje;
  let lienzoLinaje = null;
  if (lin && lin.familia) {
    const a = crearActo('', lin.etiqueta);
    lienzoLinaje = nodo('div', 'oo-lienzo oo-lienzo--linaje');
    a.appendChild(lienzoLinaje);
    if (lin.pie) a.appendChild(nodo('p', 'oo-lectura', lin.pie));
    if (lin.advertencia) {
      const av = nodo('p', 'oo-aviso', lin.advertencia);
      if (lin.fuente) av.setAttribute('data-fuente', lin.fuente);
      a.appendChild(av);
    }
  }

  /* ----------------------------------------------------------------------
     ACTO 8 · EL ARCA
     Las dos cifras son de fuentes y fechas distintas, asi que NO se restan ni
     se rotula una diferencia. La fila de puntos solo pinta los dos numeros:
     41 marcas, 29 encendidas. Los puntos apagados no llevan rotulo.
     ---------------------------------------------------------------------- */
  const arca = d.arca;
  if (arca && arca.de && arca.a) {
    const a = crearActo('', arca.rotulo);
    const caja = nodo('div', 'oo-arca');
    [[arca.de, false], [arca.a, true]].forEach(([c, baja]) => {
      const col = nodo('div', 'oo-arca__cifra');
      col.appendChild(nodo('p', 'oo-arca__valor' + (baja ? ' oo-arca__valor--baja' : ''), c.valor));
      col.appendChild(nodo('p', 'oo-arca__etiq', c.etiqueta));
      if (c.fuente) col.setAttribute('data-fuente', c.fuente);
      caja.appendChild(col);
    });
    a.appendChild(caja);

    const total = Number(arca.de.valor) || 0;
    const vivos = Number(arca.a.valor) || 0;
    if (total > 0 && total <= 400) {
      const puntos = nodo('div', 'oo-puntos');
      puntos.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < total; i++) {
        const p = nodo('span', 'oo-punto' + (i >= vivos ? ' oo-punto--apagado' : ''));
        if (i >= vivos && !reducido) {
          p.style.transitionDelay = (260 + (i - vivos) * 55) + 'ms';
        }
        puntos.appendChild(p);
      }
      a.appendChild(puntos);
    }
    if (arca.perdidas) a.appendChild(nodo('p', 'oo-pie', arca.perdidas));
    if (arca.pie) a.appendChild(nodo('p', 'oo-lectura', arca.pie));
  }

  /* ----------------------------------------------------------------------
     ACTO 9 · CRONOLOGIA
     ---------------------------------------------------------------------- */
  if (Array.isArray(d.cronologia) && d.cronologia.length) {
    const a = crearActo('');
    const linea = nodo('div', 'oo-cronologia');
    d.cronologia.forEach((h) => {
      const caja = nodo('div', 'oo-hito' + (h.hito ? ' oo-hito--clave' : ''));
      caja.appendChild(nodo('p', 'oo-hito__ano', h.ano));
      if (h.titulo) caja.appendChild(nodo('p', 'oo-hito__titulo', h.titulo));
      if (h.fecha) caja.appendChild(nodo('p', 'oo-hito__fecha', h.fecha));
      if (h.texto) caja.appendChild(nodo('p', 'oo-hito__texto', h.texto));
      if (h.fuente) caja.setAttribute('data-fuente', h.fuente);
      linea.appendChild(caja);
    });
    a.appendChild(linea);
  }

  /* ----------------------------------------------------------------------
     ACTO 10 · LA ENTREGA
     ---------------------------------------------------------------------- */
  const ent = d.entrega;
  if (ent && ent.texto) {
    const a = crearActo('oo-entrega');
    if (ent.palabra) a.appendChild(nodoHaw('p', 'oo-entrega__palabra', ent.palabra));
    a.appendChild(nodo('p', 'oo-entrega__texto', ent.texto));
    if (ent.etiquetaEnlaces) {
      const et = nodo('p', 'etiqueta', ent.etiquetaEnlaces);
      et.style.marginTop = 'var(--e-5)';
      a.appendChild(et);
    }
    if (Array.isArray(ent.enlaces)) {
      const fila = nodo('div', 'oo-saltos');
      ent.enlaces.forEach((lk) => {
        const b = nodo('button', 'oo-salto-nodo');
        b.type = 'button';
        b.appendChild(nodoHaw('span', '', lk.nombre));
        b.setAttribute('data-ir', lk.id);
        b.addEventListener('click', () => {
          if (ctx && typeof ctx.ir === 'function') { ctx.ir(lk.id); return; }
          /* Sin API de navegacion en ctx: se avisa hacia arriba desde `el`,
             que es territorio de la escena, y el router de app.js decide. */
          el.dispatchEvent(new CustomEvent('visor:ir', {
            bubbles: true, detail: { id: lk.id, desde: meta.id }
          }));
        });
        fila.appendChild(b);
      });
      a.appendChild(fila);
    }
  }

  /* ======================================================================
     3. LIENZOS
     ====================================================================== */

  /* --- 3.1 estado compartido de animacion ------------------------------- */
  const estado = {
    canto: 0,      // 0..1  avance del canto y de la respuesta
    clima: 0,      // 0..1  ascenso de la linea del umbral
    corte: 0,      // 0..1  el corte de la rama
  };
  let avisadoRemate = false;
  let avisadoCorte = false;

  /* --- 3.2 el canto ------------------------------------------------------ */
  let cvCanto = null;
  if (lienzoCanto) {
    cvCanto = prepararCanvas(lienzoCanto, { alRedimensionar: () => pintarCanto() });
  }

  /** Una frase de sonido, dibujada como peine de amplitud simetrico sobre la
   *  linea de reposo. NO es un espectrograma ni una transcripcion: es una
   *  marca esquematica, determinista, sin ninguna lectura de frecuencia.
   *  `dura` da la envolvente recta de una maquina; sin ella, la curva de una
   *  voz, que es como describe el documento este canto.
   *  `densidad` es el paso del peine en pixeles CSS. */
  function trazoSonido(c, x0, ancho, yBase, alto, color, op) {
    if (!(ancho > 0) || !(alto > 0)) return;
    const dura = !!(op && op.dura);
    const semilla = (op && op.semilla !== undefined) ? op.semilla : 1;
    const paso = (op && op.densidad) || 2.4;
    const n = Math.max(2, Math.round(ancho / paso));
    c.save();
    c.strokeStyle = color;
    c.lineWidth = dura ? 1.4 : 1.1;
    c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const env = dura
        ? (t < 0.05 || t > 0.95 ? 0.1 : 1)
        : Math.pow(Math.sin(Math.PI * t), 0.62);
      const osc = dura
        ? 0.84 + 0.16 * ruido(i, semilla)
        : 0.34 + 0.66 * Math.abs(Math.sin(t * Math.PI * 6.5 + semilla * 1.7));
      const a = alto * env * osc;
      const x = x0 + t * ancho;
      c.moveTo(x, yBase - a);
      c.lineTo(x, yBase + a);
    }
    c.stroke();
    c.restore();
  }

  function pintarCanto() {
    if (!cvCanto) return;
    const c = cvCanto.ctx, w = cvCanto.w, h = cvCanto.h;
    cvCanto.limpiar();
    if (w < 8 || h < 8) return;

    const margen = w < 480 ? 10 : 18;
    const ancho = w - margen * 2;
    const yA = h * 0.27;
    const yB = h * 0.74;
    const q = estado.canto;

    const cTenue = tk(T_TENUE);
    const cSuave = tk(T_SUAVE);
    const cCalido = tk(T_DATO);

    /* linea de reposo de los dos pentagramas */
    c.save();
    c.strokeStyle = tk(T_MAR);
    c.lineWidth = 1;
    [yA, yB].forEach((y) => {
      c.beginPath();
      c.moveTo(margen, y);
      c.lineTo(w - margen, y);
      c.stroke();
    });
    c.restore();

    /* --- pentagrama A · 1975 · el canto conservado ---------------------- */
    const qa = tramo(q, 0, 0.58);
    const limiteA = margen + ancho * qa;
    const alturaA = Math.min(46, h * 0.17);
    const nSilbidos = 11;
    c.save();
    c.beginPath();
    c.rect(margen - 1, 0, ancho * qa + 2, h);
    c.clip();
    for (let i = 0; i < nSilbidos; i++) {
      const t0 = 0.02 + i * (0.96 / nSilbidos);
      const anchoS = (0.96 / nSilbidos) * ancho * (0.42 + ruido(i, 3) * 0.3);
      const x0 = margen + t0 * ancho;
      if (x0 > limiteA) break;
      const alto = alturaA * (0.45 + ruido(i, 7) * 0.55);
      trazoSonido(c, x0, anchoS, yA, alto, cSuave, { semilla: i + 1 });
    }
    c.restore();
    /* cabeza del avance: un filo de luz, no un punto gordo */
    if (qa > 0.004 && qa < 0.999) {
      c.save();
      c.strokeStyle = cSuave;
      c.lineWidth = 1;
      c.globalAlpha = 0.55;
      c.beginPath();
      c.moveTo(limiteA, yA - alturaA * 0.9);
      c.lineTo(limiteA, yA + alturaA * 0.9);
      c.stroke();
      c.restore();
    }

    /* --- pentagrama B · 1987 · la grabadora llama, el pajaro responde ---- */
    const qb = tramo(q, 0.56, 1);
    if (qb > 0) {
      const alturaB = Math.min(34, h * 0.13);
      /* 1. la llamada grabada: envolvente recta, en tinta tenue. Es una
            maquina, y por eso tiene cantos rectos y amplitud constante. */
      c.save();
      c.beginPath();
      c.rect(margen - 1, 0, ancho * limitar(qb / 0.42, 0, 1) * 0.40 + 2, h);
      c.clip();
      for (let i = 0; i < 4; i++) {
        const x0 = margen + (0.025 + i * 0.095) * ancho;
        trazoSonido(c, x0, 0.052 * ancho, yB, alturaB * 0.58, cTenue, { dura: true, semilla: i + 11 });
      }
      c.restore();

      /* 2. LA RESPUESTA. El unico uso del acento calido en toda la escena. */
      const apQ = tramo(qb, 0.45, 0.78);
      const xr = margen + 0.46 * ancho;
      const anchoR = 0.085 * ancho;
      if (apQ > 0) {
        const altoR = alturaB * (0.55 + 0.6 * apQ);
        brillo(c, xr + anchoR / 2, yB, altoR * 3.2 * apQ, T_DATO, { intensidad: 0.22 * apQ });
        c.save();
        c.globalAlpha = apQ;
        trazoSonido(c, xr, anchoR, yB, altoR, cCalido, { semilla: 5, densidad: 2 });
        c.restore();
      }

      /* 3. DESPUES. La linea se queda plana hasta el borde. No es un hueco de
            duo (eso lo prohiben los datos): es el tramo posterior al ultimo
            dato de la especie, y por eso empieza DESPUES de la respuesta. */
      const planoQ = tramo(qb, 0.72, 1);
      if (planoQ > 0) {
        const x0 = xr + anchoR + 10;
        const x1 = x0 + (w - margen - x0) * planoQ;
        c.save();
        c.strokeStyle = cTenue;
        c.lineWidth = 1.25;
        c.beginPath();
        c.moveTo(x0, yB);
        c.lineTo(x1, yB);
        c.stroke();
        if (planoQ > 0.985) {
          c.beginPath();
          c.moveTo(w - margen, yB - 5);
          c.lineTo(w - margen, yB + 5);
          c.stroke();
        }
        c.restore();
      }
    }

    /* --- rotulos de los dos pentagramas (fechas, que son el argumento) --- */
    const tamR = w < 480 ? 10 : 11;
    if (g.fecha) {
      texto(c, g.fecha, margen, yA - Math.min(46, h * 0.17) - 14, {
        tam: tamR, peso: 600, color: T_TENUE, espaciado: 0.8, maxAncho: ancho
      });
    }
    const fichaDatos = d.ficha || {};
    const cronoHito = Array.isArray(d.cronologia)
      ? d.cronologia.filter((x) => x && x.hito)[0]
      : null;
    if (cronoHito && cronoHito.fecha && qb > 0) {
      c.save();
      c.globalAlpha = Math.min(1, qb * 2);
      texto(c, cronoHito.fecha, margen, yB - Math.min(34, h * 0.13) - 14, {
        tam: tamR, peso: 600, color: T_TENUE, espaciado: 0.8, maxAncho: ancho
      });
      c.restore();
    }
    if (fichaDatos.rotulo && qb > 0.8) {
      c.save();
      c.globalAlpha = tramo(qb, 0.8, 1);
      texto(c, fichaDatos.rotulo, w - margen, yB + Math.min(34, h * 0.13) + 22, {
        tam: tamR, peso: 600, color: T_SUAVE, alinear: 'right', maxAncho: ancho
      });
      c.restore();
    }
  }

  /* --- 3.3 los dos perfiles --------------------------------------------- */
  let cvPerf = null;
  if (lienzoPerfiles) {
    cvPerf = prepararCanvas(lienzoPerfiles, { alRedimensionar: () => pintarPerfiles() });
  }

  /* Geometria del ascenso de la linea. El destino NO es una tasa inventada:
     es la cumbre de la isla mas baja de las dos, porque ahi es donde su cuna
     verde vale exactamente cero. deriva.amplitud actua de minimo. */
  const escalaMax = (perf && perf.escalaVertical && perf.escalaVertical.max) || 3200;
  const umbralM = (perf && perf.umbral && perf.umbral.metros) || 0;
  const islaBaja = perf && Array.isArray(perf.islas) && perf.islas.length
    ? perf.islas.reduce((a2, b2) => ((b2.cumbreM || 0) < (a2.cumbreM || 0) ? b2 : a2))
    : null;
  const amplitud = (perf && perf.deriva && perf.deriva.amplitud) || 0;
  const ascenso = Math.max(
    amplitud * escalaMax,
    islaBaja ? Math.max(0, (islaBaja.cumbreM || 0) - umbralM) : 0
  );

  function pintarPerfiles() {
    if (!cvPerf || !perf) return;
    const c = cvPerf.ctx, w = cvPerf.w, h = cvPerf.h;
    cvPerf.limpiar();
    if (w < 8 || h < 8) return;

    const apilado = w < 620;
    const islas = perf.islas;
    const q = estado.clima;
    const lineaM = umbralM + ascenso * q;

    const cUmbral = tk(T_UMBRAL);
    const cBosque = tk(T_BOSQUE);
    const cTenue = tk(T_TENUE);

    const hueco = apilado ? 26 : 22;
    const pad = w < 480 ? 12 : 20;
    const altoRotulo = 30;

    const cajas = islas.map((isla, i) => {
      if (apilado) {
        const altoCaja = (h - hueco) / islas.length;
        return { isla: isla, x: pad, y: i * (altoCaja + hueco) + altoRotulo, w: w - pad * 2, h: altoCaja - altoRotulo - 10 };
      }
      const anchoCaja = (w - pad * 2 - hueco) / islas.length;
      return { isla: isla, x: pad + i * (anchoCaja + hueco), y: altoRotulo, w: anchoCaja, h: h - altoRotulo - 34 };
    });

    cajas.forEach((caja) => {
      const isla = caja.isla;
      const aM = (m) => caja.y + caja.h - (limitar(m, 0, escalaMax) / escalaMax) * caja.h;
      const aX = (t) => caja.x + limitar(t, 0, 1) * caja.w;
      const perfil = Array.isArray(isla.perfil) ? isla.perfil : [];
      if (perfil.length < 2) return;

      const puntos = perfil.map((p) => ({ x: aX(p[0]), y: aM(p[1]) }));
      const base = caja.y + caja.h;
      const yLinea = aM(lineaM);
      const cIsla = tk(isla.token || '--acento');

      /* mar, como una lamina de fondo, no como un color protagonista */
      c.save();
      c.globalAlpha = 0.5;
      c.fillStyle = tk(T_MAR);
      c.fillRect(caja.x, base - 2, caja.w, 3);
      c.restore();

      /* cuerpo de la isla: ceniza con temperatura */
      const grad = c.createLinearGradient(0, caja.y, 0, base);
      grad.addColorStop(0, tk('--lava-4'));
      grad.addColorStop(1, tk('--lava-2'));
      c.save();
      lineaSuave(c, puntos, { tension: 0.42 });
      c.lineTo(caja.x + caja.w, base);
      c.lineTo(caja.x, base);
      c.closePath();
      c.fillStyle = grad;
      c.fill();
      c.restore();

      /* LA CUNA VERDE: la parte de la isla que queda POR ENCIMA de la linea.
         Se recorta por arriba, asi que cuando la linea alcanza la cumbre la
         cuna desaparece sola, sin ningun caso especial. */
      c.save();
      c.beginPath();
      c.rect(caja.x, caja.y - 4, caja.w, Math.max(0, yLinea - (caja.y - 4)));
      c.clip();
      lineaSuave(c, puntos, { tension: 0.42 });
      c.lineTo(caja.x + caja.w, base);
      c.lineTo(caja.x, base);
      c.closePath();
      c.fillStyle = cBosque;
      c.globalAlpha = 0.82;
      c.fill();
      c.restore();

      /* perfil del terreno, en el color de la isla */
      c.save();
      c.strokeStyle = cIsla;
      c.lineWidth = 1.4;
      c.lineJoin = 'round';
      lineaSuave(c, puntos, { tension: 0.42 });
      c.stroke();
      c.restore();

      /* fantasma del umbral de origen: discontinuo, para que el ascenso se
         lea como ascenso. Lo discontinuo es normativa o limite. */
      const yOrigen = aM(umbralM);
      c.save();
      c.strokeStyle = cUmbral;
      c.globalAlpha = 0.3;
      c.lineWidth = 1;
      c.setLineDash([3, 5]);
      c.beginPath();
      c.moveTo(caja.x, yOrigen);
      c.lineTo(caja.x + caja.w, yOrigen);
      c.stroke();
      c.setLineDash([]);
      c.restore();

      /* la linea del umbral, en su posicion actual */
      c.save();
      c.strokeStyle = cUmbral;
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(caja.x, yLinea);
      c.lineTo(caja.x + caja.w, yLinea);
      c.stroke();
      c.restore();

      /* cumbre: nombre SIN cota (perfiles.mostrarCotas es false) */
      let masAlto = puntos[0];
      for (let i = 1; i < puntos.length; i++) if (puntos[i].y < masAlto.y) masAlto = puntos[i];
      if (isla.cumbreNombre && perf.mostrarCotas !== true) {
        c.save();
        c.strokeStyle = cTenue;
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(masAlto.x, masAlto.y - 4);
        c.lineTo(masAlto.x, masAlto.y - 12);
        c.stroke();
        c.restore();
        texto(c, isla.cumbreNombre, masAlto.x, masAlto.y - 17, {
          tam: w < 480 ? 10 : 11, peso: 500, color: T_SUAVE,
          alinear: 'center', fuente: '--fuente-texto'
        });
      }

      /* nombre de la isla */
      texto(c, isla.nombre, caja.x, caja.y - 12, {
        tam: w < 480 ? 14 : 16, peso: 600, color: isla.token || T_TINTA,
        fuente: '--fuente-titulo'
      });
    });

    /* rotulo del umbral sourceado, una sola vez, abajo a la izquierda */
    if (perf.umbral && perf.umbral.etiqueta) {
      texto(c, perf.umbral.etiqueta, pad, h - 12, {
        tam: w < 480 ? 10 : 11, peso: 500, color: T_UMBRAL, maxAncho: w - pad * 2, maxLineas: 1
      });
    }
    /* rotulo de la deriva, sin ninguna cifra: no hay tasa publicada */
    if (perf.deriva && perf.deriva.activa && perf.deriva.etiqueta && estado.clima > 0.02) {
      c.save();
      c.globalAlpha = Math.min(1, estado.clima * 1.6);
      texto(c, perf.deriva.etiqueta, w - pad, h - 12, {
        tam: w < 480 ? 10 : 11, peso: 500, color: T_TENUE, alinear: 'right',
        maxAncho: w * 0.6, maxLineas: 1
      });
      c.restore();
    }

    if (!avisadoRemate && estado.clima > 0.985 && perf.lecturaConjunta) {
      avisadoRemate = true;
      anuncia(perf.lecturaConjunta);
    }
  }

  /* --- 3.4 la rama que se corta ----------------------------------------- */
  let cvLin = null;
  if (lienzoLinaje) {
    cvLin = prepararCanvas(lienzoLinaje, { alRedimensionar: () => pintarLinaje() });
  }

  function pintarLinaje() {
    if (!cvLin || !lin) return;
    const c = cvLin.ctx, w = cvLin.w, h = cvLin.h;
    cvLin.limpiar();
    if (w < 8 || h < 8) return;

    const q = estado.corte;
    const estrecho = w < 520;
    const pad = estrecho ? 12 : 22;
    const anchoRotulo = estrecho ? 104 : 148;

    const xRaiz = pad;
    const xCorte = pad + (w - pad * 2) * 0.17;
    const xSplit = pad + (w - pad * 2) * 0.30;
    const xClado = pad + (w - pad * 2) * 0.52;
    const xPunta = w - pad - anchoRotulo;

    /* las puntas: los cuatro ʻoʻo por isla y el kioea, en el orden del dato */
    const porIsla = Array.isArray(lin.ooPorIsla) ? lin.ooPorIsla : [];
    const puntas = porIsla.map((n) => ({ nombre: n, clado: 'moho' }));
    if (lin.otraEspecie) puntas.push({ nombre: lin.otraEspecie, clado: 'otro' });
    if (!puntas.length) return;

    const alto = h - 34;
    const sep = alto / (puntas.length + 0.6);
    puntas.forEach((p, i) => { p.y = 26 + sep * (i + 0.5); });

    const mohos = puntas.filter((p) => p.clado === 'moho');
    const otros = puntas.filter((p) => p.clado === 'otro');
    const yMoho = mohos.length ? mohos.reduce((s, p) => s + p.y, 0) / mohos.length : h / 2;
    const yOtro = otros.length ? otros.reduce((s, p) => s + p.y, 0) / otros.length : h / 2;
    const yRaiz = (yMoho + yOtro) / 2;

    /* La ultima en apagarse es la primera isla del dato, que es Kauaʻi: el
       dossier dice que la familia se cierra cuando ese pajaro deja de
       responder. Las demas se apagan juntas, sin insinuar un orden de fechas
       que no tenemos. */
    const qOtras = tramo(q, 0.05, 0.42);
    const qUltima = tramo(q, 0.44, 0.70);
    const qTajo = tramo(q, 0.70, 1);

    const cTinta = tk(T_TINTA);
    const cSuave = tk(T_SUAVE);
    const cAusente = tk(T_AUSENTE);
    const cTenue = tk(T_TENUE);

    function mezclaApagado(qq) { return qq > 0.5 ? cAusente : cSuave; }

    c.save();
    c.lineWidth = 1.4;
    c.lineCap = 'round';
    c.lineJoin = 'round';

    /* tronco hasta el reparto, en dos trozos para poder abrir el tajo */
    const abertura = qTajo * (estrecho ? 9 : 13);
    const caida = qTajo * (estrecho ? 4 : 7);

    c.strokeStyle = qTajo > 0.4 ? cAusente : cTinta;
    c.beginPath();
    c.moveTo(xRaiz, yRaiz);
    c.lineTo(xCorte - abertura / 2, yRaiz);
    c.stroke();

    /* todo lo que esta a la derecha del tajo cae un poco y se va a ceniza */
    c.save();
    c.translate(0, caida);
    c.globalAlpha = 1 - qTajo * 0.35;
    c.strokeStyle = qTajo > 0.4 ? cAusente : cTinta;
    c.beginPath();
    c.moveTo(xCorte + abertura / 2, yRaiz);
    c.lineTo(xSplit, yRaiz);
    c.moveTo(xSplit, yMoho);
    c.lineTo(xSplit, yOtro);
    c.lineTo(xSplit, yOtro);
    c.stroke();

    /* clado Moho */
    c.beginPath();
    c.moveTo(xSplit, yMoho);
    c.lineTo(xClado, yMoho);
    if (mohos.length > 1) {
      c.moveTo(xClado, mohos[0].y);
      c.lineTo(xClado, mohos[mohos.length - 1].y);
    }
    c.stroke();

    /* ramas terminales */
    puntas.forEach((p, i) => {
      const esUltima = p.clado === 'moho' && i === 0;
      const qq = esUltima ? qUltima : qOtras;
      const desde = p.clado === 'moho' ? xClado : xSplit;
      c.save();
      c.strokeStyle = qq > 0.5 ? mezclaApagado(qq) : cTinta;
      c.globalAlpha = 1 - qq * 0.28;
      c.beginPath();
      c.moveTo(desde, p.y);
      c.lineTo(xPunta, p.y);
      c.stroke();
      /* barra terminal: la convencion del taxon que ya no esta */
      if (qq > 0.25) {
        c.globalAlpha = tramo(qq, 0.25, 1);
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(xPunta, p.y - 6);
        c.lineTo(xPunta, p.y + 6);
        c.stroke();
      }
      c.restore();
      texto(c, p.nombre, xPunta + 9, p.y + 4, {
        tam: estrecho ? 11 : 12,
        peso: esUltima ? 600 : 400,
        color: qq > 0.5 ? T_SUAVE : T_TINTA,
        maxAncho: anchoRotulo - 10,
        maxLineas: 2,
        alto: estrecho ? 13 : 14
      });
    });
    c.restore();   // fin del grupo caido
    c.restore();   // fin del grupo de trazo

    /* el tajo: dos filos cortos, perpendiculares al tronco */
    if (qTajo > 0.02) {
      c.save();
      c.strokeStyle = tk(T_UMBRAL);
      c.globalAlpha = Math.min(1, qTajo * 1.8) * 0.9;
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(xCorte - abertura / 2, yRaiz - 7);
      c.lineTo(xCorte - abertura / 2, yRaiz + 7);
      c.moveTo(xCorte + abertura / 2, yRaiz - 7 + caida);
      c.lineTo(xCorte + abertura / 2, yRaiz + 7 + caida);
      c.stroke();
      c.restore();
    }

    /* rotulos de la familia y de los dos generos */
    if (lin.familia) {
      texto(c, lin.familia, xRaiz, yRaiz - 14, {
        tam: estrecho ? 12 : 14, peso: 600,
        color: qTajo > 0.5 ? T_SUAVE : T_TINTA, fuente: '--fuente-titulo'
      });
    }
    const generos = Array.isArray(lin.generos) ? lin.generos : [];
    if (generos[0] && mohos.length) {
      texto(c, generos[0], xClado, mohos[0].y - 13, {
        tam: estrecho ? 10 : 11, peso: 500, color: T_TENUE
      });
    }
    if (generos[1] && otros.length) {
      texto(c, generos[1], xSplit, yOtro + 18 + caida, {
        tam: estrecho ? 10 : 11, peso: 500, color: T_TENUE
      });
    }

    if (!avisadoCorte && q > 0.985 && lin.pie) {
      avisadoCorte = true;
      anuncia(lin.pie);
    }
  }

  function pintarTodo() {
    pintarCanto();
    pintarPerfiles();
    pintarLinaje();
  }

  /* ======================================================================
     4. MOVIMIENTO
     ====================================================================== */

  const cancelables = [];
  let observador = null;
  let quitarRaf = null;
  let muerto = false;
  let sucio = true;

  /** Progreso local de un elemento: 0 cuando entra por abajo, 1 cuando ya ha
   *  cruzado el centro de la ventana. Es el reloj de las dos piezas que el
   *  lector mueve con el scroll. */
  function progresoLocal(elemento) {
    if (!elemento) return 0;
    const r = elemento.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight || 1;
    const recorrido = r.height + vh * 0.5;
    if (recorrido <= 0) return 0;
    return limitar((vh * 0.9 - r.top) / recorrido, 0, 1);
  }

  /* --- camino de movimiento reducido: estado final y punto -------------- */
  if (reducido) {
    estado.canto = 1;
    estado.clima = 1;
    estado.corte = 1;
    actos.forEach((a) => a.classList.add('oo-visible'));
    /* El primer alRedimensionar de prepararCanvas llega en un microtask, asi
       que el pintado definitivo ocurre ahi; esta llamada cubre el caso de que
       el tamano no cambie. */
    queueMicrotask(pintarTodo);
  } else {
    /* --- 4.1 el silencio de apertura ----------------------------------- */
    const msSilencio = (d.apertura && d.apertura.ms) || 0;

    /** Lo que empieza cuando acaba el silencio. */
    function arrancar() {
      if (muerto) return;

      /* revelado de actos y disparos de una sola vez */
      observador = new IntersectionObserver((entradas) => {
        entradas.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('oo-visible');
          if (e.target === lienzoLinaje) {
            observador.unobserve(e.target);
            cancelables.push(interpolar(0, 1, 1500, (v) => {
              estado.corte = v;
              sucio = true;
            }, { facil: facil.suave }));
          }
        });
      }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });

      actos.forEach((a) => { if (a !== actoSilencio) observador.observe(a); });
      if (lienzoLinaje) observador.observe(lienzoLinaje);

      /* bucle: solo recalcula lo que depende del scroll y repinta si cambio */
      let qCantoAnt = -1, qClimaAnt = -1, qCorteAnt = -1;
      quitarRaf = (ctx && typeof ctx.raf === 'function') ? ctx.raf(() => {
        if (muerto) return;
        if (lienzoCanto) estado.canto = facil.suave(progresoLocal(lienzoCanto));
        if (lienzoPerfiles) estado.clima = facil.suave(progresoLocal(lienzoPerfiles));
        const cambio = Math.abs(estado.canto - qCantoAnt) > 0.0015 ||
                       Math.abs(estado.clima - qClimaAnt) > 0.0015 ||
                       Math.abs(estado.corte - qCorteAnt) > 0.0015;
        if (!cambio && !sucio) return;
        qCantoAnt = estado.canto; qClimaAnt = estado.clima; qCorteAnt = estado.corte;
        sucio = false;
        pintarTodo();
      }) : null;

      pintarTodo();
      if (d.apertura && d.apertura.etiqueta) anuncia(d.apertura.etiqueta);
    }

    if (msSilencio > 0) {
      /* interpolar con retardo y duracion minima: da un cancelador de verdad,
         que es lo que hay que meter en destruir(). Nada de setInterval. */
      cancelables.push(interpolar(0, 1, 1, () => {}, {
        retardo: msSilencio, alFinal: arrancar
      }));
    } else {
      arrancar();
    }
  }

  /* --- 4.2 repintar si cambian los tokens (tema, alto contraste) -------- */
  function alCambiarTokens() { sucio = true; pintarTodo(); }
  window.addEventListener('visor:tokens', alCambiarTokens);

  /* ======================================================================
     5. DESTRUIR
     ====================================================================== */
  return {
    destruir() {
      muerto = true;
      window.removeEventListener('visor:tokens', alCambiarTokens);
      cancelables.forEach((f) => { if (typeof f === 'function') f(); });
      cancelables.length = 0;
      if (typeof quitarRaf === 'function') quitarRaf();
      quitarRaf = null;
      if (observador) { observador.disconnect(); observador = null; }
      if (cvCanto) { cvCanto.destruir(); cvCanto = null; }
      if (cvPerf) { cvPerf.destruir(); cvPerf = null; }
      if (cvLin) { cvLin.destruir(); cvLin = null; }
      if (hoja.parentNode) hoja.parentNode.removeChild(hoja);
      el.textContent = '';
    }
  };
}
