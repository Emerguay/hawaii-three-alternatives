// =============================================================================
// js/lib/anillo3d.js
// -----------------------------------------------------------------------------
// LA RUEDA DE CRONOLOGIA. Un carrusel 3D de verdad: las imagenes de epoca se
// cuelgan en un anillo que gira en perspectiva. Se arrastra con el puntero
// (con inercia y un iman que lo deja siempre con una carta de frente), se
// puede picar una carta para traerla, y si nadie lo toca deriva solo, despacio,
// en el sentido de la cronologia. La carta frontal recupera su color; las
// demas esperan en sepia, como en una caja de fotos.
//
// Convive con el pase de diapositivas sin pelearse con el:
//   - touch-action: pan-y  -> el gesto horizontal es nuestro, el vertical no.
//   - las flechas del teclado dentro del anillo NO llegan al documento, asi
//     que no cambian de diapositiva mientras se gira la rueda.
//
// No sabe nada de Hawaii: lee ANILLOS y pinta lo que haya.
// =============================================================================

import { ANILLOS } from '../../contenido/anillos.js';

const REDUCIDO = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const RAD = Math.PI / 180;

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Diferencia angular normalizada a [-180, 180): el camino corto. */
function giroCorto(d) {
  return ((d + 180) % 360 + 360) % 360 - 180;
}

/**
 * Monta todas las ruedas que haya dentro de `raiz` (huecos [data-anillo]).
 * @returns {Function|null} funcion que las destruye todas, o null si no habia.
 */
export function montarAnillos(raiz) {
  const vivos = [];
  for (const sitio of raiz.querySelectorAll('[data-anillo]')) {
    const datos = ANILLOS[sitio.dataset.anillo];
    const hueco = sitio.querySelector('.anillo');
    if (!datos || !hueco || !Array.isArray(datos.items) || !datos.items.length) continue;
    try { vivos.push(montarAnillo(hueco, datos)); }
    catch (e) { console.warn('[anillo] no se pudo montar', sitio.dataset.anillo, e); }
  }
  if (!vivos.length) return null;
  return () => { for (const v of vivos) { try { v.destruir(); } catch {} } };
}

