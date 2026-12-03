// =============================================================================
// js/escenas/esc-info-wao-kanaka.js  ·  infografia compacta, capitulo 05 (dic-2026)
// -----------------------------------------------------------------------------
// "The relay": UNA idea. Un horizonte pintado parte la lamina en dos:
//   - arriba, el CIELO: llegadas de visitantes como puntos observados sobre
//     un eje de tiempo REAL (1966-2026); sin interpolar, con los huecos a la
//     vista y los anios sin transcribir como anillos grises (dato ausente).
//   - abajo, el SUELO: nueve canas, una por cierre fechado. Un abanico de
//     hilos une cada cana con su fecha real en el horizonte: los hilos se
//     amontonan en los noventa, y eso es el mensaje.
// Un sol sobre el horizonte es el cursor del anio: al arrastrarlo, las canas
// cuyo cierre ya paso se cortan y los puntos del cielo se encienden.
// Idea secundaria (fichas): "What filled the hole", tres motores que se
// pintan sobre la misma lamina (banda del capital, rotulos del turismo y la
// disputa militar en tres barras).
// Contrato: herramientas/BRIEF-infografias.md. Sin dependencias, sin hex.
// Todo dato visible sale de `datos` (escenaDatos, cifras, info).
// =============================================================================

export const meta = { id: 'info-wao-kanaka' };

const NS = 'http://www.w3.org/2000/svg';

// Maqueta del lienzo SVG (unidades del viewBox, no colores)
const W = 1000;
const H = 505;
const X0 = 64;            // x del anio inicial
const X1 = 936;           // x del anio final
const HZ = 262;           // el horizonte
const BASE = 246;         // cero de las llegadas
const TECHO = 44;         // y de MAXV
const MAXV = 11000000;
const PIE_CANA = 452;     // base de las canas
const ALTO_CANA = 112;

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const fmt = (n) => Number(n).toLocaleString('en-US');

function nodo(tag, attrs = {}, padre) {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (padre) padre.appendChild(n);
  return n;
}

// '1994-09-30' -> 1994.74 ; '1992-10' -> 1992.79 ; '1995' -> 1995.5
function anioDecimal(iso) {
  const [a, m, d] = String(iso).split('-').map(Number);
  if (!m) return a + 0.5;
  return a + (m - 1) / 12 + ((d || 15) - 1) / 365;
}

