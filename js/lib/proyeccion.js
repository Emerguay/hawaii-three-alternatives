/* ===========================================================================
   js/lib/proyeccion.js  ·  PROYECCION 3D A MANO, SIN LIBRERIAS
   ---------------------------------------------------------------------------
   Es el corazon de la nube de conocimiento (13 nodos en cuatro racimos) y de
   las escenas heroicas. No hay matrices ni quaternions: con una camara que
   solo orbita alrededor de un punto bastan dos angulos y una division.

   -------------------------------------------------------------------------
   CONVENIO DE EJES  ·  leelo antes de colocar un solo punto
   -------------------------------------------------------------------------
   Sistema de la MANO DERECHA, en coordenadas de mundo:

          +Y  arriba
           |
           |
           *---- +X  derecha
          /
       +Z  hacia el espectador (sale de la pantalla)

   - La camara esta SIEMPRE en el eje +Z a una distancia `dist` del punto
     `objetivo`, mirando hacia -Z. No se mueve: lo que rota es el mundo.
   - camara.rotY es el GUIÑO (yaw), en radianos. Positivo = el mundo gira de
     forma que el espectador se desplaza hacia la derecha alrededor de la
     escena. Sin limite: se acumula y da vueltas.
   - camara.rotX es el CABECEO (pitch), en radianos. Positivo = se mira la
     escena desde arriba. Esta acotado (ver orbitar) para no cruzar el polo,
     porque sin vector "up" explicito cruzarlo invierte la imagen.
   - El orden de rotacion es FIJO: primero rotY, despues rotX. Es importante;
     al reves los angulos no significan lo mismo y el arrastre se siente mal.
   - En PANTALLA, +Y de mundo apunta HACIA ARRIBA, es decir hacia y menores.
     El volteo de Y lo hace proyectar(), no el que llama.
   - La `z` que devuelve proyectar() es PROFUNDIDAD desde la camara en
     unidades de mundo: mayor = mas lejos. Sirve para niebla y para ordenar.

   Unidades: las que quiera la escena. Para la nube usamos un radio de 1 y
   dist 3,2; asi los numeros se leen bien y la perspectiva es la de un
   planetario, no la de un gran angular.
   =========================================================================== */

const GRADO = Math.PI / 180;

function limitar(x, min, max) {
  return x < min ? min : (x > max ? max : x);
}

/* ---------------------------------------------------------------------------
   1. LA CAMARA
   --------------------------------------------------------------------------- */

/**
 * Crea el objeto camara. Es un objeto plano y mutable a proposito: las escenas
 * escriben camara.rotY directamente y orbitar() tambien.
 *
 * @param {object} [op]
 * @param {number} [op.fov=50]    Campo de vision VERTICAL en GRADOS (no en
 *                                radianes: es mas facil de razonar). 50 es un
 *                                teleobjetivo suave; por encima de 70 la
 *                                perspectiva empieza a deformar los bordes.
 * @param {number} [op.dist=3.2]  Distancia de la camara al objetivo, en
 *                                unidades de mundo.
 * @param {number} [op.rotX=0]    Cabeceo inicial en RADIANES.
 * @param {number} [op.rotY=0]    Guiño inicial en RADIANES.
 * @param {number} [op.zoom=1]    Multiplicador de escala en pantalla. No mueve
 *                                la camara: amplia la imagen. Para acercarse
 *                                de verdad (y que la perspectiva cambie) se
 *                                baja `dist`.
 * @param {number} [op.cerca=0.05] Plano cercano. Un punto a menos de esta
 *                                distancia de la camara se marca no visible,
 *                                en vez de dividir por cero.
 * @param {{x:number,y:number,z:number}} [op.objetivo] Punto de mundo alrededor
 *                                del que se orbita. Interpolarlo es como se
 *                                "vuela" de un racimo a otro.
 * @param {number} [op.panX=0]    Desplazamiento final en PIXELES de pantalla.
 * @param {number} [op.panY=0]    Idem. Util para dejar sitio a un panel.
 * @returns {object} camara
 */
