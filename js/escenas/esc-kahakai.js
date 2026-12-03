// ===========================================================================
// js/escenas/esc-kahakai.js  ·  SECCION 7  ·  racimo "damage"  ·  PIEZA HEROE
// "The resort front: what was built, and on what"
// ---------------------------------------------------------------------------
// Comentarios e identificadores en espanol sin tildes (ASCII puro), como pide
// el contrato. Los terminos en ʻolelo Hawaiʻi NO se escriben nunca aqui: todo
// el texto visible sale de `datos`. UTF-8 sin BOM, escrito con la herramienta
// Write (jamas con PowerShell).
//
// QUE DIBUJA
//   Una costa esquematica en pseudo-3D (Canvas 2D + la proyeccion de
//   js/lib/proyeccion.js, sin ninguna libreria) y, sobre la franja de tierra,
//   la huella construida que SE EXTRUYE hacia arriba conforme corre la linea
//   de tiempo de `escenaDatos.ventana`. Un conmutador recorre los seis frentes
//   del dossier, cada uno con el color de su isla.
//
// LAS CUATRO REGLAS DURAS DEL MODULO DE CONTENIDO, Y DONDE SE CUMPLEN
//   1. sinDato:true -> NO se extruye. Losa plana, var(--isla-kahoolawe), con
//      el rotulo `rotuloSinDato`.                      -> dibujarFrente()
//   2. Una cifra con `conflicto` se pinta con sus DOS valores a la vez: prisma
//      solido al valor menor y prisma de alambre al mayor, con la horquilla
//      rotulada. No se elige y no se promedia.         -> dibujarHito()
//   3. Nada con `secundaria:true` va a tamano de titular: los importes viven
//      en cuerpo pequeno, con su marca de fuente secundaria. -> TAM.dato
//   4. Un valor null del inventario es dato AUSENTE: gris hinahina y sin
//      numero.                                         -> construirInventario()
//
// LA ALTURA DE UN PRISMA ES UN DATO, NO UNA DECISION ESTETICA
//   altura = 0.88 * valor / (mayor valor publicado del dossier). Si un hito no
//   trae importe, su prisma se queda en el plinto (una losa, altura minima
//   comun a todos): la ausencia de magnitud se ve como ausencia de volumen.
//   Jamas se inventa una altura para que la silueta quede bonita.
//
// MOVIMIENTO: nada se mueve sin significar algo.
//   · la extrusion         = el ano que pasa por encima del hito
//   · la caida del solido  = la reventa de 1998 por debajo del coste
//   · la morfologia de la costa = el cambio de frente (cada frente es otra costa)
//   · el oleaje, muy lento = el mar, que es el sujeto de la seccion
//   La camara NO vuela sola y nada orbita por su cuenta: el lector puede girar
//   la escena, y solo entonces se mueve. Con ctx.reducido no se mueve nada:
//   se pinta el estado final del ultimo ano de la ventana.
// ===========================================================================

import { token, mezcla, alfa, claveIsla } from '../lib/color.js';
import { crearCamara, proyectar, orbitar } from '../lib/proyeccion.js';
import { prepararCanvas, texto, brillo } from '../lib/dibujo.js';
import { resorte, facil } from '../lib/animacion.js';

// El modulo de contenido declara `escena: 'costa'`; el encargo nombra este
// archivo esc-kahakai.js. Se exponen los dos identificadores para que el
// cargador del nucleo encuentre la escena por cualquiera de los dos.
export const meta = { id: 'kahakai', alias: ['costa'], necesita: ['canvas'] };

/* ---------------------------------------------------------------------------
   1. GEOMETRIA DEL MUNDO
   ---------------------------------------------------------------------------
   Mano derecha, como pide proyeccion.js: +X a lo largo de la costa, +Y arriba,
   +Z hacia el espectador. El mar queda en +Z (delante) y la tierra en -Z
   (detras y, con el cabeceo de la camara, mas arriba en pantalla).
   --------------------------------------------------------------------------- */

const MUNDO = {
  // El terreno se extiende MUY por fuera del encuadre a proposito: una costa
  // con los cuatro cantos a la vista parece una maqueta sobre una mesa. Los
  // bordes laterales y el borde de mar caen fuera del lienzo.
  xMin: -5.0,
  xMax: 5.0,
  zMar: 2.60,      // borde de mar mas cercano al espectador (fuera de cuadro)
  zTierra: -1.50,  // pie de la cresta
  zCresta: -2.25,  // cima de la cresta mauka
  zHuella: -0.54,  // centro de la banda donde se asienta lo construido
  largoHuella: 0.44,
  anchoHuella: 0.30,
  plinto: 0.035,   // altura comun de una losa sin magnitud
  alturaMax: 0.88, // altura del mayor importe publicado
  muestras: 72,    // puntos por polilinea de costa
};

// Cuerpos de letra del canvas, en px CSS. El mayor es 15: por la regla 3 del
// modulo de contenido, ninguna cifra de fuente secundaria llega a titular.
const TAM = { anio: 15, nombre: 12.5, dato: 11.5, pie: 10.5 };

/* ---------------------------------------------------------------------------
   2. AYUDAS PURAS
   --------------------------------------------------------------------------- */

function limitar(v, a, b) { return v < a ? a : (v > b ? b : v); }
function lerp(a, b, t) { return a + (b - a) * t; }

// Costa esquematica: dos armonicos con una fase propia por frente. La forma no
// afirma nada sobre ninguna costa real (es, literalmente, una costa
// esquematica); lo que afirma el dibujo son los prismas y sus anos.
function costaZ(x, fase) {
  return 0.115 * Math.sin(x * 2.05 + fase) + 0.052 * Math.sin(x * 4.7 + fase * 1.7);
}

function crestaY(x, fase) {
  return 0.50 + 0.170 * Math.sin(x * 1.55 + fase * 2.3) + 0.080 * Math.sin(x * 3.4 + fase);
}

function nodo(etiqueta, clase, contenido) {
  const n = document.createElement(etiqueta);
  if (clase) n.className = clase;
  if (contenido !== undefined && contenido !== null) n.textContent = String(contenido);
  return n;
}

// Pone un color de isla como propiedad personalizada, en forma de referencia a
// token. Asi ni el JS ni el CSS de la escena contienen un literal de color.
function pintarVar(el, nombreVar, tokenIsla) {
  el.style.setProperty(nombreVar, 'var(' + tokenIsla + ')');
}

function tokenDeIsla(isla, tenue) {
  const clave = claveIsla(isla);
  if (!clave) return '--acento';
  return '--isla-' + clave + (tenue ? '-d' : '');
}

// Separador de miles en el formato del visor (ingles: coma).
function miles(v) {
  if (v === null || v === undefined || !Number.isFinite(v)) return '';
  return Number(v).toLocaleString('en-US');
}

