// =============================================================================
// js/escenas/esc-alternativa.js
// -----------------------------------------------------------------------------
// LA ESCENA DE LAS TRES ALTERNATIVAS. Vale 15 de los 30 puntos de la rubrica.
// Una sola escena parametrizada que dibuja las secciones 10 (Hāʻena), 11
// (Kanaloa Kahoʻolawe) y 12 (Molokaʻi) con la MISMA estructura, para que el
// evaluador marque su casilla en el mismo sitio las tres veces.
//
// ORDEN DE PRIORIDADES, en este orden y sin negociar:
//   1. LA FICHA: cuatro bloques rotulados WHO / WHERE / HOW / WHY IT IS AN
//      ALTERNATIVE, en ese orden, visibles SIN UN CLIC, con la MISMA altura de
//      caja en las tres secciones. Si algo tiene que caerse, se cae lo demas.
//   2. El mapa esquematico de la geometria propia de cada caso.
//   3. La cronologia de hitos fechados, que se encienden en orden.
//   4. Las cifras grandes.
//   5. La frase de vinculo con su iniciativa nombrada y fechada.
//
// REGLAS DEL CONTRATO QUE ESTE ARCHIVO CUMPLE
//   - Cero dependencias externas. Solo js/lib del propio visor.
//   - Ni un hex literal: todo color sale de ctx.token(...) o de var(--x).
//   - Ni una frase escrita aqui dentro: TODO el texto visible sale de `datos`.
//     Las unicas cadenas de este archivo son los ROTULOS estructurales de la
//     rubrica (WHO / WHERE / HOW / WHY...), que son los nombres de las casillas
//     que puntua el evaluador y no contenido sobre Hawaiʻi; y aun esos se
//     pueden sobreescribir desde datos.escenaDatos.rotulos.
//   - ctx.reducido = true pinta el ESTADO FINAL, sin un solo movimiento.
//   - Nunca requestAnimationFrame: siempre ctx.raf. Nunca setInterval.
//   - Canvas con devicePixelRatio y ResizeObserver (lo da prepararCanvas).
//   - Canvas con aria-hidden; todo dato del canvas esta TAMBIEN en texto.
//   - 375 px sin scroll horizontal.
//
// NOTA DE DATOS (regla antiinvencion): este archivo no contiene ni una cifra,
// ni una fecha, ni un nombre propio. Los numeros que se animan (0 -> 200 lotes,
// 0 -> N anios) son interpolaciones hacia un valor que esta en `datos`.
// =============================================================================

import { token, alfa, mezcla, claveIsla, esIsla } from '../lib/color.js';
import { prepararCanvas, texto as dibujarTexto, lineaSuave, brillo, flecha } from '../lib/dibujo.js';
import { facil, interpolar } from '../lib/animacion.js';

export const meta = { id: 'alternativa', necesita: ['canvas'] };

/* ===========================================================================
   1. ROTULOS ESTRUCTURALES
   ---------------------------------------------------------------------------
   Son los nombres de las casillas de la rubrica, no contenido. Van en ingles
   porque el visor se evalua en ingles. datos.escenaDatos.rotulos los
   sobreescribe entero si el equipo de contenido los quiere en otro sitio.
   =========================================================================== */

const ROTULOS = {
  who: 'Who',
  where: 'Where',
  how: 'How',
  why: 'Why it is an alternative',
  mapa: 'Where it happens',
  leyenda: 'What the map shows',
  cifras: 'The figures',
  cronologia: 'Dated milestones',
  vinculo: 'How it links to other initiatives'
};

/* ===========================================================================
   2. PARAMETROS POR CASO
   ---------------------------------------------------------------------------
   Lo unico que diferencia a las tres secciones. No hay texto aqui: solo el
   gesto de la animacion y, cuando hace falta, INDICES a datos (nunca copias).
     gesto 'ascenso'  Hāʻena: la norma se escribe sobre el agua y SUBE hacia la
                      administracion, donde recibe un sello con su fecha. En el
                      resto del visor la norma baja; aqui sube. Es la tesis.
     gesto 'espera'   Kahoʻolawe: la barra de hitos se detiene en una casilla
                      vacia, y dentro corre el contador que no para.
     gesto 'fantasma' Molokaʻi: la subdivision se dibuja lote a lote y despues
                      se borra en orden inverso. Lo unico que el visor
                      construye para deshacerlo, porque eso es lo que paso.
     selloCrono       Indice en escenaDatos.cronologia del hito cuya fecha
                      recibe el sello. Si el array cambia, se degrada al ultimo
                      hito disponible (ver elegirSello).
     areaFantasma     id del area de geometria.areas que se lotea.
     cifraFantasma    Indice en datos.cifras del numero que sube (los lotes).
     cifraRelevo      Indice en datos.cifras del numero que lo SUSTITUYE
                      cuando la subdivision se borra. No cuenta megavatios.
   =========================================================================== */

const CASOS = {
  haena: { gesto: 'ascenso', selloCrono: 4 },
  kahoolawe: { gesto: 'espera' },
  molokai: { gesto: 'fantasma', areaFantasma: 'laau-point', cifraFantasma: 0, cifraRelevo: 1 }
};

const CASO_POR_DEFECTO = { gesto: 'ninguno' };

// Radio en px por calibre de punto. 3 es el punto que carga el argumento.
const CALIBRES = { 1: 3.4, 2: 4.8, 3: 6.6 };

// Duracion total del gesto de cada caso, en ms. Una sola curva para todo.
const DUR_GESTO = { ascenso: 4200, espera: 3200, fantasma: 7600, ninguno: 1200 };

/* ===========================================================================
   3. CSS DE LA ESCENA
   ---------------------------------------------------------------------------
   Se inyecta una sola vez por documento. Ni un color literal: todo var(--x).
   --alt-isla y --alt-isla-d las fija montar() segun la isla de la seccion.
   =========================================================================== */

const ID_ESTILO = 'estilo-esc-alternativa';

