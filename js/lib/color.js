/* ===========================================================================
   js/lib/color.js  ·  PUENTE ENTRE EL CSS Y EL CANVAS
   ---------------------------------------------------------------------------
   Regla del proyecto: el sistema de color vive SOLO en css/00-tokens.css.
   En CSS se escribe var(--x); en JS y en canvas se pasa por aqui.
   Este archivo NO define ni un color: lo unico que devuelve son valores
   leidos de :root, o derivados de ellos.

   NOTA DE FUSION (importante para el equipo). Este archivo se escribio dos
   veces a la vez: una con la firma del contrato (token / mezcla / alfa /
   ISLAS / colorIsla) y otra con la que usa js/nucleo/nube.js (claveIsla /
   conAlfa / mezclar / colorIsla con objeto de opciones). Estan LAS DOS, y no
   son copias: los nombres del contrato son los canonicos y los otros tres son
   alias finos sobre ellos. Nadie tiene que cambiar su import.
     mezcla(a,b,t)  ==  mezclar(a,b,t)
     alfa(color,a)  ==  conAlfa(color,a)
     colorIsla(id)  ==  colorIsla(nombreSucio, {tenue, raiz})

   Dos cosas que conviene saber antes de usarlo:
   - Las lecturas de :root estan cacheadas. getComputedStyle es barato pero no
     gratis, y una escena de canvas puede pedir el mismo token 60 veces por
     segundo. Se invalida con invalidarTokens().
   - mezcla() interpola en sRGB, igual que color-mix(in srgb, ...). Es lo
     predecible y lo que coincide con lo que haria el CSS.

   Si un token no existe, token() devuelve 'transparent' y avisa una vez por
   consola. Es deliberado: un fallo de token se tiene que VER (el trazo
   desaparece) en vez de quedar disimulado por un color inventado que no esta
   en la paleta.
   =========================================================================== */

/* ---------------------------------------------------------------------------
   1. LECTURA DE TOKENS
   --------------------------------------------------------------------------- */

/** Cache de token -> valor resuelto. Solo para la raiz del documento. */
const cache = new Map();

/** Para no repetir el mismo aviso de token ausente en cada frame. */
const yaAvisado = new Set();

/** Estilo computado de :root. Se recalcula tras invalidarTokens(). */
let estiloRaiz = null;

function estiloDe(raiz) {
  if (raiz && raiz !== document.documentElement) return getComputedStyle(raiz);
  if (!estiloRaiz) estiloRaiz = getComputedStyle(document.documentElement);
  return estiloRaiz;
}

/**
 * Lee una variable CSS, con cache cuando se lee de :root.
 *
 * @param {string} nombre   Nombre del token, con o sin los dos guiones:
 *                          token('--acento') y token('acento') son lo mismo.
 * @param {Element} [raiz]  Elemento desde el que resolver la cascada, por si
 *                          alguna seccion redefine una variable en su propio
 *                          ambito. Si se pasa, NO se cachea (seria incorrecto:
 *                          el mismo nombre puede valer distinto por elemento).
 * @returns {string}        El valor tal cual lo resuelve el navegador
 *                          ('#48B3C0', 'rgba(239, 231, 216, 0.14)', ...), o
 *                          'transparent' si el token no existe.
 */
export function token(nombre, raiz) {
  const clave = nombre.charAt(0) === '-' ? nombre : '--' + nombre;

  if (raiz && raiz !== document.documentElement) {
    const v = getComputedStyle(raiz).getPropertyValue(clave).trim();
    return v || 'transparent';
  }

  const guardado = cache.get(clave);
  if (guardado !== undefined) return guardado;

  const valor = estiloDe().getPropertyValue(clave).trim();
  if (!valor) {
    if (!yaAvisado.has(clave)) {
      yaAvisado.add(clave);
      console.warn('[color] token inexistente: ' + clave +
        '. Pidelo en 00-tokens.css; no inventes un hex en una escena.');
    }
    cache.set(clave, 'transparent');
    return 'transparent';
  }
  cache.set(clave, valor);
  return valor;
}

