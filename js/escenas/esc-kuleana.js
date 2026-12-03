// ===========================================================================
// js/escenas/esc-kuleana.js  ·  ESCENA 'kuleana'  ·  seccion 13 · EL CIERRE
// ---------------------------------------------------------------------------
// Es la unica seccion que escribimos nosotros, y por eso es la unica que se
// cierra. Diez bloques, en este orden:
//
//   1  las cuatro conclusiones firmadas
//   2  el mapa de vinculos entre las tres alternativas (solida = fechada,
//      punteada = nuestra comparacion). Aqui se cobran los 0,5 por ejemplo.
//   3  el hueco del video, con su encargo a la vista (fachada de clic: nada
//      de terceros se carga hasta que el lector lo pide)
//   4  las cinco reglas de metodo
//   5  lo que no pudimos confirmar, publicado como hueco
//   6  los entregables
//   7  bibliografia y sitografia, generadas desde contenido/fuentes.js
//   8  la postdata
//   9  EL CIERRE: el rail mauka-makai se completa de la cumbre al mar por
//      primera y unica vez en todo el visor, se encienden los doce nodos y
//      el hueco de la banda de kapa se rellena con los nombres del grupo.
//
// UNA SOLA ANIMACION LARGA, Y NO SE REPITE. Lo demas se mueve lo justo: la
// firma de cada conclusion al entrar en vista (una vez) y el trazado de las
// aristas del mapa (una vez, las fechadas antes que las nuestras, porque ese
// es el orden del argumento). Nada mas se mueve en esta seccion.
//
// POR QUE NO SE USA montarRail DE js/nucleo/rail.js: ese rail es
// `position: fixed` y vive en el margen de la pagina. Montarlo aqui dentro lo
// sacaria de `el`, y el contrato dice que una escena no toca nada fuera de su
// elemento. Asi que el cierre dibuja su PROPIO rail, con los mismos siete
// estratos importados de ESTRATOS para que el orden no se pueda desincronizar.
//
// TEXTO: ni una frase escrita aqui. Todo rotulo visible sale de
// datos.escenaDatos.rotulos (bloque 0 del modulo de contenido), de los propios
// datos, de contenido/fuentes.js o de contenido/glosario.js. Si falta una
// clave, la pieza NO se dibuja: misma regla que el objeto `textos` de
// js/nucleo/nube.js.
//
// COLOR: ni un hex. var(--x) en CSS, ctx.token('--x') en canvas, y los colores
// de isla por colorIsla() de js/lib/color.js, que tambien devuelve tokens.
//
// ORTOGRAFIA: ʻokina U+02BB, kahako ā ē ī ō ū. Archivo en UTF-8, escrito con
// la herramienta Write. No editar con PowerShell.
// ===========================================================================

import { prepararCanvas, flecha, brillo } from '../lib/dibujo.js';
import { interpolar, facil } from '../lib/animacion.js';
import { colorIsla, alfa, token as tokenGlobal } from '../lib/color.js';
import { ESTRATOS } from '../nucleo/rail.js';
import GLOSARIO from '../../contenido/glosario.js';
import FUENTES from '../../contenido/fuentes.js';

export const meta = { id: 'kuleana', necesita: ['canvas'] };


/* ===========================================================================
   EL CSS DE LA ESCENA
   ---------------------------------------------------------------------------
   Va en un <style> DENTRO de `el`, no en <head>: asi destruir() se lo lleva
   con el resto y la escena no toca el documento. Todo prefijado .kul-, y ni
   un valor de color literal.
   =========================================================================== */

