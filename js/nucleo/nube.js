// =============================================================================
// js/nucleo/nube.js  ·  LA NUBE DE CONOCIMIENTO
// -----------------------------------------------------------------------------
// Constelacion 3D de 13 nodos sobre noche oceanica. Es la portada del visor y
// lo que lo hace NO LINEAL: el lector aterriza aqui, entra en cualquier nodo y
// vuelve cuando quiere. Los nodos visitados quedan con su anillo encendido, de
// modo que la nube es el mapa de lo ya aprendido.
//
// ARQUITECTURA, y es deliberada:
//   · El CANVAS dibuja lo que es dibujo: polvo de estrellas, aristas, halos,
//     anillos y el latido de cada nodo. Va con aria-hidden: no cuenta nada que
//     no este tambien en texto.
//   · Encima, una CAPA DOM con un <button> real por nodo, colocado en la
//     posicion proyectada de su punto. De ahi salen gratis y bien hechos: el
//     orden de Tab, el foco visible, el nombre accesible, el hover y el clic.
//     Reimplementar eso dentro de un canvas sale siempre peor.
//
// CONTRATO: cero dependencias externas, cero CDN, cero build. Modulo ES nativo.
// Ni un hex literal: todo color sale de los tokens de css/00-tokens.css.
// Ni una frase escrita aqui: todo el texto visible llega en `secciones` y en
// `opciones.textos`.
//
// Ortografia: la ʻokina es U+02BB. Este archivo esta en UTF-8 y NO se edita con
// PowerShell (Set-Content / > / Out-File destrozan el UTF-8).
// =============================================================================

import * as Color from '../lib/color.js';

// -----------------------------------------------------------------------------
// GEOMETRIA DE LOS RACIMOS
// -----------------------------------------------------------------------------
// Las cuatro direcciones son los vertices de un TETRAEDRO regular normalizado.
// No es un adorno matematico: es la unica configuracion de cuatro puntos
// equidistantes en una esfera, asi que la nube se ve igual de equilibrada desde
// cualquier angulo mientras gira y ningun racimo queda nunca detras de otro.
// §13 kuleana va en el centro exacto (0,0,0): es el nodo al que todo vuelve.
const RAIZ3 = 1 / Math.sqrt(3);

import { emblema } from '../lib/dibujos.js';

export const MOKU_ORDEN = ['origin', 'dispossession', 'damage', 'puuhonua', 'centro'];

const RACIMOS = {
  origin: {
    dir: [RAIZ3, RAIZ3, RAIZ3],
    // distancia del centro de la nube al centro del racimo
    lejania: 0.60,
    // radio interno: como de abierto esta el racimo sobre si mismo
    apertura: 0.26,
    // fase inicial del anillo interno, para que los tres racimos no se
    // ordenen igual y la nube no parezca una plantilla repetida
    giro: 0.0,
    // multiplicadores de tamano y de luz del racimo
    escalaNodo: 1.00,
    luz: 1.00
  },
  dispossession: {
    dir: [RAIZ3, -RAIZ3, -RAIZ3],
    lejania: 0.60,
    apertura: 0.26,
    giro: 1.1,
    escalaNodo: 1.00,
    luz: 0.94
  },
  damage: {
    dir: [-RAIZ3, RAIZ3, -RAIZ3],
    lejania: 0.60,
    apertura: 0.26,
    giro: 2.2,
    escalaNodo: 1.00,
    luz: 0.94
  },
  // EL RACIMO DE LOS REFUGIOS. Mas grande, mas abierto y mas luminoso que los
  // otros tres. No es un capricho estetico: las tres alternativas son 15 de los
  // 30 puntos de la rubrica, la mitad de la nota, y la jerarquia visual tiene
  // que decirlo sin una sola palabra.
  puuhonua: {
    dir: [-RAIZ3, -RAIZ3, RAIZ3],
    lejania: 0.66,
    apertura: 0.34,
    giro: 3.4,
    escalaNodo: 1.52,
    luz: 1.70
  },
  centro: {
    dir: [0, 0, 0],
    lejania: 0,
    apertura: 0,
    giro: 0,
    escalaNodo: 1.22,
    luz: 1.15
  }
};

// Isla dominante de reserva, SOLO para las secciones cuya isla esta fijada por
// el propio dossier y no admite duda. Para todo lo demas, si la seccion no
// declara `isla`, el nodo va en el monocromo de --acento, que es la regla del
// sistema de color: si no desagrega por isla, no se usan los ocho.
const ISLA_DE_RESERVA = {
  'wao-akua': 'kauai',   // el ʻōʻō y el Alakaʻi estan en Kauaʻi
  haena: 'kauai',        // Hāʻena, costa norte de Kauaʻi
  kahoolawe: 'kahoolawe',
  molokai: 'molokai'
};

// Geometria de camara
const VISTA_BASE = { fov: 2.65, pitchMax: 0.92 };
const RADIO_MAX_ESCENA = 1.02; // |p| maximo posible tras la relajacion

// -----------------------------------------------------------------------------
// API PUBLICA
// -----------------------------------------------------------------------------
/**
 * Monta la nube de conocimiento dentro de `el`.
 *
 * @param {HTMLElement} el  contenedor vacio. Se dibuja dentro; nada fuera.
 * @param {Array<object>} secciones  las 13 secciones. Campos que lee:
 *        { id, n, titulo_haw, titulo_en, moku, isla, enlaces }
 *        (ver normalizarSeccion para los sinonimos aceptados)
 * @param {object} [opciones]
 *        alElegir(id)   se llama al hacer clic o pulsar Enter en un nodo
 *        alPasar(id|null) opcional, al entrar/salir el puntero o el foco
 *        visitados      Set<string> de ids ya visitados
 *        reducido       boolean, prefers-reduced-motion
 *        textos         { etiquetaNube, ayuda, moku:{...}, visitado, noVisitado }
 *        anuncia(txt)   opcional; si no se pasa, la nube crea su region aria-live
 * @returns {{destruir:Function, irA:Function, marcarVisitado:Function,
 *            resaltar:Function, enfocar:Function}}
 */
