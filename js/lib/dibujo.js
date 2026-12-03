/* ===========================================================================
   js/lib/dibujo.js  ·  LO QUE TODAS LAS ESCENAS DE CANVAS REPETIRIAN
   ---------------------------------------------------------------------------
   Cinco utilidades y ninguna mas. La idea es que una escena no vuelva a
   escribir nunca el ritual del devicePixelRatio ni el de la curva por puntos.

   TRES REGLAS QUE ESTE ARCHIVO DA POR SUPUESTAS
   1. Despues de prepararCanvas, el contexto esta escalado: se dibuja en
      PIXELES CSS. Si el canvas mide 800 de ancho en pantalla, x va de 0 a 800
      aunque el usuario tenga una pantalla a 2x. No vuelvas a multiplicar por
      devicePixelRatio en ningun sitio.
   2. Ni un color literal. Todo color que entra aqui viene de
      color.js (token / colorIsla / mezcla / alfa). Si no se pasa color, se usa
      --tinta para texto y --acento para trazo, leidos del CSS.
   3. Las funciones de camino (lineaSuave) construyen el path y NO lo pintan.
      Quien llama decide strokeStyle, lineWidth, fill o stroke. Asi la misma
      curva sirve de trazo, de relleno y de mascara.
   =========================================================================== */

import { token, alfa } from './color.js';

/* ---------------------------------------------------------------------------
   1. prepararCanvas
   --------------------------------------------------------------------------- */

/**
 * Crea un canvas dentro de `el`, lo escala al devicePixelRatio y lo mantiene
 * ajustado al tamaño del contenedor con un ResizeObserver.
 *
 * @param {HTMLElement} el  Contenedor. Debe tener tamaño por CSS; el canvas se
 *                          posiciona en absoluto y lo rellena. Si el elemento
 *                          esta en static, se le pone position: relative.
 * @param {object} [op]
 * @param {boolean} [op.alpha=true]       Contexto con canal alfa. Ponlo en
 *                                        false solo si pintas un fondo opaco
 *                                        en cada frame: es mas rapido.
 * @param {boolean} [op.decorativo=true]  Si true, el canvas lleva
 *                                        aria-hidden="true". Lo exige el
 *                                        contrato: un canvas no cuenta nada a
 *                                        un lector de pantalla, asi que lo que
 *                                        diga un dato tiene que estar TAMBIEN
 *                                        en texto fuera del canvas.
 * @param {number}  [op.dprMax=2]         Tope del devicePixelRatio. A 3x un
 *                                        movil pinta nueve veces el area por
 *                                        una mejora que no se ve; con 2 basta.
 * @param {function} [op.alRedimensionar] Se llama (w, h) tras cada ajuste,
 *                                        incluido el primero. Es donde la
 *                                        escena recalcula layout y repinta.
 *                                        El PRIMER aviso llega en un
 *                                        microtask, no dentro de esta llamada:
 *                                        asi la variable que recibe el
 *                                        resultado de prepararCanvas ya existe
 *                                        cuando tu funcion de pintar la lee.
 * @returns {{canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D,
 *            w: number, h: number, dpr: number, limpiar: function,
 *            destruir: function}}
 *   w y h son GETTERS VIVOS: siempre devuelven el tamaño actual en pixeles
 *   CSS, tambien despues de un redimensionado. Guardalos en una variable
 *   dentro del frame, nunca al montar.
 *   limpiar() borra todo el canvas (en px CSS, sin deshacer la escala).
 *   destruir() suelta el observer, los listeners, vacia el canvas y lo quita
 *   del DOM. Llamalo desde el destruir() de la escena.
 */
