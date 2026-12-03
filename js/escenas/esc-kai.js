// ===========================================================================
// js/escenas/esc-kai.js  ·  ESCENA 'oceano'  ·  seccion 1, kai
// ---------------------------------------------------------------------------
// Lo que dibuja, en tres paneles y en este orden:
//
//   A. LA REGLA DE ESCALA HONESTA (datos.escenaDatos.areas)
//      Dos areas DISJUNTAS, lado a lado y a escala verdadera entre si
//      (1 : 90,7 en area; 1 : 9,52 en lado). Nunca concentricas, nunca
//      anidadas: anidar la tierra dentro del monumento es una afirmacion
//      geografica falsa, y el propio dato lo dice en `areas.prohibido`.
//      Se dibuja dos veces a proposito y con dos papeles distintos:
//        · una tira SVG estatica, que es LA COMPARACION y no se mueve nunca;
//        · un escenario de canvas con UN SOLO zoom continuo del cuadrado del
//          monumento al cuadrado de la tierra. El zoom lineal es 9,52x y el
//          contador de area cae 90,7x, que es su cuadrado: la animacion ES la
//          perdida de escala, no un efecto de entrada. La retícula de fondo
//          va en coordenadas de mundo para que el zoom se VEA pasar.
//      La segunda cifra que el mismo sitio oficial publica para el monumento
//      (la de /about/) va dentro del cuadrado grande como cuadrado punteado a
//      escala verdadera: es la contradiccion de la fuente, a la vista.
//
//   B. LA CINTA DEL PUNTO CALIENTE (datos.escenaDatos.cadena)
//      Proyeccion oblicua escrita a mano (js/lib/proyeccion.js). EJES
//      ORDINALES: X = `orden`, Y = la misma posicion leida como edad. NI UN
//      NUMERO en los ejes, porque nuestras fuentes no publican edades en Ma
//      ni distancias al punto caliente para estos lugares. El tamano del
//      punto codifica GRUPO, nunca area emergida (no tenemos areas por isla).
//      "Rewind the plate" corre la cadena un paso al noroeste. La marca de
//      cada nodo pasa a ser la del hueco que ocupa: submarino -> principal
//      -> nwhi -> fuera. Esa escalera no la inventamos: es el propio orden
//      que traen los datos. Significado: el territorio es temporal.
//
//   C. LA BISAGRA (datos.escenaDatos.bisagra)
//      Los dos literales, con su sujeto entero, y el boton al nodo 9.
//      `bisagra.noPublicar` es una instruccion para el autor: NO se pinta.
//
// CONTRATO QUE CUMPLE ESTE ARCHIVO
//   · Ni una frase escrita aqui dentro: todo el texto visible sale de `datos`.
//     Las dos unidades que no estan en `escenaDatos` ('km²' y 'sq mi') se
//     LEEN de `datos.cifras` por coincidencia de valor; si no se encuentran,
//     no se imprime unidad. La escena no inventa texto.
//   · Ni un hex: todo color es var(--x) en CSS y ctx.token('--x') en canvas.
//   · Canvas con devicePixelRatio y ResizeObserver (via lib/dibujo.js).
//   · ctx.reducido pinta el estado final sin un solo movimiento.
//   · Nunca requestAnimationFrame directo: solo ctx.raf. Si el nucleo no da
//     ctx.raf, la escena se comporta como si fuera reducida.
//   · 375 px sin scroll horizontal.
//
// CONVENIO QUE EL INTEGRADOR TIENE QUE ENGANCHAR
//   El boton de `bisagra.enlaceDiferido` no navega solo: emite un evento
//   'visor:ir' que burbujea desde `el`, con detail { destino: 'wao-akua' }.
//   app.js escucha ese evento y llama a su router.
//
// Ortografia: la ʻokina es U+02BB. Archivo en UTF-8, escrito con Write.
// ===========================================================================

import { prepararCanvas, texto, brillo } from '../lib/dibujo.js';
import { crearCamara, proyectar } from '../lib/proyeccion.js';
import { facil } from '../lib/animacion.js';
import { alfa, mezcla } from '../lib/color.js';

export const meta = { id: 'kai', necesita: ['canvas'] };

/* ===========================================================================
   0. UTILIDADES LOCALES
   =========================================================================== */

function crear(etiqueta, clase, contenido) {
  const n = document.createElement(etiqueta);
  if (clase) n.className = clase;
  if (contenido !== undefined && contenido !== null && contenido !== '') {
    n.textContent = String(contenido);
  }
  return n;
}

function poner(padre, ...hijos) {
  for (const hijo of hijos) if (hijo) padre.appendChild(hijo);
  return padre;
}

// Agrupa de tres en tres con coma, igual que el modulo de contenido escribe
// sus cifras ('16,640', '1,508,870'). Sin decimales: todas las areas del
// dossier son enteras.
function agrupar(n) {
  const entero = Math.round(Math.abs(n));
  const s = String(entero);
  let salida = '';
  for (let i = 0; i < s.length; i++) {
    if (i > 0 && (s.length - i) % 3 === 0) salida += ',';
    salida += s[i];
  }
  return (n < 0 ? '-' : '') + salida;
}

function entre(a, b, t) { return a + (b - a) * t; }

// Interpolacion en espacio logaritmico. Es la que hace que un zoom de 9,5x y
// una caida de area de 90,7x se perciban a velocidad constante; en lineal la
// primera mitad del gesto se come casi todo el recorrido.
function entreLog(a, b, t) { return Math.exp(entre(Math.log(a), Math.log(b), t)); }

function aprieta(v, min, max) { return v < min ? min : v > max ? max : v; }

/* ---------------------------------------------------------------------------
   Las dos unidades que escenaDatos no trae, leidas de datos.cifras.
   km²  : la cifra cuyo valor coincide con un area del panel A.
   sq mi: la unica abreviatura que aparece en las etiquetas de esas cifras.
   Si alguna falta, se devuelve '' y simplemente no se imprime.
   --------------------------------------------------------------------------- */
function leerUnidades(datos, areas) {
  const salida = { km2: '', mi2: '' };
  const cifras = Array.isArray(datos && datos.cifras) ? datos.cifras : [];
  const objetivo = new Set();
  const comparacion = (areas && areas.comparacion) || [];
  for (const c of comparacion) if (c && typeof c.km2 === 'number') objetivo.add(agrupar(c.km2));

  for (const c of cifras) {
    if (!c) continue;
    if (!salida.km2 && c.unidad && objetivo.has(String(c.valor))) salida.km2 = String(c.unidad);
    if (!salida.mi2 && typeof c.etiqueta === 'string') {
      const m = c.etiqueta.match(/\bsq\s+mi\b/);
      if (m) salida.mi2 = m[0];
    }
  }
  return salida;
}

/* ---------------------------------------------------------------------------
   Chip de procedencia: la clave de fuente y el codigo de confianza, los dos
   tal como vienen en los datos. El codigo lleva como title la etiqueta que
   le da tiraMetodo.codigos, cuando existe.
   --------------------------------------------------------------------------- */
