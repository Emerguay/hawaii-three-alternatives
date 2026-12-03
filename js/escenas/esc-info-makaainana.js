// =============================================================================
// js/escenas/esc-info-makaainana.js  ·  infografia compacta del capitulo 03 (dic-2026)
// -----------------------------------------------------------------------------
// Idea principal: una mayoria sin mayoria. La misma poblacion leida con dos
// preguntas. Una tira apilada (race alone, suma 100) que, al cambiar la
// pregunta, se deshace en tres filas que se desbordan mas alla del 100 %
// (alone or in combination), con la suma propia rotulada como nuestra.
// Secundaria: "alrededor de la gente", tres lentes en pestanas:
//   cambio    el intercambio diario (fuera al continente, dentro del extranjero)
//   visita    6,8 llegadas por residente (division propia) y turismo por condado
//   despensa  la bodega del barco 85-90 % y el hilo de la cifra hasta 2004-05
// Todo dato sale de datos.escenaDatos; los rotulos, de datos.info.
// Sustituye a la escena larga esc-makaainana.js (escena 'retrato').
// =============================================================================

export const meta = { id: 'info-makaainana' };

const SVGNS = 'http://www.w3.org/2000/svg';
const MAXX = 130;                               // eje horizontal: 0..130 %

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n1 = (v) => Number(v).toFixed(1);
const n2 = (v) => Number(v).toFixed(2);
const miles = (v) => Number(v).toLocaleString('en-US');
const firmado = (v, d) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d);
const X = (v) => (v / MAXX) * 100;

// colores de texto legibles sobre cada relleno de isla
const TEXTO_CLARO = { 'isla-maui': 1, 'isla-hawaii': 1, 'isla-kauai': 1, 'isla-molokai': 1, 'isla-kahoolawe': 1 };

