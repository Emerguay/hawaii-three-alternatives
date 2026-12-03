// =============================================================================
// contenido/manifiesto.js
// -----------------------------------------------------------------------------
// EL ORDEN DEL RELATO. Es el unico archivo que todo el equipo necesita tocar,
// asi que lo edita SOLO el integrador: dos personas cambiandolo a la vez es un
// conflicto de git seguro, y un conflicto mal resuelto aqui no rompe una
// seccion, deja el visor entero en blanco.
//
// Anadir una seccion = crear su modulo en secciones/ + anadir una linea aqui.
// Cambiar el orden = mover una linea.
// Corregir una cifra = editar su modulo. Aqui no se toca nada.
//
// VERSION "ALTERNATIVAS" (dic-2026): la historia de Hawaii pasa a ser el
// CONTEXTO (nueve capitulos, 01-09, dos diapositivas verticales cada uno) y lo
// principal son las tres alternativas de contenido/alternativas.js, que viven
// en su propia pagina (#/alt/<id>). Los modulos 10-haena, 11-kahoolawe,
// 12-molokai y 13-kuleana NO se borran: solo salen del relato. Volver a
// meterlos = anadir su import y su linea en SECCIONES.
// =============================================================================

import kai from './secciones/01-kai.js';
import lahui from './secciones/02-lahui.js';
import makaainana from './secciones/03-makaainana.js';
import mahele from './secciones/04-mahele.js';
import waoKanaka from './secciones/05-wao-kanaka.js';
import konohiki from './secciones/06-konohiki.js';
import kahakai from './secciones/07-kahakai.js';
import wai from './secciones/08-wai.js';
import waoAkua from './secciones/09-wao-akua.js';
import { ALTERNATIVAS } from './alternativas.js';

/** Los nueve capitulos de contexto, en el orden en que se numeran. */
export const SECCIONES = [
  kai, lahui, makaainana,
  mahele, waoKanaka, konohiki,
  kahakai, wai, waoAkua
];

/** Las tres alternativas, en su orden (01 Kahoolawe, 02 Haena, 03 Punana). */
export { ALTERNATIVAS };

/**
 * Los racimos de la nube (historial: la nube ya no se usa, pero el mapa y la
 * luz por acto leen estos ids).
 */
export const MOKU = [
  { id: 'origin',        rotulo: 'Who this place is',       peso: 1.0 },
  { id: 'dispossession', rotulo: 'How it was taken',        peso: 1.0 },
  { id: 'damage',        rotulo: 'What was left',           peso: 1.0 },
  { id: 'puuhonua',      rotulo: 'The alternatives',        peso: 1.45 }
];

/**
 * LOS CUATRO ACTOS. Numero de acto, titulo de cartel y las fechas que lo
 * anclan. Los actos I-III agrupan los nueve capitulos de contexto; el acto IV
 * NO tiene capitulos: son las tres alternativas (`alternativas: true`). Conserva
 * el moku 'puuhonua' para no perder su luz en 07-aina.css.
 */
export const ACTOS = [
  { n: 'I',  moku: 'origin',        titulo: 'The place',    sub: 'Who this place is',      anios: 'start here',  color: '--acento' },
  { n: 'II', moku: 'dispossession', titulo: 'The taking',   sub: 'How a kingdom was taken', anios: '1848 – 1898', color: '--acento-calido' },
  { n: 'III', moku: 'damage',       titulo: 'The cost',     sub: 'What development left',   anios: '1900 – today', color: '--alerta' },
  { n: 'IV', moku: 'puuhonua',      titulo: 'The alternatives', sub: 'Three answers that change who decides', anios: '1976 – today', color: '--verde-wao', alternativas: true }
];

export const ACTO_POR_MOKU = new Map(ACTOS.map((a) => [a.moku, a]));

/**
 * EL ROTULO CORTO de cada sello del mapa, en ingles. Dos o tres palabras que
 * dicen de que va el capitulo ANTES de abrirlo.
 */
export const ETIQUETAS_CORTAS = {
  kai: 'The ocean world',
  lahui: 'The kingdom taken',
  makaainana: 'The people today',
  mahele: 'Land becomes title',
  'wao-kanaka': 'The plantation century',
  konohiki: 'Who decides here',
  kahakai: 'The resort coast',
  wai: 'The taken water',
  'wao-akua': 'The vanished birds'
};

/** Indice por id, para resolver rutas y enlaces sin recorrer el array. */
export const POR_ID = new Map(SECCIONES.map((s) => [s.id, s]));

/** La unica seccion en la que el rail sube en vez de bajar. */
export const SUBIDA = 'wao-akua';

/** Secciones en las que el rail se enciende entero (la apertura). */
export const RAIL_PLENO = new Set(['kai']);

export default SECCIONES;