const CSS = `
.kul { --kul-medida: 72ch; display: flex; flex-direction: column; gap: var(--e-8); }
.kul * { min-width: 0; }
.kul__bloque { max-width: var(--kul-medida); margin-inline: auto; width: 100%; }
.kul__bloque--ancho { max-width: 1120px; }

/* ---- rotulo de bloque: titulo y filete, como una revista ---------------- */
.kul-rot { display: flex; align-items: center; gap: var(--e-4); margin: 0 0 var(--e-5); }
.kul-rot__t { font-family: var(--fuente-titulo); font-size: var(--t-xl); font-weight: 400;
  line-height: 1.15; color: var(--tinta); margin: 0; }
.kul-rot__filete { flex: 1 1 auto; height: 1px; background: var(--borde); }
.kul-ayuda { max-width: 62ch; margin: calc(-1 * var(--e-3)) 0 var(--e-5);
  color: var(--tinta-tenue); font-size: var(--t-s); line-height: 1.55; }

/* ---- chips -------------------------------------------------------------- */
.kul-chips { display: flex; flex-wrap: wrap; gap: var(--e-2); align-items: center; }
.kul-chips__rot { color: var(--tinta-tenue); font-size: var(--t-xs);
  text-transform: uppercase; letter-spacing: 0.08em; }
.kul-chip { display: inline-block; padding: 2px var(--e-2); border: 1px solid var(--borde);
  border-radius: var(--r-s); font-size: var(--t-xs); line-height: 1.5;
  color: var(--tinta-tenue); background: var(--lava-1); text-decoration: none;
  max-width: 24ch; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.kul-chip--ir { color: var(--acento); border-color: var(--acento);
  background: none; max-width: none; }
.kul-chip--ir:hover { background: var(--lava-3); color: var(--espuma); }

/* ---- 1 · conclusiones --------------------------------------------------- */
.kul-conc { display: grid; gap: var(--e-8); }
.kul-conc__item { --kul-firma: 1; display: grid; grid-template-columns: 52px 1fr;
  gap: var(--e-5); align-items: start; }
.kul-conc__sello { width: 52px; height: 52px; color: var(--acento);
  opacity: var(--kul-firma); }
.kul-conc__sello svg { width: 100%; height: 100%; display: block; }
.kul-conc__sello text { font-family: var(--fuente-titulo); font-size: 15px;
  fill: currentColor; }
.kul-conc__cuerpo { display: grid; gap: var(--e-3); }
.kul-conc__titulo { margin: 0; font-family: var(--fuente-titulo); font-weight: 400;
  font-size: var(--t-m); line-height: 1.3; color: var(--tinta-suave);
  text-transform: none; letter-spacing: 0.01em; }
.kul-conc__tesis { margin: 0; font-family: var(--fuente-titulo); font-size: var(--t-l);
  line-height: 1.38; color: var(--tinta); text-wrap: pretty; }
.kul-conc__regla { height: 2px; background: var(--acento); border-radius: 2px;
  transform: scaleX(var(--kul-firma)); transform-origin: 0 50%; }
.kul-conc__p { margin: 0; color: var(--tinta-suave); font-size: var(--t-s);
  line-height: 1.68; text-wrap: pretty; }
.kul-conc__pies { display: grid; gap: var(--e-2); margin-top: var(--e-2); }

/* ---- 2 · el mapa de vinculos ------------------------------------------- */
.kul-red__lienzo { position: relative; height: clamp(440px, 56vw, 640px);
  border: 1px solid var(--borde); border-radius: var(--r-l);
  background: radial-gradient(circle at 50% 42%, var(--lava-2), var(--lava-0) 74%);
  box-shadow: var(--sombra-m); overflow: hidden; }
.kul-nodo { position: absolute; transform: translate(-50%, -50%);
  display: inline-flex; align-items: center; gap: var(--e-2);
  padding: var(--e-2) var(--e-3); border: 1px solid var(--borde);
  border-radius: 999px; background: var(--vidrio); color: var(--tinta-suave);
  font-family: var(--fuente-texto); font-size: var(--t-xs); line-height: 1.25;
  text-align: left; max-width: 170px; box-shadow: var(--sombra-s);
  backdrop-filter: blur(4px); cursor: pointer;
  transition: color var(--dur-rapida) var(--curva),
              border-color var(--dur-rapida) var(--curva),
              background-color var(--dur-rapida) var(--curva); }
.kul-nodo__punto { flex: 0 0 auto; width: 9px; height: 9px; border-radius: 50%;
  background: var(--kul-isla); box-shadow: 0 0 0 3px var(--lava-0); }
.kul-nodo__txt { display: grid; gap: 1px; }
.kul-nodo__sub { color: var(--tinta-tenue); font-size: var(--t-xs); }
.kul-nodo--alternativa { max-width: 196px; padding: var(--e-2) var(--e-4);
  border-color: var(--kul-isla); color: var(--tinta); background: var(--lava-2); }
.kul-nodo--alternativa .kul-nodo__nom { font-family: var(--fuente-titulo);
  font-size: var(--t-s); }
.kul-nodo--externo { border-style: dashed; color: var(--tinta-tenue);
  background: var(--lava-1); }
.kul-nodo:hover, .kul-nodo[data-activo="si"] { color: var(--tinta);
  border-color: var(--acento-calido); background: var(--lava-3); }
.kul-red__lectura { margin-top: var(--e-5); border-left: 2px solid var(--acento);
  padding: var(--e-1) 0 var(--e-1) var(--e-4); min-height: 5.2em;
  color: var(--tinta-suave); font-size: var(--t-s); line-height: 1.6; }
.kul-red__lectura[data-vacia="si"] { border-left-color: var(--borde);
  color: var(--tinta-tenue); }
.kul-red__fecha { display: block; margin-top: var(--e-2); color: var(--tinta-tenue);
  font-size: var(--t-xs); text-transform: uppercase; letter-spacing: 0.08em; }
.kul-red__grupos { display: grid; gap: var(--e-6); margin-top: var(--e-6); }
.kul-via__t { display: flex; align-items: center; gap: var(--e-3); margin: 0 0 var(--e-3);
  color: var(--tinta-tenue); font-size: var(--t-xs); font-weight: 400;
  text-transform: uppercase; letter-spacing: 0.1em; }
.kul-via__glifo { flex: 0 0 auto; width: 34px; height: 8px; }
.kul-via__lista { display: grid; gap: var(--e-2); margin: 0; padding: 0; list-style: none; }
.kul-arista { display: grid; grid-template-columns: 1fr auto; gap: var(--e-3);
  align-items: baseline; width: 100%; padding: var(--e-2) var(--e-3);
  border: 1px solid var(--borde); border-radius: var(--r-s);
  background: var(--lava-1); color: var(--tinta-suave); font-size: var(--t-xs);
  line-height: 1.4; text-align: left;
  transition: background-color var(--dur-rapida) var(--curva),
              border-color var(--dur-rapida) var(--curva); }
.kul-arista:hover { background: var(--lava-3); color: var(--tinta); }
.kul-arista[aria-pressed="true"] { background: var(--lava-3);
  border-color: var(--acento-calido); color: var(--tinta); }
.kul-arista__par { font-family: var(--fuente-titulo); font-size: var(--t-s); }
.kul-arista__sello { color: var(--tinta-tenue); white-space: nowrap; }

/* ---- 3 · el video ------------------------------------------------------- */
.kul-video { display: grid; gap: var(--e-5); align-items: start; }
.kul-video__marco { position: relative; aspect-ratio: 16 / 9; width: 100%;
  display: grid; place-items: center; gap: var(--e-2); padding: var(--e-5);
  text-align: center; border: 1px dashed var(--borde); border-radius: var(--r-m);
  background: repeating-linear-gradient(135deg,
    var(--lava-1) 0 11px, var(--lava-2) 11px 22px); }
.kul-video__marco--fachada { border-style: solid; background: var(--lava-1); padding: 0; }
.kul-video__poster { position: absolute; inset: 0; width: 100%; height: 100%;
  object-fit: cover; border-radius: var(--r-m); }
.kul-video__hueco { display: grid; gap: var(--e-2); }
.kul-video__estado { font-family: var(--fuente-titulo); font-size: var(--t-l);
  color: var(--isla-kahoolawe); }
.kul-video__dato { color: var(--tinta-tenue); font-size: var(--t-xs);
  text-transform: uppercase; letter-spacing: 0.08em; }
.kul-video__play { position: relative; z-index: 1; display: inline-flex;
  align-items: center; gap: var(--e-2); padding: var(--e-3) var(--e-5);
  border: 1px solid var(--acento); border-radius: 999px; background: var(--vidrio);
  color: var(--tinta); font-size: var(--t-s); backdrop-filter: blur(4px); }
.kul-video__play:hover { background: var(--lava-3); }
.kul-video__pie { margin: var(--e-3) 0 0; color: var(--tinta-tenue);
  font-size: var(--t-xs); line-height: 1.6; }
.kul-video__encargo { margin: 0; padding-left: var(--e-5); display: grid; gap: var(--e-3);
  color: var(--tinta-suave); font-size: var(--t-s); line-height: 1.6; }
.kul-video__encargo::marker { color: var(--tinta-tenue); }

/* ---- 4 · metodo --------------------------------------------------------- */
.kul-metodo { display: grid; gap: var(--e-6); margin: 0; padding: 0; }
.kul-metodo__item { display: grid; gap: var(--e-2); }
.kul-metodo__t { margin: 0; font-family: var(--fuente-titulo); font-weight: 400;
  font-size: var(--t-m); line-height: 1.3; color: var(--tinta); }
.kul-metodo__p { margin: 0; color: var(--tinta-suave); font-size: var(--t-s);
  line-height: 1.66; }

/* ---- 5 · lo que no sabemos --------------------------------------------- */
.kul-dudas { display: grid; gap: var(--e-5); margin: 0; padding: 0; list-style: none; }
.kul-duda { display: grid; grid-template-columns: 14px 1fr; gap: var(--e-4);
  align-items: start; }
.kul-duda__cuadro { width: 14px; height: 14px; margin-top: 0.34em; border-radius: 2px;
  background: var(--isla-kahoolawe); }
.kul-duda__txt { display: grid; gap: var(--e-2); color: var(--tinta-suave);
  font-size: var(--t-s); line-height: 1.66; }

/* ---- 6 · entregables ---------------------------------------------------- */
.kul-entregas { display: grid; gap: var(--e-4); margin: 0; padding: 0; list-style: none; }
.kul-entrega { display: grid; gap: var(--e-1); padding-bottom: var(--e-4);
  border-bottom: 1px solid var(--borde); }
.kul-entrega__fila { display: flex; flex-wrap: wrap; align-items: baseline;
  gap: var(--e-3); }
.kul-entrega__t { font-family: var(--fuente-titulo); font-size: var(--t-m);
  color: var(--tinta); }
.kul-entrega__estado { padding: 1px var(--e-2); border-radius: var(--r-s);
  font-size: var(--t-xs); text-transform: uppercase; letter-spacing: 0.08em;
  border: 1px solid var(--borde); color: var(--tinta-tenue); }
.kul-entrega__estado[data-listo="si"] { color: var(--acento);
  border-color: var(--acento); }
.kul-entrega__d { color: var(--tinta-suave); font-size: var(--t-s); line-height: 1.6; }

/* ---- 7 · fuentes -------------------------------------------------------- */
.kul-fuentes__grupo { margin-top: var(--e-6); }
.kul-fuentes__h { display: flex; align-items: baseline; gap: var(--e-3);
  margin: 0 0 var(--e-4); font-family: var(--fuente-titulo); font-weight: 400;
  font-size: var(--t-m); color: var(--tinta); }
.kul-fuentes__n { color: var(--tinta-tenue); font-size: var(--t-xs);
  font-family: var(--fuente-texto); text-transform: uppercase;
  letter-spacing: 0.08em; }
.kul-bib { display: grid; gap: var(--e-4); margin: 0; padding: 0; list-style: none; }
.kul-bib__item { padding-bottom: var(--e-4); border-bottom: 1px solid var(--borde);
  color: var(--tinta-tenue); font-size: var(--t-xs); line-height: 1.6;
  break-inside: avoid; }
.kul-bib__cab { color: var(--tinta-suave); }
.kul-bib__t { color: var(--tinta); font-family: var(--fuente-titulo);
  font-size: var(--t-s); }
.kul-bib__url { overflow-wrap: anywhere; }
.kul-sito { display: grid; gap: var(--e-2); margin: 0; padding: 0; list-style: none; }
.kul-sito__item { color: var(--tinta-tenue); font-size: var(--t-xs); line-height: 1.6;
  overflow-wrap: anywhere; }

/* ---- 8 · postdata ------------------------------------------------------- */
.kul-post { display: grid; gap: var(--e-3); padding: var(--e-5);
  border: 1px solid var(--borde); border-radius: var(--r-m); background: var(--lava-1); }
.kul-post__t { color: var(--tinta-tenue); font-size: var(--t-xs);
  text-transform: uppercase; letter-spacing: 0.1em; }
.kul-post__p { margin: 0; color: var(--tinta-suave); font-size: var(--t-s);
  line-height: 1.66; }

/* ---- 9 · el cierre ------------------------------------------------------ */
.kul-cierre { --kul-pos: 0; border-top: 1px solid var(--borde);
  padding-top: var(--e-6); }
.kul-cierre__extremo { color: var(--tinta-tenue); font-size: var(--t-xs);
  text-transform: lowercase; letter-spacing: 0.14em; }
.kul-rail { display: grid; grid-template-columns: 8px 24px minmax(0, 1fr);
  gap: var(--e-4); margin: var(--e-3) 0; align-items: stretch; }
.kul-rail__regla { position: relative; grid-column: 1; width: 8px;
  border-radius: 999px; overflow: hidden; box-shadow: var(--sombra-s); }
.kul-rail__rampa { position: absolute; inset: 0; background: linear-gradient(
    to bottom,
    var(--lava-5) 0%, var(--tinta-tenue) 6%, var(--verde-wao) 20%,
    var(--verde-wao) 44%, var(--tierra-roja) 60%, var(--espuma) 72%,
    var(--oceano) 82%, var(--oceano-profundo) 100%); }
.kul-rail__velo { position: absolute; left: 0; right: 0; bottom: 0;
  top: calc(var(--kul-pos) * 100%); background: var(--lava-0); opacity: 0.8; }
.kul-rail__kahawai { grid-column: 2; width: 24px; height: 100%; }
.kul-rail__kahawai path { fill: none; stroke: var(--oceano); stroke-width: 1.4;
  stroke-linecap: round; stroke-dasharray: 1000;
  stroke-dashoffset: calc(1000 - var(--kul-pos) * 1000); }
.kul-rail__bandas { grid-column: 3; display: grid; grid-template-rows: repeat(7, 1fr);
  margin: 0; padding: 0; list-style: none; }
.kul-rail__banda { display: grid; align-content: center; gap: 2px;
  padding: var(--e-2) 0; border-top: 1px solid var(--borde); opacity: 0.3;
  transition: opacity var(--dur-lenta) var(--curva); }
.kul-rail__banda:first-child { border-top: 0; }
.kul-rail__banda[data-llena="si"] { opacity: 1; }
.kul-rail__nom { color: var(--tinta); font-size: var(--t-s); }
.kul-rail__glosa { color: var(--tinta-tenue); font-size: var(--t-xs); line-height: 1.45; }
.kul-rail__corriente { margin: var(--e-2) 0 0; color: var(--oceano);
  font-size: var(--t-xs); line-height: 1.5; }

.kul-doce { display: flex; flex-wrap: wrap; gap: var(--e-2); margin-top: var(--e-6); }
.kul-doce__n { padding: 2px var(--e-2); border: 1px solid var(--borde);
  border-radius: var(--r-s); background: none; color: var(--tinta-tenue);
  font-size: var(--t-xs); text-decoration: none; opacity: 0.4;
  transition: opacity var(--dur-media) var(--curva),
              color var(--dur-media) var(--curva),
              border-color var(--dur-media) var(--curva); }
.kul-doce__n[data-encendido="si"] { opacity: 1; color: var(--acento);
  border-color: var(--acento); }

.kul-kapa { margin-top: var(--e-8); display: grid; gap: var(--e-5);
  justify-items: center; text-align: center; }
.kul-kapa__banda { display: flex; flex-wrap: wrap; justify-content: center;
  align-items: center; gap: var(--e-2); }
.kul-kapa__sello { flex: 0 0 auto; width: clamp(26px, 7vw, 40px);
  height: clamp(26px, 7vw, 40px); color: var(--tinta-suave);
  transition: color var(--dur-lenta) var(--curva); }
.kul-kapa__sello svg { width: 100%; height: 100%; display: block; }
.kul-kapa__sello--hueco { color: var(--isla-kahoolawe); }
.kul-kapa[data-lleno="si"] .kul-kapa__sello--hueco { color: var(--acento-calido); }
.kul-kapa__leyenda { max-width: 56ch; color: var(--tinta-tenue);
  font-size: var(--t-xs); line-height: 1.6; }
.kul-equipo { display: flex; flex-wrap: wrap; justify-content: center;
  gap: var(--e-2) var(--e-4); margin: 0; padding: 0; list-style: none; }
.kul-equipo__n { font-family: var(--fuente-titulo); font-size: var(--t-m);
  color: var(--tinta); }
.kul-equipo__n[data-pendiente="si"] { color: var(--isla-kahoolawe); }
.kul-posicion { display: grid; gap: var(--e-3); max-width: 64ch; margin: var(--e-5) 0 0;
  padding: 0; list-style: none; text-align: left; }
.kul-posicion__l { padding-left: var(--e-4); border-left: 1px solid var(--borde);
  color: var(--tinta-suave); font-size: var(--t-s); line-height: 1.66; }
.kul-posicion__l:first-child { border-left-color: var(--acento); color: var(--tinta);
  font-family: var(--fuente-titulo); font-size: var(--t-l); line-height: 1.4; }

/* ---- ensanches ---------------------------------------------------------- */
@media (min-width: 640px) {
  .kul-video { grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); }
  .kul-metodo__item { grid-template-columns: 15em minmax(0, 1fr); gap: var(--e-5); }
}
@media (min-width: 860px) {
  .kul-red__grupos { grid-template-columns: 1fr 1fr; gap: var(--e-6); }
}
@media (min-width: 900px) {
  .kul-bib { grid-template-columns: 1fr 1fr; column-gap: var(--e-6); }
}
/* Por debajo de 560px el grafo de doce nodos no es legible a ningun tamano de
   letra honesto, asi que se retira y la lista de relaciones -que lo dice todo
   en palabras- se queda como unica figura. No se encoge: se cambia de forma. */
@media (max-width: 480px) {
  .kul-arista { grid-template-columns: minmax(0, 1fr); gap: var(--e-1); }
  .kul-arista__sello { white-space: normal; }
}
@media (max-width: 559px) {
  .kul-red__lienzo { display: none; }
  .kul-conc__item { grid-template-columns: 1fr; gap: var(--e-3); }
  .kul-conc__sello { width: 42px; height: 42px; }
  .kul-rail { grid-template-columns: 6px 18px minmax(0, 1fr); gap: var(--e-3); }
  .kul-rail__kahawai { width: 18px; }
}
`;


