// =============================================================================
// js/app.js
// -----------------------------------------------------------------------------
// EL NUCLEO. Arranque y nada mas: lee el manifiesto, monta el mapa, resuelve
// la ruta y enchufa la vista que toque.
//
// VERSION "ALTERNATIVAS" (dic-2026). Tres vistas, todas por el hash:
//   #/              portada: el archipielago 3D con los tres soles
//   #/<id>          un capitulo de CONTEXTO (01-09): dos diapositivas
//                   verticales, cubierta y "lo mas sorprendente"
//   #/alt/<id>      una de las tres ALTERNATIVAS, en su pagina propia
//                   (js/nucleo/alternativa.js)
//   #/bibliografia  abre el velo de bibliografia encima de lo que haya
//
// El relato es CONTINUO: bajar desde la ultima diapositiva de un capitulo
// lleva al siguiente, y desde el 09 a la Alternativa 01.
// =============================================================================

import { SECCIONES, POR_ID, SUBIDA, RAIL_PLENO, ACTOS, ACTO_POR_MOKU, ETIQUETAS_CORTAS } from '../contenido/manifiesto.js';
import { ALTERNATIVAS, ALT_POR_ID } from '../contenido/alternativas.js';
import { montarMapa } from './nucleo/mapa.js';
import { montarRail } from './nucleo/rail.js';
import { crearProgreso, gestorRaf } from './nucleo/progreso.js';
import { construirSeccion } from './nucleo/seccion.js';
import { construirAlternativa } from './nucleo/alternativa.js';
import { abrirBibliografiaOverlay, montarBotonBibliografia } from './nucleo/bibliografia-overlay.js';
import { cargar as cargarEscena } from './escenas/registro.js';
import { token } from './lib/color.js';
import { activar as activarDibujos } from './lib/dibujos.js';
import { montarAnillos } from './lib/anillo3d.js';
import { FOTOS } from '../contenido/fotos.js';

const REDUCIDO = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const CLAVE_VISITADOS = 'visor-hawaii:visitados';

/* --- Estado --------------------------------------------------------------- */

const dom = {
  nube: document.getElementById('nube'),
  lector: document.getElementById('lector'),
  recorrido: document.getElementById('recorrido'),
  rail: document.getElementById('rail'),
  volver: document.getElementById('volver'),
  antes: document.getElementById('antes'),
  despues: document.getElementById('despues'),
  aviso: document.getElementById('aviso'),
  vivo: document.getElementById('vivo'),
  historia: null
};

let nube = null;
let rail = null;
let progreso = null;
let abierta = null;       // { id, quitarRaf:[], destruirEscena, destruirAnillos, progresoFns }
let altAbierta = null;    // { id, destruir }
let deck = null;          // { pista, diapos, puntos, i, destruir }
let rutaPrevia = '#/';    // a donde devolver el hash tras abrir la bibliografia
const visitados = leerVisitados();

/* --- Las diapositivas (verticales) ----------------------------------------
   El desplazamiento lo hace scroll-snap vertical; aqui van los mandos:
   rueda, flechas, teclado, puntos, y avisar a la escena cuando le toca.
   ------------------------------------------------------------------------- */

/* La etiqueta corta junto a la flecha de bajar: en la ultima diapositiva de un
   capitulo dice adonde lleva (el siguiente capitulo, o la Alternativa 01 tras
   el 09). En las demas no se ve. Pulsarla es lo mismo que la flecha. */
let flechaSig = null;
function marcaSiguiente(idx) {
  if (!flechaSig) {
    flechaSig = document.createElement('button');
    flechaSig.type = 'button';
    flechaSig.className = 'flecha-sig';
    flechaSig.hidden = true;
    flechaSig.addEventListener('click', () => moverDiapo(1));
    document.body.appendChild(flechaSig);
  }
  if (idx < 0) { flechaSig.hidden = true; return; }
  const sig = SECCIONES[idx + 1];
  let txt;
  if (sig) {
    txt = `<small>Next chapter</small> ${String(sig.n).padStart(2, '0')} · ${ETIQUETAS_CORTAS[sig.id] || sig.tituloEn || sig.titulo}`;
  } else if (ALTERNATIVAS[0]) {
    txt = `<small>Next</small> Alternative ${ALTERNATIVAS[0].n} · ${ALTERNATIVAS[0].nombre}`;
  }
  if (!txt) { flechaSig.hidden = true; return; }
  flechaSig.innerHTML = txt;
  flechaSig.hidden = false;
}

