// =============================================================================
// js/escenas/registro.js
// -----------------------------------------------------------------------------
// El diccionario "nombre de escena" -> modulo. Es el UNICO archivo que se toca
// al anadir un TIPO nuevo de escena.
//
// La carga es diferida (import dinamico): quien solo lea el texto de tres
// secciones no descarga las trece escenas. Importa, ademas, que una escena que
// no compile no tumbe el visor entero: el nucleo captura el fallo y pinta la
// seccion en modo texto.
// =============================================================================

/** nombre declarado en el campo `escena` del contenido -> ruta del modulo. */
const RUTAS = {
  oceano:     './esc-kai.js',
  cronologia: './esc-lahui.js',
  retrato:    './esc-makaainana.js',
  mahele:     './esc-mahele.js',
  relevo:     './esc-relevo.js',
  konohiki:   './esc-konohiki.js',
  costa:      './esc-kahakai.js',
  wai:        './esc-wai.js',
  oo:         './esc-oo.js',
  puuhonua:   './esc-puuhonua.js',
  kuleana:    './esc-kuleana.js',
  'info-kai': './esc-info-kai.js',
  'info-makaainana': './esc-info-makaainana.js',
  'info-mahele': './esc-info-mahele.js',
  'info-wao-kanaka': './esc-info-wao-kanaka.js',
  'info-konohiki': './esc-info-konohiki.js',
  'info-wai': './esc-info-wai.js'
};

/** Modulos ya cargados, para no volver a pedirlos al reentrar en una seccion. */
const cache = new Map();

/**
 * En la version de un solo archivo (ABRIR-SIN-SERVIDOR.html) no hay nada que
 * descargar: los modulos ya estan dentro y se piden al registro del paquete.
 * Aqui no se puede usar import() porque el especificador es una variable, y eso
 * ningun empaquetador puede resolverlo.
 * @returns {object|null} el modulo, o null si no estamos en el paquete.
 */
function desdeElPaquete(ruta) {
  const req = globalThis.__reqPaquete;
  if (typeof req !== 'function') return null;
  const mod = req('js/escenas/' + ruta.replace(/^\.\//, ''));
  return mod && typeof mod.montar === 'function' ? mod : null;
}

/** @returns {boolean} si existe una escena registrada con ese nombre. */
export function existe(nombre) {
  return Object.prototype.hasOwnProperty.call(RUTAS, nombre);
}

/** Todos los nombres registrados. Lo usa el validador. */
export function nombres() {
  return Object.keys(RUTAS);
}

/**
 * Carga la escena `nombre`.
 * @returns {Promise<{montar:Function, meta:object}|null>} null si no existe o
 *          si el modulo falla al cargar. NUNCA lanza: el visor sigue en pie y
 *          la seccion se pinta en modo texto.
 */
export async function cargar(nombre) {
  if (!existe(nombre)) {
    console.warn(`[registro] escena desconocida: "${nombre}"`);
    return null;
  }
  if (cache.has(nombre)) return cache.get(nombre);

  const delPaquete = desdeElPaquete(RUTAS[nombre]);
  if (delPaquete) { cache.set(nombre, delPaquete); return delPaquete; }

  try {
    const mod = await import(RUTAS[nombre]);
    if (typeof mod.montar !== 'function') {
      console.error(`[registro] "${nombre}" no exporta montar(el, datos, ctx)`);
      cache.set(nombre, null);
      return null;
    }
    cache.set(nombre, mod);
    return mod;
  } catch (err) {
    console.error(`[registro] no se pudo cargar la escena "${nombre}"`, err);
    cache.set(nombre, null);
    return null;
  }
}

export default { cargar, existe, nombres };
