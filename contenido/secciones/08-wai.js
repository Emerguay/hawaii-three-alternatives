// ---------------------------------------------------------------------------
// 08-wai.js  ·  SECCION 8  ·  racimo "damage"
// "The water, the house and the way out"
// ---------------------------------------------------------------------------
// Comentarios en espanol sin tildes (ASCII), como pide el contrato. Los
// terminos en ʻolelo Hawaiʻi SI llevan ʻokina U+02BB y kahako. UTF-8 sin BOM.
//
// CINCO RESULTADOS, cada uno con cifra y fecha, y una disputa presentada como
// disputa. Tres cautelas del dossier que esta seccion cumple al pie:
//   1. LAHAINA. Ninguna superficie quemada va a tamano de titular. Las
//      fuentes dan 2.101 acres, 2.170 acres, 29,60 km2 en 18 areas quemadas y
//      mas de 17.000 acres para los cuatro incendios juntos, y no existe capa
//      oficial descargable del perimetro. Lo que SI esta verificado contra la
//      propia capa del condado son los 2.075 totales perdidos sobre 7.602
//      registros. Ese es el dato que se publica.
//   2. NA WAI ʻEHA. Los mgd restituidos en 2010 y 2014 que circulan (12,5 y
//      24,5) NO los sostiene la fuente citada, y no suman. No se publica
//      ningun caudal restituido: se publica la cronologia judicial, que si
//      esta sostenida. East Maui si tiene volumenes verificados, pero la
//      fuente es parte litigante y eso va en pantalla.
//   3. EL CENSO DIARIO, no las llegadas. Las llegadas por isla doble-cuentan
//      a quien salta de isla en isla. La nota metodologica es fija y visible.
// ---------------------------------------------------------------------------