function montarDeck(seccionEl) {
  const pista = seccionEl.querySelector('.pista');
  if (!pista) return null;
  const diapos = [...pista.querySelectorAll('.diapo')];
  if (!diapos.length) return null;

  const pasos = document.createElement('nav');
  pasos.className = 'pasos pasos--vertical';
  pasos.setAttribute('aria-label', 'Slides in this chapter');
  const puntos = diapos.map((d, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pasos__punto';
    b.setAttribute('aria-label', `Slide ${k + 1} of ${diapos.length}`);
    b.addEventListener('click', () => irADiapo(k));
    pasos.appendChild(b);
    return b;
  });
  seccionEl.appendChild(pasos);

  const estado = { pista, diapos, puntos, i: -1 };

  // Quien manda es el scroll: el dedo y los botones dicen siempre lo mismo.
  let pendiente = 0;
  const alDesplazar = () => {
    if (pendiente) return;
    pendiente = requestAnimationFrame(() => {
      pendiente = 0;
      const k = Math.round(pista.scrollTop / Math.max(1, pista.clientHeight));
      if (k !== estado.i) fijarActiva(k);
    });
  };
  pista.addEventListener('scroll', alDesplazar, { passive: true });

  /* LA RUEDA. Un gesto = una diapositiva. Si el centro de la diapositiva
     tiene scroll propio y aun le queda recorrido, la rueda es suya; si no, la
     toma el pase. El cerrojo se suelta cuando el gesto se calma, para que la
     inercia del trackpad no se salte dos capitulos de golpe. */
  let acumulado = 0;
  let bloqueoHasta = 0;
  let ultimaRueda = 0;
  const alRodar = (e) => {
    if (e.ctrlKey) return;                      // zoom del navegador
    const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    if (Math.abs(dy) < Math.abs(e.deltaX)) return;
    // Cualquier caja con scroll propio entre el puntero y la pista (el centro,
    // la columna de la escena) se queda la rueda mientras le quede recorrido.
    for (let n = e.target; n && n !== pista && n.nodeType === 1; n = n.parentElement) {
      if (n.scrollHeight <= n.clientHeight + 2) continue;
      const oy = getComputedStyle(n).overflowY;
      if (oy !== 'auto' && oy !== 'scroll') continue;
      const arriba = n.scrollTop <= 0;
      const abajo = n.scrollTop + n.clientHeight >= n.scrollHeight - 2;
      if ((dy < 0 && !arriba) || (dy > 0 && !abajo)) return;
    }
    e.preventDefault();
    const ahora = performance.now();
    const calmado = ahora - ultimaRueda > 220;
    ultimaRueda = ahora;
    if (ahora < bloqueoHasta && !calmado) { bloqueoHasta = ahora + 220; return; }
    if (calmado) acumulado = 0;
    acumulado += dy;
    if (Math.abs(acumulado) >= 40) {
      const paso = acumulado > 0 ? 1 : -1;
      acumulado = 0;
      bloqueoHasta = ahora + 650;
      moverDiapo(paso);
    }
  };
  pista.addEventListener('wheel', alRodar, { passive: false });

  const idxHistoria = SECCIONES.findIndex((s) => s.id === seccionEl.dataset.seccion);
  const esPrimera = idxHistoria <= 0;

  function fijarActiva(k) {
    estado.i = k;
    puntos.forEach((p, j) => p.setAttribute('aria-current', j === k ? 'true' : 'false'));
    diapos.forEach((d, j) => d.classList.toggle('diapo--activa', j === k));
    dom.antes.disabled = esPrimera && k <= 0;
    // Abajo nunca se apaga: tras el 09 vienen las alternativas.
    dom.despues.disabled = false;
    marcaSiguiente(k === diapos.length - 1 ? idxHistoria : -1);
    const d = diapos[k];
    if (d) {
      activarDibujos(d);
      if (d.dataset.diapo === 'escena') barrerProgreso();
      anuncia(`Slide ${k + 1} of ${diapos.length}`);
    }
  }

  estado.fijarActiva = fijarActiva;
  estado.destruir = () => {
    pista.removeEventListener('scroll', alDesplazar);
    pista.removeEventListener('wheel', alRodar);
    if (pendiente) cancelAnimationFrame(pendiente);
  };
  fijarActiva(0);
  return estado;
}