/* ===========================================================================
   SELLOS DE KAPA
   ---------------------------------------------------------------------------
   Cinco motivos geometricos de tampon, en una reja de 24. Son decorativos y
   van con aria-hidden. Trazo en currentColor: el color lo decide el CSS, que
   es la regla del sistema.
   =========================================================================== */

const MOTIVOS = [
  '<path d="M3 18 L12 9 L21 18 M3 12 L12 3 L21 12"/>',
  '<path d="M3 20 L8 7 L13 20 M11 20 L16 7 L21 20"/>',
  '<path d="M3 3 L21 21 M21 3 L3 21 M12 2 L12 22 M2 12 L22 12"/>',
  '<path d="M3 3 H21 V21 H3 Z M7.5 7.5 H16.5 V16.5 H7.5 Z M11 11 H13 V13 H11 Z"/>',
  '<path d="M2 9 L7 14 L12 9 L17 14 L22 9 M2 15 L7 20 L12 15 L17 20 L22 15"/>'
];

function selloSvg(indice) {
  const d = MOTIVOS[((indice % MOTIVOS.length) + MOTIVOS.length) % MOTIVOS.length];
  return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
    + '<g fill="none" stroke="currentColor" stroke-width="1.5"'
    + ' stroke-linecap="round" stroke-linejoin="round">' + d + '</g></svg>';
}