/**
 * Tira la cache de tokens. Solo hace falta si en algun momento se cambian las
 * variables de :root en caliente. Mientras los tokens no cambien, no se llama.
 * El modulo tambien escucha el evento 'visor:tokens' en window, por si quien
 * cambia el tema esta en otro modulo y no quiere importar nada de aqui.
 */
export function invalidarTokens() {
  cache.clear();
  estiloRaiz = null;
}

if (typeof window !== 'undefined') {
  window.addEventListener('visor:tokens', invalidarTokens);
}

/* ---------------------------------------------------------------------------
   2. ANALISIS DE COLOR
   ---------------------------------------------------------------------------
   Aceptamos lo que de hecho hay en 00-tokens.css y lo que puede escribir una
   escena: #rgb, #rgba, #rrggbb, #rrggbbaa, rgb()/rgba() con comas y con la
   sintaxis moderna de espacios y barra. Cualquier otra cosa (un nombre CSS,
   un hsl(), un color()) se resuelve delegando en el propio navegador a traves
   de un canvas de 1x1, que normaliza a #rrggbb o a rgba().
   --------------------------------------------------------------------------- */

let ctxNormalizador = null;

function normalizarConNavegador(valor) {
  if (typeof document === 'undefined') return null;
  if (!ctxNormalizador) {
    ctxNormalizador = document.createElement('canvas').getContext('2d');
  }
  // fillStyle solo acepta colores validos; si no lo es, conserva el anterior.
  ctxNormalizador.fillStyle = 'transparent';
  ctxNormalizador.fillStyle = valor;
  const resuelto = ctxNormalizador.fillStyle;
  return resuelto === 'transparent' ? null : resuelto;
}

/**
 * Convierte un color CSS en [r, g, b, a], r/g/b en 0-255 y a en 0-1.
 * Devuelve null si no se pudo interpretar.
 * No se exporta a proposito: dentro del visor nadie necesita manipular
 * canales a mano, y si se expone alguien acabara construyendo un color desde
 * cero, que es justo lo que prohibe el contrato.
 */
function aCanales(valor) {
  if (Array.isArray(valor)) {
    const [r, g, b, a] = valor;
    return [r, g, b, a === undefined ? 1 : a];
  }
  if (typeof valor !== 'string') return null;

  let v = valor.trim();
  if (!v) return null;
  if (v === 'transparent') return [0, 0, 0, 0];

  // Un token escrito como '--algo' se lee aqui mismo, por comodidad:
  // mezcla('--lava-0', '--acento', 0.5) funciona.
  if (v.slice(0, 2) === '--') v = token(v);
  if (v === 'transparent' || !v) return [0, 0, 0, 0];

  // Hexadecimal.
  if (v.charAt(0) === '#') {
    const h = v.slice(1);
    const corto = h.length === 3 || h.length === 4;
    const largo = h.length === 6 || h.length === 8;
    if (!corto && !largo) return null;
    const p = corto ? 1 : 2;
    const n = (i) => {
      const t = h.substr(i * p, p);
      const x = parseInt(corto ? t + t : t, 16);
      return Number.isNaN(x) ? null : x;
    };
    const r = n(0), g = n(1), b = n(2);
    if (r === null || g === null || b === null) return null;
    const conAlfaPropio = corto ? h.length === 4 : h.length === 8;
    const bruto = conAlfaPropio ? n(3) : 255;
    return [r, g, b, (bruto === null ? 255 : bruto) / 255];
  }

  // rgb() / rgba(), con comas o con espacios y barra para el alfa.
  const m = v.match(/^rgba?\(([^)]+)\)$/i);
  if (m) {
    const partes = m[1].replace(/\//g, ' ').split(/[\s,]+/).filter(Boolean);
    if (partes.length < 3) return null;
    const canal = (t) => {
      const x = parseFloat(t);
      if (Number.isNaN(x)) return null;
      return t.indexOf('%') !== -1 ? (x * 255) / 100 : x;
    };
    const r = canal(partes[0]), g = canal(partes[1]), b = canal(partes[2]);
    if (r === null || g === null || b === null) return null;
    let a = 1;
    if (partes[3] !== undefined) {
      const t = partes[3];
      const x = parseFloat(t);
      a = Number.isNaN(x) ? 1 : (t.indexOf('%') !== -1 ? x / 100 : x);
    }
    return [r, g, b, a];
  }

  // Cualquier otra sintaxis: que la resuelva el navegador y reintentamos.
  const resuelto = normalizarConNavegador(v);
  if (resuelto && resuelto !== v) return aCanales(resuelto);
  return null;
}

