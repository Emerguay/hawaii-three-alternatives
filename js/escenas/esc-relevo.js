// ===========================================================================
// js/escenas/esc-relevo.js  ·  Seccion 5, wao-kanaka  ·  LA GRAFICA MADRE
// ---------------------------------------------------------------------------
// Dos series sobre UNA escala temporal REAL (1966-2026). La posicion en x sale
// siempre del anio, nunca del indice del punto: por eso los anios ochenta y
// noventa ocupan en pantalla el ancho que les toca y no se pueden aplanar.
//
// Lado que baja: NO es una curva de cantidad. El dossier no tiene serie anual
// de acres verificada (lo dice datos.escenaDatos.bajada.nota, que se imprime
// literal), asi que lo que baja es una ESCALERA de salidas fechadas: un
// peldano por cada cierre documentado, cada caida en el color de su isla, y
// la fecha exacta escrita al pie, en vertical, como una lista de defunciones.
//
// Lado que sube: llegadas de visitantes. La tabla 7.03 NO es anual, asi que
// solo se pintan los cinco puntos observados, con su punto visible, unidos por
// un trazo DISCONTINUO (no es interpolacion: es el hueco a la vista) y con los
// anios que la tabla tiene pero cuyo valor no esta transcrito marcados como
// marcas vacias en gris de Kahoʻolawe, que en este sistema es el color del
// dato ausente.
//
// El cruce: las dos escalas se cortan, y ese corte NO es una fecha. El barrido
// del tiempo se FRENA ahi un instante y aparece un rotulo FIJO (nunca un
// tooltip) con el texto de datos.escenaDatos.relevo, que es justo el que dice
// que el relevo no se puede fechar en un cruce numerico.
//
// Contrato: cero dependencias externas, cero hex literal, canvas con dpr,
// 375px sin scroll horizontal, prefers-reduced-motion pinta el estado final,
// y TODO el texto visible sale de `datos`. Archivo en UTF-8; la ʻokina es
// U+02BB y llega siempre desde el contenido, nunca escrita aqui.
// ===========================================================================

import { prepararCanvas, texto as pintarTexto, brillo, flecha } from '../lib/dibujo.js';
import { facil } from '../lib/animacion.js';
import { token as tokenGlobal, conAlfa, claveIsla } from '../lib/color.js';

export const meta = { id: 'wao-kanaka', necesita: ['canvas'] };

/* ---------------------------------------------------------------------------
   0. CONSTANTES DE MAQUETA (medidas, no colores: ningun hex aqui ni abajo)
   --------------------------------------------------------------------------- */

const AMPLIO = 640;          // px de ancho de lienzo a partir del cual cabe todo
const BANDA_AMPLIA = 96;     // alto de la banda de fechas al pie de la grafica
const BANDA_ESTRECHA = 88;
const SEP_FECHAS = 13;       // separacion minima entre dos fechas verticales
const MS_TRAMO_A = 1700;     // barrido desde 1966 hasta el cruce
const MS_FRENO = 1000;       // el instante en que el tiempo se detiene
const MS_TRAMO_B = 1600;     // barrido desde el cruce hasta 2026
const MS_COLA = 700;         // asentamiento final
const MS_TOTAL = MS_TRAMO_A + MS_FRENO + MS_TRAMO_B + MS_COLA;

/* ---------------------------------------------------------------------------
   1. AYUDAS
   --------------------------------------------------------------------------- */

// Un solo sitio donde se resuelve color: ctx.token si existe, y si no el
// resolutor de la libreria. Nunca un valor literal.
function crearResolutor(ctx) {
  const propio = ctx && typeof ctx.token === 'function' ? ctx.token : null;
  return function resolver(nombre) {
    return propio ? propio(nombre) : tokenGlobal(nombre);
  };
}

function colorDeIsla(resolver, isla, tenue) {
  const clave = claveIsla(isla);
  if (!clave) return resolver('--acento');
  return resolver('--isla-' + clave + (tenue ? '-d' : ''));
}

function cifra(n) {
  return Number(n).toLocaleString('en-US');
}

// Dias acumulados hasta el primero de cada mes, anio comun.
const DIAS_MES = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

// '1996-10-04' -> 1996,76 · '1992-10' -> el dia 15 de ese mes · '1995' -> mitad
// de anio. Cuando la fuente no da mes ni dia no se inventa precision: se
// coloca en el centro del periodo que la fuente SI delimita.
function anioFraccion(iso) {
  const m = String(iso).match(/^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?/);
  if (!m) return null;
  const anio = Number(m[1]);
  if (!m[2]) return anio + 0.5;
  const mes = Math.min(12, Math.max(1, Number(m[2])));
  const dia = m[3] ? Math.min(31, Math.max(1, Number(m[3]))) : 15;
  return anio + (DIAS_MES[mes - 1] + dia - 1) / 365;
}

// Reparte posiciones en x respetando una separacion minima, moviendo lo menos
// posible: dos pasadas, una hacia delante y otra hacia atras.
function separar(xs, minimo, limiteIzq, limiteDer) {
  const salida = xs.slice();
  for (let i = 1; i < salida.length; i++) {
    if (salida[i] - salida[i - 1] < minimo) salida[i] = salida[i - 1] + minimo;
  }
  const exceso = salida[salida.length - 1] - limiteDer;
  if (exceso > 0) {
    for (let i = salida.length - 1; i >= 0; i--) {
      salida[i] -= exceso;
      if (i > 0 && salida[i] - salida[i - 1] >= minimo) break;
    }
    for (let i = 1; i < salida.length; i++) {
      if (salida[i] - salida[i - 1] < minimo) salida[i] = salida[i - 1] + minimo;
    }
  }
  if (salida[0] < limiteIzq) {
    const falta = limiteIzq - salida[0];
    for (let i = 0; i < salida.length; i++) salida[i] += falta;
  }
  return salida;
}

// Mide con la MISMA logica codiciosa que dibujo.texto, para poder dimensionar
// un panel antes de escribir dentro de el.
function medir(c, cadena, op) {
  const tam = op.tam === undefined ? 14 : op.tam;
  const peso = op.peso === undefined ? 400 : op.peso;
  const alto = op.alto === undefined ? Math.round(tam * 1.35) : op.alto;
  c.save();
  c.font = peso + ' ' + tam + 'px ' + op.familia;
  const palabras = String(cadena == null ? '' : cadena).split(/\s+/).filter(Boolean);
  const lineas = [];
  let actual = '';
  for (let i = 0; i < palabras.length; i++) {
    const prueba = actual ? actual + ' ' + palabras[i] : palabras[i];
    if (!op.maxAncho || c.measureText(prueba).width <= op.maxAncho || !actual) {
      actual = prueba;
    } else {
      lineas.push(actual);
      actual = palabras[i];
    }
  }
  if (actual) lineas.push(actual);
  let ancho = 0;
  for (let i = 0; i < lineas.length; i++) {
    const m = c.measureText(lineas[i]).width;
    if (m > ancho) ancho = m;
  }
  c.restore();
  return { lineas: lineas, ancho: ancho, alto: lineas.length * alto, interlinea: alto };
}