export function crearCamara(op = {}) {
  return {
    fov: op.fov === undefined ? 50 : op.fov,
    dist: op.dist === undefined ? 3.2 : op.dist,
    rotX: op.rotX === undefined ? 0 : op.rotX,
    rotY: op.rotY === undefined ? 0 : op.rotY,
    zoom: op.zoom === undefined ? 1 : op.zoom,
    cerca: op.cerca === undefined ? 0.05 : op.cerca,
    objetivo: op.objetivo ? { x: op.objetivo.x, y: op.objetivo.y, z: op.objetivo.z } : { x: 0, y: 0, z: 0 },
    panX: op.panX === undefined ? 0 : op.panX,
    panY: op.panY === undefined ? 0 : op.panY,
  };
}

/* ---------------------------------------------------------------------------
   2. ROTACIONES BASICAS
   ---------------------------------------------------------------------------
   Puras: devuelven un objeto nuevo y no tocan el de entrada. Son utiles para
   construir geometria antes de proyectar (inclinar un anillo, abrir un
   racimo), no para mover la camara: eso son camara.rotX / camara.rotY.
   --------------------------------------------------------------------------- */

/**
 * Gira un punto alrededor del eje Y (vertical).
 * @param {{x:number,y:number,z:number}} p
 * @param {number} a  Angulo en RADIANES.
 * @returns {{x:number,y:number,z:number}}
 */
export function rotarY(p, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c };
}

/**
 * Gira un punto alrededor del eje X (horizontal, hacia la derecha).
 * @param {{x:number,y:number,z:number}} p
 * @param {number} a  Angulo en RADIANES.
 * @returns {{x:number,y:number,z:number}}
 */
export function rotarX(p, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c };
}

/* ---------------------------------------------------------------------------
   3. LA PROYECCION
   --------------------------------------------------------------------------- */

/**
 * Proyecta un punto de mundo a pixeles de canvas, con perspectiva correcta
 * (division por la profundidad, no una falsa escala lineal).
 *
 * @param {{x:number,y:number,z:number}} p  Punto de mundo.
 * @param {object} camara                   La de crearCamara().
 * @param {number} w  Ancho del canvas en PIXELES CSS (no en pixeles de
 *                    dispositivo: prepararCanvas ya aplica devicePixelRatio
 *                    al contexto, asi que aqui se dibuja en px CSS).
 * @param {number} h  Alto del canvas en pixeles CSS.
 * @returns {{x:number, y:number, z:number, escala:number, visible:boolean}}
 *   x, y      posicion en pantalla.
 *   z         profundidad desde la camara en unidades de mundo (mayor = lejos).
 *   escala    pixeles por unidad de mundo A ESA profundidad. Multiplica por
 *             ella cualquier tamaño que deba encoger con la distancia: el
 *             radio de un nodo, el grosor de un trazo, el cuerpo de una cifra.
 *   visible   false si el punto queda detras de la camara o pegado a ella.
 *             Cuando es false, x/y NO sirven para nada: no las uses.
 */
export function proyectar(p, camara, w, h) {
  // 1. Al sistema del objetivo.
  const ox = p.x - camara.objetivo.x;
  const oy = p.y - camara.objetivo.y;
  const oz = p.z - camara.objetivo.z;

  // 2. Guiño (Y) y luego cabeceo (X). En linea, sin crear objetos: esto se
  //    ejecuta miles de veces por frame.
  const cy = Math.cos(camara.rotY), sy = Math.sin(camara.rotY);
  const x1 = ox * cy + oz * sy;
  const z1 = -ox * sy + oz * cy;

  const cx = Math.cos(camara.rotX), sx = Math.sin(camara.rotX);
  const y2 = oy * cx - z1 * sx;
  const z2 = oy * sx + z1 * cx;

  // 3. Profundidad desde la camara, que esta en +Z a distancia `dist`.
  const prof = camara.dist - z2;
  if (!(prof > camara.cerca)) {
    return { x: 0, y: 0, z: prof, escala: 0, visible: false };
  }

  // 4. Perspectiva. La distancia focal se deriva del FOV VERTICAL, por lo que
  //    la imagen no se deforma al cambiar la proporcion del canvas: al
  //    ensanchar se ve mas mundo a los lados, que es lo correcto.
  const focal = (h / 2) / Math.tan((camara.fov * GRADO) / 2);
  const escala = (focal * camara.zoom) / prof;

  return {
    x: w / 2 + x1 * escala + camara.panX,
    y: h / 2 - y2 * escala + camara.panY,   // volteo de Y: +Y de mundo es arriba
    z: prof,
    escala: escala,
    visible: true,
  };
}

