// ---------------------------------------------------------------------------
// 07-kahakai.js  ·  SECCION 7  ·  racimo "damage"  ·  HEROE
// "The resort front: what was built, and on what"
// ---------------------------------------------------------------------------
// Comentarios en espanol sin tildes (ASCII), como pide el contrato. Los
// terminos en ʻolelo Hawaiʻi SI llevan ʻokina U+02BB y kahako. UTF-8 sin BOM.
//
// REGLA QUE GOBIERNA ESTA SECCION: el dossier verifico que los costes de los
// megaresorts NO estan sostenidos por fuente primaria (dim_estrategias,
// verificacion.refutados[18]). Por eso aqui el dinero se publica SIEMPRE con
// su conflicto y con su advertencia de fuente secundaria, y el argumento se
// apoya en el hecho (un activo revendido muy por debajo de su coste siete
// anos despues de abrir), no en la cifra. Lo mismo con los anos de apertura:
// de los cinco frentes el dossier solo fecha dos hitos. Los otros tres van
// con sinDato:true y la escena los pinta en gris hinahina. Eso no es un hueco
// del trabajo: es el metodo del trabajo, y se dice en pantalla.
//
// ISLA DOMINANTE: 'hawaii'. El unico objeto fechado y nombrado de la seccion
// -el Hyatt Regency Waikoloa de 1988- esta en Hawaiʻi Island. Maui queda para
// la seccion 8, que es Na Wai ʻEha, East Maui y Lahaina, para que los tres
// nodos del racimo "damage" entren con tres colores distintos.
// ---------------------------------------------------------------------------