export function montarNube(el, secciones, opciones = {}) {
  const textos = opciones.textos || {};
  const rotulosMoku = textos.moku || {};
  const reducido = !!opciones.reducido;

  // ---------------------------------------------------------------- datos ---
  const nodos = (secciones || []).map(normalizarSeccion).filter((s) => s && s.id);
  const porId = new Map(nodos.map((nd) => [nd.id, nd]));
  const visitados = new Set(opciones.visitados || []);
  const aristas = construirAristas(nodos, porId);

  colocar(nodos);
  relajar(nodos);
  // Radio real que ocupa la escena una vez relajada. Se usa para la escala de
  // ajuste: con la constante del tope la nube se quedaba pequena en el lienzo.
  const radioEscena = Math.max(0.35, nodos.reduce((m, nd) => Math.max(m, Math.hypot(nd.p.x, nd.p.y, nd.p.z)), 0));

  // -------------------------------------------------------------- estado ----
  const camara = {
    yaw: mejorAnguloInicial(nodos),
    pitch: -0.18,
    velYaw: 0,
    velPitch: 0,
    acerca: 1 // zoom de vuelo de irA()
  };
  const vista = { w: 0, h: 0, cx: 0, cy: 0, escala: 1, fov: VISTA_BASE.fov, radio: 8, compacto: false };

  let activo = null;        // id con hover o foco
  let resaltados = null;    // Set<string> | null
  let mokuEnfocado = null;  // 'puuhonua' | ... | null
  let arrastrando = false;
  let movido = false;
  let ultimoPuntero = { x: 0, y: 0, t: 0 };
  let marcoPendiente = 0;
  let visible = true;
  let destruido = false;
  let vuelo = null;         // animacion de irA()
  let t0 = 0;
  let cacheTokens = null;   // tokens CSS ya resueltos
  let cacheEstrellas = null; // polvo de estrellas, generado una sola vez

  // ----------------------------------------------------------------- DOM ----
  inyectarEstilos();
  el.classList.add('nube');
  el.innerHTML = '';

  const lienzo = document.createElement('canvas');
  lienzo.className = 'nube-lienzo';
  lienzo.setAttribute('aria-hidden', 'true');
  el.appendChild(lienzo);
  const g = lienzo.getContext('2d');

  const capa = document.createElement('ul');
  capa.className = 'nube-capa';
  if (textos.etiquetaNube) capa.setAttribute('aria-label', textos.etiquetaNube);
  el.appendChild(capa);

  const detalle = document.createElement('div');
  detalle.className = 'nube-detalle';
  detalle.setAttribute('aria-hidden', 'true');
  detalle.hidden = true;
  el.appendChild(detalle);

  let region = null;
  if (typeof opciones.anuncia !== 'function') {
    region = document.createElement('p');
    region.className = 'solo-lectores nube-aria';
    region.setAttribute('aria-live', 'polite');
    el.appendChild(region);
  }

  if (textos.ayuda) {
    const ayuda = document.createElement('p');
    ayuda.className = 'nube-ayuda';
    ayuda.textContent = textos.ayuda;
    el.appendChild(ayuda);
  }

  // Un boton real por nodo, en orden de seccion: asi Tab los recorre 1..13.
  for (const nd of nodos) {
    const li = document.createElement('li');
    li.className = 'nube-item';

    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'nube-nodo';
    b.dataset.id = nd.id;
    b.dataset.moku = nd.moku;

    // EL GLIFO. Cada nodo lleva el dibujo de su tema —el ave, los edificios,
    // la ola, la hoja de kalo— en vez de una bola de color. Trece esferas
    // iguales no se distinguen; trece siluetas, si.
    const glifo = document.createElement('span');
    glifo.className = 'nube-glifo';
    glifo.setAttribute('aria-hidden', 'true');
    glifo.innerHTML = emblema(nd.id);
    b.appendChild(glifo);

    const rotMoku = rotulosMoku[nd.moku] || '';
    const etq = document.createElement('span');
    etq.className = 'nube-etiqueta';
    const sN = document.createElement('span');
    sN.className = 'nube-n';
    sN.textContent = String(nd.n);
    const sHaw = document.createElement('span');
    sHaw.className = 'nube-haw haw';
    sHaw.textContent = nd.haw;
    const sTit = document.createElement('span');
    sTit.className = 'nube-tit';
    sTit.textContent = nd.titulo;
    const sMoku = document.createElement('span');
    sMoku.className = 'nube-moku';
    sMoku.textContent = rotMoku;
    etq.append(sN, sHaw, sTit);
    if (rotMoku) etq.append(sMoku);
    b.appendChild(etq);

    // La etiqueta visible se mueve y se transforma con la camara, asi que el
    // nombre accesible se declara aparte: sin esto el arbol de accesibilidad
    // ensena trece botones sin nombre.
    b.setAttribute('aria-label',
      [`${nd.n}.`, nd.haw, nd.titulo, rotMoku && `— ${rotMoku}`].filter(Boolean).join(' '));

    const estado = document.createElement('span');
    estado.className = 'solo-lectores nube-estado';
    b.appendChild(estado);

    li.appendChild(b);
    capa.appendChild(li);
    nd.btn = b;
    nd.estadoEl = estado;
    pintarEstadoAccesible(nd);
  }

  // ------------------------------------------------------------- escuchas ---
  const quitar = [];
  function on(obj, tipo, fn, opc) {
    obj.addEventListener(tipo, fn, opc);
    quitar.push(() => obj.removeEventListener(tipo, fn, opc));
  }

  // Orbitar: arrastrar con raton y con dedo, con inercia.
  on(el, 'pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    // Si se pulsa SOBRE un nodo no se empieza a orbitar. El motivo es
    // setPointerCapture: en cuanto `el` captura el puntero, el `click` se
    // redirige a `el` y deja de burbujear por el boton, de modo que
    // e.target.closest('.nube-nodo') sale null y no se entra en la seccion.
    // Con el raton se entraba solo por teclado. Se orbita desde el fondo.
    // El estado de arrastre se repone ANTES de la guarda: si no, un arrastre
    // previo del fondo deja `movido` en true, y el filtro antiarrastre del
    // `click` se come la primera pulsacion sobre un nodo.
    movido = false;
    if (e.target.closest && e.target.closest('.nube-nodo')) return;
    arrastrando = true;
    camara.velYaw = 0;
    camara.velPitch = 0;
    ultimoPuntero = { x: e.clientX, y: e.clientY, t: e.timeStamp || performance.now() };
    try { el.setPointerCapture(e.pointerId); } catch (_) { /* sin captura, igual funciona */ }
  });

  on(el, 'pointermove', (e) => {
    if (!arrastrando) return;
    const ahora = e.timeStamp || performance.now();
    const dx = e.clientX - ultimoPuntero.x;
    const dy = e.clientY - ultimoPuntero.y;
    const dt = Math.max(8, ahora - ultimoPuntero.t);
    if (Math.abs(dx) + Math.abs(dy) > 3) {
      movido = true;
      el.classList.add('nube--arrastrando');
    }
    const kx = 0.0062, ky = 0.0048;
    camara.yaw -= dx * kx;
    camara.pitch = limitar(camara.pitch - dy * ky, -VISTA_BASE.pitchMax, VISTA_BASE.pitchMax);
    if (!reducido) {
      camara.velYaw = (-dx * kx) / dt * 16;
      camara.velPitch = (-dy * ky) / dt * 16;
    }
    ultimoPuntero = { x: e.clientX, y: e.clientY, t: ahora };
    pedirMarco();
  });

  function soltar(e) {
    if (!arrastrando) return;
    arrastrando = false;
    el.classList.remove('nube--arrastrando');
    if (e && e.pointerId !== undefined) {
      try { el.releasePointerCapture(e.pointerId); } catch (_) { /* nada */ }
    }
    pedirMarco();
  }
  on(el, 'pointerup', soltar);
  on(el, 'pointercancel', soltar);
  on(window, 'blur', () => soltar(null));

  // Un arrastre no debe disparar la entrada en una seccion.
  on(capa, 'click', (e) => {
    const b = e.target.closest('.nube-nodo');
    if (!b) return;
    e.__nodoResuelto = true;      // ya resuelto: el respaldo de abajo no actua
    if (movido) { movido = false; return; }
    elegir(b.dataset.id);
  });

  /* Respaldo por cercania sobre el lienzo.
     El boton de cada nodo mide 30-44 px y la constelacion gira despacio, asi
     que entre que el ojo apunta y el dedo baja, el nodo ya no esta donde
     estaba; y el halo que se ve es bastante mas grande que el boton. Aqui se
     busca el nodo pintado mas cerca del punto pulsado y se entra en el si cae
     dentro de su radio. Es lo que hace que pulsar "donde brilla" funcione. */
  on(el, 'click', (e) => {
    if (e.__nodoResuelto) return;
    if (movido) { movido = false; return; }
    const caja = el.getBoundingClientRect();
    const px = e.clientX - caja.left;
    const py = e.clientY - caja.top;
    let mejor = null;
    let mejorD = Infinity;
    for (const nd of nodos) {
      const s = nd.pantalla;
      if (!s) continue;
      const d = Math.hypot(s.x - px, s.y - py);
      // Se da algo de margen, pero nunca tanto como para que un nodo atenuado
      // del fondo le gane a uno del frente.
      const alcance = s.r * (s.atenuado ? 0.9 : 1.35);
      if (d < alcance && d < mejorD) { mejorD = d; mejor = nd; }
    }
    if (mejor) elegir(mejor.id);
  });

  on(capa, 'pointerover', (e) => {
    const b = e.target.closest('.nube-nodo');
    if (b) ponerActivo(b.dataset.id);
  });
  on(capa, 'pointerout', (e) => {
    const b = e.target.closest('.nube-nodo');
    if (!b) return;
    if (e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest('.nube-nodo')) return;
    if (!document.activeElement || !document.activeElement.classList.contains('nube-nodo')) {
      ponerActivo(null);
    }
  });
  on(capa, 'focusin', (e) => {
    const b = e.target.closest('.nube-nodo');
    if (b) ponerActivo(b.dataset.id);
  });
  on(capa, 'focusout', (e) => {
    if (capa.contains(e.relatedTarget)) return;
    ponerActivo(null);
  });

  // Teclado: flechas entre nodos del MISMO racimo, Inicio/Fin a sus extremos.
  on(capa, 'keydown', (e) => {
    const b = e.target.closest('.nube-nodo');
    if (!b) return;
    const nd = porId.get(b.dataset.id);
    if (!nd) return;
    const hermanos = nodos.filter((x) => x.moku === nd.moku);
    const i = hermanos.indexOf(nd);
    let destino = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') destino = hermanos[(i + 1) % hermanos.length];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') destino = hermanos[(i - 1 + hermanos.length) % hermanos.length];
    else if (e.key === 'Home') destino = hermanos[0];
    else if (e.key === 'End') destino = hermanos[hermanos.length - 1];
    else return;
    e.preventDefault();
    if (destino && destino.btn) destino.btn.focus();
  });

  // Tamano y densidad de pixel
  let ro = null;
  if (typeof ResizeObserver === 'function') {
    ro = new ResizeObserver(() => redimensionar());
    ro.observe(el);
  } else {
    on(window, 'resize', redimensionar);
  }

  // No gastar bateria con la nube fuera de pantalla
  let io = null;
  if (typeof IntersectionObserver === 'function') {
    io = new IntersectionObserver((entradas) => {
      visible = entradas.some((x) => x.isIntersecting);
      if (visible) pedirMarco();
    }, { threshold: 0.01 });
    io.observe(el);
  }
  on(document, 'visibilitychange', () => {
    if (document.hidden) terminarVuelo();
    else pedirMarco();
  });

  redimensionar();
  pedirMarco();

  // -------------------------------------------------------------- acciones --
  function elegir(id) {
    const nd = porId.get(id);
    if (!nd) return;
    if (typeof opciones.alElegir === 'function') opciones.alElegir(id);
  }

  function ponerActivo(id) {
    if (activo === id) return;
    activo = id;
    pintarDetalle();
    if (typeof opciones.alPasar === 'function') opciones.alPasar(id);
    pedirMarco();
  }

  function anunciar(txt) {
    if (!txt) return;
    if (typeof opciones.anuncia === 'function') opciones.anuncia(txt);
    else if (region) region.textContent = txt;
  }

  /* LA FICHA DE VISTA PREVIA.
     Al pasar por un nodo —o al llegar con el teclado— se abre a un lado de la
     constelacion, en el hueco que queda libre: la imagen real de la seccion,
     su numero, sus dos titulos, su racimo, su frase y lo que vale en la
     rubrica. Asi se puede recorrer el visor entero sin entrar en nada. */
  function pintarDetalle() {
    const nd = activo ? porId.get(activo) : null;
    if (!nd) { detalle.hidden = true; detalle.innerHTML = ''; return; }

    const visto = visitados.has(nd.id);
    const rot = rotulosMoku[nd.moku] || '';
    const esc = (s) => String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    // El lado se decide AQUI, con la ultima posicion pintada del nodo, y no
    // dentro del bucle de dibujo: alli dependia del orden de los fotogramas y
    // la primera vez se quedaba sin fijar, con la ficha pegada al borde.
    const px = nd.pantalla ? nd.pantalla.x : vista.w * 0.5;
    detalle.dataset.lado = px > vista.w * 0.52 ? 'izq' : 'der';

    detalle.hidden = false;
    detalle.innerHTML = `
      ${nd.foto ? `<span class="nube-ficha__img"><img src="${esc(nd.foto)}" alt=""></span>` : ''}
      <span class="nube-ficha__cuerpo">
        <span class="nube-ficha__alto">
          <span class="nube-ficha__n">${esc(String(nd.n).padStart(2, '0'))}</span>
          ${rot ? `<span class="nube-ficha__moku">${esc(rot)}</span>` : ''}
          ${visto ? '<span class="nube-ficha__visto">read</span>' : ''}
        </span>
        <span class="nube-ficha__haw haw">${esc(nd.haw)}</span>
        ${nd.titulo ? `<span class="nube-ficha__tit">${esc(nd.titulo)}</span>` : ''}
        ${nd.entradilla ? `<span class="nube-ficha__frase">${esc(nd.entradilla)}</span>` : ''}
        ${nd.rubrica ? `<span class="nube-ficha__rubrica">${esc(nd.rubrica)}${nd.puntos != null ? ` · ${esc(nd.puntos)}` : ''}</span>` : ''}
        <span class="nube-ficha__entrar">Enter →</span>
      </span>`;
    detalle.style.setProperty('--nube-color', colorDe(nd, true));
  }

  function pintarEstadoAccesible(nd) {
    const visto = visitados.has(nd.id);
    if (nd.btn) nd.btn.dataset.visitado = visto ? 'si' : 'no';
    if (!nd.estadoEl) return;
    const t = visto ? textos.visitado : textos.noVisitado;
    nd.estadoEl.textContent = t || '';
  }

  // ------------------------------------------------------------- dibujo -----
  function redimensionar() {
    if (destruido) return;
    const r = el.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width));
    const h = Math.max(1, Math.round(r.height));
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    lienzo.width = Math.round(w * dpr);
    lienzo.height = Math.round(h * dpr);
    lienzo.style.width = w + 'px';
    lienzo.style.height = h + 'px';
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    vista.w = w;
    vista.h = h;
    vista.cx = w / 2;
    vista.cy = h / 2;
    vista.compacto = w < 560;
    // A 375 px la perspectiva se suaviza y el radio se recorta: los racimos se
    // reorganizan hacia dentro para que ningun nodo salga del lienzo.
    vista.fov = vista.compacto ? VISTA_BASE.fov * 1.55 : VISTA_BASE.fov;
    // Medido a 360 px: con el factor compacto en 0,030 la separacion minima en
    // pantalla entre dos nodos caia a 4 px de hueco. En 0,022 el hueco sube a 12
    // y la nube sigue leyendose en un movil.
    vista.radio = limitar(Math.min(w, h) * (vista.compacto ? 0.022 : 0.019), 5, 14);
    el.classList.toggle('nube--compacta', vista.compacto);

    // Escala de ajuste: calculada con el peor caso de la perspectiva (el nodo
    // mas cercano a la camara), no con el fotograma actual, para que la nube no
    // respire un zoom al girar.
    const kMax = vista.fov / Math.max(0.2, vista.fov - radioEscena);
    const margen = vista.radio * 3.4 + 12;
    const util = Math.max(40, Math.min(w, h) / 2 - margen);
    vista.escala = util / (radioEscena * kMax);
    cacheTokens = null;
    pedirMarco();
  }

  // Lectura de tokens. Si lib/color.js esta, se usa su token() porque ya
  // cachea y avisa por consola de un token inexistente; si no, se resuelve
  // aqui. En ningun caso hay un color escrito en este archivo.
  function tk(nombre) {
    if (typeof Color.token === 'function') return Color.token(nombre);
    if (!cacheTokens) cacheTokens = new Map();
    if (!cacheTokens.has(nombre)) {
      cacheTokens.set(nombre, getComputedStyle(el).getPropertyValue(nombre).trim());
    }
    return cacheTokens.get(nombre);
  }

  const colorIsla = typeof Color.colorIsla === 'function'
    ? (isla, tenue) => Color.colorIsla(isla, { tenue, raiz: el })
    : (isla, tenue) => {
      const clave = claveIslaLocal(isla);
      if (!clave) return tk('--acento');
      return tk(tenue ? `--isla-${clave}-d` : `--isla-${clave}`) || tk('--acento');
    };
  const conAlfa = typeof Color.conAlfa === 'function' ? Color.conAlfa : conAlfaLocal;

  function colorDe(nd, pleno) {
    if (!nd.isla) return tk('--acento');
    return colorIsla(nd.isla, !pleno);
  }

  function pedirMarco() {
    if (destruido || marcoPendiente) return;
    marcoPendiente = requestAnimationFrame(marco);
  }

  function marco(t) {
    marcoPendiente = 0;
    if (destruido) return;
    if (!t0) t0 = t;
    const tt = (t - t0) / 1000;

    // Deriva autonoma lenta cuando nadie toca. Con movimiento reducido no hay
    // rotacion automatica ni inercia: la constelacion se dibuja quieta.
    if (!reducido && !destruido) {
      if (!arrastrando) {
        camara.yaw += camara.velYaw;
        camara.pitch = limitar(camara.pitch + camara.velPitch, -VISTA_BASE.pitchMax, VISTA_BASE.pitchMax);
        camara.velYaw *= 0.94;
        camara.velPitch *= 0.94;
        if (Math.abs(camara.velYaw) < 0.00012) camara.velYaw = 0;
        if (Math.abs(camara.velPitch) < 0.00012) camara.velPitch = 0;
        if (!vuelo && camara.velYaw === 0 && camara.velPitch === 0) {
          camara.yaw += 0.00085;
          camara.pitch += Math.sin(tt * 0.085) * 0.00022;
        }
      }
      if (vuelo) avanzarVuelo(t);
      else if (camara.acerca !== 1) {
        // el zoom del vuelo se deshace solo al volver a la nube
        camara.acerca += (1 - camara.acerca) * 0.06;
        if (Math.abs(camara.acerca - 1) < 0.002) camara.acerca = 1;
      }
    }

    pintar(tt);

    // Con movimiento reducido no hay bucle: se ha pintado el estado final y se
    // repinta solo cuando algo cambia (hover, foco, visitado, resaltado).
    if (!reducido && visible && !document.hidden) pedirMarco();
  }

  function pintar(tt) {
    const w = vista.w, h = vista.h;
    g.clearRect(0, 0, w, h);
    if (!w || !h) return;

    const esc = vista.escala * camara.acerca;
    const proy = (p) => proyectar(p, camara, vista, esc);

    // --- fondo: polvo de estrellas ------------------------------------------
    const tinta = tk('--tinta-tenue');
    const espuma = tk('--espuma');
    g.save();
    for (const s of estrellas()) {
      const q = proyectar(s, camara, vista, esc * 1.0);
      if (q.z > vista.fov * 0.98) continue;
      if (q.x < -20 || q.x > w + 20 || q.y < -20 || q.y > h + 20) continue;
      const a = s.a * limitar(q.k * 0.62, 0.08, 0.95);
      g.fillStyle = conAlfa(s.calida ? espuma : tinta, a * 0.5);
      const r = Math.max(0.4, s.r * q.k);
      g.beginPath();
      g.arc(q.x, q.y, r, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();

    // --- carta nautica: el anillo de cada racimo ----------------------------
    // Una circunferencia fina por el plano en que descansan los tres nodos del
    // racimo. Es lo que da el aire de carta y de planetario sin un solo adorno.
    const borde = tk('--borde');
    for (const nombre of MOKU_ORDEN) {
      if (nombre === 'centro') continue;
      const cfg = RACIMOS[nombre];
      const foco = !mokuEnfocado || mokuEnfocado === nombre;
      const base = (nombre === 'puuhonua' ? 0.52 : 0.30) * (foco ? 1 : 0.22);
      g.save();
      g.lineWidth = nombre === 'puuhonua' ? 1.1 : 0.7;
      g.strokeStyle = conAlfa(borde, base);
      g.beginPath();
      const pasos = 72;
      for (let i = 0; i <= pasos; i++) {
        const a = (i / pasos) * Math.PI * 2;
        const p = puntoEnAnillo(cfg, a);
        const q = proy(p);
        if (i === 0) g.moveTo(q.x, q.y); else g.lineTo(q.x, q.y);
      }
      g.stroke();
      g.restore();
    }

    // --- el kahawai: los radios del centro a cada racimo --------------------
    // El kahawai es lo unico que atraviesa todas las zonas del ahupuaʻa, asi que
    // es la linea que cose los nodos. Aqui, del centro (kuleana) a cada racimo.
    g.save();
    g.lineWidth = 0.6;
    const centro = porId.get(idDelCentro(nodos));
    if (centro) {
      const qc = proy(centro.p);
      for (const nombre of MOKU_ORDEN) {
        if (nombre === 'centro') continue;
        const cfg = RACIMOS[nombre];
        const foco = !mokuEnfocado || mokuEnfocado === nombre;
        const qd = proy({ x: cfg.dir[0] * cfg.lejania, y: cfg.dir[1] * cfg.lejania, z: cfg.dir[2] * cfg.lejania });
        g.strokeStyle = conAlfa(borde, 0.34 * (foco ? 1 : 0.2));
        g.beginPath();
        g.moveTo(qc.x, qc.y);
        g.lineTo(qd.x, qd.y);
        g.stroke();
      }
    }
    g.restore();

    // --- aristas -------------------------------------------------------------
    // Solida cuando el vinculo esta fechado y verificado; punteada cuando es
    // analogico. Al pasar por un nodo, SUS aristas se encienden y las demas se
    // apagan: ese contraste es la unica forma de que 13 nodos no sean una
    // telarana ilegible.
    const hayActivo = !!activo;
    for (const ar of aristas) {
      const a = ar.a, b = ar.b;
      const suya = hayActivo && (a.id === activo || b.id === activo);
      let alfa = ar.fechado ? 0.30 : 0.20;
      if (hayActivo) alfa = suya ? (ar.fechado ? 0.92 : 0.66) : 0.055;
      if (resaltados && !(resaltados.has(a.id) && resaltados.has(b.id))) alfa *= 0.18;
      if (mokuEnfocado && !(a.moku === mokuEnfocado || b.moku === mokuEnfocado)) alfa *= 0.2;
      if (alfa < 0.02) continue;

      const qa = proy(a.p), qb = proy(b.p);
      // El punto medio se empuja hacia fuera del centro EN 3D, no en pantalla:
      // asi la curva mantiene su profundidad al girar y las aristas que pasan
      // cerca del centro no se amontonan sobre el nodo de kuleana.
      const EMPUJE = 1.17;
      const m = {
        x: ((a.p.x + b.p.x) / 2) * EMPUJE,
        y: ((a.p.y + b.p.y) / 2) * EMPUJE,
        z: ((a.p.z + b.p.z) / 2) * EMPUJE
      };
      const qm = proy(m);

      const col = ar.fechado
        ? mezclaSegura(colorDe(a, true), colorDe(b, true))
        : tk('--tinta-tenue');

      g.save();
      g.lineWidth = ar.fechado ? (suya ? 1.5 : 1.0) : (suya ? 1.2 : 0.85);
      g.strokeStyle = conAlfa(col, alfa);
      if (!ar.fechado) g.setLineDash([3, 4.5]);
      g.beginPath();
      g.moveTo(qa.x, qa.y);
      g.quadraticCurveTo(qm.x * 2 - (qa.x + qb.x) / 2, qm.y * 2 - (qa.y + qb.y) / 2, qb.x, qb.y);
      g.stroke();
      g.restore();
    }

    // --- nodos ---------------------------------------------------------------
    const orden = nodos
      .map((nd) => ({ nd, q: proy(nd.p) }))
      .sort((x, y) => y.q.z - x.q.z); // los lejanos primero

    for (const { nd, q } of orden) {
      const cfg = RACIMOS[nd.moku] || RACIMOS.origin;
      const esActivo = nd.id === activo;
      const visto = visitados.has(nd.id);
      const atenuado = (resaltados && !resaltados.has(nd.id)) ||
                       (mokuEnfocado && nd.moku !== mokuEnfocado);

      // Latido muy lento, cada nodo con su propia fase y su propio periodo:
      // el conjunto respira sin sincronizarse nunca.
      const periodo = 5.2 + (nd.fase % 1) * 3.6;
      const latido = reducido ? 0 : Math.sin((tt / periodo) * Math.PI * 2 + nd.fase * 6.283) * 0.5 + 0.5;

      let r = vista.radio * cfg.escalaNodo * q.k;
      r *= 1 + latido * 0.085;
      if (esActivo) r *= 1.42;
      if (visto) r *= 1.06;

      let luz = cfg.luz * (0.55 + q.k * 0.5);
      if (visto) luz *= 1.22;
      if (esActivo) luz *= 1.5;
      if (atenuado) luz *= 0.22;

      const pleno = visto || esActivo;
      const col = colorDe(nd, pleno);

      // Halo suave. Nada de neon: el halo es ancho y muy translucido, y la luz
      // viene de la acumulacion, no de la saturacion.
      const rh = r * (nd.moku === 'puuhonua' ? 4.6 : 3.5);
      const grd = g.createRadialGradient(q.x, q.y, r * 0.2, q.x, q.y, rh);
      grd.addColorStop(0, conAlfa(col, limitar(0.40 * luz, 0, 0.72)));
      grd.addColorStop(0.42, conAlfa(col, limitar(0.13 * luz, 0, 0.3)));
      grd.addColorStop(1, conAlfa(col, 0));
      g.fillStyle = grd;
      g.beginPath();
      g.arc(q.x, q.y, rh, 0, Math.PI * 2);
      g.fill();

      // EL DISCO, ahora solo como fondo del glifo: antes era el nodo entero y
      // por eso los trece se veian iguales. Va oscuro y con un aro de color,
      // para que la silueta del tema se lea encima.
      g.fillStyle = conAlfa(tk('--lava-0'), limitar(0.62 + luz * 0.1, 0, 0.92));
      g.beginPath();
      g.arc(q.x, q.y, r * 1.08, 0, Math.PI * 2);
      g.fill();

      g.save();
      g.lineWidth = Math.max(1, r * 0.13);
      g.strokeStyle = conAlfa(col, limitar(0.55 + luz * 0.35, 0, 1));
      g.beginPath();
      g.arc(q.x, q.y, r * 1.08, 0, Math.PI * 2);
      g.stroke();
      g.restore();

      // ANILLO DE VISITADO. Es el dato de la pieza: la nube es el mapa de lo
      // aprendido, y al volver el lector ve lo que le falta.
      if (visto) {
        g.save();
        g.lineWidth = Math.max(1, r * 0.17);
        g.strokeStyle = conAlfa(col, limitar(0.9 * (atenuado ? 0.25 : 1), 0, 1));
        g.beginPath();
        g.arc(q.x, q.y, r * 1.95, 0, Math.PI * 2);
        g.stroke();
        g.lineWidth = Math.max(0.6, r * 0.07);
        g.strokeStyle = conAlfa(tk('--espuma'), 0.22 * (atenuado ? 0.25 : 1));
        g.beginPath();
        g.arc(q.x, q.y, r * 2.42, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }

      // Anillo de activo
      if (esActivo) {
        g.save();
        g.lineWidth = 1.1;
        g.strokeStyle = conAlfa(tk('--acento'), 0.85);
        g.beginPath();
        g.arc(q.x, q.y, r * 2.9, 0, Math.PI * 2);
        g.stroke();
        g.restore();
      }

      // Punto proyectado del nodo en pantalla, guardado para poder acertarle
      // por cercania desde el lienzo. Sin esto solo se puede pulsar el boton
      // exacto, y la nube gira: lo que se ve bajo el dedo ya se ha movido.
      nd.pantalla = { x: q.x, y: q.y, r: Math.max(r * 3.2, 26), atenuado };

      // Colocar el boton sobre su punto proyectado
      if (nd.btn) {
        const hit = Math.max(vista.compacto ? 44 : 30, r * 3.2);
        nd.btn.style.setProperty('--nube-hit', hit + 'px');
        // separacion de la etiqueta: por fuera del anillo mas externo del nodo
        nd.btn.style.setProperty('--nube-sep', Math.max(hit / 2, r * 3.15) + 'px');
        nd.btn.style.setProperty('--nube-color', col);
        nd.btn.style.transform = `translate(-50%, -50%) translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px)`;
        nd.btn.style.zIndex = String(400 - Math.round(q.z * 100));
        nd.btn.style.opacity = atenuado ? '0.35' : '1';
        nd.btn.classList.toggle('nube-nodo--izq', q.x > vista.w * 0.6);
        nd.btn.classList.toggle('nube-nodo--lejos', q.k < 0.86);
        // La ficha se abre en el lado LIBRE: si el nodo esta a la derecha, la
        // ficha va a la izquierda, y al reves. Asi no tapa nunca lo que se
        // esta mirando.
        if (esActivo) detalle.dataset.lado = q.x > vista.w * 0.52 ? 'izq' : 'der';
      }
    }
  }

  // ------------------------------------------------------------ estrellas ---
  function estrellas() {
    if (cacheEstrellas) return cacheEstrellas;
    const r = prng(20261224);
    const n = 340;
    const out = [];
    for (let i = 0; i < n; i++) {
      const u = r() * 2 - 1;
      const phi = r() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const rad = 2.25 + r() * 1.9;
      out.push({
        x: s * Math.cos(phi) * rad,
        y: u * rad,
        z: s * Math.sin(phi) * rad,
        r: 0.4 + r() * 0.95,
        a: 0.1 + r() * 0.5,
        calida: r() > 0.86
      });
    }
    cacheEstrellas = out;
    return out;
  }

  // ---------------------------------------------------------------- vuelo ---
  // Cierra el vuelo de golpe: deja la camara en su destino y resuelve la
  // promesa. Se llama cuando la pestana se oculta (sin requestAnimationFrame no
  // hay fotogramas, asi que el vuelo no avanzaria nunca) y al destruir la nube.
  // Sin esto, un await de irA() se quedaria colgado para siempre y el nucleo no
  // llegaria a entrar en la seccion.
  function terminarVuelo() {
    if (!vuelo) return;
    const fin = vuelo.fin;
    camara.yaw = vuelo.yaw1;
    camara.pitch = vuelo.pitch1;
    camara.acerca = 1;
    vuelo = null;
    if (fin) fin();
  }

  function avanzarVuelo(t) {
    const p = limitar((t - vuelo.t0) / vuelo.dur, 0, 1);
    const e = 1 - Math.pow(1 - p, 3);
    camara.yaw = vuelo.yaw0 + (vuelo.yaw1 - vuelo.yaw0) * e;
    camara.pitch = vuelo.pitch0 + (vuelo.pitch1 - vuelo.pitch0) * e;
    camara.acerca = 1 + Math.sin(e * Math.PI) * 0.06 + e * 0.14;
    if (p >= 1) {
      const fin = vuelo.fin;
      vuelo = null;
      camara.acerca = 1.14;
      if (fin) fin();
    }
  }

  // ------------------------------------------------------------------ API ---
  return {
    destruir() {
      if (destruido) return;
      destruido = true;
      if (marcoPendiente) cancelAnimationFrame(marcoPendiente);
      marcoPendiente = 0;
      terminarVuelo();
      for (const f of quitar) { try { f(); } catch (_) { /* nada */ } }
      quitar.length = 0;
      if (ro) ro.disconnect();
      if (io) io.disconnect();
      try {
        lienzo.width = 0;
        lienzo.height = 0;
      } catch (_) { /* nada */ }
      for (const nd of nodos) { nd.btn = null; nd.estadoEl = null; }
      el.classList.remove('nube', 'nube--compacta', 'nube--arrastrando');
      el.innerHTML = '';
    },

    /**
     * Vuela la camara hasta dejar el nodo de frente y centrado.
     * @param {string} id
     * @param {{instantaneo?:boolean}} [opc]
     * @returns {Promise<void>} se resuelve al terminar el vuelo
     */
    irA(id, opc = {}) {
      const nd = porId.get(id);
      if (!nd || destruido) return Promise.resolve();
      const destinoCam = anguloHacia(nd.p, camara);
      if (reducido || opc.instantaneo) {
        camara.yaw = destinoCam.yaw;
        camara.pitch = destinoCam.pitch;
        camara.acerca = 1;
        pedirMarco();
        return Promise.resolve();
      }
      camara.velYaw = 0;
      camara.velPitch = 0;
      return new Promise((resolver) => {
        vuelo = {
          t0: performance.now(),
          dur: duracionToken('--dur-lenta', 720),
          yaw0: camara.yaw, yaw1: destinoCam.yaw,
          pitch0: camara.pitch, pitch1: destinoCam.pitch,
          fin: resolver
        };
        if (document.hidden) { terminarVuelo(); return; }
        pedirMarco();
      });
    },

    /** Marca un nodo como visitado y enciende su anillo. */
    marcarVisitado(id) {
      const nd = porId.get(id);
      if (!nd) return;
      visitados.add(id);
      pintarEstadoAccesible(nd);
      if (textos.visitado) anunciar(`${nd.n}. ${nd.haw} — ${textos.visitado}`);
      pedirMarco();
    },

    /** Resalta un subconjunto y apaga el resto. null para quitar el resalte. */
    resaltar(ids) {
      if (!ids) resaltados = null;
      else {
        const lista = ids instanceof Set ? Array.from(ids) : [].concat(ids);
        resaltados = new Set(lista.filter(Boolean));
        if (!resaltados.size) resaltados = null;
      }
      pedirMarco();
    },

    /** Enfoca un racimo entero. null para volver a la nube completa. */
    enfocar(moku) {
      mokuEnfocado = moku && RACIMOS[moku] ? moku : null;
      el.dataset.moku = mokuEnfocado || '';
      pedirMarco();
    },

    /** Util para el nucleo: el estado actual, sin exponer el interno. */
    estado() {
      return {
        activo,
        visitados: new Set(visitados),
        moku: mokuEnfocado,
        compacto: vista.compacto
      };
    }
  };

  function duracionToken(nombre, porDefecto) {
    const v = tk(nombre);
    const m = /([\d.]+)\s*(ms|s)?/.exec(v || '');
    if (!m) return porDefecto;
    const n = parseFloat(m[1]);
    if (!isFinite(n)) return porDefecto;
    return m[2] === 's' ? n * 1000 : n;
  }

  function mezclaSegura(a, b) {
    if (typeof Color.mezclar === 'function') return Color.mezclar(a, b, 0.5);
    return a;
  }
}

// -----------------------------------------------------------------------------
// NORMALIZACION DE DATOS
// -----------------------------------------------------------------------------
/**
 * Acepta las variantes de nombre de campo que circulan en el dossier y en los
 * modulos de contenido, para que la nube no se caiga porque alguien escribio
 * `titulo_haw` donde otro escribio `haw`.
 */
function normalizarSeccion(s, i) {
  if (!s || !s.id) return null;
  const moku = normalizarMoku(s.moku || s.racimo || s.grupo);
  const isla = s.isla || s.isla_dominante || ISLA_DE_RESERVA[s.id] || null;
  return {
    id: String(s.id),
    n: Number(s.n ?? s.numero ?? i + 1),
    haw: String(s.titulo_haw ?? s.haw ?? s.nombre_haw ?? s.id),
    titulo: String(s.titulo_en ?? s.titulo ?? s.titulo_ingles ?? ''),
    moku,
    isla,
    // Para la ficha de vista previa: la imagen real de la seccion y su frase.
    foto: s.foto || null,
    entradilla: s.entradilla || '',
    rubrica: s.rubrica || '',
    puntos: s.puntos != null ? s.puntos : null,
    enlaces: normalizarEnlaces(s.enlaces || s.vinculos_nube || s.vinculos),
    fase: ((i + 1) * 0.6180339887) % 1,
    p: { x: 0, y: 0, z: 0 },
    ancla: { x: 0, y: 0, z: 0 },
    btn: null,
    estadoEl: null
  };
}

function normalizarMoku(v) {
  const s = String(v || '').toLowerCase().replace(/[^a-z]/g, '');
  if (s === 'origin' || s === 'origen') return 'origin';
  if (s.startsWith('dispos') || s === 'despojo') return 'dispossession';
  if (s === 'damage' || s === 'dano' || s === 'danos') return 'damage';
  if (s.startsWith('puuhonua') || s === 'refugios') return 'puuhonua';
  if (s === 'centro' || s === 'center' || s === 'kuleana') return 'centro';
  return 'origin';
}

/**
 * Un enlace puede venir como cadena ('haena') o como objeto. Se considera
 * FECHADO (arista solida) si lleva fecha o si viene marcado como verificado;
 * en cualquier otro caso es ANALOGICO (arista punteada). Esa distincion es del
 * contrato: una arista solida afirma un vinculo documentado, y no se afirma un
 * vinculo que el dossier no fecha.
 */
function normalizarEnlaces(v) {
  if (!v) return [];
  const lista = Array.isArray(v) ? v : [v];
  const out = [];
  for (const e of lista) {
    if (typeof e === 'string') {
      out.push({ a: e, fechado: false });
      continue;
    }
    if (!e || typeof e !== 'object') continue;
    const destino = e.a || e.hacia || e.id || e.destino || e.con;
    if (!destino) continue;
    const tipo = String(e.tipo || '').toLowerCase();
    const fechado = tipo === 'fechado' || tipo === 'verificado'
      ? true
      : tipo === 'analogico' || tipo === 'analogo'
        ? false
        : !!(e.fecha || e.verificado === true);
    out.push({ a: String(destino), fechado, nota: e.nota || '' });
  }
  return out;
}

function construirAristas(nodos, porId) {
  const vistas = new Set();
  const out = [];
  for (const nd of nodos) {
    for (const e of nd.enlaces) {
      const otro = porId.get(e.a);
      if (!otro || otro === nd) continue;
      const clave = [nd.id, otro.id].sort().join('|');
      if (vistas.has(clave)) {
        // si el mismo par aparece dos veces y una lo fecha, gana la fechada
        const ya = out.find((x) => [x.a.id, x.b.id].sort().join('|') === clave);
        if (ya && e.fechado) ya.fechado = true;
        continue;
      }
      vistas.add(clave);
      out.push({ a: nd, b: otro, fechado: e.fechado });
    }
  }
  return out;
}

function idDelCentro(nodos) {
  const c = nodos.find((nd) => nd.moku === 'centro');
  return c ? c.id : (nodos.length ? nodos[nodos.length - 1].id : '');
}

// -----------------------------------------------------------------------------
// COLOCACION
// -----------------------------------------------------------------------------
/**
 * Las posiciones NO estan escritas a mano una a una: se calculan a partir del
 * racimo. Cada racimo se reparte sobre un anillo en el plano perpendicular a su
 * propia direccion, con un desplazamiento radial derivado del indice (sin azar,
 * para que la nube sea identica en todas las cargas) y despues se relaja.
 */
function colocar(nodos) {
  const porMoku = new Map();
  for (const nd of nodos) {
    if (!porMoku.has(nd.moku)) porMoku.set(nd.moku, []);
    porMoku.get(nd.moku).push(nd);
  }
  for (const [moku, lista] of porMoku) {
    const cfg = RACIMOS[moku] || RACIMOS.origin;
    const [u, v] = baseOrtogonal(cfg.dir);
    const centro = {
      x: cfg.dir[0] * cfg.lejania,
      y: cfg.dir[1] * cfg.lejania,
      z: cfg.dir[2] * cfg.lejania
    };
    lista.forEach((nd, i) => {
      if (moku === 'centro') {
        nd.p = { x: 0, y: 0, z: 0 };
        nd.ancla = { x: 0, y: 0, z: 0 };
        return;
      }
      const a = cfg.giro + (i / lista.length) * Math.PI * 2;
      // el radio alterna un poco por indice: sin esto los tres quedan en un
      // triangulo perfecto y, visto de canto, se tapan
      const rad = cfg.apertura * (0.78 + ((i * 0.37) % 1) * 0.44);
      // y un empujon a lo largo de la direccion del racimo, para darle grosor
      const prof = (((i + 1) * 0.618) % 1 - 0.5) * cfg.apertura * 0.85;
      const p = {
        x: centro.x + (u[0] * Math.cos(a) + v[0] * Math.sin(a)) * rad + cfg.dir[0] * prof,
        y: centro.y + (u[1] * Math.cos(a) + v[1] * Math.sin(a)) * rad + cfg.dir[1] * prof,
        z: centro.z + (u[2] * Math.cos(a) + v[2] * Math.sin(a)) * rad + cfg.dir[2] * prof
      };
      nd.p = p;
      nd.ancla = { x: p.x, y: p.y, z: p.z };
    });
  }
}

function puntoEnAnillo(cfg, a) {
  const [u, v] = baseOrtogonal(cfg.dir);
  const rad = cfg.apertura;
  return {
    x: cfg.dir[0] * cfg.lejania + (u[0] * Math.cos(a) + v[0] * Math.sin(a)) * rad,
    y: cfg.dir[1] * cfg.lejania + (u[1] * Math.cos(a) + v[1] * Math.sin(a)) * rad,
    z: cfg.dir[2] * cfg.lejania + (u[2] * Math.cos(a) + v[2] * Math.sin(a)) * rad
  };
}

function baseOrtogonal(d) {
  const ref = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const u = normal(cruz(d, ref));
  const v = normal(cruz(d, u));
  return [u, v];
}
function cruz(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function normal(a) {
  const n = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
}

/** Separacion minima en 3D, con resorte al ancla para que nada se desmadre. */
function relajar(nodos) {
  const MIN = 0.235;
  for (let it = 0; it < 180; it++) {
    for (let i = 0; i < nodos.length; i++) {
      for (let j = i + 1; j < nodos.length; j++) {
        const A = nodos[i], B = nodos[j];
        let dx = B.p.x - A.p.x, dy = B.p.y - A.p.y, dz = B.p.z - A.p.z;
        let d = Math.hypot(dx, dy, dz);
        if (d > MIN) continue;
        if (d < 1e-6) { dx = 1e-3; dy = 1e-3; dz = 0; d = 1e-3; }
        const f = ((MIN - d) / d) * 0.28;
        const fijoA = A.moku === 'centro', fijoB = B.moku === 'centro';
        if (!fijoA) { A.p.x -= dx * f; A.p.y -= dy * f; A.p.z -= dz * f; }
        if (!fijoB) { B.p.x += dx * f; B.p.y += dy * f; B.p.z += dz * f; }
      }
    }
    for (const nd of nodos) {
      if (nd.moku === 'centro') continue;
      nd.p.x += (nd.ancla.x - nd.p.x) * 0.055;
      nd.p.y += (nd.ancla.y - nd.p.y) * 0.055;
      nd.p.z += (nd.ancla.z - nd.p.z) * 0.055;
    }
  }
  // Normalizar para que el radio maximo no pase de RADIO_MAX_ESCENA: la escala
  // de ajuste del lienzo se calcula con esa constante.
  let max = 0;
  for (const nd of nodos) max = Math.max(max, Math.hypot(nd.p.x, nd.p.y, nd.p.z));
  if (max > RADIO_MAX_ESCENA) {
    const k = RADIO_MAX_ESCENA / max;
    for (const nd of nodos) { nd.p.x *= k; nd.p.y *= k; nd.p.z *= k; }
  }
}

/**
 * Busca el yaw inicial que MAXIMIZA la menor distancia en pantalla entre dos
 * nodos cualesquiera. Es la garantia de que desde el angulo de entrada no hay
 * dos nodos tapandose: no se confia en que la colocacion salga bien, se mide.
 */
function mejorAnguloInicial(nodos) {
  const vistaFalsa = { cx: 0, cy: 0, fov: VISTA_BASE.fov };
  let mejor = 0, mejorD = -1;
  for (let y = 0; y < Math.PI * 2; y += 0.035) {
    const cam = { yaw: y, pitch: -0.18 };
    let minD = Infinity;
    const qs = nodos.map((nd) => proyectar(nd.p, cam, vistaFalsa, 1));
    for (let i = 0; i < qs.length; i++) {
      for (let j = i + 1; j < qs.length; j++) {
        const d = Math.hypot(qs[i].x - qs[j].x, qs[i].y - qs[j].y);
        if (d < minD) minD = d;
      }
    }
    if (minD > mejorD) { mejorD = minD; mejor = y; }
  }
  return mejor;
}

// -----------------------------------------------------------------------------
// CAMARA
// -----------------------------------------------------------------------------
function proyectar(p, cam, vista, escala) {
  const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
  const x1 = p.x * cy - p.z * sy;
  const z1 = p.x * sy + p.z * cy;
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const y2 = p.y * cp - z1 * sp;
  const z2 = p.y * sp + z1 * cp;
  const k = vista.fov / Math.max(0.25, vista.fov + z2);
  return {
    x: vista.cx + x1 * k * escala,
    y: vista.cy + y2 * k * escala,
    z: z2,
    k
  };
}

/**
 * Angulos que dejan el punto centrado y de cara a la camara, por el camino
 * corto desde el angulo actual.
 */
function anguloHacia(p, cam) {
  const h = Math.hypot(p.x, p.z);
  if (h < 1e-4 && Math.abs(p.y) < 1e-4) {
    // el nodo del centro: no hay direccion que mirar, se vuelve al reposo
    return { yaw: cam.yaw, pitch: -0.18 };
  }
  const yaw = Math.atan2(p.x, p.z) + Math.PI;
  const pitch = limitar(Math.atan2(p.y, -h) + Math.PI, -1.15, 1.15);
  return { yaw: cortoHasta(cam.yaw, yaw), pitch };
}

function cortoHasta(desde, hasta) {
  const dosPi = Math.PI * 2;
  let d = (hasta - desde) % dosPi;
  if (d > Math.PI) d -= dosPi;
  if (d < -Math.PI) d += dosPi;
  return desde + d;
}

// -----------------------------------------------------------------------------
// UTILIDADES
// -----------------------------------------------------------------------------
function limitar(v, a, b) { return v < a ? a : v > b ? b : v; }

function prng(semilla) {
  let a = semilla >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Respaldos locales, por si lib/color.js no estuviera o cambiara de firma.
function claveIslaLocal(valor) {
  if (!valor) return null;
  let s = String(valor).toLowerCase().replace(/\([^)]*\)/g, ' ');
  s = s.normalize('NFD').replace(/[̀-ͯ]/g, '');
  s = s.replace(/[ʻʼ‘’'`]/g, '').replace(/[^a-z]/g, '');
  const islas = ['hawaii', 'maui', 'oahu', 'kauai', 'molokai', 'lanai', 'niihau', 'kahoolawe'];
  for (const i of islas) if (s.includes(i)) return i;
  return null;
}

function conAlfaLocal(color, alfa) {
  const a = limitar(alfa, 0, 1);
  const c = String(color || '').trim();
  if (!c) return 'rgba(0,0,0,0)';
  if (c.charAt(0) === '#') {
    const h = c.slice(1);
    const corto = h.length < 6;
    const r = parseInt(corto ? h[0] + h[0] : h.slice(0, 2), 16);
    const gg = parseInt(corto ? h[1] + h[1] : h.slice(2, 4), 16);
    const b = parseInt(corto ? h[2] + h[2] : h.slice(4, 6), 16);
    if ([r, gg, b].some(isNaN)) return c;
    return `rgba(${r},${gg},${b},${a})`;
  }
  const m = c.match(/^rgba?\(([^)]+)\)$/i);
  if (m) {
    const p = m[1].split(/[\s,/]+/).filter(Boolean);
    if (p.length >= 3) return `rgba(${p[0]},${p[1]},${p[2]},${a})`;
  }
  return c;
}

// -----------------------------------------------------------------------------
// ESTILOS DE LA NUBE
// -----------------------------------------------------------------------------
// Van inyectados y no en un .css del equipo a proposito: la nube es la portada
// y tiene que funcionar aunque el dia 24 falte una hoja de estilo. Ni un hex:
// todo es var(--x) de 00-tokens.css. Si se prefiere moverlo a css/03 o css/04,
// basta copiar esta cadena y borrar inyectarEstilos().
let estilosPuestos = false;
function inyectarEstilos() {
  if (estilosPuestos) return;
  estilosPuestos = true;
  const s = document.createElement('style');
  s.id = 'estilos-nube';
  s.textContent = `
.nube {
  position: relative;
  width: 100%;
  min-height: 60vh;
  overflow: hidden;
  border-radius: var(--r-l);
  background:
    radial-gradient(130% 95% at 50% 42%, var(--lava-1) 0%, var(--lava-0) 62%),
    var(--lava-0);
  touch-action: none;
  cursor: grab;
  -webkit-user-select: none;
  user-select: none;
}
.nube.nube--arrastrando { cursor: grabbing; }
.nube-lienzo { display: block; width: 100%; height: 100%; }
.nube-capa {
  position: absolute;
  inset: 0;
  margin: 0;
  padding: 0;
  list-style: none;
}
.nube--arrastrando .nube-capa { pointer-events: none; }
.nube-item { position: absolute; top: 0; left: 0; }
.nube-nodo {
  position: absolute;
  top: 0;
  left: 0;
  width: var(--nube-hit, 36px);
  height: var(--nube-hit, 36px);
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--tinta);
  cursor: pointer;
  transition: opacity var(--dur-rapida) var(--curva);
}
.nube-nodo:focus-visible {
  outline: 2px solid var(--acento);
  outline-offset: 3px;
}
.nube-etiqueta {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translateY(-50%);
  margin-left: calc(var(--nube-sep, 18px) + var(--e-2));
  display: grid;
  gap: 2px;
  width: max-content;
  max-width: 16rem;
  text-align: left;
  pointer-events: none;
  opacity: 0;
  /* el rotulo cae sobre el resto de la constelacion: el halo oscuro lo
     despega de los nodos de detras sin ponerle una caja encima */
  text-shadow: 0 1px 2px var(--lava-0), 0 0 12px var(--lava-0), 0 0 24px var(--lava-0);
  transition: opacity var(--dur-rapida) var(--curva);
}
.nube-nodo--izq .nube-etiqueta {
  left: auto;
  right: 50%;
  margin-left: 0;
  margin-right: calc(var(--nube-sep, 18px) + var(--e-2));
  text-align: right;
}
.nube-nodo:hover .nube-etiqueta,
.nube-nodo:focus-visible .nube-etiqueta { opacity: 1; }
.nube-n {
  font-family: var(--fuente-dato);
  font-size: var(--t-xs);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.06em;
  color: var(--nube-color, var(--tinta-tenue));
}
.nube-haw {
  font-family: var(--fuente-titulo);
  font-size: var(--t-l);
  line-height: 1.1;
  color: var(--tinta);
}
.nube-tit {
  font-family: var(--fuente-texto);
  font-size: var(--t-xs);
  line-height: 1.3;
  color: var(--tinta-suave);
}
.nube-moku {
  font-family: var(--fuente-texto);
  font-size: var(--t-xs);
  color: var(--tinta-tenue);
}
.nube-nodo--lejos .nube-etiqueta { display: none; }
.nube-detalle {
  position: absolute;
  left: var(--e-4);
  right: var(--e-4);
  bottom: var(--e-4);
  display: none;
  gap: var(--e-3);
  align-items: baseline;
  padding: var(--e-3) var(--e-4);
  border: 1px solid var(--borde);
  border-left: 3px solid var(--nube-color, var(--acento));
  border-radius: var(--r-m);
  background: var(--vidrio);
  backdrop-filter: blur(6px);
  box-shadow: var(--sombra-m);
  pointer-events: none;
}
.nube--compacta .nube-detalle:not([hidden]) { display: flex; }
.nube-detalle-n {
  font-family: var(--fuente-dato);
  font-size: var(--t-s);
  font-variant-numeric: tabular-nums;
  color: var(--nube-color, var(--acento));
}
.nube-detalle-cuerpo { display: grid; gap: 2px; }
.nube-detalle-haw { font-family: var(--fuente-titulo); font-size: var(--t-l); color: var(--tinta); }
.nube-detalle-tit { font-family: var(--fuente-texto); font-size: var(--t-xs); color: var(--tinta-suave); }
.nube-detalle-moku { font-family: var(--fuente-texto); font-size: var(--t-xs); color: var(--tinta-tenue); }
.nube-ayuda {
  position: absolute;
  top: var(--e-4);
  left: var(--e-4);
  max-width: 22ch;
  margin: 0;
  font-family: var(--fuente-texto);
  font-size: var(--t-xs);
  line-height: 1.4;
  color: var(--tinta-tenue);
  pointer-events: none;
}
.nube--compacta .nube-etiqueta { display: none; }
.nube--compacta .nube-ayuda { max-width: 16ch; }
@media (max-width: 374px) {
  .nube-ayuda { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .nube { cursor: default; }
}
`;
  document.head.appendChild(s);
}
