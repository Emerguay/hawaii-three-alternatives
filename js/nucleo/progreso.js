/* ===========================================================================
   progreso.js  ·  NUCLEO · el reloj y el metro del visor
   ---------------------------------------------------------------------------
   Dos piezas, las dos compartidas por las trece secciones:

     crearProgreso(contenedor)  ->  { observar, refrescar, destruir }
       Un IntersectionObserver + UN solo listener de scroll coalescido con
       requestAnimationFrame que entrega a cada escena su progreso de 0 a 1
       dentro de su propia seccion. Es lo que alimenta ctx.alProgreso.

     gestorRaf()  ->  { anadir, quitar, activos, destruirTodo }
       UN solo bucle de requestAnimationFrame para todo el visor. Es lo que
       alimenta ctx.raf. Si cada escena abre el suyo, a la quinta seccion el
       visor va a tirones; por eso gestorRaf() devuelve SIEMPRE la misma
       instancia (es un singleton memoizado), llamese una vez o veinte.

   Convenciones de este archivo, como en todo el proyecto:
     - comentarios e identificadores en espanol sin tildes (ASCII puro),
     - los terminos en ʻolelo Hawaiʻi si llevan su ʻokina (U+02BB),
     - cero dependencias, modulo ES nativo, funciona sobre file://.

   NO se usa setInterval en ninguna parte. NO se usa scroll + layout dentro
   del propio evento de scroll: todo se mide en el frame.
   =========================================================================== */


/* ---------------------------------------------------------------------------
   UTILIDADES PRIVADAS
   --------------------------------------------------------------------------- */

