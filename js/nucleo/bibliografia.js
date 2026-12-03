// =============================================================================
// js/nucleo/bibliografia.js
// -----------------------------------------------------------------------------
// LA BIBLIOGRAFIA UNIFICADA. Una pagina propia (#/bibliografia) con TODAS las
// fuentes del visor agrupadas por capitulo, cada grupo con su ancla: el boton
// "Full bibliography" de cada seccion aterriza exactamente en su grupo
// (#/bibliografia/<id>). Desde aqui se vuelve al capitulo o al mapa.
//
// Las claves [[fuente]] se recolectan AUTOMATICAMENTE del contenido de cada
// seccion (texto, ficha, cifras, vinculo, destacado...): no hay una segunda
// lista que mantener a mano, asi que no puede desincronizarse del visor.
// =============================================================================

import FUENTES from '../../contenido/fuentes.js';
import { SECCIONES, ACTO_POR_MOKU } from '../../contenido/manifiesto.js';

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** Todas las claves [[...]] que una seccion cita, en orden de aparicion.
    OJO: se barren EXACTAMENTE los campos que la seccion formatea en pantalla
    (los mismos que pasan por formatear() en seccion.js). escenaDatos queda
    fuera a proposito: las escenas imprimen su procedencia con sus propios
    rotulos y sus claves internas no son entradas de FUENTES. */
function textosCitables(s) {
  const t = [];
  if (s.entradilla) t.push(s.entradilla);
  if (s.ficha) for (const k of ['who', 'where', 'how', 'why']) if (s.ficha[k]) t.push(s.ficha[k]);
  if (Array.isArray(s.texto)) t.push(...s.texto);
  if (s.destacado) {
    if (s.destacado.cita) t.push(s.destacado.cita);
    if (s.destacado.atribucion) t.push(s.destacado.atribucion);
  }
  if (Array.isArray(s.cifras)) for (const c of s.cifras) if (c && c.etiqueta) t.push(c.etiqueta);
  if (s.vinculo) {
    if (s.vinculo.texto) t.push(s.vinculo.texto);
    if (Array.isArray(s.vinculo.iniciativas)) t.push(...s.vinculo.iniciativas);
  }
  return t;
}

function clavesDe(datos) {
  const vistos = new Set();
  const orden = [];
  const mete = (k) => {
    k = String(k || '').trim();
    if (k && !vistos.has(k)) { vistos.add(k); orden.push(k); }
  };
  for (const texto of textosCitables(datos)) {
    for (const m of String(texto).matchAll(/\[\[([^\]]+)\]\]/g)) mete(m[1]);
  }
  // Las fuentes declaradas de las cifras no usan la sintaxis [[...]].
  if (Array.isArray(datos.cifras)) {
    for (const c of datos.cifras) if (c && c.fuente) mete(c.fuente);
  }
  return orden;
}

function fuenteHTML(k) {
  const f = FUENTES[k];
  // Una clave sin entrada es un hueco REAL del aparato de fuentes. No se
  // disfraza de referencia: se marca como pendiente, en ambar, y la lista de
  // todas las pendientes vive en herramientas/fuentes-pendientes.md.
  if (!f) return `<span class="fuentes__pendiente">${esc(k)} · entry pending consolidation</span>`;
  const partes = [];
  if (f.autor || f.institucion) partes.push(`<span class="fuentes__autor">${esc(f.autor || f.institucion)}</span>`);
  if (f.anio || f.ano) partes.push(`(${esc(f.anio || f.ano)})`);
  if (f.titulo) partes.push(`<em>${esc(f.titulo)}</em>`);
  if (f.donde) partes.push(esc(f.donde));
  if (f.url) partes.push(`<a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">link</a>`);
  if (f.consultado) partes.push(`<span class="fuentes__fecha">accessed ${esc(f.consultado)}</span>`);
  return partes.join(' · ');
}

/**
 * Construye la pagina entera.
 * @returns {HTMLElement}
 */
export function construirBibliografia() {
  const pag = document.createElement('article');
  pag.className = 'biblio';

  let cuerpo = `
  <header class="biblio__cabecera">
    <p class="biblio__migas"><a href="#/">← Back to the map</a></p>
    <h1 class="biblio__titulo">Bibliography</h1>
    <p class="biblio__intro">
      Every source cited anywhere in this viewer, grouped by chapter and listed
      in order of first appearance. Each chapter links here from its last slide,
      and each group links back to its chapter.
    </p>
  </header>`;

  let totales = 0;
  for (const s of SECCIONES) {
    const claves = clavesDe(s);
    if (!claves.length) continue;
    totales += claves.length;
    const acto = ACTO_POR_MOKU.get(s.moku);
    cuerpo += `
  <section class="biblio__grupo" id="bib-${esc(s.id)}">
    <header class="biblio__grupo-cab" style="--isla:var(--isla-${s.isla || 'kahoolawe'});--isla-t:var(--isla-${s.isla || 'kahoolawe'}-t)">
      <p class="biblio__grupo-migas">${acto ? `Act ${esc(acto.n)} · ${esc(acto.titulo)} · ` : ''}Chapter ${String(s.n).padStart(2, '0')}</p>
      <h2 class="biblio__grupo-titulo">${esc(s.tituloEn || s.titulo)}
        <span class="haw">${esc(s.titulo)}</span></h2>
      <a class="biblio__volver" href="#/${esc(s.id)}">Open the chapter →</a>
    </header>
    <ol class="biblio__lista">
      ${claves.map((k) => `<li class="fuentes__item">${fuenteHTML(k)}</li>`).join('\n')}
    </ol>
  </section>`;
  }

  cuerpo += `
  <footer class="biblio__pie">
    <p>${totales} citations across ${SECCIONES.length} chapters. Image provenance is
    printed on each image; color derivation is explained in chapter 13.</p>
    <p><a href="#/">← Back to the map</a></p>
  </footer>`;

  pag.innerHTML = cuerpo;
  return pag;
}

export default { construirBibliografia };
