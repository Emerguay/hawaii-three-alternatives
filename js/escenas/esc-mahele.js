/* ===========================================================================
   js/escenas/esc-mahele.js  ·  SECCION 4, "mahele"  ·  PIEZA HEROICA
   ---------------------------------------------------------------------------
   QUE DIBUJA, Y POR QUE

   Una isla de revolucion generada por codigo, partida en doce cunas que van
   de la cumbre al mar: la forma del ahupuaʻa, que es el argumento entero de
   la seccion. Cada cuna lleva sus estratos pintados por altura y su kahawai
   cruzandolos.

   Al avanzar el progreso llega 1848. Las cunas se FRACTURAN: cada tramo se
   desprende de la ladera, se despega, gira un poco y queda flotando en una
   retícula de parcelas rectangulares. Mientras eso pasa, el color de la
   tierra se drena hacia --isla-kahoolawe, que en este sistema es el color del
   DATO AUSENTE, y los nombres hawaianos de las franjas se apagan uno a uno,
   de mauka a makai, en el orden en que el frente de fractura los alcanza.

   Segunda mitad: un tirador real (input de rango, accesible con teclado) que
   el lector arrastra entre las dos geometrias. Y LA UNICA ANIMACION DEL VISOR
   QUE SE DESHACE SOLA: al soltar, la geometria vuelve despacio al ahupuaʻa.
   Eso significa restitucion, y es deliberado. En ctx.reducido no vuelve
   despacio: vuelve de golpe, porque no se anima nada.

   REGLAS DEL CONTRATO QUE ESTE ARCHIVO CUMPLE
   - Ni un hex: todo color sale de ctx.token / lib/color.js. El CSS inyectado
     solo usa var(--x).
   - Ni una frase escrita aqui: todo rotulo visible viene de datos.escenaDatos
     (incluido el bloque `interfaz`, que ANADI al modulo de contenido; esta
     avisado en el informe).
   - El esquema DICE EN PANTALLA que es ilustrativo y no un mapa
     (datos.escenaDatos.interfaz.esquemaAviso, bajo el lienzo).
   - Nunca requestAnimationFrame directo: solo ctx.raf. Nunca setInterval.
   - Canvas con devicePixelRatio y ResizeObserver (lib/dibujo.js lo hace).
   - 375 px sin scroll horizontal.

   ARCHIVO EN UTF-8. La ʻokina es U+02BB. No editar con PowerShell.
   =========================================================================== */

import { prepararCanvas, texto, lineaSuave, brillo } from '../lib/dibujo.js';
import { crearCamara, proyectar, orbitar, nieblaPorZ, rotarX, rotarY } from '../lib/proyeccion.js';
import { facil, interpolar, resorte } from '../lib/animacion.js';
import * as Color from '../lib/color.js';

export const meta = { id: 'mahele', necesita: ['canvas'] };

/* ===========================================================================
   1. GEOMETRIA  ·  pura, sin estado, sin DOM
   ---------------------------------------------------------------------------
   La isla es de revolucion: una cupula h(r) partida en N cunas radiales y en
   M bandas de radio. El catastro es una retícula de N columnas por M filas.
   Cada parcela conserva su indice (i, j), de modo que el lector VE de donde
   sale cada rectangulo mientras vuela.
   =========================================================================== */

const TAU = Math.PI * 2;

const N = 12;            // cunas de ahupuaʻa. El aviso en pantalla dice doce.
const M = 10;            // bandas de radio: 7 de tierra, 3 de mar
const R_MIN = 0.075;     // no se dibuja el vertice exacto: la cumbre es un disco
const R_COSTA = 1;
const R_MAR = 1.42;
const ALTURA = 0.52;
const HUECO = 0.03;      // radianes de aire a cada lado de la cuna: la linde

/** Bordes de las bandas, en radio. 11 valores para 10 bandas. */
const BORDES = (function () {
  const b = [];
  const tierra = 7;
  for (let k = 0; k <= tierra; k++) {
    b.push(R_MIN + (R_COSTA - R_MIN) * Math.pow(k / tierra, 0.92));
  }
  b.push(1.145, 1.285, R_MAR);
  return b;
})();

/** Banda -> indice de estrato en datos.ahupuaa.estratos (0..3, mauka a makai). */
const BANDA_ESTRATO = [0, 0, 0, 1, 1, 1, 2, 3, 3, 3];
/** Banda representativa de cada estrato, para apagar su rotulo. */
const BANDA_REP = [1, 4, 6, 8];
/** Radio donde se ancla el rotulo de cada estrato. */
const ANCLA_ESTRATO = [
  (BORDES[0] + BORDES[3]) / 2,
  (BORDES[3] + BORDES[6]) / 2,
  (BORDES[6] + BORDES[7]) / 2,
  (BORDES[7] + BORDES[10]) / 2,
];

/** Desfase del frente de fractura: mauka primero, makai al final. */
const DESFASE = 0.6;

const PASO_A = TAU / N;
// La retícula entera mide 2,50 x 2,08: mas ancha que la isla en X, y en Z la
// escorza el cabeceo. Asi el catastro desborda la costa sin salirse del lienzo.
const CELDA_X = 0.208;
const CELDA_Z = 0.208;
const PARCELA = 0.8;     // fraccion de la celda que ocupa el rectangulo

/* ---------------------------------------------------------------------------
   Tokens de los cuatro estratos, en el orden del dossier (mauka a makai).
   Son cuatro de los cinco colores de paisaje de 00-tokens.css, que existen
   justamente para esto: no se mezcla nada ni se inventa un quinto.
   --------------------------------------------------------------------------- */
const TOKEN_BANDA = ['--verde-wao', '--tierra-roja', '--espuma', '--oceano'];

/** Ruido determinista. Misma isla en cada visita: nada aqui es aleatorio. */
function azar(k) {
  const x = Math.sin(k * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/** Celdas del catastro, precalculadas: centro, elevacion, giro y vuelco. */
const CELDAS = (function () {
  const c = new Array(N * M);
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < M; j++) {
      const s = i * M + j;
      c[s] = {
        cx: (i - (N - 1) / 2) * CELDA_X + (azar(s) - 0.5) * 0.05,
        cz: (j - (M - 1) / 2) * CELDA_Z + (azar(s + 97) - 0.5) * 0.05,
        cy: 0.055 + azar(s + 203) * 0.235,
        giro: (azar(s + 401) - 0.5) * 0.30,
        vuelco: (azar(s + 599) - 0.5) * 0.26,
      };
    }
  }
  return c;
})();