export function montar(el, datos, ctx) {
  const ed = datos.escenaDatos || {};
  const inf = datos.info || {};
  const w = ed.waffle;
  const am = w.avisoMetodo;
  const mig = ed.migracion;
  const tur = ed.turismo;
  const pu = ed.puerto;
  const cortos = inf.cortos || {};
  const quitar = [];

  // --- grupos: alone y, si existe, alone or in combination --------------------
  const grupos = w.hawaii.map((g) => {
    const par = am.pares.find((p) => g.etiqueta.indexOf(p.etiqueta) === 0);
    const tok = g.color.replace(/^--/, '');
    return { ...g, tok, comb: par ? par.combinacion : null, resaltar: !!(par && par.resaltar) };
  });
  let acum = 0;
  grupos.forEach((g) => { g.x0 = acum; acum += g.pct; });
  const conComb = grupos.filter((g) => g.comb != null);
  const sumaComb = conComb.reduce((s, g) => s + g.comb, 0);
  const filas = {};
  conComb.forEach((g, i) => { filas[g.id] = i; });

  // --- lectura de cada grupo (texto del lector) --------------------------------
  const condMayor = (grupoEtq) => (w.porCondado || []).find((c) => c.grupoMayor === grupoEtq);
  function lectura(g) {
    const partes = [`<b>${esc(g.etiqueta.replace(/ alone$/, ''))}</b>`];
    if (g.comb != null) {
      partes.push(`alone <em>${n1(g.pct)}%</em> → in combination <em>${n1(g.comb)}%</em>`);
    } else if (g.id === w.comparacionEeuu.id) {
      partes.push(`<em>${n1(g.pct)}%</em>, ${esc(w.comparacionEeuu.literal)} (${n1(w.comparacionEeuu.pct)}%)`);
    } else {
      partes.push(`<em>${n1(g.pct)}%</em> ${esc(inf.sinCombinacion)}`);
    }
    const c = condMayor(g.etiqueta);
    if (c) partes.push(`largest group in ${esc(c.condado)}${c.condado === 'Hawaiʻi' ? ' County' : ''}, ${n1(c.pct)}%`);
    if (g.resaltar && am.enHawaii2020) {
      const h = am.enHawaii2020;
      partes.push(`2020, Native Hawaiian: ${miles(h.sola)} alone, ${miles(h.combinacion)} in combination`);
    }
    return partes.join(' · ');
  }

  // --- DOM ------------------------------------------------------------------
  const pregs = inf.preguntas || [];
  const segHTML = grupos.map((g) => {
    const claro = TEXTO_CLARO[g.tok] ? ' mk-seg--claro' : '';
    const nomTira = g.id === 'nhpi' ? (cortos.nhpiTira || cortos.nhpi) : cortos[g.id];
    return `<button type="button" class="mk-seg mk-seg--${g.id}${claro}${g.resaltar ? ' mk-seg--clave' : ''}" data-id="${g.id}"
        style="--c:var(--${g.tok});--cd:var(--${g.tok}-d);--ct:var(--${g.tok}-t)"
        aria-label="${esc(g.etiqueta)} ${n1(g.pct)}%${g.comb != null ? `, ${n1(g.comb)}% in combination` : ''}">
        <span class="mk-seg__cuerpo"><span class="mk-seg__extra"></span></span>
        <span class="mk-seg__val">${n1(g.pct)}%</span>
        <span class="mk-seg__nom">${esc(nomTira)}</span>
        ${g.comb != null ? `<span class="mk-seg__rot"><b>${n1(g.comb)}%</b> ${esc(cortos[g.id])} <small>alone ${n1(g.pct)}</small></span>` : ''}
      </button>`;
  }).join('');
  const sumaHTML = conComb.map((g) =>
    `<span class="mk-suma__p" style="--c:var(--${g.tok});--cd:var(--${g.tok}-d)" data-x="${g.id}"></span>`).join('');
  const multi = grupos.find((g) => g.id === w.comparacionEeuu.id);
  const menudos = grupos.filter((g) => g.pct < 5).map((g) => `${esc(cortos[g.id])} <b>${n1(g.pct)}%</b>`).join('<br>');

  const pest = inf.pestanas || [];
  el.innerHTML = `
  <div class="info info--makaainana" data-modo="sola">
    <header class="info__cabeza">
      <h2 class="info__titulo">${esc(inf.titulo || w.titulo)}</h2>
      <p class="info__lema">${esc(inf.lema)}</p>
    </header>
    <div class="info__lienzo">
      <div class="mk">
        <section class="mk-pueblo" aria-label="${esc(inf.titulo)}">
          <div class="mk-pregunta" role="group" aria-label="Which question">
            <span class="mk-pregunta__ask">Ask</span>
            ${pregs.map((p, i) => `<button type="button" class="mk-q${i === 0 ? ' mk-q--on' : ' mk-q--invita'}" data-q="${p.id}" aria-pressed="${i === 0}">
              <span>${esc(p.rotulo)}</span><small>${esc(p.sub)}</small></button>`).join('')}
            <span class="mk-pregunta__fecha">${esc(w.fecha)}</span>
          </div>
          <p class="mk-nota" aria-live="polite"></p>
          <div class="mk-pista">
            <div class="mk-cien" style="left:${X(100)}%"><span>${esc(inf.cien)}</span></div>
            <div class="mk-menudos" style="left:${X(100)}%">${menudos}</div>
            <div class="mk-eeuu" style="--x:${X(multi.x0)}%;--w:${X(w.comparacionEeuu.pct)}%">
              <span class="mk-eeuu__barra"></span>
              <span class="mk-eeuu__rot">${esc(inf.eeuu)} <b>${n1(w.comparacionEeuu.pct)}%</b></span>
            </div>
            ${segHTML}
            <div class="mk-suma">${sumaHTML}<span class="mk-suma__rot">${esc((inf.suma || '').replace('{v}', n1(sumaComb)))}</span></div>
          </div>
          <div class="mk-eje">${[0, 25, 50, 75, 100, 125].map((t) => `<span style="left:${X(t)}%">${t}</span>`).join('')}</div>
        </section>

        <section class="mk-alrededor" aria-label="${esc(inf.alrededor)}">
          <div class="mk-tabs" role="tablist">
            <span class="mk-tabs__kick">${esc(inf.alrededor)}</span>
            ${pest.map((p, i) => `<button type="button" role="tab" class="mk-tab${i === 0 ? ' mk-tab--on' : ''}" data-t="${p.id}" aria-selected="${i === 0}">
              ${esc(p.rotulo)} <small>${esc(p.sub)}</small></button>`).join('')}
          </div>
          <div class="mk-escenario"></div>
          <p class="mk-leyenda" aria-live="polite"></p>
        </section>
      </div>
    </div>
    <p class="info__pie">${esc(inf.pie)}</p>
  </div>`;

  const raiz = el.querySelector('.info--makaainana');
  if (ctx.reducido) raiz.classList.add('info--quieta');
  const pista = raiz.querySelector('.mk-pista');
  const nota = raiz.querySelector('.mk-nota');
  const segs = [...raiz.querySelectorAll('.mk-seg')];
  const partesSuma = [...raiz.querySelectorAll('.mk-suma__p')];
  const qs = [...raiz.querySelectorAll('.mk-q')];

  // --- geometria de los dos modos ---------------------------------------------
  let modo = 'sola';
  function colocar() {
    raiz.dataset.modo = modo;
    segs.forEach((s, i) => {
      const g = grupos.find((k) => k.id === s.dataset.id);
      if (modo === 'sola') {
        s.style.left = X(g.x0) + '%';
        s.style.width = X(g.pct) + '%';
        s.style.top = '24%';
        s.style.height = '30%';
        s.style.setProperty('--f', '100%');
        s.style.transitionDelay = (i * 40) + 'ms';
        s.classList.remove('mk-seg--fuera');
      } else if (g.comb != null) {
        const f = filas[g.id];
        s.style.left = '0%';
        s.style.width = X(g.comb) + '%';
        s.style.top = (3 + f * 21) + '%';
        s.style.height = '15%';
        s.style.setProperty('--f', (g.pct / g.comb * 100) + '%');
        s.style.transitionDelay = (f * 90) + 'ms';
        s.classList.remove('mk-seg--fuera');
      } else {
        // los que no tienen cifra combinada: se disuelven en su sitio
        s.style.left = X(g.x0 + g.pct / 2) + '%';
        s.style.width = '0%';
        s.style.transitionDelay = '0ms';
        s.classList.add('mk-seg--fuera');
      }
    });
    let a = 0;
    partesSuma.forEach((p) => {
      const g = grupos.find((k) => k.id === p.dataset.x);
      p.style.left = X(a) + '%';
      p.style.width = X(g.comb) + '%';
      a += g.comb;
    });
    nota.innerHTML = esc(modo === 'sola' ? inf.notaSola : inf.notaCombinacion);
    qs.forEach((b) => {
      const on = b.dataset.q === modo;
      b.classList.toggle('mk-q--on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }
  colocar();

  function cambiarModo(m) {
    if (m === modo) return;
    modo = m;
    qs.forEach((b) => b.classList.remove('mk-q--invita'));
    colocar();
    const p = pregs.find((k) => k.id === m);
    ctx.anuncia && ctx.anuncia(`${p ? p.rotulo : m}. ${m === 'sola' ? inf.notaSola : inf.notaCombinacion}`);
  }
  qs.forEach((b) => {
    const fn = () => cambiarModo(b.dataset.q);
    b.addEventListener('click', fn);
    quitar.push(() => b.removeEventListener('click', fn));
  });

  // lectura al pasar o enfocar una banda
  segs.forEach((s) => {
    const g = grupos.find((k) => k.id === s.dataset.id);
    const ver = () => { nota.innerHTML = lectura(g); raiz.classList.add('mk--leyendo'); s.classList.add('mk-seg--foco'); };
    const dejar = () => { nota.innerHTML = esc(modo === 'sola' ? inf.notaSola : inf.notaCombinacion); raiz.classList.remove('mk--leyendo'); s.classList.remove('mk-seg--foco'); };
    const clic = () => { if (modo === 'sola' && g.comb != null) cambiarModo('combinacion'); else ver(); };
    s.addEventListener('pointerenter', ver);
    s.addEventListener('pointerleave', dejar);
    s.addEventListener('focus', ver);
    s.addEventListener('blur', dejar);
    s.addEventListener('click', clic);
    quitar.push(() => {
      s.removeEventListener('pointerenter', ver); s.removeEventListener('pointerleave', dejar);
      s.removeEventListener('focus', ver); s.removeEventListener('blur', dejar); s.removeEventListener('click', clic);
    });
  });

  // --- entrada: la tira se pinta de izquierda a derecha ------------------------
  ctx.alProgreso && ctx.alProgreso((p) => {
    const e = 1 - Math.pow(1 - Math.min(1, p / 0.7), 3);
    pista.style.clipPath = e >= 1 ? '' : `inset(-40px ${((1 - e) * 100).toFixed(2)}% -40px 0)`;
  });

  // ===========================================================================
  //   LA SECUNDARIA: tres lentes en pestanas
  // ===========================================================================
  const escenario = raiz.querySelector('.mk-escenario');
  const leyenda = raiz.querySelector('.mk-leyenda');
  const tabs = [...raiz.querySelectorAll('.mk-tab')];
  let quitarRaf = null;

  function svg(vb) {
    return `<svg class="mk-svg" viewBox="${vb}" preserveAspectRatio="xMidYMid meet" aria-hidden="false" role="img">`;
  }

  // forma pintada de una isla (Maui, la isla del capitulo), centrada en 0,0
  const ISLA = 'M-58,-6 C-60,-22 -44,-34 -28,-30 C-18,-27 -14,-16 -6,-14 C2,-12 4,-30 22,-33 C44,-37 62,-22 60,-4 C58,14 40,30 18,28 C4,27 -2,14 -12,16 C-24,18 -30,30 -44,24 C-56,19 -57,8 -58,-6 Z';

  // --- lente 1: el intercambio diario -----------------------------------------
  function lenteCambio() {
    const d = mig.porDia;
    const t = inf.cambio || {};
    const cx = 380, cy = 98;
    const anchoIn = d.internacional * 0.85, anchoOut = Math.abs(d.domestica) * 0.85;
    escenario.innerHTML = svg('0 0 760 172') + `
      <defs>
        <linearGradient id="mk-gin" x1="0" x2="1"><stop offset="0" stop-color="var(--isla-molokai-d)" stop-opacity="0"/><stop offset="1" stop-color="var(--isla-molokai-d)" stop-opacity=".85"/></linearGradient>
        <linearGradient id="mk-gout" x1="0" x2="1"><stop offset="0" stop-color="var(--isla-kahoolawe-d)" stop-opacity=".85"/><stop offset="1" stop-color="var(--isla-kahoolawe-d)" stop-opacity="0"/></linearGradient>
      </defs>
      <g class="mk-mar">${[0, 1, 2].map((k) => `<path d="M20 ${156 + k * 6} q 30 -6 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0 t 60 0" />`).join('')}</g>
      <path class="mk-carril" fill="url(#mk-gin)" d="M30 ${cy - anchoIn / 2} L ${cx - 78} ${cy - anchoIn / 2} L ${cx - 60} ${cy} L ${cx - 78} ${cy + anchoIn / 2} L 30 ${cy + anchoIn / 2} Z"/>
      <path class="mk-carril" fill="url(#mk-gout)" d="M${cx + 60} ${cy - anchoOut / 2} L 712 ${cy - anchoOut / 2} L 730 ${cy} L 712 ${cy + anchoOut / 2} L ${cx + 60} ${cy + anchoOut / 2} Z"/>
      <g class="mk-puntos"></g>
      <g transform="translate(${cx} ${cy})"><g class="mk-isla"><path d="${ISLA}" /><path class="mk-isla__alto" d="${ISLA}" transform="translate(-4 -2) scale(.58)"/></g></g>
      <text class="mk-t-kick" x="34" y="26">${esc(t.dentro)}</text>
      <text class="mk-t-big mk-t-in" x="34" y="56">${firmado(d.internacional, 2)}</text>
      <text class="mk-t-kick" x="726" y="26" text-anchor="end">${esc(t.fuera)}</text>
      <text class="mk-t-big mk-t-out" x="726" y="56" text-anchor="end">${firmado(d.domestica, 2)}</text>
      <text class="mk-t-neto" x="${cx}" y="40" text-anchor="middle">${firmado(d.cambioTotal, 2)}</text>
      <text class="mk-t-sub" x="${cx}" y="54" text-anchor="middle">${esc(t.neto)}</text>
      <text class="mk-t-sub" x="${cx}" y="146" text-anchor="middle">${firmado(d.natural, 2)} ${esc(t.natural)} · ${n2(d.nacimientos)} ${esc(t.nacen)}, ${n2(d.defunciones)} ${esc(t.mueren)}</text>
    </svg>`;
    leyenda.textContent = t.lema || '';

    // particulas: 13 entran por el oeste, 10 salen al este (proporcion 32,58 : 25,54)
    const g = escenario.querySelector('.mk-puntos');
    const nIn = 13, nOut = Math.round(nIn * Math.abs(d.domestica) / d.internacional);
    const ps = [];
    for (let i = 0; i < nIn; i++) ps.push({ dir: 1, f: i / nIn, y: (i * 37 % 11 - 5) / 5 });
    for (let i = 0; i < nOut; i++) ps.push({ dir: -1, f: i / nOut, y: (i * 53 % 11 - 5) / 5 });
    ps.forEach((p) => {
      const c = document.createElementNS(SVGNS, 'circle');
      c.setAttribute('r', '3.6');
      c.setAttribute('class', p.dir > 0 ? 'mk-p mk-p--in' : 'mk-p mk-p--out');
      g.appendChild(c);
      p.el = c;
    });
    let tiempo = 0;
    function pintar() {
      ps.forEach((p) => {
        const f = (p.f + tiempo) % 1;
        let x, y, op;
        if (p.dir > 0) { x = 34 + f * (cx - 100 - 34); y = cy + p.y * anchoIn * 0.32 + Math.sin(f * 9 + p.y * 3) * 2; }
        else { x = cx + 66 + f * (722 - cx - 66); y = cy + p.y * anchoOut * 0.32 + Math.sin(f * 9 + p.y * 3) * 2; }
        op = Math.min(1, f * 6, (1 - f) * 6);
        p.el.setAttribute('cx', x.toFixed(1));
        p.el.setAttribute('cy', y.toFixed(1));
        p.el.setAttribute('opacity', op.toFixed(2));
      });
    }
    pintar();
    if (!ctx.reducido && ctx.raf) {
      quitarRaf = ctx.raf((dt) => { tiempo += Math.min(dt || 16, 60) / 7000; pintar(); });
    }
  }

  // --- lente 2: visitantes por residente y turismo por condado ----------------
  function lenteVisita() {
    const t = inf.visita || {};
    const r = tur.ratioPropio;
    const pob = (mig.poblacion || []).find((p) => p.fecha === '1 July 2024');
    const entero = Math.floor(r.valor), resto = r.valor - entero;
    const glifo = (x, cls, clip, k) => `<g class="mk-gl ${cls}" ${clip ? `clip-path="url(#${clip})"` : ''} style="--k:${k || 0}">
        <circle cx="${x}" cy="76" r="9"/><path d="M${x - 13} 116 q 0 -26 13 -26 q 13 0 13 26 z"/></g>`;
    let gls = '';
    const x0 = 128, paso = 33;
    for (let i = 0; i < Math.ceil(r.valor); i++) {
      const x = x0 + i * paso;
      if (i === entero) gls += glifo(x, 'mk-gl--fantasma', null, i);
      gls += glifo(x, 'mk-gl--vis', i === entero ? 'mk-clip' : null, i);
    }
    const xClip = x0 + entero * paso - 13;
    const maxP = 40, base = 128, alto = 92;
    const bx0 = 468, bpaso = 66;
    const barras = tur.barras.map((b, i) => {
      const h = b.pct / maxP * alto, x = bx0 + i * bpaso;
      const tok = b.color.replace(/^--/, '');
      return `<g class="mk-cond" tabindex="0" style="--c:var(--${tok});--ct:var(--${tok}-t);--k:${i}">
        <rect class="mk-cond__barra" x="${x}" y="${base - h}" width="36" height="${h}" rx="5"/>
        <text class="mk-cond__val" x="${x + 18}" y="${base - h - 6}" text-anchor="middle">${n1(b.pct)}%</text>
        <text class="mk-cond__nom" x="${x + 18}" y="${base + 15}" text-anchor="middle">${esc(b.etiqueta.replace(/ \(.*\)$/, ''))}</text></g>`;
    }).join('');
    const yEst = base - tur.lineaEstatal.pct / maxP * alto;
    escenario.innerHTML = svg('0 0 760 172') + `
      <defs><clipPath id="mk-clip"><rect x="${xClip}" y="50" width="${(resto * 26).toFixed(1)}" height="80"/></clipPath></defs>
      <text class="mk-t-big mk-t-vis" x="${x0 - 14}" y="44">${n1(r.valor)}</text>
      <text class="mk-t-kick" x="${x0 + 44}" y="44">${esc(t.llegadas)}</text>
      <circle class="mk-aura" cx="52" cy="94" r="34"/>
      ${glifo(52, 'mk-gl--res', null, 0)}
      <text class="mk-t-sub" x="52" y="144" text-anchor="middle">${esc(t.residente)}</text>
      <line class="mk-sep mk-sep--punto" x1="${x0 - 34}" y1="60" x2="${x0 - 34}" y2="124"/>
      ${gls}
      <line class="mk-sep" x1="430" y1="14" x2="430" y2="150"/>
      <text class="mk-t-kick" x="${bx0 - 6}" y="20">${esc(t.condados)}</text>
      <line class="mk-est" x1="${bx0 - 8}" y1="${yEst}" x2="${bx0 + 4 * bpaso - 22}" y2="${yEst}"/>
      <text class="mk-est__rot" x="${bx0 + 4 * bpaso - 18}" y="${yEst + 4}">${esc(t.estado)} ${n1(tur.lineaEstatal.pct)}%</text>
      ${barras}
      <line class="mk-base" x1="${bx0 - 8}" y1="${base}" x2="${bx0 + 4 * bpaso - 22}" y2="${base}"/>
    </svg>`;
    leyenda.textContent = `${(t.calculo || '').replace('{a}', miles(tur.llegadas.total)).replace('{r}', miles(pob ? pob.valor : 0))}. ${tur.pie}`;
  }

  // --- lente 3: la despensa en barco y el hilo de la cifra -------------------
  function lenteDespensa() {
    const t = inf.despensa || {};
    const dn = pu.donut;
    const gen = pu.genealogia;
    const academico = gen.find((g) => g.paso === 3);
    const pct88 = parseFloat((academico.texto.match(/(\d+(?:\.\d+)?)%/) || [])[1]);   // 88.4, del propio texto
    const bx = 34, bw = 300, by = 62, bh = 30;
    const P = (v) => bx + v / 100 * bw;
    // el hilo: estaciones en orden de anio, espaciado ordinal (los anios van rotulados)
    const tx0 = 440, tx1 = 724;
    const est = [
      { anio: 2004.5, rot: '2004–05', txt: pu.conclusion, k: 'raiz' },
      ...gen.map((g) => ({ anio: g.anio, rot: String(g.anio), g, k: 'g' + g.paso }))
    ].sort((a, b) => a.anio - b.anio);
    const yv = (i) => 100 + (i % 2 ? -26 : 0);
    const pts = est.map((e, i) => [tx0 + i * (tx1 - tx0) / (est.length - 1), yv(i)]);
    let dHilo = `M ${pts[pts.length - 1][0]} ${pts[pts.length - 1][1]}`;
    for (let i = pts.length - 2; i >= 0; i--) {
      const [x, y] = pts[i], [xp, yp] = pts[i + 1];
      dHilo += ` C ${xp - 14} ${yp + 18}, ${x + 14} ${y + 18}, ${x} ${y}`;
    }
    escenario.innerHTML = svg('0 0 760 172') + `
      <defs>
        <pattern id="mk-cajas" width="14" height="10" patternUnits="userSpaceOnUse"><rect width="14" height="10" fill="var(--isla-kahoolawe)"/><path d="M0 0 H14 M7 0 V10 M0 5 H14" stroke="var(--isla-kahoolawe-t)" stroke-width="1" opacity=".55"/></pattern>
        <pattern id="mk-duda" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="var(--isla-kahoolawe-d)"/><rect width="3" height="6" fill="var(--isla-kahoolawe)"/></pattern>
      </defs>
      <g class="mk-mar">${[0, 1].map((k) => `<path d="M14 ${136 + k * 8} q 22 -6 44 0 t 44 0 t 44 0 t 44 0 t 44 0 t 44 0 t 44 0 t 44 0" />`).join('')}</g>
      <g class="mk-barco">
        <rect class="mk-puente" x="${bx - 12}" y="${by - 16}" width="10" height="${bh + 18}" rx="2"/>
        <rect class="mk-puente" x="${bx - 16}" y="${by - 20}" width="18" height="6" rx="2"/>
        <path class="mk-casco" d="M${bx - 22} ${by + bh + 2} L ${bx + bw + 26} ${by + bh + 2} L ${bx + bw + 6} ${by + bh + 34} L ${bx + 2} ${by + bh + 34} Z"/>
        <line class="mk-flot" x1="${bx - 14}" y1="${by + bh + 12}" x2="${bx + bw + 19}" y2="${by + bh + 12}"/>
        <rect x="${bx}" y="${by}" width="${P(dn.importadoMin) - bx}" height="${bh}" fill="url(#mk-cajas)" rx="2"/>
        <rect x="${P(dn.importadoMin)}" y="${by}" width="${P(dn.importadoMax) - P(dn.importadoMin)}" height="${bh}" fill="url(#mk-duda)"/>
        <rect class="mk-local" x="${P(dn.importadoMax)}" y="${by}" width="${bx + bw - P(dn.importadoMax)}" height="${bh}" rx="2"/>
        <line class="mk-tick88" x1="${P(pct88)}" y1="${by - 8}" x2="${P(pct88)}" y2="${by + bh + 6}"/>
        <text class="mk-t-mini" x="${P(pct88)}" y="${by - 11}" text-anchor="middle">${n1(pct88)}, 2010 data</text>
      </g>
      <text class="mk-t-big mk-t-imp" x="${bx}" y="32">${dn.importadoMin}–${dn.importadoMax}%</text>
      <text class="mk-t-kick" x="${bx + 136}" y="32">${esc(t.importado)}</text>
      <text class="mk-t-mini mk-t-local" x="${bx + bw - 2}" y="${by + bh + 25}" text-anchor="end">${esc(t.local)}</text>
      <text class="mk-t-kick" x="${tx0 - 10}" y="24">${esc(t.hilo)}</text>
      <path class="mk-hilo" d="${dHilo}" pathLength="1"/>
      <line class="mk-sep" x1="392" y1="14" x2="392" y2="150"/>
      ${est.map((e, i) => `<g class="mk-est-p${e.k === 'raiz' ? ' mk-est-p--raiz' : ''}" data-k="${e.k}" tabindex="0" role="button" aria-label="${esc(e.rot)}" style="--k:${i}">
        <circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="8"/>
        <text x="${pts[i][0]}" y="${pts[i][1] + (i % 2 ? -14 : 24)}" text-anchor="middle">${esc(e.rot)}</text></g>`).join('')}
    </svg>`;
    const leer = (k) => {
      const e = est.find((s) => s.k === k);
      escenario.querySelectorAll('.mk-est-p').forEach((n) => n.classList.toggle('mk-est-p--on', n.dataset.k === k));
      if (!e.g) { leyenda.innerHTML = `<b>${esc(e.rot)}, ${esc(t.gasto)}.</b> ${esc(e.txt)}`; return; }
      const g = e.g;
      const cuerpo = g.tipo === 'literal' ? `“${esc(g.texto)}”` : esc(g.texto);
      leyenda.innerHTML = `<b>${g.anio} · ${esc(g.quien)}.</b> ${cuerpo}${g.anexo ? ` <i>${esc(g.anexo)}</i>` : ''}`;
    };
    escenario.querySelectorAll('.mk-est-p').forEach((n) => {
      const fn = () => leer(n.dataset.k);
      const tecla = (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); fn(); } };
      n.addEventListener('click', fn);
      n.addEventListener('pointerenter', fn);
      n.addEventListener('keydown', tecla);
    });
    leyenda.innerHTML = `<b>${esc(t.lema)}</b> ${esc(pu.conclusion)}`;
  }

  const lentes = { cambio: lenteCambio, visita: lenteVisita, despensa: lenteDespensa };
  function abrir(id) {
    if (quitarRaf) { quitarRaf(); quitarRaf = null; }
    tabs.forEach((b) => {
      const on = b.dataset.t === id;
      b.classList.toggle('mk-tab--on', on);
      b.setAttribute('aria-selected', String(on));
    });
    escenario.dataset.lente = id;
    leyenda.dataset.lente = id;
    (lentes[id] || lenteCambio)();
  }
  tabs.forEach((b) => {
    const fn = () => { abrir(b.dataset.t); ctx.anuncia && ctx.anuncia(b.textContent.trim()); };
    b.addEventListener('click', fn);
    quitar.push(() => b.removeEventListener('click', fn));
  });
  abrir((pest[0] && pest[0].id) || 'cambio');

  return {
    destruir() {
      if (quitarRaf) quitarRaf();
      quitar.forEach((f) => f());
      el.innerHTML = '';
    }
  };
}