const CSS = `
.alt {
  --alt-isla: var(--acento);
  --alt-isla-d: var(--acento);
  --alt-caja: 0px;
  display: grid;
  gap: var(--e-6);
  color: var(--tinta);
  font-family: var(--fuente-texto);
  container-type: inline-size;
}

/* --- 1. LA FICHA. Lo primero, sin un clic, misma altura las tres veces. --- */

.alt-ficha {
  display: grid;
  grid-template-columns: 1fr;
  grid-auto-rows: 1fr;      /* iguala las filas entre si: una fila nunca queda
                               mas corta que otra dentro de la misma seccion */
  gap: var(--e-3);
  margin: 0;
  padding: 0;
}

.alt-campo {
  display: flex;
  flex-direction: column;
  gap: var(--e-2);
  min-height: var(--alt-caja);
  margin: 0;
  padding: var(--e-4);
  background: var(--lava-2);
  border: 1px solid var(--borde);
  border-top: 2px solid var(--alt-isla);
  border-radius: var(--r-m);
  box-shadow: var(--sombra-s);
}

.alt-rotulo {
  display: flex;
  align-items: baseline;
  gap: var(--e-2);
  margin: 0;
  font-family: var(--fuente-texto);
  font-size: var(--t-xs);
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--alt-isla);
}

.alt-rotulo .alt-orden {
  flex: 0 0 auto;
  width: 1.45em;
  height: 1.45em;
  display: grid;
  place-items: center;
  border: 1px solid var(--alt-isla-d);
  border-radius: 50%;
  font-size: 0.86em;
  letter-spacing: 0;
  color: var(--tinta-suave);
}

.alt-texto {
  margin: 0;
  font-size: var(--t-s);
  line-height: 1.55;
  color: var(--tinta-suave);
  text-wrap: pretty;
}

/* --- 2. Mapa y costado --- */

.alt-cuerpo {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--e-5);
  align-items: start;
}

.alt-mapa {
  margin: 0;
  display: grid;
  gap: var(--e-3);
}

.alt-lienzo {
  position: relative;
  height: clamp(272px, 44vh, 440px);
  background: var(--lava-1);
  border: 1px solid var(--borde);
  border-radius: var(--r-m);
  overflow: hidden;
}

.alt-pie {
  margin: 0;
  font-size: var(--t-xs);
  line-height: 1.5;
  color: var(--tinta-tenue);
  text-wrap: pretty;
}

.alt-lado {
  display: grid;
  gap: var(--e-5);
  min-width: 0;
}

.alt-bloque > h3,
.alt-crono > h3,
.alt-vinculo > h3 {
  margin: 0 0 var(--e-3) 0;
  font-family: var(--fuente-texto);
  font-size: var(--t-xs);
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--tinta-tenue);
}

.alt-leyenda {
  display: grid;
  gap: var(--e-1);
  margin: 0;
  padding: 0;
  list-style: none;
}

.alt-llave {
  display: flex;
  gap: var(--e-2);
  width: 100%;
  padding: var(--e-2);
  background: none;
  border: 1px solid transparent;
  border-radius: var(--r-s);
  font: inherit;
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition: background var(--dur-rapida) var(--curva),
              border-color var(--dur-rapida) var(--curva);
}

.alt-llave:hover,
.alt-llave[aria-pressed="true"] {
  background: var(--lava-3);
  border-color: var(--borde);
}

.alt-muestra {
  flex: 0 0 auto;
  width: 14px;
  height: 14px;
  margin-top: 0.2em;
  border-radius: 3px;
  background: var(--alt-isla-d);
  border: 1px solid var(--alt-isla);
}

.alt-muestra[data-relleno="punteado"] { background: none; border-style: dashed; }
.alt-muestra[data-relleno="rayado"] {
  background: repeating-linear-gradient(135deg,
    var(--alerta) 0 2px, transparent 2px 5px);
  border-color: var(--alerta);
}
.alt-muestra[data-relleno="solido"] { background: var(--alt-isla); }
.alt-muestra[data-estado="nunca-construido"] {
  background: none;
  border-color: var(--isla-kahoolawe);
  border-style: dashed;
}
.alt-muestra[data-estado="cerrado"] { background: none; border-color: var(--alerta); }
.alt-muestra[data-estado="pendiente"] { background: none; border-color: var(--tinta-tenue); border-style: dashed; }
.alt-muestra[data-calibre] { border-radius: 50%; }

.alt-llave b {
  display: block;
  font-size: var(--t-s);
  font-weight: 600;
  color: var(--tinta);
}

.alt-llave span {
  display: block;
  font-size: var(--t-xs);
  line-height: 1.45;
  color: var(--tinta-tenue);
}

/* --- Mosaico (solo donde los datos lo traen) --- */

.alt-mosaico { display: grid; gap: var(--e-2); }

.alt-barra {
  display: flex;
  height: 14px;
  border-radius: var(--r-s);
  overflow: hidden;
  background: var(--lava-3);
  border: 1px solid var(--borde);
}

.alt-barra i { display: block; height: 100%; }
.alt-barra i[data-clase="cuatro-pies"] { background: var(--alt-isla); }
.alt-barra i[data-clase="superficie"] { background: var(--alt-isla-d); }
.alt-barra i[data-clase="sin-limpiar"] {
  background: repeating-linear-gradient(135deg,
    var(--alerta) 0 3px, transparent 3px 7px);
}

.alt-mosaico ul { margin: 0; padding: 0; list-style: none; display: grid; gap: var(--e-1); }
.alt-mosaico li { display: flex; gap: var(--e-2); font-size: var(--t-xs); line-height: 1.45; color: var(--tinta-suave); }
.alt-mosaico li b { color: var(--tinta); font-variant-numeric: tabular-nums; white-space: nowrap; }

/* --- 4. Cifras grandes --- */

.alt-cifras { display: grid; gap: var(--e-4); margin: 0; padding: 0; }
.alt-cifra { margin: 0; display: grid; gap: var(--e-1); }

.alt-cifra dt {
  font-family: var(--fuente-dato);
  font-size: var(--t-2xl);
  font-weight: 600;
  line-height: 1;
  font-variant-numeric: tabular-nums;
  color: var(--alt-isla);
}

.alt-cifra dt small {
  display: block;
  margin-top: var(--e-1);
  font-size: var(--t-xs);
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--tinta-tenue);
}

.alt-cifra dd {
  margin: 0;
  font-size: var(--t-xs);
  line-height: 1.5;
  color: var(--tinta-suave);
  text-wrap: pretty;
}

/* --- 3. Cronologia: barra vertical con el hueco entre anios a escala --- */

.alt-rail { margin: 0; padding: 0; list-style: none; position: relative; }

.alt-rail::before {
  content: "";
  position: absolute;
  left: 5px;
  top: 0.55em;
  bottom: 1.8em;
  width: 1px;
  background: linear-gradient(to bottom, var(--alt-isla-d), var(--borde));
}

.alt-hito {
  position: relative;
  padding-left: var(--e-5);
  opacity: 0.34;
  transition: opacity var(--dur-media) var(--curva);
}

.alt-hito[data-vivo="si"] { opacity: 1; }

.alt-hito::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.45em;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--lava-1);
  border: 1.5px solid var(--alt-isla);
  box-sizing: border-box;
  transition: background var(--dur-media) var(--curva),
              box-shadow var(--dur-media) var(--curva);
}

.alt-hito[data-vivo="si"]::before {
  background: var(--alt-isla);
  box-shadow: 0 0 0 4px var(--lava-1), 0 0 12px 0 var(--alt-isla-d);
}

.alt-hito[data-clase="perdida"]::before { border-color: var(--alerta); }
.alt-hito[data-clase="perdida"][data-vivo="si"]::before { background: var(--alerta); }
.alt-hito[data-clase="clima"]::before { border-color: var(--acento); }
.alt-hito[data-clase="clima"][data-vivo="si"]::before { background: var(--acento); }
.alt-hito[data-fechado="no"]::before { border-style: dashed; background: var(--lava-1); }
.alt-hito[data-fechado="no"][data-vivo="si"]::before { background: none; }

.alt-fecha {
  display: block;
  font-family: var(--fuente-dato);
  font-size: var(--t-xs);
  font-weight: 600;
  letter-spacing: 0.06em;
  font-variant-numeric: tabular-nums;
  color: var(--tinta-tenue);
}

.alt-hito[data-vivo="si"] .alt-fecha { color: var(--alt-isla); }

.alt-hito p {
  margin: var(--e-1) 0 0 0;
  font-size: var(--t-s);
  line-height: 1.55;
  color: var(--tinta-suave);
  text-wrap: pretty;
}

/* La casilla vacia: el hito que no tiene fecha porque no ha ocurrido. */

.alt-espera {
  margin: var(--e-4) 0 0 0;
  padding: var(--e-4);
  margin-left: var(--e-5);
  border: 1.5px dashed var(--tinta-tenue);
  border-radius: var(--r-m);
  display: grid;
  gap: var(--e-2);
}

.alt-espera > p {
  margin: 0;
  font-size: var(--t-s);
  line-height: 1.55;
  color: var(--tinta);
  text-wrap: pretty;
}

.alt-contador { display: grid; gap: var(--e-1); }

.alt-contador b {
  font-family: var(--fuente-dato);
  font-size: var(--t-3xl);
  font-weight: 600;
  line-height: 0.95;
  font-variant-numeric: tabular-nums;
  color: var(--alt-isla);
}

.alt-contador small {
  font-size: var(--t-xs);
  line-height: 1.5;
  color: var(--tinta-tenue);
  text-wrap: pretty;
}

/* El unico movimiento perpetuo del visor: no imprime ningun digito que la
   fuente no sostenga, solo dice que el reloj sigue corriendo. */
.alt-latido {
  height: 2px;
  border-radius: 2px;
  background: var(--lava-4);
  overflow: hidden;
}

.alt-latido i {
  display: block;
  width: 32%;
  height: 100%;
  background: var(--alt-isla);
  animation: alt-corre 3400ms linear infinite;
}

@keyframes alt-corre {
  from { transform: translateX(-110%); }
  to { transform: translateX(330%); }
}

.alt[data-reducido="si"] .alt-latido i { animation: none; transform: none; width: 100%; }

/* --- 5. El vinculo. Vale 0,5 puntos y casi todo el mundo lo deja en blanco. --- */

.alt-vinculo {
  padding: var(--e-5);
  background: var(--lava-2);
  border: 1px solid var(--borde);
  border-left: 3px solid var(--alt-isla);
  border-radius: var(--r-m);
}

.alt-vinculo > p {
  margin: 0;
  font-size: var(--t-m);
  line-height: 1.68;
  color: var(--tinta);
  text-wrap: pretty;
}

.alt-vinculo > p strong { color: var(--alt-isla); font-weight: 600; }

.alt-iniciativas {
  margin: var(--e-4) 0 0 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: var(--e-2);
}

.alt-iniciativas li {
  position: relative;
  padding-left: var(--e-4);
  font-size: var(--t-s);
  line-height: 1.55;
  color: var(--tinta-suave);
  text-wrap: pretty;
}

.alt-iniciativas li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.62em;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--alt-isla);
}

/* --- Ensanchado. El salto a cuatro columnas es el que ve el evaluador: ahi
       las cuatro cajas de la ficha reservan la MISMA altura en 10, 11 y 12. --- */

@container (min-width: 640px) {
  .alt-ficha { grid-template-columns: 1fr 1fr; }
  .alt-rotulo { min-height: 2.5em; align-items: flex-start; }
  .alt-cifras { grid-template-columns: 1fr 1fr 1fr; gap: var(--e-4); }
}

@container (min-width: 900px) {
  .alt-cuerpo { grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); }
  .alt-cifras { grid-template-columns: 1fr; }
}

/* EL SALTO QUE IMPORTA. A partir de aqui las cuatro casillas van en una sola
   fila y reservan 31rem: medido, es mas que la caja mas alta de las tres
   secciones en todo el rango de anchos de esta franja, de modo que WHO /
   WHERE / HOW / WHY tienen EXACTAMENTE la misma altura en 10, 11 y 12. */
@container (min-width: 1040px) {
  .alt-ficha { grid-template-columns: repeat(4, minmax(0, 1fr)); --alt-caja: 31rem; }
}

/* Reserva para navegadores sin container queries: las mismas reglas por
   ancho de ventana, que es lo que teniamos antes de @container. */
@supports not (container-type: inline-size) {
  @media (min-width: 680px) {
    .alt-ficha { grid-template-columns: 1fr 1fr; }
    .alt-cifras { grid-template-columns: 1fr 1fr 1fr; }
  }
  @media (min-width: 960px) {
    .alt-cuerpo { grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); }
    .alt-cifras { grid-template-columns: 1fr; }
  }
  @media (min-width: 1100px) {
    .alt-ficha { grid-template-columns: repeat(4, minmax(0, 1fr)); --alt-caja: 31rem; }
  }
}
`;