/**
 * Ordena puntos YA PROYECTADOS de atras hacia adelante, que es el orden en el
 * que hay que pintarlos para que el de delante tape al de detras (el pintor:
 * canvas 2D no tiene buffer de profundidad).
 *
 * @param {Array<{z:number}>} puntos  Resultados de proyectar(), o cualquier
 *                                    objeto con una propiedad z numerica.
 * @returns {Array} Un array NUEVO ordenado por z descendente (lejos primero).
 *                  No modifica el original: las escenas suelen querer
 *                  conservar el orden de los datos para el indice.
 */
export function ordenarPorZ(puntos) {
  return puntos.slice().sort((a, b) => b.z - a.z);
}

/* ---------------------------------------------------------------------------
   4. AYUDAS DE ESCENA
   --------------------------------------------------------------------------- */

/**
 * Reparte n puntos de forma casi uniforme sobre una esfera, con la espiral de
 * Fibonacci. Es lo que coloca los nodos de un racimo sin que se solapen y sin
 * las aglomeraciones en los polos que tiene una rejilla de latitud/longitud.
 *
 * @param {number} i  Indice del punto, 0..n-1.
 * @param {number} n  Total de puntos.
 * @param {number} [r=1]  Radio.
 * @returns {{x:number,y:number,z:number}}
 */
export function enEsfera(i, n, r = 1) {
  if (n <= 1) return { x: 0, y: 0, z: 0 };
  const y = 1 - (2 * i + 1) / n;                 // de +1 a -1, centrado
  const radio = Math.sqrt(Math.max(0, 1 - y * y));
  const phi = i * Math.PI * (3 - Math.sqrt(5));  // angulo de oro
  return { x: Math.cos(phi) * radio * r, y: y * r, z: Math.sin(phi) * radio * r };
}

/**
 * Factor de niebla por profundidad: 0 = en primer plano, 1 = en el fondo.
 * Se usa para que lo lejano se funda con --lava-0 y la nube tenga aire:
 *   const f = nieblaPorZ(pr.z, camara);
 *   ctx.strokeStyle = mezcla(colorIsla(id), token('--lava-0'), f);
 * Asi la profundidad se lee aunque los nodos se pisen, que es exactamente lo
 * que WCAG pide cuando el color no puede ser el unico canal.
 *
 * @param {number} z       La z devuelta por proyectar().
 * @param {object} camara
 * @param {number} [margen=1.6]  Cuanto mundo (en unidades) hay entre "nitido"
 *                               y "fundido", alrededor de camara.dist.
 * @returns {number} 0..1
 */
export function nieblaPorZ(z, camara, margen = 1.6) {
  const cerca = camara.dist - margen / 2;
  const lejos = camara.dist + margen / 2;
  if (lejos <= cerca) return 0;
  return limitar((z - cerca) / (lejos - cerca), 0, 1);
}

/* ---------------------------------------------------------------------------
   5. ORBITAR  ·  arrastre con raton, con dedo y con teclado
   ---------------------------------------------------------------------------
   Decisiones que conviene conocer:

   - Un solo camino de entrada: Pointer Events. Cubre raton, dedo y lapiz sin
     tres juegos de listeners y sin la pelea clasica entre mousemove y
     touchmove. Se fija touch-action: none en el elemento para que el navegador
     no se lleve el gesto como scroll (si no, en movil el arrastre no existe).

   - La inercia se apaga sola. El bucle de frames solo corre mientras hay
     velocidad o hay un dedo encima; cuando para, se para de verdad. En un
     visor con trece secciones eso es la diferencia entre un portatil caliente
     y uno que no lo esta.

   - NO se usa requestAnimationFrame a ciegas: se puede inyectar por opciones
     (`pedirFrame`) y desactivar() cancela el frame pendiente. Ojo: el ctx.raf
     del nucleo es un BUCLE continuo y esto espera una funcion de UN SOLO
     frame, asi que por defecto usa requestAnimationFrame y la escena se
     limita a llamar al desactivar() que devolvemos dentro de su destruir().

   - Dos dedos hacen pinza y la pinza cambia `zoom`, no `dist`. Asi la
     perspectiva de la escena no cambia por un gesto accidental.

   - Con prefers-reduced-motion el arrastre SIGUE funcionando (es una accion
     del usuario, no una animacion), pero sin inercia: el movimiento acaba
     cuando el dedo se levanta. Eso es lo que pide la preferencia.
   --------------------------------------------------------------------------- */