/** Retira las diapositivas que se han quedado sin contenido y rehace el deck. */
function limpiarDiapositivasVacias(seccionEl) {
  const vacias = [...seccionEl.querySelectorAll('.diapo')]
    .filter((d) => !d.querySelector('.diapo__centro').children.length);
  if (!vacias.length) return;
  for (const d of vacias) d.remove();
  const pasos = seccionEl.querySelector('.pasos');
  if (pasos) pasos.remove();
  if (deck) deck.destruir();
  deck = montarDeck(seccionEl);
}

function irADiapo(k) {
  if (!deck) return;
  const n = Math.max(0, Math.min(deck.diapos.length - 1, k));
  deck.pista.scrollTo({ top: n * deck.pista.clientHeight, behavior: REDUCIDO ? 'auto' : 'smooth' });
  deck.diapos[n].focus({ preventScroll: true });
}

function moverDiapo(paso) {
  if (!deck) return;
  const destino = deck.i + paso;
  // El relato es CONTINUO: pasar del borde de un capitulo lleva al vecino, y
  // del ultimo capitulo de contexto a la Alternativa 01.
  if (destino < 0 || destino > deck.diapos.length - 1) {
    const idx = abierta ? SECCIONES.findIndex((s) => s.id === abierta.id) : -1;
    if (idx === -1) return;
    const vecina = SECCIONES[idx + (paso > 0 ? 1 : -1)];
    if (vecina) {
      // Al subir se entra por la ULTIMA diapositiva del capitulo anterior.
      entrarPorAbajo = paso < 0;
      irA(vecina.id);
    } else if (paso > 0 && ALTERNATIVAS[0]) {
      location.hash = `#/alt/${ALTERNATIVAS[0].id}`;
    }
    return;
  }
  irADiapo(destino);
}
let entrarPorAbajo = false;

/* Cuando la diapositiva de la escena sale a escena se le barre el progreso de
   0 a 1: la animacion se reproduce al entrar. */
