// =============================================================================
// 12-molokai.js  ·  Seccion 12 · Alternativa 3 · Molokai
// -----------------------------------------------------------------------------
// Racimo "puuhonua". Vale 5,0 de los 30 puntos de la rubrica.
// Misma estructura exacta que 10-haena.js y 11-kahoolawe.js: la "ficha" de
// cuatro campos (who / where / how / why) se pinta VISIBLE SIN UN CLIC Y SIN
// SCROLL, en este orden y con la misma altura de caja en las tres secciones.
// Comentarios y claves en espanol sin tildes (ASCII). Texto visible en ingles.
// Terminos hawaianos con okina U+02BB (el caracter) y kahako. Archivo en UTF-8.
//
// AVISO DE VERIFICACION, no borrar (seccion 4 de VERIFICACION-2.md):
//   - Los dos proyectos solares NO ESTAN CONSTRUIDOS. La aprobacion de la PUC
//     NO esta confirmada por ninguna fuente.
//   - 2,2 MW · 0,250 MW · "mas del 20 % de la energia" · ~1.500 hogares son
//     PROYECCIONES del comunicado del 12/01/2023. Van rotuladas como tales,
//     siempre. PROHIBIDO publicar "2,45 MW cubren el 20 % de la isla".
//   - Verificado y publicable como hecho: 14 nanorredes terminadas (fase 1),
//     tres promociones de tecnicos (14 + 9 + 12), mas de 40 talleres publicos
//     entre marzo 2020 y marzo 2022, terminos cerrados con la electrica.
//   - El titular es la PROPIEDAD, no los megavatios. Y la lentitud es la tesis.
// =============================================================================

