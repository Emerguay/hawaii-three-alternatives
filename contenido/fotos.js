// =============================================================================
// contenido/fotos.js
// -----------------------------------------------------------------------------
// LAS IMAGENES REALES, una por seccion.
//
// Todas se buscaron en la API de Wikimedia Commons leyendo el campo de licencia
// de la ficha del archivo, se descargaron, y se ABRIERON Y MIRARON una por una
// antes de entrar aqui. El titulo de un archivo miente a veces; la imagen no.
//
// LICENCIAS. Solo hay de cuatro tipos y todas obligan a nombrar al autor, que
// es lo que hace el rotulo de la esquina:
//   · Public domain  (NASA, US Navy, Library of Congress, obra anterior a 1929)
//   · CC BY 2.0 / 3.0
//   · CC BY-SA 3.0   -> ademas es «compartir igual»: si se redistribuye la
//                       imagen modificada, hay que hacerlo con la misma
//                       licencia. Aqui no se modifica el archivo: el duotono y
//                       el zoom son presentacion en CSS, no una version nueva.
// Ninguna lleva NC ni ND.
//
// ENCUADRE. El marco es apaisado por defecto (16/10) y la imagen lo rellena.
// Para un retrato vertical o un mapa eso recorta justo lo que importa, asi que
// esos llevan `encaje: 'contain'` y su propia `relacion`: se ven enteros.
//
// Campos:
//   src       ruta al archivo en media/fotos/
//   alt       descripcion para quien no ve la imagen
//   enfoque   object-position: donde esta lo importante
//   encaje    'cover' (por defecto) o 'contain' para verla entera
//   relacion  aspect-ratio del marco, si no vale el 16/10 por defecto
//   quieta    true para apagar el zoom lento (mapas y documentos)
//   frase     la linea grande que se lee encima. Afirma algo, no describe
//   nota      que se ve y de cuando es
//   credito   autor · licencia · origen
// =============================================================================