function barrerProgreso() {
  if (!abierta || !abierta.progresoFns.length) return;
  if (REDUCIDO) {
    for (const fn of abierta.progresoFns) { try { fn(1); } catch (e) { console.warn(e); } }
    return;
  }
  const t0 = performance.now();
  const DUR = 2200;
  const mio = abierta.id;
  const paso = (t) => {
    if (!abierta || abierta.id !== mio) return;
    const p = Math.min(1, (t - t0) / DUR);
    for (const fn of abierta.progresoFns) { try { fn(p); } catch (e) { console.warn(e); } }
    if (rail) rail.fijarProgreso(p);
    if (p < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

/* --- Memoria del lector (envuelta: puede fallar o venir vacia) ------------- */

function leerVisitados() {
  try {
    const crudo = localStorage.getItem(CLAVE_VISITADOS);
    return new Set(crudo ? JSON.parse(crudo) : []);
  } catch { return new Set(); }
}

function guardarVisitados() {
  try { localStorage.setItem(CLAVE_VISITADOS, JSON.stringify([...visitados])); }
  catch { /* sin memoria; el visor sigue */ }
}

function marcarVisto(clave) {
  if (visitados.has(clave)) return;
  visitados.add(clave);
  guardarVisitados();
}

/* --- Accesibilidad -------------------------------------------------------- */

function anuncia(texto) {
  if (!dom.vivo || !texto) return;
  dom.vivo.textContent = '';
  requestAnimationFrame(() => { dom.vivo.textContent = texto; });
}

/* --- Rutas ----------------------------------------------------------------- */

function rutaActual() {
  const h = (location.hash || '').replace(/^#\/?/, '').trim();
  if (h === 'bibliografia' || h.indexOf('bibliografia/') === 0) {
    return { tipo: 'biblio', ancla: h.split('/')[1] || null };
  }
  if (h.indexOf('alt/') === 0) {
    const id = h.slice(4);
    return ALT_POR_ID.has(id) ? { tipo: 'alt', id } : null;
  }
  // #/<id>/2 abre el capitulo directamente en su segunda diapositiva
  const [base, diapo] = h.split('/');
  if (diapo === '2' && POR_ID.has(base)) return { tipo: 'seccion', id: base, abajo: true };
  return h && POR_ID.has(h) ? { tipo: 'seccion', id: h } : null;
}

function irA(id) {
  const destino = id ? `#/${id}` : '#/';
  if (location.hash === destino) aplicarRuta();
  else location.hash = destino;
}

async function aplicarRuta() {
  const r = rutaActual();
  if (!r) { cerrarTodo(); rutaPrevia = '#/'; return; }
  if (r.tipo === 'biblio') { abrirBibliografia(r.ancla); return; }
  rutaPrevia = location.hash || '#/';
  if (r.tipo === 'alt') { abrirAlternativa(r.id); return; }
  if (r.abajo) entrarPorAbajo = true;
  await abrirSeccion(r.id);
}

/* --- La bibliografia: un velo encima de lo que haya ------------------------
   No es una vista: se abre sobre el capitulo, la alternativa o el mapa, y el
   hash vuelve en silencio a la ruta de debajo para que cerrar el velo no deje
   una ruta colgando. ------------------------------------------------------- */

function abrirBibliografia(ancla) {
  try { abrirBibliografiaOverlay(ancla || undefined); }
  catch (e) { console.warn('[app] la bibliografia no se pudo abrir', e); }
  try { history.replaceState(null, '', rutaPrevia || '#/'); } catch { /* sin history */ }
}

/* --- Una alternativa --------------------------------------------------------- */

function abrirAlternativa(id) {
  if (altAbierta && altAbierta.id === id) return;
  cerrarEscena();
  cerrarAlternativa();
  if (deck) { deck.destruir(); deck = null; }

  const alt = ALT_POR_ID.get(id);
  document.body.dataset.estado = 'lectura';
  document.body.dataset.vista = 'alt';
  marcaSiguiente(-1);
  document.body.dataset.isla = alt.isla || '';
  document.body.dataset.moku = 'puuhonua';
  document.body.dataset.alt = id;

  let inst = null;
  try {
    inst = construirAlternativa(id, {
      alVolver() { irA(null); },
      alIr(otra) { location.hash = '#/alt/' + otra; }
    });
  } catch (e) {
    console.error('[app] la alternativa no se pudo construir', e);
  }
  dom.recorrido.innerHTML = '';
  if (inst && inst.elemento) dom.recorrido.appendChild(inst.elemento);
  dom.lector.scrollTop = 0;
  altAbierta = { id, destruir: inst && typeof inst.destruir === 'function' ? inst.destruir : null };

  if (rail) rail.fijarEstrato('kai', { pleno: true });
  if (nube) nube.resaltar(null);
  marcarVisto(`alt:${id}`);
  marcarBarra(`alt:${id}`);

  document.title = `${alt.nombre} · Alternative ${alt.n} · Hawaiʻi`;
  anuncia(`Alternative ${alt.n}: ${alt.nombre}.`);
  dom.volver.hidden = false;
}

function cerrarAlternativa() {
  if (!altAbierta) return;
  if (altAbierta.destruir) { try { altAbierta.destruir(); } catch (e) { console.warn(e); } }
  altAbierta = null;
  delete document.body.dataset.alt;
}

/* --- Un capitulo de contexto -------------------------------------------------- */

async function abrirSeccion(id) {
  if (abierta && abierta.id === id) return;
  cerrarEscena();
  cerrarAlternativa();

  const datos = POR_ID.get(id);
  if (!datos) { irA(null); return; }

  document.body.dataset.estado = 'lectura';
  document.body.dataset.vista = '';
  document.body.dataset.isla = datos.isla || '';
  document.body.dataset.moku = datos.moku || '';   // la luz del acto (07-aina)

  const { elemento, hueco } = construirSeccion(datos, { porId: POR_ID, secciones: SECCIONES });
  dom.recorrido.innerHTML = '';
  dom.recorrido.appendChild(elemento);
  dom.lector.scrollTop = 0;
  activarDibujos(elemento);

  if (rail) {
    rail.fijarEstrato(datos.estrato, {
      invertido: datos.id === SUBIDA,
      pleno: RAIL_PLENO.has(datos.id)
    });
  }

  marcarVisto(id);
  if (nube) {
    nube.marcarVisitado(id);
    nube.resaltar([id]);
  }
  marcarBarra(id);

  document.title = `${datos.tituloEn} · ${datos.titulo} · Hawaiʻi`;
  anuncia(`Chapter ${datos.n}. ${datos.tituloEn}. ${datos.titulo}.`);
  dom.volver.hidden = false;
  dom.volver.focus({ preventScroll: true });

  abierta = { id, quitarRaf: [], destruirEscena: null, destruirAnillos: null, progresoFns: [] };
  if (deck) deck.destruir();
  deck = montarDeck(elemento);
  if (entrarPorAbajo && deck) {
    // Se llego subiendo desde el capitulo siguiente: se aterriza en su final.
    const ultimo = deck.diapos.length - 1;
    // 'instant': el scroll-behavior smooth de la hoja tambien afectaria a una
    // asignacion directa, y se veria la cubierta pasar de largo.
    deck.pista.scrollTo({ top: ultimo * deck.pista.clientHeight, behavior: 'instant' });
    deck.fijarActiva(ultimo);
  }
  entrarPorAbajo = false;
  abierta.destruirAnillos = montarAnillos(elemento);
  if (hueco) await montarEscena(datos, hueco, elemento);
}

async function montarEscena(datos, hueco, seccionEl) {
  const mod = await cargarEscena(datos.escena);
  if (!mod || !abierta || abierta.id !== datos.id) {
    if (!mod) hueco.remove();
    return;
  }

  const raf = gestorRaf();
  const ctx = {
    reducido: REDUCIDO,
    isla: datos.isla,
    token,
    anuncia,
    raf(fn) {
      const quitar = raf.anadir(fn);
      if (abierta) abierta.quitarRaf.push(quitar);
      return quitar;
    },
    alProgreso(fn) {
      if (typeof fn !== 'function') return;
      if (abierta) abierta.progresoFns.push(fn);
      try { fn(REDUCIDO ? 1 : 0); } catch (e) { console.warn(e); }
    }
  };

  try {
    const inst = mod.montar(hueco, datos, ctx);
    if (abierta && abierta.id === datos.id) {
      abierta.destruirEscena = inst && typeof inst.destruir === 'function' ? inst.destruir : null;
      limpiarDiapositivasVacias(seccionEl);
      // Si la diapositiva de la escena ya estaba en pantalla, que arranque.
      if (deck && deck.diapos[deck.i] && deck.diapos[deck.i].dataset.diapo === 'escena') barrerProgreso();
    } else if (inst && typeof inst.destruir === 'function') {
      inst.destruir();
    }
  } catch (err) {
    console.error(`[app] la escena "${datos.escena}" fallo al montar`, err);
    hueco.innerHTML = '';
    hueco.hidden = true;
  }
}

function cerrarEscena() {
  if (!abierta) return;
  for (const quitar of abierta.quitarRaf) { try { quitar(); } catch {} }
  if (abierta.destruirEscena) { try { abierta.destruirEscena(); } catch (e) { console.warn(e); } }
  if (abierta.destruirAnillos) { try { abierta.destruirAnillos(); } catch (e) { console.warn(e); } }
  abierta = null;
}

function cerrarTodo() {
  cerrarEscena();
  cerrarAlternativa();
  if (deck) { deck.destruir(); deck = null; }
  if (progreso) progreso.refrescar();
  dom.recorrido.innerHTML = '';
  document.body.dataset.estado = 'nube';
  document.body.dataset.vista = '';
  document.body.dataset.isla = '';
  document.body.dataset.moku = '';
  dom.volver.hidden = true;
  document.title = 'Hawaiʻi, one story in four acts';
  marcaSiguiente(-1);
  pintaCiclo();
  marcarBarra(null);
  anuncia('Back to the map.');
}

/* --- La barra de historia ---------------------------------------------------- */

function marcarBarra(clave) {
  if (!dom.historia) return;
  for (const b of dom.historia.querySelectorAll('[data-id]')) {
    b.classList.toggle('historia__paso--actual', b.dataset.id === clave);
    b.classList.toggle('historia__paso--visto', visitados.has(b.dataset.id));
  }
  // en telefono la barra se desplaza de lado: que la ficha actual quede a la vista
  if (clave && window.matchMedia('(max-width: 760px)').matches) {
    const act = dom.historia.querySelector(`[data-id="${clave}"]`);
    if (act) act.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }
}

function montarBarra() {
  // Nueve muescas numeradas (01-09, color por acto) y, tras un hueco, tres
  // puntos solares para las alternativas: donde estas, que llevas leido, y
  // salto EN ORDEN a cualquier punto del relato.
  const barra = document.createElement('nav');
  barra.id = 'historia';
  barra.setAttribute('aria-label', 'Story progress: nine context chapters and three alternatives');
  for (const s of SECCIONES) {
    const acto = ACTO_POR_MOKU.get(s.moku);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'historia__paso';
    b.dataset.id = s.id;
    b.textContent = String(s.n).padStart(2, '0');
    b.title = `${String(s.n).padStart(2, '0')} · ${s.tituloEn || s.titulo}`;
    b.setAttribute('aria-label', b.title);
    b.style.setProperty('--acto-color', `var(${acto ? acto.color : '--acento'})`);
    b.addEventListener('click', () => irA(s.id));
    barra.appendChild(b);
  }
  const sep = document.createElement('span');
  sep.className = 'historia__sep';
  sep.setAttribute('aria-hidden', 'true');
  barra.appendChild(sep);
  for (const a of ALTERNATIVAS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'historia__paso historia__paso--sol';
    b.dataset.id = `alt:${a.id}`;
    b.innerHTML = `<i aria-hidden="true"></i><span>A${Number(a.n)}</span>`;
    b.title = `Alternative ${a.n} · ${a.nombre}`;
    b.setAttribute('aria-label', b.title);
    b.style.setProperty('--sol', `var(${a.tono})`);
    b.addEventListener('click', () => { location.hash = `#/alt/${a.id}`; });
    barra.appendChild(b);
  }
  document.body.appendChild(barra);
  dom.historia = barra;
  marcarBarra(null);
}

/* --- El panel de la portada, plegable (telefono) ---------------------------
   En telefono el panel de actos tapa casi todo el mapa: un boton dentro del
   panel lo repliega y un boton tenue «Open panel» lo vuelve a abrir. El
   estado vive en body[data-panel]; en escritorio el CSS no pinta los botones. */
function montarPanelMovil() {
  const panel = document.querySelector('.portada__cabeza');
  if (!panel) return;
  const cerrar = document.createElement('button');
  cerrar.type = 'button';
  cerrar.className = 'panel-min';
  cerrar.setAttribute('aria-label', 'Hide the panel and show the whole map');
  cerrar.innerHTML = '<span>Hide</span><i aria-hidden="true"></i>';
  panel.insertBefore(cerrar, panel.firstChild);

  // La frase de presentacion: en telefono el CSS la corta a dos lineas; un
  // toque (o Enter) la abre entera y otro la vuelve a cortar.
  const que = panel.querySelector('.portada__que');
  // telefono: en vertical (estrecho) o en horizontal (apaisado y bajo, tactil;
  // la misma consulta que css/23-movil.css y js/nucleo/mapa3d.js)
  const apaisado = window.matchMedia('(orientation: landscape) and (max-height: 520px) and (pointer: coarse)');
  const telefono = window.matchMedia('(max-width: 760px), (orientation: landscape) and (max-height: 520px) and (pointer: coarse)');
  if (que) {
    const ajustaQue = () => {
      if (telefono.matches) {
        que.setAttribute('role', 'button');
        que.tabIndex = 0;
        que.setAttribute('aria-expanded', String(que.classList.contains('portada__que--abierta')));
      } else {
        que.removeAttribute('role');
        que.removeAttribute('tabindex');
        que.removeAttribute('aria-expanded');
        que.classList.remove('portada__que--abierta');
      }
    };
    const alterna = () => {
      if (!telefono.matches) return;
      que.classList.toggle('portada__que--abierta');
      ajustaQue();
    };
    que.addEventListener('click', alterna);
    que.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { if (telefono.matches) { e.preventDefault(); alterna(); } }
    });
    if (telefono.addEventListener) telefono.addEventListener('change', ajustaQue);
    ajustaQue();
  }

  const abrir = document.createElement('button');
  abrir.type = 'button';
  abrir.className = 'panel-abrir';
  abrir.setAttribute('aria-label', 'Open the panel');
  abrir.setAttribute('aria-expanded', 'false');
  abrir.innerHTML = '<i aria-hidden="true"></i><span>Open panel</span>';
  document.body.appendChild(abrir);

  const poner = (cerrado) => {
    if (cerrado) document.body.dataset.panel = 'cerrado';
    else delete document.body.dataset.panel;
    abrir.setAttribute('aria-expanded', String(!cerrado));
    panel.toggleAttribute('inert', cerrado);
  };
  // Cada orientacion recuerda lo que el usuario eligio en ella; sin eleccion,
  // en vertical el panel entra abierto y en horizontal plegado (el mapa
  // apaisado es poco alto: primero se ve entero).
  const eleccion = { v: null, h: null };
  const lado = () => (apaisado.matches ? 'h' : 'v');
  const porDefecto = () => (apaisado.matches ? true : false);
  const aplica = () => { const e = eleccion[lado()]; poner(e === null ? porDefecto() : e); };
  cerrar.addEventListener('click', () => { eleccion[lado()] = true; poner(true); });
  abrir.addEventListener('click', () => { eleccion[lado()] = false; poner(false); });
  if (apaisado.addEventListener) apaisado.addEventListener('change', aplica);
  aplica();
}

/* --- El ciclo de actos ------------------------------------------------------
   En la portada, cada 5 s se enciende un acto (I, II, III) y los otros dos se
   apagan a transparencia; los soles no se tocan. La casita del mapa (⌂) lo
   para y deja todo a la vista (para capturas); otro clic lo reanuda. Pasar
   el raton por un acto del panel manda sobre el ciclo mientras dura. */

const CICLO_MS = 5000;
let cicloActivo = !REDUCIDO;
let cicloIdx = 0, cicloTimer = 0, actoBajoRaton = null;
let actosCiclo = [];

function marcaFilaCiclo(n) {
  for (const li of document.querySelectorAll('.portada__acto[data-acto]')) {
    li.classList.toggle('portada__acto--ciclo', li.dataset.acto === n);
  }
}

function pintaCiclo() {
  if (!nube || actoBajoRaton || document.body.dataset.estado !== 'nube') return;
  if (!cicloActivo || !actosCiclo.length) { nube.resaltar(null); marcaFilaCiclo(null); return; }
  const c = actosCiclo[cicloIdx % actosCiclo.length];
  nube.resaltar(c.ids);
  marcaFilaCiclo(c.n);
}

function programaCiclo() {
  clearTimeout(cicloTimer);
  if (!cicloActivo) return;
  cicloTimer = setTimeout(() => {
    if (!actoBajoRaton && document.body.dataset.estado === 'nube' && !document.hidden) cicloIdx++;
    pintaCiclo();
    programaCiclo();
  }, CICLO_MS);
}

function montarCiclo() {
  actosCiclo = ACTOS.filter((a) => !a.alternativas).map((a) => ({
    n: a.n, ids: SECCIONES.filter((s) => s.moku === a.moku).map((s) => s.id)
  })).filter((c) => c.ids.length);
  const casa = dom.nube.querySelector('.mapa-mandos [data-acc="reset"]');
  const rotula = () => {
    if (!casa) return;
    casa.setAttribute('aria-pressed', String(!cicloActivo));
    casa.title = cicloActivo
      ? 'Reset the view · and show every chapter at once'
      : 'Reset the view · and resume the act cycle';
    casa.classList.toggle('mapa-mandos__todo', !cicloActivo);
  };
  if (casa) {
    casa.addEventListener('click', () => {
      cicloActivo = !cicloActivo;
      rotula();
      pintaCiclo();
      programaCiclo();
    });
  }
  rotula();
  pintaCiclo();
  programaCiclo();
}

/* --- La portada: los actos ------------------------------------------------- */

function montarActos() {
  const actosEl = document.getElementById('actos');
  if (!actosEl) return;
  for (const acto of ACTOS) {
    if (acto.alternativas) { actosEl.appendChild(actoAlternativas(acto)); continue; }
    const propios = SECCIONES.filter((s) => s.moku === acto.moku);
    if (!propios.length) continue;
    const li = document.createElement('li');
    li.className = 'portada__acto';
    li.tabIndex = 0;
    li.style.setProperty('--acto-color', `var(${acto.color})`);
    li.innerHTML =
      `<span class="portada__acto-n">${acto.n}</span>` +
      `<span class="portada__acto-titulo">${acto.titulo}` +
      `<span class="portada__acto-sub">${acto.sub} · ${propios.map((s) => String(s.n).padStart(2, '0')).join(' ')}</span></span>` +
      `<span class="portada__acto-anios">${acto.anios}</span>`;
    const ids = propios.map((s) => s.id);
    li.dataset.acto = acto.n;
    // el raton manda sobre el ciclo; al salir, el ciclo sigue donde iba
    const entra = () => { actoBajoRaton = ids; if (nube) nube.resaltar(ids); marcaFilaCiclo(acto.n); };
    const sale = () => { actoBajoRaton = null; pintaCiclo(); };
    li.addEventListener('pointerenter', entra);
    li.addEventListener('pointerleave', sale);
    li.addEventListener('focus', entra);
    li.addEventListener('blur', sale);
    const abrir = () => {
      const destino = propios.find((s) => !visitados.has(s.id)) || propios[0];
      irA(destino.id);
    };
    li.addEventListener('click', abrir);
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(); }
    });
    actosEl.appendChild(li);
  }
}