/**
 * Engancha el arrastre orbital a un elemento.
 *
 * @param {object} camara  La de crearCamara(). Se MUTA (rotX, rotY, zoom).
 * @param {HTMLElement} el Elemento que recibe los gestos. Normalmente el
 *                         mismo canvas, o el contenedor de la nube.
 * @param {object} [op]
 * @param {number}   [op.sensibilidad=0.0085]  Radianes por pixel arrastrado.
 * @param {number}   [op.friccion=0.92]        Cuanto conserva la velocidad en
 *                                             cada frame tras soltar. 0 = sin
 *                                             inercia; 0,97 = patina mucho.
 * @param {number}   [op.limiteX=1.2]          Tope del cabeceo en radianes
 *                                             (1,2 rad = 69 grados).
 * @param {boolean}  [op.reducido=false]       prefers-reduced-motion: quita la
 *                                             inercia.
 * @param {boolean}  [op.rueda=false]          Si true, la rueda del raton hace
 *                                             zoom. Por defecto NO, para no
 *                                             robarle el scroll a la pagina,
 *                                             que es lo que alimenta
 *                                             ctx.alProgreso en las secciones.
 * @param {boolean}  [op.teclado=true]         Flechas para orbitar y +/- para
 *                                             el zoom cuando el elemento tiene
 *                                             el foco. NO sustituye a la lista
 *                                             de enlaces de los nodos: la nube
 *                                             tiene que ser navegable tambien
 *                                             sin tocar la geometria.
 * @param {number}   [op.zoomMin=0.6]
 * @param {number}   [op.zoomMax=3]
 * @param {function} [op.alCambiar]            Se llama (sin argumentos) cada
 *                                             vez que la camara cambia. Es por
 *                                             donde la escena se enteran de
 *                                             que tiene que repintar.
 * @param {function} [op.pedirFrame=requestAnimationFrame]
 * @param {function} [op.cancelarFrame=cancelAnimationFrame]
 * @returns {function} desactivar(). Quita todos los listeners, cancela el
 *                     frame pendiente y restaura touch-action. Llamalo SIEMPRE
 *                     desde el destruir() de la escena.
 */