function montarAnillo(cont, datos) {
  const items = datos.items;
  const N = items.length;
  const paso = 360 / N;

  /* --- DOM ------------------------------------------------------------- */
  cont.innerHTML = `
    <div class="anillo__escena" tabindex="0"
         aria-label="${esc(datos.titulo)}: ${N} images. Use the arrow buttons or drag.">
      <div class="anillo__inclina">
        <div class="anillo__rueda">
          ${items.map((it, i) => `
          <figure class="anillo__carta" data-i="${i}"
                  style="--enfoque:${esc(it.enfoque || '50% 42%')}${it.encaje ? `;--encaje:${esc(it.encaje)}` : ''}">
            <img class="anillo__img" src="${it.src}" alt="${esc(it.titulo)}"
                 decoding="async" draggable="false">
            <span class="anillo__chip" aria-hidden="true">${esc(it.anio)}</span>
          </figure>`).join('')}
        </div>
      </div>
    </div>
    <div class="anillo__mandos">
      <button type="button" class="anillo__flecha" data-giro="-1" aria-label="Previous image">&#8249;</button>
      <div class="anillo__puntos" role="tablist" aria-label="Images">
        ${items.map((it, i) =>
          `<button type="button" class="anillo__punto" data-i="${i}" aria-label="${esc(it.anio)}: ${esc(it.titulo)}"></button>`
        ).join('')}
      </div>
      <button type="button" class="anillo__flecha" data-giro="1" aria-label="Next image">&#8250;</button>
    </div>
    <div class="anillo__pie">
      <p class="anillo__anio"></p>
      <div class="anillo__cuerpo">
        <h3 class="anillo__titulo"></h3>
        <p class="anillo__nota"></p>
        <p class="anillo__credito"></p>
      </div>
    </div>`;

  const escena = cont.querySelector('.anillo__escena');
  const rueda = cont.querySelector('.anillo__rueda');
  const cartas = [...cont.querySelectorAll('.anillo__carta')];
  const puntos = [...cont.querySelectorAll('.anillo__punto')];
  const pie = cont.querySelector('.anillo__pie');
  const pAnio = cont.querySelector('.anillo__anio');
  const pTit = cont.querySelector('.anillo__titulo');
  const pNota = cont.querySelector('.anillo__nota');
  const pCred = cont.querySelector('.anillo__credito');

  /* --- Estado ------------------------------------------------------------ */
  let vivo = true;
  let visible = true;          // lo corrige el IntersectionObserver
  let R = 300;                 // radio, recalculado al medir
  let ang = 0;                 // rotacion de la rueda, en grados
  let vel = 0;                 // inercia tras soltar
  let objetivo = null;         // angulo al que tira el iman
  let frente = -1;             // indice de la carta frontal
  let arrastrando = false;
  let sobre = false;           // puntero encima: la deriva espera
  let ultimaMano = performance.now();
  let rafId = 0;

  /* La deriva de reposo: avanza la cronologia (ang baja) muy despacio. */
  const DERIVA = 0.05;
  const ESPERA_DERIVA = 4500;

  /* --- Geometria ---------------------------------------------------------- */
  function medir() {
    const w = cartas[0].offsetWidth || 240;
    // Radio minimo para que las cartas no se solapen, mas un respiro.
    R = Math.round((w / 2) / Math.tan(Math.PI / N) + w * 0.16);
    for (let i = 0; i < N; i++) {
      cartas[i].style.transform = `rotateY(${i * paso}deg) translateZ(${R}px)`;
    }
  }

  function indiceFrente() {
    return ((Math.round(-ang / paso) % N) + N) % N;
  }

  function cercano() {
    return Math.round(ang / paso) * paso;
  }

  /* --- Pintado ------------------------------------------------------------ */
  function pintar() {
    rueda.style.transform = `translateZ(${-R}px) rotateY(${ang}deg)`;
    for (let i = 0; i < N; i++) {
      // rel = 1 de frente, -1 por detras: con el se funden las lejanas.
      const rel = Math.cos((ang + i * paso) * RAD);
      const t = Math.max(0, (rel + 1) / 2);
      cartas[i].style.opacity = (0.18 + 0.82 * t * t).toFixed(3);
    }
    const k = indiceFrente();
    if (k !== frente) {
      frente = k;
      for (let i = 0; i < N; i++) {
        cartas[i].classList.toggle('anillo__carta--frente', i === k);
        puntos[i].setAttribute('aria-current', i === k ? 'true' : 'false');
      }
      refrescarPie(k);
    }
  }

  function refrescarPie(k) {
    // Cambio de texto SECO, sin reiniciar ninguna animacion: el reinicio
    // constante durante la deriva hacia "tintilear" el pie. Estable > vistoso.
    const it = items[k];
    pAnio.textContent = it.anio;
    pTit.textContent = it.titulo;
    pNota.textContent = it.nota || '';
    pCred.textContent = it.credito || '';
  }

  /* --- El bucle ------------------------------------------------------------ */
  function bucle(t) {
    if (!vivo) return;
    rafId = requestAnimationFrame(bucle);
    if (!cont.isConnected) { destruir(); return; }
    if (!visible || document.hidden || arrastrando) return;

    if (objetivo != null) {
      const d = objetivo - ang;
      if (Math.abs(d) < 0.06) { ang = objetivo; objetivo = null; }
      else ang += d * (REDUCIDO ? 1 : 0.12);
      pintar();
      return;
    }
    if (Math.abs(vel) > 0.02) {
      ang += vel;
      vel *= 0.94;
      if (Math.abs(vel) <= 0.02) { vel = 0; objetivo = cercano(); }
      pintar();
      return;
    }
    if (!REDUCIDO && !sobre && t - ultimaMano > ESPERA_DERIVA) {
      ang -= DERIVA;
      pintar();
    }
  }

  /* --- Mandos -------------------------------------------------------------- */
  function girarA(obj) {
    objetivo = ang + giroCorto(obj - ang);
    vel = 0;
    ultimaMano = performance.now();
  }

  function pasoDe(dir) {
    // Desde donde este (o desde el iman en curso), una carta mas alla.
    const base = objetivo != null ? objetivo : cercano();
    objetivo = base - dir * paso;
    vel = 0;
    ultimaMano = performance.now();
  }

  /* Arrastre con captura: el gesto horizontal gira; el vertical sigue siendo
     scroll porque touch-action lo deja pasar. */
  let px = 0, movido = 0;
  const alBajar = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    arrastrando = true; movido = 0; px = e.clientX;
    vel = 0; objetivo = null;
    ultimaMano = performance.now();
    try { escena.setPointerCapture(e.pointerId); } catch {}
    escena.classList.add('anillo__escena--agarrada');
  };
  const alMover = (e) => {
    if (!arrastrando) return;
    const dx = e.clientX - px; px = e.clientX;
    movido += Math.abs(dx);
    const d = dx * 0.35;
    ang += d;
    vel = vel * 0.6 + d * 0.4;
    pintar();
  };
  const alSoltar = () => {
    if (!arrastrando) return;
    arrastrando = false;
    escena.classList.remove('anillo__escena--agarrada');
    ultimaMano = performance.now();
    if (REDUCIDO || Math.abs(vel) < 0.35) { vel = 0; objetivo = cercano(); }
  };
  escena.addEventListener('pointerdown', alBajar);
  escena.addEventListener('pointermove', alMover);
  escena.addEventListener('pointerup', alSoltar);
  escena.addEventListener('pointercancel', alSoltar);
  escena.addEventListener('pointerenter', () => { sobre = true; });
  escena.addEventListener('pointerleave', () => { sobre = false; ultimaMano = performance.now(); });

  /* Picar una carta la trae de frente (si el gesto no era un arrastre). */
  for (const carta of cartas) {
    carta.addEventListener('click', () => {
      if (movido > 6) return;
      const i = Number(carta.dataset.i);
      if (i !== indiceFrente()) girarA(-i * paso);
    });
  }
  for (const punto of puntos) {
    punto.addEventListener('click', () => girarA(-Number(punto.dataset.i) * paso));
  }
  for (const flecha of cont.querySelectorAll('.anillo__flecha')) {
    flecha.addEventListener('click', () => pasoDe(Number(flecha.dataset.giro)));
  }

  /* Las flechas del teclado, DENTRO del anillo, giran la rueda y no salen de
     aqui: si subieran al documento cambiarian de diapositiva a la vez. */
  const alTeclear = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); e.stopPropagation(); pasoDe(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); pasoDe(-1); }
  };
  cont.addEventListener('keydown', alTeclear);

  /* --- Observadores --------------------------------------------------------- */
  const io = new IntersectionObserver((ents) => {
    for (const en of ents) visible = en.isIntersecting;
    if (visible) ultimaMano = performance.now();   // al entrar, un respiro antes de derivar
  }, { threshold: 0.15 });
  io.observe(cont);

  const ro = new ResizeObserver(() => { medir(); frente = -1; pintar(); });
  ro.observe(escena);

  /* --- Arranque -------------------------------------------------------------- */
  medir();
  pintar();
  rafId = requestAnimationFrame(bucle);

  function destruir() {
    if (!vivo) return;
    vivo = false;
    cancelAnimationFrame(rafId);
    io.disconnect();
    ro.disconnect();
  }

  return { destruir };
}

export default { montarAnillos };