function caja(c, x, y, w, h, r) {
  c.beginPath();
  const rr = Math.min(r, w / 2, h / 2);
  c.moveTo(x + rr, y);
  c.arcTo(x + w, y, x + w, y + h, rr);
  c.arcTo(x + w, y + h, x, y + h, rr);
  c.arcTo(x, y + h, x, y, rr);
  c.arcTo(x, y, x + w, y, rr);
  c.closePath();
}

// Aparicion de un elemento segun el frente del barrido: 0 antes de que el
// tiempo llegue, 1 cuando ya ha pasado. Sin movimiento gratuito.
function aparicion(frenteX, x, margen) {
  const m = margen || 30;
  const p = (frenteX - x) / m;
  return facil.salida(Math.min(1, Math.max(0, p)));
}

/* ---------------------------------------------------------------------------
   2. DOM: fabricas minimas (textContent siempre, nunca innerHTML con datos)
   --------------------------------------------------------------------------- */

function nodo(tag, clase, txt) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (txt !== undefined && txt !== null && txt !== '') e.textContent = String(txt);
  return e;
}

function chipsFuentes(fuentes, confianza) {
  if (!fuentes || !fuentes.length) return null;
  const cont = nodo('p', 'rl-fuentes');
  for (let i = 0; i < fuentes.length; i++) {
    cont.appendChild(nodo('span', 'rl-chip', fuentes[i]));
  }
  if (confianza) {
    const c = nodo('span', 'rl-chip rl-chip-conf', confianza);
    if (confianza !== 'alta') c.classList.add('rl-chip-ojo');
    cont.appendChild(c);
  }
  return cont;
}

/* ---------------------------------------------------------------------------
   3. ESTILOS DE LA ESCENA  ·  solo var(), ni un color literal
   --------------------------------------------------------------------------- */

const CSS = `
.rl { display: grid; gap: var(--e-8); }
.rl-fig { margin: 0; display: grid; gap: var(--e-4); }
.rl-lienzo { position: relative; width: 100%; height: 486px; }
.rl-pie { display: grid; gap: var(--e-3); max-width: 78ch; }
.rl-apoyo {
  font-family: var(--fuente-titulo); font-size: var(--t-l);
  line-height: 1.45; color: var(--tinta-suave); margin: 0;
  padding-left: var(--e-4); border-left: 2px solid var(--acento);
}
.rl-nota { font-size: var(--t-xs); line-height: 1.6; color: var(--tinta-tenue); margin: 0; }
.rl-nota b { font-weight: 600; color: var(--tinta-suave); }

.rl-reglas { display: flex; flex-wrap: wrap; gap: var(--e-4) var(--e-6); list-style: none; padding: 0; margin: 0; }
.rl-regla { display: grid; gap: 2px; padding-left: var(--e-3); border-left: 1px dashed var(--borde); max-width: 24ch; }
.rl-regla-anio { font-family: var(--fuente-dato); font-variant-numeric: tabular-nums; font-size: var(--t-s); color: var(--acento-calido); letter-spacing: 0.04em; }
.rl-regla-txt { font-size: var(--t-xs); line-height: 1.5; color: var(--tinta-suave); }

.rl-bloque { display: grid; gap: var(--e-4); }
.rl-rotulo {
  font-family: var(--fuente-texto); font-size: var(--t-xs); text-transform: uppercase;
  letter-spacing: 0.14em; color: var(--tinta-tenue); margin: 0;
  padding-bottom: var(--e-2); border-bottom: 1px solid var(--borde);
}
.rl-h { font-family: var(--fuente-titulo); font-size: var(--t-xl); line-height: 1.2; color: var(--tinta); margin: 0; }

.rl-salidas { list-style: none; padding: 0; margin: 0; display: grid; gap: var(--e-3);
  counter-reset: salida; }
.rl-salida {
  counter-increment: salida; position: relative;
  display: grid; grid-template-columns: 2.1rem 1fr; gap: var(--e-3) var(--e-4);
  align-items: baseline; padding: var(--e-3) var(--e-3) var(--e-3) 0;
  border-top: 1px solid var(--borde);
}
.rl-salida::before {
  content: counter(salida); grid-row: 1 / span 2;
  font-family: var(--fuente-dato); font-variant-numeric: tabular-nums;
  font-size: var(--t-s); color: var(--tinta-tenue);
  width: 1.9rem; height: 1.9rem; display: grid; place-items: center;
  border: 1px solid var(--borde); border-radius: 999px;
}
.rl-salida[data-destacar="si"]::before { color: var(--lava-0); border-color: transparent; background: var(--isla, var(--acento)); font-weight: 600; }
.rl-salida-cab { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--e-2) var(--e-3); }
.rl-fecha { font-family: var(--fuente-dato); font-variant-numeric: tabular-nums; font-size: var(--t-m); color: var(--isla, var(--tinta)); }
.rl-quien { font-size: var(--t-s); color: var(--tinta); }
.rl-lugar { font-size: var(--t-xs); color: var(--tinta-tenue); }
.rl-que { grid-column: 2; font-size: var(--t-s); line-height: 1.55; color: var(--tinta-suave); margin: 0; }
.rl-salida[data-destacar="si"] .rl-fecha { font-size: var(--t-l); }

.rl-aside {
  margin: 0; padding: var(--e-4) var(--e-5);
  background: var(--lava-2); border-left: 2px solid var(--isla-maui);
  border-radius: 0 var(--r-m) var(--r-m) 0;
  font-family: var(--fuente-titulo); font-size: var(--t-l); line-height: 1.5; color: var(--tinta);
}

.rl-rejilla { display: grid; gap: var(--e-4); grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); }
.rl-tarjeta {
  margin: 0; padding: var(--e-5); display: grid; gap: var(--e-2); align-content: start;
  background: var(--lava-2); border: 1px solid var(--borde); border-radius: var(--r-m);
  border-top: 2px solid var(--isla, var(--acento));
  box-shadow: var(--sombra-s);
}
.rl-tarjeta-rot { font-family: var(--fuente-titulo); font-size: var(--t-l); color: var(--tinta); margin: 0; }
.rl-periodo { font-family: var(--fuente-dato); font-variant-numeric: tabular-nums; font-size: var(--t-xs); letter-spacing: 0.08em; color: var(--tinta-tenue); text-transform: uppercase; }
.rl-dato { font-family: var(--fuente-dato); font-variant-numeric: tabular-nums; font-size: var(--t-xl); line-height: 1.1; color: var(--acento-calido); }
.rl-detalle { font-size: var(--t-s); line-height: 1.6; color: var(--tinta-suave); margin: 0; overflow-wrap: anywhere; }
.rl-resumen { font-size: var(--t-m); line-height: 1.5; color: var(--tinta); margin: 0; }

.rl-barras { display: grid; gap: var(--e-5); position: relative; }
.rl-barra { display: grid; gap: var(--e-2); }
.rl-barra-cab { display: flex; flex-wrap: wrap; align-items: baseline; gap: var(--e-2) var(--e-3); }
.rl-autor { font-size: var(--t-s); color: var(--tinta); }
.rl-anio-dato { font-size: var(--t-xs); color: var(--tinta-tenue); }
.rl-valor { margin-left: auto; font-family: var(--fuente-dato); font-variant-numeric: tabular-nums; font-size: var(--t-l); color: var(--acento-calido); }
.rl-pista { position: relative; height: 12px; background: var(--lava-3); border-radius: var(--r-s); overflow: hidden; }
.rl-relleno { position: absolute; inset: 0 auto 0 0; background: var(--acento); border-radius: var(--r-s);
  transform-origin: left center; transition: transform var(--dur-lenta) var(--curva); }
.rl-ref { position: relative; height: 1.4rem; }
.rl-ref-linea { position: absolute; top: -1.9rem; bottom: 0.9rem; width: 0; border-left: 1px dashed var(--alerta); }
.rl-ref-txt { position: absolute; bottom: 0; font-size: var(--t-xs); color: var(--alerta); white-space: nowrap; transform: translateX(-50%); }

.rl-islas { display: grid; gap: var(--e-2); margin: var(--e-2) 0 0; padding: 0; list-style: none; }
.rl-isla-fila { display: grid; grid-template-columns: minmax(7rem, 1fr) 2fr auto; gap: var(--e-3); align-items: center; font-size: var(--t-xs); }
.rl-isla-fila[data-aparte="si"] { padding-top: var(--e-2); border-top: 1px dashed var(--borde); }
.rl-isla-pista { height: 8px; background: var(--lava-3); border-radius: var(--r-s); overflow: hidden; }
.rl-isla-relleno { height: 100%; background: var(--isla, var(--acento)); border-radius: var(--r-s); }
.rl-isla-val { font-family: var(--fuente-dato); font-variant-numeric: tabular-nums; color: var(--tinta); }
.rl-aviso { font-size: var(--t-xs); line-height: 1.5; color: var(--alerta); margin: 0; }

.rl-picos { display: grid; gap: var(--e-4); grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); }
.rl-pico { display: grid; gap: var(--e-1); padding: var(--e-4); background: var(--lava-1); border: 1px dashed var(--borde); border-radius: var(--r-m); }
.rl-pico-anio { font-family: var(--fuente-dato); font-variant-numeric: tabular-nums; font-size: var(--t-s); color: var(--tierra-roja); letter-spacing: 0.06em; }
.rl-pico-val { font-family: var(--fuente-dato); font-variant-numeric: tabular-nums; font-size: var(--t-l); color: var(--tinta); }
.rl-pico-uni { font-size: var(--t-xs); color: var(--tinta-tenue); }
.rl-pico-que { font-size: var(--t-s); line-height: 1.5; color: var(--tinta-suave); }

.rl-fuentes { display: flex; flex-wrap: wrap; gap: var(--e-1); margin: var(--e-1) 0 0; }
.rl-chip {
  font-family: var(--fuente-dato); font-size: 0.6875rem; line-height: 1.4;
  padding: 1px var(--e-2); border: 1px solid var(--borde); border-radius: var(--r-s);
  color: var(--tinta-tenue);
}
.rl-chip-conf { border-style: dashed; }
.rl-chip-ojo { color: var(--alerta); border-color: var(--alerta); }

@media (max-width: 700px) {
  .rl { gap: var(--e-6); }
  .rl-lienzo { height: 462px; }
  .rl-isla-fila { grid-template-columns: 1fr auto; }
  .rl-isla-pista { grid-column: 1 / -1; }
}
@media (prefers-reduced-motion: reduce) {
  .rl-relleno { transition: none; }
}
`;

