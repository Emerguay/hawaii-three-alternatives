// 05-wao-kanaka.js, Seccion 5, racimo "dispossession".
// Rubrica: Development strategies (2,0 de 3).
// La grafica madre, "the relay": la plantacion se va con fecha exacta y las
// llegadas suben. OJO: la serie de llegadas NO es anual y la serie de acres
// NO existe verificada. Ver notas dentro de escenaDatos.
// ARCHIVO EN UTF-8. La ʻokina es U+02BB. No editar con PowerShell.

export default {
  id: 'wao-kanaka',
  n: 5,
  moku: 'dispossession',
  isla: 'oahu',
  estrato: 'wao kanaka',
  escena: 'info-wao-kanaka',          // antes: 'relevo' (escena larga, sigue en el repo)

  titulo: 'Wao kanaka',
  tituloEn: 'The relay: what filled the plantation’s hole, 1980-2026',
  entradilla: 'Hawaiʻi did not pick a strategy after 1980. It let one die on a schedule and fell into another.',
  rubrica: 'Development strategies',
  puntos: 2,
  minutos: 4,

  texto: [
    'The decline did not begin in 1980. The official agricultural chronology of the state puts sugar’s **peak planted area in 1933, at 254,563 acres**, pineapple’s **peak in 1955, at 76,700 acres**, and sugar’s **peak output in 1966, at 1,234,121 tons of raw sugar**, and records in the same entry that pineapple *begins to decline* in that same year, 1966. In the early 1960s the islands supplied more than 80 per cent of the world’s canned pineapple; through the 1970s the canneries went from nine to three [[hdoa-historia-agricultura]]. By the time the exam’s question opens, the plantation was already a long way down the slope.',

    'What followed was not a policy but a sequence of dated exits. Dole closed the Lānaʻi pineapple plantation in **October 1992** and the Iwilei cannery that **December**. Hāmākua Sugar took its last crop on **30 September 1994**. Hilo Sugar closed in **1995**; Oʻahu Sugar on **9 April 1995**; Kaʻū Sugar on **27 March 1996**; Waialua Sugar, the last cane on Oʻahu, on **4 October 1996**. The last sugar harvest in **Lahaina, Maui, was cut on 12 September 1999** [[hdoa-historia-agricultura]]. That chronology was last updated in December 1999 and we stop citing it there. The end came in **December 2016**, when Alexander & Baldwin closed Hawaiian Commercial & Sugar at Puʻunēnē on Maui, laid off **675 workers** and announced it would break up its **36,000 acres** [[hcs-cierre-2016]]. Two years later, in **December 2018**, the company sold about **41,000 acres** of central Maui, 36,000 of them former cane, for **262 million dollars** to Mahi Pono, a joint venture of Pomona Farming and the Public Sector Pension Investment Board, described in the sale coverage as one of Canada’s largest pension investment managers [[mauinews-mahipono-2018]]. What is planted in central Maui is now decided by the trustees of a foreign public pension fund.',

    'On the other axis, arrivals. The state’s long series counts visitor arrivals from 1966, and it is **not an annual series**: it steps in five-year jumps for its first forty-four years and only becomes yearly after 2010 [[databook-t703]]. That matters more than it sounds, because a chart drawn with even spacing flattens exactly the two decades the question is about. So this viewer plots **observed points on a real time axis** and fills no gaps. The points we have read from the table: **3,928,789** arrivals in 1980, **6,948,595** in 2000, a maximum of **10,243,165** in 2019, **2,678,073** in 2020, and **9,533,375** in 2024 [[databook-t703]]. Three million more arrivals between 1980 and 2000: the replacement happened inside the same twenty years as the closures, not after them.',

    'None of the three things that filled the hole was an industrial policy. The first was foreign capital. A University of Hawaiʻi study found that **Japanese investors put no less than 12 billion dollars into Hawaiʻi between 1985 and 1995, against 850 million in the preceding ten years**, with a single peak year in **1989 of nearly 5 billion net**, released by the appreciation of the yen after the **Plaza Accord of 1985**. Hotel rooms went from **60,000 in 1985 to over 73,000 in 1992**, and by the end of the decade Japanese owners held **two thirds of all upper-end rooms** [[uhero-japon-1998]]. The same study notes that in later years those investors have been selling, so the accumulated stake is smaller than it was. The second engine was tourism itself, which is the subject of the arrivals axis. The third was federal defence spending, and its size is an open public dispute rather than a figure.',

    'We show all three estimates instead of choosing one. The Department of Defense’s state report for fiscal 2024 puts Hawaiʻi **first of the fifty states at about 10.3 per cent of state GDP**, ahead of Virginia at 10.0 and against a national average of 2.1; in absolute terms the same report ranks Hawaiʻi eighteenth of fifty-one, with **11.9 billion dollars** and **8,254 dollars per resident** [[dod-oldcc-fy2024]]. The state’s own military relations office puts direct activity near **9 per cent of GDP** and a total contribution of **17.4 billion** once indirect and induced effects are counted, on 2023 spending data [[macro-factbook-2025]]. The Institute for Policy Studies puts it at **6.4 per cent and 7.2 billion**, and names five sectors larger than the military: real estate, accommodation and food services, state and local government, retail trade and health care [[ips-bases-militares]]. Three numbers, three methods, three reference years. The three-legged stool is itself a political object, and the honest graphic is the one that shows the disagreement.',

    'The territorial instrument existed, and it was unusually strong. The State Land Use Law, adopted in **1961** and codified as **chapter 205** of the Hawaiʻi Revised Statutes, classifies every acre of the archipelago into four districts, **Urban, Rural, Agricultural, Conservation**, and a commission of **nine members**, appointed by the governor and confirmed by the Senate, one for each county and five at large, decides every boundary petition above **15 acres** and everything inside Conservation; the counties decide the rest [[luc-about]]. The commitment that travels furthest is energy: a **37 per cent consolidated renewable portfolio standard in 2025**, one point above 2024, with **Oʻahu at 32, Maui County at 42 and Hawaiʻi Island at 57**, against milestones of 40 per cent by 2030 and 100 per cent by 2045 [[hceo-rps-2025]]. Two cautions belong on the same screen. Under the accounting formula used before 2022 the same year would have read **46.6 per cent**, so part of the progress is arithmetic; and electricity use rose **2.5 per cent in 2025**, the largest increase since 2004 [[hceo-rps-2025]]. Meanwhile Kauaʻi’s consumer-owned cooperative, which is not part of that utility, reached **69.5 per cent in 2022**, a detail that matters because it is a different ownership form, not a different technology [[energia-hawaii-hcei]]. And the newest instrument is a charge rather than a plan: **Act 96 of 2025 established a state green fee** on visitor lodging. Its rate, its yield and its litigation are not settled in any source we were able to open, so we state only that the instrument exists [[greenfee-hawaii]].'
  ],

  destacado: {
    cita: 'Between 1985 and 1995 Japanese invested no less than $12 billion in Hawaii compared to $850 million in the preceding 10 years',
    atribucion: 'UHERO, Japanese Investment in Hawaii: Past and Future, 1998'
  },

  // Las 2-3 cifras que salen en la diapositiva 2 (indices en `cifras`).
  clave: [1, 3, 5],

  cifras: [
    { valor: '12 September 1999', unidad: '', etiqueta: 'last sugar harvest in Lahaina, Maui', fuente: 'hdoa-historia-agricultura', confianza: 'alta' },
    { valor: 'December 2016', unidad: '', etiqueta: 'the last sugar mill closes at Puʻunēnē; 675 jobs, 36,000 acres', fuente: 'hcs-cierre-2016', confianza: 'media' },
    { valor: '3,928,789', unidad: 'arrivals', etiqueta: 'visitor arrivals in 1980', fuente: 'databook-t703', confianza: 'alta' },
    { valor: '10,243,165', unidad: 'arrivals', etiqueta: 'visitor arrivals in 2019, the maximum of the series', fuente: 'databook-t703', confianza: 'alta' },
    { valor: '12', unidad: 'billion USD', etiqueta: 'Japanese investment, 1985-1995, against 850 million in the decade before', fuente: 'uhero-japon-1998', confianza: 'alta' },
    { valor: '10.3', unidad: '% of state GDP', etiqueta: 'defence spending, FY2024: first of the fifty states, national average 2.1', fuente: 'dod-oldcc-fy2024', confianza: 'alta' },
    { valor: '37', unidad: '%', etiqueta: 'consolidated renewable portfolio standard in 2025; 100 per cent is due in 2045', fuente: 'hceo-rps-2025', confianza: 'alta' }
  ],

  escenaDatos: {
    // LA GRAFICA MADRE. Dos series en dos ejes sobre una escala temporal REAL.
    // Lee las notas: ni la subida ni la bajada se pueden dibujar como una curva
    // continua sin mentir, y eso es parte del contenido.
    modo: 'relevo-dos-ejes',

    ejeTiempo: {
      desde: 1966,
      hasta: 2026,
      nota: 'Real time scale. Position is computed from the year, never from the index of the point.',
      reglas: [
        { anio: 1966, rotulo: 'Both crops are already past their peak', fuentes: ['hdoa-historia-agricultura'] },
        { anio: 1980, rotulo: 'Where the question starts', fuentes: ['tesis-grupo'] },
        { anio: 2016, rotulo: 'The last mill', fuentes: ['hcs-cierre-2016'] }
      ]
    },

    subida: {
      rotulo: 'Visitor arrivals',
      unidad: 'arrivals per year',
      lado: 'derecha',
      // ATENCION: NO INTERPOLAR, NO RELLENAR, NO DIBUJAR AREA CONTINUA ENTRE PUNTOS LEJANOS.
      nota: 'Table 7.03 is not an annual series: it steps in five-year jumps until 2010. Only the points below have been read from the table. Draw them as visible observed points on the real time axis and leave the gaps visible.',
      puntos: [
        { anio: 1980, valor: 3928789 },
        { anio: 2000, valor: 6948595 },
        { anio: 2019, valor: 10243165, etiqueta: 'maximum of the series' },
        { anio: 2020, valor: 2678073, etiqueta: 'the year the planes stopped' },
        { anio: 2024, valor: 9533375 }
      ],
      // Anios que la tabla SI tiene pero cuyo valor no esta transcrito todavia.
      // La escena puede marcarlos como marcas de eje vacias; NO inventar valores.
      aniosEnLaTablaSinValor: [1966, 1970, 1975, 1985, 1990, 1995, 2005, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2021, 2022, 2023],
      fuentes: ['databook-t703'],
      confianza: 'alta'
    },

    bajada: {
      rotulo: 'The plantation leaving',
      lado: 'izquierda',
      // ATENCION: NO HAY SERIE ANUAL DE ACRES VERIFICADA. No dibujar una curva de cantidad.
      nota: 'There is no verified annual acreage series in our dossier, so this axis is not a quantity curve. It is a ladder of dated exits: each step is one documented closure, placed on the real time axis. The three peaks below are single verified observations in different decades and must not be joined into a trend line.',
      picos: [
        { anio: 1933, valor: 254563, unidad: 'acres planted', que: 'sugar, peak planted area', fuentes: ['hdoa-historia-agricultura'] },
        { anio: 1955, valor: 76700, unidad: 'acres planted', que: 'pineapple, peak planted area', fuentes: ['hdoa-historia-agricultura'] },
        { anio: 1966, valor: 1234121, unidad: 'tons of raw sugar', que: 'sugar, peak output; pineapple begins to decline', fuentes: ['hdoa-historia-agricultura'] }
      ],
      cierres: [
        { iso: '1992-10', fecha: 'October 1992', quien: 'Dole Packaged Foods', lugar: 'Lānaʻi', isla: 'lanai', que: 'the pineapple plantation closes', fuentes: ['hdoa-historia-agricultura'], confianza: 'alta' },
        { iso: '1992-12', fecha: 'December 1992', quien: 'Dole', lugar: 'Iwilei, Oʻahu', isla: 'oahu', que: 'the cannery closes', fuentes: ['hdoa-historia-agricultura'], confianza: 'alta' },
        { iso: '1994-09-30', fecha: '30 September 1994', quien: 'Hāmākua Sugar Company', lugar: 'Hāmākua, Hawaiʻi Island', isla: 'hawaii', que: 'last crop harvested', fuentes: ['hdoa-historia-agricultura'], confianza: 'alta' },
        { iso: '1995', fecha: '1995', quien: 'Hilo Sugar', lugar: 'Hilo, Hawaiʻi Island', isla: 'hawaii', que: 'closes', fuentes: ['hdoa-historia-agricultura'], confianza: 'alta' },
        { iso: '1995-04-09', fecha: '9 April 1995', quien: 'Oʻahu Sugar', lugar: 'Oʻahu', isla: 'oahu', que: 'closes', fuentes: ['hdoa-historia-agricultura'], confianza: 'alta' },
        { iso: '1996-03-27', fecha: '27 March 1996', quien: 'Kaʻū Sugar', lugar: 'Kaʻū, Hawaiʻi Island', isla: 'hawaii', que: 'closes', fuentes: ['hdoa-historia-agricultura'], confianza: 'alta' },
        { iso: '1996-10-04', fecha: '4 October 1996', quien: 'Waialua Sugar', lugar: 'Waialua, Oʻahu', isla: 'oahu', que: 'closes: the last cane on Oʻahu', fuentes: ['hdoa-historia-agricultura'], confianza: 'alta' },
        { iso: '1999-09-12', fecha: '12 September 1999', quien: 'Sugar in Lahaina', lugar: 'Lahaina, Maui', isla: 'maui', que: 'the last sugar harvest in Lahaina. The source names no company; we name none', destacar: true, fuentes: ['hdoa-historia-agricultura'], confianza: 'alta' },
        { iso: '2016-12', fecha: 'December 2016', quien: 'Alexander & Baldwin, Hawaiian Commercial & Sugar', lugar: 'Puʻunēnē, Maui', isla: 'maui', que: 'the last sugar mill in the archipelago closes: 675 workers, 36,000 acres', destacar: true, fuentes: ['hcs-cierre-2016'], confianza: 'media' }
      ],
      // El cierre de 1999 en Lahaina es el que esta escena debe poder senalar:
      // la misma tierra que ardio en agosto de 2023.
      anotacionFinal: {
        anio: 1999,
        texto: 'Lahaina cut its last cane in September 1999. The town that burned in August 2023 had already lost the industry that built it.',
        fuentes: ['hdoa-historia-agricultura']
      }
    },

    // El relevo no se puede fechar en un cruce numerico, porque las dos series
    // no son comparables. Esta es la anotacion fija que lo dice, en su lugar.
    relevo: {
      texto: 'There was no loan. There was a deed of title, and then an airline.',
      apoyo: 'Arrivals grew by three million between 1980 and 2000, the same twenty years that hold eight of the nine dated exits below, from Dole on Lānaʻi to the last cane in Lahaina.',
      fuentes: ['databook-t703', 'hdoa-historia-agricultura']
    },

    motores: [
      {
        id: 'capital-extranjero',
        rotulo: 'Foreign capital',
        periodo: '1985-1995',
        dato: '12 billion USD',
        detalle: 'Against 850 million in the preceding ten years; a single peak year of nearly 5 billion net in 1989, released by the Plaza Accord of 1985. Hotel rooms went from 60,000 in 1985 to over 73,000 in 1992; by the end of the decade Japanese owners held two thirds of all upper-end rooms. In later years those investors have been selling.',
        fuentes: ['uhero-japon-1998'],
        confianza: 'alta'
      },
      {
        id: 'turismo',
        rotulo: 'Mass tourism',
        periodo: '1966-2024',
        dato: '10,243,165 arrivals in 2019',
        detalle: 'The maximum of the state series. 3,928,789 in 1980; 2,678,073 in 2020; 9,533,375 in 2024. The series is not annual before 2010 and is plotted as observed points.',
        fuentes: ['databook-t703'],
        confianza: 'alta'
      },
      {
        id: 'militar',
        rotulo: 'Federal defence spending',
        periodo: 'FY2024',
        dato: '10.3 per cent of state GDP',
        detalle: 'First of the fifty states, against a national average of 2.1; 11.9 billion dollars and 8,254 dollars per resident, but only eighteenth of fifty-one in absolute terms. Two other estimates disagree: see the dispute panel.',
        fuentes: ['dod-oldcc-fy2024'],
        confianza: 'alta'
      }
    ],

    disputa: {
      pregunta: 'How big is the military here?',
      unidad: 'share of state GDP',
      leyenda: 'Three estimates, three methods, three reference years. We show all three rather than pick one, and each bar carries its own year.',
      estimaciones: [
        { id: 'dod', autor: 'US Department of Defense, OLDCC', anioDato: 'FY2024', valor: 10.3, unidad: '%', extra: '11.9 billion USD; 8,254 USD per resident; first of fifty states; 2.0 per cent of all US defence spending', fuentes: ['dod-oldcc-fy2024'], confianza: 'alta' },
        { id: 'macro', autor: 'MACRO, State of Hawaiʻi', anioDato: '2023 spending data, released January 2026', valor: 9, unidad: '%', extra: 'Direct activity; 17.4 billion USD total contribution with indirect and induced effects; about 17 per cent of all jobs', fuentes: ['macro-factbook-2025'], confianza: 'alta' },
        { id: 'ips', autor: 'Institute for Policy Studies', anioDato: 'May 2026', valor: 6.4, unidad: '%', extra: '7.2 billion USD; five sectors are larger: real estate, accommodation and food services, state and local government, retail trade, health care', fuentes: ['ips-bases-militares'], confianza: 'alta' }
      ],
      referencia: { rotulo: 'National average', valor: 2.1, unidad: '%', fuentes: ['dod-oldcc-fy2024'] }
    },

    instrumentos: [
      {
        id: 'zonificacion',
        rotulo: 'Zoning',
        anio: 1961,
        resumen: 'Every acre classified into four districts by a commission of nine.',
        detalle: 'State Land Use Law, chapter 205 of the Hawaiʻi Revised Statutes, adopted 1961. Districts: Urban, Rural, Agricultural, Conservation. Nine commissioners appointed by the governor and confirmed by the Senate, one per county and five at large. The commission decides any boundary petition above 15 acres and everything inside Conservation; counties decide 15 acres or less outside Conservation.',
        fuentes: ['luc-about'],
        confianza: 'alta'
      },
      {
        id: 'energia',
        rotulo: 'Energy',
        anio: 2025,
        resumen: '37 per cent renewable in 2025; 100 per cent is due in 2045.',
        detalle: 'Consolidated renewable portfolio standard of 37 per cent in 2025, one point above 2024: Oʻahu 32, Maui County 42, Hawaiʻi Island 57. Milestones of 40 per cent by 2030 and 100 per cent by 2045. Under the formula used before 2022 the same year would have read 46.6 per cent. Electricity use rose 2.5 per cent in 2025, the largest increase since 2004. Kauaʻi’s consumer-owned cooperative, outside that utility, reached 69.5 per cent in 2022.',
        porIsla: [
          { isla: 'oahu', rotulo: 'Oʻahu', valor: 32, unidad: '%' },
          { isla: 'maui', rotulo: 'Maui County', valor: 42, unidad: '%' },
          { isla: 'hawaii', rotulo: 'Hawaiʻi Island', valor: 57, unidad: '%' },
          { isla: 'kauai', rotulo: 'Kauaʻi, cooperative, 2022', valor: 69.5, unidad: '%', aparte: true }
        ],
        advertencia: 'The figures are whole numbers in the source. Do not add decimals to the island values.',
        fuentes: ['hceo-rps-2025', 'energia-hawaii-hcei'],
        confianza: 'alta'
      },
      {
        id: 'cobro',
        rotulo: 'The charge',
        anio: 2025,
        resumen: 'Act 96 of 2025 established a state green fee on visitor lodging.',
        detalle: 'That the instrument exists is all we can document. Its rate, its yield and its litigation are not settled in any source we were able to open, so no figure appears here.',
        sinCifra: true,
        fuentes: ['greenfee-hawaii'],
        confianza: 'media'
      }
    ],

    textoAlternativo: 'Two series on one real time axis from 1966 to 2026. Falling: nine dated plantation closures, from Dole on Lānaʻi in October 1992 to Hawaiian Commercial & Sugar at Puʻunēnē in December 2016, with the last Lahaina sugar harvest on 12 September 1999 marked. Rising: visitor arrivals as five observed points, 3,928,789 in 1980, 6,948,595 in 2000, 10,243,165 in 2019, 2,678,073 in 2020 and 9,533,375 in 2024. Alongside, three estimates of defence spending as a share of state GDP: 10.3 per cent, 9 per cent and 6.4 per cent, against a national average of 2.1 per cent.'
  },

  enlaces: ['mahele', 'konohiki', 'kahakai', 'wai'],

  fuentes: [
    'hdoa-historia-agricultura',
    'hcs-cierre-2016',
    'mauinews-mahipono-2018',
    'databook-t703',
    'uhero-japon-1998',
    'dod-oldcc-fy2024',
    'macro-factbook-2025',
    'ips-bases-militares',
    'luc-about',
    'hceo-rps-2025',
    'energia-hawaii-hcei',
    'greenfee-hawaii',
    'tesis-grupo'
  ],

  glosario: ['Hāmākua', 'Kaʻū', 'Lānaʻi', 'Lahaina', 'Oʻahu', 'Puʻunēnē', 'wao kanaka'],

  // Textos cortos de la infografia compacta (esc-info-wao-kanaka.js).
  // Todo sale de texto, cifras y escenaDatos de este mismo archivo.
  info: {
    titulo: 'The relay',
    lema: 'Above the horizon, the planes; below it, the cane. Drag the year and watch one economy hand over to the other.',
    cielo: 'Visitor arrivals, observed points',
    suelo: 'The plantation leaving: nine dated exits',
    banda: '1980 to 2000',
    bandaApoyo: '+3 million arrivals, 8 of the 9 exits',
    salidas: 'exits',
    llegadas: 'arrivals, last observed',
    sinDato: 'grey rings: years in the table, value not transcribed',
    picosBoton: 'peaks passed',
    picosTitulo: 'Before the axis begins',
    motoresTitulo: 'What filled the hole',
    capitalNota: 'against 850 million in the ten years before',
    capitalPico: '1989: nearly 5 billion net',
    disputaCorta: [
      { id: 'dod', corto: 'DoD, FY2024' },
      { id: 'macro', corto: 'State, 2023 data' },
      { id: 'ips', corto: 'IPS, 2026' }
    ],
    mediaCorta: 'US average',
    ayuda: 'drag the year, touch a cane',
    pie: 'Arrivals are observed points only: the table steps in five-year jumps before 2010. No verified acreage series exists, so each cane is one documented closure. Sources: state data book table 7.03, state agricultural chronology, HC&S closure 2016.'
  }
};