export function orbitar(camara, el, op = {}) {
  const sens = op.sensibilidad === undefined ? 0.0085 : op.sensibilidad;
  const limiteX = op.limiteX === undefined ? 1.2 : op.limiteX;
  const reducido = !!op.reducido;
  const friccion = reducido ? 0 : (op.friccion === undefined ? 0.92 : op.friccion);
  const zoomMin = op.zoomMin === undefined ? 0.6 : op.zoomMin;
  const zoomMax = op.zoomMax === undefined ? 3 : op.zoomMax;
  const avisar = typeof op.alCambiar === 'function' ? op.alCambiar : null;
  const pedir = op.pedirFrame || ((fn) => requestAnimationFrame(fn));
  const cancelar = op.cancelarFrame || ((id) => cancelAnimationFrame(id));

  /** pointerId -> {x, y} en coordenadas de cliente. */
  const punteros = new Map();
  let vx = 0, vy = 0;          // velocidad angular residual (rad por frame)
  let frame = 0;               // id del frame pendiente, 0 = ninguno
  let pinzaPrevia = 0;         // distancia entre dos dedos en el frame anterior
  let vivo = true;

  const touchAntes = el.style.touchAction;
  el.style.touchAction = 'none';

  function cambio() {
    if (avisar) avisar();
  }

  function aplicar(dx, dy) {
    camara.rotY += dx * sens;
    camara.rotX = limitar(camara.rotX + dy * sens, -limiteX, limiteX);
  }

  function bucle() {
    frame = 0;
    if (!vivo) return;
    // Solo corre si hay inercia pendiente. Mientras se arrastra, cada
    // pointermove repinta por su cuenta; no hace falta un bucle encendido.
    vx *= friccion;
    vy *= friccion;
    if (Math.abs(vx) < 1e-5 && Math.abs(vy) < 1e-5) {
      vx = 0; vy = 0;
      return;
    }
    aplicar(vx, vy);
    cambio();
    frame = pedir(bucle);
  }

  function arrancarInercia() {
    if (friccion <= 0) { vx = 0; vy = 0; return; }
    if (Math.abs(vx) < 1e-5 && Math.abs(vy) < 1e-5) return;
    if (!frame) frame = pedir(bucle);
  }

  function centroide() {
    let x = 0, y = 0;
    punteros.forEach((p) => { x += p.x; y += p.y; });
    const n = punteros.size || 1;
    return { x: x / n, y: y / n };
  }

  function distanciaPinza() {
    const vs = Array.from(punteros.values());
    if (vs.length < 2) return 0;
    return Math.hypot(vs[0].x - vs[1].x, vs[0].y - vs[1].y);
  }

  let centroPrevio = null;

  function alBajar(e) {
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (el.setPointerCapture) {
      try { el.setPointerCapture(e.pointerId); } catch (_) { /* lapiz raro */ }
    }
    // Un gesto nuevo mata la inercia: si no, el arrastre pelea con el residuo.
    vx = 0; vy = 0;
    if (frame) { cancelar(frame); frame = 0; }
    centroPrevio = centroide();
    pinzaPrevia = distanciaPinza();
  }

  function alMover(e) {
    if (!punteros.has(e.pointerId)) return;
    punteros.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const centro = centroide();
    if (centroPrevio) {
      const dx = centro.x - centroPrevio.x;
      const dy = centro.y - centroPrevio.y;
      aplicar(dx, dy);
      // La velocidad se mezcla con la anterior para que un temblor del dedo en
      // el ultimo milimetro no decida toda la inercia.
      vx = vx * 0.6 + dx * sens * 0.4;
      vy = vy * 0.6 + dy * sens * 0.4;
    }
    centroPrevio = centro;

    if (punteros.size >= 2) {
      const d = distanciaPinza();
      if (pinzaPrevia > 0 && d > 0) {
        camara.zoom = limitar(camara.zoom * (d / pinzaPrevia), zoomMin, zoomMax);
      }
      pinzaPrevia = d;
    }
    cambio();
  }

  function alSoltar(e) {
    punteros.delete(e.pointerId);
    if (el.releasePointerCapture && el.hasPointerCapture && el.hasPointerCapture(e.pointerId)) {
      try { el.releasePointerCapture(e.pointerId); } catch (_) { /* ya liberado */ }
    }
    if (punteros.size === 0) {
      centroPrevio = null;
      pinzaPrevia = 0;
      arrancarInercia();
    } else {
      centroPrevio = centroide();
      pinzaPrevia = distanciaPinza();
    }
  }

  function alRueda(e) {
    e.preventDefault();
    const k = Math.exp(-e.deltaY * 0.0015);
    camara.zoom = limitar(camara.zoom * k, zoomMin, zoomMax);
    cambio();
  }

  function alTecla(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const paso = (e.shiftKey ? 0.26 : 0.09);
    let usada = true;
    switch (e.key) {
      case 'ArrowLeft':  camara.rotY -= paso; break;
      case 'ArrowRight': camara.rotY += paso; break;
      case 'ArrowUp':    camara.rotX = limitar(camara.rotX - paso, -limiteX, limiteX); break;
      case 'ArrowDown':  camara.rotX = limitar(camara.rotX + paso, -limiteX, limiteX); break;
      case '+': case '=': camara.zoom = limitar(camara.zoom * 1.12, zoomMin, zoomMax); break;
      case '-': case '_': camara.zoom = limitar(camara.zoom / 1.12, zoomMin, zoomMax); break;
      default: usada = false;
    }
    if (usada) {
      e.preventDefault();
      cambio();
    }
  }

  el.addEventListener('pointerdown', alBajar);
  el.addEventListener('pointermove', alMover);
  el.addEventListener('pointerup', alSoltar);
  el.addEventListener('pointercancel', alSoltar);
  el.addEventListener('lostpointercapture', alSoltar);
  if (op.rueda) el.addEventListener('wheel', alRueda, { passive: false });
  if (op.teclado !== false) el.addEventListener('keydown', alTecla);

  return function desactivar() {
    vivo = false;
    if (frame) { cancelar(frame); frame = 0; }
    punteros.clear();
    el.removeEventListener('pointerdown', alBajar);
    el.removeEventListener('pointermove', alMover);
    el.removeEventListener('pointerup', alSoltar);
    el.removeEventListener('pointercancel', alSoltar);
    el.removeEventListener('lostpointercapture', alSoltar);
    if (op.rueda) el.removeEventListener('wheel', alRueda);
    if (op.teclado !== false) el.removeEventListener('keydown', alTecla);
    el.style.touchAction = touchAntes;
  };
}