/** El sello numerado de una conclusion: un rombo doble con la cifra dentro. */
function selloNumeroSvg(n) {
  return '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">'
    + '<g fill="none" stroke="currentColor" stroke-linejoin="round">'
    + '<path d="M24 2.5 L45.5 24 L24 45.5 L2.5 24 Z" stroke-width="1.3"/>'
    + '<path d="M24 10 L38 24 L24 38 L10 24 Z" stroke-width="0.9" opacity="0.45"/>'
    + '</g>'
    + '<text x="24" y="24" text-anchor="middle" dominant-baseline="central">'
    + String(n) + '</text></svg>';
}

/** Glifo de leyenda: una linea solida o punteada. */
function glifoViaSvg(punteada) {
  return '<svg viewBox="0 0 34 8" aria-hidden="true" focusable="false">'
    + '<line x1="1" y1="4" x2="33" y2="4" stroke="currentColor" stroke-width="1.6"'
    + ' stroke-linecap="round"' + (punteada ? ' stroke-dasharray="4 4"' : '')
    + '/></svg>';
}


/* ===========================================================================
   AYUDAS DE DOM
   =========================================================================== */

function nodo(tag, clase, texto) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto !== undefined && texto !== null && texto !== '') e.textContent = String(texto);
  return e;
}

function meter(padre) {
  for (let i = 1; i < arguments.length; i++) {
    const h = arguments[i];
    if (h) padre.appendChild(h);
  }
  return padre;
}

/** Cabecera de bloque: titulo mas filete. Si no hay rotulo, no hay cabecera. */
function cabecera(texto) {
  if (!texto) return null;
  const cab = nodo('div', 'kul-rot');
  meter(cab, nodo('h3', 'kul-rot__t', texto), nodo('span', 'kul-rot__filete'));
  return cab;
}

/** Enlace de vuelta a otro nodo del visor. El router escucha 'visor:ir'. */
function chipIr(id, etiqueta) {
  if (!id || !etiqueta) return null;
  const a = nodo('a', 'kul-chip kul-chip--ir', etiqueta);
  a.href = '#' + id;
  a.setAttribute('data-ir', id);
  return a;
}


/* ===========================================================================
   FUENTES
   ---------------------------------------------------------------------------
   Las tres agrupaciones que pide el encargo. Los siete valores de `bloque` de
   contenido/fuentes.js se reparten en tres columnas y nada se queda fuera.
   =========================================================================== */

const GRUPOS = ['teoria', 'hawaiian-studies', 'institucional'];

function grupoDeBloque(bloque) {
  if (bloque === 'teoria') return 'teoria';
  if (bloque === 'hawaiian-studies') return 'hawaiian-studies';
  return 'institucional';
}

/** Rotulo corto de una fuente, para un chip: primer apellido y anio. */
function chipFuente(clave) {
  const f = FUENTES[clave];
  if (!f) return null;
  let cabeza = '';
  if (f.autor) cabeza = String(f.autor).split(/[,;]/)[0].trim();
  if (!cabeza) cabeza = String(f.titulo || clave);
  const corto = f.anio ? cabeza + ', ' + f.anio : cabeza;
  const a = nodo('a', 'kul-chip kul-chip--fuente', corto);
  a.href = '#fuente-' + clave;
  a.title = [f.autor, f.titulo, f.anio, f.donde].filter(Boolean).join('. ');
  return a;
}

function filaChips(rotulo, hijos) {
  const vivos = hijos.filter(Boolean);
  if (!vivos.length) return null;
  const fila = nodo('div', 'kul-chips');
  if (rotulo) meter(fila, nodo('span', 'kul-chips__rot', rotulo));
  vivos.forEach((h) => fila.appendChild(h));
  return fila;
}


/* ===========================================================================
   montar(el, datos, ctx)
   =========================================================================== */

