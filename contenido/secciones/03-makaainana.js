// Seccion 3, makaainana · racimo origin · rubrica: descripcion del pais (1,5 de 2,5)
// El RETRATO, no el dano. El dano vive en la seccion 8 (wai) y en la 7 (kahakai), y se dice en pantalla.
// Texto visible en ingles. Claves e identificadores en espanol sin tildes.

export default {
  id: 'makaainana',
  n: 3,
  moku: 'origin',
  isla: 'maui',
  estrato: 'wao kanaka',
  escena: 'info-makaainana',          // antes: 'retrato' (escena larga, sigue en el repo)

  titulo: 'Makaʻāinana',
  tituloEn: 'The people, the money and the pantry',
  entradilla: 'Who lives here, what pays for it, and where the food comes from. The damage has its own nodes, and they are named below.',
  rubrica: 'Country description',
  puntos: 1.5,
  minutos: 3,

  texto: [
    'This node is the portrait, not the damage. Water, diverted streams and housing are node 8, **Wai**; the resort front and what it was built on is node 7, **Kahakai**. Saying so here means no one has to look for them twice. What this node holds is a population with no majority in it. On the race-alone measure at 1 July 2025: **Asian alone 36.7%**, White alone 25.3%, **two or more races 24.6%**, Native Hawaiian and Other Pacific Islander alone 10.9%, Black alone 2.0%, American Indian and Alaska Native alone 0.5% [[dbedt-poblacion-2025]]. The multiracial share is *about five times higher than its national counterpart*, which is 4.9%. By county the picture inverts: in Honolulu the largest single group is Asian alone, 42.6%, while in Hawaiʻi County the largest is two or more races, 29.4%.',
    'Then the warning that earns the point. The same people produce two different numbers depending on how the question is asked: Native Hawaiian and Other Pacific Islander **alone** is 10.9%, while **alone or in combination** is 27.5%. The state’s own report explains why, *the sum of the individual categories may sum to more than 100% because people who reported more than one race were tallied in each race category*, and the same doubling runs through the other groups: Asian 56.8%, White 44.0%, Hispanic of any race 10.6% against 20.5% nationally [[dbedt-poblacion-2025]]. In 2020, within the state, there were 94,025 Native Hawaiians on the race-alone measure, 6.5% of the population, and 317,497 alone or in combination, 21.8% [[dbedt-hawaianos-2020]]. Any sentence about how many Native Hawaiians there are is incomplete until it says which question was asked. A viewer that prints both figures side by side is not hedging; it is refusing to let a methodological choice pass as a fact.',
    'Population, with a common intuition corrected. There were **1,432,820 residents** at 1 July 2025, against 1,434,952 a year earlier and 22,447 fewer than the 1 April 2020 census base: −1.5% in five years [[census-hi-pe-2025]]. But *people are leaving* is not what the state’s own daily components file says. Per day: total change **+13.04**; natural change +6.22, from 40.22 births and 34.00 deaths; net migration +7.05, made of **−25.54 domestic** and **+32.58 international** [[dbedt-daily-est-2025]]. Hawaiʻi loses residents to the continent and replaces them with arrivals from abroad. The total rises, and it is not the same population. Alongside that, the figure that frames this whole project: of 680,442 Native Hawaiians counted in the United States in 2020, 47% lived in Hawaiʻi and 53% on the continent, where in 2010 the split was 55 to 45 [[oha-censo-2020]]. The population is also ageing fast, median age 40.7 to 42.1 between 2020 and 2025, and the share aged 65 and over from 19.5% to 22.6%, against 18.9% nationally [[dbedt-poblacion-2025]].',
    'What pays for it. Visitor spending in 2024 came to **23,910 million dollars**. Tourism’s direct and indirect contribution to state GDP was 18,920 million, **16.1%**, with 2,195 million in taxes and 170,328 jobs; adding induced effects gives 25,903 million, **22.0%**, and 227,157 jobs [[dbedt-turismo-2026]]. The series shows how exposed the structure is: 17.4% in 2019, 5.8% in 2020, 12.8%, 17.2%, 16.9%, 16.1%. And the weight is not shared. Measured against each county’s own GDP in 2024: **Kauaʻi 33.3%**, Maui 26.0%, Hawaiʻi 18.9%, Honolulu 13.1%. The smaller the island, the closer to monoculture. Arrivals in 2024 were 9,701,499, against 9,657,607 in 2023 [[dbedt-visitantes-2024]], about 6.8 arrivals for every resident, which is our own division and not a published ratio. One caution about the denominator: UHERO reports 16.4% from the identical 18,920 million, because the state GDP figure was revised [[uhero-waikiki-2026]]. We print the percentage with its source attached, because a percentage without its denominator is an opinion.',
    'The second pillar is harder to put a number on, and that is the finding. The Institute for Policy Studies puts the military contribution at 7,200 million dollars, **6.4% of state GDP** [[ips-true-cost-2026]]. The state’s own military liaison office, MACRO, puts defense spending in 2023 at 10,200 million, **about 9%** from direct activity, and the total economic contribution at 17,400 million once indirect and induced effects are counted [[macro-factbook-2026]]. The two reports cite each other, so the disagreement is real and public rather than a reporting error. A third reading circulates at around 16%, and no source we could open states it; the only way to reach that neighbourhood is to divide MACRO’s 17,400 million by state GDP yourself. So that is what the dial’s third needle is, drawn dashed and labelled as ours. The size of the military in this economy is not a measurement. It is an argument with a method attached, and the dial shows the methods rather than averaging them away.',
    'And the pantry. The state’s own climate portal says *Hawaiʻi imports approximately 85–90% of its food*, and on the same page ties that dependence to the cost of living [[climate-hawaii-food]]. Follow the footnote and the figure acquires a date. The 2012 Office of Planning strategy prints *Between 85-90% of Hawaii\'s food is imported* with footnote mark 1, and reasons from 2004-2005 food spending, *Assuming that 85% of the food we consume is imported* [[op-dbedt-2012-food]]. Footnote 1 names its parent: Leung and Loke, *Economic Impacts of Increasing Hawaii\'s Food Self-Sufficiency*, Economic Issues EI-6, College of Tropical Agriculture and Human Resources, University of Hawaii, December 2008 [[leung-loke-2008-ei6]]. The one traceable academic estimate is later and slightly higher: an 88.4% modified import dependency ratio on 2010 data, published with its own account of what such estimates cannot do [[loke-leung-2013]]. So the number every slide in Hawaiʻi repeats is inherited from a calculation on spending from two decades ago and has not been recomputed since. The most fertile ground in the country depends on a ship, and nobody is currently measuring by how much. That is the opening the three alternatives in this cloud walk through.'
  ],

  destacado: {
    cita: 'The sum of the individual categories may sum to more than 100% because people who reported more than one race were tallied in each race category.',
    atribucion: 'DBEDT State Data Center, Hawaii Population Characteristics 2025 (June 2026)'
  },

  // Las 2-3 cifras que salen en la diapositiva 2 (indices en `cifras`).
  clave: [2, 7, 9],

  cifras: [
    { valor: '1,432,820', unidad: 'residents', etiqueta: 'Resident population at 1 July 2025; 22,447 fewer than the 1 April 2020 census base (−1.5%)', fuente: 'census-hi-pe-2025', confianza: 'alta' },
    { valor: '36.7 / 25.3 / 24.6 / 10.9', unidad: '%', etiqueta: 'Race alone, 1 July 2025: Asian / White / two or more races / Native Hawaiian and Other Pacific Islander', fuente: 'dbedt-poblacion-2025', confianza: 'alta' },
    { valor: '10.9 → 27.5', unidad: '%', etiqueta: 'Native Hawaiian and Other Pacific Islander: alone, then alone or in combination. Same people, two questions', fuente: 'dbedt-poblacion-2025', confianza: 'alta' },
    { valor: '+13.04', unidad: 'people/day', etiqueta: 'Net daily population change: −25.54 domestic migration, +32.58 international, +6.22 natural', fuente: 'dbedt-daily-est-2025', confianza: 'alta' },
    { valor: '53', unidad: '%', etiqueta: 'Share of the 680,442 Native Hawaiians counted in the United States in 2020 who lived on the continent; it was 45% in 2010', fuente: 'oha-censo-2020', confianza: 'alta' },
    { valor: '16.1 / 22.0', unidad: '%', etiqueta: 'Tourism in state GDP 2024: direct and indirect, then with induced effects', fuente: 'dbedt-turismo-2026', confianza: 'alta' },
    { valor: '33.3', unidad: '%', etiqueta: 'Tourism in Kauaʻi County’s own GDP, 2024, against 13.1% in Honolulu', fuente: 'dbedt-turismo-2026', confianza: 'alta' },
    { valor: '9,701,499', unidad: 'arrivals', etiqueta: 'Visitor arrivals in 2024, against 9,657,607 in 2023', fuente: 'dbedt-visitantes-2024', confianza: 'alta' },
    { valor: '6.4 vs 9', unidad: '%', etiqueta: 'The military in state GDP: Institute for Policy Studies against the state’s own MACRO office', fuente: 'ips-true-cost-2026', confianza: 'alta' },
    { valor: '85–90', unidad: '%', etiqueta: 'Food imported, as the state climate portal states it; the figure descends from a 2008 calculation on 2004-2005 spending', fuente: 'climate-hawaii-food', confianza: 'alta' },
    { valor: '88.4', unidad: '%', etiqueta: 'Modified import dependency ratio on 2010 data, the one traceable academic estimate', fuente: 'loke-leung-2013', confianza: 'alta' }
  ],

  escenaDatos: {
    // Aviso en pantalla: esta seccion es el retrato. El dano tiene sus propios nodos.
    aviso: {
      texto: 'This is the portrait, not the damage. Water and housing are node 8, Wai. The resort front is node 7, Kahakai.',
      destinos: ['wai', 'kahakai']
    },

    // Cuatro paneles pedidos por el encargo + el quinto que pide narrativa.json.
    panelesOrden: ['waffle', 'migracion', 'turismo', 'militar', 'puerto'],
    notaPaneles: 'The brief named four panels: waffle, turismo, militar, puerto. The migration panel is the fifth and comes from narrativa.json, where it exists precisely to correct a false intuition. If space forces a cut at 375 px, stack them and keep all five; do not drop migracion, because it is the only panel that argues against something.',

    // --- PANEL 1: waffle de composicion. 100 celdas. Hawaiʻi arriba, EE.UU. debajo.
    waffle: {
      titulo: 'A majority without a majority',
      fecha: '1 July 2025',
      celdas: 100,
      medida: 'race alone',
      hawaii: [
        { id: 'asiatico', etiqueta: 'Asian alone', pct: 36.7, color: '--isla-oahu' },
        { id: 'blanco', etiqueta: 'White alone', pct: 25.3, color: '--isla-niihau' },
        { id: 'multi', etiqueta: 'Two or more races', pct: 24.6, color: '--isla-maui' },
        { id: 'nhpi', etiqueta: 'Native Hawaiian and Other Pacific Islander alone', pct: 10.9, color: '--isla-hawaii' },
        { id: 'negro', etiqueta: 'Black alone', pct: 2.0, color: '--isla-molokai' },
        { id: 'aian', etiqueta: 'American Indian and Alaska Native alone', pct: 0.5, color: '--isla-lanai' }
      ],
      comparacionEeuu: {
        id: 'multi',
        etiqueta: 'Two or more races, United States',
        pct: 4.9,
        color: '--isla-maui',
        literal: 'about five times higher than its national counterpart'
      },
      resaltar: 'multi',
      porCondado: [
        { condado: 'Honolulu', grupoMayor: 'Asian alone', pct: 42.6 },
        { condado: 'Hawaiʻi', grupoMayor: 'Two or more races', pct: 29.4 }
      ],
      // El aviso de metodo va DENTRO del panel, en letra pequena pero visible sin clic.
      avisoMetodo: {
        titulo: 'Same people, two numbers',
        pares: [
          { etiqueta: 'Native Hawaiian and Other Pacific Islander', sola: 10.9, combinacion: 27.5, resaltar: true },
          { etiqueta: 'Asian', sola: 36.7, combinacion: 56.8 },
          { etiqueta: 'White', sola: 25.3, combinacion: 44.0 }
        ],
        hispano: { etiqueta: 'Hispanic of any race', combinacion: 10.6, eeuu: 20.5 },
        literal: 'the sum of the individual categories may sum to more than 100% because people who reported more than one race were tallied in each race category',
        enHawaii2020: { sola: 94025, solaPct: 6.5, combinacion: 317497, combinacionPct: 21.8, fuente: 'dbedt-hawaianos-2020' }
      },
      fuente: 'dbedt-poblacion-2025',
      confianza: 'alta'
    },

    // --- PANEL 2: migracion. Dos flechas opuestas, un neto POSITIVO.
    migracion: {
      titulo: 'Two arrows, one net',
      unidad: 'people per day',
      porDia: {
        cambioTotal: 13.04,
        natural: 6.22,
        nacimientos: 40.22,
        defunciones: 34.00,
        migracionTotal: 7.05,
        internacional: 32.58,
        domestica: -25.54
      },
      flechas: [
        { id: 'salida', etiqueta: 'To the continent', valor: -25.54, sentido: 'out', color: '--isla-kahoolawe' },
        { id: 'entrada', etiqueta: 'From abroad', valor: 32.58, sentido: 'in', color: '--isla-molokai' }
      ],
      neto: { valor: 13.04, etiqueta: 'Net change per day' },
      poblacion: [
        { fecha: '1 April 2020', valor: 1455267, tipo: 'census base' },
        { fecha: '1 July 2024', valor: 1434952, tipo: 'estimate' },
        { fecha: '1 July 2025', valor: 1432820, tipo: 'estimate' }
      ],
      caida: { personas: 22447, pct: -1.5, desde: '1 April 2020', hasta: '1 July 2025' },
      edad: {
        anios: [2020, 2025],
        medianaHawaii: [40.7, 42.1],
        medianaEeuu: [38.7, 39.4],
        mayores65Hawaii: [19.5, 22.6],
        mayores65Eeuu: [16.9, 18.9],
        porCondado2025: [
          { condado: 'Hawaiʻi', pct: 26.0 },
          { condado: 'Kauaʻi', pct: 24.6 },
          { condado: 'Maui', pct: 23.0 },
          { condado: 'Honolulu', pct: 21.7 }
        ]
      },
      diaspora: {
        titulo: 'The crossing',
        total2020: 680442,
        anios: [2010, 2020],
        dentroPct: [55, 47],
        fueraPct: [45, 53],
        crecimiento: 'The continental population is growing about five times faster than the island one.',
        estados: ['California', 'Washington', 'Nevada', 'Texas', 'Oregon'],
        notaEstados: 'The source names these five continental states and no counties. Do not name a county.',
        fuentes: ['oha-censo-2020', 'dbedt-hawaianos-2020'],
        confianza: 'alta'
      },
      aviso: 'Do not draw people leaving. The net is positive. The story is the exchange: residents out to the continent, arrivals in from abroad. The total rises and the population is not the same.',
      notaArchivo: 'The same file also carries 2023 and 2024 populations of 1,441,387 and 1,446,146 that do not match Vintage 2025. They are a residue of an earlier vintage. Do not plot them.',
      animacion: {
        descripcion: 'Both arrows run at once, in opposite directions, and the net counter settles at +13.04. The animation corrects a false intuition instead of illustrating a true one.',
        reducido: 'Draw both arrows at full length and the net already settled.'
      },
      fuente: 'dbedt-daily-est-2025',
      confianza: 'alta'
    },

    // --- PANEL 3: barras horizontales de dependencia turistica por isla.
    turismo: {
      titulo: 'Tourism inside each county’s own GDP, 2024',
      medida: 'direct and indirect contribution (type 1)',
      barras: [
        { id: 'kauai', etiqueta: 'Kauaʻi', pct: 33.3, mUsd: 1847, color: '--isla-kauai' },
        { id: 'maui', etiqueta: 'Maui', pct: 26.0, mUsd: 3326, color: '--isla-maui' },
        { id: 'hawaii', etiqueta: 'Hawaiʻi', pct: 18.9, mUsd: 2300, color: '--isla-hawaii' },
        { id: 'honolulu', etiqueta: 'Honolulu (Oʻahu)', pct: 13.1, mUsd: 11447, color: '--isla-oahu' }
      ],
      lineaEstatal: { pct: 16.1, mUsd: 18920, etiqueta: 'State, direct and indirect', estilo: 'discontinua' },
      conInducidos: { pct: 22.0, mUsd: 25903, empleos: 227157, impuestosMUsd: 2769 },
      soloDirectoIndirecto: { empleos: 170328, impuestosMUsd: 2195 },
      gastoTotalMUsd: 23910,
      serieTipo1: [
        { anio: 2019, pct: 17.4 },
        { anio: 2020, pct: 5.8 },
        { anio: 2021, pct: 12.8 },
        { anio: 2022, pct: 17.2 },
        { anio: 2023, pct: 16.9 },
        { anio: 2024, pct: 16.1 }
      ],
      serieTipo2: [
        { anio: 2019, pct: 23.8 },
        { anio: 2020, pct: 7.9 },
        { anio: 2021, pct: 17.6 },
        { anio: 2022, pct: 23.5 },
        { anio: 2023, pct: 23.2 },
        { anio: 2024, pct: 22.0 }
      ],
      llegadas: {
        anio: 2024,
        total: 9701499,
        anterior: 9657607,
        aereo: 9533375,
        nota: 'Total arrivals. The air figure is given separately; do not add air and cruise to recover the total.',
        fuente: 'dbedt-visitantes-2024',
        confianza: 'alta'
      },
      ratioPropio: {
        valor: 6.8,
        texto: '6.8 visitor arrivals in 2024 for every resident estimated at 1 July 2024',
        tipo: 'calculo-propio',
        terminos: '9,701,499 arrivals (2024) over 1,434,952 residents (1 July 2024)'
      },
      notaDenominador: 'UHERO reports 16.4% from the identical 18,920 million, because the state GDP figure was revised; it gives a 2024 state product of about 115,000 million. Print the percentage with its source and never mix the two.',
      fuenteDenominador: 'uhero-waikiki-2026',
      pie: 'The smaller the island, the closer to monoculture.',
      fuente: 'dbedt-turismo-2026',
      confianza: 'alta'
    },

    // --- PANEL 4: dial semicircular con TRES agujas. La tercera es nuestra y va discontinua.
    militar: {
      titulo: 'The figure depends on who calculates it',
      unidad: '% of state GDP',
      rango: [0, 20],
      agujas: [
        {
          id: 'ips',
          pct: 6.4,
          mUsd: 7200,
          etiqueta: 'Institute for Policy Studies',
          detalle: 'The True Cost of the Military in Hawaiʻi, 26 May 2026. Eleven authors, David Vine among them.',
          estilo: 'solida',
          fuente: 'ips-true-cost-2026',
          confianza: 'alta'
        },
        {
          id: 'macro',
          pct: 9.0,
          mUsd: 10200,
          etiqueta: 'MACRO, State of Hawaiʻi',
          detalle: '10,200 million of defense spending in 2023, about 9% of GDP from direct activity. Press release of 14 January 2026, with some figures corrected on 15 January.',
          estilo: 'solida',
          fuente: 'macro-factbook-2026',
          confianza: 'alta'
        },
        {
          id: 'propia',
          pct: 14.8,
          mUsd: 17400,
          etiqueta: 'Our own calculation',
          detalle: 'MACRO’s 17,400 million total contribution, including indirect and induced effects, divided by state GDP. Mixed years: the spending is 2023, the denominator 2024. Shown because the figure circulates and has no author.',
          estilo: 'discontinua',
          fuente: 'macro-factbook-2026',
          confianza: 'propia'
        }
      ],
      pie: 'No source we could open states a figure near 16%. The third needle is ours and is drawn dashed.',
      animacion: {
        descripcion: 'The needles deploy one after another and stop under the label: the figure depends on who calculates it.',
        reducido: 'Draw all three needles in place, with labels.'
      },
      notaDisputa: 'The two solid needles come from reports that cite each other. The disagreement is public, not a reporting error.',
      confianza: 'media'
    },

    // --- PANEL 5: el donut del puerto, con su genealogia al lado.
    puerto: {
      titulo: 'The pantry arrives by ship',
      donut: {
        importadoMin: 85,
        importadoMax: 90,
        etiqueta: 'Share of food imported',
        literal: 'Hawaiʻi imports approximately 85–90% of its food',
        literalLigado: 'exacerbates the high cost of living',
        notaLigado: 'The same page ties the dependence to the cost of living, to transport emissions and to supply-chain fragility.',
        colorImportado: '--isla-kahoolawe',
        colorLocal: '--isla-molokai',
        fuente: 'climate-hawaii-food',
        confianza: 'alta'
      },
      // El hilo que se tira hacia atras. Cuatro estaciones, en orden de descubrimiento.
      genealogia: [
        {
          paso: 0,
          anio: 2026,
          quien: 'climate.hawaii.gov, Food System',
          texto: 'Hawaiʻi imports approximately 85–90% of its food',
          tipo: 'literal',
          fuente: 'climate-hawaii-food'
        },
        {
          paso: 1,
          anio: 2012,
          quien: 'Office of Planning, DBEDT, Increased Food Security and Food Self-Sufficiency Strategy',
          texto: 'Between 85-90% of Hawaii\'s food is imported',
          tipo: 'literal',
          anexo: 'Printed with footnote mark 1. The document reasons from 2004-2005 food spending: Assuming that 85% of the food we consume is imported.',
          fuente: 'op-dbedt-2012-food'
        },
        {
          paso: 2,
          anio: 2008,
          quien: 'Footnote 1 of that strategy',
          texto: 'Leung, PingSung and Matthew Loke. "Economic Impacts of Increasing Hawaii\'s Food Self-Sufficiency". Economic Issues. EI-6. College of Tropical Agriculture and Human Resources, University of Hawaii, December 2008., p. 2',
          tipo: 'literal',
          anexo: 'This is the parent of the figure. It is named in the document, exactly like this.',
          fuente: 'leung-loke-2008-ei6'
        },
        {
          paso: 3,
          anio: 2013,
          quien: 'Loke and Leung, Agricultural and Food Economics 1:10',
          texto: 'An 88.4% modified import dependency ratio on 2010 data, published with its own discussion of what such estimates cannot establish.',
          tipo: 'parafrasis',
          anexo: 'The one traceable academic estimate.',
          fuente: 'loke-leung-2013'
        }
      ],
      conclusion: 'The figure has a father and a date. It descends from a 2008 calculation on 2004-2005 spending and has not been recomputed since.',
      correccionInterna: 'An earlier draft of our own research called this a figure with no documented parent. That was wrong: footnote 1 names it. The honest claim is that the figure is inherited, not that it is orphaned.',
      interaccion: {
        descripcion: 'A thread the reader drags backwards. Each pull reveals one station; at the end the thread stops at 2008 and the panel prints the conclusion.',
        reducido: 'Draw all four stations at once, with the thread complete and the conclusion visible.'
      },
      confianza: 'alta'
    },

    tiraMetodo: {
      mostrar: true,
      capturado: '27 October 2026',
      nota: 'Every figure on this screen carries its year and its source. Where two sources disagree, both are drawn.'
    }
  },

  // Textos cortos de la infografia compacta (esc-info-makaainana.js). Ni un dato nuevo:
  // todas las cifras salen de escenaDatos; aqui solo rotulos.
  info: {
    titulo: 'A majority without a majority',
    lema: 'The same people, asked two ways. Switch the question and watch the shares spill past 100%.',
    preguntas: [
      { id: 'sola', rotulo: 'Race alone', sub: 'one box per person' },
      { id: 'combinacion', rotulo: 'Alone or in combination', sub: 'every box ticked counts' }
    ],
    cortos: { asiatico: 'Asian', blanco: 'White', multi: 'Two or more', nhpi: 'Native Hawaiian & Other Pacific Islander', nhpiTira: 'Native Hawaiian & PI', negro: 'Black', aian: 'AIAN' },
    notaSola: 'Asked for one race, everyone lands in one box and the boxes add up to 100%. No group is a majority.',
    notaCombinacion: 'Asked for every race ticked, the two-or-more group dissolves into each box it ticked. Hover a bar.',
    cien: '100% of residents',
    eeuu: 'Two or more races, United States:',
    suma: 'Added up: {v}%, more than everyone (our sum)',
    sinCombinacion: 'alone; the source gives no combination figure',
    pista: 'Hover a band',
    alrededor: 'Around the people',
    pestanas: [
      { id: 'cambio', rotulo: 'The exchange', sub: 'per day' },
      { id: 'visita', rotulo: 'The visitors', sub: 'per resident' },
      { id: 'despensa', rotulo: 'The pantry', sub: 'by ship' }
    ],
    cambio: { fuera: 'To the continent', dentro: 'From abroad', natural: 'natural', nacen: 'births', mueren: 'deaths', neto: 'net per day', lema: 'Not an exodus: an exchange. The total rises and it is not the same population.' },
    visita: { residente: 'for every resident', llegadas: 'arrivals a year', calculo: 'Our division: {a} arrivals in 2024 over {r} residents', condados: 'Tourism in each county’s own GDP, 2024', estado: 'state' },
    despensa: { importado: 'of the food is imported', local: 'local', gasto: 'spending', lema: 'Tap a station to pull the thread back.', cien: 'of the food', hilo: 'Where the number comes from' },
    pie: 'Sources: DBEDT 2025–2026, state climate portal, Loke & Leung 2013. “Our” = our own arithmetic.'
  },

  enlaces: ['kai', 'lahui', 'wai', 'kahakai', 'molokai'],

  fuentes: [
    'dbedt-poblacion-2025',
    'dbedt-hawaianos-2020',
    'census-hi-pe-2025',
    'dbedt-daily-est-2025',
    'oha-censo-2020',
    'dbedt-turismo-2026',
    'dbedt-visitantes-2024',
    'uhero-waikiki-2026',
    'ips-true-cost-2026',
    'macro-factbook-2026',
    'climate-hawaii-food',
    'op-dbedt-2012-food',
    'leung-loke-2008-ei6',
    'loke-leung-2013'
  ]
}