function limitar(x, min, max) {
  return x < min ? min : (x > max ? max : x);
}

/** [r,g,b,a] -> cadena css. Siempre rgba(), que canvas y CSS aceptan igual. */
function aCss(c) {
  const e = (x) => Math.round(limitar(x, 0, 255));
  return 'rgba(' + e(c[0]) + ', ' + e(c[1]) + ', ' + e(c[2]) + ', ' +
         Math.round(limitar(c[3], 0, 1) * 1000) / 1000 + ')';
}

/* ---------------------------------------------------------------------------
   3. OPERACIONES
   --------------------------------------------------------------------------- */

/**
 * Interpola dos colores CSS en sRGB, igual que color-mix(in srgb, ...).
 *
 * @param {string|number[]} a  Color de partida. Acepta hex, rgb(), rgba(), un
 *                             nombre de token ('--lava-2') o [r,g,b,a].
 * @param {string|number[]} b  Color de llegada, mismos formatos.
 * @param {number} t           0 devuelve a, 1 devuelve b. Se recorta a 0-1.
 * @returns {string}           'rgba(r, g, b, a)'.
 *
 * El alfa tambien se interpola, asi que mezcla(color, 'transparent', t) es una
 * forma legitima de desvanecer. Para solo cambiar opacidad, usa alfa().
 */
export function mezcla(a, b, t) {
  const ca = aCanales(a);
  const cb = aCanales(b);
  if (!ca || !cb) {
    console.warn('[color] mezcla() no pudo interpretar un color:', a, b);
    return 'transparent';
  }
  const k = limitar(Number.isFinite(t) ? t : 0, 0, 1);
  return aCss([
    ca[0] + (cb[0] - ca[0]) * k,
    ca[1] + (cb[1] - ca[1]) * k,
    ca[2] + (cb[2] - ca[2]) * k,
    ca[3] + (cb[3] - ca[3]) * k,
  ]);
}

/**
 * El mismo color con otra opacidad.
 *
 * @param {string|number[]} color  Hex, rgb(), rgba(), token o [r,g,b,a].
 * @param {number} a               Opacidad final, 0-1. SUSTITUYE el alfa
 *                                 original, no lo multiplica: alfa() se usa
 *                                 sobre todo con tokens opacos y asi el
 *                                 resultado es exactamente lo que se pide.
 * @returns {string}               'rgba(r, g, b, a)'.
 */
export function alfa(color, a) {
  const c = aCanales(color);
  if (!c) {
    console.warn('[color] alfa() no pudo interpretar:', color);
    return 'transparent';
  }
  return aCss([c[0], c[1], c[2], Number.isFinite(a) ? a : 1]);
}

/* Alias con los nombres que usa js/nucleo/nube.js. Son la misma funcion:
   no toques uno sin tocar el otro, porque no hay dos implementaciones. */
export const mezclar = mezcla;
export const conAlfa = alfa;

/* ---------------------------------------------------------------------------
   4. LAS OCHO ISLAS
   ---------------------------------------------------------------------------
   El orden NO es alfabetico ni arbitrario: va de sureste a noroeste, que es el
   orden geografico de la cadena y tambien el de edad geologica (de la isla
   joven sobre el punto caliente a la mas antigua y erosionada). Si un grafico
   necesita otro orden, lo ordena el grafico; esta constante es la referencia
   estable.

   Recordatorio del contrato de color, que no se negocia: si un grafico
   desagrega por isla, estos ocho y ninguno mas; si no desagrega, no se usan y
   se pasa al monocromo de --acento. Y nunca codificar solo con color: siempre
   forma, rotulo o posicion tambien.
   --------------------------------------------------------------------------- */