function unDecimal(v) {
  return Number(v).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

// Los `comparador` del dossier son claves, no texto en ingles. Se traducen al
// signo matematico correspondiente, que no es prosa inventada.
function signoComparador(c) {
  if (c === 'no-menos-de' || c === 'mas-de') return '≥';   // >=
  if (c === 'casi') return '≈';                            // ~=
  if (c === 'aprox') return '~';
  return '';
}

/* ---------------------------------------------------------------------------
   3. LECTURA DEL MODELO
   ---------------------------------------------------------------------------
   Se normaliza una vez al montar: cada frente queda con sus piezas ya
   calculadas (posicion en X, altura, tipo de prisma) para que el bucle de
   pintado no haga mas que proyectar.
   --------------------------------------------------------------------------- */

function mayorImporte(frentes) {
  let max = 0;
  for (const f of frentes) {
    for (const hito of (f.hitos || [])) {
      const inv = hito.inversion;
      if (inv && Array.isArray(inv.valores)) {
        for (const v of inv.valores) if (Number.isFinite(v) && v > max) max = v;
      }
      if (hito.reventa && Number.isFinite(hito.reventa.valor) && hito.reventa.valor > max) {
        max = hito.reventa.valor;
      }
    }
  }
  return max > 0 ? max : 1;
}

function prepararFrentes(ed) {
  const frentes = Array.isArray(ed.frentes) ? ed.frentes : [];
  const max = mayorImporte(frentes);
  const altura = (v) => (Number.isFinite(v) && v > 0 ? MUNDO.alturaMax * (v / max) : 0);

  return frentes.map((f, indice) => {
    const hitos = Array.isArray(f.hitos) ? f.hitos.slice() : [];
    hitos.sort((a, b) => (a.anio || 0) - (b.anio || 0));
    const n = hitos.length;

    const piezas = hitos.map((hito, i) => {
      const inv = hito.inversion;
      const valores = inv && Array.isArray(inv.valores)
        ? inv.valores.filter((v) => Number.isFinite(v)).slice().sort((a, b) => a - b)
        : [];
      const conflicto = !!(inv && inv.conflicto && valores.length > 1);
      const reventa = hito.reventa && Number.isFinite(hito.reventa.valor) ? hito.reventa : null;

      return {
        hito: hito,
        anio: Number(hito.anio),
        // Reparto a lo largo de la costa. Con un solo hito, centrado.
        cx: n === 1 ? 0 : lerp(-1.14, 1.14, i / (n - 1)),
        // Solido: el menor de los valores en conflicto; asi el alambre del
        // mayor queda SIEMPRE por encima y la horquilla se lee.
        alturaSolida: valores.length ? altura(valores[0]) : 0,
        alturaAlambre: conflicto ? altura(valores[valores.length - 1]) : 0,
        alturaReventa: reventa ? altura(reventa.valor) : 0,
        anioReventa: reventa ? Number(reventa.anio) : null,
        valores: valores,
        conflicto: conflicto,
        reventa: reventa,
        unidad: inv ? inv.unidad : null,
        secundaria: !!(inv && inv.secundaria) || !!hito.secundaria,
        aproximado: !!(inv && inv.aproximado),
        precioNoRevelado: !!(inv && inv.precioNoRevelado),
        sinMagnitud: !valores.length,
      };
    });

    return {
      datos: f,
      indice: indice,
      id: String(f.id),
      nombre: String(f.nombre),
      isla: f.isla,
      sinDato: !!f.sinDato || piezas.length === 0,
      piezas: piezas,
      // Fase de la costa: propia de cada frente, estable entre repintados.
      fase: indice * 1.37,
      tokenPleno: tokenDeIsla(f.isla, false),
      tokenTenue: tokenDeIsla(f.isla, true),
    };
  });
}

/* ===========================================================================
   4. MONTAR
   =========================================================================== */

export function montar(el, datos, ctx) {
  const ed = (datos && datos.escenaDatos) || {};
  const ventana = ed.ventana || { desde: 1975, hasta: 2026, marcas: [] };
  const desde = Number(ventana.desde);
  const hasta = Number(ventana.hasta);
  const tramo = Math.max(1, hasta - desde);
  const reducido = !!(ctx && ctx.reducido);

  const tk = (n) => (ctx && typeof ctx.token === 'function' ? ctx.token(n) : token(n));
  const anuncia = (t) => { if (ctx && typeof ctx.anuncia === 'function' && t) ctx.anuncia(t); };

  const frentes = prepararFrentes(ed);
  if (!frentes.length) return { destruir() {} };

  // Frente inicial: el primero que si tiene hitos fechados, para que la
  // escena no abra sobre una losa gris.
  let activo = Math.max(0, frentes.findIndex((f) => !f.sinDato));

  // --- estado temporal ------------------------------------------------------
  // Sin un driver de scroll (pagina de prueba, o seccion sin alProgreso) la
  // escena abre en el ultimo ano de la ventana: ensena su estado completo.
  const hayProgreso = !!(ctx && typeof ctx.alProgreso === 'function');
  let anioObjetivo = reducido || !hayProgreso ? hasta : desde;
  let mandoManual = false;

  const mAnio = resorte(anioObjetivo, { rigidez: 120, amortiguacion: 26 });
  const mFase = resorte(frentes[activo].fase, { rigidez: 90, amortiguacion: 24 });
  const mEntrada = resorte(1, { rigidez: 190, amortiguacion: 26 });
  mAnio.fijar(anioObjetivo);
  mFase.fijar(frentes[activo].fase);
  mEntrada.fijar(1);

  /* -------------------------------------------------------------------------
     4.1 ESTILO DE LA ESCENA
     -------------------------------------------------------------------------
     Va dentro de `el` para no tocar nada fuera, como pide el contrato. Ni un
     literal de color: solo var(--x) de 00-tokens.css.
     ------------------------------------------------------------------------- */
  const CSS = `
.k7 { --c: var(--acento); display: flex; flex-direction: column; gap: var(--e-5); container-type: inline-size; }
.k7 *, .k7 *::before, .k7 *::after { box-sizing: border-box; }

/* --- conmutador de frentes --- */
.k7-conmutador { display: flex; flex-wrap: wrap; gap: var(--e-2); align-items: stretch; }
.k7-pestana {
  display: flex; flex-direction: column; gap: 2px; align-items: flex-start;
  padding: var(--e-2) var(--e-3); min-height: 44px;
  background: var(--lava-1); border: 1px solid var(--borde);
  border-radius: var(--r-s); border-bottom: 2px solid var(--cf, var(--borde));
  color: var(--tinta-suave); font-family: var(--fuente-texto); font-size: var(--t-s);
  text-align: left; line-height: 1.2;
  transition: background var(--dur-rapida) var(--curva), color var(--dur-rapida) var(--curva),
              transform var(--dur-rapida) var(--curva);
}
.k7-pestana:hover { background: var(--lava-4); color: var(--tinta); }
.k7-pestana[aria-selected="true"] { background: var(--lava-3); color: var(--tinta); transform: translateY(-1px); box-shadow: var(--sombra-s); }
.k7-pestana[aria-selected="true"] .k7-pestana-n { color: var(--cf, var(--acento)); }
.k7-pestana-n { font-size: var(--t-m); color: var(--tinta); letter-spacing: 0.01em; }
.k7-pestana-nota { font-size: var(--t-xs); color: var(--tinta-tenue); }
.k7-pestana[data-sindato="1"] { border-bottom-style: dashed; }

/* --- lienzo 3D + HUD --- */
.k7-escena {
  position: relative; border-radius: var(--r-m); overflow: hidden;
  background: var(--lava-0); border: 1px solid var(--borde);
  box-shadow: var(--sombra-m);
  aspect-ratio: 16 / 9; min-height: 320px; max-height: 62vh;
  outline-offset: -2px; touch-action: pan-y;
}
.k7-hud { position: absolute; inset: 0; z-index: 2; pointer-events: none; display: flex; flex-direction: column; justify-content: space-between; padding: var(--e-4); gap: var(--e-3); }
.k7-hud-alto { display: flex; justify-content: space-between; align-items: flex-start; gap: var(--e-3); }
.k7-anio {
  font-family: var(--fuente-dato); font-variant-numeric: tabular-nums;
  font-size: var(--t-2xl); line-height: 1; color: var(--tinta);
  text-shadow: var(--sombra-s);
}
.k7-frente-rotulo { font-family: var(--fuente-titulo); font-size: var(--t-l); color: var(--cf, var(--acento)); text-align: right; }
.k7-frente-sub { font-family: var(--fuente-texto); font-size: var(--t-xs); color: var(--tinta-tenue); text-align: right; }
.k7-leyenda { display: flex; flex-wrap: wrap; gap: var(--e-2) var(--e-4); align-items: center; }
.k7-leyenda-it { display: inline-flex; align-items: center; gap: var(--e-2); font-size: var(--t-xs); color: var(--tinta-suave); background: var(--vidrio); padding: 2px var(--e-2); border-radius: var(--r-s); }
.k7-mue { width: 16px; height: 9px; border-radius: 1px; flex: 0 0 auto; }
.k7-mue-gris { background: var(--isla-kahoolawe); }
.k7-mue-sec { background: var(--lava-5); border-bottom: 2px dotted var(--tinta-tenue); }
.k7-mue-conf { border: 1px dashed var(--alerta); background: transparent; }

/* --- rail de tiempo --- */
.k7-rail { display: flex; flex-direction: column; gap: var(--e-2); }
.k7-pista { position: relative; height: 62px; }
.k7-pista-base { position: absolute; left: 0; right: 0; top: 30px; height: 2px; background: var(--lava-5); border-radius: 1px; }
.k7-pista-relleno { position: absolute; left: 0; top: 29px; height: 4px; background: var(--cf, var(--acento)); border-radius: 2px; }
.k7-banda {
  position: absolute; top: 8px; height: 24px; border-radius: var(--r-s);
  background: var(--lava-3); border: 1px solid var(--borde); border-left: 2px solid var(--tierra-roja);
}
.k7-banda-rot { position: absolute; top: -2px; left: var(--e-2); font-size: var(--t-xs); color: var(--tinta-tenue); white-space: nowrap; }
.k7-marca { position: absolute; top: 22px; bottom: 0; width: 1px; background: var(--tinta-tenue); }
.k7-marca-rot { position: absolute; top: 20px; left: 4px; font-size: var(--t-xs); color: var(--tinta-suave); white-space: nowrap; }
.k7-pip { position: absolute; top: 24px; width: 14px; height: 14px; margin-left: -7px; border-radius: 50%; background: var(--lava-0); border: 2px solid var(--cf, var(--acento)); transition: transform var(--dur-rapida) var(--curva); }
.k7-pip[data-encendido="1"] { background: var(--cf, var(--acento)); transform: scale(1.18); }
.k7-pip[data-sinmagnitud="1"] { border-color: var(--isla-kahoolawe); }
.k7-mando { position: absolute; left: 0; right: 0; top: 16px; width: 100%; height: 30px; margin: 0; background: transparent; -webkit-appearance: none; appearance: none; cursor: ew-resize; }
.k7-mando::-webkit-slider-runnable-track { height: 30px; background: transparent; }
.k7-mando::-moz-range-track { height: 30px; background: transparent; }
.k7-mando::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 30px; border-radius: var(--r-s); background: var(--tinta); border: 1px solid var(--lava-0); box-shadow: var(--sombra-s); }
.k7-mando::-moz-range-thumb { width: 14px; height: 30px; border-radius: var(--r-s); background: var(--tinta); border: 1px solid var(--lava-0); box-shadow: var(--sombra-s); }
.k7-rail-anios { display: flex; justify-content: space-between; font-family: var(--fuente-dato); font-variant-numeric: tabular-nums; font-size: var(--t-xs); color: var(--tinta-tenue); }

/* --- tira de capital --- */
.k7-capital { display: flex; flex-direction: column; gap: var(--e-2); }
.k7-capital-pista { position: relative; height: 54px; border-left: 1px solid var(--borde); }
.k7-capital-barra { position: absolute; bottom: 0; background: var(--lava-4); border-top: 2px solid var(--acento); border-radius: 1px 1px 0 0; }
.k7-capital-rot { font-family: var(--fuente-dato); font-variant-numeric: tabular-nums; font-size: var(--t-xs); color: var(--tinta-suave); position: absolute; bottom: calc(100% + 2px); left: 0; white-space: nowrap; }
.k7-nota { font-size: var(--t-xs); color: var(--tinta-tenue); line-height: 1.45; }

/* --- ficha de texto (gemelo accesible del canvas) --- */
.k7-ficha { display: grid; gap: var(--e-3); }
.k7-ficha-cab { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--e-2) var(--e-3); }
.k7-ficha-tit { font-family: var(--fuente-titulo); font-size: var(--t-xl); color: var(--cf, var(--acento)); margin: 0; }
.k7-hitos { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--e-2); }
.k7-hito { display: grid; grid-template-columns: 4.5rem 1fr; gap: var(--e-3); padding: var(--e-3); background: var(--lava-1); border: 1px solid var(--borde); border-left: 3px solid var(--lava-5); border-radius: var(--r-s); }
.k7-hito[data-encendido="1"] { background: var(--lava-2); border-left-color: var(--cf, var(--acento)); }
.k7-hito-anio { font-family: var(--fuente-dato); font-variant-numeric: tabular-nums; font-size: var(--t-m); color: var(--tinta); }
.k7-hito-nombre { font-size: var(--t-m); color: var(--tinta); }
.k7-hito-desc { font-size: var(--t-s); color: var(--tinta-suave); margin-top: 2px; }
.k7-importe { font-family: var(--fuente-dato); font-variant-numeric: tabular-nums; font-size: var(--t-s); color: var(--tinta); margin-top: var(--e-2); }
.k7-conf { color: var(--alerta); }
.k7-etq { display: inline-block; font-size: var(--t-xs); color: var(--tinta-tenue); border: 1px dotted var(--tinta-tenue); border-radius: var(--r-s); padding: 0 4px; margin-left: var(--e-2); vertical-align: 1px; }
.k7-etq-conf { color: var(--alerta); border-color: var(--alerta); border-style: dashed; }
.k7-fuente { font-size: var(--t-xs); color: var(--tinta-tenue); margin-top: var(--e-2); }

/* --- libro mayor: inventario, propiedad, habitaciones --- */
.k7-mayor { display: grid; gap: var(--e-5); grid-template-columns: 1fr; }
.k7-bloque { background: var(--lava-1); border: 1px solid var(--borde); border-radius: var(--r-m); padding: var(--e-4); display: grid; gap: var(--e-3); }
.k7-bloque h4 { margin: 0; font-family: var(--fuente-titulo); font-size: var(--t-l); color: var(--tinta); font-weight: 400; }
.k7-unidad { font-size: var(--t-xs); color: var(--tinta-tenue); }
.k7-filas { display: grid; gap: var(--e-2); }
.k7-fila { display: grid; grid-template-columns: minmax(5.5rem, 8rem) 1fr; gap: var(--e-3); align-items: center; }
.k7-fila-rot { font-size: var(--t-s); color: var(--tinta-suave); }
.k7-fila[data-destacar="1"] .k7-fila-rot { color: var(--tinta); }
.k7-pistas { display: grid; gap: 3px; min-width: 0; }
.k7-barra { position: relative; height: 10px; background: var(--lava-3); border-radius: 1px; overflow: visible; }
.k7-barra i { position: absolute; inset: 0 auto 0 0; display: block; background: var(--acento); border-radius: 1px; }
.k7-barra[data-ano="2014"] i { background: var(--lava-5); }
.k7-barra[data-destacar="1"][data-ano="2024"] i { background: var(--acento-calido); }
.k7-barra[data-ausente="1"] { background: transparent; border-bottom: 1px dashed var(--isla-kahoolawe); }
.k7-barra-cifra { position: absolute; left: calc(100% + 6px); top: -3px; font-family: var(--fuente-dato); font-variant-numeric: tabular-nums; font-size: var(--t-xs); color: var(--tinta-suave); white-space: nowrap; }
.k7-barra-cifra-aus { left: 0; color: var(--isla-kahoolawe); }
.k7-derivado { border: 1px dotted var(--tinta-tenue); }
.k7-lecturas { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--e-2); }
.k7-lecturas li { font-size: var(--t-s); color: var(--tinta-suave); padding-left: var(--e-3); border-left: 2px solid var(--lava-5); }
.k7-cuota { display: flex; align-items: baseline; gap: var(--e-3); font-family: var(--fuente-dato); font-variant-numeric: tabular-nums; }
.k7-cuota b { font-size: var(--t-xl); font-weight: 400; color: var(--acento-calido); }
.k7-cuota .k7-antes { color: var(--tinta-tenue); font-size: var(--t-m); }
.k7-islas { display: grid; gap: var(--e-3); }
.k7-isla-fila { display: grid; grid-template-columns: minmax(5rem, 7rem) 1fr auto; gap: var(--e-3); align-items: center; }
.k7-isla-barra { height: 14px; background: var(--lava-3); border-radius: 1px; position: relative; }
.k7-isla-barra i { position: absolute; inset: 0 auto 0 0; display: block; background: var(--ci, var(--acento)); border-radius: 1px; }
.k7-isla-pct { font-family: var(--fuente-dato); font-variant-numeric: tabular-nums; font-size: var(--t-m); color: var(--tinta); }
.k7-par { display: flex; flex-wrap: wrap; gap: var(--e-5); align-items: flex-end; }
.k7-par-it { display: grid; gap: 2px; }
.k7-par-v { font-family: var(--fuente-dato); font-variant-numeric: tabular-nums; font-size: var(--t-xl); color: var(--tinta); }
.k7-par-r { font-size: var(--t-xs); color: var(--tinta-tenue); }
.k7-tira { display: flex; flex-wrap: wrap; gap: var(--e-2) var(--e-4); font-size: var(--t-xs); color: var(--tinta-tenue); border-top: 1px solid var(--borde); padding-top: var(--e-3); }

@container (min-width: 760px) {
  .k7-mayor { grid-template-columns: 1.4fr 1fr; align-items: start; }
  .k7-mayor > .k7-bloque:first-child { grid-row: span 2; }
}

@media (max-width: 420px) {
  .k7-escena { aspect-ratio: 4 / 5; max-height: none; }
  .k7-anio { font-size: var(--t-xl); }
  .k7-hud { padding: var(--e-3); }
  .k7-hito { grid-template-columns: 1fr; gap: var(--e-1); }
  .k7-fila, .k7-isla-fila { grid-template-columns: 1fr; gap: var(--e-1); }
}

@media (prefers-reduced-motion: reduce) {
  .k7 *, .k7 *::before, .k7 *::after { transition: none !important; animation: none !important; }
}
`;

  /* -------------------------------------------------------------------------
     4.2 ARMADO DEL DOM
     ------------------------------------------------------------------------- */

  const raiz = nodo('div', 'k7');
  const estilo = document.createElement('style');
  estilo.textContent = CSS;
  raiz.appendChild(estilo);

  // --- conmutador -----------------------------------------------------------
  const conmutador = nodo('div', 'k7-conmutador');
  conmutador.setAttribute('role', 'tablist');
  const pestanas = frentes.map((f, i) => {
    const b = nodo('button', 'k7-pestana');
    b.type = 'button';
    b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', i === activo ? 'true' : 'false');
    b.tabIndex = i === activo ? 0 : -1;
    if (f.sinDato) b.dataset.sindato = '1';
    pintarVar(b, '--cf', f.tokenPleno);
    b.appendChild(nodo('span', 'k7-pestana-n', f.nombre));
    if (f.sinDato && ed.rotuloSinDato) b.appendChild(nodo('span', 'k7-pestana-nota', ed.rotuloSinDato));
    conmutador.appendChild(b);
    return b;
  });
  raiz.appendChild(conmutador);

  // --- lienzo 3D ------------------------------------------------------------
  const escena = nodo('div', 'k7-escena');
  escena.tabIndex = 0;
  escena.setAttribute('role', 'group');
  if (datos && datos.tituloEn) escena.setAttribute('aria-label', String(datos.tituloEn));
  raiz.appendChild(escena);

  const hud = nodo('div', 'k7-hud');
  const hudAlto = nodo('div', 'k7-hud-alto');
  const hudAnio = nodo('div', 'k7-anio', String(desde));
  const hudFrenteCaja = nodo('div');
  const hudFrente = nodo('div', 'k7-frente-rotulo');
  const hudFrenteSub = nodo('div', 'k7-frente-sub');
  hudFrenteCaja.appendChild(hudFrente);
  hudFrenteCaja.appendChild(hudFrenteSub);
  hudAlto.appendChild(hudAnio);
  hudAlto.appendChild(hudFrenteCaja);
  hud.appendChild(hudAlto);

  const leyenda = nodo('div', 'k7-leyenda');
  function itemLeyenda(claseMuestra, rotulo) {
    if (!rotulo) return;
    const it = nodo('span', 'k7-leyenda-it');
    it.appendChild(nodo('span', 'k7-mue ' + claseMuestra));
    it.appendChild(nodo('span', null, rotulo));
    leyenda.appendChild(it);
  }
  itemLeyenda('k7-mue-gris', ed.rotuloSinDato);
  itemLeyenda('k7-mue-conf', ed.rotuloConflicto);
  itemLeyenda('k7-mue-sec', ed.rotuloSecundaria);
  hud.appendChild(leyenda);
  escena.appendChild(hud);

  // --- rail de tiempo -------------------------------------------------------
  const rail = nodo('div', 'k7-rail');
  const pista = nodo('div', 'k7-pista');
  pista.appendChild(nodo('div', 'k7-pista-base'));
  const relleno = nodo('div', 'k7-pista-relleno');
  pista.appendChild(relleno);

  const pct = (anio) => limitar((Number(anio) - desde) / tramo, 0, 1) * 100;

  // Banda de reclasificacion agricola.
  const conv = ventana.conversion;
  if (conv && Number.isFinite(conv.desde) && Number.isFinite(conv.hasta)) {
    const banda = nodo('div', 'k7-banda');
    banda.style.left = pct(conv.desde) + '%';
    banda.style.width = Math.max(1, pct(conv.hasta) - pct(conv.desde)) + '%';
    const rot = nodo('div', 'k7-banda-rot');
    const cifra = (conv.aproximado ? '~' : '') + miles(conv.acres);
    rot.textContent = conv.etiqueta ? cifra + ' ' + conv.etiqueta : cifra;
    banda.appendChild(rot);
    pista.appendChild(banda);
  }

  // Marcas con etiqueta.
  for (const m of (ventana.marcas || [])) {
    const linea = nodo('div', 'k7-marca');
    linea.style.left = pct(m.anio) + '%';
    const rot = nodo('div', 'k7-marca-rot', m.anio + ' ' + (m.etiqueta || ''));
    linea.appendChild(rot);
    pista.appendChild(linea);
  }

  // Pips de los hitos del frente activo (se reconstruyen al cambiar frente).
  const capaPips = nodo('div');
  capaPips.style.position = 'absolute';
  capaPips.style.inset = '0';
  capaPips.setAttribute('aria-hidden', 'true');
  pista.appendChild(capaPips);

  const mando = document.createElement('input');
  mando.type = 'range';
  mando.className = 'k7-mando';
  mando.min = String(desde);
  mando.max = String(hasta);
  mando.step = '1';
  mando.value = String(Math.round(anioObjetivo));
  // El nombre accesible del mando es el ano visible: texto que sale de datos.
  hudAnio.id = 'k7-anio-' + Math.random().toString(36).slice(2, 8);
  mando.setAttribute('aria-labelledby', hudAnio.id);
  mando.setAttribute('aria-valuetext', String(Math.round(anioObjetivo)));
  pista.appendChild(mando);

  rail.appendChild(pista);
  const railAnios = nodo('div', 'k7-rail-anios');
  railAnios.appendChild(nodo('span', null, desde));
  railAnios.appendChild(nodo('span', null, hasta));
  rail.appendChild(railAnios);
  raiz.appendChild(rail);

  // --- tira de capital, anclada al mismo eje de anos ------------------------
  const cap = ed.capital;
  if (cap && Array.isArray(cap.hitos) && cap.hitos.length) {
    const envoltorio = nodo('div', 'k7-capital');
    const cPista = nodo('div', 'k7-capital-pista');
    const maxCap = cap.hitos.reduce((m, h) => Math.max(m, Number(h.valor) || 0), 0) || 1;
    for (const h of cap.hitos) {
      const barra = nodo('div', 'k7-capital-barra');
      const izq = pct(h.desde);
      const anc = Math.max(0.9, pct(h.hasta) - izq);
      barra.style.left = izq + '%';
      barra.style.width = anc + '%';
      barra.style.height = Math.max(6, 44 * (Number(h.valor) / maxCap)) + 'px';
      const rot = nodo('div', 'k7-capital-rot');
      rot.textContent = signoComparador(h.comparador) + miles(h.valor)
        + (cap.unidad ? ' ' + cap.unidad : '')
        + (h.etiqueta ? ' · ' + h.etiqueta : '');
      barra.appendChild(rot);
      cPista.appendChild(barra);
    }
    envoltorio.appendChild(cPista);
    if (cap.nota) envoltorio.appendChild(nodo('p', 'k7-nota', cap.nota));
    raiz.appendChild(envoltorio);
  }

  // --- ficha del frente activo ---------------------------------------------
  const ficha = nodo('div', 'k7-ficha');
  ficha.setAttribute('aria-live', 'polite');
  raiz.appendChild(ficha);

  // --- libro mayor ----------------------------------------------------------
  const mayor = nodo('div', 'k7-mayor');
  raiz.appendChild(mayor);

  construirInventario(mayor, ed.inventario);
  construirPropiedad(mayor, ed.propiedad);
  construirHabitaciones(mayor, ed.habitaciones);

  // --- tira de metodo -------------------------------------------------------
  const tira = nodo('div', 'k7-tira');
  const claves = [];
  if (ed.rotuloSecundaria) claves.push(ed.rotuloSecundaria);
  for (const f of (datos && Array.isArray(datos.fuentes) ? datos.fuentes : [])) claves.push(f);
  for (const t of claves) tira.appendChild(nodo('span', null, t));
  if (claves.length) raiz.appendChild(tira);

  el.appendChild(raiz);

  /* -------------------------------------------------------------------------
     4.3 BLOQUES DEL LIBRO MAYOR  (DOM, no canvas: cifras nitidas y legibles
         por un lector de pantalla sin gemelo aparte)
     ------------------------------------------------------------------------- */

  function construirInventario(destino, inv) {
    if (!inv || !Array.isArray(inv.tipos)) return;
    const anios = Array.isArray(inv.anios) ? inv.anios : [2014, 2024];
    const a0 = anios[0], a1 = anios[anios.length - 1];
    const bloque = nodo('div', 'k7-bloque');
    const h = nodo('h4', null, a0 + ' → ' + a1);
    bloque.appendChild(h);
    if (inv.unidad) bloque.appendChild(nodo('div', 'k7-unidad', inv.unidad));

    let max = 0;
    for (const t of inv.tipos) {
      for (const a of anios) if (Number.isFinite(t[a])) max = Math.max(max, t[a]);
    }
    if (inv.total) for (const a of anios) if (Number.isFinite(inv.total[a])) max = Math.max(max, inv.total[a]);
    if (!max) max = 1;

    const filas = nodo('div', 'k7-filas');

    function fila(rotulo, valores, op) {
      op = op || {};
      const f = nodo('div', 'k7-fila');
      if (op.destacar) f.dataset.destacar = '1';
      f.appendChild(nodo('div', 'k7-fila-rot', rotulo));
      const pistas = nodo('div', 'k7-pistas');
      anios.forEach((a, i) => {
        const v = valores[a];
        const b = nodo('div', 'k7-barra');
        b.dataset.ano = String(a);
        if (op.destacar) b.dataset.destacar = '1';
        if (!Number.isFinite(v)) {
          // Regla 4: dato ausente. Gris hinahina y SIN cifra: solo el ano,
          // para que se sepa cual de los dos falta.
          b.dataset.ausente = '1';
          b.appendChild(nodo('span', 'k7-barra-cifra k7-barra-cifra-aus', a));
        } else {
          const relleno2 = nodo('i');
          // Tope del 76%: deja sitio a la cifra a la derecha del relleno, que
          // es hija suya. Asi la etiqueta no se sale de la columna a 375px.
          relleno2.style.width = (76 * v / max) + '%';
          relleno2.appendChild(nodo('span', 'k7-barra-cifra', a + '  ' + miles(v)));
          if (op.derivado && i === 0) relleno2.classList.add('k7-derivado');
          b.appendChild(relleno2);
        }
        pistas.appendChild(b);
      });
      f.appendChild(pistas);
      filas.appendChild(f);
    }

    // Fila del total: se rotula con el signo de suma, no con una palabra
    // inventada por la escena.
    if (inv.total) fila('Σ', inv.total, { derivado: !!inv.total.derivado2014 });
    for (const t of inv.tipos) fila(t.etiqueta, t, { destacar: !!t.destacar });
    bloque.appendChild(filas);

    if (inv.total && Number.isFinite(inv.total.crecimientoPct)) {
      const par = nodo('div', 'k7-par');
      const it = nodo('div', 'k7-par-it');
      it.appendChild(nodo('div', 'k7-par-v', '+' + unDecimal(inv.total.crecimientoPct) + ' %'));
      it.appendChild(nodo('div', 'k7-par-r', (inv.unidad || '') + ', ' + a0 + '–' + a1));
      par.appendChild(it);
      if (inv.cuotaAlquilerVacacional) {
        const cuota = nodo('div', 'k7-cuota');
        cuota.appendChild(nodo('span', 'k7-antes', unDecimal(inv.cuotaAlquilerVacacional[a0]) + ' %'));
        cuota.appendChild(nodo('span', null, '→'));
        cuota.appendChild(nodo('b', null, unDecimal(inv.cuotaAlquilerVacacional[a1]) + ' %'));
        par.appendChild(cuota);
      }
      bloque.appendChild(par);
    }

    if (Array.isArray(inv.lecturas) && inv.lecturas.length) {
      const ul = nodo('ul', 'k7-lecturas');
      for (const l of inv.lecturas) ul.appendChild(nodo('li', null, l));
      bloque.appendChild(ul);
    }
    if (inv.total && inv.total.notaDerivado) bloque.appendChild(nodo('p', 'k7-nota', inv.total.notaDerivado));
    if (inv.fuente) bloque.appendChild(nodo('p', 'k7-fuente', inv.fuente + (inv.confianza ? ' · ' + inv.confianza : '')));
    destino.appendChild(bloque);
  }

  function construirPropiedad(destino, prop) {
    if (!prop || !Array.isArray(prop.islas)) return;
    const bloque = nodo('div', 'k7-bloque');
    if (prop.unidad) bloque.appendChild(nodo('h4', null, prop.unidad));
    const caja = nodo('div', 'k7-islas');
    for (const isla of prop.islas) {
      const f = nodo('div', 'k7-isla-fila');
      pintarVar(f, '--ci', tokenDeIsla(isla.id, false));
      f.appendChild(nodo('div', 'k7-fila-rot', isla.nombre));
      const b = nodo('div', 'k7-isla-barra');
      const i = nodo('i');
      i.style.width = limitar(Number(isla.pct) || 0, 0, 100) + '%';
      b.appendChild(i);
      f.appendChild(b);
      f.appendChild(nodo('div', 'k7-isla-pct', unDecimal(isla.pct) + ' %'));
      caja.appendChild(f);
      if (Number.isFinite(isla.acresEntidad)) {
        const det = nodo('p', 'k7-nota');
        det.textContent = (isla.nombreEntidad ? isla.nombreEntidad + ' · ' : '')
          + miles(isla.acresEntidad) + ' acres';
        caja.appendChild(det);
      }
    }
    bloque.appendChild(caja);
    if (prop.fuente) bloque.appendChild(nodo('p', 'k7-fuente', prop.fuente + (prop.confianza ? ' · ' + prop.confianza : '')));
    destino.appendChild(bloque);
  }

  function construirHabitaciones(destino, hab) {
    if (!hab || !Array.isArray(hab.puntos)) return;
    const bloque = nodo('div', 'k7-bloque');
    if (hab.unidad) bloque.appendChild(nodo('h4', null, hab.unidad));
    const par = nodo('div', 'k7-par');
    for (const p of hab.puntos) {
      const it = nodo('div', 'k7-par-it');
      it.appendChild(nodo('div', 'k7-par-v', signoComparador(p.comparador) + miles(p.valor)));
      it.appendChild(nodo('div', 'k7-par-r', String(p.anio)));
      par.appendChild(it);
    }
    bloque.appendChild(par);
    if (hab.cuota) {
      const c = nodo('p', 'k7-nota');
      const trozos = [];
      if (hab.cuota.texto) trozos.push(hab.cuota.texto);
      if (hab.cuota.propietario) trozos.push(hab.cuota.propietario);
      if (hab.cuota.cuando) trozos.push(hab.cuota.cuando);
      c.textContent = trozos.join(' · ');
      bloque.appendChild(c);
    }
    if (hab.fuente) bloque.appendChild(nodo('p', 'k7-fuente', hab.fuente + (hab.confianza ? ' · ' + hab.confianza : '')));
    destino.appendChild(bloque);
  }

  /* -------------------------------------------------------------------------
     4.4 FICHA Y PIPS DEL FRENTE ACTIVO
     ------------------------------------------------------------------------- */

  function importeEnTexto(pieza) {
    if (pieza.precioNoRevelado) return null;
    if (!pieza.valores.length) return null;
    const u = pieza.unidad ? ' ' + pieza.unidad : '';
    if (pieza.conflicto) {
      return pieza.valores.map(miles).join(' / ') + u;
    }
    return (pieza.aproximado ? '~' : '') + miles(pieza.valores[0]) + u;
  }

  function construirFicha() {
    const f = frentes[activo];
    ficha.textContent = '';
    pintarVar(ficha, '--cf', f.tokenPleno);

    const cab = nodo('div', 'k7-ficha-cab');
    cab.appendChild(nodo('h3', 'k7-ficha-tit', f.nombre));
    if (f.sinDato && ed.rotuloSinDato) cab.appendChild(nodo('span', 'k7-etq', ed.rotuloSinDato));
    ficha.appendChild(cab);

    if (f.datos.nota) ficha.appendChild(nodo('p', 'k7-nota', f.datos.nota));

    if (f.piezas.length) {
      const ul = nodo('ul', 'k7-hitos');
      for (const pz of f.piezas) {
        const li = nodo('li', 'k7-hito');
        li.dataset.anio = String(pz.anio);
        li.appendChild(nodo('div', 'k7-hito-anio', pz.anio));
        const cuerpo = nodo('div');
        cuerpo.appendChild(nodo('div', 'k7-hito-nombre', pz.hito.nombre));
        if (pz.hito.descripcion) cuerpo.appendChild(nodo('div', 'k7-hito-desc', pz.hito.descripcion));

        const imp = importeEnTexto(pz);
        if (imp) {
          const linea = nodo('div', 'k7-importe');
          const v = nodo('span', pz.conflicto ? 'k7-conf' : null, imp);
          linea.appendChild(v);
          if (pz.conflicto && ed.rotuloConflicto) linea.appendChild(nodo('span', 'k7-etq k7-etq-conf', ed.rotuloConflicto));
          if (pz.secundaria && ed.rotuloSecundaria) linea.appendChild(nodo('span', 'k7-etq', ed.rotuloSecundaria));
          cuerpo.appendChild(linea);
        }
        if (pz.hito.inversion && pz.hito.inversion.nota) {
          cuerpo.appendChild(nodo('p', 'k7-nota', pz.hito.inversion.nota));
        }
        if (pz.reventa) {
          const r = nodo('div', 'k7-importe');
          r.appendChild(nodo('span', null, miles(pz.reventa.valor)
            + (pz.reventa.unidad ? ' ' + pz.reventa.unidad : '')
            + (pz.reventa.etiqueta ? ' · ' + pz.reventa.etiqueta : '')));
          if (pz.reventa.secundaria && ed.rotuloSecundaria) r.appendChild(nodo('span', 'k7-etq', ed.rotuloSecundaria));
          cuerpo.appendChild(r);
        }
        const fte = pz.hito.fuente || (pz.hito.inversion && pz.hito.inversion.fuente);
        if (fte) {
          const conf = pz.hito.confianza || (pz.hito.inversion && pz.hito.inversion.confianza);
          cuerpo.appendChild(nodo('div', 'k7-fuente', fte + (conf ? ' · ' + conf : '')));
        }
        li.appendChild(cuerpo);
        ul.appendChild(li);
      }
      ficha.appendChild(ul);
    }

    // Pips del rail.
    capaPips.textContent = '';
    for (const pz of f.piezas) {
      const p = nodo('div', 'k7-pip');
      p.style.left = pct(pz.anio) + '%';
      p.dataset.anio = String(pz.anio);
      if (pz.sinMagnitud) p.dataset.sinmagnitud = '1';
      pintarVar(p, '--cf', f.tokenPleno);
      capaPips.appendChild(p);
      if (pz.anioReventa) {
        const q = nodo('div', 'k7-pip');
        q.style.left = pct(pz.anioReventa) + '%';
        q.dataset.anio = String(pz.anioReventa);
        q.dataset.sinmagnitud = '1';
        pintarVar(q, '--cf', f.tokenPleno);
        capaPips.appendChild(q);
      }
    }

    pintarVar(hudFrente, '--cf', f.tokenPleno);
    pintarVar(relleno, '--cf', f.tokenPleno);
    hudFrente.textContent = f.nombre;
    hudFrenteSub.textContent = f.sinDato ? (ed.rotuloSinDato || '') : '';
  }

  // Refresca lo que depende del ano: encendidos del rail y de la ficha.
  let anioPintado = null;
  function refrescarAnio(anio) {
    const r = Math.round(anio);
    if (r === anioPintado) return;
    anioPintado = r;
    hudAnio.textContent = String(r);
    mando.setAttribute('aria-valuetext', String(r));
    if (document.activeElement !== mando) mando.value = String(r);
    relleno.style.width = pct(r) + '%';
    for (const p of capaPips.children) {
      p.dataset.encendido = Number(p.dataset.anio) <= r ? '1' : '0';
    }
    for (const li of ficha.querySelectorAll('.k7-hito')) {
      li.dataset.encendido = Number(li.dataset.anio) <= r ? '1' : '0';
    }
  }

  /* -------------------------------------------------------------------------
     4.5 CANVAS, CAMARA Y PINTADO
     ------------------------------------------------------------------------- */

  const camara = crearCamara({
    fov: 40,
    dist: 3.55,
    rotX: 0.44,
    rotY: -0.26,
    objetivo: { x: 0, y: 0.16, z: 0 },
  });

  let sucio = true;
  const marcarSucio = () => { sucio = true; };

  const cv = prepararCanvas(escena, { decorativo: true, alRedimensionar: marcarSucio });
  const desactivarOrbita = orbitar(camara, escena, {
    reducido: reducido,
    rueda: false,
    teclado: true,
    limiteX: 1.05,
    zoomMin: 0.75,
    zoomMax: 2.2,
    alCambiar: marcarSucio,
  });

  // Paleta resuelta una vez por frame: token() va al CSS y no conviene
  // llamarlo dentro de un bucle de caras.
  function paleta(frente) {
    const lava0 = tk('--lava-0');
    return {
      lava0: lava0,
      cielo: tk('--oceano-profundo'),
      mar: tk('--oceano'),
      espuma: tk('--espuma'),
      verde: tk('--verde-wao'),
      tierra: tk('--tierra-roja'),
      tinta: tk('--tinta'),
      tintaSuave: tk('--tinta-suave'),
      tintaTenue: tk('--tinta-tenue'),
      gris: tk('--isla-kahoolawe'),
      grisD: tk('--isla-kahoolawe-d'),
      alerta: tk('--alerta'),
      calido: tk('--acento-calido'),
      isla: tk(frente.tokenPleno),
      islaD: tk(frente.tokenTenue),
    };
  }

  function proyectarCaja(c, w, h, b) {
    const x0 = b.cx - b.ancho / 2, x1 = b.cx + b.ancho / 2;
    const z0 = b.cz - b.largo / 2, z1 = b.cz + b.largo / 2;   // z0 tierra adentro, z1 hacia el mar
    const planta = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    const v = new Array(8);
    for (let k = 0; k < 4; k++) v[k] = proyectar({ x: planta[k][0], y: b.y0, z: planta[k][1] }, c, w, h);
    for (let k = 0; k < 4; k++) v[k + 4] = proyectar({ x: planta[k][0], y: b.y0 + b.alto, z: planta[k][1] }, c, w, h);
    return v;
  }

  // Caras del prisma. Con solo seis caras convexas el algoritmo del pintor
  // basta y no hace falta descartar las traseras: se pintan de lejos a cerca.
  const CARAS = [
    { i: [0, 1, 2, 3], luz: 0.00 },   // base
    { i: [0, 1, 5, 4], luz: 0.42 },   // tierra adentro
    { i: [3, 2, 6, 7], luz: 0.68 },   // hacia el mar
    { i: [1, 2, 6, 5], luz: 0.84 },   // flanco +X
    { i: [0, 3, 7, 4], luz: 0.50 },   // flanco -X
    { i: [4, 5, 6, 7], luz: 1.00 },   // techo
  ];

  function caminoCara(g, v, idx) {
    g.beginPath();
    g.moveTo(v[idx[0]].x, v[idx[0]].y);
    for (let k = 1; k < idx.length; k++) g.lineTo(v[idx[k]].x, v[idx[k]].y);
    g.closePath();
  }

  function dibujarPrisma(g, w, h, b, color, P, op) {
    op = op || {};
    if (!(b.alto > 0.0005)) return null;
    const v = proyectarCaja(camara, w, h, b);
    for (const p of v) if (!p.visible) return null;

    const caras = CARAS.map((c) => {
      let z = 0;
      for (const k of c.i) z += v[k].z;
      return { c: c, z: z / c.i.length };
    }).sort((a, b2) => b2.z - a.z);

    g.save();
    for (const { c } of caras) {
      caminoCara(g, v, c.i);
      g.fillStyle = mezcla(color, P.lava0, (1 - c.luz) * 0.62);
      g.fill();
      g.lineWidth = 0.75;
      g.strokeStyle = alfa(color, 0.20);
      g.stroke();
    }
    // Filo del techo: es lo que da el canto de maqueta.
    caminoCara(g, v, [4, 5, 6, 7]);
    g.lineWidth = 1.1;
    g.strokeStyle = alfa(op.rematar || color, 0.8);
    g.stroke();
    g.restore();

    // Centro del techo, para colgar el rotulo y el halo.
    const cima = proyectar({ x: b.cx, y: b.y0 + b.alto, z: b.cz }, camara, w, h);
    return { v: v, cima: cima };
  }

  function dibujarAlambre(g, w, h, b, color) {
    if (!(b.alto > 0.0005)) return;
    const v = proyectarCaja(camara, w, h, b);
    for (const p of v) if (!p.visible) return;
    const aristas = [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]];
    g.save();
    g.lineWidth = 1;
    g.strokeStyle = alfa(color, 0.62);
    g.setLineDash([3, 3]);
    g.beginPath();
    for (const [a, b2] of aristas) {
      g.moveTo(v[a].x, v[a].y);
      g.lineTo(v[b2].x, v[b2].y);
    }
    g.stroke();
    g.setLineDash([]);
    g.restore();
  }

  function dibujarHuellaFutura(g, w, h, b, color) {
    const v = proyectarCaja(camara, w, h, { cx: b.cx, cz: b.cz, ancho: b.ancho, largo: b.largo, y0: 0, alto: 0.0001 });
    for (const p of v) if (!p.visible) return;
    g.save();
    caminoCara(g, v, [0, 1, 2, 3]);
    g.fillStyle = alfa(color, 0.10);
    g.fill();
    g.setLineDash([4, 4]);
    g.lineWidth = 1.2;
    g.strokeStyle = alfa(color, 0.62);
    g.stroke();
    g.setLineDash([]);
    g.restore();
  }

  function dibujarCosta(g, w, h, fase, P) {
    const n = MUNDO.muestras;
    const xs = new Array(n);
    for (let i = 0; i < n; i++) xs[i] = lerp(MUNDO.xMin, MUNDO.xMax, i / (n - 1));

    const orilla = xs.map((x) => proyectar({ x: x, y: 0, z: costaZ(x, fase) }, camara, w, h));
    const borde = xs.map((x) => proyectar({ x: x, y: 0, z: MUNDO.zMar }, camara, w, h));
    const pie = xs.map((x) => proyectar({ x: x, y: 0, z: MUNDO.zTierra }, camara, w, h));
    const cima = xs.map((x) => proyectar({ x: x, y: crestaY(x, fase), z: MUNDO.zCresta }, camara, w, h));

    function poligono(a, b) {
      g.beginPath();
      g.moveTo(a[0].x, a[0].y);
      for (let i = 1; i < a.length; i++) g.lineTo(a[i].x, a[i].y);
      for (let i = b.length - 1; i >= 0; i--) g.lineTo(b[i].x, b[i].y);
      g.closePath();
    }

    // 1. Cielo / mar de fondo: una base fria que separa el bloque de la pagina.
    const gradCielo = g.createLinearGradient(0, 0, 0, h);
    gradCielo.addColorStop(0, mezcla(P.cielo, P.lava0, 0.55));
    gradCielo.addColorStop(1, P.lava0);
    g.fillStyle = gradCielo;
    g.fillRect(0, 0, w, h);

    // 2. La cresta mauka: silueta de tierra alta detras de todo.
    poligono(cima, pie);
    const gradCresta = g.createLinearGradient(0, cima[0].y, 0, pie[0].y);
    gradCresta.addColorStop(0, mezcla(P.verde, P.lava0, 0.70));
    gradCresta.addColorStop(1, mezcla(P.tierra, P.lava0, 0.72));
    g.fillStyle = gradCresta;
    g.fill();
    g.lineWidth = 1;
    g.strokeStyle = alfa(P.verde, 0.30);
    g.beginPath();
    g.moveTo(cima[0].x, cima[0].y);
    for (let i = 1; i < cima.length; i++) g.lineTo(cima[i].x, cima[i].y);
    g.stroke();

    // 3. La repisa de tierra donde se construye.
    poligono(pie, orilla);
    const gradTierra = g.createLinearGradient(0, pie[0].y, 0, orilla[0].y);
    gradTierra.addColorStop(0, mezcla(P.tierra, P.lava0, 0.66));
    gradTierra.addColorStop(1, mezcla(P.tierra, P.lava0, 0.48));
    g.fillStyle = gradTierra;
    g.fill();

    // 4. El mar.
    poligono(orilla, borde);
    const gradMar = g.createLinearGradient(0, orilla[0].y, 0, borde[0].y);
    gradMar.addColorStop(0, mezcla(P.mar, P.cielo, 0.40));
    gradMar.addColorStop(1, mezcla(P.cielo, P.lava0, 0.30));
    g.fillStyle = gradMar;
    g.fill();

    return { orilla: orilla, xs: xs };
  }

  function dibujarOleaje(g, w, h, fase, t, P) {
    // El unico movimiento ambiental de la escena, y es el sujeto: el mar.
    // Amplitud minima, periodo largo. Con reducido no se llama nunca.
    const lineas = 5;
    g.save();
    g.lineWidth = 1;
    for (let k = 0; k < lineas; k++) {
      const u = (k + 1) / (lineas + 1);
      const z = lerp(MUNDO.zMar, 0.10, u);
      g.strokeStyle = alfa(P.espuma, 0.05 + 0.05 * (1 - u));
      g.beginPath();
      for (let i = 0; i < 40; i++) {
        const x = lerp(MUNDO.xMin, MUNDO.xMax, i / 39);
        const onda = 0.016 * Math.sin(x * 3.1 + t * 0.00045 + k * 1.7 + fase);
        const p = proyectar({ x: x, y: onda, z: z }, camara, w, h);
        if (!p.visible) continue;
        if (i === 0) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y);
      }
      g.stroke();
    }
    g.restore();
  }

  function dibujarOrilla(g, orilla, P) {
    g.save();
    g.lineJoin = 'round';
    g.shadowColor = alfa(P.espuma, 0.30);
    g.shadowBlur = 9;
    g.lineWidth = 1.6;
    g.strokeStyle = alfa(P.espuma, 0.70);
    g.beginPath();
    g.moveTo(orilla[0].x, orilla[0].y);
    for (let i = 1; i < orilla.length; i++) g.lineTo(orilla[i].x, orilla[i].y);
    g.stroke();
    g.restore();
  }

  function crecimiento(anio, anioHito) {
    // Tres anos de obra: la extrusion es el ano pasando por encima del hito.
    return facil.salida(limitar((anio - anioHito) / 3, 0, 1));
  }

  function dibujarHito(g, w, h, pz, anio, entrada, P, conNombre) {
    const base = { cx: pz.cx, cz: MUNDO.zHuella, ancho: MUNDO.anchoHuella, largo: MUNDO.largoHuella, y0: 0 };

    if (anio < pz.anio) {
      // Todavia no construido: solo la huella en planta, punteada.
      dibujarHuellaFutura(g, w, h, base, P.islaD);
      return;
    }

    const k = crecimiento(anio, pz.anio) * entrada;

    // Altura del solido. Si el hito no trae magnitud, se queda en el plinto:
    // la ausencia de cifra se ve como ausencia de volumen, nunca se inventa.
    let altoSolido;
    let colorSolido = P.isla;
    if (pz.sinMagnitud) {
      altoSolido = MUNDO.plinto * (0.3 + 0.7 * k);
      if (pz.precioNoRevelado) colorSolido = P.gris;
    } else {
      altoSolido = pz.alturaSolida * k;
      // La reventa de 1998: el solido CAE por debajo del coste de obra.
      if (pz.reventa && pz.anioReventa && anio >= pz.anioReventa) {
        const caida = facil.salida(limitar((anio - pz.anioReventa) / 3, 0, 1));
        altoSolido = lerp(pz.alturaSolida, pz.alturaReventa, caida) * (k > 0 ? 1 : 0);
      }
    }

    const cuerpo = dibujarPrisma(g, w, h, Object.assign({}, base, { alto: altoSolido }), colorSolido, P, { rematar: P.espuma });

    // Regla 2: el conflicto se dibuja como conflicto. Prisma de alambre al
    // valor mayor, por encima del solido del menor. No se elige ninguno.
    if (pz.conflicto && pz.alturaAlambre > 0) {
      dibujarAlambre(g, w, h, Object.assign({}, base, { alto: pz.alturaAlambre * k }), P.alerta);
    }
    // El coste de obra que el activo perdio: alambre al valor original.
    if (pz.reventa && pz.anioReventa && anio >= pz.anioReventa) {
      dibujarAlambre(g, w, h, Object.assign({}, base, { alto: pz.alturaSolida }), P.calido);
    }

    if (!cuerpo || !cuerpo.cima.visible) return;

    // Halo: lo que "enciende" el volumen al llegar su ano.
    const rh = 26 + 16 * k;
    brillo(g, cuerpo.cima.x, cuerpo.cima.y, rh, colorSolido, { intensidad: 0.30 * k });

    // Rotulo: ano siempre; nombre si cabe. El texto sale de datos.
    const alaDerecha = cuerpo.cima.x < w * 0.52;
    const dx = alaDerecha ? 12 : -12;
    const yRot = cuerpo.cima.y - 26;
    g.save();
    g.globalAlpha = limitar(k * 1.4, 0, 1);
    g.strokeStyle = alfa(P.tintaTenue, 0.55);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(cuerpo.cima.x, cuerpo.cima.y - 3);
    g.lineTo(cuerpo.cima.x, yRot + 4);
    g.lineTo(cuerpo.cima.x + dx, yRot + 4);
    g.stroke();

    const xRot = cuerpo.cima.x + dx + (alaDerecha ? 4 : -4);
    const alinear = alaDerecha ? 'left' : 'right';
    texto(g, String(pz.anio), xRot, yRot, {
      tam: TAM.anio, peso: 500, color: '--tinta', alinear: alinear, base: 'alphabetic',
      fuente: '--fuente-dato',
    });
    if (conNombre && pz.hito.nombre) {
      texto(g, pz.hito.nombre, xRot, yRot - TAM.anio - 4, {
        tam: TAM.nombre, color: '--tinta-suave', alinear: alinear, base: 'alphabetic',
        fuente: '--fuente-titulo', maxAncho: Math.min(190, w * 0.42), maxLineas: 2,
        alto: TAM.nombre * 1.25,
      });
    }
    // La cifra, en cuerpo pequeno. Regla 3: nada secundario a titular.
    const imp = importeEnTexto(pz);
    if (imp) {
      texto(g, imp, xRot, yRot + TAM.dato + 4, {
        tam: TAM.dato, color: pz.conflicto ? '--alerta' : '--tinta-tenue',
        alinear: alinear, fuente: '--fuente-dato',
      });
    }
    g.restore();
  }

  function dibujarLosaSinDato(g, w, h, P) {
    // Regla 1: un frente sin fecha NO se extruye. Losa plana, gris hinahina.
    const b = { cx: 0, cz: MUNDO.zHuella, ancho: 2.0, largo: 0.62, y0: 0, alto: MUNDO.plinto * 0.8 };
    const cuerpo = dibujarPrisma(g, w, h, b, P.gris, P, { rematar: P.grisD });
    if (!cuerpo || !cuerpo.cima.visible || !ed.rotuloSinDato) return;
    texto(g, ed.rotuloSinDato, cuerpo.cima.x, cuerpo.cima.y - 16, {
      tam: TAM.nombre, color: '--isla-kahoolawe', alinear: 'center', fuente: '--fuente-texto',
      maxAncho: Math.min(260, w * 0.7), maxLineas: 2,
    });
  }

  function pintar(t) {
    const w = cv.w, h = cv.h;
    if (!(w > 1 && h > 1)) return;
    const f = frentes[activo];
    const P = paleta(f);
    const anio = mAnio.valor;
    const fase = mFase.valor;
    const entrada = mEntrada.valor;
    const g = cv.ctx;

    g.clearRect(0, 0, w, h);
    const costa = dibujarCosta(g, w, h, fase, P);
    if (!reducido) dibujarOleaje(g, w, h, fase, t || 0, P);
    dibujarOrilla(g, costa.orilla, P);

    if (f.sinDato) {
      dibujarLosaSinDato(g, w, h, P);
    } else {
      // De lejos a cerca por X proyectada no basta: se ordena por profundidad
      // del centro del prisma, que es lo que decide quien tapa a quien.
      const orden = f.piezas
        .map((pz) => ({ pz: pz, z: proyectar({ x: pz.cx, y: 0, z: MUNDO.zHuella }, camara, w, h).z }))
        .sort((a, b) => b.z - a.z);
      const conNombre = w >= 520;
      for (const o of orden) dibujarHito(g, w, h, o.pz, anio, entrada, P, conNombre);
    }
  }

  /* -------------------------------------------------------------------------
     4.6 BUCLE
     ------------------------------------------------------------------------- */

  let pararRaf = null;
  let tPrev = 0;

  function paso(t, dt) {
    const ahora = Number.isFinite(t) ? t : 0;
    const delta = Number.isFinite(dt) ? dt : (tPrev ? ahora - tPrev : 16);
    tPrev = ahora;

    const quietoAntes = mAnio.enReposo && mFase.enReposo && mEntrada.enReposo;
    mAnio.paso(delta);
    mFase.paso(delta);
    mEntrada.paso(delta);
    refrescarAnio(mAnio.valor);

    if (!quietoAntes || !(mAnio.enReposo && mFase.enReposo && mEntrada.enReposo)) sucio = true;
    // El oleaje es movimiento continuo: mientras exista, hay que repintar.
    if (!reducido) sucio = true;
    if (sucio) { sucio = false; pintar(ahora); }
  }

  /* -------------------------------------------------------------------------
     4.7 INTERACCION
     ------------------------------------------------------------------------- */

  function elegirFrente(i, anunciar) {
    if (i === activo || i < 0 || i >= frentes.length) return;
    activo = i;
    pestanas.forEach((b, k) => {
      b.setAttribute('aria-selected', k === activo ? 'true' : 'false');
      b.tabIndex = k === activo ? 0 : -1;
    });
    const f = frentes[activo];
    if (reducido) { mFase.fijar(f.fase); mEntrada.fijar(1); }
    else { mFase.ir(f.fase); mEntrada.fijar(0); mEntrada.ir(1); }
    construirFicha();
    anioPintado = null;
    refrescarAnio(mAnio.valor);
    sucio = true;
    if (reducido) pintar(0);
    if (anunciar) anuncia(f.nombre + ' · ' + Math.round(mAnio.valor));
  }

  function alClicPestana(ev) {
    const i = pestanas.indexOf(ev.currentTarget);
    elegirFrente(i, true);
  }

  function alTeclaPestana(ev) {
    const i = pestanas.indexOf(ev.currentTarget);
    let d = 0;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') d = 1;
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') d = -1;
    else if (ev.key === 'Home') d = -i;
    else if (ev.key === 'End') d = pestanas.length - 1 - i;
    else return;
    ev.preventDefault();
    const j = (i + d + pestanas.length) % pestanas.length;
    elegirFrente(j, true);
    pestanas[j].focus();
  }

  for (const b of pestanas) {
    b.addEventListener('click', alClicPestana);
    b.addEventListener('keydown', alTeclaPestana);
  }

  function alMando() {
    mandoManual = true;
    const v = limitar(Number(mando.value), desde, hasta);
    anioObjetivo = v;
    if (reducido) { mAnio.fijar(v); refrescarAnio(v); pintar(0); }
    else { mAnio.ir(v); sucio = true; }
  }
  mando.addEventListener('input', alMando);

  let desobservarProgreso = null;
  if (hayProgreso) {
    const r = ctx.alProgreso((p) => {
      if (mandoManual) return;   // el mando manda en cuanto el lector lo toca
      const v = desde + limitar(p, 0, 1) * tramo;
      anioObjetivo = v;
      if (reducido) { mAnio.fijar(v); refrescarAnio(v); sucio = true; }
      else mAnio.ir(v);
    });
    if (typeof r === 'function') desobservarProgreso = r;
  }

  /* -------------------------------------------------------------------------
     4.8 ARRANQUE
     ------------------------------------------------------------------------- */

  construirFicha();
  refrescarAnio(mAnio.valor);

  if (reducido) {
    // Estado final, sin una sola animacion.
    mAnio.fijar(hasta);
    mFase.fijar(frentes[activo].fase);
    mEntrada.fijar(1);
    refrescarAnio(hasta);
    queueMicrotask(() => { if (cv.w > 1) pintar(0); });
  } else if (ctx && typeof ctx.raf === 'function') {
    const r = ctx.raf(paso);
    if (typeof r === 'function') pararRaf = r;
  } else {
    // Sin bucle disponible no se usa requestAnimationFrame a mano: se pinta el
    // estado final una vez, que es el camino degradado honesto.
    mAnio.fijar(anioObjetivo);
    refrescarAnio(anioObjetivo);
    queueMicrotask(() => { if (cv.w > 1) pintar(0); });
  }

  /* -------------------------------------------------------------------------
     4.9 DESTRUIR
     ------------------------------------------------------------------------- */

  return {
    destruir() {
      if (typeof pararRaf === 'function') pararRaf();
      if (typeof desobservarProgreso === 'function') desobservarProgreso();
      if (typeof desactivarOrbita === 'function') desactivarOrbita();
      mando.removeEventListener('input', alMando);
      for (const b of pestanas) {
        b.removeEventListener('click', alClicPestana);
        b.removeEventListener('keydown', alTeclaPestana);
      }
      cv.destruir();
      if (raiz.parentNode) raiz.parentNode.removeChild(raiz);
    },
  };
}
