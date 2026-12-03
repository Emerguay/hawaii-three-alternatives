// =============================================================================
// js/escenas/esc-info-kai.js  ·  infografia compacta del capitulo 01, kai (dic-2026)
// -----------------------------------------------------------------------------
// Una sola composicion en dos bandas que comparten el mismo mar:
//   arriba  · ESCALA: el monumento y la tierra de las ocho islas como dos
//             discos de area honesta, SEPARADOS (nunca anidados). Conmutador
//             de la pagina del sitio (/new-about/ o /about/): el disco cambia.
//   abajo   · GRADIENTE: corte de la cadena como cinta transportadora sobre el
//             punto caliente. Ejes ordinales, sin edades. Deslizador
//             «Rewind the plate»: la cadena avanza un paso al noroeste.
// Pasar el raton (o el foco) por discos y volcanes revela su dato.
// Datos: solo escenaDatos/cifras del capitulo. Textos cortos en datos.info.
// Sustituye a la escena larga 'oceano' (esc-kai.js, sigue en el repo).
// =============================================================================

export const meta = { id: 'info-kai' };

const NS = 'http://www.w3.org/2000/svg';
const W = 1000;
const H = 620;

// --- geometria de la banda de escala ---------------------------------------
const RM = 158;                         // radio del monumento (/new-about/)
const CM = { x: 205, y: 186 };          // centro del monumento
const CT = { x: 712, y: 176 };          // centro de la tierra

// --- geometria del corte -----------------------------------------------------
const Y_CIELO = 384;                    // arranque del corte
const Y_MAR = 468;                      // nivel del mar
const Y_PLACA = 536;                    // techo de la placa
const Y_PLACA_B = 556;                  // suelo de la placa
const ESC_H = 76;                       // px por unidad de altura relativa
const X0 = 72;
const PASO = 856 / 11;                  // separacion ordinal entre nodos

// Alturas RELATIVAS por posicion ordinal (1..12). Esquema cualitativo: solo
// dicen el sentido del gradiente, no son medidas. Se rotula como ordinal.
const ALTURAS = [-0.26, -0.2, -0.12, 0.12, 0.2, 0.26, 0.31, 0.35, 0.39, 0.6, 1.0, -0.3];

const xDe = (pos) => X0 + (pos - 1) * PASO;
function alturaDe(pos) {
  if (pos <= 1) return ALTURAS[0] - 0.14 * (1 - pos);
  if (pos >= 12) return ALTURAS[11] - 0.28 * (pos - 12);
  const i = Math.floor(pos) - 1;
  const f = pos - Math.floor(pos);
  return ALTURAS[i] * (1 - f) + ALTURAS[i + 1] * f;
}

const lim = (v) => Math.max(0, Math.min(1, v));
const sube = (t) => 1 - Math.pow(1 - lim(t), 3);
const fmt = (n) => Number(n).toLocaleString('en-US');

function nodo(tag, attrs, padre) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (padre) padre.appendChild(e);
  return e;
}
function texto(padre, x, y, cadena, clase, extra) {
  const t = nodo('text', Object.assign({ x, y, class: clase }, extra || {}), padre);
  t.textContent = cadena;
  return t;
}
function trazaVolcan(x, h) {
  const yt = Y_MAR - h * ESC_H;
  const w = 44 + Math.max(h, 0) * 22;
  return `M${x - w},${Y_PLACA} C${x - w * 0.55},${Y_PLACA} ${x - w * 0.28},${yt} ${x},${yt} ` +
    `C${x + w * 0.28},${yt} ${x + w * 0.55},${Y_PLACA} ${x + w},${Y_PLACA} Z`;
}

