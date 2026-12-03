// =============================================================================
// js/escenas/esc-info-wai.js  ·  infografia compacta del capitulo 08 (dic-2026)
// -----------------------------------------------------------------------------
// "The water taken". Un mapa pintado de Maui (papel, relieve, plataforma) con
// tres lugares y tres lecturas del agua tomada:
//   a · Na Wai ʻEha   cuatro cauces cortados por la zanja; una cronologia de
//                     cuatro fechas que cambia el mapa (2016 -> 2026). Sin
//                     caudales restituidos, a proposito.
//   b · East Maui     la zanja de la ladera norte cambia de grosor con el
//                     volumen elegido (94.45 / 41.72 / 31.5 mgd); aviso de
//                     parte litigante siempre visible.
//   c · Lahaina       la disputa como disputa: tres lecturas, cada una con
//                     su marca en el mapa, ninguna arbitra.
// Interacciones: pestanas y chinchetas del mapa, pasos de la cronologia,
// barras de volumen, lecturas de Lahaina, y pasar el raton por los cauces.
// La camara del mapa (viewBox) viaja de un lugar a otro.
// Todo texto visible sale de datos.info y datos.escenaDatos. Comentarios en
// espanol sin tildes; la ʻokina es U+02BB.
// =============================================================================

export const meta = { id: 'info-wai' };

// --- proyeccion: lon/lat -> unidades del lienzo ------------------------------
const LON0 = -156.74;
const LAT0 = 21.07;
const KX = 1200;
const KY = KX / 0.935;           // cos(20.8 grados): la latitud no se achata
const P = (lon, lat) => [(lon - LON0) * KX, (LAT0 - lat) * KY];

// Costa de Maui, a mano y en sentido horario desde Kahului (esquematica).
const COSTA = [
  [-156.47, 20.900], [-156.42, 20.912], [-156.37, 20.922], [-156.345, 20.937],
  [-156.29, 20.925], [-156.23, 20.912], [-156.185, 20.893], [-156.145, 20.868],
  [-156.105, 20.846], [-156.06, 20.822], [-156.015, 20.795], [-155.99, 20.762],
  [-155.98, 20.722], [-156.01, 20.683], [-156.05, 20.656], [-156.13, 20.638],
  [-156.20, 20.622], [-156.27, 20.598], [-156.33, 20.585], [-156.40, 20.590],
  [-156.425, 20.605], [-156.447, 20.640], [-156.447, 20.690], [-156.455, 20.745],
  [-156.47, 20.782], [-156.495, 20.793], [-156.53, 20.781], [-156.58, 20.792],
  [-156.62, 20.810], [-156.66, 20.845], [-156.685, 20.877], [-156.697, 20.925],
  [-156.69, 20.958], [-156.672, 20.993], [-156.652, 21.008], [-156.628, 21.022],
  [-156.59, 21.032], [-156.555, 21.012], [-156.522, 20.968], [-156.50, 20.935],
  [-156.488, 20.910]
];

// Na Wai ʻEha: nacimiento, toma y desembocadura de cada cauce (esquematico).
const CAUCES = [
  { i: 0, pts: [[-156.585, 20.937], [-156.555, 20.946], [-156.535, 20.948], [-156.508, 20.957]] },
  { i: 1, pts: [[-156.580, 20.913], [-156.552, 20.918], [-156.530, 20.920], [-156.497, 20.926]] },
  { i: 2, pts: [[-156.590, 20.888], [-156.560, 20.886], [-156.535, 20.886], [-156.477, 20.898]], seco: true },
  { i: 3, pts: [[-156.580, 20.860], [-156.552, 20.857], [-156.530, 20.853], [-156.490, 20.828], [-156.468, 20.812]], seco: true }
];
const TOMA = 2; // indice del punto de toma en cada cauce

const ZANJA_O = [[-156.535, 20.948], [-156.530, 20.920], [-156.535, 20.886], [-156.530, 20.853], [-156.505, 20.835], [-156.46, 20.835], [-156.415, 20.845]];