function asegurarEstilo() {
  if (document.getElementById(ID_ESTILO)) return;
  const e = document.createElement('style');
  e.id = ID_ESTILO;
  e.textContent = CSS;
  document.head.appendChild(e);
}

/* ===========================================================================
   4. UTILIDADES DE TEXTO Y DOM
   =========================================================================== */

function crear(etiqueta, clase, padre) {
  const e = document.createElement(etiqueta);
  if (clase) e.className = clase;
  if (padre) padre.appendChild(e);
  return e;
}

function escapar(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Los redactores escriben **negrita** y marcan sus fuentes con [[clave]].
// Aqui la negrita se respeta y las claves de fuente NO se imprimen: viven en
// contenido/fuentes.js y las pinta el aparato de notas de la seccion.
function enriquecer(s) {
  return escapar(s)
    .replace(/\[\[[^\]]*\]\]/g, '')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\s+([.,;:])/g, '$1')
    .trim();
}

function textoLlano(s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/\[\[[^\]]*\]\]/g, '').replace(/\*\*/g, '').trim();
}

// '10 %' -> 10 · '~65 %' -> 65 · null -> 0. No inventa: si no hay numero, 0.
function numeroDe(s) {
  if (s === null || s === undefined) return 0;
  const m = String(s).match(/-?\d+(?:[.,]\d+)?/);
  return m ? parseFloat(m[0].replace(',', '.')) : 0;
}

function anioDe(e) {
  const n = parseInt(String(e && e.anio ? e.anio : ''), 10);
  return Number.isFinite(n) ? n : null;
}

/* ===========================================================================
   5. GEOMETRIA
   ---------------------------------------------------------------------------
   Las coordenadas de datos son NORMALIZADAS 0..1 en un cuadrado unidad, x a la
   derecha, y hacia ABAJO. Aqui se ajustan al marco con escala UNIFORME, para
   que un esquema no se deforme al cambiar la caja.
   =========================================================================== */

function reunirPuntos(g) {
  const todos = [];
  const mete = (par) => {
    if (Array.isArray(par) && par.length >= 2 &&
        Number.isFinite(+par[0]) && Number.isFinite(+par[1])) {
      todos.push([+par[0], +par[1]]);
    }
  };
  (g.costa || []).forEach(mete);
  (g.areas || []).forEach((a) => (a.anillo || []).forEach(mete));
  (g.puntos || []).forEach((p) => mete(p.xy));
  return todos;
}

function calcularMarco(g, w, h, relleno) {
  const pts = reunirPuntos(g);
  const extra = g.anillo && Number.isFinite(+g.anillo.offset) ? +g.anillo.offset : 0;
  if (!pts.length) return { ox: 0, oy: 0, esc: Math.min(w, h), w: w, h: h };

  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of pts) {
    if (p[0] < x0) x0 = p[0];
    if (p[0] > x1) x1 = p[0];
    if (p[1] < y0) y0 = p[1];
    if (p[1] > y1) y1 = p[1];
  }
  x0 -= extra; y0 -= extra; x1 += extra; y1 += extra;

  const bw = Math.max(0.001, x1 - x0);
  const bh = Math.max(0.001, y1 - y0);
  const esc = Math.min((w - relleno * 2) / bw, (h - relleno * 2) / bh);
  return {
    ox: (w - bw * esc) / 2 - x0 * esc,
    oy: (h - bh * esc) / 2 - y0 * esc,
    esc: esc, w: w, h: h
  };
}

function proyectar(par, marco) {
  return { x: marco.ox + par[0] * marco.esc, y: marco.oy + par[1] * marco.esc };
}

function proyectarLista(lista, marco) {
  return (lista || []).map((p) => proyectar(p, marco));
}

// Desplaza un poligono cerrado hacia FUERA por la normal de cada vertice.
// Para el anillo de dos millas de la reserva de Kahoʻolawe.
function dilatar(pts, d) {
  const n = pts.length;
  if (n < 3) return pts.slice();
  let area2 = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    area2 += a.x * b.y - b.x * a.y;
  }
  const signo = area2 > 0 ? 1 : -1;
  const normal = (a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y;
    const l = Math.hypot(dx, dy) || 1;
    return { x: (dy / l) * signo, y: (-dx / l) * signo };
  };
  const fuera = [];
  for (let i = 0; i < n; i++) {
    const n1 = normal(pts[(i - 1 + n) % n], pts[i]);
    const n2 = normal(pts[i], pts[(i + 1) % n]);
    let nx = n1.x + n2.x, ny = n1.y + n2.y;
    const l = Math.hypot(nx, ny) || 1;
    nx /= l; ny /= l;
    fuera.push({ x: pts[i].x + nx * d, y: pts[i].y + ny * d });
  }
  return fuera;
}