export function prepararCanvas(el, op = {}) {
  const alpha = op.alpha !== false;
  const dprMax = op.dprMax === undefined ? 2 : op.dprMax;
  const avisar = typeof op.alRedimensionar === 'function' ? op.alRedimensionar : null;

  if (getComputedStyle(el).position === 'static') el.style.position = 'relative';

  const canvas = document.createElement('canvas');
  canvas.style.position = 'absolute';
  canvas.style.inset = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  if (op.decorativo !== false) canvas.setAttribute('aria-hidden', 'true');
  el.appendChild(canvas);

  const ctx = canvas.getContext('2d', { alpha: alpha });

  let w = 0, h = 0, dpr = 1;
  let montando = true;

  function ajustar() {
    const caja = el.getBoundingClientRect();
    // Minimo de 1px: un contenedor plegado (display:none, acordeon cerrado)
    // daria 0 y canvas con lado 0 invalida el contexto en algunos
    // navegadores.
    const nuevoW = Math.max(1, Math.round(caja.width));
    const nuevoH = Math.max(1, Math.round(caja.height));
    const nuevoDpr = Math.min(dprMax, window.devicePixelRatio || 1);
    if (nuevoW === w && nuevoH === h && nuevoDpr === dpr) return;

    w = nuevoW; h = nuevoH; dpr = nuevoDpr;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    // setTransform y no scale: scale se acumula en cada ajuste.
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!avisar) return;
    if (montando) {
      // El PRIMER aviso se aplaza a un microtask. Si no, se dispararia dentro
      // de prepararCanvas, antes de que quien llama tenga el objeto que
      // devolvemos, y su funcion de pintar reventaria con un
      // "Cannot access 'cv' before initialization". Comprobado: pasa.
      const w0 = w, h0 = h;
      queueMicrotask(() => { if (!muerto) avisar(w0, h0); });
    } else {
      avisar(w, h);
    }
  }

  let muerto = false;
  const observador = new ResizeObserver(ajustar);
  observador.observe(el);
  // El ResizeObserver no se dispara si solo cambia el devicePixelRatio
  // (arrastrar la ventana a otro monitor, o hacer zoom en el navegador).
  window.addEventListener('resize', ajustar);
  ajustar();
  montando = false;

  return {
    canvas: canvas,
    ctx: ctx,
    get w() { return w; },
    get h() { return h; },
    get dpr() { return dpr; },
    limpiar: function () { ctx.clearRect(0, 0, w, h); },
    destruir: function () {
      muerto = true;
      observador.disconnect();
      window.removeEventListener('resize', ajustar);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      canvas.width = 0;
      canvas.height = 0;
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    },
  };
}

/* ---------------------------------------------------------------------------
   2. texto
   --------------------------------------------------------------------------- */

/**
 * Escribe texto en canvas resolviendo familia y color desde los tokens.
 *
 * ADVERTENCIA DE ORTOGRAFIA: si el texto lleva ʻokina (U+02BB) o kahakō, la
 * familia tiene que ser una de las verificadas (--fuente-titulo /
 * --fuente-texto). No pases una familia a mano: 26 familias declaran el rango
 * de la ʻokina sin tener el glifo y el navegador sustituye solo ese caracter
 * en mitad de "Hawaiʻi". La lista negra esta en 02-tipografia.css.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {string} s  El texto. Siempre viene de `datos`: ni una frase escrita
 *                    dentro de una escena.
 * @param {number} x
 * @param {number} y  Linea base de la primera linea, salvo que se cambie
 *                    `base`.
 * @param {object} [op]
 * @param {number} [op.tam=14]            Cuerpo en pixeles CSS. Es un numero,
 *                                        no un token: los tokens de tamaño son
 *                                        rem y clamp, que canvas no entiende.
 * @param {number|string} [op.peso=400]
 * @param {string} [op.color='--tinta']   Token o color ya resuelto.
 * @param {string} [op.alinear='left']    left | center | right
 * @param {string} [op.base='alphabetic'] baseline de canvas: alphabetic |
 *                                        middle | top | bottom
 * @param {string} [op.fuente='--fuente-texto'] Token de familia, o una pila
 *                                        CSS literal si de verdad hace falta.
 * @param {number} [op.alto]              Interlineado en px. Por defecto
 *                                        1,35 x tam.
 * @param {number} [op.maxAncho]          Si se da, parte el texto en lineas
 *                                        por palabras para no pasar de ese
 *                                        ancho. Sin el, se escribe en una.
 * @param {number} [op.maxLineas]         Tope de lineas; la ultima acaba en
 *                                        puntos suspensivos.
 * @param {number} [op.espaciado]         letter-spacing en px. OJO: NUNCA
 *                                        negativo en un titular con ʻokina
 *                                        (el Maʻemaʻe Toolkit es explicito en
 *                                        que la ʻokina ocupa espacio como
 *                                        cualquier letra). Solo se aplica si
 *                                        el navegador soporta ctx.letterSpacing.
 * @returns {{ancho:number, alto:number, lineas:string[]}} Metrica de lo
 *          escrito, para poder apilar bloques sin medir dos veces.
 */