// East Maui: cauces de la ladera norte y la zanja que se los lleva al oeste.
const CAUCES_E = [
  [[-156.225, 20.800], [-156.222, 20.860], [-156.228, 20.909]],
  [[-156.190, 20.790], [-156.188, 20.850], [-156.186, 20.892]],
  [[-156.158, 20.780], [-156.155, 20.835], [-156.150, 20.870]],
  [[-156.125, 20.770], [-156.122, 20.825], [-156.112, 20.850]],
  [[-156.095, 20.760], [-156.090, 20.805], [-156.068, 20.826]]
];
const ZANJA_E = [[-156.080, 20.800], [-156.120, 20.820], [-156.155, 20.838], [-156.188, 20.856], [-156.222, 20.866], [-156.27, 20.872], [-156.32, 20.874], [-156.37, 20.866], [-156.415, 20.850]];

// Llanura central (antiguas tierras de cana)
const LLANURA = [[-156.495, 20.880], [-156.44, 20.902], [-156.37, 20.908], [-156.33, 20.885], [-156.34, 20.835], [-156.40, 20.790], [-156.47, 20.786], [-156.50, 20.820]];

const CUMBRE_O = P(-156.588, 20.890);
const CUMBRE_E = P(-156.255, 20.712);
const LAHAINA = P(-156.680, 20.876);
const PARCELA = P(-156.664, 20.893);
const CANALES = [
  [[-156.615, 20.900], [-156.645, 20.893], [-156.676, 20.888]],
  [[-156.612, 20.878], [-156.645, 20.873], [-156.680, 20.866]],
  [[-156.608, 20.858], [-156.640, 20.852], [-156.668, 20.848]]
];

// Camara por modo (x, y, ancho, alto en unidades del lienzo)
const CAMARA = {
  entrada: [-10, 0, 980, 660],
  a: [20, 60, 470, 400],
  b: [10, 20, 950, 640],
  c: [-50, 40, 480, 420]
};

const NS = 'http://www.w3.org/2000/svg';
const MODOS = ['a', 'b', 'c'];

// --- utilidades ---------------------------------------------------------------
const f1 = (v) => Math.round(v * 10) / 10;
const pt = (p) => `${f1(p[0])},${f1(p[1])}`;
const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const lim = (v, a, b) => (v < a ? a : v > b ? b : v);
const tramo = (p, a, b) => lim((p - a) / (b - a), 0, 1);
const suave = (t) => t * t * (3 - 2 * t);

