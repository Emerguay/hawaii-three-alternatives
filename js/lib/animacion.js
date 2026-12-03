/* ===========================================================================
   js/lib/animacion.js  ·  CURVAS, INTERPOLACION Y RESORTES
   ---------------------------------------------------------------------------
   Tres cosas, y ninguna mas: las cuatro curvas del visor, un interpolador con
   cancelacion, y un resorte para lo que persigue un objetivo que cambia.

   CUANDO USAR CADA UNA
   - interpolar: hay un principio y un fin conocidos y una duracion. Entrar en
     un nodo, encender un racimo, estampar un tramo de la cinta de ʻohe kāpala.
   - resorte: el objetivo CAMBIA mientras el movimiento ocurre, y no hay una
     duracion que tenga sentido. La camara siguiendo al nodo que el lector va
     eligiendo, el panel que se acomoda. Un resorte nunca "acaba" a destiempo:
     si el objetivo se mueve a mitad de camino, no hay salto.

   DOS AVISOS QUE NO SON OPCIONALES
   1. prefers-reduced-motion. Estas funciones NO lo consultan por su cuenta: la
      decision es de la escena, que recibe ctx.reducido. Lo que si hacen es
      obedecer sin discutir: interpolar(..., 0, ...) llama a alPaso(hasta) una
      sola vez y termina, y resorte tiene .fijar() para plantarse en el valor
      final. El patron en una escena es:
         if (ctx.reducido) { pintar(1); return; }
         cancelar = interpolar(0, 1, 600, pintar);
   2. Cancelacion. interpolar() usa requestAnimationFrame por dentro y devuelve
      cancelar(). GUARDA ese cancelar y llamalo en el destruir() de la escena.
      Si no, una animacion sigue viva despues de que el nodo se haya cerrado y
      pinta sobre un canvas que ya no existe. Ese es el unico uso legitimo de
      rAF fuera de ctx.raf: dentro de esta libreria, con cancelador explicito.
   =========================================================================== */

function limitar(x, min, max) {
  return x < min ? min : (x > max ? max : x);
}

/* ---------------------------------------------------------------------------
   1. LAS CURVAS
   ---------------------------------------------------------------------------
   Todas toman p de 0 a 1 y devuelven de 0 a 1 (salvo elastico, que se pasa de
   1 a proposito y vuelve). Se llaman "facil" por easing, pero en castellano
   la palabra util es la de la curva.

   Coherencia con el CSS: --curva en 00-tokens.css es
   cubic-bezier(0.22, 0.61, 0.36, 1), una salida suave sin rebote. `salida` de
   aqui es su equivalente en JS, y es la que hay que usar por defecto para que
   lo que se mueve en canvas se mueva como lo que se mueve en CSS.
   --------------------------------------------------------------------------- */

export const facil = {
  /** Lineal, por si hace falta explicitamente. No es un adorno: una barra de
   *  progreso que mide tiempo real tiene que ser lineal o miente. */
  lineal: (p) => p,

  /** Arranca despacio, acelera, frena. La de los encadenados largos y de
   *  cualquier cosa que entra y sale en el mismo gesto. easeInOutCubic. */
  suave: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),

  /** Arranca despacio y sigue acelerando. Para lo que SE VA: un nodo que se
   *  aleja, un panel que se cierra. easeInCubic. */
  entrada: (p) => p * p * p,

  /** Sale disparado y frena al final. Para lo que LLEGA, que es la mayoria de
   *  los casos: responde al dedo de inmediato y se asienta. easeOutCubic, el
   *  gemelo de --curva. */
  salida: (p) => 1 - Math.pow(1 - p, 3),

  /** Se pasa del destino un 10 % y vuelve. Sobrio a proposito: la direccion de
   *  diseno prohibe el rebote comico, asi que esto NO es un muelle de dibujos
   *  animados. Reservado para un acuse de recibo (un nodo que se marca como
   *  visitado), nunca para mover texto ni un dato. */
  elastico: (p) => {
    const c = 1.10158;
    const q = p - 1;
    return 1 + (c + 1) * q * q * q + c * q * q;
  },
};

/* ---------------------------------------------------------------------------
   2. INTERPOLAR
   --------------------------------------------------------------------------- */