export function texto(ctx, s, x, y, op = {}) {
  const tam = op.tam === undefined ? 14 : op.tam;
  const peso = op.peso === undefined ? 400 : op.peso;
  const familia = op.fuente === undefined ? '--fuente-texto' : op.fuente;
  const color = op.color === undefined ? '--tinta' : op.color;
  const alto = op.alto === undefined ? Math.round(tam * 1.35) : op.alto;

  ctx.save();
  ctx.font = peso + ' ' + tam + 'px ' + (familia.startsWith('--') ? token(familia) : familia);
  ctx.fillStyle = color.startsWith('--') ? token(color) : color;
  ctx.textAlign = op.alinear || 'left';
  ctx.textBaseline = op.base || 'alphabetic';
  if (op.espaciado !== undefined && 'letterSpacing' in ctx) {
    ctx.letterSpacing = op.espaciado + 'px';
  }

  const cadena = s === null || s === undefined ? '' : String(s);
  let lineas;

  if (op.maxAncho) {
    lineas = [];
    const palabras = cadena.split(/\s+/).filter(Boolean);
    let actual = '';
    for (let i = 0; i < palabras.length; i++) {
      const prueba = actual ? actual + ' ' + palabras[i] : palabras[i];
      if (ctx.measureText(prueba).width <= op.maxAncho || !actual) {
        actual = prueba;
      } else {
        lineas.push(actual);
        actual = palabras[i];
      }
    }
    if (actual) lineas.push(actual);
    if (op.maxLineas && lineas.length > op.maxLineas) {
      lineas = lineas.slice(0, op.maxLineas);
      let ultima = lineas[lineas.length - 1];
      while (ultima.length > 1 && ctx.measureText(ultima + '…').width > op.maxAncho) {
        ultima = ultima.slice(0, -1);
      }
      lineas[lineas.length - 1] = ultima + '…';
    }
  } else {
    lineas = [cadena];
  }

  let ancho = 0;
  for (let i = 0; i < lineas.length; i++) {
    ctx.fillText(lineas[i], x, y + i * alto);
    const m = ctx.measureText(lineas[i]).width;
    if (m > ancho) ancho = m;
  }
  ctx.restore();

  return { ancho: ancho, alto: lineas.length * alto, lineas: lineas };
}

/* ---------------------------------------------------------------------------
   3. lineaSuave
   --------------------------------------------------------------------------- */

/**
 * Construye una curva que PASA POR todos los puntos dados (interpolacion
 * Catmull-Rom convertida a bezier cubica, que es lo que canvas sabe dibujar).
 * No es un spline de aproximacion: la curva toca cada punto, que es lo que
 * hace falta cuando los puntos son datos (un perfil de ahupuaʻa, una serie
 * temporal, el kahawai que une los nodos).
 *
 * HACE beginPath() y los segmentos. NO hace stroke ni fill: eso lo decide
 * quien llama.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array<{x:number,y:number}>} puntos  Dos o mas. Con dos, es una recta.
 * @param {object} [op]
 * @param {number}  [op.tension=0.5]  0 = poligonal, 0,5 = Catmull-Rom clasica,
 *                                    1 = muy curvo (puede sobrepasar).
 * @param {boolean} [op.cerrar=false] Cierra el camino en bucle.
 * @returns {boolean} false si no habia puntos suficientes y no se dibujo nada.
 */
export function lineaSuave(ctx, puntos, op = {}) {
  if (!puntos || puntos.length === 0) return false;
  if (puntos.length === 1) {
    ctx.beginPath();
    ctx.moveTo(puntos[0].x, puntos[0].y);
    return false;
  }
  const t = (op.tension === undefined ? 0.5 : op.tension) / 3;
  const cerrar = !!op.cerrar;
  const n = puntos.length;
  const en = (i) => puntos[cerrar ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i))];

  ctx.beginPath();
  ctx.moveTo(puntos[0].x, puntos[0].y);
  const ultimo = cerrar ? n : n - 1;
  for (let i = 0; i < ultimo; i++) {
    const p0 = en(i - 1), p1 = en(i), p2 = en(i + 1), p3 = en(i + 2);
    ctx.bezierCurveTo(
      p1.x + (p2.x - p0.x) * t, p1.y + (p2.y - p0.y) * t,
      p2.x - (p3.x - p1.x) * t, p2.y - (p3.y - p1.y) * t,
      p2.x, p2.y
    );
  }
  if (cerrar) ctx.closePath();
  return true;
}

/* ---------------------------------------------------------------------------
   4. brillo
   --------------------------------------------------------------------------- */

/**
 * Halo radial. Es lo que hace que un nodo de la nube parezca una luz sobre
 * basalto y no un circulo de color.
 *
 * Por que tres paradas y no dos: un gradiente lineal de opaco a transparente
 * se ve como un disco con borde sucio. Con una caida acelerada (0,85 -> 0,28
 * -> 0) el halo tiene nucleo y se funde de verdad con --lava-0.
 *
 * Pinta directamente (fill de un rectangulo del tamaño del halo, que es mas
 * rapido que un arco y da igual porque fuera del radio el gradiente ya es
 * transparente).
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x
 * @param {number} y
 * @param {number} r      Radio del halo en px CSS. Si viene de 3D, multiplica
 *                        por la `escala` de proyectar().
 * @param {string} color  Token ('--isla-kauai') o color resuelto.
 * @param {object} [op]
 * @param {number} [op.intensidad=0.85]  Opacidad del nucleo, 0-1.
 * @param {number} [op.nucleo=0]         Fraccion del radio que va a plena
 *                                       intensidad antes de empezar a caer.
 *                                       Con 0,15 el nodo tiene punto solido.
 */