function altura(r) {
  if (r <= R_COSTA) return ALTURA * Math.pow(1 - r / R_COSTA, 1.45);
  const u = (r - R_COSTA) / (R_MAR - R_COSTA);
  return -0.105 * Math.pow(u, 1.25);
}

function anguloDe(i, u) {
  return i * PASO_A + HUECO + u * (PASO_A - 2 * HUECO);
}

function radioDe(j, v) {
  return BORDES[j] + v * (BORDES[j + 1] - BORDES[j]);
}

/** Punto en la geometria del ahupuaʻa. (u, v) son coordenadas dentro de la parcela. */
function posA(i, j, u, v) {
  const a = anguloDe(i, u);
  const r = radioDe(j, v);
  return { x: Math.cos(a) * r, y: altura(r), z: Math.sin(a) * r };
}

/** El mismo punto en la geometria del catastro. */
function posB(i, j, u, v) {
  const c = CELDAS[i * M + j];
  let p = { x: (u - 0.5) * CELDA_X * PARCELA, y: 0, z: (v - 0.5) * CELDA_Z * PARCELA };
  p = rotarX(p, c.vuelco);
  p = rotarY(p, c.giro);
  return { x: c.cx + p.x, y: c.cy + p.y, z: c.cz + p.z };
}

/** Entre las dos geometrias, con un arco de despegue a mitad de vuelo. */
function pos(i, j, u, v, e) {
  const a = posA(i, j, u, v);
  if (e <= 0) return a;
  const b = posB(i, j, u, v);
  const arco = Math.sin(Math.PI * Math.min(1, e)) * 0.055;
  return {
    x: a.x + (b.x - a.x) * e,
    y: a.y + (b.y - a.y) * e + arco,
    z: a.z + (b.z - a.z) * e,
  };
}

/** Progreso de fractura de la banda j para un tirador en t. */
function fractura(j, t) {
  const u = (j + 0.5) / M;
  const x = t * (1 + DESFASE) - u * DESFASE;
  return facil.salida(x < 0 ? 0 : (x > 1 ? 1 : x));
}

/** Normal de un cuadrilatero, por sus diagonales. Siempre hacia arriba. */
function normal(c0, c1, c2, c3) {
  const ax = c2.x - c0.x, ay = c2.y - c0.y, az = c2.z - c0.z;
  const bx = c3.x - c1.x, by = c3.y - c1.y, bz = c3.z - c1.z;
  let nx = ay * bz - az * by;
  let ny = az * bx - ax * bz;
  let nz = ax * by - ay * bx;
  const L = Math.hypot(nx, ny, nz) || 1;
  nx /= L; ny /= L; nz /= L;
  if (ny < 0) { nx = -nx; ny = -ny; nz = -nz; }
  return { x: nx, y: ny, z: nz };
}

/** Lleva un vector de mundo al sistema de la camara (mismo orden que proyectar). */
function aCamara(v, cam) {
  const cy = Math.cos(cam.rotY), sy = Math.sin(cam.rotY);
  const x1 = v.x * cy + v.z * sy;
  const z1 = -v.x * sy + v.z * cy;
  const cx = Math.cos(cam.rotX), sx = Math.sin(cam.rotX);
  return { x: x1, y: v.y * cx - z1 * sx, z: v.y * sx + z1 * cx };
}

/** Luz fija en el sistema de la camara: al orbitar, el relieve no parpadea. */
const LUZ = (function () {
  const v = { x: -0.38, y: 0.62, z: 0.68 };
  const L = Math.hypot(v.x, v.y, v.z);
  return { x: v.x / L, y: v.y / L, z: v.z / L };
})();

/** Posicion ilustrativa de cada elemento del ahupuaʻa, en el orden del dossier. */
const SITIOS = [
  { r: 0.50, da: -0.62 },   // heiau
  { r: 0.72, da: 0.18 },    // loʻi kalo
  { r: 0.62, da: -0.22 },   // ʻauwai
  { r: 1.04, da: 0.92 },    // loko iʻa
  { r: 1.10, da: 1.22 },    // mākāhā
  { r: 0.30, da: -1.05 },   // pūnāwai
  { r: 0.95, da: 0.58 },    // muliwai
];

/* ===========================================================================
   2. ESTILOS  ·  solo var(--x), ni un color literal
   =========================================================================== */

const ID_ESTILOS = 'esc-mahele-css';

