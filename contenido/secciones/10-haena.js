// =============================================================================
// 10-haena.js  ·  Seccion 10 · Alternativa 1 · Haena, Kauai
// -----------------------------------------------------------------------------
// Racimo "puuhonua". Vale 5,0 de los 30 puntos de la rubrica.
// La "ficha" de cuatro campos (who / where / how / why) se pinta VISIBLE SIN UN
// CLIC Y SIN SCROLL, en este orden y con la misma altura de caja que las
// secciones 11 y 12: es ahi donde el evaluador marca FULLY o PARTIALLY.
// Comentarios y claves en espanol sin tildes (ASCII). Texto visible en ingles.
// Terminos hawaianos con okina U+02BB (el caracter) y kahako. Archivo en UTF-8.
// Todo dato de pantalla sale del dossier con confianza alta o media.
// =============================================================================

export default {
  id: 'haena',
  n: 10,
  moku: 'puuhonua',
  isla: 'kauai',
  estrato: 'kahakai',
  escena: 'puuhonua',

  titulo: 'Hāʻena',
  tituloEn: 'Alternative 1 · The community wrote the rule book of the State',
  entradilla: 'A fishing community drafted the rule, the State adopted it, and the park at its door now lets residents in free and visitors in by quota.',
  rubrica: 'Alternatives',
  puntos: 5.0,
  minutos: 4,

  texto: [
    'Hāʻena is the last ahupuaʻa on the north shore of Kauaʻi before the belt road ends. Two legal geometries lie on top of each other there. In the water, a **Community-Based Subsistence Fishing Area** runs from the shoreline to a line one mile seaward, about six square miles, and contains a named refuge, the **Makua Puʻuhonua**, which the rules describe as nursery habitat for juvenile reef fish, plus a smaller ʻŌpihi Management Area. On land, **Hāʻena State Park** holds the beach at Keʻe and the trailhead to Kalalau. The sea is governed by a rule the community wrote. The land is governed by a ceiling the community asked for. [[kua-haena]] [[har-13-60-8]]',

    'The chain is documented and dated. **HRS §188-22.6** gives the Department of Land and Natural Resources the general power to designate community subsistence fishing areas; **§188-22.9**, enacted by L 2006 c 241 §3, is the section that designates Hāʻena specifically, bounded by the shoreline and a line one mile out. In 2011, after ten years and more than sixty community meetings, **Hui Makaʻāinana o Makana** submitted its own draft rules to the State. On **24 October 2014** the Board of Land and Natural Resources approved them unanimously, after more than four hours of testimony with a single testimony against, the first time the Board had adopted a rule package proposed by Native Hawaiian subsistence fishers. The rules took effect on **14 August 2015** as Hawaiʻi Administrative Rules chapter **13-60.8**, which cites §188-22.9, §188-53 and §190-3 as its authority. [[hrs-188-22-9]] [[civilbeat-haena-2026]] [[har-13-60-8]]',

    'What the rule says is as important as who wrote it. No marine resource taken from the area may be sold or offered for sale, with the single exception of invasive limu. Size and bag limits apply species by species. Gear is restricted: a pole spear of eight feet or less, and no night scoop-netting between 18:00 and 06:00. Vessels carrying prohibited gear may not transit the area. And nobody enters the puʻuhonua without permission. These are not conservation targets; they are the household rules of a place, written as administrative law. [[har-13-60-8]] [[kua-haena]]',

    'The second front is on land, and it is the one that answers the tourism question directly. The **Hāʻena State Park master plan** and its environmental impact statement were accepted in 2018 and the plan approved in **August 2018**, deliberately *right-sized* to cut the built footprint and the visitor overload. Since then the park runs on a daily cap with compulsory reservation, bookable up to 30 days ahead. A non-resident pays **5 USD per person** to enter and **10 USD per vehicle** to park, and since **19 April 2021** every occupant of the vehicle needs a reservation. A Hawaiʻi resident pays nothing, needs no reservation, and has 30 parking stalls held back. Gates open 7:00 and close 18:45. [[dlnr-haena-park]]',

    'That asymmetry is the argument. Every sustainable-tourism plan in the archipelago manages demand; this one removes an access right from the market for one group of people and prices it for another. For scale: in 2025 the average daily visitor census on Kauaʻi was 28,534 people, against 412 on Molokaʻi. [[dbedt-visitantes-2025]] The measure of success changes with it. Not arrivals and not visitor spend, but pounds of fish a family can take and biomass on the reef: the first five-year review of the area (2016-2020), run by the Hawaiʻi Institute of Marine Biology with the DLNR, found fish numbers, species and biomass *consistently higher* inside than outside, with density and biomass increases in the puʻuhonua. We hold that result through press coverage of the review rather than the review itself, and the second evaluation (2016-2026), led by district biologist Heather Ylitalo-Ward, is due at the end of 2026. [[himb-dlnr-2016-2020]]',

    'Two precisions that keep the case honest. This is **not** co-management of the park: the official managing agency is the Division of State Parks, and the role of the hui in the park runs through the community advisory committee that produced the master plan. And the autonomy exists inside a structure that can revoke it, the rule is adopted by the State, which is exactly the tension the course asks about. Fees, caps and hours were read from the DLNR site on 27 October 2026. [[dlnr-haena-park]]',

    'Seven weeks before this was written, the park closed. **Hurricane Lowell shut Hāʻena State Park on 6 September 2026; it reopened on 15 October 2026**, one of six Kauaʻi state parks closed by the storm, with the campground and the Kalalau trail beyond mile two still shut. The alternative that governs its own tourism best in Hawaiʻi was taken offline for five weeks by an extreme weather event. The quota held. The coast did not. [[dsp-lowell-reapertura]]'
  ],

  destacado: {
    cita: 'It is unlawful to sell, or offer for sale, any marine resource taken from the area.',
    atribucion: 'Key prohibition of Hawaiʻi Administrative Rules chapter 13-60.8, in force since 14 August 2015'
  },

  // Las tres cifras que la escena pinta grandes. La escena las lee por indice
  // desde escenaDatos.cifras.usar: aqui esta la unica copia, con su fuente.
  cifras: [
    {
      valor: '6',
      unidad: 'square miles',
      etiqueta: 'Community-Based Subsistence Fishing Area, from the shoreline to one mile seaward',
      fuente: 'kua-haena',
      confianza: 'alta'
    },
    {
      valor: '0 / 5 + 10',
      unidad: 'USD',
      etiqueta: 'park entry: Hawaiʻi resident free and unbooked, non-resident 5 per person plus 10 per vehicle',
      fuente: 'dlnr-haena-park',
      confianza: 'alta'
    },
    {
      valor: '6 Sep – 15 Oct 2026',
      unidad: '',
      etiqueta: 'closed by Hurricane Lowell and reopened; campground and Kalalau beyond mile two still shut',
      fuente: 'dsp-lowell-reapertura',
      confianza: 'alta'
    }
  ],

  // -------------------------------------------------------------------------
  // LA FICHA. Cuatro campos, este orden, longitud pareja, visibles sin clic.
  // Identica en forma a las secciones 11 y 12.
  // -------------------------------------------------------------------------
  ficha: {
    who: 'Hui Makaʻāinana o Makana, lineal descendants of the traditional families of Hāʻena, whose president is Presley Wann; among the fishers who worked the rules, Keliʻi Alapai and Tom Hashimoto, lifelong residents. Kuaʻāina Ulu ʻAuamo facilitated the community process, Kevin Chang testified before the Board. The State enters as adopter, not author: DLNR/DAR drafts in final form and the Board of Land and Natural Resources approves. Enforcement is mixed: a community Makai Watch coordinator alongside DOCARE.',

    where: 'The ahupuaʻa of Hāʻena, north end of Kauaʻi, about 22.22 N / 159.58 W, where the belt road ends. Two overlapping geometries. In the water, a Community-Based Subsistence Fishing Area from the shoreline to a line one mile seaward, roughly six square miles, holding the Makua Puʻuhonua refuge and an ʻŌpihi Management Area. On land, Hāʻena State Park, gateway to Keʻe beach and to the Kalalau trail along the Nā Pali coast.',

    how: 'HRS §188-22.6 empowers the State to designate community subsistence fishing areas; §188-22.9, enacted by L 2006 c 241 §3, designates Hāʻena. 2011: the hui submits its own draft rules, after ten years and more than sixty community meetings. 24 October 2014: the Board approves them unanimously, four hours of testimony, one against. 14 August 2015: in force as HAR chapter 13-60.8. In parallel, the park master plan is approved in August 2018 and brings a daily cap and compulsory reservation.',

    why: 'It reverses the direction the rule travels: the community writes, the State adopts. The unit of management is the ahupuaʻa, not a marine protected area, and a puʻuhonua, a refuge in Hawaiian law older than the State, now sits inside an administrative rule. The measure of success changes from arrivals and spend to pounds of fish and reef biomass. And the ceiling on people is asymmetric: residents free and unbooked, visitors capped and charged. That withdraws an access right from the market instead of managing demand.'
  },

  // Vale 0,5 puntos. Una iniciativa concreta y fechada, no una analogia.
  vinculo: {
    texto: 'The Hāʻena template travelled, and it is dated at every step. The Board adopted the Miloliʻi rules on **9 June 2022**, on a file built by the community group Kalanihale, creating four puʻuhonua on the Hawaiʻi island coast. Kīpahulu, on Maui, was designated in **January 2024** and its rules have been in force since **March 2025**, with Kīpahulu ʻOhana running its own Makai Watch. Hawaiʻi therefore has three community subsistence fishing areas with live rules, and Hāʻena is the first. Kuaʻāina Ulu ʻAuamo, which facilitated the Hāʻena file, links more than 32 communities through E Alu Pū, and the pending request of Hui Mālama o Moʻomomi on Molokaʻi closes the circuit with the third alternative in this set.',
    iniciativas: [
      'Miloliʻi CBSFA, Hawaiʻi, rules adopted by the Board of Land and Natural Resources on 9 June 2022; file built by Kalanihale; four puʻuhonua',
      'Kīpahulu CBSFA, Maui, designation approved January 2024, rules in force March 2025, Makai Watch run by Kīpahulu ʻOhana',
      'Kaʻūpūlehu, Hawaiʻi, a ten-year community rest, in force since 29 July 2016 over 3.6 miles of coast',
      'Hui Mālama o Moʻomomi, Molokaʻi, the same regime requested for 18 miles of coast (see section 12)',
      'Kuaʻāina Ulu ʻAuamo, E Alu Pū links more than 32 communities across the islands'
    ]
  },

  // -------------------------------------------------------------------------
  // escenaDatos  ·  lo dibuja js/escenas/esc-puuhonua.js, parametrizada.
  // Misma forma exacta en 10, 11 y 12. Coordenadas NORMALIZADAS 0..1 en un
  // cuadrado unidad, x a la derecha, y hacia ABAJO. Son un ESQUEMA, no un
  // levantamiento: la escena rotula "schematic" con geometria.rotulo.
  // -------------------------------------------------------------------------
  escenaDatos: {
    geometria: {
      tipo: 'poligono-costero',
      rotulo: 'Schematic, not to scale: the fishing area runs from the shoreline to one mile out; the park sits on the land side of the same ahupuaʻa',
      // Linea de costa abierta, de oeste a este. Tierra arriba, mar abajo.
      costa: [[0.04, 0.30], [0.18, 0.26], [0.31, 0.31], [0.44, 0.27], [0.57, 0.32], [0.70, 0.28], [0.83, 0.33], [0.96, 0.30]],
      areas: [
        {
          id: 'cbsfa',
          nombre: 'Community-Based Subsistence Fishing Area',
          nota: 'Shoreline to one mile seaward, about six square miles · HAR 13-60.8, in force 14 August 2015',
          anillo: [[0.04, 0.30], [0.18, 0.26], [0.31, 0.31], [0.44, 0.27], [0.57, 0.32], [0.70, 0.28], [0.83, 0.33], [0.96, 0.30], [0.96, 0.80], [0.04, 0.80]],
          relleno: 'traslucido',
          estado: 'vigente'
        },
        {
          id: 'makua-puuhonua',
          nombre: 'Makua Puʻuhonua',
          nota: 'Marine refuge inside the area, described in the rules as nursery habitat for juvenile reef fish · no entry without permission',
          anillo: [[0.33, 0.30], [0.44, 0.27], [0.55, 0.31], [0.55, 0.54], [0.33, 0.54]],
          relleno: 'solido',
          estado: 'vigente'
        },
        {
          id: 'parque',
          nombre: 'Hāʻena State Park',
          nota: 'Master plan approved August 2018 · daily cap and compulsory reservation up to 30 days ahead',
          anillo: [[0.08, 0.29], [0.08, 0.08], [0.60, 0.08], [0.60, 0.32], [0.57, 0.32], [0.44, 0.27], [0.31, 0.31], [0.18, 0.26]],
          relleno: 'punteado',
          estado: 'vigente'
        }
      ],
      puntos: [
        { id: 'kee', nombre: 'Keʻe', nota: 'Beach and parking at the end of the belt road', xy: [0.52, 0.30], calibre: 2, estado: 'vigente' },
        { id: 'kalalau', nombre: 'Kalalau trailhead', nota: 'Closed beyond mile two since Hurricane Lowell', xy: [0.12, 0.24], calibre: 1, estado: 'cerrado' },
        { id: 'opihi', nombre: 'ʻŌpihi Management Area', nota: 'Sub-zone of the fishing area', xy: [0.82, 0.32], calibre: 1, estado: 'vigente' }
      ],
      anillo: null,
      escala: { rotulo: 'one mile seaward', fraccion: 0.50, eje: 'y' }
    },

    cronologia: [
      { anio: '1992', fecha: '', etiqueta: 'HRS §188-22.6 empowers the State to designate community subsistence fishing areas', clase: 'hito' },
      { anio: '2006', fecha: '', etiqueta: 'The legislature designates the Hāʻena area: shoreline to one mile out, about six square miles (§188-22.9)', clase: 'hito' },
      { anio: '2011', fecha: '', etiqueta: 'Hui Makaʻāinana o Makana submits its own draft rules to the State', clase: 'hito' },
      { anio: '2014', fecha: '24 October', etiqueta: 'The Board of Land and Natural Resources approves them unanimously; four hours of testimony, one testimony against', clase: 'hito' },
      { anio: '2015', fecha: '14 August', etiqueta: 'The rules take effect as HAR chapter 13-60.8', clase: 'hito' },
      { anio: '2018', fecha: 'August', etiqueta: 'Park master plan approved, right-sized to cut the built footprint; daily cap and reservations follow', clase: 'hito' },
      { anio: '2021', fecha: '19 April', etiqueta: 'Every occupant of a vehicle needs an entry reservation; residents remain exempt', clase: 'hito' },
      { anio: '2026', fecha: '6 September', etiqueta: 'Hurricane Lowell closes the park, one of six Kauaʻi state parks shut', clase: 'clima' },
      { anio: '2026', fecha: '15 October', etiqueta: 'The park reopens; campground and Kalalau beyond mile two stay closed', clase: 'clima' }
    ],

    // La escena pinta grandes las cifras de nivel superior por indice.
    cifras: { usar: [0, 1, 2], contador: null },

    mosaico: null
  },

  enlaces: ['molokai', 'kahakai', 'kai', 'kahoolawe'],

  fuentes: [
    'kua-haena',
    'hrs-188-22-6',
    'hrs-188-22-9',
    'har-13-60-8',
    'dlnr-haena-park',
    'dsp-lowell-reapertura',
    'himb-dlnr-2016-2020',
    'civilbeat-haena-2026',
    'blnr-milolii-2022',
    'blnr-kipahulu-2024',
    'kaupulehu-descanso-2016',
    'dbedt-visitantes-2025'
  ]
}
