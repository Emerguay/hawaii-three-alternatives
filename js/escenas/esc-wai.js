// ---------------------------------------------------------------------------
// js/escenas/esc-wai.js  ·  ESCENA 'wai'  ·  seccion 8, racimo "damage"
// "The water, the house and the way out"
// ---------------------------------------------------------------------------
// Comentarios en espanol sin tildes (ASCII). El archivo no contiene NI UNA
// frase visible: todo el texto sale de datos.escenaDatos, ya escrito en
// ingles por los redactores. Tampoco contiene un solo hex: el color se lee
// siempre con ctx.token('--x').
//
// TRES BLOQUES ENCADENADOS, de arriba abajo, sin scroll horizontal:
//
//   A · ocupacion  La ocupacion diaria. Cien siluetas de residente por isla y,
//                  despues de un hueco de una silueta, las siluetas de
//                  visitante que corresponden al censo diario medio, a LA
//                  MISMA ESCALA (de ahi que el hueco sea una silueta y no un
//                  margen a ojo). Las de cada isla entran de una en una, con
//                  el mismo paso de tiempo para todas, asi que la DURACION de
//                  la entrada es la carga: Kauaʻi sigue llenandose mucho
//                  despues de que Oʻahu haya terminado. Y se quedan ahi. No
//                  hay bucle que vacie la isla, porque el censo diario no baja
//                  ningun dia del ano.
//   B · tijera     La asequibilidad. Una linea horizontal fija = el ingreso
//                  mediano del hogar (la referencia del 100 %). Desde el mismo
//                  pivote se abren las hojas del ingreso NECESARIO. Las dos
//                  abren hacia arriba porque las dos estan por encima del
//                  100: la cuna rellena es la brecha. Se abre, se detiene, y
//                  entonces aterrizan la cifra y el rotulo del ano.
//   C · volteo     El dato que define el trabajo. Dos barras apiladas al
//                  100 % y la cinta que las une: el borde dentro/fuera cae en
//                  55 en 2010 y en 47 en 2020, asi que la cinta CRUZA la linea
//                  de la mitad. Es la unica animacion del bloque y es la que
//                  significa algo: el borde de 2020 sale del sitio que tenia
//                  en 2010 y se va al suyo. El total flota abajo a la derecha.
//
// Los bloques D (`salida`), E (`agua`) y F (`lahaina`) de escenaDatos NO se
// dibujan aqui: el encargo de esta escena son tres bloques. Su contenido vive
// en `texto` (la prosa de la seccion), que los cita entero.
//
// Lo que esta escena NO pinta y por que: `ocupacion.contexto` (llegadas y
// gasto) y `tijera.compradoresFuera` no traen en escenaDatos una frase que
// diga de que son esos porcentajes, y la regla antiinvencion prohibe que la
// escena se la escriba. Antes una cifra menos que un rotulo inventado.
// ---------------------------------------------------------------------------

import { prepararCanvas, texto } from '../lib/dibujo.js';
import { facil } from '../lib/animacion.js';
import { token as tokenGlobal, alfa, ISLAS } from '../lib/color.js';

export const meta = { id: 'wai', necesita: ['canvas'] };

// --- utilidades -------------------------------------------------------------

// El signo que pide el contrato para un valor aproximado. La escena no decide
// nada: solo traduce el campo `comparador` del dato a su signo.
const SIGNOS = {
  'exacto': '',
  'mas-de': '>',
  'alrededor-de': '≈',
  'menos-de': '<'
};

const PCT = '%';
const SEP = ' · ';

function n0(v) {
  return Number(v).toLocaleString('en-US');
}