// Traza una polilinea solo hasta la fraccion p: es el gesto de "escribiendose".
function trazarParcial(ctx, pts, p, cerrar) {
  if (!pts || pts.length < 2) return null;
  const lista = cerrar ? pts.concat([pts[0]]) : pts;
  const largos = [];
  let total = 0;
  for (let i = 1; i < lista.length; i++) {
    const l = Math.hypot(lista[i].x - lista[i - 1].x, lista[i].y - lista[i - 1].y);
    largos.push(l); total += l;
  }
  const meta = total * Math.max(0, Math.min(1, p));
  let recorrido = 0;
  ctx.beginPath();
  ctx.moveTo(lista[0].x, lista[0].y);
  let cabeza = lista[0];
  for (let i = 1; i < lista.length; i++) {
    const l = largos[i - 1];
    if (recorrido + l <= meta) {
      ctx.lineTo(lista[i].x, lista[i].y);
      cabeza = lista[i];
      recorrido += l;
    } else {
      const t = l > 0 ? (meta - recorrido) / l : 0;
      cabeza = {
        x: lista[i - 1].x + (lista[i].x - lista[i - 1].x) * t,
        y: lista[i - 1].y + (lista[i].y - lista[i - 1].y) * t
      };
      ctx.lineTo(cabeza.x, cabeza.y);
      break;
    }
  }
  return cabeza;
}

function dentro(pt, poligono) {
  let adentro = false;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const xi = poligono[i].x, yi = poligono[i].y;
    const xj = poligono[j].x, yj = poligono[j].y;
    if (((yi > pt.y) !== (yj > pt.y)) &&
        (pt.x < ((xj - xi) * (pt.y - yi)) / ((yj - yi) || 1e-9) + xi)) {
      adentro = !adentro;
    }
  }
  return adentro;
}

// Rejilla de celdas dentro de un poligono, suficientes para `cuantos` lotes.
// Orden de lectura, como un plano de parcelacion: fila a fila.
function lotear(poligono, cuantos) {
  if (!poligono || poligono.length < 3 || !(cuantos > 0)) return { celdas: [], lado: 0 };
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const p of poligono) {
    x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x);
    y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
  }
  const bw = x1 - x0, bh = y1 - y0;
  if (!(bw > 0 && bh > 0)) return { celdas: [], lado: 0 };

  let lado = Math.sqrt((bw * bh) / cuantos) * 0.92;
  let mejor = { celdas: [], lado: lado };
  for (let intento = 0; intento < 26; intento++) {
    const celdas = [];
    for (let y = y0 + lado / 2; y <= y1; y += lado) {
      for (let x = x0 + lado / 2; x <= x1; x += lado) {
        if (dentro({ x: x, y: y }, poligono)) celdas.push({ x: x, y: y });
      }
    }
    mejor = { celdas: celdas, lado: lado };
    if (celdas.length >= cuantos) break;
    lado *= 0.93;
  }
  mejor.celdas.sort((a, b) => (a.y - b.y) || (a.x - b.x));
  if (mejor.celdas.length > cuantos) mejor.celdas = mejor.celdas.slice(0, cuantos);
  return mejor;
}

/* ===========================================================================
   6. MONTAR
   =========================================================================== */