const CSS = `
.esc-mahele{display:flex;flex-direction:column;gap:var(--e-5);width:100%;max-width:100%;
  color:var(--tinta);font-family:var(--fuente-texto)}
.esc-mahele *{box-sizing:border-box;min-width:0}
.esc-mahele p,.esc-mahele h3,.esc-mahele h4,.esc-mahele dl,.esc-mahele ul,.esc-mahele ol{margin:0}

.mh-cabecera{display:flex;flex-direction:column;gap:var(--e-2)}
.mh-termino{font-family:var(--fuente-titulo);font-size:var(--t-2xl);line-height:1.04;font-weight:400}
.mh-glosa{font-size:var(--t-l);line-height:1.45;color:var(--tinta-suave);font-style:italic;max-width:44ch}
.mh-etimologia{font-size:var(--t-s);line-height:1.6;color:var(--tinta-tenue);max-width:62ch}

.mh-escena{position:relative;width:100%;aspect-ratio:4/3;max-height:74vh;overflow:hidden;
  border:1px solid var(--borde);border-radius:var(--r-l);
  background:radial-gradient(118% 92% at 50% 16%, var(--lava-2), var(--lava-0) 70%);
  cursor:grab;touch-action:none}
.mh-escena:active{cursor:grabbing}
@media (min-width:720px){.mh-escena{aspect-ratio:16/10}}

.mh-hud{position:absolute;top:var(--e-4);left:var(--e-4);display:flex;flex-direction:column;
  gap:2px;pointer-events:none;opacity:0}
.mh-anio{font-family:var(--fuente-titulo);font-size:var(--t-2xl);line-height:1;
  color:var(--mh-isla);font-variant-numeric:tabular-nums}
.mh-rotulo{font-size:var(--t-xs);letter-spacing:.1em;color:var(--tinta-suave)}

.mh-pie{font-size:var(--t-xs);line-height:1.6;color:var(--tinta-tenue);max-width:76ch}

.mh-tirador{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;
  gap:var(--e-3) var(--e-3)}
.mh-extremo{font-size:var(--t-xs);color:var(--tinta-tenue);white-space:nowrap}
.mh-extremo-b{color:var(--mh-isla);font-variant-numeric:tabular-nums}
.mh-pista{grid-column:1/-1;font-size:var(--t-xs);line-height:1.6;color:var(--tinta-tenue);max-width:68ch}

.mh-rango{-webkit-appearance:none;appearance:none;width:100%;height:30px;margin:0;
  background:transparent;cursor:grab}
.mh-rango:active{cursor:grabbing}
.mh-rango::-webkit-slider-runnable-track{height:2px;border-radius:2px;
  background:linear-gradient(90deg,var(--borde),var(--mh-isla))}
.mh-rango::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;margin-top:-10px;
  border-radius:50%;background:var(--mh-isla);border:2px solid var(--lava-0);box-shadow:var(--sombra-s)}
.mh-rango::-moz-range-track{height:2px;border-radius:2px;
  background:linear-gradient(90deg,var(--borde),var(--mh-isla))}
.mh-rango::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:var(--mh-isla);
  border:2px solid var(--lava-0);box-shadow:var(--sombra-s)}

.mh-lectura{display:grid;gap:var(--e-5)}
@media (min-width:760px){.mh-lectura{grid-template-columns:1fr 1fr;gap:var(--e-6)}}
.mh-bloque{display:flex;flex-direction:column;gap:var(--e-3)}
.mh-h{font-family:var(--fuente-titulo);font-size:var(--t-l);font-weight:400}
.mh-h small{font-family:var(--fuente-texto);font-size:var(--t-xs);color:var(--tinta-tenue);
  margin-left:var(--e-2)}
.mh-def{font-size:var(--t-s);line-height:1.65;color:var(--tinta-suave)}
.mh-remate{font-size:var(--t-m);line-height:1.5;color:var(--tinta);
  border-left:2px solid var(--mh-isla);padding-left:var(--e-3)}

.mh-cifras{list-style:none;display:flex;flex-direction:column;gap:var(--e-3);padding:0}
.mh-cifra{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--e-3);align-items:baseline}
.mh-valor{font-family:var(--fuente-titulo);font-size:var(--t-xl);line-height:1;
  color:var(--mh-isla);font-variant-numeric:tabular-nums}
.mh-pie-cifra{font-size:var(--t-s);line-height:1.5;color:var(--tinta-suave)}
.mh-anio-cifra{display:block;font-size:var(--t-xs);color:var(--tinta-tenue);
  font-variant-numeric:tabular-nums}

.mh-cita{padding:var(--e-4);background:var(--lava-2);border:1px solid var(--borde);
  border-radius:var(--r-m);display:flex;flex-direction:column;gap:var(--e-2)}
.mh-cita p{font-family:var(--fuente-titulo);font-size:var(--t-l);line-height:1.3}
.mh-cita cite{font-style:normal;font-size:var(--t-xs);line-height:1.5;color:var(--tinta-tenue)}

.mh-eyebrow{font-size:var(--t-xs);letter-spacing:.09em;color:var(--tinta-tenue)}
.mh-dl{display:grid;grid-template-columns:auto minmax(0,1fr);gap:var(--e-2) var(--e-3);
  align-items:baseline}
.mh-dl dt{display:flex;align-items:baseline;gap:var(--e-2);font-size:var(--t-s);font-weight:600;
  color:var(--tinta)}
.mh-dl dd{font-size:var(--t-s);line-height:1.55;color:var(--tinta-suave)}
.mh-pastilla{flex:0 0 auto;width:9px;height:9px;border-radius:2px}
.mh-pastilla-linea{flex:0 0 auto;width:14px;height:2px;border-radius:2px}

.mh-escalera summary{cursor:pointer;font-size:var(--t-s);color:var(--acento);
  padding:var(--e-1) 0;list-style:none}
.mh-escalera summary::-webkit-details-marker{display:none}
.mh-escalera summary::before{content:'+';display:inline-block;width:1.1em;color:var(--tinta-tenue)}
.mh-escalera[open] summary::before{content:'–'}
.mh-escalera ol{padding-left:var(--e-5);display:grid;gap:var(--e-1);
  font-size:var(--t-xs);line-height:1.5;color:var(--tinta-suave);margin-top:var(--e-2)}

.mh-capa{display:flex;flex-direction:column;gap:var(--e-2);padding:var(--e-4);
  background:var(--lava-1);border:1px solid var(--borde);border-radius:var(--r-m)}
.mh-capa-cifras{display:flex;flex-wrap:wrap;gap:var(--e-2) var(--e-5)}
.mh-capa-cifra{display:flex;align-items:baseline;gap:var(--e-2)}
.mh-capa-cifra b{font-family:var(--fuente-titulo);font-size:var(--t-xl);line-height:1;
  color:var(--tinta);font-variant-numeric:tabular-nums}
.mh-capa-cifra span{font-size:var(--t-s);color:var(--tinta-suave)}
.mh-lista{list-style:none;padding:0;display:grid;gap:var(--e-1);
  font-size:var(--t-xs);line-height:1.55;color:var(--tinta-tenue)}
.mh-aviso-capa{font-size:var(--t-s);line-height:1.6;color:var(--tinta-suave)}
`;

function asegurarEstilos() {
  if (document.getElementById(ID_ESTILOS)) return;
  const e = document.createElement('style');
  e.id = ID_ESTILOS;
  e.textContent = CSS;
  document.head.appendChild(e);
}

/* ===========================================================================
   3. AYUDAS DE DOM
   =========================================================================== */

function nodo(etiqueta, clase, contenido) {
  const n = document.createElement(etiqueta);
  if (clase) n.className = clase;
  if (contenido !== undefined && contenido !== null && contenido !== '') n.textContent = String(contenido);
  return n;
}

/* ===========================================================================
   4. MONTAR
   =========================================================================== */

