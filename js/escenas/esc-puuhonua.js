// =============================================================================
// js/escenas/esc-puuhonua.js
// -----------------------------------------------------------------------------
// ALIAS. Los tres modulos de contenido del racimo "puuhonua" (10-haena.js,
// 11-kahoolawe.js, 12-molokai.js) declaran escena: 'puuhonua', mientras que el
// encargo del integrador pide el archivo js/escenas/esc-alternativa.js.
// Son la misma escena: aqui no se duplica ni una linea, se reexporta.
// Si el router resuelve por el campo `escena` del contenido, carga este
// archivo; si resuelve por nombre de escena 'alternativa', carga el otro.
// No borrar ninguno de los dos sin cambiar antes el campo `escena` en los tres
// modulos de contenido.
// =============================================================================

import { montar as montarAlternativa } from './esc-alternativa.js';

export const meta = { id: 'puuhonua', necesita: ['canvas'] };

export function montar(el, datos, ctx) {
  return montarAlternativa(el, datos, ctx);
}