export default {
  id: 'wai',
  n: 8,
  moku: 'damage',
  isla: 'maui',
  estrato: 'kula kai',
  escena: 'info-wai',          // antes: 'wai' (escena larga, sigue en el repo)

  titulo: 'Wai',
  tituloEn: 'The water, the house and the way out',
  entradilla: 'Five results with a figure and a date, and one dispute left standing as a dispute: who is allowed to name the cause.',
  rubrica: 'Development results',
  puntos: 2.0,
  minutos: 3.5,

  texto: [
    'A development model is judged by what it leaves behind. Five results, each with a figure and a date. One of them is not a result but an argument about a result, and we leave it that way, because in a post-development reading the fight over who may name a cause is itself the finding.',

    '**The house.** In 2024 the median single-family home in Hawaiʻi cost 950,000 dollars, up 6 per cent on 2023, and the median condominium 600,000, down 6 per cent; three of the four counties were above a million for single-family. Carrying the median house required a gross income of about 187,000 dollars, **190 per cent of the median household income**, and the condominium about 126,000, or 126 per cent. *Fewer than one in four* households could pay the mortgage on the median home [[uhero-factbook-2025]]. The 2026 edition reports a slight improvement, a little over 180 per cent for single-family and around 110 for condominiums, and keeps the word *severe*; a mid-2026 commentary notes that a mortgage rate near 6.9 per cent erases most of that gain [[uhero-factbook-2026]]. Who is buying: in 2024, 20 per cent of single-family sales and 31 per cent of condominium sales went to out-of-state buyers [[uhero-factbook-2025]]. Who is not: there are 34 affordable and available rental homes for every 100 extremely-low-income households [[nlihc-perfil-hawaii]], and the state’s own planning study put the shortfall at 64,490 units to 2027, two thirds of which would have to be affordable at 80 per cent of area median income or below [[hhps-2024]]. Production in the 2010s ran at less than a third of the 1970s rate, and the median home is now 44 years old, against 39 in 2018 [[uhero-factbook-2025]].',

    '**The reparation that does not arrive.** The Hawaiian Home Lands trust dates from 1921. In October 2020, Rob Perez of the *Honolulu Star-Advertiser* and Agnel Philip of *ProPublica* reported a waiting list of 23,000 people and more than 2,000 beneficiaries who had died waiting, and called that count a *severe undercount*, because the agency records a death only when a family supplies the death certificate [[propublica-dhhl]]. Two numbers, one date, and a mechanism that guarantees the number is low.',

    '**The way out.** For five consecutive years net domestic out-migration was negative: −9,849, −15,999, −11,327, −8,486, −8,876 across the annual periods from July 2020 to July 2025, **54,537 people in all**. Natural increase fell from +3,286 to +2,024 over the same years, and the resident population went from 1,455,267 on 1 April 2020 to 1,432,820 on 1 July 2025, a loss of 22,447, or 1.5 per cent. The state data centre calls the domestic outflow *persistent*, and warns that its published components do not sum exactly to the yearly change [[hsdc-pe-2025]]. Then the single datum that defines this work: in the 2020 Census, **47 per cent of Native Hawaiians lived in Hawaiʻi and 53 per cent on the continent**, where in 2010 the proportion had been 55 to 45 the other way, on 680,442 counted across the United States, 29 per cent more than in 2010. The five states holding the largest populations outside Hawaiʻi are California, Washington, Nevada, Texas and Oregon, in that order [[oha-censo-2020]]. A people can lose its territory without a single border moving.',

    '**The water.** **Nā Wai ʻEhā**, the four great waters of central Maui, Waiheʻe, Waiehu, Wailuku (ʻĪao) and Waikapū, have been diverted for more than a century. Hawaiian Commercial & Sugar closed in 2016, and in 2021 the Commission on Water Resource Management nevertheless issued a decision holding the flows that had been set while the mill ran at full capacity. In June 2024 the state Supreme Court sided with the communities and with the Office of Hawaiian Affairs: the Commission had failed its duty to restore flows once intensive cultivation ended, and the case went back for restoration as far as practicable. Reaches of ʻĪao and Waikapū remain dry [[hsc-na-wai-eha-2024]]. We print no figure for restored flow, and that is deliberate: the volumes that circulate for the 2010 and 2014 decisions are not supported by the source they are attributed to, and they do not add up [[earthjustice-caudales]]. In East Maui the numbers do exist. A thirty-year licence of up to **94.45 million gallons a day**, 87.95 of them commercial, was rejected by the Board of Land and Natural Resources; a revocable permit for 2026 was authorised at 41.72; the Environmental Court capped 2026 diversions at **31.5** and on 21 July 2026 revoked the permit outright, with the contested case set for the autumn of 2026 [[nhlc-east-maui]]. Our source for those volumes is the Native Hawaiian Legal Corporation, which is a party to the case. We say so instead of laundering it.',

    '**Lahaina.** The last sugar harvest in Lahaina was cut on 12 September 1999 [[hdoa-historia-agricultura]]. The fire came on 8 August 2023. A 2024 report by the Maui Fire Department and the ATF found it accidental, originating in the re-energisation of broken power lines; the utility had already pointed at its own lines [[mfd-atf-2024]]. On fuel, the *Washington Post* investigation places the ignition in an unmanaged fallow parcel on a slope north of the town and documents guinea grass, *Megathyrsus maximus*, as extremely drought-resistant, able to raise flame height and to displace native vegetation [[wapo-guinea-grass]]. The water link is where the dispute lives. Earthjustice and the Native Hawaiian Legal Corporation argue that a century of diversion turned Lahaina into dryland colonised by exotic grasses and erased channels that would have worked as firebreaks; the *Post* attributes the spread mainly to the grass; a developer it consulted called the grass a red herring [[wapo-guinea-grass]]. The county’s own damage layer holds 7,602 records, of which **2,075 are total losses** and 5,316 are recorded as not damaged [[maui-capa-danos]]. We do not put a burned area on screen: our sources give 2,101 acres, 2,170 acres, 29.60 square kilometres across eighteen burn areas, and more than 17,000 acres for the four fires together, and no official perimeter is published as a downloadable layer [[lahaina-superficie-disputa]]. The death toll moved three times, a projected 115 held for almost a month, 97 after forensic analysis on 15 September 2023, and 102 by June 2024, when the last case was announced [[mfd-atf-2024]]. Even the counting was contested.',

    '**The load.** Measured honestly, tourist pressure is not an annual arrivals figure but how many visitors are standing on an island on an average day. In 2025 the average daily visitor census was equivalent to **38.9 visitors for every 100 residents on Kauaʻi**, 33.9 in Maui County, 17.2 on Hawaiʻi Island, 11.0 on Oʻahu and 16.0 statewide, 229,439 visitors present on an average day, against 230,918 in 2024, on 9,642,991 arrivals, down 0.6 per cent, with spending of 21.75 billion dollars, up 5.7 per cent [[dbedt-26-04]]. The ratios are our own arithmetic over the official daily census and the official resident counts [[hsdc-pe-2025]]. We use the daily census and not arrivals because arrivals by island double-count anyone who island-hops, which is why the island figures sum to more than the state total. The shape of the result is the opposite of what a visitor expects: the pressure is not greatest where the airport is busiest. It is greatest on the two smallest economies.'
  ],

  destacado: {
    cita: 'severe undercount',
    atribucion: 'Rob Perez (Honolulu Star-Advertiser) and Agnel Philip (ProPublica), 24 October 2020, on the count of Hawaiian Home Lands beneficiaries who died on the waiting list'
  },

  // Las 2-3 cifras que salen en la diapositiva 2 (indices en `cifras`).
  clave: [0, 1, 5],

  cifras: [
    { valor: '190', unidad: '%', etiqueta: 'of median household income needed to buy the median home, 2024', fuente: 'uhero-factbook-2025', confianza: 'alta' },
    { valor: '53', unidad: '%', etiqueta: 'of Native Hawaiians living outside Hawaiʻi, 2020 Census', fuente: 'oha-censo-2020', confianza: 'alta' },
    { valor: '54,537', unidad: 'people', etiqueta: 'net domestic out-migration, July 2020 to July 2025', fuente: 'hsdc-pe-2025', confianza: 'alta' },
    { valor: '38.9', unidad: 'per 100 residents', etiqueta: 'average daily visitor census on Kauaʻi, 2025', fuente: 'dbedt-26-04', confianza: 'alta' },
    { valor: '31.5', unidad: 'mgd', etiqueta: 'court cap on East Maui diversions for 2026', fuente: 'nhlc-east-maui', confianza: 'media' },
    { valor: '2,075', unidad: 'total losses', etiqueta: 'buildings recorded as total losses, Lahaina', fuente: 'maui-capa-danos', confianza: 'alta' }
  ],

  // -------------------------------------------------------------------------
  // escenaDatos  ·  lo que dibuja esc-wai.js
  // -------------------------------------------------------------------------
  // TRES BLOQUES ENCADENADOS, en este orden y sin scroll horizontal:
  //   A. `ocupacion`  siluetas: 100 de residente y N de visitante, por isla.
  //   B. `tijera`     la asequibilidad: la referencia del 100 % y lo que hace
  //                   falta de verdad. Se abre hasta 190 y se detiene.
  //   C. `volteo`     dos barras apiladas al 100 % que se cruzan sobre el 50.
  // El bloque D (`salida`) es OPCIONAL: si no cabe a 375 px, se omite.
  // Reglas: todo rotulo visible sale de aqui, ya escrito en ingles. Un valor
  // con `aprox: true` se pinta con el signo que diga `comparador`, nunca
  // redondeado en silencio. `notaFija` se dibuja SIEMPRE, no en un tooltip.
  // -------------------------------------------------------------------------
  escenaDatos: {

    // ---- A. LA OCUPACION DIARIA -----------------------------------------
    ocupacion: {
      anio: 2025,
      titulo: 'Visitors present on an average day, per 100 residents',
      unidad: 'per 100 residents',
      base: 100,                       // siluetas de residente por isla
      notaFija: 'We use the average daily visitor census, not arrivals: arrivals by island double-count anyone who island-hops, which is why the island figures sum to more than the state total.',
      notaDenominador: 'Resident counts are the 1 July 2025 estimates of the Hawaiʻi State Data Center. The ratios are our own arithmetic.',
      islas: [
        { id: 'kauai',   nombre: 'Kauaʻi',        porCien: 38.9, censoDiario: 28534,  residentes: 73400,  orden: 1 },
        { id: 'maui',    nombre: 'Maui County',   porCien: 33.9, censoDiario: 54492,  residentes: 160674, orden: 2,
          desglose: [
            { id: 'maui',     nombre: 'Maui',     censoDiario: 53643 },
            { id: 'lanai',    nombre: 'Lānaʻi',   censoDiario: 437 },
            { id: 'molokai',  nombre: 'Molokaʻi', censoDiario: 412 }
          ] },
        { id: 'hawaii',  nombre: 'Hawaiʻi Island', porCien: 17.2, censoDiario: 36104, residentes: 210043, orden: 3 },
        { id: 'oahu',    nombre: 'Oʻahu',          porCien: 11.0, censoDiario: 108400, residentes: 988703, orden: 4 }
      ],
      estado: {
        nombre: 'State of Hawaiʻi',
        porCien: 16.0,
        censoDiario: 229439,
        censoDiarioAnterior: 230918,
        anioAnterior: 2024,
        residentes: 1432820
      },
      contexto: {
        llegadas: 9642991,
        llegadasAnterior: 9701499,
        llegadasVarPct: -0.6,
        gastoMilesDeMillonesUSD: 21.75,
        gastoAnteriorMilesDeMillonesUSD: 20.58,
        gastoVarPct: 5.7
      },
      lectura: 'The pressure is not greatest where the airport is busiest. It is greatest on the two smallest economies.',
      fuente: 'dbedt-26-04',
      fuenteDenominador: 'hsdc-pe-2025',
      confianza: 'alta'
    },

    // ---- B. LA TIJERA DE ASEQUIBILIDAD -----------------------------------
    // Dos series, dos anos. La referencia del 100 % es el ingreso mediano del
    // hogar. La escena abre la tijera hasta 190 y se detiene con el ano.
    tijera: {
      titulo: 'Gross income needed to buy, as a share of median household income',
      unidad: '% of median household income',
      referencia: { pct: 100, etiqueta: 'what a median household earns' },
      tope: 200,                       // tope del eje, para que 190 no toque el borde
      series: [
        {
          id: 'unifamiliar',
          etiqueta: 'Median single-family home',
          destacar: true,
          puntos: [
            { anio: 2024, pct: 190, aprox: false, comparador: 'exacto',
              precioUSD: 950000, ingresoNecesarioUSD: 187000,
              fuente: 'uhero-factbook-2025', confianza: 'alta' },
            { anio: 2026, pct: 180, aprox: true, comparador: 'mas-de',
              precioUSD: null, ingresoNecesarioUSD: null,
              fuente: 'uhero-factbook-2026', confianza: 'alta' }
          ]
        },
        {
          id: 'condominio',
          etiqueta: 'Median condominium',
          destacar: false,
          puntos: [
            { anio: 2024, pct: 126, aprox: false, comparador: 'exacto',
              precioUSD: 600000, ingresoNecesarioUSD: 126000,
              fuente: 'uhero-factbook-2025', confianza: 'alta' },
            { anio: 2026, pct: 110, aprox: true, comparador: 'alrededor-de',
              precioUSD: null, ingresoNecesarioUSD: null,
              fuente: 'uhero-factbook-2026', confianza: 'alta' }
          ]
        }
      ],
      capaz: {
        texto: 'fewer than one in four households',
        fraccion: 0.25,
        comparador: 'menos-de',
        anio: 2024,
        fuente: 'uhero-factbook-2025',
        confianza: 'alta'
      },
      compradoresFuera: [
        { id: 'unifamiliar', etiqueta: 'single-family sales', pct: 20, anio: 2024, ventas: 6835 },
        { id: 'condominio',  etiqueta: 'condominium sales',   pct: 31, anio: 2024, ventas: null }
      ],
      notaFija: 'The 2026 figures are approximate as published; a mortgage rate near 6.9 per cent erases most of the improvement they show.',
      fuente: 'uhero-factbook-2025',
      confianza: 'alta'
    },

    // ---- C. EL VOLTEO 47 / 53 --------------------------------------------
    // Dos barras apiladas al 100 %. Se cruzan exactamente sobre la linea del
    // 50 %. El total flota al lado. Nada mas en pantalla.
    volteo: {
      titulo: 'Where Native Hawaiians live',
      lineaCruce: 50,
      etiquetaLinea: 'half',
      categorias: [
        { id: 'dentro', etiqueta: 'In Hawaiʻi',        color: '--isla-hawaii' },
        { id: 'fuera',  etiqueta: 'On the continent',  color: '--isla-kahoolawe' }
      ],
      estados: [
        { anio: 2010, dentro: 55, fuera: 45, total: null },
        { anio: 2020, dentro: 47, fuera: 53, total: 680442, destacar: true }
      ],
      totalEtiqueta: 'counted across the United States in 2020',
      variacionTotalPct: 29,
      variacionTotalEtiqueta: 'more than in 2010',
      estadosContinentales: ['California', 'Washington', 'Nevada', 'Texas', 'Oregon'],
      estadosContinentalesNota: 'The five states with the largest populations outside Hawaiʻi, in this order. No county-level claim is made.',
      lectura: 'The 2020 Census is the first in which most Kānaka Maoli live outside the archipelago.',
      fuente: 'oha-censo-2020',
      confianza: 'alta'
    },

    // ---- D. LA SALIDA (OPCIONAL) ----------------------------------------
    // Columnas: migracion domestica neta hacia abajo, crecimiento natural
    // hacia arriba, misma escala, cero con linea gruesa. Si no cabe a 375 px,
    // la escena puede omitir este bloque entero sin romper nada.
    salida: {
      opcional: true,
      titulo: 'Hawaiʻi does not lose people because fewer are born',
      unidad: 'people',
      periodos: ['2020-21', '2021-22', '2022-23', '2023-24', '2024-25'],
      domesticaNeta: [-9849, -15999, -11327, -8486, -8876],
      crecimientoNatural: [3286, 2236, 2267, 2033, 2024],
      sumaDomestica: -54537,
      poblacion: {
        inicio: { fecha: '2020-04-01', valor: 1455267 },
        fin: { fecha: '2025-07-01', valor: 1432820 },
        variacion: -22447,
        variacionPct: -1.5
      },
      notaFija: 'The published components do not sum exactly to the yearly population change; the data centre says so itself. The domestic outflow is described there as persistent.',
      fuente: 'hsdc-pe-2025',
      confianza: 'alta'
    },

    // ---- E. EL AGUA ------------------------------------------------------
    // Nada de Sankey. Na Wai ʻEha va como cronologia fechada SIN caudales.
    // East Maui si lleva volumenes, con el aviso de parte litigante visible.
    agua: {
      naWaiEha: {
        titulo: 'Nā Wai ʻEhā',
        glosa: 'the four great waters of central Maui',
        cauces: ['Waiheʻe', 'Waiehu', 'Wailuku (ʻĪao)', 'Waikapū'],
        sinCaudales: true,
        notaSinCaudales: 'We publish no restored-flow figure. The volumes that circulate for the 2010 and 2014 decisions are not supported by the source they are attributed to, and they do not add up.',
        cronologia: [
          { anio: 2016, texto: 'Hawaiian Commercial & Sugar closes.', confianza: 'alta' },
          { anio: 2021, texto: 'The Water Commission issues a decision holding the flows set while the mill ran at full capacity.', confianza: 'alta' },
          { anio: 2024, mes: 6, texto: 'The state Supreme Court finds the Commission failed its duty to restore flows once intensive cultivation ended, and remands the case.', destacar: true, confianza: 'alta' },
          { anio: 2026, texto: 'Reaches of ʻĪao and Waikapū remain dry.', confianza: 'alta' }
        ],
        fuente: 'hsc-na-wai-eha-2024',
        fuenteCautela: 'earthjustice-caudales'
      },
      eastMaui: {
        titulo: 'East Maui',
        unidad: 'mgd',
        avisoFuente: 'Our source for these volumes is a party to the case.',
        volumenes: [
          { id: 'licencia', etiqueta: 'Thirty-year licence sought', valor: 94.45, comercial: 87.95, estado: 'rejected by the Board of Land and Natural Resources' },
          { id: 'permiso', etiqueta: 'Revocable permit authorised for 2026', valor: 41.72, comercial: null, estado: 'revoked by the Environmental Court on 21 July 2026' },
          { id: 'tope', etiqueta: 'Court cap on 2026 diversions', valor: 31.5, comercial: null, estado: 'in force pending the contested case', destacar: true }
        ],
        vista: 'Contested case set for the autumn of 2026.',
        fuente: 'nhlc-east-maui',
        confianza: 'media'
      }
    },

    // ---- F. LAHAINA ------------------------------------------------------
    // Mosaico de registros, NO geometria y NO una cifra de acres grande.
    lahaina: {
      titulo: 'Lahaina',
      fechaIncendio: '2023-08-08',
      cadena: [
        { anio: 1999, mes: 9, dia: 12, texto: 'The last sugar harvest in Lahaina is cut.', fuente: 'hdoa-historia-agricultura', confianza: 'alta' },
        { anio: 2023, mes: 8, dia: 8, texto: 'The fire. A 2024 Maui Fire Department and ATF report finds it accidental, originating in the re-energisation of broken power lines.', fuente: 'mfd-atf-2024', confianza: 'alta' },
        { anio: 2023, texto: 'Ignition in an unmanaged fallow parcel on a slope north of town, in guinea grass (Megathyrsus maximus).', fuente: 'wapo-guinea-grass', confianza: 'alta' }
      ],
      // El mosaico: 7.602 celdas, de las que 2.075 se encienden.
      registros: {
        total: 7602,
        perdidaTotal: 2075,
        noDanados: 5316,
        etiquetaTotal: 'records in the county damage layer',
        etiquetaPerdidaTotal: 'total losses',
        etiquetaNoDanados: 'recorded as not damaged',
        fuente: 'maui-capa-danos',
        confianza: 'alta'
      },
      // Superficie: NO dibujar. Se muestra como lista de cifras en conflicto.
      superficie: {
        noDibujar: true,
        notaFija: 'No official perimeter is published as a downloadable layer, and our sources disagree. We show the disagreement instead of a number.',
        candidatas: [
          { valor: '2,101', unidad: 'acres', procedencia: 'county damage layer reading' },
          { valor: '2,170', unidad: 'acres', procedencia: 'a StoryMaps analysis' },
          { valor: '29.60', unidad: 'km²', procedencia: 'peer-reviewed study, across 18 burn areas' },
          { valor: '17,000+', unidad: 'acres', procedencia: 'all four fires together' }
        ],
        fuente: 'lahaina-superficie-disputa',
        confianza: 'media'
      },
      fallecidos: {
        valor: 102,
        etiqueta: 'deaths',
        revisiones: [
          { valor: 115, nota: 'projected count, held for almost a month' },
          { valor: 97, fecha: '2023-09-15', nota: 'after forensic analysis' },
          { valor: 102, fecha: '2024-06', nota: 'last case announced' }
        ],
        notaFija: 'Even the counting was contested. Our verification pass could not reach a primary source for the final figure.',
        fuente: 'mfd-atf-2024',
        confianza: 'media'
      },
      // La disputa, como disputa. Dos lecturas, ningun arbitro.
      disputa: {
        pregunta: 'Who is allowed to name the cause?',
        lecturas: [
          { id: 'agua', postura: 'A century of diversion turned Lahaina into dryland colonised by exotic grasses and erased channels that would have worked as firebreaks.', quien: 'Earthjustice and the Native Hawaiian Legal Corporation' },
          { id: 'pasto', postura: 'The spread is attributable above all to the grass.', quien: 'Washington Post investigation' },
          { id: 'descarte', postura: 'The grass is a red herring.', quien: 'a developer consulted by the Post' }
        ],
        cierre: 'For a post-development reading, the dispute is the finding, not a problem to resolve.',
        fuente: 'wapo-guinea-grass',
        confianza: 'alta'
      }
    }
  },

  // -------------------------------------------------------------------------
  // info  ·  textos cortos de la infografia compacta (esc-info-wai.js)
  // Un mapa pintado de Maui y tres lecturas del agua tomada. Toda cifra sale
  // de escenaDatos.agua y escenaDatos.lahaina; aqui solo van rotulos.
  // -------------------------------------------------------------------------
  info: {
    titulo: 'The water taken',
    lema: 'One island, three arguments about water: who keeps it, how much may leave, and who may say what its absence did.',
    pie: 'Schematic map, streams drawn, not surveyed. Sources: Hawaiʻi Supreme Court, 2024; Native Hawaiian Legal Corporation; Washington Post.',
    isla: 'Maui',
    pista: 'Tap a place on the map',
    modos: {
      naWaiEha: {
        tab: 'Nā Wai ʻEhā',
        kicker: 'Central Maui, diverted for more than a century',
        marcas: ['mill closes', 'flows held', 'court: restore', 'still dry'],
        leyenda: { zanja: 'diversion ditch', orden: 'restoration ordered, no figure published', seco: 'dry reach' }
      },
      eastMaui: {
        tab: 'East Maui',
        kicker: 'How much may leave the streams',
        comercial: 'commercial',
        unidadLarga: 'million gallons a day'
      },
      lahaina: {
        tab: 'Lahaina',
        cadena: [
          { fecha: '12 Sep 1999', texto: 'last sugar harvest' },
          { fecha: '8 Aug 2023', texto: 'the fire, from re-energised broken power lines' }
        ],
        chips: { agua: 'The water', pasto: 'The grass', descarte: 'A red herring' },
        marcas: { canales: 'channels that would have been firebreaks', parcela: 'fallow parcel, guinea grass' }
      }
    }
  },

  enlaces: ['kahakai', 'mahele', 'wao-akua', 'haena', 'molokai', 'kuleana'],

  fuentes: [
    'uhero-factbook-2025',
    'uhero-factbook-2026',
    'nlihc-perfil-hawaii',
    'hhps-2024',
    'propublica-dhhl',
    'hsdc-pe-2025',
    'oha-censo-2020',
    'hsc-na-wai-eha-2024',
    'earthjustice-caudales',
    'nhlc-east-maui',
    'hdoa-historia-agricultura',
    'mfd-atf-2024',
    'wapo-guinea-grass',
    'maui-capa-danos',
    'lahaina-superficie-disputa',
    'dbedt-26-04'
  ],

  glosario: ['wai', 'kula kai', 'Nā Wai ʻEhā', 'Waiheʻe', 'Waiehu', 'ʻĪao', 'Waikapū', 'Kānaka Maoli', 'Lahaina', 'Lānaʻi', 'Molokaʻi', 'Kauaʻi', 'Oʻahu']
}