export const ISLAS = ['hawaii', 'maui', 'oahu', 'kauai', 'molokai', 'lanai', 'niihau', 'kahoolawe'];

/** Formas alternativas aceptadas -> clave de token. */
const ALIAS = {
  hawaii: 'hawaii', bigisland: 'hawaii', hawaiiisland: 'hawaii',
  maui: 'maui',
  oahu: 'oahu',
  kauai: 'kauai',
  molokai: 'molokai',
  lanai: 'lanai',
  niihau: 'niihau',
  kahoolawe: 'kahoolawe', kanaloa: 'kahoolawe', kanaloakahoolawe: 'kahoolawe',
};

/**
 * Normaliza cualquier escritura de nombre de isla a la clave ASCII del token.
 * Quita lo que va entre parentesis, descompone los kahakō y les quita el
 * diacritico, borra la ʻokina (U+02BB) y cualquier apostrofo, y se queda con
 * las letras. Asi entra igual 'Kauaʻi (costa norte)' que 'KAUAI'.
 *
 * @param {string} valor
 * @returns {string|null} Una de ISLAS, o null si no reconoce nada.
 */
export function claveIsla(valor) {
  if (!valor) return null;
  let s = String(valor).toLowerCase();
  s = s.replace(/\([^)]*\)/g, ' ');
  s = s.normalize('NFD').replace(/[\u0300-\u036F]/g, '');
  // Escrito con escapes y no con los caracteres literales a proposito: asi la
  // clase de caracteres sobrevive aunque alguien abra el archivo con un
  // editor que destroce el UTF-8. Quita okina, modifier apostrophe, las dos
  // comillas curvas, la recta y el acento grave.
  s = s.replace(/[\u02BB\u02BC\u2018\u2019'`]/g, '');
  s = s.replace(/[^a-z]/g, '');
  if (ALIAS[s]) return ALIAS[s];
  for (let i = 0; i < ISLAS.length; i++) {
    if (s.indexOf(ISLAS[i]) !== -1) return ISLAS[i];
  }
  return null;
}

/**
 * Color de una isla, tomado de los tokens.
 *
 * @param {string} isla  Clave ASCII de ISLAS, o un nombre escrito como se
 *                       escribe de verdad ('Kauaʻi', 'Kanaloa Kahoʻolawe').
 * @param {object} [opc]
 * @param {boolean} [opc.tenue=false]  Usa la variante -d. Para que sirve,
 *                       segun 00-tokens.css: el nodo NO visitado de la nube,
 *                       la serie de fondo de un grafico, el trazo de una isla
 *                       que no es la dominante de la seccion, la pista vacia
 *                       de una barra de progreso. Nunca para texto.
 * @param {Element} [opc.raiz]  Elemento desde el que resolver la cascada.
 * @returns {string}     El valor del token. Si la isla no se reconoce,
 *                       devuelve --acento, que es la regla del sistema (si no
 *                       desagrega por isla, monocromo de acento).
 */
export function colorIsla(isla, opc = {}) {
  const clave = claveIsla(isla);
  if (!clave) return token('--acento', opc.raiz);
  return token('--isla-' + clave + (opc.tenue ? '-d' : ''), opc.raiz);
}

/**
 * Atajo de la variante tenue. colorIslaTenue(id) === colorIsla(id, {tenue:true}).
 * @param {string} id
 * @returns {string}
 */
export function colorIslaTenue(id) {
  return colorIsla(id, { tenue: true });
}

/**
 * Comprueba que un identificador es una de las ocho islas.
 * Util para no pintar en silencio con el acento por una errata.
 * @param {string} id
 * @returns {boolean}
 */
export function esIsla(id) {
  return claveIsla(id) !== null;
}