export function montar(el, datos, ctx) {
  const d = (datos && datos.escenaDatos) || {};
  const R = d.rotulos || {};
  const contexto = ctx || {};
  const reducido = !!contexto.reducido;
  const tk = (n) => (typeof contexto.token === 'function' ? contexto.token(n) : tokenGlobal(n));
  const anuncia = (t) => { if (t && typeof contexto.anuncia === 'function') contexto.anuncia(t); };
  const ms = (n) => (reducido ? 0 : n);

  // Todo lo que hay que soltar en destruir().
  const cancelables = [];
  const observadores = [];
  const limpiezas = [];

  const raiz = nodo('div', 'kul');
  const estilo = nodo('style');
  estilo.textContent = CSS;
  el.appendChild(estilo);
  el.appendChild(raiz);

  // Un solo listener delegado para todos los enlaces de vuelta a un nodo.
  function alClic(ev) {
    const t = ev.target && ev.target.closest ? ev.target.closest('[data-ir]') : null;
    if (!t) return;
    const id = t.getAttribute('data-ir');
    if (!id) return;
    ev.preventDefault();
    el.dispatchEvent(new CustomEvent('visor:ir', { bubbles: true, detail: { id: id } }));
  }
  raiz.addEventListener('click', alClic);
  limpiezas.push(() => raiz.removeEventListener('click', alClic));

  /** Observa un elemento y ejecuta fn UNA sola vez al entrar en vista. */
  function alEntrar(objetivo, umbral, fn) {
    if (reducido || typeof IntersectionObserver !== 'function') { fn(); return; }
    const obs = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) { obs.disconnect(); fn(); return; }
      }
    }, { threshold: umbral });
    obs.observe(objetivo);
    observadores.push(obs);
  }

  // =========================================================================
  // 1 · LAS CUATRO CONCLUSIONES
  // =========================================================================
  if (Array.isArray(d.conclusiones) && d.conclusiones.length) {
    const b = nodo('section', 'kul__bloque');
    meter(b, cabecera(R.conclusiones));
    const lista = nodo('div', 'kul-conc');

    d.conclusiones.forEach((c) => {
      const item = nodo('article', 'kul-conc__item');
      item.style.setProperty('--kul-firma', '0');

      const sello = nodo('div', 'kul-conc__sello');
      sello.setAttribute('aria-hidden', 'true');
      sello.innerHTML = selloNumeroSvg(c.n);

      const cuerpo = nodo('div', 'kul-conc__cuerpo');
      meter(cuerpo, nodo('h4', 'kul-conc__titulo', c.titulo));
      meter(cuerpo, nodo('p', 'kul-conc__tesis', c.tesis));
      const regla = nodo('div', 'kul-conc__regla');
      regla.setAttribute('aria-hidden', 'true');
      cuerpo.appendChild(regla);
      (c.cuerpo || []).forEach((p) => meter(cuerpo, nodo('p', 'kul-conc__p', p)));

      const pies = nodo('div', 'kul-conc__pies');
      meter(pies, filaChips(R.apoyo, (c.apoyo || []).map(
        (id) => chipIr(id, (R.nodos || {})[id])
      )));
      meter(pies, filaChips(R.fuentesDe, (c.fuentes || []).map(chipFuente)));
      if (pies.childNodes.length) cuerpo.appendChild(pies);

      meter(item, sello, cuerpo);
      lista.appendChild(item);

      // La firma: el sello aparece y la regla se traza de izquierda a derecha.
      // Una vez, al entrar en vista. Es una firma, no un efecto.
      alEntrar(item, 0.25, () => {
        const cancelar = interpolar(0, 1, ms(620), (v) => {
          item.style.setProperty('--kul-firma', String(v));
        }, { facil: facil.salida });
        cancelables.push(cancelar);
      });
    });

    b.appendChild(lista);
    raiz.appendChild(b);
  }

  // =========================================================================
  // 2 · EL MAPA DE VINCULOS
  // =========================================================================
  let pintarRed = null;
  if (d.red && Array.isArray(d.red.nodos) && Array.isArray(d.red.aristas)) {
    const red = d.red;
    const b = nodo('section', 'kul__bloque kul__bloque--ancho');
    meter(b, cabecera(R.red));
    if (R.redAyuda) meter(b, nodo('p', 'kul-ayuda', R.redAyuda));

    const porId = {};
    red.nodos.forEach((n) => { porId[n.id] = n; });

    // Solo las aristas cuyos dos extremos existen: una clave mal escrita no
    // debe dibujar una linea a ninguna parte.
    const aristas = red.aristas.filter((a) => porId[a.de] && porId[a.a]);
    const fechadas = aristas.filter((a) => a.tipo !== 'analogico');
    const nuestras = aristas.filter((a) => a.tipo === 'analogico');

    // ---- la figura -------------------------------------------------------
    // NO lleva role="img": dentro hay doce botones reales y un role de imagen
    // los convertiria en decoracion para un lector de pantalla. La figura se
    // describe con un parrafo oculto, y el canvas ya va con aria-hidden.
    const lienzo = nodo('figure', 'kul-red__lienzo');
    lienzo.style.margin = '0';
    b.appendChild(lienzo);
    if (R.redFigura) lienzo.appendChild(nodo('p', 'solo-lectores', R.redFigura));

    const pos = {};          // id -> { x, y } en pixeles CSS
    const pastillas = {};    // id -> boton
    let seleccion = null;    // id de arista seleccionada ('de>a') o nodo
    let progFechadas = 1;
    let progNuestras = 1;

    function calcularPos(w, h) {
      const padX = Math.max(78, Math.min(136, w * 0.15));
      const padY = Math.max(46, Math.min(84, h * 0.12));
      const ix = padX, iy = padY;
      const iw = Math.max(1, w - padX * 2), ih = Math.max(1, h - padY * 2);
      const cx = ix + iw / 2, cy = iy + ih / 2;
      const rx = iw / 2 + padX * 0.58, ry = ih / 2 + padY * 0.5;
      red.nodos.forEach((n) => {
        let x, y;
        if (n.externo && typeof n.anillo === 'number') {
          // Angulo de pantalla: 0 grados al este, positivo en el sentido de
          // las agujas del reloj (la y crece hacia abajo).
          const a = (n.anillo * Math.PI) / 180;
          x = cx + rx * Math.cos(a);
          y = cy + ry * Math.sin(a);
        } else {
          x = ix + (typeof n.x === 'number' ? n.x : 0.5) * iw;
          y = iy + (typeof n.y === 'number' ? n.y : 0.5) * ih;
        }
        pos[n.id] = {
          x: Math.max(16, Math.min(w - 16, x)),
          y: Math.max(16, Math.min(h - 16, y))
        };
      });
    }

    const cv = prepararCanvas(lienzo, {
      decorativo: true,
      alRedimensionar: (w, h) => { calcularPos(w, h); colocar(); dibujar(); }
    });
    limpiezas.push(() => cv.destruir());

    function colocar() {
      red.nodos.forEach((n) => {
        const p = pos[n.id];
        const b2 = pastillas[n.id];
        if (!p || !b2) return;
        b2.style.left = p.x + 'px';
        b2.style.top = p.y + 'px';
      });
    }

    function claveArista(a) { return a.de + '>' + a.a; }

    function dibujar() {
      const w = cv.w, h = cv.h;
      if (!w || !h) return;
      cv.limpiar();
      const c = cv.ctx;

      const colFecha = tk('--tinta-suave');
      const colNuestra = tk('--acento');
      const colViva = tk('--acento-calido');

      // Primero las fechadas, rectas; despues las nuestras, curvas y
      // punteadas. El orden de dibujo es el orden del argumento.
      const pintarGrupo = (lista, prog, color, punteada, curva) => {
        lista.forEach((a) => {
          const p0 = pos[a.de], p1 = pos[a.a];
          if (!p0 || !p1) return;
          const viva = seleccion === claveArista(a)
            || seleccion === a.de || seleccion === a.a;
          const t = Math.max(0, Math.min(1, prog));
          if (t <= 0) return;
          const fin = { x: p0.x + (p1.x - p0.x) * t, y: p0.y + (p1.y - p0.y) * t };
          flecha(c, p0, fin, {
            grosor: viva ? 2.2 : 1.2,
            color: viva ? colViva : alfa(color, 0.52),
            curva: curva,
            cabeza: 0,
            recorte: 20,
            discontinua: punteada ? [4, 5] : null
          });
        });
      };
      pintarGrupo(fechadas, progFechadas, colFecha, false, 0);
      pintarGrupo(nuestras, progNuestras, colNuestra, true, 0.13);

      // El halo de cada nodo, por debajo de su pastilla.
      red.nodos.forEach((n) => {
        const p = pos[n.id];
        if (!p) return;
        const col = colorIsla(n.isla);
        const r = n.tipo === 'alternativa' ? 34 : (n.externo ? 16 : 22);
        const viva = seleccion === n.id;
        brillo(c, p.x, p.y, r, col, { intensidad: viva ? 0.6 : 0.3 });
      });
    }
    pintarRed = dibujar;

    // ---- las pastillas de nodo ------------------------------------------
    red.nodos.forEach((n) => {
      const bt = nodo('button', 'kul-nodo kul-nodo--' + (n.tipo || 'red'));
      bt.type = 'button';
      if (n.externo) bt.classList.add('kul-nodo--externo');
      bt.style.setProperty('--kul-isla', colorIsla(n.isla, { tenue: !!n.externo }));
      const punto = nodo('span', 'kul-nodo__punto');
      punto.setAttribute('aria-hidden', 'true');
      const txt = nodo('span', 'kul-nodo__txt');
      meter(txt, nodo('span', 'kul-nodo__nom', n.etiqueta));
      // El `sub` solo se imprime en las tres alternativas: con doce
      // subtitulos a la vez el mapa deja de leerse. En los demas va al
      // texto accesible y a la tira de lectura.
      if (n.sub && n.tipo === 'alternativa') {
        meter(txt, nodo('span', 'kul-nodo__sub', n.sub));
      } else if (n.sub) {
        const oculto = nodo('span', 'solo-lectores', n.sub);
        txt.appendChild(oculto);
      }
      meter(bt, punto, txt);
      bt.addEventListener('click', () => {
        if (n.seccion) {
          el.dispatchEvent(new CustomEvent('visor:ir', {
            bubbles: true, detail: { id: n.seccion }
          }));
          return;
        }
        elegir(n.id, [n.etiqueta, n.sub].filter(Boolean).join(', '), null);
      });
      bt.addEventListener('pointerenter', () => {
        seleccion = n.id; marcar(); dibujar();
        leer([n.etiqueta, n.sub].filter(Boolean).join(', '), null);
      });
      pastillas[n.id] = bt;
      lienzo.appendChild(bt);
    });

    // ---- la tira de lectura ---------------------------------------------
    const lectura = nodo('div', 'kul-red__lectura');
    lectura.setAttribute('role', 'status');
    lectura.setAttribute('aria-live', 'polite');
    const lecturaP = nodo('p', null, R.redSinSeleccion || '');
    lecturaP.style.margin = '0';
    const lecturaFecha = nodo('span', 'kul-red__fecha');
    meter(lectura, lecturaP, lecturaFecha);
    lectura.setAttribute('data-vacia', 'si');
    b.appendChild(lectura);

    function leer(texto, pie) {
      lecturaP.textContent = texto || R.redSinSeleccion || '';
      lecturaFecha.textContent = pie || '';
      lectura.setAttribute('data-vacia', texto ? 'no' : 'si');
    }

    function marcar() {
      Object.keys(pastillas).forEach((id) => {
        pastillas[id].setAttribute('data-activo', seleccion === id ? 'si' : 'no');
      });
      botonesArista.forEach((par) => {
        par.boton.setAttribute('aria-pressed', seleccion === par.clave ? 'true' : 'false');
      });
    }

    function elegir(clave, texto, pie) {
      seleccion = clave;
      marcar();
      dibujar();
      leer(texto, pie);
    }

    // ---- las relaciones, escritas ---------------------------------------
    const botonesArista = [];
    const grupos = nodo('div', 'kul-red__grupos');

    function via(rotulo, lista, punteada) {
      if (!lista.length) return null;
      const caja = nodo('div', 'kul-via');
      if (rotulo) {
        const h = nodo('h4', 'kul-via__t');
        const g = nodo('span', 'kul-via__glifo');
        g.setAttribute('aria-hidden', 'true');
        g.innerHTML = glifoViaSvg(punteada);
        meter(h, g, nodo('span', null, rotulo));
        caja.appendChild(h);
      }
      const ul = nodo('ul', 'kul-via__lista');
      lista.forEach((a) => {
        const n0 = porId[a.de], n1 = porId[a.a];
        const li = nodo('li');
        const bt = nodo('button', 'kul-arista');
        bt.type = 'button';
        bt.setAttribute('aria-pressed', 'false');
        const par = nodo('span', 'kul-arista__par',
          n0.etiqueta + ' · ' + n1.etiqueta);
        const pie = a.fecha
          ? ((R.redFecha ? R.redFecha + ' ' : '') + a.fecha)
          : (a.sinFecha && R.redSinFecha ? R.redSinFecha : '');
        const sello = nodo('span', 'kul-arista__sello', pie);
        meter(bt, par, sello);
        const clave = claveArista(a);
        const texto = a.etiqueta || '';
        // Solo clic y raton. A proposito NO se engancha 'focus': la tira de
        // lectura es una region aria-live, y actualizarla al tabular haria
        // que el lector de pantalla leyera dos veces cada boton.
        bt.addEventListener('click', () => elegir(clave, texto, pie));
        bt.addEventListener('pointerenter', () => { elegir(clave, texto, pie); });
        botonesArista.push({ clave: clave, boton: bt });
        // La fuente de la arista, como chip, bajo el boton.
        const chip = a.fuente ? filaChips(null, [chipFuente(a.fuente)]) : null;
        meter(li, bt, chip);
        ul.appendChild(li);
      });
      caja.appendChild(ul);
      return caja;
    }

    meter(grupos, via(R.redDocumentadas, fechadas, false));
    meter(grupos, via(R.redAnalogicas, nuestras, true));
    b.appendChild(grupos);

    // La leyenda del propio contenido, en palabras.
    if (red.leyenda) {
      const ley = nodo('div', 'kul-chips');
      ley.style.marginTop = 'var(--e-5)';
      ley.style.flexDirection = 'column';
      ley.style.alignItems = 'flex-start';
      if (red.leyenda.documentado) {
        meter(ley, nodo('p', 'kul-ayuda', red.leyenda.documentado));
      }
      if (red.leyenda.analogico) {
        meter(ley, nodo('p', 'kul-ayuda', red.leyenda.analogico));
      }
      ley.querySelectorAll('.kul-ayuda').forEach((p) => { p.style.margin = '0'; });
      b.appendChild(ley);
    }

    raiz.appendChild(b);
    marcar();

    // Trazado unico: primero las fechadas, despues las nuestras. Dice algo
    // -lo documentado va antes de lo interpretado- y no vuelve a ocurrir.
    progFechadas = 0; progNuestras = 0;
    alEntrar(lienzo, 0.2, () => {
      cancelables.push(interpolar(0, 1, ms(900), (v) => {
        progFechadas = v; dibujar();
      }, {
        facil: facil.salida,
        alFinal: () => {
          cancelables.push(interpolar(0, 1, ms(760), (v) => {
            progNuestras = v; dibujar();
          }, { facil: facil.salida }));
        }
      }));
    });
  }

  // =========================================================================
  // 3 · EL VIDEO  ·  fachada de clic: nada de terceros se carga al entrar
  // =========================================================================
  if (d.video) {
    const v = d.video;
    const b = nodo('section', 'kul__bloque');
    meter(b, cabecera(v.titulo));

    const caja = nodo('div', 'kul-video');
    const izq = nodo('div');

    const pendiente = v.estado !== 'local';
    const marco = nodo('div', 'kul-video__marco' + (pendiente ? '' : ' kul-video__marco--fachada'));

    if (pendiente) {
      const hueco = nodo('div', 'kul-video__hueco');
      meter(hueco, nodo('span', 'kul-video__estado', R.videoEstado));
      if (v.duracionObjetivo && R.videoDuracion) {
        meter(hueco, nodo('span', 'kul-video__dato',
          R.videoDuracion + ' · ' + v.duracionObjetivo));
      }
      marco.appendChild(hueco);
    } else {
      if (v.poster) {
        const img = nodo('img', 'kul-video__poster');
        img.src = v.poster;
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        marco.appendChild(img);
      }
      const play = nodo('button', 'kul-video__play', R.videoReproducir || v.titulo);
      play.type = 'button';
      play.addEventListener('click', () => {
        const pl = document.createElement('video');
        pl.className = 'kul-video__poster';
        pl.controls = true;
        pl.muted = true;
        pl.preload = 'metadata';
        pl.playsInline = true;
        if (v.poster) pl.poster = v.poster;
        pl.src = v.src;
        if (v.subtitulos) {
          const tr = document.createElement('track');
          tr.kind = 'captions';
          tr.src = v.subtitulos;
          tr.default = true;
          pl.appendChild(tr);
        }
        marco.textContent = '';
        marco.appendChild(pl);
        pl.focus();
      });
      marco.appendChild(play);
    }
    izq.appendChild(marco);
    if (v.pie) meter(izq, nodo('p', 'kul-video__pie', v.pie));
    if (v.respaldo) {
      const r = nodo('p', 'kul-video__pie',
        (R.videoRespaldo ? R.videoRespaldo + ': ' : '') + v.respaldo);
      izq.appendChild(r);
    }

    const der = nodo('div');
    if (Array.isArray(v.encargo) && v.encargo.length) {
      meter(der, cabecera(R.videoEncargo));
      const ol = nodo('ol', 'kul-video__encargo');
      v.encargo.forEach((t) => meter(ol, nodo('li', null, t)));
      der.appendChild(ol);
    }

    meter(caja, izq, der);
    b.appendChild(caja);
    raiz.appendChild(b);
  }

  // =========================================================================
  // 4 · LAS CINCO REGLAS DE METODO
  // =========================================================================
  if (Array.isArray(d.metodo) && d.metodo.length) {
    const b = nodo('section', 'kul__bloque');
    meter(b, cabecera(R.metodo));
    const lista = nodo('div', 'kul-metodo');
    d.metodo.forEach((m) => {
      const item = nodo('div', 'kul-metodo__item');
      meter(item, nodo('h4', 'kul-metodo__t', m.titulo));
      const col = nodo('div');
      meter(col, nodo('p', 'kul-metodo__p', m.texto));
      meter(col, filaChips(null, [chipFuente(m.fuente)]));
      item.appendChild(col);
      lista.appendChild(item);
    });
    b.appendChild(lista);
    raiz.appendChild(b);
  }

  // =========================================================================
  // 5 · LO QUE NO SABEMOS  ·  el cuadro gris es la regla del sistema a la vista
  // =========================================================================
  if (Array.isArray(d.incertidumbres) && d.incertidumbres.length) {
    const b = nodo('section', 'kul__bloque');
    meter(b, cabecera(R.incertidumbres));
    const ul = nodo('ul', 'kul-dudas');
    d.incertidumbres.forEach((u) => {
      const li = nodo('li', 'kul-duda');
      const cuadro = nodo('span', 'kul-duda__cuadro');
      cuadro.setAttribute('aria-hidden', 'true');
      const txt = nodo('div', 'kul-duda__txt');
      meter(txt, nodo('p', null, u.texto));
      meter(txt, filaChips(null, [chipFuente(u.fuente)]));
      txt.querySelectorAll('p').forEach((p) => { p.style.margin = '0'; });
      meter(li, cuadro, txt);
      ul.appendChild(li);
    });
    b.appendChild(ul);
    raiz.appendChild(b);
  }

  // =========================================================================
  // 6 · ENTREGABLES
  // =========================================================================
  if (Array.isArray(d.entregables) && d.entregables.length) {
    const b = nodo('section', 'kul__bloque');
    meter(b, cabecera(R.entregables));
    const ul = nodo('ul', 'kul-entregas');
    d.entregables.forEach((e) => {
      const li = nodo('li', 'kul-entrega');
      const fila = nodo('div', 'kul-entrega__fila');
      const listo = e.estado === 'listo';
      // Solo se enlaza lo que existe. Un entregable pendiente no lleva enlace:
      // un enlace muerto es peor que un hueco declarado.
      if (listo && e.archivo) {
        const a = nodo('a', 'kul-entrega__t', e.etiqueta);
        a.href = e.archivo;
        fila.appendChild(a);
      } else {
        meter(fila, nodo('span', 'kul-entrega__t', e.etiqueta));
      }
      const est = nodo('span', 'kul-entrega__estado',
        listo ? R.estadoListo : R.estadoPendiente);
      est.setAttribute('data-listo', listo ? 'si' : 'no');
      if (est.textContent) fila.appendChild(est);
      meter(li, fila, nodo('p', 'kul-entrega__d', e.descripcion));
      li.querySelectorAll('p').forEach((p) => { p.style.margin = '0'; });
      ul.appendChild(li);
    });
    b.appendChild(ul);
    raiz.appendChild(b);
  }

  // =========================================================================
  // 7 · BIBLIOGRAFIA Y SITOGRAFIA  ·  generadas desde contenido/fuentes.js
  // =========================================================================
  {
    const claves = Object.keys(FUENTES);
    if (claves.length) {
      const b = nodo('section', 'kul__bloque');
      b.id = 'fuentes';
      meter(b, cabecera(R.fuentes));

      const porGrupo = { teoria: [], 'hawaiian-studies': [], institucional: [] };
      claves.forEach((k) => {
        const f = FUENTES[k];
        if (!f) return;
        porGrupo[grupoDeBloque(f.bloque)].push(k);
      });

      if (R.bibliografia) {
        const h = nodo('h4', 'kul-fuentes__h');
        meter(h, nodo('span', null, R.bibliografia));
        if (R.entradas) {
          meter(h, nodo('span', 'kul-fuentes__n', claves.length + ' ' + R.entradas));
        }
        b.appendChild(h);
      }

      GRUPOS.forEach((g) => {
        const lista = porGrupo[g];
        if (!lista.length) return;
        const caja = nodo('div', 'kul-fuentes__grupo');
        const rot = (R.bloques || {})[g];
        if (rot) {
          const h = nodo('h5', 'kul-fuentes__h');
          meter(h, nodo('span', null, rot));
          if (R.entradas) {
            meter(h, nodo('span', 'kul-fuentes__n', lista.length + ' ' + R.entradas));
          }
          caja.appendChild(h);
        }
        const ul = nodo('ul', 'kul-bib');
        lista.forEach((k) => {
          const f = FUENTES[k];
          const li = nodo('li', 'kul-bib__item');
          li.id = 'fuente-' + k;
          const cab = [f.autor, f.anio ? '(' + f.anio + ')' : null]
            .filter(Boolean).join(' ');
          if (cab) meter(li, nodo('span', 'kul-bib__cab', cab + '. '));
          meter(li, nodo('span', 'kul-bib__t', f.titulo));
          if (f.donde) meter(li, nodo('span', null, '. ' + f.donde));
          meter(li, nodo('span', null, '.'));
          if (f.url) {
            const a = nodo('a', 'kul-bib__url', f.url);
            a.href = f.url;
            a.rel = 'noreferrer noopener';
            a.target = '_blank';
            meter(li, nodo('br'), a);
          } else if (R.sinEnlace) {
            meter(li, nodo('br'), nodo('span', null, R.sinEnlace));
          }
          if (f.consultado && R.consultado) {
            meter(li, nodo('span', null, ' · ' + R.consultado + ' ' + f.consultado));
          }
          ul.appendChild(li);
        });
        caja.appendChild(ul);
        b.appendChild(caja);
      });

      // Sitografia: solo las fichas con enlace estable comprobado.
      const conUrl = claves.filter((k) => FUENTES[k] && FUENTES[k].url);
      if (conUrl.length && R.sitografia) {
        const caja = nodo('div', 'kul-fuentes__grupo');
        const h = nodo('h4', 'kul-fuentes__h');
        meter(h, nodo('span', null, R.sitografia));
        if (R.entradas) {
          meter(h, nodo('span', 'kul-fuentes__n', conUrl.length + ' ' + R.entradas));
        }
        caja.appendChild(h);
        const ul = nodo('ul', 'kul-sito');
        conUrl
          .slice()
          .sort((a, b2) => FUENTES[a].url.localeCompare(FUENTES[b2].url))
          .forEach((k) => {
            const f = FUENTES[k];
            const li = nodo('li', 'kul-sito__item');
            const a = nodo('a', null, f.url);
            a.href = f.url;
            a.rel = 'noreferrer noopener';
            a.target = '_blank';
            meter(li, nodo('span', 'kul-bib__cab', f.titulo + ', '), a);
            ul.appendChild(li);
          });
        caja.appendChild(ul);
        b.appendChild(caja);
      }

      raiz.appendChild(b);
    }
  }

  // =========================================================================
  // 8 · POSTDATA
  // =========================================================================
  if (d.postdata && d.postdata.texto) {
    const b = nodo('section', 'kul__bloque');
    const caja = nodo('div', 'kul-post');
    if (R.postdata) meter(caja, nodo('span', 'kul-post__t', R.postdata));
    meter(caja, nodo('p', 'kul-post__p', d.postdata.texto));
    meter(caja, filaChips(null, [chipFuente(d.postdata.fuente)]));
    b.appendChild(caja);
    raiz.appendChild(b);
  }

  // =========================================================================
  // 9 · EL CIERRE
  //     El rail mauka-makai se completa de la cumbre al mar, se encienden los
  //     doce nodos y el hueco de la banda de kapa se rellena. Una vez.
  // =========================================================================
  const cierre = d.cierre || {};
  let lanzarCierre = () => {};
  {
    const b = nodo('section', 'kul__bloque kul-cierre');
    meter(b, cabecera(R.cierre));
    if (R.cierreAyuda) meter(b, nodo('p', 'kul-ayuda', R.cierreAyuda));

    if (R.mauka) meter(b, nodo('div', 'kul-cierre__extremo', R.mauka));

    const rail = nodo('div', 'kul-rail');
    const regla = nodo('div', 'kul-rail__regla');
    regla.setAttribute('aria-hidden', 'true');
    meter(regla, nodo('div', 'kul-rail__rampa'), nodo('div', 'kul-rail__velo'));

    // El kahawai: lo unico que atraviesa los siete estratos. Se traza con el
    // mismo valor que destapa la regla, asi que llega al mar con ella.
    const arroyo = nodo('div', 'kul-rail__kahawai');
    arroyo.setAttribute('aria-hidden', 'true');
    arroyo.innerHTML = '<svg viewBox="0 0 24 700" preserveAspectRatio="none"'
      + ' width="100%" height="100%" focusable="false">'
      + '<path pathLength="1000" d="M12 0 C18 60 6 120 12 180'
      + ' C18 240 6 300 12 360 C18 420 6 480 12 540 C17 600 8 650 12 700"/>'
      + '</svg>';

    const bandas = nodo('ol', 'kul-rail__bandas');
    const bandaEls = [];
    ESTRATOS.forEach((clave) => {
      const li = nodo('li', 'kul-rail__banda');
      li.setAttribute('data-llena', 'no');
      meter(li, nodo('span', 'kul-rail__nom', clave));
      const g = GLOSARIO[clave];
      if (g && g.glosa) meter(li, nodo('span', 'kul-rail__glosa', g.glosa));
      bandas.appendChild(li);
      bandaEls.push(li);
    });

    meter(rail, regla, arroyo, bandas);
    b.appendChild(rail);
    if (R.makai) meter(b, nodo('div', 'kul-cierre__extremo', R.makai));

    // El kahawai, dicho en palabras: el dato tambien existe en texto.
    if (R.kahawai && GLOSARIO[R.kahawai] && GLOSARIO[R.kahawai].glosa) {
      meter(b, nodo('p', 'kul-rail__corriente',
        R.kahawai + ', ' + GLOSARIO[R.kahawai].glosa));
    }

    // ---- los doce nodos --------------------------------------------------
    const doceEls = [];
    if (Array.isArray(cierre.nodosQueEnciende) && cierre.nodosQueEnciende.length) {
      if (R.doce) {
        const h = nodo('p', 'kul-ayuda', R.doce);
        h.style.margin = 'var(--e-6) 0 0';
        b.appendChild(h);
      }
      const fila = nodo('nav', 'kul-doce');
      if (R.doce) fila.setAttribute('aria-label', R.doce);
      cierre.nodosQueEnciende.forEach((id) => {
        const et = (R.nodos || {})[id];
        if (!et) return;
        const a = nodo('a', 'kul-doce__n', et);
        a.href = '#' + id;
        a.setAttribute('data-ir', id);
        a.setAttribute('data-encendido', 'no');
        fila.appendChild(a);
        doceEls.push(a);
      });
      b.appendChild(fila);
    }

    // ---- el hueco del kapa ----------------------------------------------
    const h = d.hueco || {};
    const kapa = nodo('div', 'kul-kapa');
    kapa.setAttribute('data-lleno', 'no');
    const banda = nodo('div', 'kul-kapa__banda');
    banda.setAttribute('aria-hidden', 'true');
    const HUECO = 4;      // el sello que falta, a la izquierda del centro
    const TOTAL = 9;
    for (let i = 0; i < TOTAL; i++) {
      const s = nodo('span', 'kul-kapa__sello' + (i === HUECO ? ' kul-kapa__sello--hueco' : ''));
      s.innerHTML = selloSvg(i === HUECO ? 3 : i);
      banda.appendChild(s);
    }
    kapa.appendChild(banda);

    if (Array.isArray(h.equipo) && h.equipo.length) {
      const ul = nodo('ul', 'kul-equipo');
      if (R.firma) ul.setAttribute('aria-label', R.firma);
      h.equipo.forEach((p) => {
        const li = nodo('li', 'kul-equipo__n', p.nombre);
        li.setAttribute('data-pendiente', p.pendiente ? 'si' : 'no');
        ul.appendChild(li);
      });
      kapa.appendChild(ul);
    }

    // ---- la nota de posicionamiento, cuatro lineas ----------------------
    // Las cuatro salen de datos: el hueco, la tesis de la conclusion 4 -que es
    // la del punto de vista- y la firma del curso. Ni una la escribe la escena.
    const cuarta = (d.conclusiones || []).find((c) => c.clave === 'posicion');
    const lineas = [
      cuarta ? cuarta.tesis : null,
      h.leyenda || null,
      h.pie || null,
      [h.curso, h.entrega && R.entrega ? R.entrega + ' ' + h.entrega : null]
        .filter(Boolean).join(' · ') || null
    ].filter(Boolean);
    if (lineas.length) {
      const ul = nodo('ul', 'kul-posicion');
      lineas.forEach((t) => meter(ul, nodo('li', 'kul-posicion__l', t)));
      kapa.appendChild(ul);
    }
    b.appendChild(kapa);
    raiz.appendChild(b);

    // ---- LA ANIMACION UNICA ---------------------------------------------
    let cerrado = false;
    lanzarCierre = function () {
      if (cerrado) return;
      cerrado = true;

      const fijarPos = (v) => {
        b.style.setProperty('--kul-pos', String(v));
        // Una banda se enciende cuando el velo pasa de su mitad.
        for (let i = 0; i < bandaEls.length; i++) {
          const mitad = (i + 0.5) / bandaEls.length;
          bandaEls[i].setAttribute('data-llena', v >= mitad ? 'si' : 'no');
        }
      };

      const pasoDoce = () => {
        cancelables.push(interpolar(0, doceEls.length, ms(760), (v) => {
          for (let i = 0; i < doceEls.length; i++) {
            doceEls[i].setAttribute('data-encendido', i < v ? 'si' : 'no');
          }
        }, {
          facil: facil.salida,
          alFinal: () => {
            kapa.setAttribute('data-lleno', 'si');
            anuncia(cierre.anuncio);
          }
        }));
      };

      if (cierre.completarRail === false) { pasoDoce(); return; }
      cancelables.push(interpolar(0, 1, ms(2200), fijarPos,
        { facil: facil.suave, alFinal: pasoDoce }));
    };

    alEntrar(b, 0.3, lanzarCierre);
  }

  // =========================================================================
  // PROGRESO DE SCROLL
  //   No mueve nada por si mismo: es la red de seguridad del cierre. Si el
  //   lector llega al final de la seccion y el IntersectionObserver no se ha
  //   disparado (pestana en segundo plano, navegador sin soporte), el cierre
  //   se lanza igual. Una sola vez, porque lanzarCierre se autobloquea.
  // =========================================================================
  if (typeof contexto.alProgreso === 'function') {
    const quitar = contexto.alProgreso((p) => {
      if (p >= 0.9) lanzarCierre();
    });
    if (typeof quitar === 'function') limpiezas.push(quitar);
  }

  // Si el navegador cambia de tema o alguien reescribe los tokens, el canvas
  // tiene que repintarse: los colores de las aristas se leyeron una vez.
  function alCambiarTokens() { if (pintarRed) pintarRed(); }
  window.addEventListener('visor:tokens', alCambiarTokens);
  limpiezas.push(() => window.removeEventListener('visor:tokens', alCambiarTokens));

  return {
    destruir() {
      cancelables.forEach((c) => { try { c(); } catch (e) { /* ya cancelado */ } });
      cancelables.length = 0;
      observadores.forEach((o) => o.disconnect());
      observadores.length = 0;
      limpiezas.forEach((f) => { try { f(); } catch (e) { /* idem */ } });
      limpiezas.length = 0;
      pintarRed = null;
      el.textContent = '';
    }
  };
}