export function montar(el, datos, ctx) {
  const info = datos.info || {};
  const ed = datos.escenaDatos || {};
  const areas = ed.areas || {};
  const cad = ed.cadena || {};
  const [tierra, monu] = areas.comparacion || [];
  const alt = areas.cifraAlternativaMonumento || {};
  const medidaAlt = areas.medidaAlternativaTierra || {};
  const grupos = Object.fromEntries((cad.grupos || []).map((g) => [g.id, g.etiqueta]));
  const nodos = cad.nodos || [];

  // radio de la tierra a la escala del monumento /new-about/ (area honesta)
  const rT = RM * Math.sqrt(tierra.km2 / monu.km2);
  const fuentes = {
    nueva: { km2: monu.km2, mi2: monu.mi2, pagina: '/new-about/', razon: (areas.razon && areas.razon.valor) || Math.round(monu.km2 / tierra.km2) },
    vieja: { km2: alt.km2, mi2: alt.mi2, pagina: alt.pagina || '/about/', razon: Math.round(alt.km2 / tierra.km2) }
  };

  const est = { p: ctx.reducido ? 1 : 0, s: 0, fuente: 'nueva', R: RM, Robj: RM, foco: null };

  // --- esqueleto HTML ---------------------------------------------------------
  el.innerHTML = `
    <div class="info info--kai">
      <header class="info__cabeza">
        <h2 class="info__titulo">${info.titulo || datos.tituloEn || ''}</h2>
        <p class="info__lema">${info.lema || ''}</p>
      </header>
      <div class="info__lienzo">
        <div class="kai-i__marco"></div>
        <div class="kai-i__mandos">
          <div class="kai-i__mando" role="group" aria-label="${info.fuenteEtiqueta || ''}">
            <span class="kai-i__rotulo">${info.fuenteEtiqueta || ''}</span>
            <button type="button" class="kai-i__chip" data-fuente="nueva" aria-pressed="true" title="As given on the monument site, page ${fuentes.nueva.pagina}">${Number(fuentes.nueva.km2).toLocaleString('en-US')} km²</button>
            <button type="button" class="kai-i__chip" data-fuente="vieja" aria-pressed="false" title="As given on the monument site, page ${fuentes.vieja.pagina}">${Number(fuentes.vieja.km2).toLocaleString('en-US')} km²</button>
          </div>
          <label class="kai-i__mando kai-i__mando--placa">
            <span class="kai-i__rotulo">${(cad.controlRebobinar && cad.controlRebobinar.etiqueta) || ''}</span>
            <input type="range" min="0" max="100" value="0" step="1" class="kai-i__deslizador">
            <span class="kai-i__salida" aria-live="polite">${info.placaPista || ''}</span>
          </label>
        </div>
        <div class="kai-i__nota" role="status" hidden></div>
      </div>
      <p class="info__pie">${info.pie || ''}</p>
    </div>`;

  const raiz = el.querySelector('.info--kai');
  const lienzo = el.querySelector('.info__lienzo');
  const marco = el.querySelector('.kai-i__marco');
  const nota = el.querySelector('.kai-i__nota');
  const deslizador = el.querySelector('.kai-i__deslizador');
  const salida = el.querySelector('.kai-i__salida');
  const chips = [...el.querySelectorAll('.kai-i__chip')];
  if (ctx.reducido) raiz.classList.add('info--quieta');

  // --- SVG -----------------------------------------------------------------------
  const svg = nodo('svg', {
    viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid meet',
    class: 'kai-i__svg', role: 'img', 'aria-label': info.svgEtiqueta || ''
  }, marco);

  const defs = nodo('defs', {}, svg);
  defs.innerHTML = `
    <clipPath id="kaiI-recorte"><rect x="0" y="0" width="${W}" height="${H}" rx="18"/></clipPath>
    <linearGradient id="kaiI-mar" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0" class="kaiI-st kaiI-st--plataforma"/>
      <stop offset="1" class="kaiI-st kaiI-st--laguna"/>
    </linearGradient>
    <linearGradient id="kaiI-cielo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" class="kaiI-st kaiI-st--cielo"/>
      <stop offset="1" class="kaiI-st kaiI-st--espuma"/>
    </linearGradient>
    <linearGradient id="kaiI-agua" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" class="kaiI-st kaiI-st--oceano"/>
      <stop offset="1" class="kaiI-st kaiI-st--hondo"/>
    </linearGradient>
    <linearGradient id="kaiI-manto" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" class="kaiI-st kaiI-st--lava4"/>
      <stop offset="1" class="kaiI-st kaiI-st--lava5"/>
    </linearGradient>
    <radialGradient id="kaiI-pluma" cx="0.5" cy="1" r="0.9">
      <stop offset="0" class="kaiI-st kaiI-st--alerta"/>
      <stop offset="0.45" class="kaiI-st kaiI-st--calido"/>
      <stop offset="1" class="kaiI-st kaiI-st--calido kaiI-st--nada"/>
    </radialGradient>
    <radialGradient id="kaiI-monu" cx="0.42" cy="0.38" r="0.7">
      <stop offset="0" class="kaiI-st kaiI-st--espuma"/>
      <stop offset="1" class="kaiI-st kaiI-st--niihau-d"/>
    </radialGradient>
    <pattern id="kaiI-olas" width="46" height="18" patternUnits="userSpaceOnUse">
      <path d="M0 12 q11.5 -7 23 0 t23 0" class="kaiI-ola"/>
    </pattern>
    <pattern id="kaiI-rayas" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <line x1="0" y1="0" x2="0" y2="10" class="kaiI-raya"/>
    </pattern>
    <filter id="kaiI-papel" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="r"/>
      <feColorMatrix in="r" type="matrix" values="0 0 0 0 0.36  0 0 0 0 0.24  0 0 0 0 0.09  0 0 0 0.07 0"/>
      <feComposite in2="SourceGraphic" operator="in"/>
    </filter>`;

  const todo = nodo('g', { 'clip-path': 'url(#kaiI-recorte)' }, svg);

  // ===== banda de ESCALA ========================================================
  nodo('rect', { x: 0, y: 0, width: W, height: Y_CIELO, fill: 'url(#kaiI-mar)' }, todo);
  nodo('rect', { x: 0, y: 0, width: W, height: Y_CIELO, fill: 'url(#kaiI-olas)', class: 'kaiI-olas' }, todo);
  // reticula de atlas
  const ret = nodo('g', { class: 'kaiI-reticula' }, todo);
  for (let gx = 125; gx < W; gx += 125) nodo('line', { x1: gx, y1: 0, x2: gx, y2: Y_CIELO }, ret);
  for (let gy = 96; gy < Y_CIELO; gy += 96) nodo('line', { x1: 0, y1: gy, x2: W, y2: gy }, ret);
  texto(todo, W - 22, 34, info.escalaTitulo || '', 'kaiI-kicker', { 'text-anchor': 'end' });
  texto(todo, W - 22, 54, info.escalaSub || '', 'kaiI-sub', { 'text-anchor': 'end' });

  // cinta de medir entre los dos discos
  const cinta = nodo('path', { class: 'kaiI-cinta' }, todo);
  const razonG = nodo('g', { class: 'kaiI-razon' }, todo);
  const razonT = texto(razonG, 0, 0, '', 'kaiI-razon__n', { 'text-anchor': 'middle' });
  const razonS = texto(razonG, 0, 0, info.razonSub || '', 'kaiI-razon__s', { 'text-anchor': 'middle' });
  const razonS2 = texto(razonG, 0, 0, info.razonPropia || '', 'kaiI-razon__s kaiI-razon__s--propia', { 'text-anchor': 'middle' });

  // monumento
  const gMonu = nodo('g', { class: 'kaiI-monu kaiI-tocable', tabindex: 0, role: 'button', 'data-nota': 'monu' }, todo);
  const discoM = nodo('circle', { cx: CM.x, cy: CM.y, r: RM, class: 'kaiI-monu__disco', fill: 'url(#kaiI-monu)' }, gMonu);
  const anilloM = nodo('circle', { cx: CM.x, cy: CM.y, r: RM, class: 'kaiI-monu__anillo' }, gMonu);
  const fantasma = nodo('circle', { cx: CM.x, cy: CM.y, r: RM, class: 'kaiI-monu__fantasma' }, gMonu);
  const mNom = texto(gMonu, CM.x, CM.y - 8, 'Papahānaumokuākea', 'kaiI-monu__nom', { 'text-anchor': 'middle' });
  const mNom2 = texto(gMonu, CM.x, CM.y + 12, info.monuSub || '', 'kaiI-monu__sub', { 'text-anchor': 'middle' });
  const mCifra = texto(gMonu, CM.x, CM.y + 40, '', 'kaiI-monu__cifra', { 'text-anchor': 'middle' });

  // tierra
  const gTierra = nodo('g', { class: 'kaiI-tierra kaiI-tocable', tabindex: 0, role: 'button', 'data-nota': 'tierra' }, todo);
  const pulso = nodo('circle', { cx: CT.x, cy: CT.y, r: rT, class: 'kaiI-tierra__pulso' }, gTierra);
  const discoT = nodo('circle', { cx: CT.x, cy: CT.y, r: rT, class: 'kaiI-tierra__disco' }, gTierra);
  nodo('circle', { cx: CT.x, cy: CT.y, r: rT + 26, class: 'kaiI-hit' }, gTierra);
  const tRot = nodo('g', { class: 'kaiI-tierra__rotulo' }, gTierra);
  nodo('path', { d: `M${CT.x + rT + 5},${CT.y - 4} L${CT.x + rT + 30},${CT.y - 24} L${CT.x + rT + 44},${CT.y - 24}`, class: 'kaiI-guia' }, tRot);
  texto(tRot, CT.x + rT + 50, CT.y - 28, tierra.etiqueta, 'kaiI-tierra__nom');
  texto(tRot, CT.x + rT + 50, CT.y - 9, `${fmt(tierra.km2)} km², ${tierra.medida}`, 'kaiI-tierra__cifra');

  // aviso de disjuntas: una linea, bajo la tierra
  texto(todo, CT.x - 12, CT.y + 74, info.disjuntas || '', 'kaiI-aviso', { 'text-anchor': 'middle' });
  nodo('path', { d: `M${CT.x - 150},${CT.y + 88} h276`, class: 'kaiI-aviso__raya' }, todo);

  // ===== banda del CORTE ========================================================
  const corte = nodo('g', { class: 'kaiI-corte' }, todo);
  nodo('rect', { x: 0, y: Y_CIELO, width: W, height: Y_MAR - Y_CIELO, fill: 'url(#kaiI-cielo)' }, corte);
  nodo('rect', { x: 0, y: Y_MAR, width: W, height: Y_PLACA - Y_MAR, fill: 'url(#kaiI-agua)' }, corte);
  nodo('rect', { x: 0, y: Y_PLACA_B, width: W, height: H - Y_PLACA_B, fill: 'url(#kaiI-manto)' }, corte);
  nodo('line', { x1: 0, y1: Y_CIELO, x2: W, y2: Y_CIELO, class: 'kaiI-costura' }, corte);

  // pluma del punto caliente (fija: es la placa la que se mueve)
  const xPluma = xDe(11.5);
  const gPluma = nodo('g', { class: 'kaiI-pluma' }, corte);
  const pluma = nodo('path', {
    d: `M${xPluma - 70},${H} C${xPluma - 40},${H - 30} ${xPluma - 18},${Y_PLACA_B + 14} ${xPluma - 14},${Y_PLACA_B} ` +
      `L${xPluma + 14},${Y_PLACA_B} C${xPluma + 18},${Y_PLACA_B + 14} ${xPluma + 40},${H - 30} ${xPluma + 70},${H} Z`,
    fill: 'url(#kaiI-pluma)', class: 'kaiI-pluma__cuerpo'
  }, gPluma);

  // volcanes (se dibujan antes del agua para que el agua los tinte)
  const gVol = nodo('g', { class: 'kaiI-volcanes' }, corte);
  nodo('rect', { x: 0, y: Y_MAR, width: W, height: Y_PLACA - Y_MAR, fill: 'url(#kaiI-agua)', class: 'kaiI-velo' }, corte);
  // superficie del mar
  nodo('path', { d: `M0 ${Y_MAR} ` + Array.from({ length: 22 }, () => 'q11.4 -4 22.7 0 t22.7 0').join(' '), class: 'kaiI-superficie' }, corte);

  // placa con rayado que fluye al noroeste
  nodo('rect', { x: 0, y: Y_PLACA, width: W, height: Y_PLACA_B - Y_PLACA, class: 'kaiI-placa' }, corte);
  nodo('rect', { x: 0, y: Y_PLACA, width: W, height: Y_PLACA_B - Y_PLACA, fill: 'url(#kaiI-rayas)', class: 'kaiI-placa__raya' }, corte);
  nodo('line', { x1: 0, y1: Y_PLACA + 10, x2: W, y2: Y_PLACA + 10, class: 'kaiI-placa__flujo' }, corte);
  // brillo del punto caliente atravesando la placa
  nodo('ellipse', { cx: xPluma, cy: Y_PLACA_B - 4, rx: 52, ry: 18, fill: 'url(#kaiI-pluma)', class: 'kaiI-pluma__brillo' }, corte);
  const flechaPlaca = nodo('g', { class: 'kaiI-placa__rotulo' }, corte);
  nodo('rect', { x: 318, y: Y_PLACA + 2, width: 300, height: 16, rx: 8, class: 'kaiI-placa__pastilla' }, flechaPlaca);
  texto(flechaPlaca, 468, Y_PLACA + 14, info.placa || '', 'kaiI-placa__txt', { 'text-anchor': 'middle' });
  texto(corte, xPluma, H - 10, info.pluma || '', 'kaiI-pluma__txt', { 'text-anchor': 'middle' });

  // rotulos del corte
  texto(corte, 22, Y_CIELO + 24, info.corteTitulo || '', 'kaiI-kicker');
  texto(corte, 352, Y_CIELO + 24, info.corteSub || '', 'kaiI-sub');
  texto(corte, 22, Y_MAR + 22, info.viejo || '', 'kaiI-extremo kaiI-extremo--viejo');

  // corchete NWHI enlazado con el monumento
  const xN1 = xDe(1) - 30;
  const xN3 = xDe(3) + 30;
  const gNw = nodo('g', { class: 'kaiI-grupo' }, corte);
  nodo('path', { d: `M${xN1},${Y_MAR - 18} v-6 H${xN3} v6`, class: 'kaiI-corchete' }, gNw);
  texto(gNw, (xN1 + xN3) / 2, Y_MAR - 30, info.dentro || '', 'kaiI-grupo__txt', { 'text-anchor': 'middle' });
  const enlaceMonu = nodo('path', { class: 'kaiI-enlace' }, corte);
  const xP1 = xDe(4) - 26;
  const xP2 = xDe(10) + 30;
  const gPr = nodo('g', { class: 'kaiI-grupo kaiI-grupo--fuera' }, corte);
  nodo('path', { d: `M${xP1},${Y_CIELO + 66} v-6 H${xP2} v6`, class: 'kaiI-corchete' }, gPr);
  texto(gPr, (xP1 + xP2) / 2, Y_CIELO + 54, info.fuera || '', 'kaiI-grupo__txt', { 'text-anchor': 'middle' });

  // los doce nodos + el nodo nuevo que aparece al rebobinar
  const items = nodos.map((n) => ({ n, k: n.orden }));
  items.push({ n: { id: 'nuevo', nombre: info.nuevo || '', grupo: 'submarino', color: '--isla-hawaii' }, k: 13, nuevo: true });
  items.forEach((it, i) => {
    const g = nodo('g', { class: `kaiI-nodo kaiI-tocable kaiI-nodo--${it.n.grupo}${it.nuevo ? ' kaiI-nodo--nuevo' : ''}`, tabindex: it.nuevo ? -1 : 0, role: 'button', 'data-i': i }, gVol);
    g.style.setProperty('--c', `var(${it.n.color})`);
    g.style.setProperty('--cd', `var(${it.n.color}-d)`);
    g.style.setProperty('--ct', `var(${it.n.color}-t)`);
    it.g = g;
    it.cuerpo = nodo('path', { class: 'kaiI-nodo__cuerpo' }, g);
    it.hit = nodo('rect', { class: 'kaiI-hit', width: PASO - 4, height: H - Y_CIELO - 70 }, g);
    it.nom = texto(g, 0, 0, it.n.nombre, 'kaiI-nodo__nom', { 'text-anchor': 'middle' });
    if (it.n.id === (cad.hito && cad.hito.id)) {
      it.hito = nodo('g', { class: 'kaiI-hito' }, g);
      it.hitoT = texto(it.hito, 0, 0, info.hitoNombre || '', 'kaiI-hito__nom');
      it.hitoV = texto(it.hito, 0, 0, info.hitoValor || '', 'kaiI-hito__v');
      it.hitoL = nodo('path', { class: 'kaiI-guia' }, it.hito);
    }
  });

  // --- pintar ---------------------------------------------------------------------
  function pintar() {
    const p = est.p;
    const s = est.s;
    const fz = fuentes[est.fuente];

    // escala
    const aM = sube(p / 0.45);
    const R = est.R * aM;
    discoM.setAttribute('r', R.toFixed(2));
    anilloM.setAttribute('r', R.toFixed(2));
    fantasma.setAttribute('r', RM);
    fantasma.style.opacity = est.fuente === 'vieja' ? 1 : 0;
    const dentro = est.R > 110;
    const yNom = dentro ? CM.y - 8 : CM.y + est.R + 24;
    mNom.setAttribute('y', yNom);
    mNom2.setAttribute('y', yNom + 19);
    mCifra.setAttribute('y', yNom + (dentro ? 46 : 40));
    mCifra.textContent = `${fmt(fz.km2)} km², ${info.segun || 'per'} ${fz.pagina}`;
    gMonu.style.opacity = lim(p / 0.15);

    const aT = sube((p - 0.4) / 0.3);
    discoT.setAttribute('r', (rT * aT).toFixed(2));
    pulso.setAttribute('r', (rT * aT).toFixed(2));
    gTierra.style.opacity = aT > 0 ? 1 : 0;

    const x1 = CM.x + est.R + 8;
    const x2 = CT.x - rT - 10;
    const ym = CM.y - 54;
    cinta.setAttribute('d', `M${x1},${CM.y - 10} C${x1 + 60},${ym - 60} ${x2 - 70},${ym - 60} ${x2},${CT.y - 6}`);
    cinta.style.opacity = sube((p - 0.55) / 0.3);
    const xr = (x1 + x2) / 2;
    razonT.setAttribute('x', xr); razonT.setAttribute('y', CM.y - 6);
    razonS.setAttribute('x', xr); razonS.setAttribute('y', CM.y + 18);
    razonS2.setAttribute('x', xr); razonS2.setAttribute('y', CM.y + 35);
    razonT.textContent = `×${fz.razon}`;
    razonG.style.opacity = sube((p - 0.62) / 0.3);

    enlaceMonu.setAttribute('d', `M${xDe(2)},${Y_MAR - 46} C${xDe(2)},${Y_CIELO - 10} ${CM.x - 10},${CM.y + est.R + 40} ${CM.x - 6},${CM.y + R + 4}`);

    // corte
    items.forEach((it, i) => {
      const pos = it.k - s;
      const x = xDe(pos);
      const aparece = sube((p - 0.18 - i * 0.035) / 0.45);
      // los nodos submarinos siguen bajo el mar aunque la placa los acerque al
      // punto caliente: el esquema no afirma que Loihi llegue a emerger
      let hPos = alturaDe(pos);
      if (it.n.grupo === 'submarino') hPos = Math.min(hPos, -0.1);
      const hVis = hPos * aparece - (1 - aparece) * 0.5;
      it.cuerpo.setAttribute('d', trazaVolcan(x, hVis));
      it.hit.setAttribute('x', x - PASO / 2 + 2);
      it.hit.setAttribute('y', Y_CIELO + 50);
      const fila = it.k % 2 ? 0 : 1;
      it.nom.setAttribute('x', x);
      it.nom.setAttribute('y', Y_PLACA_B + 18 + fila * 16);
      let op = 1;
      if (it.nuevo) op = lim(s * 1.6);
      else if (pos < 1) op = 1 - lim((1 - pos) * 0.7);
      it.g.style.opacity = (op * lim(aparece * 1.5)).toFixed(3);
      if (it.hito) {
        const yt = Y_MAR - hVis * ESC_H;
        it.hitoL.setAttribute('d', `M${x + 6},${yt + 4} L${x + 30},${yt - 6}`);
        it.hitoT.setAttribute('x', x + 34); it.hitoT.setAttribute('y', yt - 4);
        it.hitoV.setAttribute('x', x + 34); it.hitoV.setAttribute('y', yt + 12);
        // el rotulo de Mauna Kea habla del presente: se apaga al mover la placa
        it.hito.style.opacity = (sube((p - 0.75) / 0.2) * (1 - lim(s * 4))).toFixed(3);
      }
    });
  }

  // --- tween del radio del monumento -----------------------------------------
  let quitarTween = null;
  function tweenR() {
    if (ctx.reducido) { est.R = est.Robj; pintar(); return; }
    if (quitarTween) return;
    quitarTween = ctx.raf((dt) => {
      const d = est.Robj - est.R;
      est.R += d * Math.min(1, (dt || 16) / 110);
      if (Math.abs(d) < 0.3) { est.R = est.Robj; quitarTween(); quitarTween = null; }
      pintar();
    });
  }

  // --- notas emergentes ------------------------------------------------------------
  function contenidoNota(clave) {
    const fz = fuentes[est.fuente];
    if (clave === 'monu') {
      return `<b>${monu.etiqueta}</b><span>${fmt(fz.km2)} km² (${fmt(fz.mi2)} sq mi) on the site’s ${fz.pagina} page. ` +
        `${est.fuente === 'nueva' ? fmt(alt.km2) + ' km² on ' + fuentes.vieja.pagina : fmt(monu.km2) + ' km² on ' + fuentes.nueva.pagina}: ${info.dosCifras || ''}</span>`;
    }
    if (clave === 'tierra') {
      return `<b>${tierra.etiqueta}</b><span>${fmt(tierra.km2)} km² (${fmt(tierra.mi2)} sq mi), ${tierra.medida}. ` +
        `${medidaAlt.etiqueta}: ${fmt(medidaAlt.mi2)} sq mi, ${info.otraMedida || ''}</span>`;
    }
    const it = items[+clave];
    if (!it) return '';
    let extra = grupos[it.n.grupo] || '';
    if (it.nuevo) extra = info.nuevoNota || '';
    if (cad.extremoAntiguo && it.n.id === cad.extremoAntiguo.id) extra += `. ${cad.extremoAntiguo.etiqueta}`;
    if (cad.extremoActivo && it.n.id === cad.extremoActivo.id) extra = `${cad.extremoActivo.etiqueta}`;
    if (cad.hito && it.n.id === cad.hito.id) extra += `. ${cad.hito.etiqueta}`;
    return `<b>${it.n.nombre}</b><span>${extra}.</span>`.replace('..', '.');
  }
  function mostrarNota(objetivo, clave) {
    const html = contenidoNota(clave);
    if (!html) return;
    nota.innerHTML = html;
    nota.hidden = false;
    const rl = lienzo.getBoundingClientRect();
    const ro = objetivo.getBoundingClientRect();
    const ancho = nota.offsetWidth;
    let x = ro.left + ro.width / 2 - rl.left - ancho / 2;
    x = Math.max(6, Math.min(rl.width - ancho - 6, x));
    let y = ro.top - rl.top - nota.offsetHeight - 10;
    if (y < 4) y = ro.bottom - rl.top + 10;
    nota.style.transform = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`;
    raiz.classList.add('info--con-nota');
    objetivo.classList.add('kaiI-activo');
    ctx.anuncia(nota.textContent);
  }
  function ocultarNota(objetivo) {
    nota.hidden = true;
    raiz.classList.remove('info--con-nota');
    if (objetivo) objetivo.classList.remove('kaiI-activo');
  }
  const claveDe = (t) => (t.dataset.nota != null ? t.dataset.nota : t.dataset.i);
  const tocables = [...svg.querySelectorAll('.kaiI-tocable')];
  const oyentes = [];
  function oir(obj, ev, fn) { obj.addEventListener(ev, fn); oyentes.push([obj, ev, fn]); }
  tocables.forEach((t) => {
    const ver = () => mostrarNota(t, claveDe(t));
    const quitar = () => ocultarNota(t);
    oir(t, 'pointerenter', ver);
    oir(t, 'pointerleave', quitar);
    oir(t, 'focus', ver);
    oir(t, 'blur', quitar);
  });

  // --- mandos -----------------------------------------------------------------------
  chips.forEach((b) => oir(b, 'click', () => {
    est.fuente = b.dataset.fuente;
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    est.Robj = est.fuente === 'nueva' ? RM : RM * Math.sqrt(alt.km2 / monu.km2);
    const fz = fuentes[est.fuente];
    ctx.anuncia(`${fmt(fz.km2)} km² on ${fz.pagina}. ×${fz.razon}, our own division.`);
    tweenR();
  }));
  oir(deslizador, 'input', () => {
    est.s = deslizador.value / 100;
    salida.textContent = est.s > 0.02 ? (info.placaNota || '') : (info.placaPista || '');
    raiz.classList.toggle('info--movida', est.s > 0.02);
    raiz.classList.add('info--tocada');
    pintar();
  });
  oir(deslizador, 'change', () => ctx.anuncia(salida.textContent));

  // --- entrada ----------------------------------------------------------------------
  ctx.alProgreso((p) => { est.p = ctx.reducido ? 1 : p; pintar(); });
  pintar();

  return {
    destruir() {
      if (quitarTween) { quitarTween(); quitarTween = null; }
      oyentes.forEach(([o, ev, fn]) => o.removeEventListener(ev, fn));
      el.innerHTML = '';
    }
  };
}