export function montar(el, datos, ctx) {
  asegurarEstilos();

  const C = ctx || {};
  const reducido = !!C.reducido;
  const D = (datos && datos.escenaDatos) || {};
  const A = D.ahupuaa || {};
  const I = D.interfaz || {};
  const K = D.kuleana || {};
  const F = D.fractura || {};
  const CAPA = D.capa || {};
  const estratos = Array.isArray(A.estratos) ? A.estratos.slice(0, 4) : [];
  const anuncia = typeof C.anuncia === 'function' ? C.anuncia : function () {};

  const tk = typeof C.token === 'function'
    ? function (n) { return C.token(n); }
    : function (n) { return Color.token(n); };

  /* ---- la isla de la seccion, para el cromado ---- */
  const claveIsla = Color.claveIsla(C.isla || (datos && datos.isla) || '');
  const varIsla = claveIsla ? 'var(--isla-' + claveIsla + ')' : 'var(--acento)';

  /* -------------------------------------------------------------------------
     4.1 ESTRUCTURA
     ------------------------------------------------------------------------- */

  const raiz = nodo('figure', 'esc-mahele');
  raiz.style.setProperty('--mh-isla', varIsla);

  // Cabecera: el termino, su glosa y su etimologia.
  const cab = nodo('div', 'mh-cabecera');
  if (A.termino) cab.appendChild(nodo('h3', 'mh-termino', A.termino));
  if (A.glosa) cab.appendChild(nodo('p', 'mh-glosa', A.glosa));
  if (A.etimologia) cab.appendChild(nodo('p', 'mh-etimologia', A.etimologia));
  if (cab.childNodes.length) raiz.appendChild(cab);

  // El lienzo. role="img" + aria-label: el canvas de dentro es decorativo.
  const escena = nodo('div', 'mh-escena');
  escena.tabIndex = 0;
  escena.setAttribute('role', 'img');
  if (I.orbitaEtiqueta) escena.setAttribute('aria-label', I.orbitaEtiqueta);
  raiz.appendChild(escena);

  const hud = nodo('div', 'mh-hud');
  hud.setAttribute('aria-hidden', 'true');
  if (F.anio) hud.appendChild(nodo('span', 'mh-anio', F.anio));
  if (F.rotulo) hud.appendChild(nodo('span', 'mh-rotulo', F.rotulo));
  if (hud.childNodes.length) escena.appendChild(hud);

  // El aviso de que esto es un esquema y no un mapa, como pie de figura.
  if (I.esquemaAviso) raiz.appendChild(nodo('figcaption', 'mh-pie', I.esquemaAviso));

  // El tirador.
  const tirador = nodo('div', 'mh-tirador');
  if (A.termino) tirador.appendChild(nodo('span', 'mh-extremo', A.termino));
  const rango = document.createElement('input');
  rango.type = 'range';
  rango.className = 'mh-rango';
  rango.min = '0';
  rango.max = '1000';
  rango.step = '1';
  rango.value = '0';
  if (I.tiradorEtiqueta) rango.setAttribute('aria-label', I.tiradorEtiqueta);
  tirador.appendChild(rango);
  if (F.anio) tirador.appendChild(nodo('span', 'mh-extremo mh-extremo-b', F.anio));
  if (D.reversible && D.reversible.nota) {
    tirador.appendChild(nodo('p', 'mh-pista', D.reversible.nota));
  }
  raiz.appendChild(tirador);

  // Las dos lecturas, en texto y sin un clic.
  const lectura = nodo('div', 'mh-lectura');

  const bloqueK = nodo('div', 'mh-bloque');
  if (K.termino) {
    const h = nodo('h4', 'mh-h', K.termino);
    if (K.clase) h.appendChild(nodo('small', null, K.clase));
    bloqueK.appendChild(h);
  }
  if (K.glosa) bloqueK.appendChild(nodo('p', 'mh-def', K.glosa));
  if (K.glosaSegunda) bloqueK.appendChild(nodo('p', 'mh-def', K.glosaSegunda));
  if (K.remate) bloqueK.appendChild(nodo('p', 'mh-remate', K.remate));
  if (bloqueK.childNodes.length) lectura.appendChild(bloqueK);

  const bloqueF = nodo('div', 'mh-bloque');
  if (F.rotulo) {
    const h = nodo('h4', 'mh-h', F.rotulo);
    if (F.anio) h.appendChild(nodo('small', null, F.anio));
    bloqueF.appendChild(h);
  }
  if (F.texto) bloqueF.appendChild(nodo('p', 'mh-def', F.texto));
  if (I.resultadoTitulo) bloqueF.appendChild(nodo('p', 'mh-eyebrow', I.resultadoTitulo));
  if (Array.isArray(F.resultado) && F.resultado.length) {
    const ul = nodo('ul', 'mh-cifras');
    F.resultado.forEach(function (r) {
      const li = nodo('li', 'mh-cifra');
      li.appendChild(nodo('b', 'mh-valor', r.valor));
      const d = nodo('span', 'mh-pie-cifra', r.etiqueta);
      if (r.anio) d.appendChild(nodo('i', 'mh-anio-cifra', r.anio));
      li.appendChild(d);
      ul.appendChild(li);
    });
    bloqueF.appendChild(ul);
  }
  if (F.citaTribunal && (F.citaTribunal.cita || F.citaTribunal.citaSegunda)) {
    const bq = nodo('blockquote', 'mh-cita');
    if (F.citaTribunal.cita) bq.appendChild(nodo('p', null, F.citaTribunal.cita));
    if (F.citaTribunal.citaSegunda) bq.appendChild(nodo('p', null, F.citaTribunal.citaSegunda));
    if (F.citaTribunal.atribucion) bq.appendChild(nodo('cite', null, F.citaTribunal.atribucion));
    bloqueF.appendChild(bq);
  }
  if (bloqueF.childNodes.length) lectura.appendChild(bloqueF);
  if (lectura.childNodes.length) raiz.appendChild(lectura);

  // Los estratos, tambien en texto: el canvas no cuenta nada a un lector.
  if (estratos.length) {
    const caja = nodo('div', 'mh-bloque');
    if (I.estratosTitulo) caja.appendChild(nodo('p', 'mh-eyebrow', I.estratosTitulo));
    const dl = nodo('dl', 'mh-dl');
    estratos.forEach(function (s, k) {
      const dt = nodo('dt');
      const past = nodo('span', 'mh-pastilla');
      past.style.background = 'var(' + TOKEN_BANDA[k] + ')';
      dt.appendChild(past);
      dt.appendChild(document.createTextNode(s.haw || s.id || ''));
      dl.appendChild(dt);
      dl.appendChild(nodo('dd', null, s.glosa || ''));
    });
    if (A.transversal) {
      const dt = nodo('dt');
      const past = nodo('span', 'mh-pastilla-linea');
      past.style.background = 'var(--oceano)';
      dt.appendChild(past);
      dt.appendChild(document.createTextNode(A.transversal.haw || ''));
      dl.appendChild(dt);
      dl.appendChild(nodo('dd', null, A.transversal.glosa || ''));
    }
    caja.appendChild(dl);
    raiz.appendChild(caja);
  }

  // Quien respondia por la franja, y que habia dentro.
  if (Array.isArray(A.gobierno) && A.gobierno.length) {
    const caja = nodo('div', 'mh-bloque');
    if (I.gobiernoTitulo) caja.appendChild(nodo('p', 'mh-eyebrow', I.gobiernoTitulo));
    const dl = nodo('dl', 'mh-dl');
    A.gobierno.forEach(function (s) {
      dl.appendChild(nodo('dt', null, s.haw || ''));
      dl.appendChild(nodo('dd', null, s.glosa || ''));
    });
    caja.appendChild(dl);
    raiz.appendChild(caja);
  }
  if (Array.isArray(A.elementos) && A.elementos.length) {
    const caja = nodo('div', 'mh-bloque');
    if (I.elementosTitulo) caja.appendChild(nodo('p', 'mh-eyebrow', I.elementosTitulo));
    const dl = nodo('dl', 'mh-dl');
    A.elementos.forEach(function (s) {
      dl.appendChild(nodo('dt', null, s.haw || ''));
      dl.appendChild(nodo('dd', null, s.glosa || ''));
    });
    caja.appendChild(dl);
    raiz.appendChild(caja);
  }

  // La escalera vertical completa, plegada.
  if (Array.isArray(A.escalera) && A.escalera.length && I.escaleraTitulo) {
    const det = nodo('details', 'mh-escalera');
    det.appendChild(nodo('summary', null, I.escaleraTitulo));
    const ol = nodo('ol');
    A.escalera.forEach(function (s) {
      const li = nodo('li');
      const b = nodo('b', null, s.haw || '');
      li.appendChild(b);
      li.appendChild(document.createTextNode(s.glosa ? ', ' + s.glosa : ''));
      ol.appendChild(li);
    });
    det.appendChild(ol);
    raiz.appendChild(det);
  }

  // La capa que todavia guarda las lineas.
  if (CAPA.ahupuaa || CAPA.moku) {
    const caja = nodo('div', 'mh-capa');
    if (I.capaTitulo) caja.appendChild(nodo('p', 'mh-eyebrow', I.capaTitulo));
    const fila = nodo('div', 'mh-capa-cifras');
    if (CAPA.ahupuaa && A.termino) {
      const d = nodo('div', 'mh-capa-cifra');
      d.appendChild(nodo('b', null, CAPA.ahupuaa));
      d.appendChild(nodo('span', null, A.termino));
      fila.appendChild(d);
    }
    if (CAPA.moku) {
      const d = nodo('div', 'mh-capa-cifra');
      d.appendChild(nodo('b', null, CAPA.moku));
      d.appendChild(nodo('span', null, 'moku'));
      fila.appendChild(d);
    }
    caja.appendChild(fila);
    if (CAPA.advertencia) caja.appendChild(nodo('p', 'mh-aviso-capa', CAPA.advertencia));
    if (CAPA.origen || (Array.isArray(CAPA.correcciones) && CAPA.correcciones.length)) {
      const ul = nodo('ul', 'mh-lista');
      if (CAPA.origen) ul.appendChild(nodo('li', null, CAPA.origen));
      (CAPA.correcciones || []).forEach(function (c) { ul.appendChild(nodo('li', null, c)); });
      caja.appendChild(ul);
    }
    raiz.appendChild(caja);
  }

  // Descripcion para lectores de pantalla de lo que hace el canvas.
  if (D.textoAlternativo) {
    raiz.appendChild(nodo('p', 'solo-lectores', D.textoAlternativo));
  }

  el.appendChild(raiz);

  /* -------------------------------------------------------------------------
     4.2 PALETA  ·  resuelta una vez, invalidada si cambian los tokens
     ------------------------------------------------------------------------- */

  let pal = null;
  const cacheTono = new Map();

  function leerPaleta() {
    pal = {
      lava0: tk('--lava-0'),
      tinta: tk('--tinta'),
      tintaSuave: tk('--tinta-suave'),
      tintaTenue: tk('--tinta-tenue'),
      espuma: tk('--espuma'),
      oceano: tk('--oceano'),
      oceanoProfundo: tk('--oceano-profundo'),
      ausente: tk('--isla-kahoolawe'),
      isla: claveIsla ? tk('--isla-' + claveIsla) : tk('--acento'),
      fuente: tk('--fuente-texto'),
      banda: TOKEN_BANDA.map(function (n) { return tk(n); }),
    };
    cacheTono.clear();
  }
  leerPaleta();

  /** Color de una parcela. Memoizado por tramos: 120 parcelas por frame y
   *  tres mezclas cada una serian 360 parseos de color; asi son casi cero. */
  function tono(estrato, eq, luzq, nbq) {
    const clave = estrato + '|' + eq + '|' + luzq + '|' + nbq;
    const guardado = cacheTono.get(clave);
    if (guardado !== undefined) return guardado;
    let c = pal.banda[estrato] || pal.oceano;
    const e = eq / 11;
    if (e > 0) c = Color.mezcla(c, pal.ausente, 0.6 * e);
    c = Color.mezcla(pal.lava0, c, luzq / 13);
    c = Color.mezcla(c, pal.lava0, (nbq / 7) * 0.55);
    cacheTono.set(clave, c);
    return c;
  }

  /* -------------------------------------------------------------------------
     4.3 LIENZO Y CAMARA
     ------------------------------------------------------------------------- */

  const cam = crearCamara({ fov: 46, dist: 4.1, rotX: 0.46, rotY: -0.62 });
  let sucio = true;
  let muerto = false;
  // Se declara aqui, antes de su primer uso. Estaba declarada abajo, junto al
  // bucle, y como irA() la lee durante el montaje saltaba la zona muerta
  // temporal del let: la escena se montaba a medias y sin animacion.
  let bucle = null;

  const lienzo = prepararCanvas(escena, {
    alRedimensionar: function (w, h) {
      ajustarCamara(w, h);
      sucio = true;
      if (!bucle) pintar();
    },
  });

  function ajustarCamara(w, h) {
    const focal = (h / 2) / Math.tan((cam.fov * Math.PI / 180) / 2);
    const radioPx = 0.372 * Math.min(w, h);
    const rel = cam.zoom;
    cam.dist = Math.max(2, (R_MAR * focal) / Math.max(1, radioPx));
    cam.zoom = rel;
  }

  const desactivarOrbita = orbitar(cam, escena, {
    reducido: reducido,
    rueda: false,
    teclado: true,
    alCambiar: function () { sucio = true; if (!bucle) pintar(); },
  });

  /* -------------------------------------------------------------------------
     4.4 ESTADO DEL TIRADOR
     ------------------------------------------------------------------------- */

  // Amortiguacion 26 = critico: el tirador nunca rebota. Un rebote aqui seria
  // un efecto comico sobre un despojo.
  const muelle = resorte(0, { rigidez: 150, amortiguacion: 26 });
  let modo = 'progreso';     // 'progreso' hasta que el lector toca el tirador
  let agarrado = false;
  let retorno = null;
  let dicho = 'base';

  function irA(v, inmediato) {
    const x = v < 0 ? 0 : (v > 1 ? 1 : v);
    if (inmediato || reducido || !bucle) muelle.fijar(x);
    else muelle.ir(x);
    sucio = true;
    if (!bucle) pintar();
  }

  function cancelarRetorno() {
    if (retorno) { retorno(); retorno = null; }
  }

  /** La unica animacion del visor que se deshace sola. */
  function soltar() {
    if (!agarrado && modo !== 'manual') return;
    agarrado = false;
    cancelarRetorno();
    const desde = muelle.valor;
    if (reducido || !bucle || desde <= 0.001) {
      muelle.fijar(0);
      rango.value = '0';
      sucio = true;
      if (!bucle) pintar();
      return;
    }
    retorno = interpolar(desde, 0, 2400, function (v) {
      muelle.fijar(v);
      rango.value = String(Math.round(v * 1000));
      sucio = true;
    }, { facil: facil.suave, alFinal: function () { retorno = null; } });
  }

  function alEntrada() {
    modo = 'manual';
    cancelarRetorno();
    irA(Number(rango.value) / 1000, false);
  }
  function alBajarTirador() {
    modo = 'manual';
    agarrado = true;
    cancelarRetorno();
  }
  function alTeclaTirador(e) {
    if (e.key === 'Tab') return;
    modo = 'manual';
    agarrado = true;
    cancelarRetorno();
  }

  rango.addEventListener('input', alEntrada);
  rango.addEventListener('pointerdown', alBajarTirador);
  rango.addEventListener('keydown', alTeclaTirador);
  rango.addEventListener('keyup', soltar);
  rango.addEventListener('blur', soltar);
  window.addEventListener('pointerup', soltar);
  window.addEventListener('pointercancel', soltar);

  /* -------------------------------------------------------------------------
     4.5 PROGRESO DE SCROLL
     ------------------------------------------------------------------------- */

  // OJO AL ORDEN: el nucleo entrega el primer valor de progreso de forma
  // SINCRONA al registrarse. Si se registra aqui, ese primer aviso llama a
  // irA() -> pintar() cuando todavia no se han inicializado las constantes de
  // mas abajo, y salta la zona muerta temporal del let. Por eso la suscripcion
  // se hace al final de montar(), ya con todo en pie.
  let desProgreso = null;
  function suscribirProgreso() {
    if (typeof C.alProgreso !== 'function') return;
    desProgreso = C.alProgreso(function (p) {
      if (muerto || modo === 'manual') return;
      const v = (p - 0.16) / 0.46;
      rango.value = String(Math.round(Math.max(0, Math.min(1, v)) * 1000));
      irA(v, false);
    });
  }

  /* -------------------------------------------------------------------------
     4.6 PINTAR
     ------------------------------------------------------------------------- */

  const eB = new Array(M);
  const eQ = new Array(M);
  const colKahawai = new Array(M);
  const colParcela = new Array(M);
  const cola = [];

  function pintar() {
    if (muerto || !pal) return;
    const g = lienzo.ctx;
    const w = lienzo.w, h = lienzo.h;
    if (w < 2 || h < 2) return;

    const t = Math.max(0, Math.min(1, muelle.valor));
    if (hud.childNodes.length) hud.style.opacity = String(Math.min(1, t * 1.3));

    lienzo.limpiar();

    // Fondo: el mar profundo detras de la isla, para que la cupula tenga aire.
    const nucleo = proyectar({ x: 0, y: 0.05, z: 0 }, cam, w, h);
    if (nucleo.visible) {
      brillo(g, nucleo.x, nucleo.y, Math.min(w, h) * 0.56, pal.oceanoProfundo, { intensidad: 0.5 });
    }

    // Progreso de fractura por banda, y los colores que dependen solo de el.
    for (let j = 0; j < M; j++) {
      eB[j] = fractura(j, t);
      eQ[j] = Math.round(eB[j] * 11);
      colKahawai[j] = Color.alfa(pal.oceano, 0.8 * (1 - 0.75 * eB[j]));
      colParcela[j] = Color.alfa(pal.tintaTenue, 0.6 * eB[j]);
    }

    // 1. LAS PARCELAS, con el pintor: lejos primero.
    cola.length = 0;
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < M; j++) {
        const e = eB[j];
        const c0 = pos(i, j, 0, 0, e);
        const c1 = pos(i, j, 1, 0, e);
        const c2 = pos(i, j, 1, 1, e);
        const c3 = pos(i, j, 0, 1, e);
        const p0 = proyectar(c0, cam, w, h);
        const p1 = proyectar(c1, cam, w, h);
        const p2 = proyectar(c2, cam, w, h);
        const p3 = proyectar(c3, cam, w, h);
        if (!p0.visible || !p1.visible || !p2.visible || !p3.visible) continue;
        const nc = aCamara(normal(c0, c1, c2, c3), cam);
        let lam = nc.x * LUZ.x + nc.y * LUZ.y + nc.z * LUZ.z;
        if (lam < 0) lam = 0;
        const luz = 0.3 + 0.7 * Math.pow(lam, 0.8);
        const z = (p0.z + p1.z + p2.z + p3.z) / 4;
        cola.push({
          a: p0, b: p1, c: p2, d: p3, z: z, j: j,
          estrato: BANDA_ESTRATO[j],
          luzq: Math.round(luz * 13),
          nbq: Math.round(nieblaPorZ(z, cam) * 7),
        });
      }
    }
    cola.sort(function (p, q) { return q.z - p.z; });

    g.lineJoin = 'round';
    for (let k = 0; k < cola.length; k++) {
      const q = cola[k];
      const col = tono(q.estrato, eQ[q.j], q.luzq, q.nbq);
      g.beginPath();
      g.moveTo(q.a.x, q.a.y);
      g.lineTo(q.b.x, q.b.y);
      g.lineTo(q.c.x, q.c.y);
      g.lineTo(q.d.x, q.d.y);
      g.closePath();
      g.fillStyle = col;
      g.strokeStyle = col;      // sella la costura entre parcelas contiguas
      g.lineWidth = 0.9;
      g.fill();
      g.stroke();
      if (eB[q.j] > 0.02) {      // la linea del catastro, que antes no existia
        g.strokeStyle = colParcela[q.j];
        g.lineWidth = 1;
        g.stroke();
      }
    }

    // 2. LA COSTA. No se mueve: la tierra se va, la orilla se queda.
    const costa = [];
    for (let k = 0; k <= 72; k++) {
      const a = (k / 72) * TAU;
      const pr = proyectar({ x: Math.cos(a) * R_COSTA, y: 0, z: Math.sin(a) * R_COSTA }, cam, w, h);
      if (pr.visible) costa.push(pr);
    }
    if (costa.length > 2) {
      lineaSuave(g, costa, { tension: 0.5, cerrar: costa.length > 70 });
      g.strokeStyle = Color.alfa(pal.espuma, 0.16 + 0.26 * t);
      g.lineWidth = 1.1;
      g.stroke();
    }

    // De aqui abajo, solo la mitad cercana: lo de detras queda tapado por la
    // cupula y no hay buffer de profundidad que lo resuelva.
    const cerca = function (a) { return Math.sin(a - cam.rotY) > -0.12; };

    // 3. LAS LINDES ENTRE CUNAS, en el color de la isla de la seccion.
    const alLinde = 0.1 + 0.5 * (1 - t);
    if (alLinde > 0.03) {
      g.strokeStyle = Color.alfa(pal.isla, alLinde);
      g.lineWidth = 1.2;
      for (let i = 0; i < N; i++) {
        const a = i * PASO_A;
        if (!cerca(a)) continue;
        const pts = [];
        for (let k = 0; k <= 12; k++) {
          const r = R_MIN + (R_MAR - R_MIN) * (k / 12);
          const pr = proyectar({ x: Math.cos(a) * r, y: altura(r), z: Math.sin(a) * r }, cam, w, h);
          if (pr.visible) pts.push(pr);
        }
        if (pts.length > 1) { lineaSuave(g, pts, { tension: 0.5 }); g.stroke(); }
      }
    }

    // 4. EL KAHAWAI, que cruza todas las zonas. Al fracturar, se parte: cada
    //    tramo viaja con su parcela y el rio deja de ser uno.
    for (let i = 0; i < N; i++) {
      if (!cerca(anguloDe(i, 0.5))) continue;
      for (let j = 1; j <= 6; j++) {
        const pts = [];
        for (let k = 0; k <= 4; k++) {
          const v = k / 4;
          const r = radioDe(j, v);
          const u = 0.5 + 0.16 * Math.sin(r * 8.5 + i * 1.7);
          const P = pos(i, j, u, v, eB[j]);
          const pr = proyectar({ x: P.x, y: P.y + 0.008, z: P.z }, cam, w, h);
          if (pr.visible) pts.push(pr);
        }
        if (pts.length < 2) continue;
        lineaSuave(g, pts, { tension: 0.5 });
        g.strokeStyle = colKahawai[j];
        g.lineWidth = 1.7;
        g.stroke();
      }
    }

    // 5. LOS AHU. El cairn con la figura del puaʻa que fijaba la linde.
    const alAhu = 0.8 * (1 - t);
    if (alAhu > 0.04) {
      g.fillStyle = Color.alfa(pal.tintaSuave, alAhu);
      for (let i = 0; i < N; i++) {
        const a = i * PASO_A;
        if (!cerca(a)) continue;
        const pr = proyectar({ x: Math.cos(a) * 0.985, y: 0.004, z: Math.sin(a) * 0.985 }, cam, w, h);
        if (!pr.visible) continue;
        const b = Math.max(2.2, pr.escala * 0.02);
        g.beginPath();
        g.moveTo(pr.x - b, pr.y);
        g.lineTo(pr.x + b, pr.y);
        g.lineTo(pr.x, pr.y - b * 1.6);
        g.closePath();
        g.fill();
        g.beginPath();
        g.arc(pr.x, pr.y - b * 2.3, b * 0.42, 0, TAU);
        g.fill();
      }
    }

    // 6. LO QUE HABIA DENTRO. Solo con sitio, y solo antes de la fractura.
    const alEl = Math.max(0, 1 - t * 1.8);
    if (w >= 640 && alEl > 0.05 && Array.isArray(A.elementos)) {
      const colEl = Color.alfa(pal.tintaSuave, alEl * 0.9);
      const colPunto = Color.alfa(pal.espuma, alEl * 0.8);
      for (let k = 0; k < A.elementos.length && k < SITIOS.length; k++) {
        const s = SITIOS[k];
        const a = cam.rotY + Math.PI / 2 + s.da;
        const pr = proyectar(
          { x: Math.cos(a) * s.r, y: altura(s.r) + 0.012, z: Math.sin(a) * s.r }, cam, w, h);
        if (!pr.visible) continue;
        g.fillStyle = colPunto;
        g.beginPath();
        g.arc(pr.x, pr.y, 2.4, 0, TAU);
        g.fill();
        const derecha = Math.cos(s.da) >= 0;
        texto(g, A.elementos[k].haw || '', pr.x + (derecha ? 7 : -7), pr.y + 3.5, {
          tam: 11, peso: 500, color: colEl, alinear: derecha ? 'left' : 'right', fuente: pal.fuente,
        });
      }
    }

    // 7. LOS NOMBRES DE LAS FRANJAS, que se apagan uno a uno de mauka a makai.
    if (w >= 520 && estratos.length) {
      const marcas = [];
      for (let k = 0; k < estratos.length; k++) {
        const al = Math.max(0, 1 - eB[BANDA_REP[k]] * 1.6);
        if (al < 0.04) continue;
        const r = ANCLA_ESTRATO[k];
        const a = cam.rotY + Math.PI / 2 - 0.42;
        const pr = proyectar(
          { x: Math.cos(a) * r, y: altura(r) + 0.02, z: Math.sin(a) * r }, cam, w, h);
        if (!pr.visible) continue;
        marcas.push({ x: pr.x, y: pr.y, al: al, k: k, texto: estratos[k].haw || '' });
      }
      marcas.sort(function (p, q) { return p.y - q.y; });
      for (let k = 1; k < marcas.length; k++) {           // desapilado simple
        const min = marcas[k - 1].y + 19;
        if (marcas[k].y < min) marcas[k].y = min;
      }
      g.font = '600 12px ' + pal.fuente;
      const bordeDer = w - 10;
      for (let k = 0; k < marcas.length; k++) {
        const m = marcas[k];
        const an = g.measureText(m.texto).width;
        const xT = bordeDer - an;
        g.strokeStyle = Color.alfa(pal.tintaTenue, m.al * 0.45);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(m.x, m.y);
        g.lineTo(xT - 7, m.y);
        g.stroke();
        g.fillStyle = Color.alfa(pal.lava0, m.al * 0.72);
        g.fillRect(xT - 4, m.y - 10, an + 8, 17);
        texto(g, m.texto, xT, m.y + 3.5, {
          tam: 12, peso: 600, fuente: pal.fuente,
          color: Color.alfa(Color.mezcla(pal.banda[m.k], pal.tinta, 0.5), m.al),
        });
      }
    }

    // 8. MAUKA Y MAKAI: la definicion del ahupuaʻa, dibujada.
    const alEje = 0.85 * (1 - t);
    if (alEje > 0.05) {
      const col = Color.alfa(pal.tintaTenue, alEje);
      if (I.ejeMauka) {
        const pr = proyectar({ x: 0, y: ALTURA + 0.02, z: 0 }, cam, w, h);
        if (pr.visible) {
          texto(g, I.ejeMauka, pr.x, pr.y - 10, {
            tam: 11, peso: 500, color: col, alinear: 'center', fuente: pal.fuente,
          });
        }
      }
      if (I.ejeMakai) {
        const a = cam.rotY + Math.PI / 2;
        const r = R_MAR * 0.99;
        const pr = proyectar(
          { x: Math.cos(a) * r, y: altura(r), z: Math.sin(a) * r }, cam, w, h);
        if (pr.visible) {
          texto(g, I.ejeMakai, pr.x, pr.y + 16, {
            tam: 11, peso: 500, color: col, alinear: 'center', fuente: pal.fuente,
          });
        }
      }
    }

    // Aviso a lectores de pantalla en los dos extremos, y solo ahi.
    if (t > 0.92 && dicho !== 'fractura') {
      dicho = 'fractura';
      if (F.rotulo) anuncia(F.anio ? F.rotulo + ' · ' + F.anio : F.rotulo);
    } else if (t < 0.04 && dicho !== 'base') {
      dicho = 'base';
      if (A.termino) anuncia(A.termino);
    }
  }

  /* -------------------------------------------------------------------------
     4.7 EL BUCLE  ·  solo repinta si algo cambio
     ------------------------------------------------------------------------- */

  if (typeof C.raf === 'function') {
    bucle = C.raf(function (_tiempo, dt) {
      if (muerto) return;
      if (!muelle.enReposo) { muelle.paso(dt || 16); sucio = true; }
      if (sucio) { sucio = false; pintar(); }
    });
  }

  function alCambiarTokens() {
    leerPaleta();
    sucio = true;
    if (!bucle) pintar();
  }
  window.addEventListener('visor:tokens', alCambiarTokens);

  // Primer pintado. Si prepararCanvas aun no ha medido, su aviso lo repetira.
  pintar();
  suscribirProgreso();   // ya con todo declarado: ver la nota del apartado 4.5

  /* -------------------------------------------------------------------------
     4.8 DESTRUIR
     ------------------------------------------------------------------------- */

  return {
    destruir: function () {
      muerto = true;
      cancelarRetorno();
      rango.removeEventListener('input', alEntrada);
      rango.removeEventListener('pointerdown', alBajarTirador);
      rango.removeEventListener('keydown', alTeclaTirador);
      rango.removeEventListener('keyup', soltar);
      rango.removeEventListener('blur', soltar);
      window.removeEventListener('pointerup', soltar);
      window.removeEventListener('pointercancel', soltar);
      window.removeEventListener('visor:tokens', alCambiarTokens);
      if (typeof desProgreso === 'function') desProgreso();
      if (typeof bucle === 'function') bucle();
      desactivarOrbita();
      lienzo.destruir();
      cacheTono.clear();
      cola.length = 0;
      if (raiz.parentNode) raiz.parentNode.removeChild(raiz);
    },
  };
}

/* ---------------------------------------------------------------------------
   Tokens de los cuatro estratos, en el orden del dossier (mauka a makai).
   Son los colores de paisaje de 00-tokens.css, que existen justamente para
   esto; no se mezcla nada ni se inventa un quinto.
   La constante se declara una sola vez, arriba del archivo: repetirla aqui
   hacia que el modulo ni siquiera se parsease.
   --------------------------------------------------------------------------- */