export default {
  id: 'molokai',
  n: 12,
  moku: 'puuhonua',
  isla: 'molokai',
  estrato: 'wao kanaka',
  escena: 'puuhonua',

  titulo: 'Molokaʻi',
  tituloEn: 'Alternative 3 · They stopped the resort, then went after ownership',
  entradilla: 'An island that refused 120 jobs rather than lose its southwest coast, and now wires off-grid houses while it negotiates, year after year, the right to own its own generation.',
  rubrica: 'Alternatives',
  puntos: 5.0,
  minutos: 4,

  texto: [
    'Molokai Properties Ltd., a subsidiary of Singapore-listed GuocoLeisure and owner of Molokai Ranch, proposed a luxury subdivision at **Laʻau Point**: **200 lots on 500 acres** at the southwest tip of the island, whose proceeds would restart the dormant Kaluakoi Resort. After many planning and environmental review hearings, described in the record as heated and at times bitter, the company abandoned the plan and in **March 2008** announced that it was ceasing operations on the island, leaving about **120 people** without work and blaming community opposition explicitly. In 2011 residents met a 36-passenger cruise ship with *go home* signs. In 2022 the community mobilised again to try to buy the ranch, which covers roughly a third of the island. [[laau-point-2008]]',

    'That veto was not NIMBY and it was not landscape sentiment. What was defended was subsistence access, hunting, fishing, gathering, on the island with the highest proportion of households dependent on subsistence and on Hawaiian Home Lands. The community arithmetic was explicit: 120 jobs were worth less than losing access to the southwest coast. This is a community refusing the canonical offer of development, employment in exchange for territory, with the sums done. [[laau-point-2008]]',

    'The obvious objection is that refusal is not a programme. The answer is the second movement. **Hoʻāhu Energy Cooperative Molokai** was formed in **2020** by Molokaʻi community advocates, with Shake Energy Collaborative and Mana Pacific as co-developers. It did not begin as enthusiasm for renewables: the community energy resilience action plan was written as a response to large-scale renewable projects proposed by Hawaiian Electric that did not align with the interests of the island. Between **March 2020 and March 2022** the cooperative held **more than forty public workshops** to design its own projects, and it still meets on the third Saturday of every month from 9:00 to 10:30. Terms for two projects were settled with Hawaiian Electric in December 2022 and published in the release of **12 January 2023**. [[hoahu-cbre]]',

    'What exists on the ground today is smaller than the headline and more interesting than it. **Phase one is complete: fourteen nanogrids**, each a community-designed photovoltaic and battery system, now power fourteen ʻohana living beyond the end of the line. The technicians are islanders: a first cohort of **fourteen** graduated on **27 May 2022**, **nine** more were certified on **8 March 2023**, and a second cohort of **twelve** followed. The two grid-scale projects are **not built**. The figures that circulate, 2.2 MW at Pālāʻau with a 10.1 MWh battery, 0.250 MW at Kualapuʻu with 1 MWh, more than 20 % of the energy of the island, roughly 1,500 households, savings of 10 % to 25 % on the bill, are **projections from January 2023**, and we print them as projections. Approval by the Public Utilities Commission is not confirmed by any source we could read. [[hoahu-cbre]] [[hoahu-cbre]] [[molokai-dispatch-2023]]',

    'Read that as failure and you miss the argument. A conventional energy transition changes the fuel and leaves the ownership intact: the utility still owns the plant, still sets the tariff, still decides. **Hoʻāhu owns the projects and its members are the subscribers.** Forty workshops instead of one consultation; a cooperative instead of an independent power producer; savings split among members instead of dividends. That is energy democracy rather than energy transition, and the unit that changes is not the megawatt but the owner. The island that refused to sell its coast is now trying to buy its own generation, which is the same politics pointed in the other direction.',

    'The slowness is part of the thesis, not an excuse for it. Six years have passed between the founding of the cooperative in 2020 and this viewer, with terms settled, financing assembled, a letter of intent for up to 7.5 million dollars from the Hawaiʻi Green Infrastructure Authority, Inclusive Prosperity Capital with community buy-back explicitly built in, in-kind support from Ulupono, a pre-development loan from The People\'s Solar Energy Fund, 3 million dollars of congressionally directed spending backed by senators Mazie Hirono and Brian Schatz, and Inflation Reduction Act credits, and no community generation yet feeding the grid. Compare that with how quickly a resort clears a planning calendar. Ownership is slow because ownership is what is being contested. [[hoahu-cbre]]',

    'The contrast that makes the point is next door. Lānaʻi, the neighbouring island, has **99.0 %** of its land in the hands of large private owners, with 89,075 acres held by the entities of a single investor; on Molokaʻi the same series reads **58.9 %**. And Molokaʻi has the lowest average daily visitor census in the archipelago, **412** in 2025, against 28,534 on Kauaʻi. Two neighbouring islands, two decisions, two futures. Hāʻena governs a tourism that exists; Molokaʻi governs one it never let in. [[dbedt-propiedad-suelo]] [[dbedt-visitantes-2025]]'
  ],

  destacado: null,

  // Las cifras que la escena pinta grandes. Unica copia, con su fuente.
  // Las tres son HECHOS verificados, no proyecciones: las proyecciones de
  // enero de 2023 viven en el texto, rotuladas, y nunca en pantalla grande.
  cifras: [
    {
      valor: '200',
      unidad: 'lots',
      etiqueta: 'luxury lots on 500 acres proposed at Laʻau Point and never built; the company ceased operations on the island in March 2008',
      fuente: 'laau-point-2008',
      confianza: 'alta'
    },
    {
      valor: '14',
      unidad: 'nanogrids',
      etiqueta: 'completed for off-grid ʻohana: community-designed photovoltaics and battery, phase one',
      fuente: 'hoahu-cbre',
      confianza: 'alta'
    },
    {
      valor: '40+',
      unidad: 'public workshops',
      etiqueta: 'held between March 2020 and March 2022 to design the projects; meetings continue on the third Saturday of each month',
      fuente: 'hoahu-cbre',
      confianza: 'alta'
    }
  ],

  // -------------------------------------------------------------------------
  // LA FICHA. Cuatro campos, este orden, longitud pareja, visibles sin clic.
  // -------------------------------------------------------------------------
  ficha: {
    who: 'Two subjects in sequence. First the community of Molokaʻi in the planning and environmental review hearings, against Molokai Properties Ltd., a subsidiary of Singapore-listed GuocoLeisure. Second, the implementer that exists today: Hoʻāhu Energy Cooperative Molokai, formed in 2020 by Molokaʻi community advocates, with Shake Energy Collaborative and Mana Pacific as co-developers, negotiating with Hawaiian Electric. The cooperative owns the projects and its members are the subscribers.',

    where: 'Three points on one island, and the argument is the line between them. Laʻau Point, the southwest tip, about 21.09 N / 157.30 W, where 200 lots on 500 acres were not built. Kualapuʻu, about 21.15 N / 157.04 W, a proposed array over the car park of the recreation centre at Hoʻolehua. Pālāʻau, beside the power plant on Ulili Street, Kaunakakai, about 21.09 N / 157.05 W, on a Hawaiian Electric parcel of roughly 6.7 acres. Behind all three, Molokai Ranch, about a third of the island.',

    how: '2006-2008: hearings on the Laʻau Point subdivision; in March 2008 the company abandons it and ceases operations on the island, about 120 jobs, blaming community opposition. 2020: Hoʻāhu is formed out of the community energy resilience plan. March 2020 to March 2022: more than forty public workshops. 27 May 2022, 8 March 2023 and a second cohort: 14, 9 and 12 technicians trained on the island. December 2022: terms settled with Hawaiian Electric. Phase one complete: 14 nanogrids. Grid-scale generation: not built.',

    why: 'The two halves are one policy. The veto defended subsistence access, hunting, fishing and gathering, on the island most dependent on subsistence and on Hawaiian Home Lands, with the explicit arithmetic that 120 jobs were worth less than the southwest coast. And the cooperative answers the obvious objection. It does not change the energy source while leaving ownership intact, which is what a conventional transition does; it changes who owns the generation and who decides. Energy democracy, not energy transition. The six slow years are part of the thesis.'
  },

  // Vale 0,5 puntos. Una iniciativa concreta y fechada, no una analogia.
  vinculo: {
    texto: 'The link that closes the circuit is on the same island. **Hui Mālama o Moʻomomi**, with the Poepoe family, has spent years asking the State for community rules over **18 miles** of the north coast of Molokaʻi, the regime Hāʻena obtained on 14 August 2015. The third alternative is therefore asking for the first, which stitches this set together rather than leaving three loose cases. Molokaʻi also feeds E Alu Pū, the network of more than 32 communities facilitated by Kuaʻāina Ulu ʻAuamo, and the Maui Nui Makai Network. Outside Hawaiʻi, Hoʻāhu appears in *Local Energy Rules* (episode 230) from the Institute for Local Self-Reliance, which places it in the international movement of energy cooperatives, and its co-developers work with other Pacific island communities.',
    iniciativas: [
      'Hui Mālama o Moʻomomi, Molokaʻi, community rules requested for 18 miles of coast, the regime Hāʻena obtained in 2015',
      'Hāʻena CBSFA, Kauaʻi, the template, in force since 14 August 2015 (see section 10)',
      'E Alu Pū and the Maui Nui Makai Network, Kuaʻāina Ulu ʻAuamo, more than 32 communities',
      'Local Energy Rules, episode 230, Institute for Local Self-Reliance'
    ]
  },

  // -------------------------------------------------------------------------
  // escenaDatos  ·  lo dibuja js/escenas/esc-puuhonua.js, parametrizada.
  // Misma forma exacta en 10, 11 y 12. Coordenadas NORMALIZADAS 0..1 en un
  // cuadrado unidad, x a la derecha, y hacia ABAJO. Son un ESQUEMA, no un
  // levantamiento: la escena rotula "schematic" con geometria.rotulo.
  // El poligono de Laau Point lleva estado 'nunca-construido': es lo unico
  // que el visor dibuja que NO esta en el territorio, y por eso vale.
  // -------------------------------------------------------------------------
  escenaDatos: {
    geometria: {
      tipo: 'tres-puntos',
      rotulo: 'Schematic, not to scale: the dashed polygon at Laʻau Point was proposed between 2006 and 2008 and never built; the two solar sites are proposals too',
      // Silueta CERRADA de Molokai, alargada oeste-este.
      costa: [[0.08, 0.56], [0.16, 0.48], [0.30, 0.44], [0.46, 0.42], [0.62, 0.43], [0.76, 0.46], [0.88, 0.50], [0.92, 0.55], [0.84, 0.60], [0.70, 0.63], [0.54, 0.64], [0.38, 0.63], [0.22, 0.61], [0.12, 0.60]],
      areas: [
        {
          id: 'laau-point',
          nombre: '200 lots on 500 acres',
          nota: 'Proposed 2006-2008 at Laʻau Point, never built · the company ceased operations on the island in March 2008',
          anillo: [[0.09, 0.55], [0.18, 0.54], [0.20, 0.61], [0.11, 0.62]],
          relleno: 'punteado',
          estado: 'nunca-construido'
        },
        {
          id: 'palaau',
          nombre: 'Pālāʻau site',
          nota: 'About 6.7 acres on a Hawaiian Electric parcel, Ulili Street, Kaunakakai · proposed, not built',
          anillo: [[0.345, 0.585], [0.375, 0.585], [0.375, 0.605], [0.345, 0.605]],
          relleno: 'solido',
          estado: 'proyectado'
        },
        {
          id: 'kualapuu',
          nombre: 'Kualapuʻu site',
          nota: 'Array over the car park of the recreation centre at Hoʻolehua · proposed, not built',
          anillo: [[0.275, 0.475], [0.295, 0.475], [0.295, 0.490], [0.275, 0.490]],
          relleno: 'solido',
          estado: 'proyectado'
        }
      ],
      puntos: [
        { id: 'laau', nombre: 'Laʻau Point', nota: 'Southwest tip; the subdivision that was refused', xy: [0.09, 0.58], calibre: 3, estado: 'nunca-construido' },
        { id: 'kualapuu-p', nombre: 'Kualapuʻu', nota: 'Proposed 0.250 MW over an existing car park (projection, January 2023)', xy: [0.28, 0.48], calibre: 2, estado: 'proyectado' },
        { id: 'palaau-p', nombre: 'Pālāʻau', nota: 'Proposed 2.2 MW beside the power plant (projection, January 2023)', xy: [0.36, 0.59], calibre: 2, estado: 'proyectado' },
        { id: 'nanorredes', nombre: '14 nanogrids', nota: 'Completed for off-grid ʻohana across the island, phase one', xy: [0.62, 0.52], calibre: 2, estado: 'vigente' },
        { id: 'moomomi', nombre: 'Moʻomomi', nota: 'North coast: 18 miles for which Hui Mālama o Moʻomomi has requested community rules', xy: [0.46, 0.43], calibre: 1, estado: 'pendiente' }
      ],
      anillo: null,
      escala: { rotulo: '500 acres proposed at Laʻau Point against about 6.7 acres at Pālāʻau', fraccion: null, eje: 'area' }
    },

    cronologia: [
      { anio: '2006', fecha: '', etiqueta: 'Molokai Properties proposes 200 luxury lots on 500 acres at Laʻau Point to restart the Kaluakoi Resort', clase: 'perdida' },
      { anio: '2008', fecha: 'March', etiqueta: 'The company abandons the plan and ceases operations on the island: about 120 jobs, blaming community opposition', clase: 'hito' },
      { anio: '2011', fecha: '', etiqueta: 'Residents meet a 36-passenger cruise ship with go home signs', clase: 'hito' },
      { anio: '2020', fecha: '', etiqueta: 'Hoʻāhu Energy Cooperative Molokai is formed out of the community energy resilience plan', clase: 'hito' },
      { anio: '2022', fecha: 'March', etiqueta: 'More than forty public workshops close, two years after they began', clase: 'hito' },
      { anio: '2022', fecha: '27 May', etiqueta: 'First cohort of fourteen technicians graduates on the island', clase: 'hito' },
      { anio: '2022', fecha: 'December', etiqueta: 'Terms for both projects settled with Hawaiian Electric', clase: 'hito' },
      { anio: '2023', fecha: '12 January', etiqueta: 'The cooperative publishes the two projects: 2.2 MW and 0.250 MW, as projections', clase: 'hito' },
      { anio: '2023', fecha: '8 March', etiqueta: 'Nine more technicians certified; a second cohort of twelve follows', clase: 'hito' },
      { anio: '', fecha: '', etiqueta: 'Phase one complete: fourteen nanogrids for off-grid ʻohana; the completion date is not published', clase: 'hito' },
      { anio: '', fecha: '', etiqueta: 'Community-owned generation on the grid: not built; approval by the Public Utilities Commission not confirmed', clase: 'pendiente' }
    ],

    // La escena pinta grandes las cifras de nivel superior por indice.
    cifras: { usar: [0, 1, 2], contador: null },

    mosaico: null
  },

  enlaces: ['haena', 'kahoolawe', 'kahakai', 'wai'],

  fuentes: [
    'laau-point-2008',
    'hoahu-cbre',
    'hoahu-cbre',
    'hoahu-cbre',
    'molokai-dispatch-2023',
    'moomomi-propuesta',
    'dbedt-propiedad-suelo',
    'dbedt-visitantes-2025',
    'ilsr-local-energy-rules-230'
  ]
}