/** El acto IV: no es una fila mas, es el bloque que manda. Un boton por
    alternativa, cada uno con su sol. */
function actoAlternativas(acto) {
  const li = document.createElement('li');
  li.className = 'portada__acto portada__acto--alt';
  li.style.setProperty('--acto-color', `var(${acto.color})`);
  const cab = document.createElement('div');
  cab.className = 'portada__alt-cab';
  cab.innerHTML =
    `<span class="portada__acto-n">${acto.n}</span>` +
    `<span class="portada__acto-titulo">${acto.titulo}` +
    `<span class="portada__acto-sub">${acto.sub}</span></span>` +
    `<span class="portada__acto-anios">${acto.anios}</span>`;
  li.appendChild(cab);
  const lista = document.createElement('div');
  lista.className = 'portada__alts';
  for (const a of ALTERNATIVAS) {
    const b = document.createElement('a');
    b.className = 'portada__alt';
    b.href = `#/alt/${a.id}`;
    b.style.setProperty('--sol', `var(${a.tono})`);
    b.innerHTML =
      `<span class="portada__alt-sol" aria-hidden="true"><i></i></span>` +
      `<span class="portada__alt-n">${a.n}</span>` +
      `<span class="portada__alt-txt"><b>${a.nombre}</b><small>${a.lema}</small></span>` +
      (a.logo && a.logo.src ? `<img class="portada__alt-logo${a.logo.foto ? ' portada__alt-logo--foto' : ''}" src="${a.logo.src}" alt="" decoding="async">` : '');
    if (a.logo && a.logo.src) b.classList.add('portada__alt--logo');
    lista.appendChild(b);
  }
  li.appendChild(lista);
  return li;
}