/* ---------------------------------------------------------------------------
   4. MONTAR
   --------------------------------------------------------------------------- */

export function montar(el, datos, ctx) {
  const d = (datos && datos.escenaDatos) || {};
  const reducido = !!(ctx && ctx.reducido);
  const resolver = crearResolutor(ctx);
  const puedeAnimar = !reducido && !!(ctx && typeof ctx.raf === 'function');

  const limpiezas = [];

  const raiz = nodo('div', 'rl');
  const hojaEstilo = nodo('style');
  hojaEstilo.textContent = CSS;
  raiz.appendChild(hojaEstilo);
  el.appendChild(raiz);

  // ---------------------------------------------------------------- FIGURA
  const figura = nodo('figure', 'rl-fig');
  const lienzo = nodo('div', 'rl-lienzo');
  figura.appendChild(lienzo);

  // Alternativa en texto del canvas: es la que cuenta los datos a quien no ve
  // el dibujo. Va primero en el orden de lectura de la figura.
  if (d.textoAlternativo) {
    const alt = nodo('p', 'solo-lectores', d.textoAlternativo);
    lienzo.appendChild(alt);
  }
  if (d.relevo && d.relevo.texto) {
    // El rotulo fijo del cruce vive en el canvas: aqui queda su equivalente.
    lienzo.appendChild(nodo('p', 'solo-lectores', d.relevo.texto));
  }

  const pie = nodo('figcaption', 'rl-pie');
  if (d.relevo && d.relevo.apoyo) {
    pie.appendChild(nodo('p', 'rl-apoyo', d.relevo.apoyo));
    const f = chipsFuentes(d.relevo.fuentes);
    if (f) pie.appendChild(f);
  }
  if (d.ejeTiempo && d.ejeTiempo.reglas && d.ejeTiempo.reglas.length) {
    const lista = nodo('ul', 'rl-reglas');
    lista.setAttribute('role', 'list');
    for (let i = 0; i < d.ejeTiempo.reglas.length; i++) {
      const r = d.ejeTiempo.reglas[i];
      const li = nodo('li', 'rl-regla');
      li.appendChild(nodo('span', 'rl-regla-anio', r.anio));
      if (r.rotulo) li.appendChild(nodo('span', 'rl-regla-txt', r.rotulo));
      lista.appendChild(li);
    }
    pie.appendChild(lista);
  }
  if (d.ejeTiempo && d.ejeTiempo.nota) pie.appendChild(nodo('p', 'rl-nota', d.ejeTiempo.nota));
  if (d.subida && d.subida.nota) pie.appendChild(nodo('p', 'rl-nota', d.subida.nota));
  if (d.bajada && d.bajada.nota) pie.appendChild(nodo('p', 'rl-nota', d.bajada.nota));
  figura.appendChild(pie);
  raiz.appendChild(figura);

  // ------------------------------------------------- LA LISTA DE SALIDAS
  const cierres = (d.bajada && d.bajada.cierres ? d.bajada.cierres : []).slice()
    .sort((a, b) => (anioFraccion(a.iso) || 0) - (anioFraccion(b.iso) || 0));

  if (cierres.length) {
    const bloque = nodo('div', 'rl-bloque');
    if (d.bajada.rotulo) bloque.appendChild(nodo('h3', 'rl-h', d.bajada.rotulo));
    const ol = nodo('ol', 'rl-salidas');
    for (let i = 0; i < cierres.length; i++) {
      const c = cierres[i];
      const li = nodo('li', 'rl-salida');
      li.style.setProperty('--isla', colorDeIsla(resolver, c.isla));
      if (c.destacar) li.setAttribute('data-destacar', 'si');
      const cab = nodo('div', 'rl-salida-cab');
      cab.appendChild(nodo('span', 'rl-fecha', c.fecha));
      if (c.quien) cab.appendChild(nodo('span', 'rl-quien', c.quien));
      if (c.lugar) cab.appendChild(nodo('span', 'rl-lugar', c.lugar));
      li.appendChild(cab);
      const cuerpo = nodo('div', 'rl-que');
      if (c.que) cuerpo.appendChild(nodo('p', 'rl-detalle', c.que));
      const f = chipsFuentes(c.fuentes, c.confianza);
      if (f) cuerpo.appendChild(f);
      li.appendChild(cuerpo);
      ol.appendChild(li);
    }
    bloque.appendChild(ol);
    if (d.bajada.anotacionFinal && d.bajada.anotacionFinal.texto) {
      const aside = nodo('aside', 'rl-aside', d.bajada.anotacionFinal.texto);
      bloque.appendChild(aside);
      const f = chipsFuentes(d.bajada.anotacionFinal.fuentes);
      if (f) bloque.appendChild(f);
    }
    raiz.appendChild(bloque);
  }

  // ------------------------------------------- LOS PICOS, SIN UNIR NUNCA
  if (d.bajada && d.bajada.picos && d.bajada.picos.length) {
    const bloque = nodo('div', 'rl-bloque');
    const rej = nodo('div', 'rl-picos');
    for (let i = 0; i < d.bajada.picos.length; i++) {
      const p = d.bajada.picos[i];
      const t = nodo('div', 'rl-pico');
      t.appendChild(nodo('span', 'rl-pico-anio', p.anio));
      t.appendChild(nodo('span', 'rl-pico-val', cifra(p.valor)));
      if (p.unidad) t.appendChild(nodo('span', 'rl-pico-uni', p.unidad));
      if (p.que) t.appendChild(nodo('span', 'rl-pico-que', p.que));
      const f = chipsFuentes(p.fuentes);
      if (f) t.appendChild(f);
      rej.appendChild(t);
    }
    bloque.appendChild(rej);
    raiz.appendChild(bloque);
  }

  // -------------------------------------------------------- LOS MOTORES
  if (d.motores && d.motores.length) {
    const bloque = nodo('div', 'rl-bloque');
    const rej = nodo('div', 'rl-rejilla');
    for (let i = 0; i < d.motores.length; i++) {
      const m = d.motores[i];
      const t = nodo('article', 'rl-tarjeta');
      if (m.periodo) t.appendChild(nodo('span', 'rl-periodo', m.periodo));
      t.appendChild(nodo('h4', 'rl-tarjeta-rot', m.rotulo));
      if (m.dato) t.appendChild(nodo('span', 'rl-dato', m.dato));
      if (m.detalle) t.appendChild(nodo('p', 'rl-detalle', m.detalle));
      const f = chipsFuentes(m.fuentes, m.confianza);
      if (f) t.appendChild(f);
      rej.appendChild(t);
    }
    bloque.appendChild(rej);
    raiz.appendChild(bloque);
  }

  // -------------------------------------------------------- LA DISPUTA
  const barrasRelleno = [];
  if (d.disputa && d.disputa.estimaciones && d.disputa.estimaciones.length) {
    const dp = d.disputa;
    const bloque = nodo('section', 'rl-bloque');
    if (dp.pregunta) bloque.appendChild(nodo('h3', 'rl-h', dp.pregunta));
    if (dp.unidad) bloque.appendChild(nodo('p', 'rl-rotulo', dp.unidad));
    if (dp.leyenda) bloque.appendChild(nodo('p', 'rl-detalle', dp.leyenda));

    let tope = 0;
    for (let i = 0; i < dp.estimaciones.length; i++) tope = Math.max(tope, Number(dp.estimaciones[i].valor) || 0);
    if (dp.referencia) tope = Math.max(tope, Number(dp.referencia.valor) || 0);
    tope = tope * 1.18 || 1;

    const cont = nodo('div', 'rl-barras');
    for (let i = 0; i < dp.estimaciones.length; i++) {
      const e = dp.estimaciones[i];
      const fila = nodo('div', 'rl-barra');
      const cab = nodo('div', 'rl-barra-cab');
      cab.appendChild(nodo('span', 'rl-autor', e.autor));
      if (e.anioDato) cab.appendChild(nodo('span', 'rl-anio-dato', e.anioDato));
      cab.appendChild(nodo('span', 'rl-valor', String(e.valor) + (e.unidad || '')));
      fila.appendChild(cab);
      const pista = nodo('div', 'rl-pista');
      const relleno = nodo('div', 'rl-relleno');
      const frac = Math.max(0, Math.min(1, (Number(e.valor) || 0) / tope));
      relleno.style.transform = reducido ? 'scaleX(' + frac + ')' : 'scaleX(0)';
      barrasRelleno.push({ el: relleno, frac: frac });
      pista.appendChild(relleno);
      fila.appendChild(pista);
      if (e.extra) fila.appendChild(nodo('p', 'rl-detalle', e.extra));
      const f = chipsFuentes(e.fuentes, e.confianza);
      if (f) fila.appendChild(f);
      cont.appendChild(fila);
    }
    if (dp.referencia) {
      const ref = nodo('div', 'rl-ref');
      const pc = (Math.max(0, Math.min(1, (Number(dp.referencia.valor) || 0) / tope)) * 100) + '%';
      const linea = nodo('span', 'rl-ref-linea');
      linea.style.left = pc;
      const txt = nodo('span', 'rl-ref-txt',
        (dp.referencia.rotulo || '') + ' ' + String(dp.referencia.valor) + (dp.referencia.unidad || ''));
      txt.style.left = pc;
      ref.appendChild(linea);
      ref.appendChild(txt);
      cont.appendChild(ref);
    }
    bloque.appendChild(cont);
    raiz.appendChild(bloque);
  }

  // ---------------------------------------------------- LOS INSTRUMENTOS
  if (d.instrumentos && d.instrumentos.length) {
    const bloque = nodo('div', 'rl-bloque');
    const rej = nodo('div', 'rl-rejilla');
    for (let i = 0; i < d.instrumentos.length; i++) {
      const n = d.instrumentos[i];
      const t = nodo('article', 'rl-tarjeta');
      if (n.anio) t.appendChild(nodo('span', 'rl-periodo', n.anio));
      t.appendChild(nodo('h4', 'rl-tarjeta-rot', n.rotulo));
      if (n.resumen) t.appendChild(nodo('p', 'rl-resumen', n.resumen));
      if (n.porIsla && n.porIsla.length) {
        let maxIsla = 0;
        for (let j = 0; j < n.porIsla.length; j++) maxIsla = Math.max(maxIsla, Number(n.porIsla[j].valor) || 0);
        const ul = nodo('ul', 'rl-islas');
        ul.setAttribute('role', 'list');
        for (let j = 0; j < n.porIsla.length; j++) {
          const pi = n.porIsla[j];
          const li = nodo('li', 'rl-isla-fila');
          if (pi.aparte) li.setAttribute('data-aparte', 'si');
          li.style.setProperty('--isla', colorDeIsla(resolver, pi.isla));
          li.appendChild(nodo('span', null, pi.rotulo));
          const pista = nodo('span', 'rl-isla-pista');
          const relleno = nodo('span', 'rl-isla-relleno');
          relleno.style.width = (maxIsla ? (Number(pi.valor) / maxIsla) * 100 : 0) + '%';
          pista.appendChild(relleno);
          li.appendChild(pista);
          li.appendChild(nodo('span', 'rl-isla-val', String(pi.valor) + (pi.unidad || '')));
          ul.appendChild(li);
        }
        t.appendChild(ul);
      }
      if (n.detalle) t.appendChild(nodo('p', 'rl-detalle', n.detalle));
      if (n.advertencia) t.appendChild(nodo('p', 'rl-aviso', n.advertencia));
      const f = chipsFuentes(n.fuentes, n.confianza);
      if (f) t.appendChild(f);
      rej.appendChild(t);
    }
    bloque.appendChild(rej);
    raiz.appendChild(bloque);
  }

  /* -------------------------------------------------------------------------
     5. EL LIENZO: GEOMETRIA
     ------------------------------------------------------------------------- */

  const desde = d.ejeTiempo && Number.isFinite(d.ejeTiempo.desde) ? d.ejeTiempo.desde : 1966;
  const hasta = d.ejeTiempo && Number.isFinite(d.ejeTiempo.hasta) ? d.ejeTiempo.hasta : 2026;
  const tramo = Math.max(1, hasta - desde);

  const puntos = (d.subida && d.subida.puntos ? d.subida.puntos : [])
    .filter((p) => Number.isFinite(p.anio) && Number.isFinite(p.valor))
    .slice().sort((a, b) => a.anio - b.anio);

  let topeLlegadas = 0;
  for (let i = 0; i < puntos.length; i++) topeLlegadas = Math.max(topeLlegadas, puntos[i].valor);
  // Aire por encima del maximo: sin el, el punto mas alto se pega al borde y
  // su cifra no tiene donde ponerse.
  const escalaLlegadas = topeLlegadas > 0 ? topeLlegadas * 1.22 : 1;
  // Rejilla a multiplos de cinco millones, derivada del tope: nada redondeado
  // a ojo. Si la serie cambiase de orden de magnitud, el paso se recalcula.
  const pasoRejilla = Math.pow(10, Math.floor(Math.log10(escalaLlegadas))) / 2;
  const rejilla = [];
  for (let v = 0; v <= escalaLlegadas; v += pasoRejilla) rejilla.push(v);

  const nPasos = cierres.length;
  const escalera = cierres.map((c, i) => ({
    cierre: c,
    t: anioFraccion(c.iso),
    antes: nPasos ? (nPasos - i) / nPasos : 0,
    despues: nPasos ? (nPasos - i - 1) / nPasos : 0,
  })).filter((p) => Number.isFinite(p.t));

  const huecos = (d.subida && d.subida.aniosEnLaTablaSinValor) || [];

  const cv = prepararCanvas(lienzo, { decorativo: true, alRedimensionar: alRedimensionar });
  limpiezas.push(() => cv.destruir());
  const c = cv.ctx;

  let geo = null;

  function construirGeometria(w, h) {
    const amplio = w >= AMPLIO;
    const banda = amplio ? BANDA_AMPLIA : BANDA_ESTRECHA;
    const arriba = amplio ? 50 : 70;
    const izq = 2;
    const der = w - 2;
    const ejeY = h - banda - 16;
    const base = ejeY;
    const alto = Math.max(80, base - arriba);
    return {
      w: w, h: h, amplio: amplio, banda: banda,
      izq: izq, der: der, ancho: Math.max(10, der - izq),
      arriba: arriba, base: base, alto: alto,
      tamFecha: amplio ? 10 : 9,
    };
  }

  function x(anio) {
    return geo.izq + ((anio - desde) / tramo) * geo.ancho;
  }
  function yLlegadas(valor) {
    return geo.base - (valor / escalaLlegadas) * geo.alto;
  }
  function yNivel(nivel) {
    return geo.base - nivel * geo.alto;
  }

  // Nivel de la escalera en un instante dado (funcion escalonada).
  function nivelEn(t) {
    let nivel = 1;
    for (let i = 0; i < escalera.length; i++) {
      if (t >= escalera[i].t) nivel = escalera[i].despues;
    }
    return nivel;
  }

  // Valor de la polilinea de llegadas en un instante. Solo para BUSCAR el
  // corte geometrico: no se usa para pintar ningun valor ni para rotular nada.
  function llegadasEn(t) {
    if (!puntos.length) return null;
    if (t < puntos[0].anio || t > puntos[puntos.length - 1].anio) return null;
    for (let i = 1; i < puntos.length; i++) {
      if (t <= puntos[i].anio) {
        const a = puntos[i - 1], b = puntos[i];
        const f = (t - a.anio) / Math.max(1e-6, b.anio - a.anio);
        return a.valor + (b.valor - a.valor) * f;
      }
    }
    return puntos[puntos.length - 1].valor;
  }

  // Donde se cortan las dos escalas. NO es una fecha y no se rotula como tal:
  // solo sirve para colocar el rotulo fijo y para saber donde frenar el tiempo.
  function buscarCruce() {
    if (!puntos.length || !escalera.length) return null;
    const t0 = puntos[0].anio, t1 = puntos[puntos.length - 1].anio;
    const n = 1200;
    let previo = null;
    for (let i = 0; i <= n; i++) {
      const t = t0 + ((t1 - t0) * i) / n;
      const v = llegadasEn(t);
      if (v === null) continue;
      const dif = yNivel(nivelEn(t)) - yLlegadas(v);
      if (previo !== null && previo < 0 && dif >= 0) {
        return { t: t, y: yLlegadas(v) };
      }
      previo = dif;
    }
    return null;
  }

  /* -------------------------------------------------------------------------
     6. EL LIENZO: PINTADO
     ------------------------------------------------------------------------- */

  function pintar(frente) {
    if (!geo) return;
    const w = geo.w, h = geo.h;
    cv.limpiar();

    const tinta = resolver('--tinta');
    const suave = resolver('--tinta-suave');
    const tenue = resolver('--tinta-tenue');
    const borde = resolver('--borde');
    const acento = resolver('--acento');
    const calido = resolver('--acento-calido');
    const tierra = resolver('--tierra-roja');
    const ausente = resolver('--isla-kahoolawe');
    const fondo = resolver('--lava-0');
    const vidrio = resolver('--vidrio');
    const fTexto = resolver('--fuente-texto');
    const fTitulo = resolver('--fuente-titulo');
    const fDato = resolver('--fuente-dato');

    const frenteX = geo.izq + frente * geo.ancho;
    const entradaGeneral = facil.salida(Math.min(1, frente / 0.06));

    // --- rejilla y escala de llegadas (dentro del area: no roba ancho) -----
    c.save();
    c.globalAlpha = 0.9 * entradaGeneral;
    for (let i = 0; i < rejilla.length; i++) {
      const v = rejilla[i];
      const yy = yLlegadas(v);
      c.strokeStyle = i === 0 ? conAlfa(tenue, 0.55) : borde;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(geo.izq, Math.round(yy) + 0.5);
      c.lineTo(geo.der, Math.round(yy) + 0.5);
      c.stroke();
      if (i > 0) {
        pintarTexto(c, cifra(v), geo.der, yy - 5, {
          tam: geo.amplio ? 10.5 : 9.5, color: tenue, alinear: 'right', fuente: fDato,
        });
      }
    }
    c.restore();

    // --- reglas del eje de tiempo -----------------------------------------
    const reglas = (d.ejeTiempo && d.ejeTiempo.reglas) || [];
    for (let i = 0; i < reglas.length; i++) {
      const r = reglas[i];
      if (!Number.isFinite(r.anio)) continue;
      const rx = Math.round(x(r.anio)) + 0.5;
      const ap = aparicion(frenteX, x(r.anio), 40);
      if (ap <= 0.01) continue;
      c.save();
      c.globalAlpha = ap;
      c.strokeStyle = conAlfa(tenue, 0.35);
      c.lineWidth = 1;
      c.setLineDash([3, 5]);
      c.beginPath();
      c.moveTo(rx, geo.arriba - 8);
      c.lineTo(rx, geo.base);
      c.stroke();
      c.setLineDash([]);
      pintarTexto(c, String(r.anio), Math.min(rx + 5, geo.der - 26), geo.arriba - 12, {
        tam: geo.amplio ? 11 : 10, color: calido, fuente: fDato,
      });
      if (geo.amplio && r.rotulo) {
        const siguiente = i + 1 < reglas.length ? x(reglas[i + 1].anio) : geo.der;
        const hueco = Math.max(70, siguiente - rx - 14);
        // Por debajo de la huella mas alta de la escalera, no encima de ella.
        pintarTexto(c, r.rotulo, rx + 5, geo.arriba + 24, {
          tam: 10.5, color: suave, fuente: fTexto, maxAncho: Math.min(hueco, 190), maxLineas: 2, alto: 13,
        });
      }
      c.restore();
    }

    // --- la escalera que baja ---------------------------------------------
    if (escalera.length) {
      c.save();
      c.beginPath();
      c.rect(geo.izq - 2, geo.arriba - 30, Math.max(0, frenteX - geo.izq + 2), geo.alto + 60);
      c.clip();

      // Area bajo la escalera: muy tenue a proposito. La forma es la que
      // cuenta (peldanos discretos), no la superficie.
      const grad = c.createLinearGradient(0, geo.arriba, 0, geo.base);
      grad.addColorStop(0, conAlfa(tierra, 0.17));
      grad.addColorStop(1, conAlfa(tierra, 0.01));
      c.beginPath();
      c.moveTo(geo.izq, geo.base);
      c.lineTo(geo.izq, yNivel(1));
      for (let i = 0; i < escalera.length; i++) {
        const px = x(escalera[i].t);
        c.lineTo(px, yNivel(escalera[i].antes));
        c.lineTo(px, yNivel(escalera[i].despues));
      }
      c.lineTo(geo.der, yNivel(escalera[escalera.length - 1].despues));
      c.lineTo(geo.der, geo.base);
      c.closePath();
      c.fillStyle = grad;
      c.fill();

      // Las huellas horizontales, en tierra roja.
      c.strokeStyle = tierra;
      c.lineWidth = 2;
      c.lineCap = 'butt';
      c.beginPath();
      c.moveTo(geo.izq, yNivel(1));
      for (let i = 0; i < escalera.length; i++) {
        const px = x(escalera[i].t);
        c.lineTo(px, yNivel(escalera[i].antes));
        c.moveTo(px, yNivel(escalera[i].despues));
      }
      c.lineTo(geo.der, yNivel(escalera[escalera.length - 1].despues));
      c.stroke();

      // Las caidas, cada una en el color de SU isla.
      for (let i = 0; i < escalera.length; i++) {
        const p = escalera[i];
        const px = Math.round(x(p.t)) + 0.5;
        c.strokeStyle = colorDeIsla(resolver, p.cierre.isla);
        c.lineWidth = p.cierre.destacar ? 3 : 2;
        c.beginPath();
        c.moveTo(px, yNivel(p.antes));
        c.lineTo(px, yNivel(p.despues));
        c.stroke();
      }
      c.restore();

      // Los nudos de cada caida, fuera del recorte para que aparezcan uno a uno.
      for (let i = 0; i < escalera.length; i++) {
        const p = escalera[i];
        const px = x(p.t);
        const ap = aparicion(frenteX, px, 22);
        if (ap <= 0.01) continue;
        const color = colorDeIsla(resolver, p.cierre.isla);
        const yy = yNivel(p.despues);
        c.save();
        c.globalAlpha = ap;
        if (p.cierre.destacar) brillo(c, px, yy, 13, color, { intensidad: 0.5 });
        c.fillStyle = fondo;
        c.beginPath();
        c.arc(px, yy, p.cierre.destacar ? 5 : 3.6, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = color;
        c.lineWidth = p.cierre.destacar ? 2.4 : 1.6;
        c.stroke();
        c.restore();
      }
    }

    // --- el eje del tiempo -------------------------------------------------
    c.save();
    c.globalAlpha = entradaGeneral;
    c.strokeStyle = conAlfa(tenue, 0.55);
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(geo.izq, Math.round(geo.base) + 0.5);
    c.lineTo(geo.der, Math.round(geo.base) + 0.5);
    c.stroke();
    c.restore();

    // --- los anios que la tabla tiene y nosotros no transcribimos ---------
    for (let i = 0; i < huecos.length; i++) {
      const a = huecos[i];
      if (!Number.isFinite(a) || a < desde || a > hasta) continue;
      const hx = Math.round(x(a)) + 0.5;
      const ap = aparicion(frenteX, x(a), 24);
      if (ap <= 0.01) continue;
      c.save();
      c.globalAlpha = 0.8 * ap;
      c.strokeStyle = ausente;
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(hx, geo.base - 1);
      c.lineTo(hx, geo.base - 9);
      c.stroke();
      c.beginPath();
      c.arc(hx, geo.base - 12.5, 2, 0, Math.PI * 2);
      c.stroke();
      c.restore();
    }

    // --- las llegadas: puntos observados y el hueco a la vista ------------
    if (puntos.length) {
      c.save();
      c.beginPath();
      c.rect(geo.izq - 2, geo.arriba - 30, Math.max(0, frenteX - geo.izq + 2), geo.alto + 60);
      c.clip();
      c.strokeStyle = conAlfa(acento, 0.5);
      c.lineWidth = 1.4;
      c.setLineDash([2, 6]);
      c.lineCap = 'round';
      c.beginPath();
      for (let i = 0; i < puntos.length; i++) {
        const px = x(puntos[i].anio), py = yLlegadas(puntos[i].valor);
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      c.setLineDash([]);
      c.restore();

      // Rotulos de los puntos, colocados arriba o abajo segun la forma de la
      // serie y separados en vertical cuando se pisan.
      const etiquetas = [];
      for (let i = 0; i < puntos.length; i++) {
        const p = puntos[i];
        const px = x(p.anio), py = yLlegadas(p.valor);
        const ap = aparicion(frenteX, px, 26);
        const anterior = i > 0 ? puntos[i - 1].valor : -Infinity;
        const siguiente = i < puntos.length - 1 ? puntos[i + 1].valor : -Infinity;
        const esValle = p.valor < anterior && p.valor < siguiente;
        const derecha = px > geo.izq + geo.ancho * 0.72;
        const tam = geo.amplio ? 12 : 11;
        const mAnc = geo.amplio ? 150 : 108;
        const lineas = [cifra(p.valor), String(p.anio)];
        if (p.etiqueta) lineas.push(p.etiqueta);
        const mid = medir(c, p.etiqueta || '', { tam: tam - 2, familia: fTexto, maxAncho: mAnc, alto: 12 });
        const altoCaja = 15 + 12 + (p.etiqueta ? mid.alto : 0);
        let cajaY = esValle ? py + 16 : py - 12 - altoCaja;
        if (cajaY < geo.arriba - 6) cajaY = py + 16;
        if (cajaY + altoCaja > geo.base - 4) cajaY = py - 12 - altoCaja;
        etiquetas.push({
          p: p, px: px, py: py, ap: ap, derecha: derecha, tam: tam, mAnc: mAnc,
          y: cajaY, alto: altoCaja, lineas: lineas, etiquetaLineas: mid.lineas,
        });
      }
      // Separacion vertical entre rotulos del mismo lado.
      for (let i = 1; i < etiquetas.length; i++) {
        const a = etiquetas[i - 1], b = etiquetas[i];
        if (Math.abs(b.px - a.px) > 84 || a.derecha !== b.derecha) continue;
        if (b.y < a.y + a.alto + 6 && b.y + b.alto + 6 > a.y) {
          b.y = a.y + a.alto + 8;
          if (b.y + b.alto > geo.base - 4) b.y = Math.max(geo.arriba, a.y - b.alto - 8);
        }
      }

      for (let i = 0; i < etiquetas.length; i++) {
        const e = etiquetas[i];
        if (e.ap <= 0.01) continue;
        const esMax = e.p.valor === topeLlegadas;
        c.save();
        c.globalAlpha = e.ap;
        if (esMax) brillo(c, e.px, e.py, 16, acento, { intensidad: 0.55 });
        c.fillStyle = fondo;
        c.beginPath();
        c.arc(e.px, e.py, esMax ? 5.2 : 4.2, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = acento;
        c.lineWidth = esMax ? 2.6 : 1.8;
        c.stroke();

        const tx = e.derecha ? e.px - 9 : e.px + 9;
        const alinear = e.derecha ? 'right' : 'left';
        // Hilo corto del punto a su rotulo: sin el, a dos pixeles de otro
        // punto no se sabe de quien es la cifra.
        c.strokeStyle = conAlfa(acento, 0.45);
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(e.px, e.py);
        c.lineTo(tx, e.y + (e.y > e.py ? 2 : e.alto - 2));
        c.stroke();

        let cy = e.y + 13;
        pintarTexto(c, e.lineas[0], tx, cy, {
          tam: e.tam + 1, peso: 600, color: tinta, alinear: alinear, fuente: fDato,
        });
        cy += 12;
        pintarTexto(c, e.lineas[1], tx, cy, {
          tam: e.tam - 2, color: calido, alinear: alinear, fuente: fDato,
        });
        if (e.p.etiqueta) {
          pintarTexto(c, e.p.etiqueta, tx, cy + 13, {
            tam: e.tam - 2, color: suave, alinear: alinear, fuente: fTexto,
            maxAncho: e.mAnc, alto: 12,
          });
        }
        c.restore();
      }
    }

    // --- titulos de las dos series ----------------------------------------
    c.save();
    c.globalAlpha = entradaGeneral;
    const yIzq = geo.amplio ? 18 : 18;
    c.fillStyle = tierra;
    c.fillRect(geo.izq, yIzq - 7, 16, 2);
    pintarTexto(c, (d.bajada && d.bajada.rotulo) || '', geo.izq + 22, yIzq, {
      tam: geo.amplio ? 13 : 12, peso: 600, color: tinta, fuente: fTexto,
    });
    const yDer = geo.amplio ? 18 : 40;
    const rotDer = (d.subida && d.subida.rotulo) || '';
    const uniDer = (d.subida && d.subida.unidad) || '';
    const anchoUni = uniDer ? medir(c, uniDer, { tam: geo.amplio ? 11 : 10, familia: fTexto }).ancho : 0;
    if (uniDer) {
      pintarTexto(c, uniDer, geo.der, yDer, {
        tam: geo.amplio ? 11 : 10, color: tenue, alinear: 'right', fuente: fTexto,
      });
    }
    pintarTexto(c, rotDer, geo.der - (anchoUni ? anchoUni + 10 : 0), yDer, {
      tam: geo.amplio ? 13 : 12, peso: 600, color: acento, alinear: 'right', fuente: fTexto,
    });
    c.restore();

    // --- la banda de fechas: la lista de defunciones ----------------------
    if (escalera.length) {
      const yBanda = geo.base + 14;
      const altoTxt = geo.banda - 18;
      const crudas = escalera.map((p) => x(p.t));
      const colocadas = separar(crudas, SEP_FECHAS, geo.izq + 6, geo.der - 4);
      for (let i = 0; i < escalera.length; i++) {
        const p = escalera[i];
        const ap = aparicion(frenteX, x(p.t), 22);
        if (ap <= 0.01) continue;
        const color = colorDeIsla(resolver, p.cierre.isla);
        const px = x(p.t);
        const lx = colocadas[i];
        c.save();
        c.globalAlpha = ap;
        // Hilo desde el peldano hasta su fecha.
        c.strokeStyle = conAlfa(color, 0.55);
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(px, yNivel(p.despues) + 6);
        c.lineTo(px, geo.base + 4);
        c.lineTo(lx, yBanda - 1);
        c.stroke();
        c.translate(lx, yBanda + altoTxt);
        c.rotate(-Math.PI / 2);
        c.font = (p.cierre.destacar ? 600 : 400) + ' ' +
          (p.cierre.destacar ? geo.tamFecha + 1 : geo.tamFecha) + 'px ' + fDato;
        c.fillStyle = p.cierre.destacar ? color : suave;
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText(String(p.cierre.fecha), 0, 0);
        c.restore();
      }
    }

    // --- el rotulo FIJO del cruce ------------------------------------------
    const cruce = geo.cruce;
    if (cruce && d.relevo && d.relevo.texto) {
      const cx = x(cruce.t), cy = cruce.y;
      const llegado = frente >= cruce.frente - 0.001;
      // Durante el freno el rotulo entra (pulso 1 -> 0); despues ya esta fijo.
      const ap = !llegado ? 0
        : frente > cruce.frente + 0.001 ? 1
          : facil.salida(1 - (geo.pulso || 0));
      if (llegado) {
        // El anillo: el instante en que el tiempo se detiene.
        c.save();
        c.globalAlpha = 0.95;
        c.strokeStyle = calido;
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(cx, cy, 7.5, 0, Math.PI * 2);
        c.stroke();
        c.globalAlpha = 0.35;
        c.beginPath();
        c.arc(cx, cy, 7.5 + 7 * (geo.pulso || 0), 0, Math.PI * 2);
        c.stroke();
        c.restore();

        const anchoPanel = Math.min(geo.amplio ? 312 : 176, geo.ancho * 0.52);
        const tamTxt = geo.amplio ? 15 : 13;
        const m = medir(c, d.relevo.texto, {
          tam: tamTxt, familia: fTitulo, maxAncho: anchoPanel - 28, alto: Math.round(tamTxt * 1.4),
        });
        const altoPanel = m.alto + 26;
        const panelX = geo.izq + 10;
        const panelY = Math.max(geo.arriba + 4, geo.base - 10 - altoPanel);
        c.save();
        c.globalAlpha = Math.max(0, Math.min(1, ap));
        caja(c, panelX, panelY, anchoPanel, altoPanel, 10);
        c.fillStyle = vidrio;
        c.fill();
        c.strokeStyle = conAlfa(calido, 0.5);
        c.lineWidth = 1;
        c.stroke();
        c.beginPath();
        c.moveTo(panelX, panelY + 10);
        c.lineTo(panelX, panelY + altoPanel - 10);
        c.lineWidth = 2;
        c.strokeStyle = calido;
        c.stroke();
        pintarTexto(c, d.relevo.texto, panelX + 14, panelY + 14 + tamTxt, {
          tam: tamTxt, color: tinta, fuente: fTitulo,
          maxAncho: anchoPanel - 28, alto: Math.round(tamTxt * 1.4),
        });
        flecha(c, { x: panelX + anchoPanel, y: panelY + 12 }, { x: cx - 10, y: cy + 4 }, {
          grosor: 1, color: conAlfa(calido, 0.55), curva: 0.14, cabeza: 0, recorte: 2,
        });
        c.restore();
      }
    }
  }

  /* -------------------------------------------------------------------------
     7. TIEMPO: un solo barrido, con un freno real en el cruce
     ------------------------------------------------------------------------- */

  let frenteActual = reducido || !puedeAnimar ? 1 : 0;
  let arrancado = reducido || !puedeAnimar;
  let t0 = 0;
  let pararRaf = null;
  let anunciado = false;

  function frenteDeTiempo(ms) {
    const corte = geo && geo.cruce ? geo.cruce.frente : 0.55;
    if (ms <= MS_TRAMO_A) return facil.suave(ms / MS_TRAMO_A) * corte;
    if (ms <= MS_TRAMO_A + MS_FRENO) return corte;
    const resto = ms - MS_TRAMO_A - MS_FRENO;
    if (resto >= MS_TRAMO_B) return 1;
    return corte + facil.suave(resto / MS_TRAMO_B) * (1 - corte);
  }

  function pulsoDeTiempo(ms) {
    if (!(ms > MS_TRAMO_A) || ms > MS_TRAMO_A + MS_FRENO) return 0;
    const p = (ms - MS_TRAMO_A) / MS_FRENO;
    return 1 - facil.salida(p);
  }

  function marco() {
    const ahora = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    if (!t0) t0 = ahora;
    const ms = ahora - t0;
    if (geo) geo.pulso = pulsoDeTiempo(ms);
    frenteActual = frenteDeTiempo(ms);
    pintar(frenteActual);
    if (ms >= MS_TOTAL) {
      frenteActual = 1;
      if (geo) geo.pulso = 0;
      pintar(1);
      if (pararRaf) { pararRaf(); pararRaf = null; }
      if (!anunciado && ctx && typeof ctx.anuncia === 'function' && d.relevo && d.relevo.texto) {
        anunciado = true;
        ctx.anuncia(d.relevo.texto);
      }
    }
  }

  function arrancar() {
    if (arrancado) return;
    arrancado = true;
    t0 = 0;
    const paro = ctx.raf(marco);
    pararRaf = typeof paro === 'function' ? paro : null;
    limpiezas.push(() => { if (pararRaf) { pararRaf(); pararRaf = null; } });
    for (let i = 0; i < barrasRelleno.length; i++) {
      barrasRelleno[i].el.style.transform = 'scaleX(' + barrasRelleno[i].frac + ')';
    }
  }

  function alRedimensionar(w, h) {
    geo = construirGeometria(w, h);
    const cruce = buscarCruce();
    if (cruce) {
      geo.cruce = {
        t: cruce.t, y: cruce.y,
        frente: Math.max(0.02, Math.min(0.98, (cruce.t - desde) / tramo)),
      };
    }
    geo.pulso = 0;
    pintar(frenteActual);
  }

  // Arranque cuando la grafica entra en pantalla: el barrido es el tiempo, y
  // no tiene sentido que ocurra donde nadie lo ve.
  if (!reducido && puedeAnimar && typeof IntersectionObserver === 'function') {
    const obs = new IntersectionObserver((entradas) => {
      for (let i = 0; i < entradas.length; i++) {
        if (entradas[i].isIntersecting) { arrancar(); obs.disconnect(); }
      }
    }, { threshold: 0.2 });
    obs.observe(lienzo);
    limpiezas.push(() => obs.disconnect());
  } else if (!reducido && puedeAnimar) {
    arrancar();
  } else {
    for (let i = 0; i < barrasRelleno.length; i++) {
      barrasRelleno[i].el.style.transform = 'scaleX(' + barrasRelleno[i].frac + ')';
    }
  }

  return {
    destruir() {
      for (let i = limpiezas.length - 1; i >= 0; i--) {
        try { limpiezas[i](); } catch (e) { /* una limpieza no debe tumbar al resto */ }
      }
      limpiezas.length = 0;
      geo = null;
      if (raiz.parentNode) raiz.parentNode.removeChild(raiz);
    },
  };
}