function chipFuente(item, codigos) {
  if (!item || (!item.fuente && !item.confianza)) return null;
  const caja = crear('p', 'kai-proc');
  if (item.fuente) poner(caja, crear('span', 'kai-proc__clave', item.fuente));
  if (item.confianza) {
    const c = crear('span', 'kai-proc__conf', item.confianza);
    const def = (codigos || []).find((k) => k && k.id === item.confianza);
    if (def && def.etiqueta) c.title = def.etiqueta;
    poner(caja, c);
  }
  return caja;
}

/* ===========================================================================
   1. HOJA DE ESTILO DE LA ESCENA
   ---------------------------------------------------------------------------
   Va dentro de `el`, no en <head>: asi se va con la escena cuando el nucleo
   vacia el contenedor y la escena no toca nada fuera de si misma.
   Ni un color literal, ni una medida que no venga de los tokens.
   =========================================================================== */

const HOJA = `
.esc-kai { display: grid; gap: var(--e-8); color: var(--tinta); }
.esc-kai * { min-width: 0; }

.kai-panel { display: grid; gap: var(--e-4); }
.kai-panel__titulo {
  font-family: var(--fuente-titulo);
  font-size: var(--t-xl);
  font-weight: 600;
  line-height: 1.2;
  margin: 0;
  max-width: 34ch;
}
.kai-aviso {
  margin: 0;
  padding-left: var(--e-4);
  border-left: 2px solid var(--alerta);
  font-size: var(--t-s);
  line-height: 1.55;
  color: var(--tinta-suave);
  max-width: 62ch;
}
.kai-nota {
  margin: 0;
  font-family: var(--fuente-texto);
  font-size: var(--t-xs);
  line-height: 1.55;
  color: var(--tinta-tenue);
  max-width: 72ch;
}
.kai-proc {
  margin: var(--e-1) 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: var(--e-1) var(--e-2);
  align-items: center;
  font-size: var(--t-xs);
  line-height: 1.3;
}
.kai-proc__clave {
  font-family: var(--fuente-dato);
  letter-spacing: 0.02em;
  color: var(--tinta-tenue);
}
.kai-proc__conf {
  padding: 1px var(--e-2);
  border: 1px solid var(--borde);
  border-radius: 999px;
  font-size: var(--t-xs);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--tinta-tenue);
  cursor: help;
}

/* ---- A. la tira de escala, estatica: ESTA es la comparacion -------------- */
.kai-regla { display: grid; gap: var(--e-4); }
.kai-regla__lienzo {
  width: 100%;
  height: auto;
  display: block;
  overflow: visible;
}
.kai-regla__monumento { fill: var(--isla-niihau); fill-opacity: 0.1; stroke: var(--isla-niihau); stroke-width: 1.5; }
.kai-regla__about { fill: none; stroke: var(--isla-niihau); stroke-width: 1.2; stroke-dasharray: 7 6; stroke-opacity: 0.72; }
.kai-regla__tierra { fill: var(--isla-hawaii); fill-opacity: 0.9; stroke: var(--isla-hawaii); stroke-width: 1.5; }
.kai-regla__suelo { stroke: var(--borde); stroke-width: 1; }
.kai-regla__reticula { stroke: var(--acento); stroke-width: 1.4; fill: none; }

.kai-llaves { display: grid; gap: var(--e-4); margin: 0; }
@media (min-width: 50rem) { .kai-llaves { grid-template-columns: repeat(3, 1fr); gap: var(--e-5); } }
.kai-llave { display: grid; gap: var(--e-1); margin: 0; }
.kai-llave__cabeza { display: flex; align-items: center; gap: var(--e-2); }
.kai-llave__marca { width: 14px; height: 14px; flex: none; border-radius: 2px; }
.kai-llave--solida .kai-llave__marca { background: var(--kai-c); border: 1px solid var(--kai-c); }
.kai-llave--hueca .kai-llave__marca { background: none; border: 1px dashed var(--kai-c); }
.kai-llave__cifra {
  font-family: var(--fuente-titulo);
  font-size: var(--t-l);
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums slashed-zero;
}
.kai-llave__unidad { font-size: var(--t-s); font-weight: 500; color: var(--tinta-suave); }
.kai-llave__et { font-size: var(--t-s); line-height: 1.45; color: var(--tinta-suave); margin: 0; }
.kai-llave__sub { font-size: var(--t-xs); line-height: 1.5; color: var(--tinta-tenue); margin: 0; }

/* ---- A. el escenario del zoom -------------------------------------------- */
.kai-escenario {
  position: relative;
  width: 100%;
  height: clamp(250px, 40vw, 400px);
  border: 1px solid var(--borde);
  border-radius: var(--r-m);
  overflow: hidden;
  background: var(--lava-1);
  box-shadow: var(--sombra-s);
}
.kai-ficha {
  position: absolute;
  z-index: 2;
  display: flex;
  align-items: flex-start;
  gap: var(--e-2);
  max-width: min(46%, 22ch);
  padding: var(--e-2) var(--e-3);
  background: var(--vidrio);
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
  border: 1px solid var(--borde);
  border-radius: var(--r-s);
  font-size: var(--t-xs);
  line-height: 1.4;
  color: var(--tinta-suave);
}
.kai-ficha--monumento { top: var(--e-3); left: var(--e-3); }
.kai-ficha--tierra { bottom: var(--e-3); right: var(--e-3); text-align: right; flex-direction: row-reverse; }
.kai-ficha__marca { width: 10px; height: 10px; margin-top: 3px; flex: none; border-radius: 2px; background: var(--kai-c); }
.kai-ficha__et { display: block; color: var(--tinta); }
.kai-ficha__medida { display: block; color: var(--tinta-tenue); }

.kai-contador {
  position: absolute;
  z-index: 2;
  top: var(--e-3);
  right: var(--e-3);
  text-align: right;
  display: grid;
  gap: var(--e-1);
  justify-items: end;
  max-width: 46%;
}
.kai-contador__cifra {
  font-family: var(--fuente-titulo);
  font-size: var(--t-2xl);
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums slashed-zero;
  color: var(--tinta);
  transition: color var(--dur-media) var(--curva);
}
.kai-contador[data-vuelo="si"] .kai-contador__cifra { color: var(--tinta-tenue); }
.kai-contador__unidad { font-size: var(--t-s); font-weight: 500; color: var(--tinta-suave); margin-left: 0.25em; }
.kai-contador__et { font-size: var(--t-xs); line-height: 1.35; color: var(--tinta-tenue); max-width: 20ch; }

.kai-razon {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: var(--e-2) var(--e-3);
  margin: 0;
}
.kai-razon__valor {
  font-family: var(--fuente-titulo);
  font-size: var(--t-xl);
  font-weight: 600;
  line-height: 1;
  color: var(--acento-calido);
  font-variant-numeric: tabular-nums;
}
.kai-razon__texto { font-size: var(--t-s); line-height: 1.5; color: var(--tinta); max-width: 52ch; margin: 0; }

/* ---- B. la cinta ---------------------------------------------------------- */
.kai-cinta { display: grid; gap: var(--e-3); }
.kai-cinta__marco { display: grid; gap: var(--e-2); grid-template-columns: 1fr; }
@media (min-width: 40rem) {
  .kai-cinta__marco { grid-template-columns: auto 1fr; align-items: stretch; }
  .kai-ejey {
    writing-mode: vertical-rl;
    transform: rotate(180deg);
    text-align: center;
    align-self: center;
  }
}
.kai-ejey, .kai-ejex {
  margin: 0;
  font-size: var(--t-xs);
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--tinta-tenue);
  line-height: 1.4;
}
.kai-ejex { grid-column: -2 / -1; }
.kai-lienzo-cinta {
  position: relative;
  width: 100%;
  height: clamp(230px, 42vw, 400px);
  border: 1px solid var(--borde);
  border-radius: var(--r-m);
  overflow: hidden;
  background: var(--lava-1);
  box-shadow: var(--sombra-s);
}

.kai-mando { display: flex; flex-wrap: wrap; align-items: center; gap: var(--e-3); }
.kai-boton {
  display: inline-flex;
  align-items: center;
  gap: var(--e-2);
  padding: var(--e-2) var(--e-4);
  background: var(--lava-3);
  border: 1px solid var(--borde);
  border-radius: 999px;
  font-size: var(--t-s);
  font-weight: 500;
  color: var(--tinta);
  transition: background var(--dur-rapida) var(--curva), border-color var(--dur-rapida) var(--curva);
}
.kai-boton:hover { background: var(--lava-4); border-color: var(--acento); }
.kai-boton::before {
  content: "";
  width: 8px; height: 8px;
  border-radius: 50%;
  background: var(--acento);
  flex: none;
}
.kai-mando__nota { flex: 1 1 24ch; margin: 0; }

.kai-grupos { display: flex; flex-wrap: wrap; gap: var(--e-2) var(--e-5); margin: 0; padding: 0; list-style: none; }
.kai-grupos li { display: flex; align-items: center; gap: var(--e-2); font-size: var(--t-xs); color: var(--tinta-suave); }
.kai-grupos__marca { flex: none; border-radius: 50%; background: var(--tinta-suave); }
.kai-grupos__marca--nwhi { width: 7px; height: 7px; }
.kai-grupos__marca--principal { width: 13px; height: 13px; }
.kai-grupos__marca--submarino {
  width: 12px; height: 12px;
  background: none;
  border: 1px dashed var(--tinta-suave);
}

.kai-indice { display: flex; flex-wrap: wrap; gap: var(--e-2) var(--e-4); margin: 0; padding: 0; list-style: none; }
.kai-indice li { display: flex; align-items: center; gap: var(--e-2); font-size: var(--t-xs); color: var(--tinta-suave); }
.kai-indice__punto { width: 8px; height: 8px; flex: none; border-radius: 50%; background: var(--kai-c); }

.kai-hitos { display: grid; gap: var(--e-3); margin: 0; }
@media (min-width: 46rem) { .kai-hitos { grid-template-columns: repeat(3, 1fr); } }
.kai-hito {
  display: grid;
  gap: var(--e-1);
  margin: 0;
  padding: var(--e-3);
  background: var(--lava-2);
  border: 1px solid var(--borde);
  border-left: 2px solid var(--kai-c);
  border-radius: var(--r-s);
}
.kai-hito__nombre { font-family: var(--fuente-titulo); font-size: var(--t-m); font-weight: 600; color: var(--espuma); }
.kai-hito__et { font-size: var(--t-xs); line-height: 1.5; color: var(--tinta-suave); }

.kai-leyenda {
  margin: 0;
  font-family: var(--fuente-titulo);
  font-size: var(--t-l);
  line-height: 1.4;
  color: var(--tinta);
  max-width: 48ch;
  padding-left: var(--e-4);
  border-left: 2px solid var(--acento);
}

/* ---- C. la bisagra ------------------------------------------------------- */
.kai-bisagra { display: grid; gap: var(--e-4); margin: 0; }
@media (min-width: 46rem) { .kai-bisagra { grid-template-columns: 1fr 1fr; gap: var(--e-5); } }
.kai-literal {
  display: grid;
  gap: var(--e-2);
  margin: 0;
  padding: var(--e-4);
  background: var(--lava-2);
  border: 1px solid var(--borde);
  border-radius: var(--r-m);
}
.kai-literal__texto {
  font-family: var(--fuente-titulo);
  font-size: var(--t-l);
  line-height: 1.4;
  color: var(--tinta);
  margin: 0;
  padding-left: var(--e-3);
  border-left: 2px solid var(--acento);
}
.kai-literal__sujeto { font-size: var(--t-xs); line-height: 1.5; color: var(--tinta-suave); margin: 0; }
.kai-literal__aviso {
  margin: 0;
  font-size: var(--t-xs);
  line-height: 1.5;
  color: var(--alerta);
}

/* ---- la tira de metodo --------------------------------------------------- */
.kai-metodo {
  display: grid;
  gap: var(--e-2);
  margin: 0;
  padding-top: var(--e-4);
  border-top: 1px solid var(--borde);
}
.kai-metodo__fecha {
  font-family: var(--fuente-dato);
  font-size: var(--t-xs);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--tinta-tenue);
  font-variant-numeric: tabular-nums;
}
.kai-metodo__lista { display: grid; gap: var(--e-1); margin: 0; padding: 0; list-style: none; }
.kai-metodo__lista li { display: flex; flex-wrap: wrap; gap: var(--e-2); font-size: var(--t-xs); color: var(--tinta-tenue); }
.kai-metodo__id {
  flex: none;
  min-width: 5ch;
  font-family: var(--fuente-dato);
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--tinta-suave);
}

/* ---- 375 px --------------------------------------------------------------- */
@media (max-width: 30rem) {
  .esc-kai { gap: var(--e-6); }
  .kai-ficha { max-width: 60%; padding: var(--e-1) var(--e-2); }
  .kai-contador { position: static; max-width: none; justify-items: start; text-align: left; padding: var(--e-2) 0 0; }
  .kai-contador__cifra { font-size: var(--t-xl); }
  .kai-escenario { height: clamp(220px, 58vw, 280px); }
}
`;