function n1(v) {
  return Number(v).toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

function signo(comparador) {
  const s = SIGNOS[comparador];
  return s ? s + ' ' : '';
}

function limitar(v, a, b) {
  return v < a ? a : (v > b ? b : v);
}

function crear(tag, clase, contenido) {
  const n = document.createElement(tag);
  if (clase) n.className = clase;
  if (contenido !== undefined && contenido !== null && contenido !== '') n.textContent = String(contenido);
  return n;
}

// Token de isla a partir de la clave ASCII del dato. Si la clave no es una de
// las ocho islas de HRS 5-16.5 (el caso de `estado`), se cae al monocromo de
// --acento, que es la regla del sistema de color.
function tokenIsla(clave) {
  return ISLAS.indexOf(clave) >= 0 ? '--isla-' + clave : '--acento';
}

// ---------------------------------------------------------------------------
// EL CSS DE LA ESCENA. Cero colores literales: todo var(--x).
// Va dentro del envoltorio, asi que se va solo cuando se vacia el elemento.
// ---------------------------------------------------------------------------
const CSS = `
.esc-wai{display:flex;flex-direction:column;gap:var(--e-8);font-family:var(--fuente-texto);color:var(--tinta);max-width:62rem;margin:0 auto;}
.esc-wai *{min-width:0;}
.wai-bloque{display:flex;flex-direction:column;gap:var(--e-4);margin:0;}
.wai-cab{display:flex;flex-direction:column;gap:var(--e-2);border-top:1px solid var(--borde);padding-top:var(--e-3);}
.wai-cab-fila{display:flex;align-items:baseline;justify-content:space-between;gap:var(--e-3);}
.wai-titulo{font-family:var(--fuente-titulo);font-weight:500;font-size:var(--t-l);line-height:1.22;margin:0;text-wrap:balance;}
.wai-anio{flex:0 0 auto;font-family:var(--fuente-dato);font-size:var(--t-xs);color:var(--tinta-tenue);font-variant-numeric:tabular-nums;letter-spacing:0.16em;}
.wai-unidad{font-size:var(--t-xs);color:var(--tinta-tenue);line-height:1.4;}
.wai-lienzo{position:relative;width:100%;}
.wai-lectura{font-family:var(--fuente-titulo);font-size:var(--t-m);line-height:1.5;color:var(--tinta-suave);max-width:44ch;margin:0;}
.wai-nota{font-size:var(--t-xs);line-height:1.6;color:var(--tinta-tenue);max-width:66ch;margin:0;}
.wai-notas{display:flex;flex-direction:column;gap:var(--e-2);}
.wai-leyenda{display:flex;flex-wrap:wrap;gap:var(--e-2) var(--e-5);align-items:center;list-style:none;margin:0;padding:0;}
.wai-leyenda li{display:flex;align-items:center;gap:var(--e-2);font-size:var(--t-xs);color:var(--tinta-suave);}
.wai-punto{width:0.6rem;height:0.6rem;border-radius:50%;flex:0 0 auto;}
.wai-capaz{display:flex;align-items:center;gap:var(--e-3);font-size:var(--t-s);color:var(--tinta-suave);margin:0;flex-wrap:wrap;}
.wai-cuartos{display:flex;gap:3px;flex:0 0 auto;}
.wai-cuarto{width:0.55rem;height:0.9rem;border:1px solid var(--borde);border-radius:1px;}
.wai-cuarto-lleno{background:var(--acento);border-color:var(--acento);}
.wai-capaz-anio{font-family:var(--fuente-dato);font-variant-numeric:tabular-nums;color:var(--tinta-tenue);}
@media (max-width:28rem){
  .esc-wai{gap:var(--e-6);}
  .wai-cab-fila{flex-direction:column;align-items:flex-start;gap:var(--e-1);}
}
`;

// ---------------------------------------------------------------------------
// MONTAR
// ---------------------------------------------------------------------------
export function montar(el, datos, ctx) {
  const d = (datos && datos.escenaDatos) || {};
  const oc = d.ocupacion || null;
  const tj = d.tijera || null;
  const vt = d.volteo || null;

  const contexto = ctx || {};
  const tk = typeof contexto.token === 'function'
    ? function (n) { return contexto.token(n); }
    : function (n) { return tokenGlobal(n); };
  const anuncia = typeof contexto.anuncia === 'function' ? contexto.anuncia : function () {};
  // Si el nucleo no da bucle, la escena NO pide requestAnimationFrame por su
  // cuenta: se comporta como reducido y pinta el estado final. Asi el contrato
  // (nunca rAF directo, nunca setInterval) se cumple sin excepciones.
  const hayBucle = typeof contexto.raf === 'function';
  const reducido = contexto.reducido === true || !hayBucle;

  const curva = facil.salida;
  const suave = facil.suave;

  // Rampa 0..1 de una animacion que arranca en `ret` y dura `dur`.
  function ramp(t, ret, dur, f) {
    if (dur <= 0) return t >= ret ? 1 : 0;
    return (f || curva)(limitar((t - ret) / dur, 0, 1));
  }

  // -------------------------------------------------------------------------
  // DOM
  // -------------------------------------------------------------------------
  const raiz = crear('div', 'esc-wai');
  const hoja = document.createElement('style');
  hoja.textContent = CSS;
  raiz.appendChild(hoja);

  function cabecera(fig, titulo, anio, unidad) {
    const cap = crear('figcaption', 'wai-cab');
    const fila = crear('div', 'wai-cab-fila');
    if (titulo) fila.appendChild(crear('h3', 'wai-titulo', titulo));
    if (anio !== undefined && anio !== null) fila.appendChild(crear('span', 'wai-anio', anio));
    cap.appendChild(fila);
    if (unidad) cap.appendChild(crear('p', 'wai-unidad', unidad));
    fig.appendChild(cap);
    return cap;
  }

  function lienzo(fig, altoInicial) {
    const caja = crear('div', 'wai-lienzo');
    caja.style.height = altoInicial + 'px';
    fig.appendChild(caja);
    return caja;
  }

  function notas(fig, lista) {
    const cont = crear('div', 'wai-notas');
    let hay = false;
    for (let i = 0; i < lista.length; i++) {
      if (!lista[i]) continue;
      cont.appendChild(crear('p', 'wai-nota', lista[i]));
      hay = true;
    }
    if (hay) fig.appendChild(cont);
  }

  function listaOculta(fig, items) {
    if (!items.length) return;
    const ul = crear('ul', 'solo-lectores');
    ul.setAttribute('role', 'list');
    for (let i = 0; i < items.length; i++) ul.appendChild(crear('li', null, items[i]));
    fig.appendChild(ul);
  }

  // -------------------------------------------------------------------------
  // A · OCUPACION DIARIA
  // -------------------------------------------------------------------------
  let A = null;

  if (oc && Array.isArray(oc.islas) && oc.islas.length) {
    const fig = crear('figure', 'wai-bloque');
    cabecera(fig, oc.titulo, oc.anio, null);
    const caja = lienzo(fig, 520);

    // Las filas: las islas por `orden` y, separado por un filete, el estado
    // entero, que NO es una isla y por tanto va en el monocromo de --acento.
    const filas = oc.islas.slice().sort(function (a, b) {
      return (a.orden || 0) - (b.orden || 0);
    }).map(function (is) {
      return {
        clave: is.id,
        nombre: is.nombre,
        porCien: Number(is.porCien) || 0,
        esEstado: false,
        tokenColor: tokenIsla(is.id)
      };
    });
    if (oc.estado && typeof oc.estado.porCien === 'number') {
      filas.push({
        clave: null,
        nombre: oc.estado.nombre,
        porCien: Number(oc.estado.porCien) || 0,
        esEstado: true,
        tokenColor: '--acento'
      });
    }

    const base = Number(oc.base) > 0 ? Math.round(Number(oc.base)) : 100;
    const maxSlots = filas.reduce(function (m, f) {
      return Math.max(m, Math.ceil(f.porCien));
    }, 0);
    // Mismo paso de tiempo por silueta en todas las filas: la duracion ES la
    // carga. Nada de normalizar para que acaben juntas.
    const PASO_VIS = 46;
    const RET_VIS = 560;
    const durA = RET_VIS + maxSlots * PASO_VIS + 300;

    const items = [];
    for (let i = 0; i < filas.length; i++) {
      items.push(filas[i].nombre + ', ' + n1(filas[i].porCien) + ' ' + (oc.unidad || ''));
    }
    listaOculta(fig, items);

    if (oc.lectura) fig.appendChild(crear('p', 'wai-lectura', oc.lectura));
    notas(fig, [oc.notaFija, oc.notaDenominador]);
    raiz.appendChild(fig);

    A = { caja: caja, filas: filas, base: base, pasoVis: PASO_VIS, retVis: RET_VIS, dur: durA, t: 0, armado: false, anunciado: false, layout: null, cv: null };
  }

  // -------------------------------------------------------------------------
  // B · LA TIJERA
  // -------------------------------------------------------------------------
  let B = null;

  if (tj && Array.isArray(tj.series) && tj.series.length) {
    const fig = crear('figure', 'wai-bloque');
    cabecera(fig, tj.titulo, null, tj.unidad);
    const caja = lienzo(fig, 320);

    const items = [];
    for (let i = 0; i < tj.series.length; i++) {
      const s = tj.series[i];
      const ps = s.puntos || [];
      for (let j = 0; j < ps.length; j++) {
        items.push(s.etiqueta + ', ' + ps[j].anio + ': ' + signo(ps[j].comparador) + n0(ps[j].pct) + PCT);
      }
    }
    if (tj.referencia) {
      items.push(n0(tj.referencia.pct) + PCT + ', ' + tj.referencia.etiqueta);
    }
    listaOculta(fig, items);

    // `capaz`: la fraccion de hogares, con su glifo de cuartos. El texto ya
    // dice "fewer than", asi que el signo del comparador no se repite.
    if (tj.capaz && tj.capaz.texto) {
      const p = crear('p', 'wai-capaz');
      const cuartos = crear('span', 'wai-cuartos');
      cuartos.setAttribute('aria-hidden', 'true');
      const fr = Number(tj.capaz.fraccion) > 0 ? Number(tj.capaz.fraccion) : 0.25;
      const celdas = Math.max(2, Math.round(1 / fr));
      for (let k = 0; k < celdas; k++) {
        cuartos.appendChild(crear('span', 'wai-cuarto' + (k === 0 ? ' wai-cuarto-lleno' : '')));
      }
      p.appendChild(cuartos);
      p.appendChild(crear('span', null, tj.capaz.texto));
      if (tj.capaz.anio) p.appendChild(crear('span', 'wai-capaz-anio', tj.capaz.anio));
      fig.appendChild(p);
    }

    notas(fig, [tj.notaFija]);
    raiz.appendChild(fig);

    const ref = (tj.referencia && Number(tj.referencia.pct)) || 100;
    const tope = Number(tj.tope) > ref ? Number(tj.tope) : ref + 100;

    // Hojas: una por punto. Las de la serie destacada primero, para que la
    // cuna grande quede detras y la pequena encima.
    const hojas = [];
    for (let i = 0; i < tj.series.length; i++) {
      const s = tj.series[i];
      const ps = s.puntos || [];
      for (let j = 0; j < ps.length; j++) {
        hojas.push({
          serie: s.id,
          etiqueta: s.etiqueta,
          destacar: s.destacar === true,
          anio: ps[j].anio,
          pct: Number(ps[j].pct) || ref,
          aprox: ps[j].aprox === true,
          comparador: ps[j].comparador
        });
      }
    }
    hojas.sort(function (a, b) {
      if (a.aprox !== b.aprox) return a.aprox ? 1 : -1;   // los firmes delante
      return b.pct - a.pct;                               // la cuna grande, detras
    });

    B = { caja: caja, ref: ref, tope: tope, hojas: hojas, t: 0, armado: false, dur: 2060, layout: null, cv: null };
  }

  // -------------------------------------------------------------------------
  // C · EL VOLTEO
  // -------------------------------------------------------------------------
  let C = null;

  if (vt && Array.isArray(vt.estados) && vt.estados.length >= 2 && Array.isArray(vt.categorias) && vt.categorias.length >= 2) {
    const fig = crear('figure', 'wai-bloque');
    cabecera(fig, vt.titulo, null, null);

    // La leyenda va en DOM, no en canvas: asi el canvas solo lleva lo que esta
    // pegado a la geometria y la tipografia de los rotulos es la de verdad.
    const ley = crear('ul', 'wai-leyenda');
    ley.setAttribute('role', 'list');
    for (let i = 0; i < vt.categorias.length; i++) {
      const li = crear('li');
      const punto = crear('span', 'wai-punto');
      punto.style.background = 'var(' + vt.categorias[i].color + ')';
      li.appendChild(punto);
      li.appendChild(crear('span', null, vt.categorias[i].etiqueta));
      ley.appendChild(li);
    }
    fig.appendChild(ley);

    const caja = lienzo(fig, 300);

    const items = [];
    for (let i = 0; i < vt.estados.length; i++) {
      const e = vt.estados[i];
      const trozos = [];
      for (let k = 0; k < vt.categorias.length; k++) {
        const cat = vt.categorias[k];
        const v = e[cat.id];
        if (typeof v === 'number') trozos.push(cat.etiqueta + ' ' + n0(v) + PCT);
      }
      items.push(e.anio + ', ' + trozos.join(SEP));
    }
    if (typeof vt.lineaCruce === 'number' && vt.etiquetaLinea) {
      items.push(n0(vt.lineaCruce) + PCT + ', ' + vt.etiquetaLinea);
    }
    const conTotal = vt.estados.filter(function (e) { return typeof e.total === 'number'; });
    if (conTotal.length) {
      items.push(n0(conTotal[conTotal.length - 1].total) + (vt.totalEtiqueta ? ', ' + vt.totalEtiqueta : ''));
    }
    listaOculta(fig, items);

    if (vt.lectura) fig.appendChild(crear('p', 'wai-lectura', vt.lectura));
    const listaEstados = Array.isArray(vt.estadosContinentales) && vt.estadosContinentales.length
      ? vt.estadosContinentales.join(SEP)
      : null;
    notas(fig, [listaEstados, vt.estadosContinentalesNota]);
    raiz.appendChild(fig);

    const cDentro = vt.categorias[0];
    const cFuera = vt.categorias[1];
    const eA = vt.estados[0];
    const eB = vt.estados[vt.estados.length - 1];
    const sumA = (Number(eA[cDentro.id]) || 0) + (Number(eA[cFuera.id]) || 0);
    const sumB = (Number(eB[cDentro.id]) || 0) + (Number(eB[cFuera.id]) || 0);

    C = {
      caja: caja,
      cDentro: cDentro,
      cFuera: cFuera,
      eA: eA,
      eB: eB,
      // Borde dentro/fuera de cada barra, en % del total apilado. Normalizado
      // por la suma real, para que la barra sea un 100 % de verdad.
      bordeA: sumA > 0 ? (Number(eA[cDentro.id]) || 0) / sumA * 100 : 50,
      bordeB: sumB > 0 ? (Number(eB[cDentro.id]) || 0) / sumB * 100 : 50,
      cruce: typeof vt.lineaCruce === 'number' ? vt.lineaCruce : 50,
      t: 0,
      armado: false,
      anunciado: false,
      dur: 2240,
      layout: null,
      cv: null
    };
  }

  el.appendChild(raiz);

  // -------------------------------------------------------------------------
  // SILUETA
  // -------------------------------------------------------------------------
  // Una persona. `paso` es el lado de la celda de la rejilla; la figura ocupa
  // una fraccion fija de el, de modo que residente y visitante salen SIEMPRE
  // al mismo tamano: es lo que hace honesta la comparacion.
  function silueta(c, cx, pie, paso, color, a, frac) {
    const ancho = paso * 0.46;
    const alto = paso * 1.82;
    const rCab = ancho * 0.42;
    const cima = pie - alto;
    const yHombro = cima + rCab * 2.5;
    const x0 = cx - ancho / 2;
    const x1 = cx + ancho / 2;
    // El recorte solo se paga cuando hace falta: son centenares de siluetas
    // por fotograma y un save/restore por cada una se nota.
    const recorta = frac !== undefined && frac < 1;

    if (recorta) {
      c.save();
      // Visitante fraccionario: se recorta, no se redondea en silencio.
      c.beginPath();
      c.rect(x0 - 0.5, cima - 1, ancho * frac + 0.5, alto + 2);
      c.clip();
    }
    c.globalAlpha = a;
    c.fillStyle = color;
    c.beginPath();
    c.arc(cx, cima + rCab, rCab, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(x0, pie);
    c.lineTo(x0, yHombro + ancho * 0.40);
    c.quadraticCurveTo(x0, yHombro, cx, yHombro);
    c.quadraticCurveTo(x1, yHombro, x1, yHombro + ancho * 0.40);
    c.lineTo(x1, pie);
    c.closePath();
    c.fill();
    if (recorta) c.restore();
    c.globalAlpha = 1;
  }

  // -------------------------------------------------------------------------
  // A · LAYOUT Y PINTADO
  // -------------------------------------------------------------------------
  function layoutA(w) {
    const compacto = w < 520;
    const objetivo = compacto ? 8.6 : 12.6;
    const cols = Math.max(16, Math.floor(w / objetivo));
    const paso = w / cols;
    const cabH = compacto ? 38 : 42;
    const pasoFila = paso * 2.22;
    const aire = compacto ? 18 : 24;
    const filas = [];
    let y = 0;
    for (let i = 0; i < A.filas.length; i++) {
      const f = A.filas[i];
      if (f.esEstado) y += compacto ? 16 : 20;
      const slots = Math.ceil(f.porCien);
      const nFig = Math.ceil((A.base + 1 + slots) / cols);
      filas.push({
        ref: f,
        y: y,
        slots: slots,
        nFig: nFig,
        banda: nFig * pasoFila,
        ret: i * 95
      });
      y += cabH + nFig * pasoFila + aire;
    }
    return { compacto: compacto, cols: cols, paso: paso, cabH: cabH, pasoFila: pasoFila, filas: filas, alto: Math.ceil(y) };
  }

  function pintarA() {
    const L = A.layout;
    if (!L || !A.cv) return;
    const c = A.cv.ctx;
    const w = A.cv.w;
    const t = A.t;
    A.cv.limpiar();

    const cResidente = alfa(tk('--tinta-tenue'), 0.5);
    const cBorde = tk('--borde');
    const cNombre = tk('--tinta-suave');
    const paso = L.paso;

    for (let i = 0; i < L.filas.length; i++) {
      const fila = L.filas[i];
      const f = fila.ref;
      const aIntro = ramp(t, fila.ret, 300);
      if (aIntro <= 0.002) continue;
      const color = tk(f.tokenColor);

      if (f.esEstado) {
        c.globalAlpha = aIntro;
        c.fillStyle = cBorde;
        c.fillRect(0, fila.y - (L.compacto ? 9 : 11), w, 1);
        c.globalAlpha = 1;
      }

      c.globalAlpha = aIntro;
      texto(c, f.nombre, 0, fila.y + L.cabH - 15, {
        tam: L.compacto ? 12.5 : 13.5, peso: 500, color: cNombre
      });
      texto(c, n1(f.porCien), w, fila.y + L.cabH - 11, {
        tam: L.compacto ? 22 : 26, peso: 500, color: color,
        alinear: 'right', fuente: '--fuente-titulo'
      });
      c.globalAlpha = 1;

      const cima = fila.y + L.cabH;

      // posicion de una celda de la rejilla
      const col = function (k) { return (k % L.cols) * paso; };
      const ren = function (k) { return Math.floor(k / L.cols); };

      // residentes: barrido corto de izquierda a derecha, son el contexto
      for (let k = 0; k < A.base; k++) {
        const a = ramp(t, fila.ret + 70 + (k / A.base) * 280, 240) * aIntro;
        if (a <= 0.004) continue;
        const subida = (1 - a) * paso * 0.5;
        silueta(c, col(k) + paso / 2, cima + ren(k) * L.pasoFila + paso * 1.95 + subida, paso, cResidente, a);
      }

      // el filete que marca donde acaban los cien residentes
      const aHueco = ramp(t, fila.ret + 300, 300) * aIntro;
      if (aHueco > 0.01) {
        c.globalAlpha = aHueco * 0.75;
        c.fillStyle = cBorde;
        c.fillRect(col(A.base) + paso / 2 - 0.5, cima + ren(A.base) * L.pasoFila + paso * 0.1, 1, paso * 1.9);
        c.globalAlpha = 1;
      }

      // visitantes: de uno en uno, mismo paso en todas las filas, y se quedan
      for (let v = 0; v < fila.slots; v++) {
        const a = ramp(t, A.retVis + v * A.pasoVis, 240);
        if (a <= 0.004) continue;
        const k = A.base + 1 + v;
        const subida = (1 - a) * paso * 0.55;
        const frac = Math.min(1, f.porCien - v);
        silueta(c, col(k) + paso / 2, cima + ren(k) * L.pasoFila + paso * 1.95 + subida, paso, color, a, frac);
      }
    }
  }

  // -------------------------------------------------------------------------
  // B · LAYOUT Y PINTADO
  // -------------------------------------------------------------------------
  const tjRef = tj && tj.referencia ? tj.referencia : null;

  function layoutB(w) {
    const compacto = w < 520;
    const padL = compacto ? 10 : 16;
    const padR = compacto ? 8 : 14;
    const padTop = compacto ? 58 : 64;
    const padBot = compacto ? 40 : 44;
    const alto = compacto ? 304 : 344;
    const yRef = alto - padBot;
    const puntos = B.tope - B.ref;            // cuantos puntos cabe arriba
    return {
      compacto: compacto,
      x0: padL,
      x1: Math.max(padL + 40, w - padR),
      yRef: yRef,
      unidad: (yRef - padTop) / (puntos > 0 ? puntos : 100),
      alto: alto
    };
  }

  function pintarB() {
    const L = B.layout;
    if (!L || !B.cv) return;
    const c = B.cv.ctx;
    const t = B.t;
    B.cv.limpiar();

    const apertura = ramp(t, 120, 980, suave);
    const aFirme = ramp(t, 1060, 420);
    const aAprox = ramp(t, 1420, 480);

    const cAcento = tk('--acento');
    const cTenue = tk('--tinta-tenue');
    const cSuave = tk('--tinta-suave');
    const cTinta = tk('--tinta');

    // Las cunas firmes, de mayor a menor, y despues sus espinas.
    for (let i = 0; i < B.hojas.length; i++) {
      const h = B.hojas[i];
      if (h.aprox) continue;
      const yPunta = L.yRef - (h.pct - B.ref) * L.unidad * apertura;
      c.save();
      c.beginPath();
      c.moveTo(L.x0, L.yRef);
      c.lineTo(L.x1, yPunta);
      c.lineTo(L.x1, L.yRef);
      c.closePath();
      c.fillStyle = alfa(cAcento, h.destacar ? 0.17 : 0.1);
      c.fill();
      c.beginPath();
      c.moveTo(L.x0, L.yRef);
      c.lineTo(L.x1, yPunta);
      c.strokeStyle = h.destacar ? cAcento : alfa(cAcento, 0.72);
      c.lineWidth = h.destacar ? 2 : 1.4;
      c.lineCap = 'round';
      c.stroke();
      c.restore();
    }

    // Las hojas aproximadas: espina discontinua, nunca relleno.
    if (aAprox > 0.01) {
      for (let i = 0; i < B.hojas.length; i++) {
        const h = B.hojas[i];
        if (!h.aprox) continue;
        const yPunta = L.yRef - (h.pct - B.ref) * L.unidad * apertura;
        c.save();
        c.globalAlpha = aAprox;
        c.beginPath();
        c.moveTo(L.x0, L.yRef);
        c.lineTo(L.x1, yPunta);
        c.strokeStyle = cTenue;
        c.lineWidth = 1.2;
        c.setLineDash([4, 4]);
        c.stroke();
        c.restore();
      }
    }

    // La referencia: el ingreso mediano del hogar. Fija, siempre visible.
    c.save();
    c.beginPath();
    c.moveTo(L.x0, L.yRef);
    c.lineTo(L.x1, L.yRef);
    c.strokeStyle = alfa(cSuave, 0.6);
    c.lineWidth = 1;
    c.stroke();
    c.beginPath();
    c.arc(L.x0, L.yRef, 3, 0, Math.PI * 2);
    c.fillStyle = cSuave;
    c.fill();
    c.restore();

    if (tjRef) {
      texto(c, n0(tjRef.pct) + PCT, L.x0, L.yRef + 18, {
        tam: L.compacto ? 12 : 13, peso: 600, color: cSuave, fuente: '--fuente-dato'
      });
      if (tjRef.etiqueta) {
        texto(c, tjRef.etiqueta, L.x0 + (L.compacto ? 34 : 38), L.yRef + 18, {
          tam: 11, color: cTenue, maxAncho: L.x1 - L.x0 - 44, maxLineas: 2
        });
      }
    }

    // Rotulos de punta: aterrizan cuando la tijera se ha detenido.
    for (let i = 0; i < B.hojas.length; i++) {
      const h = B.hojas[i];
      const a = h.aprox ? aAprox : aFirme;
      if (a <= 0.01) continue;
      const yPunta = L.yRef - (h.pct - B.ref) * L.unidad * apertura;
      c.globalAlpha = a;
      if (h.aprox) {
        texto(c, signo(h.comparador) + n0(h.pct) + PCT, L.x1, yPunta - 8, {
          tam: L.compacto ? 12.5 : 13.5, peso: 600, color: cTenue,
          alinear: 'right', fuente: '--fuente-dato'
        });
        texto(c, String(h.anio), L.x1, yPunta - 24, {
          tam: 10.5, color: cTenue, alinear: 'right', fuente: '--fuente-dato', espaciado: 1.4
        });
      } else {
        c.beginPath();
        c.arc(L.x1, yPunta, h.destacar ? 3.4 : 2.6, 0, Math.PI * 2);
        c.fillStyle = cAcento;
        c.fill();
        texto(c, signo(h.comparador) + n0(h.pct) + PCT, L.x1, yPunta - 12, {
          tam: L.compacto ? (h.destacar ? 25 : 19) : (h.destacar ? 30 : 22),
          peso: 500, color: h.destacar ? cTinta : cSuave,
          alinear: 'right', fuente: '--fuente-titulo'
        });
        texto(c, h.etiqueta, L.x1, yPunta - (L.compacto ? (h.destacar ? 42 : 36) : (h.destacar ? 50 : 42)), {
          tam: 11, color: cSuave, alinear: 'right', maxAncho: L.x1 - L.x0, maxLineas: 1
        });
        if (h.destacar) {
          texto(c, String(h.anio), L.x1, yPunta - (L.compacto ? 58 : 68), {
            tam: 10.5, color: cTenue, alinear: 'right', fuente: '--fuente-dato', espaciado: 1.4
          });
        }
      }
      c.globalAlpha = 1;
    }
  }

  // -------------------------------------------------------------------------
  // C · LAYOUT Y PINTADO
  // -------------------------------------------------------------------------
  function layoutC(w) {
    const compacto = w < 520;
    const padL = compacto ? 42 : 54;
    const padR = compacto ? 10 : 16;
    const hb = compacto ? 30 : 36;
    const hueco = compacto ? 58 : 68;
    const yTitulo = 14;
    const yValoresA = compacto ? 40 : 42;
    const y1 = yValoresA + 10;
    const y2 = y1 + hb + hueco;
    const yValoresB = y2 + hb + 20;
    const yTotal = y2 + hb + (compacto ? 40 : 46);
    return {
      compacto: compacto,
      padL: padL,
      padR: padR,
      ancho: Math.max(60, w - padL - padR),
      hb: hb,
      yTitulo: yTitulo,
      yValoresA: yValoresA,
      y1: y1,
      y2: y2,
      yValoresB: yValoresB,
      yTotal: yTotal,
      alto: Math.ceil(yTotal + (compacto ? 108 : 112))
    };
  }

  function pintarC() {
    const L = C.layout;
    if (!L || !C.cv) return;
    const c = C.cv.ctx;
    const t = C.t;
    C.cv.limpiar();

    const x = function (p) { return L.padL + (p / 100) * L.ancho; };

    const aA = ramp(t, 0, 420);
    const aB = ramp(t, 180, 420);
    const desliz = ramp(t, 560, 1150, suave);
    const aFin = ramp(t, 1760, 460);

    const bordeA = C.bordeA;
    const bordeB = C.bordeA + (C.bordeB - C.bordeA) * desliz;

    const colDentro = tk(C.cDentro.color);
    const colFuera = tk(C.cFuera.color);
    const cTenue = tk('--tinta-tenue');
    const cSuave = tk('--tinta-suave');
    const cTinta = tk('--tinta');
    const cBorde = tk('--borde');

    const y1b = L.y1 + L.hb;

    // la linea de la mitad, detras de todo
    c.save();
    c.globalAlpha = Math.max(aA, aB);
    c.beginPath();
    c.moveTo(x(C.cruce), L.yTitulo + 4);
    c.lineTo(x(C.cruce), L.y2 + L.hb + 10);
    c.strokeStyle = alfa(cTenue, 0.85);
    c.lineWidth = 1;
    c.setLineDash([3, 4]);
    c.stroke();
    c.restore();
    if (vt.etiquetaLinea) {
      c.globalAlpha = Math.max(aA, aB);
      texto(c, vt.etiquetaLinea, x(C.cruce), L.yTitulo, {
        tam: 11, color: cTenue, alinear: 'center'
      });
      c.globalAlpha = 1;
    }

    // la cinta: las dos franjas, que se cruzan sobre la linea de la mitad
    c.save();
    c.globalAlpha = aB * 0.95;
    c.beginPath();
    c.moveTo(x(0), y1b);
    c.lineTo(x(bordeA), y1b);
    c.lineTo(x(bordeB), L.y2);
    c.lineTo(x(0), L.y2);
    c.closePath();
    c.fillStyle = alfa(colDentro, 0.15);
    c.fill();
    c.beginPath();
    c.moveTo(x(bordeA), y1b);
    c.lineTo(x(100), y1b);
    c.lineTo(x(100), L.y2);
    c.lineTo(x(bordeB), L.y2);
    c.closePath();
    c.fillStyle = alfa(colFuera, 0.13);
    c.fill();
    c.beginPath();
    c.moveTo(x(bordeA), y1b);
    c.lineTo(x(bordeB), L.y2);
    c.strokeStyle = alfa(cTinta, 0.8);
    c.lineWidth = 1.4;
    c.stroke();
    c.restore();

    // las dos barras apiladas al 100 %
    function barra(y, borde, a, pleno) {
      c.save();
      c.globalAlpha = a;
      c.fillStyle = alfa(colDentro, pleno ? 0.95 : 0.5);
      c.fillRect(x(0), y, x(borde) - x(0), L.hb);
      c.fillStyle = alfa(colFuera, pleno ? 0.95 : 0.45);
      c.fillRect(x(borde), y, x(100) - x(borde), L.hb);
      c.restore();
    }
    barra(L.y1, bordeA, aA, false);
    barra(L.y2, bordeB, aB, true);

    // el punto de cruce exacto
    if (aFin > 0.01 && Math.abs(bordeB - bordeA) > 0.001) {
      const u = (C.cruce - bordeA) / (bordeB - bordeA);
      if (u >= 0 && u <= 1) {
        c.save();
        c.globalAlpha = aFin;
        c.beginPath();
        c.arc(x(C.cruce), y1b + u * (L.y2 - y1b), 4.5, 0, Math.PI * 2);
        c.strokeStyle = cTinta;
        c.lineWidth = 1.4;
        c.stroke();
        c.restore();
      }
    }

    // anos a la izquierda
    c.globalAlpha = aA;
    texto(c, String(C.eA.anio), L.padL - 10, L.y1 + L.hb / 2 + 4, {
      tam: L.compacto ? 13 : 14, color: cTenue, alinear: 'right', fuente: '--fuente-dato'
    });
    c.globalAlpha = aB;
    texto(c, String(C.eB.anio), L.padL - 10, L.y2 + L.hb / 2 + 5, {
      tam: L.compacto ? 15 : 17, peso: 600, color: cTinta, alinear: 'right', fuente: '--fuente-dato'
    });
    c.globalAlpha = 1;

    // valores: encima de la barra de arriba, debajo de la de abajo
    function valores(borde, estado, y, a) {
      if (a <= 0.01) return;
      c.globalAlpha = a;
      const vD = estado[C.cDentro.id];
      const vF = estado[C.cFuera.id];
      if (typeof vD === 'number') {
        texto(c, n0(vD), (x(0) + x(borde)) / 2, y, {
          tam: L.compacto ? 14 : 15, peso: 600, color: cSuave,
          alinear: 'center', fuente: '--fuente-dato'
        });
      }
      if (typeof vF === 'number') {
        texto(c, n0(vF), (x(borde) + x(100)) / 2, y, {
          tam: L.compacto ? 14 : 15, peso: 600, color: cSuave,
          alinear: 'center', fuente: '--fuente-dato'
        });
      }
      c.globalAlpha = 1;
    }
    valores(bordeA, C.eA, L.yValoresA, aA);
    valores(bordeB, C.eB, L.yValoresB, aFin);

    // el total, flotando, con su hilo hasta la barra
    if (typeof C.eB.total === 'number' && aFin > 0.01) {
      c.save();
      c.globalAlpha = aFin;
      c.beginPath();
      c.moveTo(x(100) - 0.5, L.y2 + L.hb + 6);
      c.lineTo(x(100) - 0.5, L.yTotal - 16);
      c.strokeStyle = cBorde;
      c.lineWidth = 1;
      c.stroke();
      texto(c, n0(C.eB.total), x(100), L.yTotal + (L.compacto ? 14 : 16), {
        tam: L.compacto ? 25 : 29, peso: 500, color: cTinta,
        alinear: 'right', fuente: '--fuente-titulo'
      });
      let y = L.yTotal + (L.compacto ? 14 : 16) + 18;
      if (vt.totalEtiqueta) {
        const m2 = texto(c, vt.totalEtiqueta, x(100), y, {
          tam: 11, color: cTenue, alinear: 'right',
          maxAncho: Math.min(L.ancho, 230), maxLineas: 2
        });
        y += m2.alto + 8;
      }
      if (typeof vt.variacionTotalPct === 'number') {
        texto(c, n0(vt.variacionTotalPct) + PCT + (vt.variacionTotalEtiqueta ? ' ' + vt.variacionTotalEtiqueta : ''), x(100), y, {
          tam: 11, color: cSuave, alinear: 'right',
          maxAncho: Math.min(L.ancho, 230), maxLineas: 2
        });
      }
      c.restore();
    }
  }

  // -------------------------------------------------------------------------
  // CANVAS: alto gobernado por el ancho (nunca por el alto: no hay bucle)
  // -------------------------------------------------------------------------
  function enlazar(bloque, calcular, pintar) {
    if (!bloque) return;
    bloque.cv = prepararCanvas(bloque.caja, {
      alRedimensionar: function (w) {
        const L = calcular(w);
        const altoActual = Math.round(bloque.caja.getBoundingClientRect().height);
        if (Math.abs(L.alto - altoActual) > 1) {
          // Cambiar el alto dispara otro aviso del ResizeObserver; en ese ya
          // coincide y se pinta. El alto depende solo del ancho, asi que no
          // puede oscilar.
          bloque.caja.style.height = L.alto + 'px';
          return;
        }
        bloque.layout = L;
        pintar();
      }
    });
  }

  enlazar(A, layoutA, pintarA);
  enlazar(B, layoutB, pintarB);
  enlazar(C, layoutC, pintarC);

  // -------------------------------------------------------------------------
  // ARRANQUE: cada bloque se arma cuando entra en pantalla, una sola vez
  // -------------------------------------------------------------------------
  const bloques = [A, B, C].filter(Boolean);

  if (reducido) {
    // Estado final, sin un solo movimiento.
    for (let i = 0; i < bloques.length; i++) {
      bloques[i].t = bloques[i].dur;
      bloques[i].armado = true;
      bloques[i].anunciado = true;
    }
  }

  let observador = null;
  if (!reducido) {
    if (typeof IntersectionObserver === 'function') {
      observador = new IntersectionObserver(function (entradas) {
        for (let i = 0; i < entradas.length; i++) {
          if (!entradas[i].isIntersecting) continue;
          for (let k = 0; k < bloques.length; k++) {
            if (bloques[k].caja === entradas[i].target) bloques[k].armado = true;
          }
          observador.unobserve(entradas[i].target);
        }
      }, { threshold: 0.28 });
      for (let i = 0; i < bloques.length; i++) observador.observe(bloques[i].caja);
    } else {
      for (let i = 0; i < bloques.length; i++) bloques[i].armado = true;
    }
  }

  // -------------------------------------------------------------------------
  // EL BUCLE. Uno solo, del nucleo. Se apaga por si mismo cuando no queda
  // nada por contar: los visitantes se quedan en la isla, no vuelven a entrar.
  // -------------------------------------------------------------------------
  let ultimo = 0;
  let quitarBucle = null;

  function tic() {
    const ahora = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    let dt = ultimo ? ahora - ultimo : 16;
    ultimo = ahora;
    if (dt > 120) dt = 120;              // vuelta de una pestana en segundo plano

    if (A && A.armado && A.t < A.dur) {
      A.t = Math.min(A.dur, A.t + dt);
      pintarA();
      if (A.t >= A.dur && !A.anunciado) {
        A.anunciado = true;
        if (oc && oc.lectura) anuncia(oc.lectura);
      }
    }
    if (B && B.armado && B.t < B.dur) {
      B.t = Math.min(B.dur, B.t + dt);
      pintarB();
    }
    if (C && C.armado && C.t < C.dur) {
      C.t = Math.min(C.dur, C.t + dt);
      pintarC();
      if (C.t >= C.dur && !C.anunciado) {
        C.anunciado = true;
        if (vt && vt.lectura) anuncia(vt.lectura);
      }
    }
  }

  if (!reducido) quitarBucle = contexto.raf(tic);

  // -------------------------------------------------------------------------
  // DESTRUIR
  // -------------------------------------------------------------------------
  return {
    destruir: function () {
      if (typeof quitarBucle === 'function') quitarBucle();
      quitarBucle = null;
      if (observador) { observador.disconnect(); observador = null; }
      for (let i = 0; i < bloques.length; i++) {
        if (bloques[i].cv) { bloques[i].cv.destruir(); bloques[i].cv = null; }
        bloques[i].layout = null;
      }
      if (raiz.parentNode) raiz.parentNode.removeChild(raiz);
      el.textContent = '';
    }
  };
}