export function montar(el, datos, ctx) {
  asegurarEstilo();

  const d = datos || {};
  const ed = d.escenaDatos || {};
  const g = ed.geometria || {};
  const conf = Object.assign({}, CASO_POR_DEFECTO, CASOS[d.id] || {});
  const rot = Object.assign({}, ROTULOS, ed.rotulos || {});
  const reducido = !!(ctx && ctx.reducido);
  const anuncia = (ctx && typeof ctx.anuncia === 'function') ? ctx.anuncia : function () {};

  // Todo lo que hay que cancelar en destruir(). Se declara aqui arriba porque
  // el contador de la casilla vacia se registra mientras se construye el DOM.
  const cancelables = [];

  // --- Color de la seccion. El NOMBRE del token sale de la isla; aqui no hay
  //     ni un valor de color. Si la isla no se reconoce, monocromo de --acento.
  const isla = (ctx && ctx.isla) || claveIsla(d.isla) || claveIsla(g.isla);
  const hayIsla = !!(isla && esIsla(isla));
  const TOK_ISLA = hayIsla ? '--isla-' + isla : '--acento';
  const TOK_ISLA_D = hayIsla ? '--isla-' + isla + '-d' : '--acento';

  const tk = (nombre) => {
    try {
      if (ctx && typeof ctx.token === 'function') return ctx.token(nombre);
    } catch (e) { /* cae al resolutor de la libreria */ }
    return token(nombre);
  };

  // Color de un elemento del esquema segun su estado. El gris de Kahoʻolawe es
  // tambien el color del dato ausente en todo el visor: por eso lo que nunca
  // se construyo se dibuja con el.
  function colorEstado(estado) {
    if (estado === 'cerrado') return tk('--alerta');
    if (estado === 'nunca-construido') return tk('--isla-kahoolawe');
    if (estado === 'pendiente') return tk('--tinta-tenue');
    if (estado === 'proyectado') return tk(TOK_ISLA_D);
    return tk(TOK_ISLA);
  }

  /* -----------------------------------------------------------------------
     6.1  DOM
     ----------------------------------------------------------------------- */

  el.textContent = '';
  const raiz = crear('div', 'alt', el);
  raiz.dataset.caso = d.id || '';
  raiz.dataset.reducido = reducido ? 'si' : 'no';
  raiz.style.setProperty('--alt-isla', 'var(' + TOK_ISLA + ')');
  raiz.style.setProperty('--alt-isla-d', 'var(' + TOK_ISLA_D + ')');

  // ---- 1. LA FICHA. Lo primero del DOM y lo primero en pantalla. ----
  const ficha = d.ficha || {};
  const CAMPOS = ['who', 'where', 'how', 'why'];
  const listaFicha = crear('dl', 'alt-ficha', raiz);
  CAMPOS.forEach((clave, i) => {
    const caja = crear('div', 'alt-campo', listaFicha);
    const dt = crear('dt', 'alt-rotulo', caja);
    const orden = crear('span', 'alt-orden', dt);
    orden.textContent = String(i + 1);
    orden.setAttribute('aria-hidden', 'true');
    dt.appendChild(document.createTextNode(rot[clave]));
    const dd = crear('dd', 'alt-texto', caja);
    dd.innerHTML = enriquecer(ficha[clave]);
  });

  // ---- 2. Mapa + costado ----
  const cuerpo = crear('div', 'alt-cuerpo', raiz);

  const figura = crear('figure', 'alt-mapa', cuerpo);
  const lienzo = crear('div', 'alt-lienzo', figura);
  const pieMapa = crear('figcaption', 'alt-pie', figura);
  const piezas = [textoLlano(g.rotulo)];
  if (g.escala && g.escala.rotulo) piezas.push(textoLlano(g.escala.rotulo));
  pieMapa.textContent = piezas.filter(Boolean).join(' · ');

  const lado = crear('div', 'alt-lado', cuerpo);

  // Leyenda: todo lo que el canvas dibuja, tambien en texto y navegable.
  const items = []
    .concat((g.areas || []).map((a) => ({ tipo: 'area', ref: a })))
    .concat((g.puntos || []).map((p) => ({ tipo: 'punto', ref: p })));

  let resaltado = null;
  const botones = [];

  if (items.length) {
    const bloque = crear('section', 'alt-bloque', lado);
    crear('h3', null, bloque).textContent = rot.leyenda;
    const ul = crear('ul', 'alt-leyenda', bloque);
    items.forEach((it) => {
      const li = crear('li', null, ul);
      const b = crear('button', 'alt-llave', li);
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.dataset.id = it.ref.id || '';
      const m = crear('span', 'alt-muestra', b);
      m.setAttribute('aria-hidden', 'true');
      if (it.tipo === 'area') m.dataset.relleno = it.ref.relleno || 'traslucido';
      else m.dataset.calibre = String(it.ref.calibre || 1);
      m.dataset.estado = it.ref.estado || 'vigente';
      const envoltorio = crear('span', null, b);
      crear('b', null, envoltorio).textContent = textoLlano(it.ref.nombre);
      if (it.ref.nota) crear('span', null, envoltorio).textContent = textoLlano(it.ref.nota);
      botones.push(b);
      b.addEventListener('click', () => {
        const id = it.ref.id || '';
        resaltado = (resaltado === id) ? null : id;
        botones.forEach((o) => o.setAttribute('aria-pressed', o.dataset.id === resaltado ? 'true' : 'false'));
        if (resaltado) anuncia(textoLlano(it.ref.nombre));
        sucio = true;
        pintar();
      });
    });
  }

  // Mosaico, solo si los datos lo traen (hoy, seccion 11).
  if (ed.mosaico && Array.isArray(ed.mosaico.clases) && ed.mosaico.clases.length) {
    const bloque = crear('section', 'alt-bloque', lado);
    crear('h3', null, bloque).textContent = textoLlano(ed.mosaico.rotulo);
    const mos = crear('div', 'alt-mosaico', bloque);
    const barra = crear('div', 'alt-barra', mos);
    barra.setAttribute('aria-hidden', 'true');
    const total = ed.mosaico.clases.reduce((s, c) => s + numeroDe(c.porcentaje), 0) || 100;
    ed.mosaico.clases.forEach((c) => {
      const i = crear('i', null, barra);
      i.dataset.clase = c.id || '';
      i.style.width = ((numeroDe(c.porcentaje) / total) * 100).toFixed(2) + '%';
    });
    const ul = crear('ul', null, mos);
    ed.mosaico.clases.forEach((c) => {
      const li = crear('li', null, ul);
      const b = crear('b', null, li);
      b.textContent = [textoLlano(c.porcentaje), c.acres ? textoLlano(c.acres) : '']
        .filter(Boolean).join(' · ');
      crear('span', null, li).textContent = textoLlano(c.etiqueta);
    });
  }

  // ---- 4. Cifras grandes ----
  const indices = (ed.cifras && Array.isArray(ed.cifras.usar)) ? ed.cifras.usar : [];
  const cifras = indices
    .map((i) => (Array.isArray(d.cifras) ? d.cifras[i] : null))
    .filter(Boolean);

  if (cifras.length) {
    const bloque = crear('section', 'alt-bloque', lado);
    crear('h3', null, bloque).textContent = rot.cifras;
    const dl = crear('dl', 'alt-cifras', bloque);
    cifras.forEach((c) => {
      const grupo = crear('div', 'alt-cifra', dl);
      const dt = crear('dt', null, grupo);
      dt.appendChild(document.createTextNode(textoLlano(c.valor)));
      if (c.unidad) crear('small', null, dt).textContent = textoLlano(c.unidad);
      crear('dd', null, grupo).textContent = textoLlano(c.etiqueta);
    });
  }

  // ---- 3. Cronologia. Hitos fechados que se encienden en orden, con el hueco
  //         entre anios a escala: asi la espera larga SE VE.
  const crono = Array.isArray(ed.cronologia) ? ed.cronologia : [];
  const fechados = crono.filter((e) => String(e.clase) !== 'pendiente');
  const pendientes = crono.filter((e) => String(e.clase) === 'pendiente');
  const nodosHito = [];

  if (crono.length) {
    const seccion = crear('section', 'alt-crono', raiz);
    crear('h3', null, seccion).textContent = rot.cronologia;
    const ol = crear('ol', 'alt-rail', seccion);

    const numeros = fechados.map(anioDe).filter((n) => n !== null);
    const min = numeros.length ? Math.min.apply(null, numeros) : 0;
    const max = numeros.length ? Math.max.apply(null, numeros) : 1;
    const tramo = Math.max(1, max - min);
    let previo = null;

    fechados.forEach((e, i) => {
      const li = crear('li', 'alt-hito', ol);
      li.dataset.clase = String(e.clase || 'hito');
      li.dataset.vivo = 'no';
      const num = anioDe(e);
      li.dataset.fechado = num === null ? 'no' : 'si';
      let extra = 0;
      if (num !== null && previo !== null) {
        extra = Math.min(64, Math.round(((num - previo) / tramo) * 230));
      }
      if (num !== null) previo = num;
      li.style.marginTop = (i === 0 ? 0 : 14 + extra) + 'px';
      const f = crear('span', 'alt-fecha', li);
      f.textContent = [textoLlano(e.fecha), textoLlano(e.anio)].filter(Boolean).join(' · ');
      crear('p', null, li).textContent = textoLlano(e.etiqueta);
      nodosHito.push(li);
    });

    // La casilla vacia. En la seccion 11 lleva dentro el contador que no para.
    pendientes.forEach((e) => {
      const caja = crear('div', 'alt-espera', seccion);
      crear('p', null, caja).textContent = textoLlano(e.etiqueta);
      const cont = (ed.cifras && ed.cifras.contador) ? ed.cifras.contador : null;
      if (cont && cont.desde) {
        const desde = parseInt(String(cont.desde), 10);
        if (Number.isFinite(desde)) {
          // Solo el ANIO esta en la fuente: se cuentan anios enteros y no se
          // inventa ni dia ni mes. El latido de abajo dice que sigue abierto.
          const anios = Math.max(0, new Date().getFullYear() - desde);
          const bloque = crear('div', 'alt-contador', caja);
          const digitos = crear('b', null, bloque);
          digitos.textContent = reducido ? String(anios) : '0';
          crear('small', null, bloque).textContent = textoLlano(cont.etiqueta);
          const latido = crear('div', 'alt-latido', bloque);
          latido.setAttribute('aria-hidden', 'true');
          crear('i', null, latido);
          if (!reducido) {
            cancelables.push(interpolar(0, anios, 2600, (v) => {
              digitos.textContent = String(Math.round(v));
            }, { facil: facil.salida, retardo: 420 }));
          }
        }
      }
    });
  }

  // ---- 5. El vinculo ----
  const vin = d.vinculo || {};
  if (vin.texto || (vin.iniciativas && vin.iniciativas.length)) {
    const seccion = crear('section', 'alt-vinculo', raiz);
    crear('h3', null, seccion).textContent = rot.vinculo;
    if (vin.texto) crear('p', null, seccion).innerHTML = enriquecer(vin.texto);
    if (Array.isArray(vin.iniciativas) && vin.iniciativas.length) {
      const ul = crear('ul', 'alt-iniciativas', seccion);
      vin.iniciativas.forEach((t) => {
        crear('li', null, ul).textContent = textoLlano(t);
      });
    }
  }

  /* -----------------------------------------------------------------------
     6.2  CANVAS
     ----------------------------------------------------------------------- */

  const cv = prepararCanvas(lienzo, {
    decorativo: true,
    alRedimensionar: function () { sucio = true; pintar(); }
  });

  let sucio = true;
  let fase = reducido ? 1 : 0;        // progreso del gesto, 0..1
  let ultimo = 0;                     // reloj para el dt
  let vivo = !reducido;               // hay algo que todavia se mueve
  const cacheRayado = new Map();

  function rayado(color) {
    if (cacheRayado.has(color)) return cacheRayado.get(color);
    const t = document.createElement('canvas');
    t.width = 8; t.height = 8;
    const c = t.getContext('2d');
    c.strokeStyle = color;
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(-2, 10); c.lineTo(10, -2);
    c.moveTo(2, 14); c.lineTo(14, 2);
    c.stroke();
    const p = cv.ctx.createPattern(t, 'repeat');
    cacheRayado.set(color, p);
    return p;
  }

  // La costa se dibuja organica (tension 0,5) porque es una costa. Los limites
  // juridicos van casi rectos (0,12): un area legal es un poligono de lados
  // rectos, y ademas una Catmull-Rom sobre una esquina de 90 grados con lados
  // largos se desborda del marco. Comprobado en pantalla.
  function caminoSuave(c, pts, cerrar, tension) {
    lineaSuave(c, pts, { tension: tension === undefined ? 0.5 : tension, cerrar: !!cerrar });
  }

  // --------- el mapa base: mar, tierra, costa ---------
  function pintarBase(c, marco, costa, abierta) {
    const mar = tk('--oceano-profundo');
    const tierra = mezcla(tk('--verde-wao'), tk('--lava-2'), 0.74);

    c.save();
    c.fillStyle = mar;
    c.fillRect(0, 0, marco.w, marco.h);
    // Un poco de luz en el agua, para que no sea un rectangulo plano.
    brillo(c, marco.w * 0.5, marco.h * 1.02, Math.max(marco.w, marco.h) * 0.9,
      tk('--oceano'), { intensidad: 0.16 });
    c.restore();

    if (!costa.length) return;

    c.save();
    if (abierta) {
      // Costa abierta: la tierra es todo lo que queda por encima de la linea.
      caminoSuave(c, costa, false);
      c.lineTo(marco.w + 40, costa[costa.length - 1].y);
      c.lineTo(marco.w + 40, -40);
      c.lineTo(-40, -40);
      c.lineTo(-40, costa[0].y);
      c.closePath();
    } else {
      caminoSuave(c, costa, true);
    }
    c.fillStyle = tierra;
    c.fill();
    c.strokeStyle = alfa(tk('--espuma'), 0.72);
    c.lineWidth = 1.4;
    caminoSuave(c, costa, !abierta);
    c.stroke();
    c.restore();
  }

  // --------- un area del esquema ---------
  function pintarArea(c, area, pts, p, atenuado) {
    if (pts.length < 3 || p <= 0) return;
    const color = colorEstado(area.estado);
    const relleno = area.relleno || 'traslucido';
    const op = atenuado ? 0.24 : 1;

    const TEN = 0.12;   // los limites juridicos, casi rectos

    c.save();
    caminoSuave(c, pts, true, TEN);

    if (relleno === 'solido') {
      c.fillStyle = alfa(color, 0.52 * p * op);
      c.fill();
    } else if (relleno === 'rayado') {
      c.fillStyle = alfa(color, 0.1 * p * op);
      c.fill();
      c.save();
      caminoSuave(c, pts, true, TEN);
      c.clip();
      c.globalAlpha = 0.78 * p * op;
      c.fillStyle = rayado(color);
      c.fillRect(0, 0, cv.w, cv.h);
      c.restore();
    } else if (relleno === 'punteado') {
      c.fillStyle = alfa(color, 0.07 * p * op);
      c.fill();
    } else {
      c.fillStyle = alfa(color, 0.21 * p * op);
      c.fill();
    }

    caminoSuave(c, pts, true, TEN);
    c.lineWidth = relleno === 'punteado' || area.estado === 'proyectado' ||
                  area.estado === 'nunca-construido' ? 1.4 : 1.6;
    if (relleno === 'punteado' || area.estado === 'nunca-construido' ||
        area.estado === 'proyectado' || area.estado === 'pendiente') {
      c.setLineDash([5, 4]);
    }
    c.strokeStyle = alfa(color, (atenuado ? 0.35 : 0.9) * p);
    c.stroke();
    c.setLineDash([]);
    c.restore();
  }

  // --------- un punto del esquema ---------
  function pintarPunto(c, pt, xy, p, atenuado, conRotulo) {
    if (p <= 0) return;
    const color = colorEstado(pt.estado);
    const r = (CALIBRES[pt.calibre] || CALIBRES[1]) * (0.7 + 0.3 * p);
    const op = atenuado ? 0.3 : 1;

    brillo(c, xy.x, xy.y, r * 5.2, color, { intensidad: 0.5 * p * op, nucleo: 0.1 });
    c.save();
    c.beginPath();
    c.arc(xy.x, xy.y, r, 0, Math.PI * 2);
    if (pt.estado === 'nunca-construido' || pt.estado === 'pendiente') {
      c.strokeStyle = alfa(color, 0.95 * p * op);
      c.lineWidth = 1.6;
      c.setLineDash([3, 2.4]);
      c.stroke();
      c.setLineDash([]);
    } else {
      c.fillStyle = alfa(color, 0.95 * p * op);
      c.fill();
      c.strokeStyle = alfa(tk('--lava-0'), 0.8 * p);
      c.lineWidth = 1.2;
      c.stroke();
    }
    c.restore();

    if (conRotulo && pt.nombre) {
      dibujarTexto(c, textoLlano(pt.nombre), xy.x + r + 7, xy.y + 0.5, {
        tam: 11.5, peso: 600, base: 'middle',
        color: alfa(tk('--tinta'), (atenuado ? 0.3 : 0.92) * p),
        fuente: '--fuente-texto', maxAncho: 140, maxLineas: 1
      });
    }
  }

  // --------- la escala, cuando los datos dicen en que eje se mide ---------
  function pintarEscala(c, marco, escala) {
    if (!escala || !Number.isFinite(+escala.fraccion)) return;
    const d0 = (+escala.fraccion) * marco.esc;
    const color = alfa(tk('--tinta-tenue'), 0.85);
    c.save();
    c.strokeStyle = color;
    c.lineWidth = 1;
    if (escala.eje === 'y') {
      const x = marco.w - 18, y0 = marco.h * 0.3;
      c.beginPath();
      c.moveTo(x - 4, y0); c.lineTo(x + 4, y0);
      c.moveTo(x, y0); c.lineTo(x, y0 + d0);
      c.moveTo(x - 4, y0 + d0); c.lineTo(x + 4, y0 + d0);
      c.stroke();
    } else if (escala.eje === 'radio') {
      const x0 = 16, y = marco.h - 18;
      c.beginPath();
      c.moveTo(x0, y - 4); c.lineTo(x0, y + 4);
      c.moveTo(x0, y); c.lineTo(x0 + d0, y);
      c.moveTo(x0 + d0, y - 4); c.lineTo(x0 + d0, y + 4);
      c.stroke();
    }
    c.restore();
  }

  /* ---------- gesto 1 · HĀʻENA: la norma se escribe sobre el agua y SUBE ----
     En todo el resto del visor la norma baja del Estado al territorio. Aqui
     sube. La fecha del sello sale de la cronologia, nunca de este archivo. */

  function elegirSello() {
    if (!fechados.length) return null;
    const i = conf.selloCrono;
    if (Number.isInteger(i) && fechados[i] && anioDe(fechados[i]) !== null) return fechados[i];
    for (let k = fechados.length - 1; k >= 0; k--) {
      if (String(fechados[k].clase) === 'hito' && anioDe(fechados[k]) !== null) return fechados[k];
    }
    return fechados[fechados.length - 1];
  }

  const selloHito = elegirSello();

  function pintarAscenso(c, marco, p) {
    const color = tk(TOK_ISLA);
    const lintel = 14;                        // la administracion, arriba
    const aAgua = Math.min(1, p / 0.42);
    const aSube = Math.max(0, Math.min(1, (p - 0.42) / 0.33));
    const aSello = Math.max(0, Math.min(1, (p - 0.75) / 0.25));

    // El dintel administrativo: discontinuo, porque en este visor lo
    // discontinuo es normativa o limite, nunca flujo.
    c.save();
    c.strokeStyle = alfa(tk('--tinta-tenue'), 0.5 + 0.35 * aSello);
    c.lineWidth = 1;
    c.setLineDash([6, 5]);
    c.beginPath();
    c.moveTo(12, lintel); c.lineTo(marco.w - 12, lintel);
    c.stroke();
    c.setLineDash([]);
    c.restore();

    // La hoja: nace sobre el agua, bajo la costa, y viaja hacia arriba.
    const x = marco.w * 0.5;
    const yAgua = marco.h * 0.78;
    const y = yAgua + (lintel + 22 - yAgua) * facil.suave(aSube);
    const ancho = 40, alto = 26;

    if (aSube > 0 && aSube < 1) {
      flecha(c, { x: x, y: yAgua }, { x: x, y: y + alto * 0.7 }, {
        grosor: 1.1, color: alfa(color, 0.45), cabeza: 0, discontinua: [3, 4]
      });
    }

    c.save();
    c.globalAlpha = 0.15 + 0.85 * Math.min(1, aAgua * 1.6);
    c.translate(x, y);
    c.fillStyle = alfa(tk('--lava-1'), 0.94);
    c.strokeStyle = alfa(color, 0.95);
    c.lineWidth = 1.3;
    c.beginPath();
    if (c.roundRect) c.roundRect(-ancho / 2, -alto / 2, ancho, alto, 3);
    else c.rect(-ancho / 2, -alto / 2, ancho, alto);
    c.fill();
    c.stroke();
    // Tres renglones: la norma escribiendose.
    c.strokeStyle = alfa(color, 0.8);
    c.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const ly = -alto / 2 + 7 + i * 6;
      const largo = (ancho - 14) * Math.min(1, Math.max(0, aAgua * 3 - i));
      if (largo <= 0) continue;
      c.beginPath();
      c.moveTo(-ancho / 2 + 7, ly);
      c.lineTo(-ancho / 2 + 7 + largo, ly);
      c.stroke();
    }
    c.restore();

    // El sello, con la fecha que esta en los datos.
    if (aSello > 0 && selloHito) {
      const e = facil.salida(aSello);
      const sx = x + ancho * 0.5 + 34, sy = lintel + 22;
      const r = 23 * (0.84 + 0.16 * e);
      c.save();
      c.globalAlpha = e;
      c.translate(sx, sy);
      c.rotate(-0.14);
      c.strokeStyle = alfa(color, 0.95);
      c.lineWidth = 1.6;
      c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 0.8;
      c.beginPath(); c.arc(0, 0, r - 4, 0, Math.PI * 2); c.stroke();
      const fecha = textoLlano(selloHito.fecha);
      const anio = textoLlano(selloHito.anio);
      if (fecha) {
        dibujarTexto(c, fecha, 0, -4, {
          tam: 9, peso: 600, alinear: 'center', base: 'middle',
          color: alfa(tk('--tinta'), 0.95), maxAncho: r * 1.85, maxLineas: 1
        });
      }
      dibujarTexto(c, anio, 0, fecha ? 8 : 0, {
        tam: 13, peso: 700, alinear: 'center', base: 'middle',
        color: alfa(color, 1), fuente: '--fuente-dato'
      });
      c.restore();
      // El sello cierra sobre el dintel: una grapa corta hacia la hoja.
      flecha(c, { x: x + ancho * 0.5 + 6, y: sy }, { x: sx - r - 3, y: sy }, {
        grosor: 1, color: alfa(color, 0.6 * e), cabeza: 5
      });
    }
  }

  /* ---------- gesto 2 · KAHOʻOLAWE: la espera -----------------------------
     El anillo de dos millas se escribe, las zonas entran, y despues queda un
     barrido lento que no se detiene: lo mismo que dice el contador. */

  function pintarEspera(c, marco, p, t) {
    const anillo = g.anillo;
    if (!anillo) return;
    const color = tk(TOK_ISLA);
    const pts = dilatar(proyectarLista(g.costa, marco), (+anillo.offset || 0) * marco.esc);
    if (pts.length < 3) return;

    c.save();
    c.strokeStyle = alfa(color, 0.72);
    c.lineWidth = 1.5;
    c.setLineDash([7, 5]);
    if (p >= 1) {
      caminoSuave(c, pts, true);
      c.stroke();
    } else {
      trazarParcial(c, pts, Math.min(1, p / 0.55), true);
      c.stroke();
    }
    c.setLineDash([]);
    c.restore();

    // El barrido perpetuo. Ni un digito: solo dice que sigue abierto.
    if (p >= 1 && vivo) {
      let cx = 0, cy = 0;
      pts.forEach((q) => { cx += q.x; cy += q.y; });
      cx /= pts.length; cy /= pts.length;
      const r = Math.max(marco.w, marco.h) * 0.52;
      const a = (t / 9000) * Math.PI * 2;
      const grad = c.createLinearGradient(
        cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.55, cx, cy);
      grad.addColorStop(0, alfa(color, 0.3));
      grad.addColorStop(1, alfa(color, 0));
      c.save();
      c.strokeStyle = grad;
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(cx, cy);
      c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.55);
      c.stroke();
      c.restore();
    }
  }

  /* ---------- gesto 3 · MOLOKAʻI: la subdivision fantasma ------------------
     Se dibuja lote a lote con el contador subiendo hasta su cifra, y despues
     se borra en orden inverso. Es lo unico que este visor construye para
     deshacerlo. El contador que lo sustituye no cuenta megavatios.
     El poligono de Laʻau Point es diminuto en el esquema, asi que los lotes se
     dibujan en un recuadro ampliado con su hilo al sitio real: es la unica
     forma de que doscientos lotes se vean de verdad. */

  const areaFantasma = (g.areas || []).filter((a) => a.id === conf.areaFantasma)[0] || null;
  const cifraFantasma = (Array.isArray(d.cifras) && Number.isInteger(conf.cifraFantasma))
    ? d.cifras[conf.cifraFantasma] : null;
  const cifraRelevo = (Array.isArray(d.cifras) && Number.isInteger(conf.cifraRelevo))
    ? d.cifras[conf.cifraRelevo] : null;
  const totalLotes = cifraFantasma ? Math.round(numeroDe(cifraFantasma.valor)) : 0;

  let cacheLotes = null;   // { clave, celdas, lado, caja }

  function recuadro(marco) {
    const s = Math.min(176, marco.w * 0.44, marco.h * 0.52);
    return { x: marco.w - s - 12, y: marco.h - s - 12, s: s };
  }

  function lotesDe(marco) {
    if (!areaFantasma || !(totalLotes > 0)) return null;
    const caja = recuadro(marco);
    const clave = caja.s.toFixed(1) + '/' + marco.esc.toFixed(2);
    if (cacheLotes && cacheLotes.clave === clave) return cacheLotes;

    // El poligono del area, reescalado para llenar el recuadro.
    const bruto = areaFantasma.anillo || [];
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    bruto.forEach((q) => {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    });
    const bw = Math.max(1e-6, x1 - x0), bh = Math.max(1e-6, y1 - y0);
    const pad = 16;
    const esc = Math.min((caja.s - pad * 2) / bw, (caja.s - pad * 2) / bh);
    const ox = caja.x + (caja.s - bw * esc) / 2 - x0 * esc;
    const oy = caja.y + (caja.s - bh * esc) / 2 - y0 * esc;
    const pol = bruto.map((q) => ({ x: ox + q[0] * esc, y: oy + q[1] * esc }));
    const r = lotear(pol, totalLotes);
    cacheLotes = { clave: clave, celdas: r.celdas, lado: r.lado, caja: caja, pol: pol };
    return cacheLotes;
  }

  function pintarFantasma(c, marco, p) {
    const L = lotesDe(marco);
    if (!L) return;
    const ausente = tk('--isla-kahoolawe');
    const color = tk(TOK_ISLA);

    // Fases: aparece el recuadro, se construye, se sostiene, se borra.
    const aCaja = Math.min(1, p / 0.12);
    const aSube = Math.max(0, Math.min(1, (p - 0.12) / 0.40));
    const aBorra = Math.max(0, Math.min(1, (p - 0.60) / 0.28));
    const aRelevo = Math.max(0, Math.min(1, (p - 0.90) / 0.10));

    const visibles = Math.round(L.celdas.length * (facil.suave(aSube) - facil.entrada(aBorra)));
    const cuenta = Math.max(0, Math.round(totalLotes * (facil.suave(aSube) - facil.entrada(aBorra))));

    // El hilo del recuadro al sitio real.
    const anclaReal = proyectar(
      [(areaFantasma.anillo[0][0] + areaFantasma.anillo[2][0]) / 2,
       (areaFantasma.anillo[0][1] + areaFantasma.anillo[2][1]) / 2], marco);
    c.save();
    c.globalAlpha = aCaja;
    flecha(c, anclaReal, { x: L.caja.x + 4, y: L.caja.y + L.caja.s * 0.3 }, {
      grosor: 1, color: alfa(ausente, 0.6), cabeza: 0, discontinua: [3, 3]
    });
    // El recuadro.
    c.fillStyle = alfa(tk('--lava-0'), 0.72);
    c.strokeStyle = alfa(tk('--borde'), 1);
    c.lineWidth = 1;
    c.beginPath();
    if (c.roundRect) c.roundRect(L.caja.x, L.caja.y, L.caja.s, L.caja.s, 6);
    else c.rect(L.caja.x, L.caja.y, L.caja.s, L.caja.s);
    c.fill();
    c.stroke();
    // El perimetro de lo que se propuso: discontinuo, porque no existe.
    c.setLineDash([4, 4]);
    c.strokeStyle = alfa(ausente, 0.85);
    c.lineWidth = 1.3;
    caminoSuave(c, L.pol, true);
    c.stroke();
    c.setLineDash([]);
    c.restore();

    // Los lotes.
    const lado = Math.max(1.4, L.lado * 0.66);
    c.save();
    c.globalAlpha = aCaja;
    c.fillStyle = alfa(ausente, 0.9);
    for (let i = 0; i < visibles && i < L.celdas.length; i++) {
      const q = L.celdas[i];
      c.fillRect(q.x - lado / 2, q.y - lado / 2, lado, lado);
    }
    c.restore();

    // El contador. Los digitos son una interpolacion hacia la cifra de datos.
    const cx = L.caja.x + L.caja.s / 2;
    const cy = L.caja.y - 10;
    if (aRelevo < 1 && cifraFantasma) {
      c.save();
      c.globalAlpha = aCaja * (1 - aRelevo);
      dibujarTexto(c, String(cuenta), cx, cy, {
        tam: 26, peso: 700, alinear: 'center', base: 'bottom',
        color: alfa(ausente, 1), fuente: '--fuente-dato'
      });
      dibujarTexto(c, textoLlano(cifraFantasma.unidad), cx, cy + 12, {
        tam: 10, peso: 600, alinear: 'center', base: 'bottom',
        color: alfa(tk('--tinta-tenue'), 1), espaciado: 0.8
      });
      c.restore();
    }
    // Y lo que lo sustituye: no cuenta megavatios.
    if (aRelevo > 0 && cifraRelevo) {
      const e = facil.salida(aRelevo);
      c.save();
      c.globalAlpha = e;
      dibujarTexto(c, textoLlano(cifraRelevo.valor), cx, cy, {
        tam: 26 * (0.9 + 0.1 * e), peso: 700, alinear: 'center', base: 'bottom',
        color: alfa(color, 1), fuente: '--fuente-dato'
      });
      dibujarTexto(c, textoLlano(cifraRelevo.unidad), cx, cy + 12, {
        tam: 10, peso: 600, alinear: 'center', base: 'bottom',
        color: alfa(tk('--tinta-tenue'), 1), espaciado: 0.8, maxAncho: L.caja.s,
        maxLineas: 1
      });
      c.restore();
    }
  }

  /* ---------- el pintor ---------- */

  function pintar(t) {
    const w = cv.w, h = cv.h;
    if (!(w > 1 && h > 1)) return;
    const reloj = t === undefined ? 0 : t;
    const marco = calcularMarco(g, w, h, 26);
    const abierta = String(g.tipo) === 'poligono-costero';
    const costa = proyectarLista(g.costa, marco);
    const conRotulo = w >= 560;
    const c = cv.ctx;

    cv.limpiar();
    pintarBase(c, marco, costa, abierta);

    if (conf.gesto === 'espera') pintarEspera(c, marco, fase, reloj);

    // Las areas entran en orden, con un escalon por area: la secuencia es la
    // lectura. La ultima en entrar es siempre la que carga el argumento.
    const areas = g.areas || [];
    areas.forEach((a, i) => {
      const tramo = 1 / Math.max(1, areas.length);
      const p = Math.max(0, Math.min(1, (fase - i * tramo * 0.55) / (tramo * 0.9 + 0.12)));
      const atenuado = !!resaltado && resaltado !== a.id;
      pintarArea(c, a, proyectarLista(a.anillo, marco), facil.salida(p), atenuado);
    });

    if (conf.gesto === 'ascenso') pintarAscenso(c, marco, fase);
    if (conf.gesto === 'fantasma') pintarFantasma(c, marco, fase);

    (g.puntos || []).forEach((pt, i) => {
      const p = Math.max(0, Math.min(1, (fase - 0.3 - i * 0.07) / 0.3));
      const atenuado = !!resaltado && resaltado !== pt.id;
      pintarPunto(c, pt, proyectar(pt.xy, marco), facil.salida(p), atenuado, conRotulo);
    });

    pintarEscala(c, marco, g.escala);
    sucio = false;
  }

  /* -----------------------------------------------------------------------
     6.3  MOVIMIENTO
     ----------------------------------------------------------------------- */

  let quitarRaf = null;
  let desobservar = null;
  let observador = null;
  let arrancado = reducido;

  function encender() {
    if (arrancado) return;
    arrancado = true;
  }

  const dur = DUR_GESTO[conf.gesto] || DUR_GESTO.ninguno;

  function latido(t) {
    const ahora = (typeof t === 'number' && t > 0) ? t : (ultimo + 16);
    const dt = ultimo ? Math.min(64, ahora - ultimo) : 16;
    ultimo = ahora;

    if (arrancado && fase < 1) {
      fase = Math.min(1, fase + dt / dur);
      sucio = true;
    }
    if (fase >= 1) {
      // Solo la espera de Kahoʻolawe sigue viva: su barrido no para porque la
      // transferencia no ha ocurrido.
      vivo = conf.gesto === 'espera';
      if (vivo) sucio = true;
    }
    if (sucio) pintar(ahora);
  }

  if (!reducido && ctx && typeof ctx.raf === 'function') {
    const r = ctx.raf(latido);
    if (typeof r === 'function') quitarRaf = r;
  } else {
    // Sin ctx.raf no se anima: se pinta el estado final. Nunca
    // requestAnimationFrame a mano, lo prohibe el contrato.
    fase = 1; vivo = false;
    pintar(0);
  }

  // Arranca cuando la escena entra en pantalla, no al montar.
  if (!reducido && typeof IntersectionObserver === 'function') {
    observador = new IntersectionObserver((entradas) => {
      for (const e of entradas) if (e.isIntersecting) { encender(); break; }
    }, { threshold: 0.12 });
    observador.observe(lienzo);
  } else {
    encender();
  }

  // Los hitos se encienden en orden con el scroll de la seccion.
  function iluminar(p) {
    if (!nodosHito.length) return;
    const cuantos = reducido ? nodosHito.length
      : Math.round(Math.max(0, Math.min(1, p * 1.25)) * nodosHito.length);
    nodosHito.forEach((li, i) => {
      li.dataset.vivo = i < cuantos ? 'si' : 'no';
    });
  }

  if (reducido) {
    iluminar(1);
    pintar(0);
  } else if (ctx && typeof ctx.alProgreso === 'function') {
    const r = ctx.alProgreso(iluminar);
    if (typeof r === 'function') desobservar = r;
  } else {
    iluminar(1);
  }

  return {
    destruir: function () {
      if (quitarRaf) { try { quitarRaf(); } catch (e) { /* ya cancelado */ } }
      if (desobservar) { try { desobservar(); } catch (e) { /* ya cancelado */ } }
      if (observador) observador.disconnect();
      cancelables.forEach((f) => { if (typeof f === 'function') f(); });
      cancelables.length = 0;
      cacheRayado.clear();
      cacheLotes = null;
      botones.length = 0;
      nodosHito.length = 0;
      cv.destruir();
      el.textContent = '';
    }
  };
}