/**
 * Anima de `desde` a `hasta` en `ms` milisegundos, llamando a alPaso en cada
 * frame con el valor actual.
 *
 * Interpola numeros, y tambien objetos planos y arrays de numeros: se recorren
 * las claves de `hasta`, de modo que {x, y} y [0, 0, 0] funcionan sin mas. Las
 * claves que no son numeros se copian tal cual (util para llevar un id junto
 * al valor). No entra en objetos anidados: si hace falta, se animan por
 * separado, que ademas deja mas claro que se mueve.
 *
 * @param {number|object|Array} desde
 * @param {number|object|Array} hasta  Misma forma que `desde`.
 * @param {number} ms                  Duracion. Con 0 o menos, llama a
 *                                     alPaso(hasta) una vez y acaba: es el
 *                                     camino de prefers-reduced-motion.
 * @param {function} alPaso            Se llama alPaso(valor, p) en cada frame.
 *                                     `valor` viene YA pasado por la curva, que
 *                                     es lo que se pinta. `p` es el progreso
 *                                     CRUDO de 0 a 1 (tiempo lineal), para
 *                                     poder usarlo de reloj: un contador de
 *                                     segundos o un rotulo de porcentaje tiene
 *                                     que ir con p, no con el valor curvado.
 * @param {object} [op]
 * @param {function} [op.facil=facil.salida]  Curva.
 * @param {function} [op.alFinal]             Se llama una vez, despues del
 *                                            ultimo alPaso. No se llama si se
 *                                            cancela: cancelar es abortar, no
 *                                            terminar antes.
 * @param {number}   [op.retardo=0]           Espera antes de empezar, en ms.
 *                                            Para encadenar varios nodos.
 * @returns {function} cancelar(). Idempotente: llamarlo dos veces no pasa
 *                     nada. Llamalo SIEMPRE desde destruir().
 */
export function interpolar(desde, hasta, ms, alPaso, op = {}) {
  const curva = typeof op.facil === 'function' ? op.facil : facil.salida;
  const paso = typeof alPaso === 'function' ? alPaso : () => {};
  const retardo = op.retardo > 0 ? op.retardo : 0;

  let frame = 0;
  let temporizador = 0;
  let cancelado = false;

  // Instantaneo: ni rAF ni temporizador. Esto es lo que hace que una escena
  // con ctx.reducido pueda llamar igual a interpolar con ms 0 y pinte el
  // estado final en el mismo tick.
  if (!(ms > 0)) {
    paso(hasta, 1);
    if (typeof op.alFinal === 'function') op.alFinal();
    return function cancelar() {};
  }

  function mezclarValor(p) {
    if (typeof hasta === 'number') {
      const a = typeof desde === 'number' ? desde : 0;
      return a + (hasta - a) * p;
    }
    if (Array.isArray(hasta)) {
      const salida = [];
      for (let i = 0; i < hasta.length; i++) {
        const b = hasta[i];
        const a = Array.isArray(desde) && typeof desde[i] === 'number' ? desde[i] : 0;
        salida[i] = typeof b === 'number' ? a + (b - a) * p : b;
      }
      return salida;
    }
    if (hasta && typeof hasta === 'object') {
      const salida = {};
      const origen = desde && typeof desde === 'object' ? desde : {};
      for (const k in hasta) {
        if (!Object.prototype.hasOwnProperty.call(hasta, k)) continue;
        const b = hasta[k];
        if (typeof b === 'number') {
          const a = typeof origen[k] === 'number' ? origen[k] : 0;
          salida[k] = a + (b - a) * p;
        } else {
          salida[k] = b;
        }
      }
      return salida;
    }
    return hasta;
  }

  let inicio = 0;

  function marco(ahora) {
    if (cancelado) return;
    if (!inicio) inicio = ahora;
    const p = limitar((ahora - inicio) / ms, 0, 1);
    paso(mezclarValor(curva(p)), p);
    if (p < 1) {
      frame = requestAnimationFrame(marco);
    } else {
      frame = 0;
      if (typeof op.alFinal === 'function') op.alFinal();
    }
  }

  function arrancar() {
    temporizador = 0;
    if (cancelado) return;
    frame = requestAnimationFrame(marco);
  }

  if (retardo) temporizador = setTimeout(arrancar, retardo);
  else arrancar();

  return function cancelar() {
    if (cancelado) return;
    cancelado = true;
    if (frame) { cancelAnimationFrame(frame); frame = 0; }
    if (temporizador) { clearTimeout(temporizador); temporizador = 0; }
  };
}