function suave(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

export function montar(el, datos, ctx) {
  const ed = datos.escenaDatos || {};
  const inf = datos.info || {};
  const eje = ed.ejeTiempo || { desde: 1966, hasta: 2026, reglas: [] };
  const A0 = eje.desde, A1 = eje.hasta;
  const xa = (a) => X0 + (X1 - X0) * (a - A0) / (A1 - A0);
  const yv = (v) => BASE - (BASE - TECHO) * v / MAXV;

  const subida = ed.subida || { puntos: [], aniosEnLaTablaSinValor: [] };
  const bajada = ed.bajada || { cierres: [], picos: [] };
  const cierres = (bajada.cierres || []).map((c) => ({ ...c, t: anioDecimal(c.iso) }))
    .sort((a, b) => a.t - b.t);
  const puntos = (subida.puntos || []).slice().sort((a, b) => a.anio - b.anio);
  const motores = ed.motores || [];
  const disputa = ed.disputa || { estimaciones: [] };
  const anotLahaina = bajada.anotacionFinal || null;

  // ---------------------------------------------------------------- HTML base
  el.innerHTML = `
  <div class="info info--wao-kanaka">
    <header class="info__cabeza">
      <h2 class="info__titulo">${esc(inf.titulo || datos.tituloEn)}</h2>
      <p class="info__lema">${esc(inf.lema || datos.entradilla)}</p>
    </header>
    <div class="info__lienzo">
      <div class="wk-tira">
        <div class="wk-reloj" aria-hidden="true">
          <span class="wk-reloj__anio">${A0}</span>
        </div>
        <div class="wk-cuenta">
          <div class="wk-cuenta__fila">
            <span class="wk-cuenta__canas" aria-hidden="true"></span>
            <span class="wk-cuenta__txt"><b class="wk-n-salidas">0</b> / ${cierres.length} ${esc(inf.salidas || 'exits')}</span>
          </div>
          <div class="wk-cuenta__fila wk-cuenta__fila--cielo">
            <span class="wk-avion" aria-hidden="true"></span>
            <span class="wk-cuenta__txt"><b class="wk-n-llegadas">-</b> <span class="wk-llegadas-anio"></span> <i>${esc(inf.llegadas || 'arrivals')}</i></span>
          </div>
        </div>
        <div class="wk-motores" role="group" aria-label="${esc(inf.motoresTitulo || '')}">
          <span class="wk-motores__titulo">${esc(inf.motoresTitulo || '')}</span>
          <div class="wk-motores__fichas">
            ${motores.map((m) => `<button type="button" class="wk-ficha wk-ficha--${esc(m.id)}" data-motor="${esc(m.id)}" aria-pressed="false"><span class="wk-ficha__punto"></span>${esc(m.rotulo)}</button>`).join('')}
          </div>
        </div>
      </div>
      <div class="wk-marco">
        <svg class="wk-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(ed.textoAlternativo || '')}"></svg>
        <div class="wk-nota" role="status" hidden></div>
      </div>
    </div>
    <p class="info__pie">${esc(inf.pie || '')}</p>
  </div>`;

  const raiz = el.querySelector('.info--wao-kanaka');
  const svg = el.querySelector('.wk-svg');
  const marco = el.querySelector('.wk-marco');
  const nota = el.querySelector('.wk-nota');
  const relojAnio = el.querySelector('.wk-reloj__anio');
  const nSalidas = el.querySelector('.wk-n-salidas');
  const nLlegadas = el.querySelector('.wk-n-llegadas');
  const llegadasAnio = el.querySelector('.wk-llegadas-anio');
  const miniCanas = el.querySelector('.wk-cuenta__canas');

  miniCanas.innerHTML = cierres.map((c) => `<i class="wk-mini wk-isla--${esc(c.isla)}"></i>`).join('');
  const minis = Array.from(miniCanas.children);

  // ---------------------------------------------------------------- SVG
  const defs = nodo('defs', {}, svg);
  const uid = 'wk' + Math.random().toString(36).slice(2, 7);
  const gCielo = nodo('linearGradient', { id: uid + 'c', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  nodo('stop', { offset: '0', class: 'wk-stop-cielo-a' }, gCielo);
  nodo('stop', { offset: '1', class: 'wk-stop-cielo-b' }, gCielo);
  const gSuelo = nodo('linearGradient', { id: uid + 's', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  nodo('stop', { offset: '0', class: 'wk-stop-suelo-a' }, gSuelo);
  nodo('stop', { offset: '1', class: 'wk-stop-suelo-b' }, gSuelo);

  // fondo: cielo y suelo pintados
  nodo('rect', { x: 0, y: 0, width: W, height: HZ, fill: `url(#${uid}c)`, class: 'wk-cielo' }, svg);
  nodo('rect', { x: 0, y: HZ, width: W, height: H - HZ, fill: `url(#${uid}s)`, class: 'wk-suelo' }, svg);
  // surcos del campo (decoracion)
  const surcos = nodo('g', { class: 'wk-surcos', 'aria-hidden': 'true' }, svg);
  for (let i = 0; i < 6; i++) {
    const y = PIE_CANA + 8 + i * 9;
    nodo('path', { d: `M0 ${y} Q ${W / 2} ${y - 6 + i} ${W} ${y}` }, surcos);
  }
  // nubes de acuarela (decoracion)
  const nubes = nodo('g', { class: 'wk-nubes', 'aria-hidden': 'true' }, svg);
  [[150, 70, 1], [420, 40, 0.8], [700, 160, 0.9]].forEach(([x, y, s]) => {
    nodo('path', { d: `M${x} ${y} q ${14 * s} ${-16 * s} ${32 * s} ${-6 * s} q ${12 * s} ${-14 * s} ${30 * s} ${-2 * s} q ${18 * s} ${-2 * s} ${18 * s} ${10 * s} z` }, nubes);
  });

  // banda 1980-2000
  const reglaIni = 1980, reglaFin = 2000;
  const banda = nodo('g', { class: 'wk-banda' }, svg);
  nodo('rect', { x: xa(reglaIni), y: 14, width: xa(reglaFin) - xa(reglaIni), height: HZ - 14 + 52, class: 'wk-banda__fondo' }, banda);
  const tb = nodo('text', { x: xa(reglaIni) + 8, y: 32, class: 'wk-banda__t' }, banda);
  tb.textContent = inf.banda || '';
  const tb2 = nodo('text', { x: xa(reglaIni) + 8, y: 50, class: 'wk-banda__t2' }, banda);
  tb2.textContent = inf.bandaApoyo || '';


  // rejilla de llegadas
  const rejilla = nodo('g', { class: 'wk-rejilla' }, svg);
  [5000000, 10000000].forEach((v) => {
    nodo('line', { x1: X0, x2: X1, y1: yv(v), y2: yv(v) }, rejilla);
    const t = nodo('text', { x: X1 + 6, y: yv(v) + 4, class: 'wk-rejilla__t' }, rejilla);
    t.textContent = (v / 1e6) + 'M';
  });

  // el horizonte y los anios
  const ejeG = nodo('g', { class: 'wk-eje' }, svg);
  nodo('line', { x1: 0, x2: W, y1: HZ, y2: HZ, class: 'wk-horizonte' }, ejeG);
  for (let a = 1970; a <= 2020; a += 10) {
    nodo('line', { x1: xa(a), x2: xa(a), y1: HZ - 4, y2: HZ + 4, class: 'wk-eje__marca' }, ejeG);
    const t = nodo('text', { x: xa(a), y: HZ + 20, class: 'wk-eje__t' }, ejeG);
    t.textContent = a;
  }
  // rotulos de cielo y suelo
  const rc = nodo('text', { x: W - 14, y: 26, 'text-anchor': 'end', class: 'wk-rotulo wk-rotulo--cielo' }, svg);
  rc.textContent = inf.cielo || subida.rotulo || '';
  const rs = nodo('text', { x: 128, y: HZ + 41, class: 'wk-rotulo wk-rotulo--suelo' }, svg);
  rs.textContent = inf.suelo || bajada.rotulo || '';

  // regla 2016, la ultima molienda
  const r2016 = (eje.reglas || []).find((r) => r.anio === 2016);
  if (r2016) {
    nodo('line', { x1: xa(2016), x2: xa(2016), y1: 70, y2: HZ, class: 'wk-regla' }, svg);
    const t = nodo('text', { x: xa(2016) - 6, y: 150, class: 'wk-regla__t' }, svg);
    t.textContent = r2016.rotulo;
  }

  // boton de los picos (1966)
  const r1966 = (eje.reglas || []).find((r) => r.anio === 1966);
  const picosBtn = nodo('g', { class: 'wk-picos', tabindex: '0', role: 'button', 'aria-label': (r1966 ? r1966.rotulo : '') }, svg);
  nodo('rect', { x: 8, y: HZ + 26, width: 112, height: 22, rx: 11, class: 'wk-picos__fondo' }, picosBtn);
  const pt = nodo('text', { x: 64, y: HZ + 41.5, class: 'wk-picos__t' }, picosBtn);
  pt.textContent = (inf.picosBoton || 'peaks') + ' ▸';

  // ---------------- llegadas: anillos vacios y puntos con su tallo.
  // SIN linea entre puntos: la tabla no es anual y unirlos seria interpolar
  // (escenaDatos.subida.nota). Cada punto es una piruleta sobre su anio.
  const gLleg = nodo('g', { class: 'wk-llegadas' }, svg);
  (subida.aniosEnLaTablaSinValor || []).forEach((a) => {
    nodo('circle', { cx: xa(a), cy: BASE, r: 3.6, class: 'wk-vacio' }, gLleg);
  });
  if (inf.sinDato) {
    // leyenda de los anillos, en el hueco libre antes de 1980
    const partes = String(inf.sinDato).split(', ');
    const lv = nodo('text', { x: 12, y: BASE - 30, class: 'wk-vacio__t' }, gLleg);
    partes.forEach((s, i) => {
      const ts = nodo('tspan', { x: 12, dy: i ? 15 : 0 }, lv);
      ts.textContent = s + (i < partes.length - 1 ? ',' : '');
    });
  }

  // posicion de cada rotulo (evita choques en el racimo 2019-2024)
  const lugarRotulo = { 1980: [0, -16, 'middle'], 2000: [0, -16, 'middle'], 2019: [-10, -2, 'end'], 2020: [0, 24, 'middle'], 2024: [0, 26, 'middle'] };
  const ptsG = puntos.map((p) => {
    const g = nodo('g', { class: 'wk-punto', tabindex: '0', role: 'button', 'aria-label': `${p.anio}: ${fmt(p.valor)} ${subida.unidad || ''}` }, gLleg);
    const x = xa(p.anio), y = yv(p.valor);
    nodo('line', { x1: x, x2: x, y1: y, y2: BASE, class: 'wk-punto__tallo' }, g);
    nodo('circle', { cx: x, cy: y, r: 13, class: 'wk-punto__halo' }, g);
    nodo('circle', { cx: x, cy: y, r: 6.5, class: 'wk-punto__disco' }, g);
    const [dx, dy, ancla] = lugarRotulo[p.anio] || [0, -16, 'middle'];
    const t = nodo('text', { x: x + dx, y: y + dy, 'text-anchor': ancla, class: 'wk-punto__t' }, g);
    t.textContent = fmt(p.valor);
    const e = nodo('text', { x: x + dx, y: y + dy + (dy < 0 ? -15 : 14), 'text-anchor': ancla, class: 'wk-punto__e' }, g);
    e.textContent = p.etiqueta ? `${p.anio}, ${p.etiqueta}` : String(p.anio);
    return { p, g };
  });

  // capa de motores (sobre las llegadas, bajo las canas)
  const capaMotor = nodo('g', { class: 'wk-capa-motor' }, svg);

  // ---------------- canas: el abanico y los tallos
  const gHilos = nodo('g', { class: 'wk-hilos' }, svg);
  const gCanas = nodo('g', { class: 'wk-canas' }, svg);
  const n = cierres.length;
  const S0 = 92, S1 = W - 150;
  const paso = n > 1 ? (S1 - S0) / (n - 1) : 0;
  const canas = cierres.map((c, i) => {
    const sx = S0 + paso * i;
    const fx = xa(c.t);
    const hilo = nodo('path', {
      d: `M${fx.toFixed(1)} ${HZ + 1} C ${fx.toFixed(1)} ${HZ + 40}, ${sx.toFixed(1)} ${PIE_CANA - ALTO_CANA - 50}, ${sx.toFixed(1)} ${PIE_CANA - ALTO_CANA - 10}`,
      class: `wk-hilo wk-isla--${c.isla}`
    }, gHilos);
    nodo('circle', { cx: fx, cy: HZ, r: 3.2, class: `wk-hilo__pie wk-isla--${c.isla}` }, gHilos);

    const ub = nodo('g', { transform: `translate(${sx.toFixed(1)} ${PIE_CANA})` }, gCanas);
    const g = nodo('g', {
      class: `wk-cana wk-isla--${c.isla}${c.destacar ? ' wk-cana--destacada' : ''}`,
      tabindex: '0', role: 'button', 'aria-label': `${c.fecha}, ${c.quien}, ${c.lugar}: ${c.que}`
    }, ub);
    nodo('rect', { x: -38, y: -ALTO_CANA - 34, width: 76, height: ALTO_CANA + 84, rx: 12, class: 'wk-cana__zona' }, g);
    // la parte alta, que se corta
    const alto = nodo('g', { class: 'wk-cana__alto' }, g);
    const seg = ALTO_CANA / 4;
    const curva = (i % 2 ? 1 : -1) * 3;
    for (let k = 1; k < 4; k++) {
      const y0 = -seg * (k + 1), off = curva * k * 0.6;
      nodo('rect', { x: -4.5 + off, y: y0 + 1, width: 9, height: seg - 2, rx: 4, class: 'wk-cana__tallo' }, alto);
      nodo('line', { x1: -6 + off, x2: 6 + off, y1: y0 + seg, y2: y0 + seg, class: 'wk-cana__nudo' }, alto);
    }
    const lado = i % 2 ? 1 : -1;
    nodo('path', { d: `M${curva} ${-seg * 2} q ${22 * lado} -10 ${30 * lado} 18`, class: 'wk-cana__hoja' }, alto);
    nodo('path', { d: `M${curva * 1.4} ${-seg * 3} q ${-24 * lado} -14 ${-30 * lado} 14`, class: 'wk-cana__hoja' }, alto);
    nodo('path', { d: `M${curva * 1.8} ${-ALTO_CANA + 2} q ${6 * lado} -26 ${22 * lado} -30 M${curva * 1.8} ${-ALTO_CANA + 2} q ${-8 * lado} -22 ${-18 * lado} -24`, class: 'wk-cana__hoja wk-cana__hoja--punta' }, alto);
    // el tocon, que queda
    nodo('rect', { x: -4.5, y: -seg + 1, width: 9, height: seg - 1, rx: 3, class: 'wk-cana__tallo wk-cana__tocon' }, g);
    nodo('path', { d: `M-7 ${-seg + 4} L7 ${-seg - 2}`, class: 'wk-cana__corte' }, g);
    // la etiqueta de isla y la fecha
    nodo('circle', { cx: 0, cy: 6, r: 6, class: 'wk-cana__isla' }, g);
    const ta = nodo('text', { x: 0, y: 30, class: 'wk-cana__anio' }, g);
    ta.textContent = String(Math.floor(c.t));
    const tl = nodo('text', { x: 0, y: 45, class: 'wk-cana__lugar' }, g);
    tl.textContent = String(c.lugar).split(',')[0];
    if (c.destacar) {
      nodo('path', { d: 'M0 -' + (ALTO_CANA + 20) + ' l5 -8 l-5 -8 l-5 8 z', class: 'wk-cana__estrella' }, g);
    }
    return { c, g, hilo, mini: minis[i] };
  });

  // ---------------- el cursor: un sol sobre el horizonte
  const cursor = nodo('g', { class: 'wk-cursor' }, svg);
  const cLinea = nodo('line', { x1: 0, x2: 0, y1: 22, y2: HZ, class: 'wk-cursor__linea' }, cursor);
  const cSol = nodo('g', {
    class: 'wk-cursor__sol', tabindex: '0', role: 'slider',
    'aria-valuemin': A0, 'aria-valuemax': A1, 'aria-valuenow': A0, 'aria-label': 'Year'
  }, cursor);
  const rayos = nodo('g', { class: 'wk-cursor__rayos' }, cSol);
  for (let k = 0; k < 12; k++) {
    const a = k * Math.PI / 6;
    nodo('line', { x1: Math.cos(a) * 17, y1: Math.sin(a) * 17, x2: Math.cos(a) * 23, y2: Math.sin(a) * 23 }, rayos);
  }
  nodo('circle', { cx: 0, cy: 0, r: 13, class: 'wk-cursor__disco' }, cSol);
  nodo('path', { d: 'M-5 -3 l-3 3 l3 3 M5 -3 l3 3 l-3 3', class: 'wk-cursor__flechas' }, cSol);

  // ---------------------------------------------------------------- estado
  let anio = A0;
  let tocado = false;
  let motor = null;
  let fijada = null;
  let muerto = false;

  function ponerAnio(a, anunciar) {
    anio = Math.max(A0, Math.min(A1, a));
    const x = xa(anio);
    cLinea.setAttribute('x1', x); cLinea.setAttribute('x2', x);
    cSol.setAttribute('transform', `translate(${x.toFixed(2)} ${HZ})`);
    cSol.setAttribute('aria-valuenow', Math.floor(anio));
    cSol.setAttribute('aria-valuetext', String(Math.floor(anio)));
    relojAnio.textContent = Math.floor(anio);

    let cortadas = 0;
    canas.forEach((k) => {
      const hecho = anio >= k.c.t;
      if (hecho) cortadas++;
      k.g.classList.toggle('esta-cortada', hecho);
      k.hilo.classList.toggle('esta-cortada', hecho);
      if (k.mini) k.mini.classList.toggle('esta-cortada', hecho);
    });
    nSalidas.textContent = cortadas;

    let ultimo = null;
    ptsG.forEach((k) => {
      const ok = anio >= k.p.anio;
      k.g.classList.toggle('esta-visto', ok);
      if (ok) ultimo = k.p;
    });
    nLlegadas.textContent = ultimo ? fmt(ultimo.valor) : '-';
    llegadasAnio.textContent = ultimo ? `(${ultimo.anio})` : '';
    if (anunciar) ctx.anuncia && ctx.anuncia(`${Math.floor(anio)}: ${cortadas} of ${n} ${inf.salidas || 'exits'}`);
  }

  // ---------------- nota flotante
  function mostrarNota(html, ancla, fijar) {
    nota.innerHTML = html;
    nota.hidden = false;
    const rm = marco.getBoundingClientRect();
    const ra = ancla.getBoundingClientRect();
    const nw = nota.offsetWidth, nh = nota.offsetHeight;
    let x = ra.left + ra.width / 2 - rm.left - nw / 2;
    x = Math.max(4, Math.min(rm.width - nw - 4, x));
    let y = ra.top - rm.top - nh - 10;
    if (y < 4) y = Math.min(rm.height - nh - 4, ra.bottom - rm.top + 10);
    nota.style.left = x + 'px';
    nota.style.top = Math.max(4, y) + 'px';
    nota.classList.toggle('es-fija', !!fijar);
  }
  function ocultarNota(forzar) {
    if (fijada && !forzar) return;
    nota.hidden = true;
  }

  function htmlCana(c) {
    let h = `<span class="wk-nota__fecha">${esc(c.fecha)}</span><b>${esc(c.quien)}</b><span class="wk-nota__lugar">${esc(c.lugar)}</span><span>${esc(c.que)}</span>`;
    if (anotLahaina && Math.floor(c.t) === anotLahaina.anio) h += `<em class="wk-nota__eco">${esc(anotLahaina.texto)}</em>`;
    return h;
  }
  function htmlPunto(p) {
    return `<span class="wk-nota__fecha">${p.anio}</span><b class="wk-nota__cifra">${fmt(p.valor)}</b><span>${esc(subida.unidad || '')}${p.etiqueta ? ', ' + esc(p.etiqueta) : ''}</span>`;
  }
  function htmlPicos() {
    const filas = (bajada.picos || []).map((p) => `<li><span class="wk-nota__fecha">${p.anio}</span> ${fmt(p.valor)} ${esc(p.unidad)}, <i>${esc(p.que)}</i></li>`).join('');
    return `<b>${esc(inf.picosTitulo || '')}</b><span>${esc(r1966 ? r1966.rotulo : '')}</span><ul class="wk-nota__lista">${filas}</ul>`;
  }

  function enlazarNota(elemento, fabricar) {
    const entrar = () => { if (!fijada) mostrarNota(fabricar(), elemento, false); };
    const salir = () => ocultarNota(false);
    const pulsar = (ev) => {
      ev.stopPropagation();
      if (fijada === elemento) { fijada = null; elemento.classList.remove('es-fija'); ocultarNota(true); return; }
      if (fijada) fijada.classList.remove('es-fija');
      fijada = elemento; elemento.classList.add('es-fija');
      mostrarNota(fabricar(), elemento, true);
      ctx.anuncia && ctx.anuncia(nota.textContent);
    };
    const tecla = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pulsar(ev); } };
    elemento.addEventListener('pointerenter', entrar);
    elemento.addEventListener('pointerleave', salir);
    elemento.addEventListener('focus', entrar);
    elemento.addEventListener('blur', salir);
    elemento.addEventListener('click', pulsar);
    elemento.addEventListener('keydown', tecla);
    oyentes.push(() => {
      elemento.removeEventListener('pointerenter', entrar);
      elemento.removeEventListener('pointerleave', salir);
      elemento.removeEventListener('focus', entrar);
      elemento.removeEventListener('blur', salir);
      elemento.removeEventListener('click', pulsar);
      elemento.removeEventListener('keydown', tecla);
    });
  }

  const oyentes = [];
  canas.forEach((k) => enlazarNota(k.g, () => htmlCana(k.c)));
  ptsG.forEach((k) => enlazarNota(k.g, () => htmlPunto(k.p)));
  enlazarNota(picosBtn, htmlPicos);

  const soltarFija = () => {
    if (fijada) { fijada.classList.remove('es-fija'); fijada = null; ocultarNota(true); }
  };
  raiz.addEventListener('click', soltarFija);
  oyentes.push(() => raiz.removeEventListener('click', soltarFija));

  // ---------------- arrastre del anio
  function anioDesdeEvento(ev) {
    const m = svg.getScreenCTM();
    if (!m) return anio;
    const pt = svg.createSVGPoint();
    pt.x = ev.clientX; pt.y = ev.clientY;
    const loc = pt.matrixTransform(m.inverse());
    return A0 + (loc.x - X0) / (X1 - X0) * (A1 - A0);
  }
  let arrastrando = false;
  const bajar = (ev) => {
    const m = svg.getScreenCTM();
    if (!m) return;
    const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
    const loc = pt.matrixTransform(m.inverse());
    // solo el cielo y el horizonte arrastran; el suelo es para tocar canas
    if (loc.y > HZ + 26 || ev.target.closest('.wk-punto')) return;
    arrastrando = true; tocado = true;
    raiz.classList.add('esta-arrastrando');
    try { svg.setPointerCapture(ev.pointerId); } catch {}
    ponerAnio(anioDesdeEvento(ev), false);
    ev.preventDefault();
  };
  const mover = (ev) => { if (arrastrando) ponerAnio(anioDesdeEvento(ev), false); };
  const subir = () => {
    if (!arrastrando) return;
    arrastrando = false;
    raiz.classList.remove('esta-arrastrando');
    ponerAnio(Math.round(anio * 4) / 4, true);
  };
  svg.addEventListener('pointerdown', bajar);
  svg.addEventListener('pointermove', mover);
  svg.addEventListener('pointerup', subir);
  svg.addEventListener('pointercancel', subir);
  const teclaSol = (ev) => {
    const mapa = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5 };
    if (ev.key in mapa) { tocado = true; ponerAnio(Math.floor(anio) + mapa[ev.key], true); ev.preventDefault(); }
    else if (ev.key === 'Home') { tocado = true; ponerAnio(A0, true); ev.preventDefault(); }
    else if (ev.key === 'End') { tocado = true; ponerAnio(A1, true); ev.preventDefault(); }
  };
  cSol.addEventListener('keydown', teclaSol);
  oyentes.push(() => {
    svg.removeEventListener('pointerdown', bajar);
    svg.removeEventListener('pointermove', mover);
    svg.removeEventListener('pointerup', subir);
    svg.removeEventListener('pointercancel', subir);
    cSol.removeEventListener('keydown', teclaSol);
  });

  // ---------------- motores: la idea secundaria sobre la misma lamina
  function pintarMotor(id) {
    capaMotor.innerHTML = '';
    raiz.dataset.motor = id || '';
    if (!id) return;
    const m = motores.find((x) => x.id === id);
    if (!m) return;
    if (id === 'capital-extranjero') {
      const [a, b] = String(m.periodo).split('-').map(Number);
      const g = nodo('g', { class: 'wk-m-capital' }, capaMotor);
      // texto en el hueco bajo los rotulos de 1980 y 2000, sin pisarlos
      const cx = (xa(a) + xa(b)) / 2;
      nodo('rect', { x: xa(a), y: 116, width: xa(b) - xa(a), height: HZ - 116, class: 'wk-m-capital__banda' }, g);
      nodo('path', { d: `M${xa(a)} 146 v-10 H${xa(b)} v10`, class: 'wk-m-capital__llave' }, g);
      const t = nodo('text', { x: cx, y: 130, class: 'wk-m-t wk-m-t--fuerte' }, g);
      t.textContent = m.dato;
      // la nota en dos lineas para no salirse de la banda
      const nt = String(inf.capitalNota || '');
      const corte = nt.indexOf(' in the ');
      const t2 = nodo('text', { x: cx, y: 164, class: 'wk-m-t' }, g);
      if (corte > 0) {
        const s1 = nodo('tspan', { x: cx, dy: 0 }, t2); s1.textContent = nt.slice(0, corte);
        const s2 = nodo('tspan', { x: cx, dy: 15 }, t2); s2.textContent = nt.slice(corte + 1);
      } else t2.textContent = nt;
      const t3 = nodo('text', { x: xa(1989), y: 206, class: 'wk-m-t wk-m-t--peq' }, g);
      t3.textContent = inf.capitalPico || '';
      nodo('line', { x1: xa(1989), x2: xa(1989), y1: 212, y2: HZ - 4, class: 'wk-m-capital__pico' }, g);
    } else if (id === 'militar') {
      const est = disputa.estimaciones || [];
      const ref = disputa.referencia;
      const filas = est.map((e) => ({
        rot: ((inf.disputaCorta || []).find((d) => d.id === e.id) || {}).corto || e.autor,
        v: e.valor, ref: false
      }));
      if (ref) filas.push({ rot: inf.mediaCorta || ref.rotulo, v: ref.valor, ref: true });
      const g = nodo('g', { class: 'wk-m-disputa' }, capaMotor);
      const px = 74, py = 70, ancho = 262, alto = 26 + filas.length * 26;
      nodo('rect', { x: px - 10, y: py - 22, width: ancho + 20, height: alto + 10, rx: 10, class: 'wk-m-disputa__papel' }, g);
      const tt = nodo('text', { x: px, y: py - 4, class: 'wk-m-t wk-m-t--fuerte wk-m-t--izq' }, g);
      tt.textContent = disputa.pregunta || '';
      const maxv = 12, x0b = px + 104, anchoB = ancho - 104 - 36;
      filas.forEach((f, i) => {
        const y = py + 14 + i * 26;
        const t = nodo('text', { x: x0b - 8, y: y + 5, class: 'wk-m-t wk-m-t--der' }, g);
        t.textContent = f.rot;
        const r = nodo('rect', { x: x0b, y: y - 7, width: 0, height: 14, rx: 3, class: f.ref ? 'wk-m-barra wk-m-barra--ref' : 'wk-m-barra' }, g);
        const w = anchoB * f.v / maxv;
        if (ctx.reducido) r.setAttribute('width', w.toFixed(1));
        else requestAnimationFrame(() => { if (!muerto) r.setAttribute('width', w.toFixed(1)); });
        const tv = nodo('text', { x: x0b + w + 6, y: y + 5, class: 'wk-m-t wk-m-t--izq wk-m-t--fuerte' }, g);
        tv.textContent = f.v + '%';
      });
    } else if (id === 'turismo') {
      const g = nodo('g', { class: 'wk-m-turismo' }, capaMotor);
      const t = nodo('text', { x: xa(1966) + 10, y: 84, class: 'wk-m-t wk-m-t--fuerte wk-m-t--izq' }, g);
      t.textContent = m.dato;
      const t2 = nodo('text', { x: xa(1966) + 10, y: 102, class: 'wk-m-t wk-m-t--izq' }, g);
      t2.textContent = m.periodo;
    }
  }
  const fichas = Array.from(el.querySelectorAll('.wk-ficha'));
  const pulsarFicha = (ev) => {
    ev.stopPropagation();
    const id = ev.currentTarget.dataset.motor;
    motor = motor === id ? null : id;
    fichas.forEach((f) => f.setAttribute('aria-pressed', String(f.dataset.motor === motor)));
    pintarMotor(motor);
    if (motor === 'turismo') { tocado = true; ponerAnio(A1, true); }
    const m = motores.find((x) => x.id === motor);
    if (m && ctx.anuncia) ctx.anuncia(`${m.rotulo}, ${m.periodo}: ${m.dato}`);
  };
  fichas.forEach((f) => f.addEventListener('click', pulsarFicha));
  oyentes.push(() => fichas.forEach((f) => f.removeEventListener('click', pulsarFicha)));

  // ---------------------------------------------------------------- entrada
  ponerAnio(ctx.reducido ? A1 : A0, false);
  if (ctx.reducido) raiz.classList.add('es-reducido');
  if (ctx.alProgreso) {
    ctx.alProgreso((p) => {
      if (muerto) return;
      if (p <= 0) { tocado = false; }
      if (tocado) return;
      raiz.classList.toggle('esta-entrando', p < 1);
      ponerAnio(A0 + (A1 - A0) * suave(Math.max(0, Math.min(1, p))), false);
    });
  }

  return {
    destruir() {
      muerto = true;
      oyentes.forEach((f) => { try { f(); } catch {} });
      el.innerHTML = '';
    }
  };
}