// Curva de Catmull-Rom por puntos ya proyectados
function curva(pts, cerrada) {
  const n = pts.length;
  const at = (i) => (cerrada ? pts[(i + n) % n] : pts[lim(i, 0, n - 1)]);
  let d = `M${pt(pts[0])}`;
  const tope = cerrada ? n : n - 1;
  for (let i = 0; i < tope; i++) {
    const p0 = at(i - 1); const p1 = at(i); const p2 = at(i + 1); const p3 = at(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${pt(c1)} ${pt(c2)} ${pt(p2)}`;
  }
  return cerrada ? d + 'Z' : d;
}
const proy = (lista) => lista.map((q) => P(q[0], q[1]));

function fmtMes(anio, mes) {
  const M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return mes ? `${M[mes - 1]} ${anio}` : String(anio);
}

// =============================================================================
export function montar(el, datos, ctx) {
  const info = datos.info || {};
  const M = info.modos || {};
  const ag = (datos.escenaDatos && datos.escenaDatos.agua) || {};
  const nwe = ag.naWaiEha || {};
  const em = ag.eastMaui || {};
  const lh = (datos.escenaDatos && datos.escenaDatos.lahaina) || {};
  const disputa = lh.disputa || {};
  const fal = lh.fallecidos || {};
  const crono = nwe.cronologia || [];
  const vols = em.volumenes || [];
  const lecturas = disputa.lecturas || [];
  const nombresCauce = nwe.cauces || [];
  const volMax = Math.max(1, ...vols.map((v) => v.valor || 0));

  const estado = { modo: 'a', paso: Math.max(0, crono.length - 1), vol: Math.max(0, vols.findIndex((v) => v.destacar)), lec: 0, tocado: false };
  if (estado.vol < 0) estado.vol = 0;

  // --- el lienzo SVG ----------------------------------------------------------
  const costa = curva(proy(COSTA), true);
  const llanura = curva(proy(LLANURA), true);
  const zanjaO = curva(proy(ZANJA_O), false);
  const zanjaE = curva(proy(ZANJA_E), false);

  const cauceSvg = CAUCES.map((c) => {
    const pp = proy(c.pts);
    const alto = curva(pp.slice(0, TOMA + 1), false);
    const bajo = curva(pp.slice(TOMA), false);
    const toma = pp[TOMA];
    const boca = pp[pp.length - 1];
    return `<g class="wai-cauce${c.seco ? ' wai-cauce--seco' : ''}" data-cauce="${c.i}" tabindex="-1">
      <path class="wai-cauce__alto wai-dibuja" d="${alto}" pathLength="1"/>
      <path class="wai-cauce__bajo-fondo" d="${bajo}"/>
      <path class="wai-cauce__bajo" d="${bajo}"/>
      <path class="wai-cauce__toque" d="${curva(pp, false)}"/>
      <circle class="wai-toma" cx="${f1(toma[0])}" cy="${f1(toma[1])}" r="3.2"/>
      <text class="wai-et wai-et--cauce" x="${f1(boca[0] + 7)}" y="${f1(boca[1] + 3)}">${esc(nombresCauce[c.i] || '')}</text>
    </g>`;
  }).join('');

  const caucesE = CAUCES_E.map((c) => `<path class="wai-cauce-e wai-dibuja" d="${curva(proy(c), false)}" pathLength="1"/>`).join('');
  const canales = CANALES.map((c) => `<path class="wai-canal" d="${curva(proy(c), false)}"/>`).join('');

  // hierba de guinea: trazos cortos en abanico alrededor de la parcela
  let hierba = '';
  for (let k = 0; k < 26; k++) {
    const a = (k * 137.5) * Math.PI / 180;
    const r = 3 + (k % 7) * 2.1;
    const x = PARCELA[0] + Math.cos(a) * r * 1.3;
    const y = PARCELA[1] + Math.sin(a) * r * 0.8;
    const h = 5 + (k % 4) * 1.6;
    const ld = ((k % 3) - 1) * 2.2;
    hierba += `<path d="M${f1(x)},${f1(y)} q${f1(ld / 2)},${f1(-h / 2)} ${f1(ld)},${f1(-h)}"/>`;
  }

  // anillos de relieve pintados (cotas sin numero: solo forma)
  const anillos = (c, rx, ry, n, rot) => {
    let s = '';
    for (let k = 0; k < n; k++) {
      const t = 1 - k / n;
      s += `<ellipse class="wai-relieve wai-relieve--${k + 1}" cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rx * t)}" ry="${f1(ry * t)}" transform="rotate(${rot} ${f1(c[0])} ${f1(c[1])})"/>`;
    }
    return s;
  };
  const curvasNivel = (c, rx, ry, n, rot) => {
    let s = '';
    for (let k = 1; k <= n; k++) {
      const t = k / (n + 1);
      s += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(rx * t)}" ry="${f1(ry * t * (0.92 + 0.06 * Math.sin(k)))}" transform="rotate(${rot} ${f1(c[0])} ${f1(c[1])})"/>`;
    }
    return s;
  };

  const pinA = P(-156.548, 20.968);
  const pinB = P(-156.165, 20.800);
  const pinC = LAHAINA;
  const molino = P(-156.43, 20.865);
  const ctxto = P(-156.45, 20.772);   // junto a los tramos secos, en la bahia sur
  const marcaVol = P(-156.30, 20.905);
  const nombreIsla = P(-156.22, 20.615);
  const etCanal = P(-156.605, 20.835);
  const etParcela = P(-156.655, 20.915);

  const pin = (id, p, txt) => `<g class="wai-pin" data-ir="${id}" role="button" tabindex="0" aria-label="${esc(txt)}">
      <g class="wai-pin__mueve" style="transform-origin:${f1(p[0])}px ${f1(p[1])}px">
        <circle class="wai-pin__onda" cx="${f1(p[0])}" cy="${f1(p[1])}" r="9"/>
        <circle class="wai-pin__punto" cx="${f1(p[0])}" cy="${f1(p[1])}" r="5.5"/>
      </g>
      <text class="wai-et wai-et--pin" x="${f1(p[0])}" y="${f1(p[1] - 12)}" text-anchor="middle">${esc(txt)}</text>
    </g>`;

  const svg = `
<svg class="wai-svg" viewBox="${CAMARA.entrada.join(' ')}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(info.titulo || '')}: ${esc(info.isla || '')}">
  <defs>
    <clipPath id="wai-clip"><path d="${costa}"/></clipPath>
    <pattern id="wai-cana" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)">
      <line x1="0" y1="0" x2="0" y2="7" class="wai-cana-linea"/>
    </pattern>
    <filter id="wai-pintura" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation="7"/>
    </filter>
    <filter id="wai-grano" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="8" result="r"/>
      <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.24  0 0 0 0 0.1  0 0 0 0.5 0"/>
      <feComposite in2="SourceGraphic" operator="in"/>
    </filter>
    <radialGradient id="wai-fuego" cx="50%" cy="50%" r="50%">
      <stop offset="0" class="wai-fuego-0"/>
      <stop offset="0.45" class="wai-fuego-1"/>
      <stop offset="1" class="wai-fuego-2"/>
    </radialGradient>
  </defs>

  <g class="wai-mar">${[0, 1, 2, 3, 4, 5, 6].map((k) => `<path d="M-60,${560 + k * 18} q60,-9 120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0"/>`).join('')}</g>

  <g class="wai-isla">
    <path class="wai-plataforma" d="${costa}"/>
    <path class="wai-orilla" d="${costa}"/>
    <path class="wai-tierra" d="${costa}"/>
    <g clip-path="url(#wai-clip)">
      <g filter="url(#wai-pintura)">
        ${anillos(CUMBRE_O, 72, 92, 4, 10)}
        ${anillos(CUMBRE_E, 290, 215, 5, -12)}
      </g>
      <g class="wai-nivel">${curvasNivel(CUMBRE_O, 72, 92, 4, 10)}${curvasNivel(CUMBRE_E, 290, 215, 6, -12)}</g>
      <path class="wai-llanura" d="${llanura}"/>
      <rect class="wai-grano" x="-20" y="-20" width="1000" height="700" filter="url(#wai-grano)"/>
    </g>
    <text class="wai-et wai-et--isla" x="${f1(nombreIsla[0])}" y="${f1(nombreIsla[1])}" text-anchor="middle">${esc(info.isla || '')}</text>
  </g>

  <g class="wai-capa wai-capa--b">
    ${caucesE}
    <path class="wai-zanja-e-fondo" d="${zanjaE}"/>
    <path class="wai-zanja-e" d="${zanjaE}"/>
    <path class="wai-zanja-e-flujo" d="${zanjaE}"/>
    <text class="wai-et wai-et--vol" x="${f1(marcaVol[0])}" y="${f1(marcaVol[1])}" text-anchor="middle"></text>
  </g>

  <g class="wai-capa wai-capa--c">
    <g class="wai-canales">${canales}</g>
    <text class="wai-et wai-et--nota wai-et--canal" x="${f1(etCanal[0])}" y="${f1(etCanal[1])}" text-anchor="middle">${esc((M.lahaina && M.lahaina.marcas && M.lahaina.marcas.canales) || '')}</text>
    <g class="wai-parcela">
      <ellipse cx="${f1(PARCELA[0])}" cy="${f1(PARCELA[1])}" rx="22" ry="13" class="wai-parcela__fondo"/>
      <g class="wai-hierba">${hierba}</g>
      <g class="wai-tacha"><path d="M${f1(PARCELA[0] - 18)},${f1(PARCELA[1] - 12)} L${f1(PARCELA[0] + 18)},${f1(PARCELA[1] + 12)}"/><path d="M${f1(PARCELA[0] + 18)},${f1(PARCELA[1] - 12)} L${f1(PARCELA[0] - 18)},${f1(PARCELA[1] + 12)}"/></g>
    </g>
    <text class="wai-et wai-et--nota wai-et--parcela" x="${f1(etParcela[0])}" y="${f1(etParcela[1])}">${esc((M.lahaina && M.lahaina.marcas && M.lahaina.marcas.parcela) || '')}</text>
    <circle class="wai-fuego" cx="${f1(LAHAINA[0])}" cy="${f1(LAHAINA[1])}" r="26"/>
  </g>

  <g class="wai-capa wai-capa--a">
    <path class="wai-zanja-o-fondo" d="${zanjaO}"/>
    <path class="wai-zanja-o" d="${zanjaO}"/>
    <path class="wai-zanja-o-flujo" d="${zanjaO}"/>
    ${cauceSvg}
    <g class="wai-molino">
      <rect x="${f1(molino[0] - 7)}" y="${f1(molino[1] - 6)}" width="14" height="10" rx="1"/>
      <rect x="${f1(molino[0] + 2)}" y="${f1(molino[1] - 16)}" width="3.5" height="12"/>
      <path class="wai-molino__tacha" d="M${f1(molino[0] - 11)},${f1(molino[1] - 18)} L${f1(molino[0] + 11)},${f1(molino[1] + 7)}"/>
    </g>
    <text class="wai-et wai-et--marca" x="${f1(ctxto[0])}" y="${f1(ctxto[1])}" text-anchor="middle"></text>
  </g>

  <g class="wai-pines">
    ${pin('a', pinA, (M.naWaiEha && M.naWaiEha.tab) || '')}
    ${pin('b', pinB, (M.eastMaui && M.eastMaui.tab) || '')}
    ${pin('c', pinC, (M.lahaina && M.lahaina.tab) || '')}
  </g>
</svg>`;

  // --- la ficha lateral ---------------------------------------------------------
  const pest = MODOS.map((m, k) => {
    const t = [M.naWaiEha, M.eastMaui, M.lahaina][k];
    return `<button class="wai-pest" role="tab" type="button" data-ir="${m}" aria-selected="false">${esc(t && t.tab)}</button>`;
  }).join('');

  const marcasA = (M.naWaiEha && M.naWaiEha.marcas) || [];
  const leyA = (M.naWaiEha && M.naWaiEha.leyenda) || {};
  const pasos = crono.map((c, k) => `<button class="wai-paso${c.destacar ? ' wai-paso--clave' : ''}" type="button" data-paso="${k}">
      <span class="wai-paso__punto"></span>
      <span class="wai-paso__anio">${esc(fmtMes(c.anio, c.mes))}</span>
      <span class="wai-paso__txt">${esc(c.texto)}</span>
    </button>`).join('');

  const barras = vols.map((v, k) => `<button class="wai-barra${v.destacar ? ' wai-barra--clave' : ''}" type="button" data-vol="${k}">
      <span class="wai-barra__et">${esc(v.etiqueta)}</span>
      <span class="wai-barra__pista"><span class="wai-barra__lleno" style="--w:${f1(v.valor / volMax * 100)}%">${v.comercial ? `<span class="wai-barra__com" style="--c:${f1(v.comercial / v.valor * 100)}%"></span>` : ''}</span></span>
      <span class="wai-barra__v">${esc(v.valor)}</span>
    </button>`).join('');

  const cadena = ((M.lahaina && M.lahaina.cadena) || []).map((c) => `<li><b>${esc(c.fecha)}</b> ${esc(c.texto)}</li>`).join('');
  const chipsTxt = (M.lahaina && M.lahaina.chips) || {};
  const chips = lecturas.map((l, k) => `<button class="wai-chip wai-chip--${esc(l.id)}" type="button" data-lec="${k}">${esc(chipsTxt[l.id] || l.id)}</button>`).join('');

  el.innerHTML = `
<div class="info info--wai" data-modo="a">
  <header class="info__cabeza">
    <h2 class="info__titulo">${esc(info.titulo || datos.tituloEn || '')}</h2>
    <p class="info__lema">${esc(info.lema || '')}</p>
  </header>
  <div class="info__lienzo wai-lienzo">
    <div class="wai-mapa">
      ${svg}
      <div class="wai-tip" hidden></div>
      <p class="wai-pista">${esc(info.pista || '')}</p>
    </div>
    <div class="wai-ficha">
      <div class="wai-pests" role="tablist">${pest}</div>

      <section class="wai-panel" data-panel="a" role="tabpanel">
        <p class="wai-kicker">${esc(M.naWaiEha && M.naWaiEha.kicker)}</p>
        <div class="wai-crono" style="--n:${crono.length}">${pasos}<span class="wai-crono__riel"><span class="wai-crono__avance"></span></span></div>
        <ul class="wai-leyenda">
          <li><i class="wai-sw wai-sw--zanja"></i>${esc(leyA.zanja)}</li>
          <li><i class="wai-sw wai-sw--orden"></i>${esc(leyA.orden)}</li>
          <li><i class="wai-sw wai-sw--seco"></i>${esc(leyA.seco)}</li>
        </ul>
        <p class="wai-aviso">${esc(nwe.notaSinCaudales)}</p>
      </section>

      <section class="wai-panel" data-panel="b" role="tabpanel" hidden>
        <p class="wai-kicker">${esc(M.eastMaui && M.eastMaui.kicker)} <span class="wai-unidad">${esc(em.unidad)}</span></p>
        <div class="wai-barras">${barras}</div>
        <p class="wai-detalle wai-detalle--b" aria-live="polite"></p>
        <p class="wai-vista">${esc(em.vista)}</p>
        <p class="wai-aviso wai-aviso--parte">${esc(em.avisoFuente)}</p>
      </section>

      <section class="wai-panel" data-panel="c" role="tabpanel" hidden>
        <p class="wai-pregunta">${esc(disputa.pregunta)}</p>
        <ol class="wai-cadena">${cadena}</ol>
        <div class="wai-chips">${chips}</div>
        <blockquote class="wai-lectura" aria-live="polite"><p></p><cite></cite></blockquote>
        <div class="wai-cuenta">
          <p class="wai-cuenta__nota">${esc(fal.notaFija)}</p>
          <ol class="wai-cuenta__serie">${(fal.revisiones || []).map((r, k, a) => `<li${k === a.length - 1 ? ' class="es-ultimo"' : ''} title="${esc(r.nota)}"><b>${esc(r.valor)}</b><span>${esc(r.nota)}</span></li>`).join('')}</ol>
        </div>
        <p class="wai-cierre">${esc(disputa.cierre)}</p>
      </section>
    </div>
  </div>
  <p class="info__pie" title="${esc(info.pie || '')}">${esc(info.pie || '')}</p>
</div>`;

  // --- referencias ------------------------------------------------------------
  const raiz = el.querySelector('.info--wai');
  const svgEl = raiz.querySelector('.wai-svg');
  const mapa = raiz.querySelector('.wai-mapa');
  const tip = raiz.querySelector('.wai-tip');
  const etMarca = raiz.querySelector('.wai-et--marca');
  const etVol = raiz.querySelector('.wai-et--vol');
  const detB = raiz.querySelector('.wai-detalle--b');
  const lecP = raiz.querySelector('.wai-lectura p');
  const lecC = raiz.querySelector('.wai-lectura cite');
  const avance = raiz.querySelector('.wai-crono__avance');
  const dibujables = [...raiz.querySelectorAll('.wai-dibuja')];
  if (ctx.reducido) raiz.classList.add('es-reducido');

  const quitar = [];
  const on = (n, ev, fn, o) => { n.addEventListener(ev, fn, o); quitar.push(() => n.removeEventListener(ev, fn, o)); };

  // --- camara -----------------------------------------------------------------
  let cam = CAMARA.entrada.slice();
  let camDesde = cam.slice();
  let camHasta = cam.slice();
  let camT = 1;
  let quitarRaf = null;

  function escalaTexto() {
    const r = svgEl.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const s = Math.min(r.width / cam[2], r.height / cam[3]);
    svgEl.style.setProperty('--u', (1 / s).toFixed(4));
  }
  function ponerCam(v) {
    cam = v;
    svgEl.setAttribute('viewBox', v.map(f1).join(' '));
    escalaTexto();
  }
  function irCam(dest) {
    camDesde = cam.slice();
    camHasta = dest.slice();
    if (ctx.reducido) { ponerCam(camHasta); return; }
    camT = 0;
    if (!quitarRaf) {
      quitarRaf = ctx.raf((dt) => {
        camT = Math.min(1, camT + (dt || 16) / 900);
        const e = suave(camT);
        ponerCam(camDesde.map((a, i) => a + (camHasta[i] - a) * e));
        if (camT >= 1 && quitarRaf) { quitarRaf(); quitarRaf = null; }
      });
    }
  }

  // --- pintar estados -----------------------------------------------------------
  function pintarA() {
    const p = estado.paso;
    raiz.dataset.paso = String(p);
    raiz.querySelectorAll('.wai-paso').forEach((b, k) => {
      b.classList.toggle('es-activo', k === p);
      b.classList.toggle('es-pasado', k < p);
      b.setAttribute('aria-pressed', k === p ? 'true' : 'false');
    });
    avance.style.setProperty('--p', crono.length > 1 ? (p / (crono.length - 1)) : 1);
    const c = crono[p] || {};
    etMarca.textContent = marcasA[p] ? `${c.anio} · ${marcasA[p]}` : '';
  }
  function pintarB() {
    const v = vols[estado.vol] || {};
    raiz.querySelectorAll('.wai-barra').forEach((b, k) => {
      b.classList.toggle('es-activo', k === estado.vol);
      b.setAttribute('aria-pressed', k === estado.vol ? 'true' : 'false');
    });
    const com = v.comercial ? `, ${esc(v.comercial)} ${esc(M.eastMaui && M.eastMaui.comercial)}` : '';
    detB.innerHTML = `<b>${esc(v.valor)} ${esc(em.unidad)}</b>${com}: ${esc(v.estado)}.`;
    raiz.style.setProperty('--zanja-e', f1(2.5 + (v.valor || 0) / volMax * 15));
    etVol.textContent = `${v.valor} ${em.unidad || ''}`;
  }
  function pintarC() {
    const l = lecturas[estado.lec] || {};
    raiz.dataset.lectura = l.id || '';
    raiz.querySelectorAll('.wai-chip').forEach((b, k) => {
      b.classList.toggle('es-activo', k === estado.lec);
      b.setAttribute('aria-pressed', k === estado.lec ? 'true' : 'false');
    });
    lecP.textContent = l.postura || '';
    lecC.textContent = l.quien || '';
  }

  function ponerModo(m, avisar) {
    if (MODOS.indexOf(m) < 0) return;
    estado.modo = m;
    raiz.dataset.modo = m;
    raiz.querySelectorAll('.wai-pest').forEach((b) => b.setAttribute('aria-selected', b.dataset.ir === m ? 'true' : 'false'));
    raiz.querySelectorAll('.wai-panel').forEach((s) => { s.hidden = s.dataset.panel !== m; });
    raiz.querySelectorAll('.wai-pin').forEach((g) => g.classList.toggle('es-activo', g.dataset.ir === m));
    if (m === 'a') pintarA();
    if (m === 'b') pintarB();
    if (m === 'c') pintarC();
    if (avisar !== null) irCam(CAMARA[m]);
    if (avisar) {
      const t = [M.naWaiEha, M.eastMaui, M.lahaina][MODOS.indexOf(m)];
      ctx.anuncia && ctx.anuncia(t && t.tab ? String(t.tab) : '');
    }
  }

  // --- eventos ------------------------------------------------------------------
  on(raiz, 'click', (e) => {
    const ir = e.target.closest('[data-ir]');
    if (ir) { estado.tocado = true; raiz.classList.add('es-tocado'); ponerModo(ir.dataset.ir, true); return; }
    const paso = e.target.closest('.wai-paso');
    if (paso) { estado.tocado = true; estado.paso = +paso.dataset.paso; pintarA(); ctx.anuncia && ctx.anuncia(`${fmtMes(crono[estado.paso].anio, crono[estado.paso].mes)}. ${crono[estado.paso].texto}`); return; }
    const vol = e.target.closest('.wai-barra');
    if (vol) { estado.tocado = true; estado.vol = +vol.dataset.vol; pintarB(); ctx.anuncia && ctx.anuncia(detB.textContent); return; }
    const chip = e.target.closest('.wai-chip');
    if (chip) { estado.tocado = true; estado.lec = +chip.dataset.lec; pintarC(); ctx.anuncia && ctx.anuncia(`${lecP.textContent} ${lecC.textContent}`); }
  });
  on(raiz, 'keydown', (e) => {
    const pinEl = e.target.closest && e.target.closest('.wai-pin');
    if (pinEl && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pinEl.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });

  // pasar por un cauce: se ilumina en mapa y en la lista, con globo
  function resaltar(k, origen) {
    raiz.querySelectorAll('[data-cauce]').forEach((n) => n.classList.toggle('es-foco', k != null && n.dataset.cauce === String(k)));
    if (k == null || !origen) { tip.hidden = true; return; }
    const r = origen.getBoundingClientRect();
    const rm = mapa.getBoundingClientRect();
    const seco = CAUCES[k].seco && estado.paso === crono.length - 1;
    tip.innerHTML = `<b>${esc(nombresCauce[k])}</b>${seco ? `<span>${esc(leyA.seco)}</span>` : ''}`;
    tip.style.left = `${f1(r.left + r.width / 2 - rm.left)}px`;
    tip.style.top = `${f1(r.top - rm.top)}px`;
    tip.hidden = false;
  }
  raiz.querySelectorAll('.wai-cauce').forEach((n) => {
    on(n, 'pointerenter', () => resaltar(+n.dataset.cauce, n.classList.contains('wai-cauce') ? n.querySelector('.wai-cauce__toque') : null));
    on(n, 'pointerleave', () => resaltar(null));
  });

  // --- tamano: la letra del mapa no encoge con la camara -------------------------
  let ro = null;
  if (typeof ResizeObserver === 'function') {
    ro = new ResizeObserver(() => escalaTexto());
    ro.observe(svgEl);
  }

  // --- entrada ----------------------------------------------------------------------
  ponerModo('a', null);
  ponerCam(ctx.reducido ? CAMARA.a.slice() : CAMARA.entrada.slice());
  camHasta = cam.slice();
  ctx.alProgreso((p) => {
    raiz.style.setProperty('--isla', suave(tramo(p, 0, 0.3)).toFixed(3));
    const d = suave(tramo(p, 0.15, 0.55));
    dibujables.forEach((n) => { n.style.strokeDashoffset = (1 - d).toFixed(3); });
    raiz.style.setProperty('--pines', suave(tramo(p, 0.45, 0.7)).toFixed(3));
    raiz.classList.toggle('es-fluye', p >= 0.4);
    if (p <= 0.001 && !ctx.reducido) {
      if (estado.modo === 'a' && !estado.tocado) {
        if (quitarRaf) { quitarRaf(); quitarRaf = null; }
        ponerCam(CAMARA.entrada.slice());
        camHasta = cam.slice();
      }
    }
    if (estado.modo === 'a' && !estado.tocado) {
      if (p >= 0.3 && camHasta[2] !== CAMARA.a[2]) irCam(CAMARA.a);
      // la cronologia corre sola una vez: 2016 -> 2026
      const k = Math.min(crono.length - 1, Math.floor(tramo(p, 0.35, 0.92) * crono.length));
      if (k !== estado.paso) { estado.paso = k; pintarA(); }
    }
  });

  return {
    destruir() {
      quitar.forEach((f) => f());
      if (quitarRaf) quitarRaf();
      if (ro) ro.disconnect();
      el.innerHTML = '';
    }
  };
}