/* ===========================================================================
   2. MONTAR
   =========================================================================== */

export function montar(el, datos, ctx) {
  const d = (datos && datos.escenaDatos) || null;
  if (!d) return { destruir() {} };

  const areas = d.areas || null;
  const cadena = d.cadena || null;
  const bisagra = d.bisagra || null;
  const metodo = d.tiraMetodo || null;
  const codigos = (metodo && metodo.codigos) || [];
  const unidades = leerUnidades(datos, areas);

  // Sin ctx.raf no hay forma legitima de animar (el contrato prohibe
  // requestAnimationFrame directo), asi que la escena se pinta final.
  const puedeAnimar = typeof ctx.raf === 'function';
  const reducido = Boolean(ctx.reducido) || !puedeAnimar;
  const tk = (nombre) => (typeof ctx.token === 'function' ? ctx.token(nombre) : nombre);
  const anuncia = (t) => { if (typeof ctx.anuncia === 'function' && t) ctx.anuncia(t); };

  const raiz = crear('div', 'esc-kai');
  const hoja = document.createElement('style');
  hoja.textContent = HOJA;
  poner(raiz, hoja);

  const limpiezas = [];
  const lienzos = [];

  /* =========================================================================
     PANEL A, la regla de escala honesta
     ========================================================================= */

  let pintarEscenario = null;
  let estadoA = { t: reducido ? 1 : 0, animando: false, ms: 0 };

  if (areas && Array.isArray(areas.comparacion) && areas.comparacion.length === 2) {
    const tierra = areas.comparacion.find((c) => c && c.id === 'tierra') || areas.comparacion[0];
    const mon = areas.comparacion.find((c) => c && c.id === 'monumento') || areas.comparacion[1];
    const alt = areas.cifraAlternativaMonumento || null;
    const altTierra = areas.medidaAlternativaTierra || null;

    // Geometria del mundo. Lado = raiz del area: asi el AREA es el dato y el
    // lado solo su consecuencia. Y up, suelo comun en y = 0.
    const ladoMon = Math.sqrt(mon.km2);
    const ladoTierra = Math.sqrt(tierra.km2);
    const ladoAlt = alt && typeof alt.km2 === 'number' ? Math.sqrt(alt.km2) : 0;
    const hueco = ladoMon * 0.09;
    const monX = 0;
    const tierraX = ladoMon + hueco;

    const panel = crear('section', 'kai-panel kai-areas');
    if (areas.titulo) poner(panel, crear('h3', 'kai-panel__titulo', areas.titulo));
    if (areas.avisoDisjuntas) poner(panel, crear('p', 'kai-aviso', areas.avisoDisjuntas));

    /* --- A.1 la tira SVG: la comparacion que no se mueve ------------------ */
    const regla = crear('div', 'kai-regla');
    const VB_LADO = 480;            // lado del monumento en unidades de viewBox
    const u = VB_LADO / ladoMon;    // unidades de viewBox por unidad de mundo
    const pad = 16;
    const vbW = pad + (tierraX + ladoTierra) * u + pad;
    const vbH = pad + VB_LADO + pad;
    const suelo = pad + VB_LADO;    // y del suelo comun

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'kai-regla__lienzo');
    svg.setAttribute('viewBox', '0 0 ' + Math.round(vbW) + ' ' + Math.round(vbH));
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');

    const svgEl = (tag, attrs) => {
      const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const k in attrs) n.setAttribute(k, String(attrs[k]));
      return n;
    };

    // suelo comun: deja ver que estan LADO A LADO y a la misma base
    poner(svg, svgEl('line', {
      class: 'kai-regla__suelo', x1: pad, y1: suelo + 0.5, x2: Math.round(vbW - pad), y2: suelo + 0.5
    }));
    // el monumento, /new-about/
    poner(svg, svgEl('rect', {
      class: 'kai-regla__monumento', x: pad + monX * u, y: suelo - VB_LADO, width: VB_LADO, height: VB_LADO
    }));
    // la OTRA cifra del mismo sitio oficial, a escala verdadera dentro de la grande
    if (ladoAlt > 0) {
      poner(svg, svgEl('rect', {
        class: 'kai-regla__about',
        x: pad + monX * u, y: suelo - ladoAlt * u, width: ladoAlt * u, height: ladoAlt * u
      }));
    }
    // la tierra de las ocho islas, separada por su hueco
    const txPx = pad + tierraX * u;
    const tLadoPx = ladoTierra * u;
    poner(svg, svgEl('rect', {
      class: 'kai-regla__tierra', x: txPx, y: suelo - tLadoPx, width: tLadoPx, height: tLadoPx
    }));
    // corchetes de puntería sobre la tierra: es el objetivo del zoom de abajo
    const br = Math.max(6, tLadoPx * 0.42);
    const cor = (x, y, dx, dy) =>
      svgEl('path', { class: 'kai-regla__reticula', d: 'M' + (x + dx * br) + ' ' + y + ' H' + x + ' V' + (y + dy * br) });
    poner(svg,
      cor(txPx - 5, suelo - tLadoPx - 5, 1, 1),
      cor(txPx + tLadoPx + 5, suelo - tLadoPx - 5, -1, 1),
      cor(txPx - 5, suelo + 5, 1, -1),
      cor(txPx + tLadoPx + 5, suelo + 5, -1, -1)
    );
    poner(regla, svg);

    // Las llaves: el texto de las tres formas, con su marca. Aqui vive la
    // accesibilidad del SVG, que va aria-hidden.
    const llaves = crear('div', 'kai-llaves');

    function llave(op) {
      const fig = crear('figure', 'kai-llave ' + (op.hueca ? 'kai-llave--hueca' : 'kai-llave--solida'));
      if (op.color) fig.style.setProperty('--kai-c', 'var(' + op.color + ')');
      const cabeza = crear('div', 'kai-llave__cabeza');
      poner(cabeza, crear('span', 'kai-llave__marca'));
      const cifra = crear('span', 'kai-llave__cifra', agrupar(op.valor));
      poner(cabeza, cifra);
      if (op.unidad) poner(cabeza, crear('span', 'kai-llave__unidad', op.unidad));
      poner(fig, cabeza);
      if (op.etiqueta) poner(fig, crear('figcaption', 'kai-llave__et', op.etiqueta));
      if (op.sub) poner(fig, crear('p', 'kai-llave__sub', op.sub));
      if (op.proc) poner(fig, op.proc);
      return fig;
    }

    poner(llaves, llave({
      valor: mon.km2, unidad: unidades.km2, color: mon.color, etiqueta: mon.etiqueta,
      sub: mon.medida, proc: chipFuente(mon, codigos)
    }));
    if (alt) {
      poner(llaves, llave({
        valor: alt.km2, unidad: unidades.km2, color: mon.color, hueca: true,
        etiqueta: alt.pagina, sub: alt.nota, proc: chipFuente(alt, codigos)
      }));
    }
    const subTierra = [tierra.medida, altTierra && altTierra.etiqueta
      ? agrupar(altTierra.mi2) + (unidades.mi2 ? ' ' + unidades.mi2 : '') + ' · ' + altTierra.etiqueta
      : null, altTierra && altTierra.nota].filter(Boolean).join(', ');
    poner(llaves, llave({
      valor: tierra.km2, unidad: unidades.km2, color: tierra.color, etiqueta: tierra.etiqueta,
      sub: subTierra, proc: chipFuente(tierra, codigos)
    }));
    poner(regla, llaves);
    poner(panel, regla);

    /* --- A.2 el escenario: un unico zoom continuo ------------------------- */
    const escenario = crear('div', 'kai-escenario');

    function ficha(clase, item) {
      const f = crear('div', 'kai-ficha ' + clase);
      if (item.color) f.style.setProperty('--kai-c', 'var(' + item.color + ')');
      poner(f, crear('span', 'kai-ficha__marca'));
      const caja = crear('div');
      poner(caja, crear('span', 'kai-ficha__et', item.etiqueta));
      if (item.medida) poner(caja, crear('span', 'kai-ficha__medida', item.medida));
      poner(f, caja);
      return f;
    }
    poner(escenario, ficha('kai-ficha--monumento', mon), ficha('kai-ficha--tierra', tierra));

    const contador = crear('div', 'kai-contador');
    contador.setAttribute('role', 'status');
    contador.dataset.vuelo = 'no';
    const cifraVuelo = crear('span', 'kai-contador__cifra', agrupar(reducido ? tierra.km2 : mon.km2));
    const lineaCifra = crear('div');
    poner(lineaCifra, cifraVuelo);
    if (unidades.km2) poner(lineaCifra, crear('span', 'kai-contador__unidad', unidades.km2));
    const etVuelo = crear('p', 'kai-contador__et', reducido ? tierra.etiqueta : mon.etiqueta);
    poner(contador, lineaCifra, etVuelo);
    poner(escenario, contador);

    const cv = prepararCanvas(escenario, { alRedimensionar: () => { if (pintarEscenario) pintarEscenario(); } });
    lienzos.push(cv);

    pintarEscenario = function () {
      const w = cv.w, h = cv.h;
      if (w < 2 || h < 2) return;
      const g = cv.ctx;
      cv.limpiar();

      // --- fondo: noche oceanica, no un lienzo gris
      const fondo = g.createLinearGradient(0, 0, 0, h);
      fondo.addColorStop(0, alfa(tk('--oceano-profundo'), 0.62));
      fondo.addColorStop(1, alfa(tk('--lava-1'), 0.95));
      g.fillStyle = fondo;
      g.fillRect(0, 0, w, h);

      // --- la camara. VW es el ancho del mundo visible, en unidades de mundo.
      //     Encuadre inicial: el cuadrado del monumento entero.
      //     Encuadre final:   el cuadrado de la tierra entero.
      //     El cociente es 9,52 (el lado), y el contador cae su cuadrado: 90,7.
      const factor = 1.14 * Math.max(1, w / h);
      const vw0 = ladoMon * factor;
      const vw1 = ladoTierra * factor;
      // En reducido el encuadre se queda en el inicial, que es el unico que
      // deja LAS DOS FORMAS a la vista; el contador si va a su valor final, y
      // la caja punteada dice a donde habria volado la camara. Asi se cumplen
      // las dos clausulas del dato (las dos formas + el contador final) sin
      // un solo movimiento.
      const t = aprieta(estadoA.t, 0, 1);
      const te = reducido ? 0 : facil.suave(t);
      const vw = entreLog(vw0, vw1, te);
      const cx = entre(monX + ladoMon / 2, tierraX + ladoTierra / 2, te);
      const cy = entre(ladoMon / 2, ladoTierra / 2, te);
      const s = w / vw;
      const X = (x) => w / 2 + (x - cx) * s;
      const Y = (y) => h / 2 - (y - cy) * s;

      // --- retícula en coordenadas de MUNDO: es lo que hace visible el zoom.
      //     Sin numeros: no hay escala grafica publicada que rotular.
      const bruto = vw / 12;
      const exp10 = Math.pow(10, Math.floor(Math.log10(bruto)));
      const mant = bruto / exp10;
      const paso = (mant < 1.5 ? 1 : mant < 3 ? 2 : mant < 7 ? 5 : 10) * exp10;
      g.save();
      g.lineWidth = 1;
      g.strokeStyle = alfa(tk('--oceano'), 0.16);
      g.beginPath();
      const x0 = Math.floor((cx - vw / 2) / paso) * paso;
      const x1 = cx + vw / 2;
      for (let x = x0, n = 0; x <= x1 && n < 140; x += paso, n++) {
        const px = Math.round(X(x)) + 0.5;
        g.moveTo(px, 0); g.lineTo(px, h);
      }
      const vh = h / s;
      const y0 = Math.floor((cy - vh / 2) / paso) * paso;
      const y1 = cy + vh / 2;
      for (let y = y0, n = 0; y <= y1 && n < 140; y += paso, n++) {
        const py = Math.round(Y(y)) + 0.5;
        g.moveTo(0, py); g.lineTo(w, py);
      }
      g.stroke();
      g.restore();

      // --- el monumento
      const colMon = tk(mon.color);
      g.save();
      g.beginPath();
      g.rect(X(monX), Y(ladoMon), ladoMon * s, ladoMon * s);
      g.fillStyle = alfa(colMon, 0.1);
      g.fill();
      g.lineWidth = 1.5;
      g.strokeStyle = alfa(colMon, 0.85);
      g.stroke();
      g.restore();

      // --- la otra cifra del mismo sitio, punteada y a escala verdadera
      if (ladoAlt > 0) {
        g.save();
        g.setLineDash([7, 6]);
        g.lineWidth = 1.2;
        g.strokeStyle = alfa(colMon, 0.6);
        g.strokeRect(X(monX), Y(ladoAlt), ladoAlt * s, ladoAlt * s);
        g.restore();
      }

      // --- la tierra de las ocho islas
      const colTierra = tk(tierra.color);
      const tx = X(tierraX), ty = Y(ladoTierra), tl = ladoTierra * s;
      g.save();
      g.beginPath();
      g.rect(tx, ty, tl, tl);
      const relleno = g.createLinearGradient(tx, ty, tx, ty + tl);
      relleno.addColorStop(0, alfa(mezcla(colTierra, tk('--acento-calido'), 0.18), 0.95));
      relleno.addColorStop(1, alfa(colTierra, 0.8));
      g.fillStyle = relleno;
      g.fill();
      g.lineWidth = 1.5;
      g.strokeStyle = colTierra;
      g.stroke();
      g.restore();
      if (tl > 2) brillo(g, tx + tl / 2, ty + tl / 2, Math.max(14, tl * 0.9), colTierra, { intensidad: 0.2 });

      // --- corchetes de punteria: siguen a la tierra durante todo el vuelo,
      //     para que el ojo no la pierda. Tamano constante en pantalla.
      const b = aprieta(tl * 0.45, 7, 26);
      const m = aprieta(tl * 0.12, 4, 10);
      g.save();
      g.lineWidth = 1.5;
      g.strokeStyle = tk('--acento');
      g.lineCap = 'round';
      g.beginPath();
      const esquinas = [
        [tx - m, ty - m, 1, 1], [tx + tl + m, ty - m, -1, 1],
        [tx - m, ty + tl + m, 1, -1], [tx + tl + m, ty + tl + m, -1, -1]
      ];
      for (const [ex, ey, dx, dy] of esquinas) {
        g.moveTo(ex + dx * b, ey); g.lineTo(ex, ey); g.lineTo(ex, ey + dy * b);
      }
      g.stroke();
      g.restore();

      // --- en reducido, la caja del encuadre final marcada en estatico:
      //     se ve a donde iria el zoom sin que nada se mueva.
      if (reducido) {
        g.save();
        g.setLineDash([3, 5]);
        g.lineWidth = 1;
        g.strokeStyle = alfa(tk('--acento'), 0.55);
        const fw = vw1 * s, fh = fw * (h / w);
        g.strokeRect(tx + tl / 2 - fw / 2, ty + tl / 2 - fh / 2, fw, fh);
        g.restore();
      }
    };

    // El contador: area de la forma en foco, en logaritmico y sincronizado
    // con el zoom. En vuelo va en tinta tenue, porque la cifra intermedia no
    // es un dato publicado: solo las dos puntas lo son.
    function pintarContador() {
      const t = aprieta(estadoA.t, 0, 1);
      const te = reducido ? 1 : facil.suave(t);
      const v = entreLog(mon.km2, tierra.km2, te);
      cifraVuelo.textContent = agrupar(v);
      const enVuelo = !reducido && t > 0.001 && t < 0.999;
      contador.dataset.vuelo = enVuelo ? 'si' : 'no';
      const etiquetaAhora = te < 0.55 ? mon.etiqueta : tierra.etiqueta;
      if (etVuelo.textContent !== etiquetaAhora) etVuelo.textContent = etiquetaAhora;
    }

    poner(panel, escenario);

    // Razon propia, rotulada como nuestra.
    if (areas.razon) {
      const razon = crear('div', 'kai-razon');
      if (typeof areas.razon.valor === 'number') {
        poner(razon, crear('span', 'kai-razon__valor', '×' + agrupar(areas.razon.valor)));
      }
      const cuerpo = crear('div');
      if (areas.razon.texto) poner(cuerpo, crear('p', 'kai-razon__texto', areas.razon.texto));
      const sub = [areas.razon.tipo, areas.razon.nota].filter(Boolean).join(' · ');
      if (sub) poner(cuerpo, crear('p', 'kai-nota', sub));
      poner(razon, cuerpo);
      poner(panel, razon);
    }
    if (areas.prohibido) poner(panel, crear('p', 'kai-nota', areas.prohibido));

    poner(raiz, panel);

    // --- arranque del vuelo: solo cuando el panel se ve, y una sola vez.
    estadoA.pintarContador = pintarContador;
    if (reducido) {
      estadoA.t = 1;
    } else if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting && !estadoA.animando && estadoA.t === 0) {
            estadoA.animando = true;
            estadoA.ms = 0;
            obs.disconnect();
          }
        }
      }, { threshold: 0.3 });
      obs.observe(escenario);
      limpiezas.push(() => obs.disconnect());
    } else {
      estadoA.animando = true;
      estadoA.ms = 0;
    }
  }

  /* =========================================================================
     PANEL B, la cinta del punto caliente
     ========================================================================= */

  let pintarCinta = null;
  const estadoB = { paso: 0, visual: 0, animando: false };

  if (cadena && Array.isArray(cadena.nodos) && cadena.nodos.length > 1) {
    const nodos = cadena.nodos.slice().sort((a, b) => (a.orden || 0) - (b.orden || 0));
    const N = nodos.length;
    // Mapa hueco -> grupo, leido de los propios datos en el estado de hoy.
    // No se inventa: es el orden que la cadena ya trae.
    const grupoDeHueco = nodos.map((n) => n.grupo || 'principal');
    const PASO_MAX = 4;

    const panel = crear('section', 'kai-panel kai-cinta');
    if (cadena.titulo) poner(panel, crear('h3', 'kai-panel__titulo', cadena.titulo));
    if (cadena.nota) poner(panel, crear('p', 'kai-aviso', cadena.nota));

    const marco = crear('div', 'kai-cinta__marco');
    if (cadena.ejeY) poner(marco, crear('p', 'kai-ejey', cadena.ejeY));
    const caja = crear('div', 'kai-lienzo-cinta');
    poner(marco, caja);
    if (cadena.ejeX) poner(marco, crear('p', 'kai-ejex', cadena.ejeX));
    poner(panel, marco);

    const cv = prepararCanvas(caja, { alRedimensionar: () => { if (pintarCinta) pintarCinta(); } });
    lienzos.push(cv);

    const camara = crearCamara({ fov: 38, dist: 3.6, rotX: 0.4, rotY: -0.44 });

    // Hueco -> punto de mundo. X = orden; Y = la misma posicion leida como
    // edad (mas viejo arriba). Ejes ORDINALES: ni un numero en pantalla.
    function puntoHueco(p) {
      const tx = (p - 1) / (N - 1);
      return { x: (tx - 0.5) * 2.5, y: (0.5 - tx) * 0.9, z: 0 };
    }

    // Autoencuadre: proyecta las puntas y ajusta zoom y paneo. Asi funciona
    // igual a 1200 px y a 343 px sin numeros magicos.
    function encuadrar(w, h) {
      camara.zoom = 1; camara.panX = 0; camara.panY = 0;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (let p = 0; p <= N + 1; p += 0.5) {
        for (const dz of [-0.26, 0.26]) {
          const q = puntoHueco(p);
          const pr = proyectar({ x: q.x, y: q.y, z: dz }, camara, w, h);
          if (!pr.visible) continue;
          if (pr.x < minX) minX = pr.x;
          if (pr.x > maxX) maxX = pr.x;
          if (pr.y < minY) minY = pr.y;
          if (pr.y > maxY) maxY = pr.y;
        }
      }
      if (!(maxX > minX) || !(maxY > minY)) return;
      const margenX = w >= 560 ? 76 : 30;
      const margenY = 44;
      const z = Math.min((w - margenX * 2) / (maxX - minX), (h - margenY * 2) / (maxY - minY));
      camara.zoom = aprieta(z, 0.2, 4);
      const cxp = (minX + maxX) / 2, cyp = (minY + maxY) / 2;
      camara.panX = (w / 2 - cxp) * camara.zoom;
      camara.panY = (h / 2 - cyp) * camara.zoom;
    }

    function marca(g, pr, grupo, color, opc) {
      const op = opc || {};
      const mod = Math.sqrt(aprieta(pr.escala / (op.escalaRef || pr.escala), 0.5, 1.8));
      const base = grupo === 'nwhi' ? 3.2 : grupo === 'submarino' ? 4.4 : 5.8;
      const r = base * mod * (op.r || 1);
      const a = op.alfa === undefined ? 1 : op.alfa;
      g.save();
      if (grupo === 'submarino' || op.fantasma) {
        g.setLineDash(op.fantasma ? [2, 3] : [3, 3]);
        g.lineWidth = 1.2;
        g.strokeStyle = alfa(color, 0.8 * a);
        g.beginPath();
        g.arc(pr.x, pr.y, r, 0, Math.PI * 2);
        g.stroke();
      } else {
        if (grupo === 'principal') brillo(g, pr.x, pr.y, r * 3.4, color, { intensidad: 0.3 * a });
        g.beginPath();
        g.arc(pr.x, pr.y, r, 0, Math.PI * 2);
        g.fillStyle = alfa(color, 0.95 * a);
        g.fill();
        g.lineWidth = 1;
        g.strokeStyle = alfa(tk('--lava-0'), 0.8 * a);
        g.stroke();
      }
      g.restore();
      return r;
    }

    pintarCinta = function () {
      const w = cv.w, h = cv.h;
      if (w < 2 || h < 2) return;
      const g = cv.ctx;
      cv.limpiar();
      encuadrar(w, h);

      const fondo = g.createLinearGradient(0, 0, w, h);
      fondo.addColorStop(0, alfa(tk('--lava-1'), 0.95));
      fondo.addColorStop(1, alfa(tk('--oceano-profundo'), 0.5));
      g.fillStyle = fondo;
      g.fillRect(0, 0, w, h);

      const desp = estadoB.visual;
      const refEsc = proyectar(puntoHueco((N + 1) / 2), camara, w, h).escala || 1;
      const conNombres = w >= 560;

      // --- la cinta: una banda con ancho en Z. Geometria decorativa, no dato.
      const bordeA = [], bordeB = [];
      for (let p = 0.2; p <= N + 0.8; p += 0.4) {
        const q = puntoHueco(p);
        bordeA.push(proyectar({ x: q.x, y: q.y, z: -0.26 }, camara, w, h));
        bordeB.push(proyectar({ x: q.x, y: q.y, z: 0.26 }, camara, w, h));
      }
      g.save();
      g.beginPath();
      g.moveTo(bordeA[0].x, bordeA[0].y);
      for (const pr of bordeA) g.lineTo(pr.x, pr.y);
      for (let i = bordeB.length - 1; i >= 0; i--) g.lineTo(bordeB[i].x, bordeB[i].y);
      g.closePath();
      const banda = g.createLinearGradient(bordeA[0].x, bordeA[0].y, bordeA[bordeA.length - 1].x, bordeA[bordeA.length - 1].y);
      banda.addColorStop(0, alfa(tk('--lava-4'), 0.9));
      banda.addColorStop(1, alfa(tk('--oceano'), 0.3));
      g.fillStyle = banda;
      g.fill();
      g.lineWidth = 1;
      g.strokeStyle = alfa(tk('--tinta'), 0.14);
      g.stroke();
      g.restore();

      // --- traviesas: se desplazan con la placa, y ese desplazamiento ES el
      //     movimiento de la placa. Sin ellas el arrastre no se percibe.
      g.save();
      g.lineWidth = 1;
      g.strokeStyle = alfa(tk('--tinta-tenue'), 0.22);
      g.beginPath();
      const fase = desp - Math.floor(desp);
      for (let k = -1; k <= N + 1; k++) {
        const p = k + 1 - fase;
        if (p < 0.2 || p > N + 0.8) continue;
        const q = puntoHueco(p);
        const a = proyectar({ x: q.x, y: q.y, z: -0.26 }, camara, w, h);
        const b = proyectar({ x: q.x, y: q.y, z: 0.26 }, camara, w, h);
        if (!a.visible || !b.visible) continue;
        g.moveTo(a.x, a.y); g.lineTo(b.x, b.y);
      }
      g.stroke();
      g.restore();

      // --- fantasmas del paso siguiente, solo en reducido: las dos
      //     posiciones marcadas a la vez y nada en movimiento.
      if (reducido) {
        for (const n of nodos) {
          const p = (n.orden || 1) - (estadoB.paso + 1);
          if (p < 0.6 || p > N + 0.4) continue;
          const pr = proyectar(puntoHueco(p), camara, w, h);
          if (!pr.visible) continue;
          const hueco = aprieta(Math.round(p), 1, N);
          marca(g, pr, grupoDeHueco[hueco - 1], tk(n.color), { escalaRef: refEsc, alfa: 0.4, r: 0.8, fantasma: true });
        }
      }

      // --- los nodos con nombre, de atras hacia adelante
      const pintados = [];
      for (const n of nodos) {
        const p = (n.orden || 1) - desp;
        if (p < -0.6 || p > N + 0.6) continue;
        const pr = proyectar(puntoHueco(aprieta(p, -0.5, N + 0.5)), camara, w, h);
        if (!pr.visible) continue;
        const hueco = aprieta(Math.round(p), 1, N);
        const grupo = p < 0.5 ? 'nwhi' : grupoDeHueco[hueco - 1];
        const op = p < 0.5 ? aprieta(1 + p, 0.1, 1) : 1;
        pintados.push({ n, pr, grupo, op, p });
      }
      pintados.sort((a, b) => b.pr.z - a.pr.z);
      for (const it of pintados) {
        const color = tk(it.n.color);
        const r = marca(g, it.pr, it.grupo, color, { escalaRef: refEsc, alfa: it.op });
        const esHito = (cadena.hito && cadena.hito.id === it.n.id) ||
          (cadena.extremoActivo && cadena.extremoActivo.id === it.n.id) ||
          (cadena.extremoAntiguo && cadena.extremoAntiguo.id === it.n.id);
        if (!conNombres && !esHito) continue;
        const arriba = Math.round(it.p) % 2 === 0;
        texto(g, it.n.nombre, it.pr.x, it.pr.y + (arriba ? -(r + 8) : r + 16), {
          tam: conNombres ? 11 : 12,
          peso: esHito ? 600 : 400,
          alinear: 'center',
          color: alfa(esHito ? tk('--espuma') : tk('--tinta-suave'), it.op),
          fuente: '--fuente-texto'
        });
      }

      // --- los nodos nuevos: un hueco por cada paso rebobinado. SIN NOMBRE,
      //     porque ninguna fuente nombra la isla siguiente.
      const nuevos = Math.ceil(desp - 0.001);
      for (let k = 1; k <= nuevos; k++) {
        const p = N + k - desp;
        if (p < 0.4 || p > N + 0.6) continue;
        const pr = proyectar(puntoHueco(p), camara, w, h);
        if (!pr.visible) continue;
        marca(g, pr, 'submarino', tk('--isla-kahoolawe'), {
          escalaRef: refEsc,
          alfa: aprieta(desp - (k - 1), 0, 1)
        });
      }
    };

    /* --- mando: rebobinar la placa ---------------------------------------- */
    if (cadena.controlRebobinar && cadena.controlRebobinar.etiqueta) {
      const mando = crear('div', 'kai-mando');
      const boton = crear('button', 'kai-boton', cadena.controlRebobinar.etiqueta);
      boton.type = 'button';
      const notaId = 'kai-rebobinar-nota';
      const nota = crear('p', 'kai-nota kai-mando__nota',
        reducido && cadena.controlRebobinar.reducido
          ? cadena.controlRebobinar.reducido
          : cadena.controlRebobinar.descripcion);
      nota.id = notaId;
      boton.setAttribute('aria-describedby', notaId);
      const alPulsar = () => {
        const siguiente = estadoB.paso >= PASO_MAX ? 0 : estadoB.paso + 1;
        const nodoQueCae = nodos.find((n) => (n.orden || 1) - siguiente < 0.5);
        estadoB.paso = siguiente;
        if (reducido) {
          estadoB.visual = siguiente;
          if (pintarCinta) pintarCinta();
        } else {
          estadoB.animando = true;
        }
        const partes = [cadena.controlRebobinar.etiqueta];
        if (nodoQueCae && nodoQueCae.nombre) partes.push(nodoQueCae.nombre);
        anuncia(partes.join(', '));
      };
      boton.addEventListener('click', alPulsar);
      limpiezas.push(() => boton.removeEventListener('click', alPulsar));
      poner(mando, boton, nota);
      poner(panel, mando);
    }

    /* --- leyenda de grupos, indice de nodos y los tres hitos -------------- */
    if (Array.isArray(cadena.grupos) && cadena.grupos.length) {
      const ul = crear('ul', 'kai-grupos');
      ul.setAttribute('role', 'list');
      for (const gr of cadena.grupos) {
        if (!gr) continue;
        const li = crear('li');
        poner(li, crear('span', 'kai-grupos__marca kai-grupos__marca--' + gr.id));
        poner(li, crear('span', null, gr.etiqueta));
        poner(ul, li);
      }
      poner(panel, ul);
    }

    const indice = crear('ol', 'kai-indice');
    indice.setAttribute('role', 'list');
    if (cadena.ejeX) indice.setAttribute('aria-label', cadena.ejeX);
    for (const n of nodos) {
      const li = crear('li');
      li.style.setProperty('--kai-c', 'var(' + n.color + ')');
      poner(li, crear('span', 'kai-indice__punto'));
      poner(li, crear('span', null, n.nombre));
      poner(indice, li);
    }
    poner(panel, indice);

    const hitos = [
      cadena.extremoAntiguo && { ref: cadena.extremoAntiguo },
      cadena.hito && { ref: cadena.hito },
      cadena.extremoActivo && { ref: cadena.extremoActivo }
    ].filter(Boolean);
    if (hitos.length) {
      const caja2 = crear('div', 'kai-hitos');
      for (const it of hitos) {
        const n = nodos.find((x) => x.id === it.ref.id);
        const fig = crear('figure', 'kai-hito');
        fig.style.setProperty('--kai-c', 'var(' + ((n && n.color) || '--acento') + ')');
        if (n && n.nombre) poner(fig, crear('span', 'kai-hito__nombre', n.nombre));
        if (it.ref.etiqueta) poner(fig, crear('figcaption', 'kai-hito__et', it.ref.etiqueta));
        const chip = chipFuente(it.ref, codigos);
        if (chip) poner(fig, chip);
        poner(caja2, fig);
      }
      poner(panel, caja2);
    }

    if (cadena.ordenDefinido) poner(panel, crear('p', 'kai-nota', cadena.ordenDefinido));
    if (cadena.leyenda) poner(panel, crear('p', 'kai-leyenda', cadena.leyenda));

    poner(raiz, panel);
  }

  /* =========================================================================
     PANEL C, la bisagra. OJO: bisagra.noPublicar NO se pinta.
     ========================================================================= */

  if (bisagra) {
    const panel = crear('section', 'kai-panel');
    if (bisagra.titulo) poner(panel, crear('h3', 'kai-panel__titulo', bisagra.titulo));

    if (Array.isArray(bisagra.literales) && bisagra.literales.length) {
      const rejilla = crear('div', 'kai-bisagra');
      for (const lit of bisagra.literales) {
        if (!lit) continue;
        const fig = crear('figure', 'kai-literal');
        poner(fig, crear('blockquote', 'kai-literal__texto', lit.texto));
        if (lit.sujeto) poner(fig, crear('figcaption', 'kai-literal__sujeto', lit.sujeto));
        if (lit.aviso) poner(fig, crear('p', 'kai-literal__aviso', lit.aviso));
        const chip = chipFuente(lit, codigos);
        if (chip) poner(fig, chip);
        poner(rejilla, fig);
      }
      poner(panel, rejilla);
    }

    if (bisagra.enlaceDiferido && bisagra.enlaceDiferido.etiqueta) {
      const destino = bisagra.enlaceDiferido.destino;
      const b = crear('button', 'kai-boton', bisagra.enlaceDiferido.etiqueta);
      b.type = 'button';
      if (destino) b.dataset.destino = destino;
      const alIr = () => {
        el.dispatchEvent(new CustomEvent('visor:ir', { detail: { destino: destino }, bubbles: true }));
      };
      b.addEventListener('click', alIr);
      limpiezas.push(() => b.removeEventListener('click', alIr));
      poner(panel, b);
    }

    poner(raiz, panel);
  }

  /* =========================================================================
     TIRA DE METODO
     ========================================================================= */

  if (metodo && metodo.mostrar !== false) {
    const tira = crear('div', 'kai-metodo');
    if (metodo.capturado) poner(tira, crear('p', 'kai-metodo__fecha', metodo.capturado));
    if (codigos.length) {
      const ul = crear('ul', 'kai-metodo__lista');
      ul.setAttribute('role', 'list');
      for (const c of codigos) {
        if (!c) continue;
        const li = crear('li');
        poner(li, crear('span', 'kai-metodo__id', c.id));
        poner(li, crear('span', null, c.etiqueta));
        poner(ul, li);
      }
      poner(tira, ul);
    }
    if (metodo.nota) poner(tira, crear('p', 'kai-nota', metodo.nota));
    poner(raiz, tira);
  }

  el.appendChild(raiz);

  /* =========================================================================
     EL BUCLE. Uno solo, el del nucleo, y solo trabaja cuando algo se mueve.
     ========================================================================= */

  const MS_ZOOM = 2600;   // el vuelo de 9,5x necesita aire para leerse
  const MS_PASO = 760;    // un paso de placa, en la duracion lenta del sistema

  if (pintarEscenario) pintarEscenario();
  if (estadoA.pintarContador) estadoA.pintarContador();
  if (pintarCinta) pintarCinta();

  let quitarRaf = null;
  if (!reducido) {
    const bucle = (t, dt) => {
      const paso = typeof dt === 'number' && dt > 0 && dt < 120 ? dt : 16.7;
      if (estadoA.animando) {
        estadoA.ms += paso;
        estadoA.t = aprieta(estadoA.ms / MS_ZOOM, 0, 1);
        if (estadoA.t >= 1) { estadoA.t = 1; estadoA.animando = false; }
        if (pintarEscenario) pintarEscenario();
        if (estadoA.pintarContador) estadoA.pintarContador();
      }
      if (estadoB.animando) {
        const delta = estadoB.paso - estadoB.visual;
        const avance = (paso / MS_PASO) * (Math.abs(delta) > 1 ? Math.abs(delta) : 1);
        if (Math.abs(delta) <= avance) {
          estadoB.visual = estadoB.paso;
          estadoB.animando = false;
        } else {
          estadoB.visual += Math.sign(delta) * avance;
        }
        if (pintarCinta) pintarCinta();
      }
    };
    const r = ctx.raf(bucle);
    if (typeof r === 'function') quitarRaf = r;
  }

  return {
    destruir() {
      if (quitarRaf) { try { quitarRaf(); } catch (e) { /* el nucleo ya lo cancelo */ } }
      for (const fn of limpiezas) { try { fn(); } catch (e) { /* nada que hacer */ } }
      for (const cv of lienzos) { try { cv.destruir(); } catch (e) { /* idem */ } }
      limpiezas.length = 0;
      lienzos.length = 0;
      pintarEscenario = null;
      pintarCinta = null;
      if (raiz.parentNode) raiz.parentNode.removeChild(raiz);
    }
  };
}