export function brillo(ctx, x, y, r, color, op = {}) {
  if (!(r > 0)) return;
  const bruto = color === undefined || color === null || color === '' ? '--acento' : String(color);
  const base = bruto.slice(0, 2) === '--' ? token(bruto) : bruto;
  const i = op.intensidad === undefined ? 0.85 : op.intensidad;
  const nucleo = Math.max(0, Math.min(0.9, op.nucleo === undefined ? 0 : op.nucleo));

  // Las paradas se calculan una vez por llamada y se reusan: alfa() analiza la
  // cadena de color, asi que no conviene llamarla dentro de un bucle de nodos
  // con el mismo color. Si una escena pinta 13 halos del mismo tono, lo suyo
  // es que calcule el color una vez y lo pase ya resuelto.
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  const sitio = (p) => nucleo + (1 - nucleo) * p;
  g.addColorStop(0, alfa(base, i));
  if (nucleo > 0) g.addColorStop(nucleo, alfa(base, i));
  g.addColorStop(sitio(0.35), alfa(base, i * 0.33));
  g.addColorStop(sitio(0.68), alfa(base, i * 0.09));
  g.addColorStop(1, alfa(base, 0));

  ctx.save();
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

/* ---------------------------------------------------------------------------
   5. flecha
   --------------------------------------------------------------------------- */

/**
 * Flecha de a a b, opcionalmente curvada. Para los diagramas de actores
 * (quien presiona a quien), para el relevo de la seccion 5 y para los enlaces
 * de la nube.
 *
 * La curva no es decorativa: con dos flechas entre los mismos dos nodos en
 * sentidos opuestos, curvarlas en signo contrario es la unica forma de que se
 * distingan.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {{x:number,y:number}} a  Origen.
 * @param {{x:number,y:number}} b  Destino (donde va la punta).
 * @param {object} [op]
 * @param {number}  [op.grosor=1.5]
 * @param {string}  [op.color='--acento']  Token o color resuelto.
 * @param {number}  [op.curva=0]           Desvio lateral como FRACCION de la
 *                                         longitud. 0 = recta. 0,18 curva a un
 *                                         lado, -0,18 al otro.
 * @param {number}  [op.cabeza=8]          Largo de la punta en px. 0 = sin
 *                                         punta (entonces es solo un enlace).
 * @param {number[]} [op.discontinua]      Patron de guiones, p.ej. [4, 4].
 *                                         Convencion del visor: lo discontinuo
 *                                         es normativa o limite, no flujo.
 * @param {number}  [op.recorte=0]         Px que se dejan sin dibujar en los
 *                                         dos extremos, para que la flecha no
 *                                         se meta debajo de un nodo.
 */
export function flecha(ctx, a, b, op = {}) {
  const grosor = op.grosor === undefined ? 1.5 : op.grosor;
  const col = op.color === undefined ? '--acento' : op.color;
  const color = col.startsWith('--') ? token(col) : col;
  const curva = op.curva === undefined ? 0 : op.curva;
  const cabeza = op.cabeza === undefined ? 8 : op.cabeza;
  const recorte = op.recorte === undefined ? 0 : op.recorte;

  let dx = b.x - a.x, dy = b.y - a.y;
  const largo = Math.hypot(dx, dy);
  if (largo < 0.5) return;
  const ux = dx / largo, uy = dy / largo;

  // Extremos recortados, para no pisar los nodos.
  const p0 = { x: a.x + ux * recorte, y: a.y + uy * recorte };
  const p1 = { x: b.x - ux * recorte, y: b.y - uy * recorte };

  // Punto de control: el medio desplazado por la perpendicular.
  const mx = (p0.x + p1.x) / 2, my = (p0.y + p1.y) / 2;
  const cxp = mx - uy * largo * curva;
  const cyp = my + ux * largo * curva;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = grosor;
  ctx.lineCap = 'round';
  if (op.discontinua) ctx.setLineDash(op.discontinua);
  ctx.beginPath();
  ctx.moveTo(p0.x, p0.y);
  if (curva === 0) ctx.lineTo(p1.x, p1.y);
  else ctx.quadraticCurveTo(cxp, cyp, p1.x, p1.y);
  ctx.stroke();
  ctx.setLineDash([]);

  if (cabeza > 0) {
    // Tangente de llegada: en la recta es la direccion; en la curva, la que
    // va del punto de control al final. Si no, la punta queda torcida.
    let tx = p1.x - (curva === 0 ? p0.x : cxp);
    let ty = p1.y - (curva === 0 ? p0.y : cyp);
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl; ty /= tl;
    const ala = cabeza * 0.45;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p1.x - tx * cabeza - ty * ala, p1.y - ty * cabeza + tx * ala);
    ctx.lineTo(p1.x - tx * cabeza + ty * ala, p1.y - ty * cabeza - tx * ala);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