/** Recorta a [0,1] y convierte cualquier NaN/Infinity en 0. */
function recorta(v) {
  if (typeof v !== 'number' || !isFinite(v)) return 0;
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/** Diferencia minima para volver a avisar a una escena. Por debajo de esto
    el cambio no se ve en pantalla y solo gasta frames. */
const EPSILON = 0.0005;


/* ===========================================================================
   1 · crearProgreso(contenedor)
   ===========================================================================

   QUE HACE
   --------
   Se le registran elementos (las <section> del visor) con una funcion, y en
   cada frame en que el scroll haya cambiado llama a esa funcion con un numero
   de 0 a 1: cuanto se ha recorrido de esa seccion.

   COMO SE ENCHUFA DESDE EL NUCLEO (esto es el contrato de ctx.alProgreso):

     const progreso = crearProgreso(document.querySelector('#recorrido'));

     // al montar una escena:
     const corta = progreso.observar(seccionEl, (p) => { ... });
     const ctx = {
       ...,
       alProgreso(fn) { ... }   // ver nota ALPROGRESO mas abajo
     };
     // al destruir la escena:
     corta();

   NOTA ALPROGRESO. Una escena puede llamar a ctx.alProgreso(fn) varias veces
   y espera que todas sus fn reciban el valor. La forma recomendada es que el
   nucleo observe UNA vez por seccion y reparta a mano:

     const oyentes = [];
     const corta = progreso.observar(seccionEl, (p) => {
       for (const fn of oyentes) fn(p);
     });
     ctx.alProgreso = (fn) => { oyentes.push(fn); fn(ultimoP); };

   (observar() tambien admite varias llamadas sobre el mismo elemento, asi que
   el reparto a mano es una comodidad, no una obligacion.)

   PARAMETRO contenedor
   --------------------
   El ambito donde viven las secciones. Tres casos, resueltos solos:
     - null / undefined / document / <html> / <body>
         -> el que hace scroll es la ventana. Es el caso normal del visor.
     - un elemento CON scroll propio (overflow-y auto|scroll|overlay)
         -> se usa ese elemento como root del observer y se escucha su scroll.
           Util si la nube de conocimiento abre un panel con scroll interno.
     - un elemento SIN scroll propio
         -> solo delimita que elementos interesan; el scroll sigue siendo el
           de la ventana.

   DEFINICION DEL PROGRESO (importante para dibujar escenas)
   ---------------------------------------------------------
   Hay dos regimenes, porque una seccion alta y una seccion corta no pueden
   medirse igual:

     a) Seccion MAS ALTA que la ventana (el caso de las secciones con escena):
        p = 0 cuando el borde superior de la seccion toca el borde superior de
            la ventana,
        p = 1 cuando el borde inferior de la seccion toca el inferior de la
            ventana.
        Es decir: p es "cuanto he scrolleado DENTRO de la seccion". Una escena
        puede confiar en que p recorre 0 -> 1 mientras la seccion ocupa la
        pantalla entera.

     b) Seccion MAS CORTA que la ventana (fichas, cierres, la seccion 13):
        p = 0 cuando el borde superior entra por abajo de la ventana,
        p = 1 cuando el borde inferior sale por arriba.
        Es decir: p es "cuanto ha atravesado la seccion la pantalla".

   En los dos casos p es monotono con el scroll y esta recortado a [0,1].

   GARANTIAS QUE PUEDE DAR POR SUPUESTAS UNA ESCENA
   ------------------------------------------------
     1. observar() llama a fn INMEDIATAMENTE, de forma sincrona, con el valor
        actual. Asi una escena con ctx.reducido === true ya puede pintar su
        estado final sin esperar a que nadie haga scroll.
     2. Cuando la seccion sale de vista se envia UN ultimo valor exacto, 0 si
        salio por abajo y 1 si salio por arriba. Ninguna escena se queda
        congelada en 0,97 porque el scroll fue rapido.
     3. Mientras la seccion no esta en vista NO se llama a fn ni se mide nada:
        no se gasta layout en las doce secciones que no se ven.
     4. fn se llama como maximo una vez por frame.
   --------------------------------------------------------------------------- */
export function crearProgreso(contenedor) {

  /* --- Resolucion del ambito y del elemento que hace scroll --------------- */

  const doc = document;
  const esElemento = contenedor && contenedor.nodeType === 1;
  const raizDoc = !esElemento
    || contenedor === doc.documentElement
    || contenedor === doc.body;

  let scrollerPropio = null;
  if (esElemento && !raizDoc) {
    try {
      const est = getComputedStyle(contenedor).overflowY;
      if (est === 'auto' || est === 'scroll' || est === 'overlay') {
        scrollerPropio = contenedor;
      }
    } catch (e) {
      scrollerPropio = null;
    }
  }

  /* Donde se escucha el scroll: en el elemento con scroll propio, o en la
     ventana. UN unico listener, pase lo que pase. */
  const emisorScroll = scrollerPropio || window;

  /* Root del IntersectionObserver: null = la ventana. */
  const rootIO = scrollerPropio || null;

  /* --- Estado ------------------------------------------------------------- */

  /** Cada entrada: { el, fn, visible, ultimo, enviado, vivo } */
  const entradas = [];
  let destruido = false;
  let idFrame = 0;
  let forzarTodo = false;

  /* --- Marco de la vista -------------------------------------------------- */

  /** Devuelve { arriba, alto } del area visible, en coordenadas de viewport.
      Con scroll de ventana es { 0, innerHeight }; con scroll propio es el
      rectangulo del contenedor. Se mide una sola vez por frame. */
  function marcoVista() {
    if (scrollerPropio) {
      const r = scrollerPropio.getBoundingClientRect();
      return { arriba: r.top, alto: r.height };
    }
    return {
      arriba: 0,
      alto: window.innerHeight || doc.documentElement.clientHeight || 0
    };
  }

  /** Progreso 0..1 de un elemento dado el marco de vista ya medido. */
  function progresoDe(el, marco) {
    const r = el.getBoundingClientRect();
    const alto = marco.alto;
    const h = r.height;
    if (alto <= 0 || h <= 0) return 0;
    const relativo = r.top - marco.arriba;   // 0 = pegado al borde superior
    const recorrido = h - alto;
    if (recorrido >= 1) {
      /* Regimen (a): seccion mas alta que la ventana. */
      return recorta(-relativo / recorrido);
    }
    /* Regimen (b): seccion mas corta (o igual) que la ventana. */
    return recorta((alto - relativo) / (alto + h));
  }

  /* --- El unico ciclo de medicion ---------------------------------------- */

  function pedirFrame() {
    if (destruido || idFrame) return;
    idFrame = requestAnimationFrame(frame);
  }

  function frame() {
    idFrame = 0;
    if (destruido) return;
    const forzar = forzarTodo;
    forzarTodo = false;

    /* Se mide el marco UNA vez y se reutiliza: asi no hay un reflow por
       seccion. Y solo se consulta el rect de las secciones visibles, que
       como maximo son dos o tres. */
    let marco = null;

    for (let i = 0; i < entradas.length; i++) {
      const e = entradas[i];
      if (!e.vivo || !e.visible) continue;
      if (!marco) marco = marcoVista();
      const p = progresoDe(e.el, marco);
      if (forzar || !e.enviado || Math.abs(p - e.ultimo) > EPSILON) {
        e.ultimo = p;
        e.enviado = true;
        avisa(e, p);
      }
    }
  }

  /** Llama a la funcion de una entrada aislando los errores: una escena que
      revienta no puede llevarse por delante el progreso de las otras doce. */
  function avisa(e, p) {
    try {
      e.fn(p);
    } catch (err) {
      console.error('[progreso] fallo el oyente de una seccion', e.el, err);
    }
  }

  /* --- Observadores ------------------------------------------------------- */

  /* IntersectionObserver con margen generoso: la escena empieza a recibir
     valores un poco antes de aparecer, de modo que no se vea el primer frame
     saltando. threshold 0 basta porque el margen ya adelanta la entrada. */
  const io = ('IntersectionObserver' in window)
    ? new IntersectionObserver((lista) => {
        if (destruido) return;
        for (const reg of lista) {
          for (const e of entradas) {
            if (e.el !== reg.target || !e.vivo) continue;
            const estaba = e.visible;
            e.visible = reg.isIntersecting;
            if (estaba && !e.visible) {
              /* Salio de vista: se fija el extremo exacto para que la escena
                 quede en su estado final y no en un 0,97. */
              const r = reg.boundingClientRect;
              const marco = marcoVista();
              const extremo = (r.bottom <= marco.arriba) ? 1 : 0;
              e.ultimo = extremo;
              e.enviado = true;
              avisa(e, extremo);
            }
          }
        }
        pedirFrame();
      }, { root: rootIO, rootMargin: '25% 0px 25% 0px', threshold: 0 })
    : null;

  /* Sin IntersectionObserver (navegador muy viejo): se degrada a medir todas
     las entradas en cada frame. Funciona, solo es menos barato. */
  const hayIO = io !== null;

  /* ResizeObserver: si cambia la altura del contenedor o de una seccion
     (fuentes que cargan tarde, una imagen, un panel que se abre), las
     mediciones de este frame ya no valen. */
  const ro = ('ResizeObserver' in window)
    ? new ResizeObserver(() => { forzarTodo = true; pedirFrame(); })
    : null;
  if (ro && esElemento) ro.observe(contenedor);

  /* --- Listeners: UNO de scroll y UNO de resize -------------------------- */

  const alScroll = () => pedirFrame();
  const alResize = () => { forzarTodo = true; pedirFrame(); };

  emisorScroll.addEventListener('scroll', alScroll, { passive: true });
  window.addEventListener('resize', alResize, { passive: true });
  /* orientationchange: en iOS el resize llega tarde o no llega. */
  window.addEventListener('orientationchange', alResize, { passive: true });

  /* --- API --------------------------------------------------------------- */

  /**
   * observar(el, fn) -> desobservar()
   *
   * @param {HTMLElement} el  la seccion a medir.
   * @param {(p:number)=>void} fn  recibe el progreso 0..1. Se la llama ya,
   *        de forma sincrona, con el valor actual.
   * @returns {() => void} funcion para dejar de observar. Es idempotente y es
   *        lo que debe guardar el destruir() de la escena.
   */
  function observar(el, fn) {
    if (destruido) return () => {};
    if (!el || el.nodeType !== 1 || typeof fn !== 'function') {
      console.warn('[progreso] observar(el, fn) necesita un elemento y una funcion');
      return () => {};
    }

    const entrada = {
      el,
      fn,
      visible: !hayIO,   // sin IO se asume visible y se mide siempre
      ultimo: 0,
      enviado: false,
      vivo: true
    };
    entradas.push(entrada);

    if (io) io.observe(el);
    if (ro) ro.observe(el);

    /* Primer valor SINCRONO. Esto es lo que permite que una escena con
       prefers-reduced-motion pinte su estado final sin animar nada. */
    const p = progresoDe(el, marcoVista());
    entrada.ultimo = p;
    entrada.enviado = true;
    avisa(entrada, p);

    let cortado = false;
    return function desobservar() {
      if (cortado) return;
      cortado = true;
      entrada.vivo = false;
      entrada.visible = false;
      const i = entradas.indexOf(entrada);
      if (i >= 0) entradas.splice(i, 1);
      /* Solo se deja de observar el elemento si no queda ninguna otra
         entrada apuntando a el. */
      const quedan = entradas.some((e) => e.el === el);
      if (!quedan) {
        if (io) io.unobserve(el);
        if (ro) ro.unobserve(el);
      }
    };
  }

  /**
   * refrescar() — vuelve a medir y reemite a TODAS las secciones visibles en
   * el proximo frame, aunque su progreso no haya cambiado.
   * Cuando hace falta: despues de cargar las fuentes, de abrir o cerrar un
   * nodo de la nube, de cambiar de orientacion a mano, o cuando el nucleo
   * acaba de inyectar el HTML de una seccion.
   */
  function refrescar() {
    if (destruido) return;
    forzarTodo = true;
    pedirFrame();
  }

  /**
   * destruir() — suelta todo: observers, los dos listeners y el frame
   * pendiente. Idempotente. Despues de llamarla, observar() devuelve una
   * funcion vacia y no vuelve a medirse nada.
   */
  function destruir() {
    if (destruido) return;
    destruido = true;
    if (idFrame) { cancelAnimationFrame(idFrame); idFrame = 0; }
    if (io) io.disconnect();
    if (ro) ro.disconnect();
    emisorScroll.removeEventListener('scroll', alScroll);
    window.removeEventListener('resize', alResize);
    window.removeEventListener('orientationchange', alResize);
    entradas.length = 0;
  }

  /* Primera medicion, por si el visor arranca con el scroll ya movido
     (recarga a media pagina, o un enlace con #hash). */
  pedirFrame();

  return { observar, refrescar, destruir };
}


/* ===========================================================================
   2 · gestorRaf()
   ===========================================================================

   UN solo bucle de requestAnimationFrame para el visor entero. Es lo que hay
   detras de ctx.raf.

   SINGLETON A PROPOSITO: gestorRaf() devuelve siempre la MISMA instancia.
   Si una escena lo llama por su cuenta, no abre un segundo bucle. Solo
   destruirTodo() rompe el singleton (y la siguiente llamada crea uno nuevo),
   lo que lo hace util tambien en pruebas.

   COMO SE ENCHUFA DESDE EL NUCLEO (contrato de ctx.raf):

     const raf = gestorRaf();
     // al montar una escena, se guardan sus funciones:
     const mias = [];
     ctx.raf = (fn) => { mias.push(fn); raf.anadir(fn); };
     // al destruir la escena, el nucleo las cancela TODAS:
     mias.forEach(raf.quitar);

   LA FUNCION RECIBE DOS ARGUMENTOS:  fn(t, dt)
     t  = marca de tiempo del frame en ms (la de requestAnimationFrame).
     dt = ms transcurridos desde el frame anterior, recortados a 100 ms.
   El recorte importa: si el lector cambia de pestana y vuelve, dt valdria
   varios segundos y cualquier animacion integrada daria un salto. Con el
   recorte, al volver la animacion sigue donde estaba.

   El bucle solo corre si hay alguien dentro: con el conjunto vacio se para
   solo, y se reanuda al anadir la primera funcion. Una escena que devuelve su
   destruir() correctamente deja el visor a cero coste.

   PESTANA OCULTA: el navegador ya deja de emitir frames, pero al volver se
   reinicia el reloj interno para que el primer dt sea un frame normal.
   --------------------------------------------------------------------------- */

/** La unica instancia. Vive en el modulo. */
let instanciaRaf = null;

export function gestorRaf() {
  if (instanciaRaf) return instanciaRaf;

  const fns = new Set();
  let id = 0;
  let tPrev = 0;
  const DT_MAX = 100;      // ms
  const DT_POR_DEFECTO = 1000 / 60;

  function bucle(t) {
    id = 0;
    if (fns.size === 0) { tPrev = 0; return; }
    id = requestAnimationFrame(bucle);

    const dt = tPrev ? Math.min(t - tPrev, DT_MAX) : DT_POR_DEFECTO;
    tPrev = t;

    /* Copia: una fn puede quitarse a si misma o anadir otra durante el frame
       sin corromper la iteracion. */
    const lote = Array.from(fns);
    for (let i = 0; i < lote.length; i++) {
      const fn = lote[i];
      try {
        fn(t, dt);
      } catch (err) {
        /* Una escena que revienta se expulsa del bucle en vez de tirar un
           error sesenta veces por segundo y bloquear a las demas. */
        fns.delete(fn);
        console.error('[gestorRaf] funcion expulsada del bucle por error', err);
      }
    }
    if (fns.size === 0) { cancelAnimationFrame(id); id = 0; tPrev = 0; }
  }

  function arranca() {
    if (!id && fns.size > 0) {
      tPrev = 0;
      id = requestAnimationFrame(bucle);
    }
  }

  /**
   * anadir(fn) -> quitar()
   * @param {(t:number, dt:number)=>void} fn
   * @returns {() => void} atajo para quitarla; equivale a quitar(fn).
   */
  function anadir(fn) {
    if (typeof fn !== 'function') {
      console.warn('[gestorRaf] anadir(fn) necesita una funcion');
      return () => {};
    }
    fns.add(fn);
    arranca();
    return () => quitar(fn);
  }

  /** quitar(fn) — saca la funcion del bucle. Seguro con una fn que no estaba. */
  function quitar(fn) {
    fns.delete(fn);
    if (fns.size === 0 && id) { cancelAnimationFrame(id); id = 0; tPrev = 0; }
  }

  /** activos() — cuantas funciones corren ahora. Solo para depurar y para la
      prueba de que ninguna escena se deja funciones vivas al destruirse. */
  function activos() {
    return fns.size;
  }

  /** destruirTodo() — vacia el bucle, lo para y rompe el singleton. */
  function destruirTodo() {
    fns.clear();
    if (id) cancelAnimationFrame(id);
    id = 0;
    tPrev = 0;
    document.removeEventListener('visibilitychange', alVisibilidad);
    if (instanciaRaf === api) instanciaRaf = null;
  }

  /* Al volver de una pestana oculta se reinicia el reloj: el primer dt
     posterior vale un frame y no el tiempo que estuvo fuera. */
  function alVisibilidad() {
    if (!document.hidden) {
      tPrev = 0;
      arranca();
    }
  }
  document.addEventListener('visibilitychange', alVisibilidad);

  /* anadir/añadir y destruirTodo son el mismo objeto: el contrato del
     encargo escribe "anadir" con ene con tilde y el resto del proyecto va en
     ASCII puro, asi que se exponen LOS DOS NOMBRES apuntando a la misma
     funcion. Llamese raf.anadir(fn) o raf.añadir(fn), es identico. */
  const api = {
    anadir,
    'añadir': anadir,
    quitar,
    activos,
    destruirTodo
  };

  instanciaRaf = api;
  return api;
}