export const FOTOS = {

  kai: {
    src: './media/fotos/kai.jpg',
    enfoque: '50% 48%',
    alt: 'True-colour satellite view of the eight main Hawaiian Islands scattered across open Pacific water',
    frase: 'These islands are the most remote land on Earth. Everything else is ocean.',
    nota: 'MODIS instrument aboard NASA’s Aqua satellite, 9 January 2023. The red speck on Hawaiʻi Island ' +
          'is the Kīlauea eruption burning that week.',
    credito: 'MODIS Land Rapid Response Team, NASA GSFC · public domain · via Wikimedia Commons'
  },

  lahui: {
    src: './media/fotos/lahui.jpg',
    encaje: 'contain',
    relacion: '4 / 5',
    enfoque: '50% 50%',
    quieta: true,
    alt: 'Seated full-length portrait of Queen Liliʻuokalani, with a feather cloak and crown on the chair behind her',
    frase: 'She signed this portrait in 1916. The kingdom it shows had ended in 1893.',
    nota: 'Queen Liliʻuokalani, last sovereign of the Hawaiian Kingdom, photographed by James J. Williams ' +
          'around 1891, beside the ʻahu ʻula and the crown. She inscribed this print to the United States ' +
          'Secretary of the Navy in October 1916, twenty-three years after the overthrow.',
    credito: 'James J. Williams · public domain · Library of Congress, via Wikimedia Commons'
  },

  makaainana: {
    src: './media/fotos/makaainana.jpg',
    enfoque: '50% 45%',
    alt: 'A Native Hawaiian man pounding cooked taro into poi on a wooden board, two children beside him in a taro patch',
    frase: 'This pantry was local. Hawaiʻi now ships in almost all its food.',
    nota: 'A man pounds kalo into poi on a papa kuʻi ʻai, two children sitting beside him in the loʻi. ' +
          'Photographer unknown, Hawaiʻi, around the 1890s.',
    credito: 'Unknown photographer · public domain · via Wikimedia Commons'
  },

  mahele: {
    src: './media/fotos/mahele.jpg',
    encaje: 'contain',
    relacion: '16 / 11',
    enfoque: '50% 50%',
    quieta: true,
    alt: 'Lithographed 1897 government survey map of Molokaʻi, the island divided into coloured mountain-to-sea strips',
    frase: 'Before land could be sold, it had to be drawn. The surveyors came first.',
    nota: 'Molokaʻi as drawn by the Hawaiian Government Survey in 1897 under Surveyor-General W. D. Alexander. ' +
          'The sheet states its own key: Crown lands in yellow, Government lands in green, along boundaries ' +
          'fixed by the division of 1848.',
    credito: 'William De Witt Alexander, Hawaiian Government Survey · public domain · via Wikimedia Commons'
  },

  'wao-kanaka': {
    src: './media/fotos/wao-kanaka.jpg',
    enfoque: '50% 58%',
    alt: 'Plantation workers filling, weighing and sewing sacks of raw sugar inside a mill',
    frase: 'Sugar employed generations. When it ended, tourism inherited the land, not the wages.',
    nota: 'Workers sacking raw sugar at a mill in the Hawaiian Islands, photographed between 1910 and 1920. ' +
          'The last Hawaiian sugar mill, at Puʻunēnē on Maui, closed in 2016.',
    credito: 'National Photo Company · public domain · Library of Congress, via Wikimedia Commons'
  },

  konohiki: {
    src: './media/fotos/konohiki.jpg',
    enfoque: '50% 48%',
    alt: 'High oblique aerial view of Ford Island and Joint Base Pearl Harbor-Hickam on Oʻahu',
    frase: 'The military holds more of Oʻahu than any private landowner, and pays no rent for it.',
    nota: 'Ford Island and Joint Base Pearl Harbor-Hickam from the air, 3 July 2026: a runway splitting the ' +
          'island end to end, rows of identical housing, and the shipyard’s dry docks across the channel.',
    credito: 'U.S. Navy / MC1 Ryan A. LeCompte · public domain · via Wikimedia Commons'
  },

  kahakai: {
    src: './media/fotos/kahakai.jpg',
    enfoque: '50% 38%',
    alt: 'Waikīkī beach in 1907, with a single large wooden hotel and a timber pier standing almost alone on the sand',
    frase: 'In 1907 one hotel stood here. Today the shoreline is a wall.',
    nota: 'Waikīkī in 1907: the Moana Hotel, opened in 1901, and its pier, with Diamond Head behind and an ' +
          'outrigger canoe offshore. Glass-plate negative, California Historical Society Collection.',
    credito: 'Unknown photographer · public domain · via Wikimedia Commons'
  },

  wai: {
    src: './media/fotos/wai.jpg',
    enfoque: '50% 62%',
    alt: 'A flooded taro terrace with the kalo still standing in water, a plank house and palms behind',
    frase: 'Plantation ditches took the stream first. The loʻi downstream went dry.',
    nota: 'A flooded loʻi kalo before harvest, Hawaiʻi, 1907. Glass-plate negative. ' +
          '(The Commons title says “date palms”; they are coconut palms.)',
    credito: 'Unknown photographer, California Historical Society Collection · public domain · via Wikimedia Commons'
  },

  'wao-akua': {
    src: './media/fotos/oo-keulemans.jpg',
    enfoque: '50% 58%',
    alt: 'Hand-coloured plate of two Kauaʻi ʻōʻō on a branch; the lower bird shows the yellow thigh tuft',
    frase: 'The last conversation this species had was with a tape recorder.',
    nota: 'Moho braccatus. The yellow tuft on the thigh is what named it: braccatus, the one wearing breeches. ' +
          'It was last recorded answering a biologist’s playback on 28 April 1987.',
    credito: 'Plate by John Gerrard Keulemans · public domain · via Wikimedia Commons'
  },

  haena: {
    src: './media/fotos/haena.jpg',
    enfoque: '45% 45%',
    alt: 'Keʻe Beach and its shallow reef lagoon at Hāʻena, northern Kauaʻi, seen from above',
    frase: 'Hāʻena wrote the fishing rules the State now enforces, and capped the crowd.',
    nota: 'Keʻe Beach and its reef lagoon at the end of the road in Hāʻena, seen from the Kalalau Trail, ' +
          'on an ordinary crowded afternoon in August 2006. The daily visitor cap came in 2018.',
    credito: 'ericrichardson · CC BY 2.0 · via Wikimedia Commons'
  },

  kahoolawe: {
    src: './media/fotos/kahoolawe.jpg',
    enfoque: '50% 45%',
    alt: 'An irrigation line crossing bare, hardpacked red earth on Kahoʻolawe while a crew plants new growth',
    frase: 'The Navy stopped bombing in 1990. The soil has not come back.',
    nota: 'A planting crew and an irrigation line on the bare red hardpan of Kahoʻolawe, with Maui across the ' +
          'ʻAlalākeiki channel. Photographed 23 October 2013.',
    credito: 'Hawkins Biggins · CC BY-SA 3.0 · via Wikimedia Commons'
  },

  molokai: {
    src: './media/fotos/molokai.jpg',
    enfoque: '50% 45%',
    alt: 'Aerial view of an amphitheatre valley cutting into the fluted green sea cliffs of northern Molokaʻi',
    frase: 'Molokaʻi refused the resort, kept the coast, and now wants the grid too.',
    nota: 'The north coast of Molokaʻi, which holds some of the highest sea cliffs in the world. ' +
          'Photographed 6 January 2013.',
    credito: 'James Brennan · CC BY 3.0 · via Wikimedia Commons'
  },

  kuleana: {
    src: './media/fotos/kuleana.jpg',
    enfoque: '50% 45%',
    alt: 'The double-hulled canoe Hōkūleʻa under crab-claw sails, escorted by small boats off Honolulu',
    frase: 'Nobody alive had sailed this route. In 1976 they did, and Hawaiʻi remembered.',
    nota: 'Hōkūleʻa arriving in Honolulu from Tahiti under traditional crab-claw sails, the Hawaiian flag at ' +
          'her forward mast, escorted by a crowd of small boats. 26 August 1976, the year of her first voyage.',
    credito: 'Phil Uhl · CC BY-SA 3.0 · via Wikimedia Commons'
  }

};

export default FOTOS;
