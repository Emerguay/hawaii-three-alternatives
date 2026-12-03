// =============================================================================
// contenido/anillos.js
// -----------------------------------------------------------------------------
// LAS CRONOLOGIAS EN RUEDA. Cada anillo es una linea de tiempo hecha de
// imagenes reales que gira en 3D: se arrastra, y la carta que queda de frente
// recupera su color y cuenta su año.
//
// Mismas reglas que el resto de imagenes del visor: procedencia comprobada en
// la ficha de Commons, licencia libre, credito siempre visible, y cada imagen
// ABIERTA Y MIRADA antes de entrar aqui. Las fechas de "ultimo registro" de
// las aves son las que usan las referencias estandar (UICN, Federal Register);
// por eso van con "c." cuando la fuente las da aproximadas.
// =============================================================================

export const ANILLOS = {

  /* ==========================================================================
     SECCION 2 · LAHUI, como se toma un reino, en seis imagenes de epoca
     ========================================================================== */
  lahui: {
    titulo: 'How a kingdom was taken',
    nota: 'Six period images, in order. Drag the wheel.',
    items: [
      {
        anio: '1779',
        titulo: 'First contact ends in gunfire',
        src: './media/fotos/hist-cook.jpg',
        enfoque: '38% 45%',
        nota: 'The death of Captain James Cook at Kealakekua Bay, in a period engraving. ' +
              'Within decades, sandalwood and whaling had rewired the islands’ economy.',
        credito: 'Period engraving, NOAA archive · public domain'
      },
      {
        anio: '1816',
        titulo: 'A recognised kingdom',
        src: './media/fotos/hist-kamehameha.jpg',
        enfoque: '50% 42%',
        nota: 'Kamehameha I, who unified the archipelago, drawn from life by Louis Choris ' +
              'aboard the Rurik and lithographed in 1822. A state with treaties, ministers and a flag.',
        credito: 'Louis Choris · public domain · via Wikimedia Commons'
      },
      {
        anio: '1893',
        titulo: 'The overthrow',
        src: './media/fotos/hist-derrocamiento.jpg',
        enfoque: '18% 40%',
        nota: 'Sanford Dole, the long beard, and supporters of the coup watch a parade near ' +
              'ʻIolani Palace, January 1893, after U.S. Marines landed and the queen yielded under protest.',
        credito: 'Hawaiʻi State Archives · public domain · via Wikimedia Commons'
      },
      {
        anio: '1898',
        titulo: 'The last morning',
        src: './media/fotos/hist-anexion-antes.jpg',
        enfoque: '50% 30%',
        nota: 'The Hawaiian flag over ʻIolani Palace on the morning of 12 August 1898, ' +
              'hours before the annexation ceremony. Photograph by F. J. Lowrey.',
        credito: 'F. J. Lowrey · public domain · via Wikimedia Commons'
      },
      {
        anio: '1898',
        titulo: 'The flag comes down',
        src: './media/fotos/hist-anexion.jpg',
        enfoque: '45% 55%',
        nota: 'Raising the American flag over the former palace, 12 August 1898. The Kūʻē ' +
              'petitions against annexation had gathered more than 21,000 signatures; most ' +
              'Kānaka Maoli stayed away from the ceremony.',
        credito: 'Press plate, 1898 · public domain · via Wikimedia Commons'
      },
      {
        anio: '1959',
        titulo: 'Statehood, not independence',
        src: './media/fotos/hist-estado.jpg',
        enfoque: '50% 6%',
        encaje: 'contain',
        nota: 'The Honolulu Star-Bulletin of 12 March 1959. The strip at the bottom reads ' +
              '“First Class Citizens Now”, sixty-one years after annexation. Independence ' +
              'was not on the ballot.',
        credito: 'Honolulu Star-Bulletin · public domain · via Wikimedia Commons'
      }
    ]
  },

  /* ==========================================================================
     SECCION 7 · KAHAKAI, la misma playa, cinco visitas
     ========================================================================== */
  kahakai: {
    titulo: 'The same beach, five visits',
    nota: 'Waikīkī from 1907 to today. Drag the wheel.',
    items: [
      {
        anio: '1907',
        titulo: 'One hotel on the sand',
        src: './media/fotos/kahakai.jpg',
        enfoque: '50% 38%',
        nota: 'The Moana, opened 1901, and its pier stand nearly alone on Waikīkī beach, ' +
              'with Diamond Head behind.',
        credito: 'California Historical Society · public domain · via Wikimedia Commons'
      },
      {
        anio: '1927',
        titulo: 'Tourism arrives by steamship',
        src: './media/fotos/resort-1927.jpg',
        enfoque: '50% 40%',
        nota: 'Arman Manookian’s cover for the Royal Hawaiian banquet menu on the first voyage ' +
              'of Matson’s SS Malolo, 1927. The liner and the hotel were built for each other.',
        credito: 'Arman Manookian · public domain · via Wikimedia Commons'
      },
      {
        anio: 'c. 1956',
        titulo: 'The first wall',
        src: './media/fotos/resort-1956.jpg',
        enfoque: '35% 55%',
        nota: 'Waikīkī from the air around 1956: hotels line the beach road, and the ' +
              'neighbourhood behind begins to fill.',
        credito: 'U.S. Navy · public domain · via Wikimedia Commons'
      },
      {
        anio: '1969',
        titulo: 'The boom closes in',
        src: './media/fotos/resort-1969.jpg',
        enfoque: '55% 45%',
        nota: 'The pink Royal Hawaiian, the grandest hotel of 1927, hemmed in by concrete ' +
              'towers. December 1969.',
        credito: 'NOAA photo library · public domain · via Wikimedia Commons'
      },
      {
        anio: 'Today',
        titulo: 'The wall, completed',
        src: './media/fotos/resort-hoy.jpg',
        enfoque: '20% 70%',
        nota: 'Towers line the water at the foot of Diamond Head. The lodging inventory now ' +
              'grows mostly by converting housing, not by building hotels.',
        credito: 'Carol M. Highsmith, Library of Congress · public domain'
      }
    ]
  },

  /* ==========================================================================
     SECCION 9 · WAO AKUA, los desaparecidos, por fecha de ultimo registro
     ========================================================================== */
  'wao-akua': {
    titulo: 'The vanished',
    nota: 'Six of the birds Hawaiʻi lost, in order of their last record. ' +
          'Extinction is declared much later, when hope runs out.',
    items: [
      {
        anio: '1837',
        titulo: 'Oʻahu ʻōʻō · Moho apicalis',
        src: './media/fotos/ave-moho-apicalis.jpg',
        enfoque: '50% 30%',
        nota: 'Last collected in the hills behind Honolulu in 1837, as the sandalwood trade ' +
              'stripped its forests. Plate by John Gerrard Keulemans.',
        credito: 'J. G. Keulemans · public domain · via Wikimedia Commons'
      },
      {
        anio: 'c. 1898',
        titulo: 'Hawaiʻi mamo · Drepanis pacifica',
        src: './media/fotos/ave-mamo.jpg',
        enfoque: '50% 45%',
        nota: 'Its yellow feathers trimmed the cloaks of the aliʻi; a single cloak could take ' +
              'generations of careful catch-and-release. Last seen near Hilo around 1898. ' +
              'Plate by Keulemans, 1893.',
        credito: 'J. G. Keulemans · public domain · via Wikimedia Commons'
      },
      {
        anio: 'c. 1902',
        titulo: 'Hawaiʻi ʻōʻō · Moho nobilis',
        src: './media/fotos/ave-moho-nobilis.jpg',
        enfoque: '50% 40%',
        nota: 'What remains is a museum skin on a mount. The last confirmed record is from ' +
              '1902, in the forests above Hilo.',
        credito: 'Naturalis Biodiversity Center, Leiden · CC BY-SA 3.0'
      },
      {
        anio: 'c. 1904',
        titulo: 'Bishop’s ʻōʻō · Moho bishopi',
        src: './media/fotos/ave-moho-bishopi.jpg',
        enfoque: '50% 40%',
        nota: 'Last confirmed on Molokaʻi in 1904. Plate by Keulemans for Rothschild’s ' +
              'Avifauna of Laysan, 1893.',
        credito: 'J. G. Keulemans · public domain · via Wikimedia Commons'
      },
      {
        anio: '1960s',
        titulo: 'Kauaʻi ʻakialoa · Hemignathus procerus',
        src: './media/fotos/ave-akialoa.jpg',
        enfoque: '50% 35%',
        nota: 'A bill like a scythe, evolved for ʻōhiʻa bark. Its last records come from the ' +
              'Alakaʻi in the 1960s. Plate by F. W. Frohawk.',
        credito: 'F. W. Frohawk, Aves Hawaiienses · public domain · via Wikimedia Commons'
      },
      {
        anio: '1987',
        titulo: 'Kauaʻi ʻōʻō · Moho braccatus',
        src: './media/fotos/oo-keulemans.jpg',
        enfoque: '50% 58%',
        nota: 'The last of the whole family. Its final record: a vocal answer to a recorded ' +
              'call played by a field biologist, 28 April 1987.',
        credito: 'J. G. Keulemans · public domain · via Wikimedia Commons'
      }
    ]
  }
};

export default ANILLOS;