/* --- Arranque -------------------------------------------------------------- */

function arrancar() {
  if (dom.aviso) dom.aviso.hidden = true;

  rail = montarRail(dom.rail, { reducido: REDUCIDO, estrato: 'kai', anuncia });
  progreso = crearProgreso(dom.lector);

  // El mapa lee `titulo_haw`/`titulo_en`/`corto`; los modulos de contenido
  // escriben `titulo` y `tituloEn`. Se traduce aqui, en un sitio.
  const nodos = SECCIONES.map((s) => ({
    ...s,
    titulo_haw: s.titulo,
    titulo_en: s.tituloEn,
    corto: ETIQUETAS_CORTAS[s.id] || s.tituloEn || s.titulo,
    foto: FOTOS[s.id] ? FOTOS[s.id].src : null
  }));

  nube = montarMapa(dom.nube, nodos, {
    reducido: REDUCIDO,
    visitados,
    anuncia,
    alElegir(id) { irA(id); },
    textos: { visitado: 'read', noVisitado: 'not read yet' }
  });

  montarActos();
  montarBarra();
  try { montarCiclo(); } catch (e) { console.warn('[app] sin ciclo de actos', e); }

  try { montarPanelMovil(); } catch (e) { console.warn('[app] sin control del panel', e); }

  try { montarBotonBibliografia(document.body); }
  catch (e) { console.warn('[app] sin boton de bibliografia', e); }

  window.addEventListener('hashchange', aplicarRuta);

  dom.volver.addEventListener('click', (e) => { e.preventDefault(); irA(null); });
  dom.antes.addEventListener('click', () => moverDiapo(-1));
  dom.despues.addEventListener('click', () => moverDiapo(1));

  document.addEventListener('keydown', (e) => {
    if (document.body.dataset.estado !== 'lectura') return;
    if (e.defaultPrevented) return;
    if (e.key === 'Escape') {
      // Si hay un velo abierto (bibliografia), Escape es suyo.
      if (document.querySelector('[aria-modal="true"]:not([hidden])')) return;
      e.preventDefault(); irA(null); return;
    }
    if (!deck) return;   // la pagina de alternativa gestiona sus teclas
    const d = document.activeElement;
    if (d && (d.tagName === 'INPUT' || d.tagName === 'SELECT' || d.tagName === 'TEXTAREA' || d.isContentEditable)) return;
    if (d && d.closest && d.closest('.anillo__escena')) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') return;   // la rueda gira con ellas
    }
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) { e.preventDefault(); moverDiapo(1); }
    else if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) { e.preventDefault(); moverDiapo(-1); }
    else if (e.key === 'Home') { e.preventDefault(); irADiapo(0); }
    else if (e.key === 'End') { e.preventDefault(); irADiapo(deck.diapos.length - 1); }
  });

  dom.lector.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#/"]');
    if (a) dom.lector.scrollTop = 0;
  });

  aplicarRuta();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', arrancar, { once: true });
} else {
  arrancar();
}