export default {
  id: 'kahakai',
  n: 7,
  moku: 'damage',
  isla: 'hawaii',
  estrato: 'kahakai',
  escena: 'costa',

  titulo: 'Kahakai',
  tituloEn: 'The resort front: what was built, and on what',
  entradilla: 'Five stretches of coast on four islands, a decade of foreign capital, and a lodging inventory that grew by eating housing rather than by building hotels.',
  rubrica: 'Development results',
  puntos: 0.5,
  minutos: 2.5,

  texto: [
    'Up to this point the word *resort* has done a lot of work in this viewer without being measured. Here it becomes surface. Five fronts, four islands: **Kāʻanapali** and **Wailea** on Maui, **Ko Olina** on Oʻahu, **Waikōloa** on Hawaiʻi Island, **Poʻipū** on Kauaʻi. They took shape inside the same window in which the state’s own land-use instrument was moving ground out of agriculture, a study of reclassification petitions between 1975 and 1989 found that close to 24,000 acres left the agricultural district in those years [[uh-hilo-conversion]]. We give the total and not an annual average, because the two figures as they circulate do not reconcile: 3,000 acres a year across fifteen years would be 45,000, not 24,000.',

    'The money arrived with a date. After the Plaza Accord of September 1985 made dollar assets cheap, Japanese investors put **no less than 12 billion dollars** into Hawaiʻi between 1985 and 1995, against some **850 million** in the preceding ten years, with the largest single year in 1989 at nearly **5 billion** in net investment [[uhero-japon]]. The same study measures what that bought in the only unit that matters for a coastline: hotel rooms went from 60,000 in 1985 to a high of over 73,000 in 1992, and by the end of the 1980s Japanese owners held two-thirds of all high-end rooms in the archipelago [[uhero-japon]]. Press of the period counted, between 1983 and 1986 alone, at least fourteen hotels, five golf courses, three office buildings and thirteen large parcels changing hands [[prensa-burbuja-japonesa]].',

    'Two objects on that coast can be dated, and both come with a figure in dispute. The **Hyatt Regency Waikōloa** opened in 1988 and was described at the time as the most expensive hotel ever built; the cost appears as 360 million dollars in one passage and 775 million in another of the same source, so we print both and choose neither. The **Grand Wailea** opened in 1991 as the Grand Hyatt Wailea at an estimated 650 million; its developer lost control of the asset and the property sold for 263 million in 1998 [[megaresorts-secundarias]]. These amounts rest on secondary sources, encyclopaedia entries, a contractor’s portfolio, newspaper archives that have since gone dark, and we say so rather than lending them a precision they do not have. The argument does not need them. A resort changing hands for well under its build cost seven years after opening is the finding; the exact number is decoration.',

    'Three of the five fronts we cannot date at all. Our dossier holds no opening year for Kāʻanapali, Ko Olina or Poʻipū, and no Land Use Commission docket for any of the five, which means we cannot say that the Commission reclassified a given acreage on a given date for a given resort. The dockets exist and are public; we did not read them. So those prisms stay grey, and the rule is explicit: **we do not attribute a reclassification to a resort whose docket we have not opened.**',

    'The inventory tells the sharper story, and it is fully verified. Between 2014 and 2024 Hawaiʻi’s total lodging stock grew from **73,716 to 83,058 units**, about 12.7 per cent. Inside that total, **vacation-rental units went from 7,162 to 17,531**, a gain of 10,369, larger than the growth of the total itself, because condo-hotel units fell from 10,560 to 7,970 over the same decade. The vacation rental’s share of all lodging rose from 9.7 to **21.1 per cent** [[dbedt-vpi-2024]]. Read plainly: the last decade of tourism growth was not built as hotels. It was converted out of the housing stock, which is why it reappears as a result in the next section.',

    'One island shows what happens when the front is the whole territory. Dole closed the Lānaʻi pineapple operation in October 1992 [[hdoa-historia-agricultura]]; The Lodge at Kōʻele had opened in 1990 and Mānele Bay the year after [[megaresorts-secundarias]]; and in June 2012 Larry Ellison bought around 98 per cent of the island, some 88,000 acres, both resorts, the golf course and the water utility, from Castle & Cooke, at a price that was never confirmed and that we therefore do not state [[dbedt-propiedad-suelo]]. The state’s own land-ownership report puts the managing entity at 89,075 acres and the island at **99.0 per cent in the hands of large private owners**, against 58.9 per cent on Molokaʻi next door [[dbedt-propiedad-suelo]]. That gap between two neighbouring islands is the bridge to the third alternative, and Molokaʻi is where this viewer argues it was closed.'
  ],

  destacado: {
    cita: 'With the exception of just over 800 acres of government land, Lanai is entirely owned by entities controlled by a single investor, Larry Ellison.',
    atribucion: 'State of Hawaiʻi, DBEDT, land ownership report, 2025'
  },

  // Las 2-3 cifras que salen en la diapositiva 2 (indices en `cifras`).
  clave: [0, 2, 3],

  cifras: [
    { valor: '12', unidad: 'billion USD', etiqueta: 'Japanese investment in Hawaiʻi, 1985-1995 (no less than)', fuente: 'uhero-japon', confianza: 'alta' },
    { valor: '850', unidad: 'million USD', etiqueta: 'the same investment in the preceding decade', fuente: 'uhero-japon', confianza: 'alta' },
    { valor: '73,000', unidad: 'hotel rooms', etiqueta: 'peak in 1992, from 60,000 in 1985', fuente: 'uhero-japon', confianza: 'alta' },
    { valor: '17,531', unidad: 'units', etiqueta: 'vacation rentals in 2024, from 7,162 in 2014', fuente: 'dbedt-vpi-2024', confianza: 'alta' },
    { valor: '21.1', unidad: '%', etiqueta: 'vacation rentals as a share of all lodging, 2024', fuente: 'dbedt-vpi-2024', confianza: 'alta' },
    { valor: '99.0', unidad: '%', etiqueta: 'Lānaʻi held by large private owners', fuente: 'dbedt-propiedad-suelo', confianza: 'alta' }
  ],

  // -------------------------------------------------------------------------
  // escenaDatos  ·  lo que dibuja esc-costa.js
  // -------------------------------------------------------------------------
  // La escena extruye la huella construida sobre una costa a lo largo del
  // tiempo. Reglas duras que vienen del dossier y que la escena DEBE respetar:
  //   1. Un frente con sinDato:true NO se extruye: prisma plano, color
  //      var(--isla-kahoolawe), rotulo tomado de `rotuloSinDato`.
  //   2. Una cifra con `conflicto` se pinta con sus DOS valores a la vez, sin
  //      elegir y sin promediar.
  //   3. Nada que lleve `secundaria: true` puede ir a tamano de titular.
  //   4. Las barras de inventario de 2014 con valor null son dato ausente:
  //      gris hinahina, sin numero.
  // -------------------------------------------------------------------------
  escenaDatos: {

    rotuloSinDato: 'no opening year in our sources',
    rotuloSecundaria: 'secondary source',
    rotuloConflicto: 'sources disagree',

    // La ventana temporal del eje X de la escena.
    ventana: {
      desde: 1975,
      hasta: 2026,
      // Marcas verticales con etiqueta. La escena las dibuja como lineas finas.
      marcas: [
        { anio: 1985, etiqueta: 'Plaza Accord', fuente: 'uhero-japon', confianza: 'alta' },
        { anio: 1989, etiqueta: 'peak year of net investment', fuente: 'uhero-japon', confianza: 'alta' },
        { anio: 1991, etiqueta: 'the bubble bursts', fuente: 'uhero-japon', confianza: 'alta' }
      ],
      // Rango dentro del cual el distrito agricola perdio suelo.
      conversion: {
        desde: 1975,
        hasta: 1989,
        acres: 24000,
        aproximado: true,
        etiqueta: 'acres out of the agricultural district, 1975-1989',
        nota: 'Total only. The annual average that circulates (3,000 acres/year) does not reconcile with this total.',
        fuente: 'uh-hilo-conversion',
        confianza: 'media'
      }
    },

    // LOS SEIS FRENTES. Orden de dibujo: de norte a sur no importa; la escena
    // los coloca por `isla` y usa var(--isla-<isla>) para el color.
    // `hitos` puede venir vacio: entonces sinDato es true.
    frentes: [
      {
        id: 'waikoloa',
        nombre: 'Waikōloa',
        isla: 'hawaii',
        sinDato: false,
        hitos: [
          {
            anio: 1988,
            nombre: 'Hyatt Regency Waikōloa',
            descripcion: 'described at the time as the most expensive hotel ever built',
            inversion: {
              conflicto: true,
              valores: [360, 775],
              unidad: 'million USD',
              nota: 'The same source gives 360 million in one passage and 775 million in another. We print both.',
              secundaria: true,
              fuente: 'megaresorts-secundarias',
              confianza: 'media'
            }
          }
        ]
      },
      {
        id: 'wailea',
        nombre: 'Wailea',
        isla: 'maui',
        sinDato: false,
        hitos: [
          {
            anio: 1991,
            nombre: 'Grand Wailea',
            descripcion: 'opened as the Grand Hyatt Wailea; the developer lost control of the asset',
            inversion: {
              conflicto: false,
              valores: [650],
              unidad: 'million USD',
              aproximado: true,
              secundaria: true,
              fuente: 'megaresorts-secundarias',
              confianza: 'media'
            },
            // Segundo evento del mismo hito: la reventa. La escena puede
            // dibujarlo como una caida sobre el mismo prisma.
            reventa: {
              anio: 1998,
              valor: 263,
              unidad: 'million USD',
              etiqueta: 'resold in 1998',
              secundaria: true,
              fuente: 'megaresorts-secundarias',
              confianza: 'media'
            }
          }
        ]
      },
      {
        id: 'kaanapali',
        nombre: 'Kāʻanapali',
        isla: 'maui',
        sinDato: true,
        hitos: [],
        nota: 'Named in the dossier as one of the five fronts under construction across the 1975-1989 window. No opening year, no LUC docket read.'
      },
      {
        id: 'ko-olina',
        nombre: 'Ko Olina',
        isla: 'oahu',
        sinDato: true,
        hitos: [],
        nota: 'Named in the dossier as one of the five fronts under construction across the 1975-1989 window. No opening year, no LUC docket read.'
      },
      {
        id: 'poipu',
        nombre: 'Poʻipū',
        isla: 'kauai',
        sinDato: true,
        hitos: [],
        nota: 'Named in the dossier as one of the five fronts under construction across the 1975-1989 window. No opening year, no LUC docket read.'
      },
      {
        id: 'lanai',
        nombre: 'Lānaʻi',
        isla: 'lanai',
        sinDato: false,
        esIslaEntera: true,
        hitos: [
          {
            anio: 1990,
            nombre: 'The Lodge at Kōʻele',
            descripcion: 'a plantation island becomes a resort island',
            inversion: null,
            secundaria: true,
            fuente: 'megaresorts-secundarias',
            confianza: 'media'
          },
          {
            anio: 1991,
            nombre: 'Mānele Bay',
            descripcion: 'the second resort opens the year after the first',
            inversion: null,
            secundaria: true,
            fuente: 'megaresorts-secundarias',
            confianza: 'media'
          },
          {
            anio: 1992,
            nombre: 'Dole closes the pineapple operation',
            descripcion: 'October 1992',
            inversion: null,
            fuente: 'hdoa-historia-agricultura',
            confianza: 'alta'
          },
          {
            anio: 2012,
            nombre: 'about 98 per cent of the island changes owner',
            descripcion: 'June 2012: some 88,000 acres, both resorts, the golf course and the water utility',
            inversion: {
              conflicto: false,
              valores: [],
              unidad: null,
              precioNoRevelado: true,
              nota: 'The price was never confirmed in a primary document. We state no figure.',
              fuente: 'dbedt-propiedad-suelo',
              confianza: 'alta'
            }
          }
        ]
      }
    ],

    // LOS TRES HITOS DEL CAPITAL. No hay serie anual verificada: son tres
    // magnitudes acumuladas, no una curva. La escena NO debe interpolarlas.
    capital: {
      unidad: 'million USD',
      sinSerieAnual: true,
      nota: 'Three published magnitudes, not an annual series. Do not interpolate a curve between them.',
      hitos: [
        { periodo: '1975-1984', desde: 1975, hasta: 1984, valor: 850, comparador: 'aprox', etiqueta: 'the preceding decade' },
        { periodo: '1985-1995', desde: 1985, hasta: 1995, valor: 12000, comparador: 'no-menos-de', etiqueta: 'the window' },
        { periodo: '1989', desde: 1989, hasta: 1989, valor: 5000, comparador: 'casi', etiqueta: 'largest single year, net investment' }
      ],
      fuente: 'uhero-japon',
      confianza: 'alta'
    },

    // HABITACIONES DE HOTEL. Dos puntos verificados literalmente, con su
    // comparador: 73.000 es "mas de", no exacto.
    habitaciones: {
      unidad: 'hotel rooms',
      puntos: [
        { anio: 1985, valor: 60000, comparador: 'exacto' },
        { anio: 1992, valor: 73000, comparador: 'mas-de' }
      ],
      cuota: {
        valor: 66.7,
        texto: 'two-thirds of all high-end rooms',
        cuando: 'by the end of the 1980s',
        propietario: 'Japanese owners'
      },
      fuente: 'uhero-japon',
      confianza: 'alta'
    },

    // INVENTARIO DE ALOJAMIENTO POR TIPO Y ANO. Verificado en la pagina 7 del
    // Visitor Plant Inventory 2024. Donde el valor de 2014 es null, el dossier
    // no extrajo ese tipo para ese ano: dato ausente, gris hinahina, sin cifra.
    inventario: {
      anios: [2014, 2024],
      unidad: 'lodging units',
      total: {
        2014: 73716,
        2024: 83058,
        derivado2014: true,
        notaDerivado: '2014 total derived from the published 2024 total (83,058) and the published growth of the period (+9,342). Consistent with the published 2014 vacation-rental share of 9.7 per cent.',
        crecimientoPct: 12.7
      },
      tipos: [
        { id: 'hotel', etiqueta: 'Hotel', 2014: null, 2024: 44101 },
        { id: 'condo-hotel', etiqueta: 'Condo-hotel', 2014: 10560, 2024: 7970 },
        { id: 'timeshare', etiqueta: 'Timeshare', 2014: null, 2024: 12180 },
        { id: 'alquiler-vacacional', etiqueta: 'Vacation rental', 2014: 7162, 2024: 17531, destacar: true },
        { id: 'otros', etiqueta: 'Other', 2014: null, 2024: 1276 }
      ],
      // Las tres frases que la escena puede rotular, ya escritas en ingles.
      lecturas: [
        'Vacation rentals grew by 10,369 units, more than the total grew (+9,342).',
        'Condo-hotel units fell from 10,560 to 7,970 over the same decade.',
        'The vacation rental went from 9.7 to 21.1 per cent of all lodging.'
      ],
      cuotaAlquilerVacacional: { 2014: 9.7, 2024: 21.1 },
      fuente: 'dbedt-vpi-2024',
      confianza: 'alta'
    },

    // PROPIEDAD DEL SUELO. Las dos islas vecinas, para el puente a la §12.
    propiedad: {
      unidad: '% of island held by large private owners',
      islas: [
        { id: 'lanai', nombre: 'Lānaʻi', pct: 99.0, acresEntidad: 89075, nombreEntidad: 'Pūlama Lānaʻi', publicoAcres: 800, comparadorPublico: 'poco-mas-de' },
        { id: 'molokai', nombre: 'Molokaʻi', pct: 58.9, acresEntidad: null, nombreEntidad: null, publicoAcres: null, comparadorPublico: null }
      ],
      fuente: 'dbedt-propiedad-suelo',
      confianza: 'alta'
    }
  },

  enlaces: ['wao-kanaka', 'konohiki', 'wai', 'molokai'],

  fuentes: [
    'uhero-japon',
    'prensa-burbuja-japonesa',
    'uh-hilo-conversion',
    'megaresorts-secundarias',
    'dbedt-vpi-2024',
    'dbedt-propiedad-suelo',
    'hdoa-historia-agricultura'
  ],

  glosario: ['kahakai', 'ahupuaʻa', 'Kāʻanapali', 'Waikōloa', 'Poʻipū', 'Lānaʻi', 'Molokaʻi', 'Kōʻele', 'Mānele']
}