/* ---------------------------------------------------------------------------
   3. RESORTE
   ---------------------------------------------------------------------------
   Un valor que persigue a un objetivo. No se anima solo: hay que llamar a
   paso(dt) una vez por frame, desde el bucle que la escena ya tiene
   (ctx.raf). Es a proposito: asi un solo bucle mueve diez resortes y no hay
   diez rAF compitiendo.

   Integracion de Euler semi-implicita con subpasos de 16 ms como maximo. El
   subpaso importa: si la pestana se queda en segundo plano y vuelve con un dt
   de 900 ms, un Euler de un solo paso explota y el valor sale disparado. Con
   subpasos, se asienta.
   --------------------------------------------------------------------------- */

/**
 * Crea un resorte.
 *
 * @param {number} objetivo  Valor inicial Y objetivo inicial. Arranca en
 *                           reposo sobre el: no hay un salto al montar.
 * @param {object} [op]
 * @param {number} [op.rigidez=170]      Cuanto tira hacia el objetivo. Mas
 *                                       alto = mas rapido y mas nervioso.
 * @param {number} [op.amortiguacion=22] Cuanto frena. Con rigidez 170, el
 *                                       valor critico (sin rebote) esta en
 *                                       2*sqrt(170) = 26. Por debajo rebota.
 *                                       22 da un rebote minimo, casi
 *                                       imperceptible, que es lo maximo que
 *                                       admite la direccion de diseno. Para
 *                                       cero rebote, pon 26 o mas.
 * @param {number} [op.precision=0.001]  Por debajo de esta distancia y de
 *                                       esta velocidad se considera en reposo
 *                                       y se clava en el objetivo, para que el
 *                                       bucle pueda apagarse.
 * @returns {{valor:number, objetivo:number, velocidad:number, enReposo:boolean,
 *            paso:function, ir:function, fijar:function}}
 *   .valor      lectura; es lo que se pinta.
 *   .objetivo   escribible: resorte.objetivo = 1.4 y ya esta.
 *   .enReposo   true cuando ha llegado. Es la señal para dejar de repintar.
 *   .paso(dt)   avanza dt MILISEGUNDOS y devuelve el nuevo .valor.
 *   .ir(v)      atajo de .objetivo = v.
 *   .fijar(v)   salta al valor sin animar y lo deja en reposo. Es el camino de
 *               prefers-reduced-motion.
 */
export function resorte(objetivo, op = {}) {
  const rigidez = op.rigidez === undefined ? 170 : op.rigidez;
  const amort = op.amortiguacion === undefined ? 22 : op.amortiguacion;
  const prec = op.precision === undefined ? 0.001 : op.precision;
  const inicial = Number.isFinite(objetivo) ? objetivo : 0;

  return {
    valor: inicial,
    objetivo: inicial,
    velocidad: 0,
    enReposo: true,

    paso(dt) {
      if (this.enReposo && Math.abs(this.objetivo - this.valor) <= prec) {
        this.valor = this.objetivo;
        return this.valor;
      }
      this.enReposo = false;

      // dt en segundos, troceado para que no explote tras una pausa larga.
      let resto = limitar(Number.isFinite(dt) ? dt : 16, 0, 200) / 1000;
      const maxPaso = 0.016;
      while (resto > 0) {
        const h = resto > maxPaso ? maxPaso : resto;
        resto -= h;
        const fuerza = (this.objetivo - this.valor) * rigidez - this.velocidad * amort;
        this.velocidad += fuerza * h;
        this.valor += this.velocidad * h;
      }

      if (Math.abs(this.objetivo - this.valor) < prec && Math.abs(this.velocidad) < prec * 60) {
        this.valor = this.objetivo;
        this.velocidad = 0;
        this.enReposo = true;
      }
      return this.valor;
    },

    ir(v) {
      if (!Number.isFinite(v)) return;
      if (v !== this.objetivo) {
        this.objetivo = v;
        this.enReposo = false;
      }
    },

    fijar(v) {
      const x = Number.isFinite(v) ? v : this.objetivo;
      this.objetivo = x;
      this.valor = x;
      this.velocidad = 0;
      this.enReposo = true;
    },
  };
}
