// =============================================================================
// 11-kahoolawe.js  ·  Seccion 11 · Alternativa 2 · Kanaloa Kahoolawe
// -----------------------------------------------------------------------------
// Racimo "puuhonua". Vale 5,0 de los 30 puntos de la rubrica.
// Misma estructura exacta que 10-haena.js y 12-molokai.js: la "ficha" de cuatro
// campos (who / where / how / why) se pinta VISIBLE SIN UN CLIC Y SIN SCROLL,
// en este orden y con la misma altura de caja en las tres secciones.
// Comentarios y claves en espanol sin tildes (ASCII). Texto visible en ingles.
// Terminos hawaianos con okina U+02BB (el caracter) y kahako. Archivo en UTF-8.
//
// AVISO DE VERIFICACION, no borrar:
//   - 6K-9 transfiere "management and control", NO la propiedad: los recursos y
//     las aguas siguen en el public land trust. Escrito asi en el texto.
//   - La prohibicion de 6K-3(b) esta redactada sobre la isla.
//   - La Ley 258 (01/07/2025, ex SB 897) PUEDE haber tocado la prohibicion
//     comercial. SIN CONFIRMAR: aqui va como pregunta abierta, nunca afirmada.
//   - No se publica ningun total de acres de la isla: la KIRC da porcentajes y
//     dos cifras de acres que no cuadran con 28.800. Solo sus propias cifras.
// =============================================================================

export default {
  id: 'kahoolawe',
  n: 11,
  moku: 'puuhonua',
  isla: 'kahoolawe',
  estrato: 'kai',
  escena: 'puuhonua',

  titulo: 'Kanaloa Kahoʻolawe',
  tituloEn: 'Alternative 2 · The one place where the law forbids profit',
  entradilla: 'Here the alternative is not a project but a statute: an island reserved in perpetuity, commercial use strictly prohibited, and promised to a sovereign entity that does not yet exist.',
  rubrica: 'Alternatives',
  puntos: 5.0,
  minutos: 4,

  texto: [
    'Kahoʻolawe lies southwest of Maui. It is neither inhabited nor open to the public. From 1941 it was a bombing range under martial law; in **1953** President Eisenhower transferred title to the US Navy on the express condition that the island be returned *in a condition suitable for habitation* once the Navy no longer needed it. In **1976** the Protect Kahoʻolawe ʻOhana began landing on it illegally while the shelling continued. In **1977** George Helm and Kimo Mitchell were lost at sea returning from one of those crossings. Since then Kahoʻolawe has been the founding site of contemporary aloha ʻāina. [[kirc-history]]',

    'The institutional sequence is short and dated. Bombing was ordered stopped in **1990**. **Act 340, SLH 1993** created chapter 6K of the Hawaiʻi Revised Statutes and with it the Kahoʻolawe Island Reserve. In **1994** the Navy handed the deed to the State of Hawaiʻi and the **Kahoʻolawe Island Reserve Commission** was created. Ordnance removal contracts were awarded in 1997 and 1998. Control of access passed from the Navy to the State in a ceremony at ʻIolani Palace on **11 November 2003**, and the Navy closed the clearance project in **2004**. [[kirc-history]] [[hrs-6k-ley-340-1993]]',

    'What the law says is the whole case. **§6K-3** reserves the island in perpetuity for four purposes and no others: Native Hawaiian cultural, spiritual and subsistence practice; the protection of archaeological, historical and environmental resources; habitat rehabilitation and restoration; and education. In the same section, **commercial uses shall be strictly prohibited**. **§6K-9** orders the management and control of the island and its waters transferred to the sovereign Native Hawaiian entity once that entity is recognised by the United States and by the State, the resources and waters themselves stay held in the public land trust. And the reserve is not only the island: it is the island plus the waters and submerged lands extending **two miles** from the shoreline, the same definition repeated in the 1994 Navy-State memorandum of understanding. A complementary rule, HAR title 13 chapter 261, restates that commercial activity is prohibited in the reserve. [[hrs-6k]] [[hrs-6k]] [[mou-marina-estado-1994]] [[har-13-261]]',

    'That is a piece of territory removed from accumulation by the organic law of the reserve rather than by revisable zoning. No resort is possible, no plantation, no subdivision. And it answers head-on the objection the course invites, that Hawaiʻi is not a country: the State of Hawaiʻi has legislated the future existence of another sovereign political entity and set land aside for it. A state writing its own provisionality is a stronger post-development document than any project.',

    'The other half of the case is the wound, and it is on the same map. Verbatim from the commission: roughly **75 %** of the island is clear at the surface; of that total, **10 %, or 2,647 acres**, is also clear to a depth of four feet; and the remaining **25 %, or 6,692 acres, is not cleared and remains unsafe for access without escort**. Those 6,692 acres are the argument. The navy that promised to return the island habitable left ordnance on a quarter of it. Since 2004 the work has been restoration rather than clearance: revegetation with native species, erosion and goat control, and the recovery of two watersheds financed between 2004 and 2016 with close to 1.9 million dollars of Clean Water Act Section 319 money, matched by an equivalent value of volunteer labour. [[kirc-history]] [[cwa-319-cuencas]]',

    'Who implements this must be said plainly rather than smoothed over, because it is where a strict reader would mark PARTIALLY. The formal administrator is a State commission, not the community; the island is neither inhabited nor open to the public; the autonomy is partial and mediated. The PKO is the political subject and the ritual custodian, keeping the monthly huakaʻi accesses; the KIRC is the administrative arm; the tension between them is part of the case. **2026 is the fiftieth year of the PKO**, and this viewer is published inside that anniversary year. [[kirc-50-aniversario]]',

    'And the promise has not been kept. More than thirty years after the 1994 deed there is still no recognised entity to receive management and control, so §6K-9 remains a clause waiting for a counterparty. One open question belongs here rather than in a footnote: in 2025 an amendment to SB 897 would have allowed limited revenue-generating activities on the island, removing the strict prohibition. SB 897 became **Act 258 on 1 July 2025**, but the enacted text that appears in the sources deals with wildfire cost recovery for electric cooperatives, and whether the Kahoʻolawe language survived is **not confirmed**. We state it as a question, because it is the more honest and the more interesting form: the statute that makes Kahoʻolawe an alternative may be being eroded while we write about it. [[act-258-2025]]'
  ],

  destacado: {
    cita: 'Commercial uses shall be strictly prohibited.',
    atribucion: 'HRS §6K-3, Kahoʻolawe Island Reserve, enacted by Act 340, SLH 1993'
  },

  // Las cifras que la escena pinta grandes. Unica copia, con su fuente.
  // NO se añade un total de acres de la isla: la fuente no lo sostiene.
  cifras: [
    {
      valor: '6,692',
      unidad: 'acres',
      etiqueta: 'not cleared of ordnance and unsafe for access without escort: 25 % of the island',
      fuente: 'kirc-history',
      confianza: 'alta'
    },
    {
      valor: '2,647',
      unidad: 'acres',
      etiqueta: 'clear to a depth of four feet: 10 % of the island, out of roughly 75 % clear at the surface',
      fuente: 'kirc-history',
      confianza: 'alta'
    },
    {
      valor: '2',
      unidad: 'miles',
      etiqueta: 'of waters and submerged lands around the island, included in the reserve by HRS chapter 6K',
      fuente: 'hrs-6k',
      confianza: 'alta'
    }
  ],

  // -------------------------------------------------------------------------
  // LA FICHA. Cuatro campos, este orden, longitud pareja, visibles sin clic.
  // -------------------------------------------------------------------------
  ficha: {
    who: 'Protect Kahoʻolawe ʻOhana, formed in 1976, which occupied the island while the US Navy used it as a target range; George Helm and Kimo Mitchell were lost at sea in 1977 returning from one of those crossings. The formal administrator today is the Kahoʻolawe Island Reserve Commission, created in 1994, while the PKO keeps the monthly huakaʻi accesses and the ritual work. The recipient the statute names, a sovereign Native Hawaiian entity, does not yet exist.',

    where: 'The whole island of Kahoʻolawe, southwest of Maui, about 20.55 N / 156.60 W, plus the waters and submerged lands extending two miles from the shoreline. That perimeter is the reserve itself, defined in HRS chapter 6K and repeated in the 1994 Navy-State memorandum of understanding. Inside it, Hakioawa on the north coast, facing Maui, holds the PKO base camp and its ahu; two watersheds have been restored since 2004.',

    how: '1941: bombing range under martial law. 1953: Eisenhower transfers title to the Navy on the express condition of returning the island in a condition suitable for habitation. 1976: PKO occupations and litigation. 1990: bombing ordered stopped. 1993: Act 340 creates chapter 6K. 1994: deed to the State, KIRC created. 11 November 2003: access control passes to the State at ʻIolani Palace. 2004: the Navy closes the clearance project with 6,692 acres uncleared.',

    why: 'Here the alternative is not a project, it is a statute. §6K-3 reserves the island in perpetuity for four purposes, Native Hawaiian cultural, spiritual and subsistence practice, archaeological and environmental protection, habitat restoration, education, and states that commercial uses shall be strictly prohibited. §6K-9 orders management and control transferred to the sovereign Native Hawaiian entity once recognised. Territory removed from accumulation by the organic law of the reserve, and a state legislating its own provisionality.'
  },

  // Vale 0,5 puntos. Una iniciativa concreta y fechada, no una analogia.
  vinculo: {
    texto: 'Kahoʻolawe invented the repertoire. Occupation understood as puʻuhonua reappears at **Puʻuhonua o Puʻuhuluhulu** on Mauna Kea, where kiaʻi held the access road from **15 July 2019** and the police arrested **33 kūpuna** on **17 July 2019**, with kapu aloha working as the same ritualised discipline of non-violence; several of those kiaʻi had trained on PKO accesses. The institutional consequence is dated too: **Act 255 of 2022** created the Mauna Kea Stewardship and Oversight Authority, which takes over from the university in 2028. The dispute over military land is live: in 2025 the Board of Land and Natural Resources rejected two separate US Army requests to keep occupying state land for insufficiency of the final environmental impact statement, Pōhakuloa on 9 May and the three Oʻahu sites in June. Outside Hawaiʻi the relatives are Vieques and the Marshall atolls: territory returned by the same navy with the same unexploded liability.',
    iniciativas: [
      'Puʻuhonua o Puʻuhuluhulu, Mauna Kea, camp held from 15 July 2019; 33 kūpuna arrested on the access road on 17 July 2019',
      'Mauna Kea Stewardship and Oversight Authority, created by Act 255 of 2022, assumes the functions of the university in 2028',
      'Board of Land and Natural Resources, 2025, US Army requests rejected: Pōhakuloa on 9 May, the three Oʻahu sites in June',
      'Protect Kahoʻolawe ʻOhana, monthly huakaʻi accesses; 2026 is its fiftieth year'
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
      tipo: 'isla-anillo',
      rotulo: 'Schematic, not to scale: the reserve is the island and two miles of sea around it; the hatched zone is the quarter that was never cleared',
      // Silueta CERRADA de la isla, alargada oeste-este.
      costa: [[0.14, 0.52], [0.22, 0.44], [0.34, 0.40], [0.48, 0.38], [0.62, 0.39], [0.74, 0.43], [0.84, 0.49], [0.88, 0.56], [0.82, 0.62], [0.68, 0.66], [0.52, 0.67], [0.38, 0.65], [0.26, 0.61], [0.17, 0.57]],
      areas: [
        {
          id: 'sin-limpiar',
          nombre: 'Not cleared, unsafe without escort',
          nota: '6,692 acres, 25 % of the island · clearance project closed in 2004',
          anillo: [[0.14, 0.52], [0.22, 0.44], [0.34, 0.40], [0.41, 0.52], [0.34, 0.63], [0.26, 0.61], [0.17, 0.57]],
          relleno: 'rayado',
          estado: 'vigente'
        },
        {
          id: 'limpio-cuatro-pies',
          nombre: 'Clear to four feet',
          nota: '2,647 acres, 10 % of the island',
          anillo: [[0.50, 0.44], [0.62, 0.43], [0.67, 0.52], [0.58, 0.59], [0.48, 0.55]],
          relleno: 'solido',
          estado: 'vigente'
        },
        {
          id: 'limpio-superficie',
          nombre: 'Clear at the surface only',
          nota: 'The balance of roughly 75 % cleared at the surface',
          anillo: [[0.41, 0.52], [0.48, 0.38], [0.62, 0.39], [0.74, 0.43], [0.84, 0.49], [0.88, 0.56], [0.82, 0.62], [0.68, 0.66], [0.52, 0.67], [0.38, 0.65], [0.34, 0.63]],
          relleno: 'traslucido',
          estado: 'vigente'
        }
      ],
      puntos: [
        { id: 'hakioawa', nombre: 'Hakioawa', nota: 'PKO base camp and ahu, north coast, facing Maui', xy: [0.60, 0.40], calibre: 2, estado: 'vigente' },
        { id: 'cuencas', nombre: 'Restored watersheds', nota: 'Two watersheds recovered with Clean Water Act Section 319 funds, 2004-2016', xy: [0.44, 0.58], calibre: 1, estado: 'vigente' }
      ],
      // El anillo de dos millas: la escena lo dibuja como offset de la silueta.
      anillo: { offset: 0.14, rotulo: 'The reserve is the island and two miles of sea · HRS chapter 6K' },
      escala: { rotulo: 'two miles from the shoreline', fraccion: 0.14, eje: 'radio' }
    },

    cronologia: [
      { anio: '1941', fecha: '', etiqueta: 'Bombing range under martial law after Pearl Harbor', clase: 'perdida' },
      { anio: '1953', fecha: '', etiqueta: 'Eisenhower transfers title to the Navy, on the condition of returning the island in a condition suitable for habitation', clase: 'perdida' },
      { anio: '1976', fecha: '', etiqueta: 'The Protect Kahoʻolawe ʻOhana begins occupying the island; litigation follows', clase: 'hito' },
      { anio: '1977', fecha: '', etiqueta: 'George Helm and Kimo Mitchell are lost at sea returning from a crossing', clase: 'perdida' },
      { anio: '1990', fecha: '', etiqueta: 'Bombing ordered stopped', clase: 'hito' },
      { anio: '1993', fecha: '', etiqueta: 'Act 340 creates chapter 6K and the Kahoʻolawe Island Reserve', clase: 'hito' },
      { anio: '1994', fecha: '', etiqueta: 'The Navy hands the deed to the State; the Kahoʻolawe Island Reserve Commission is created', clase: 'hito' },
      { anio: '2003', fecha: '11 November', etiqueta: 'Control of access passes to the State in a ceremony at ʻIolani Palace', clase: 'hito' },
      { anio: '2004', fecha: '', etiqueta: 'The Navy closes the clearance project: 6,692 acres uncleared and unsafe without escort', clase: 'perdida' },
      { anio: '2026', fecha: '', etiqueta: 'Fiftieth year of the Protect Kahoʻolawe ʻOhana', clase: 'hito' },
      { anio: '', fecha: '', etiqueta: 'Transfer of management and control to a sovereign Native Hawaiian entity: pending, because no recognised entity exists', clase: 'pendiente' }
    ],

    // La escena pinta grandes las cifras de nivel superior por indice, y
    // ademas un contador abierto, que es el mejor grafico de la seccion.
    cifras: {
      usar: [0, 1, 2],
      // Solo el ANIO esta en la fuente: la escena cuenta anios enteros desde
      // 1994 y NO inventa dia ni mes. Es el unico numero del visor que no para.
      contador: {
        desde: '1994',
        precision: 'anio',
        etiqueta: 'years since the Navy handed the deed to the State, with the transfer of management and control still pending',
        fuente: 'kirc-history',
        confianza: 'alta'
      }
    },

    // Leyenda honesta de la limpieza. Porcentajes y acres tal como los da la
    // KIRC: NO se deriva ningun total de isla a partir de ellos.
    mosaico: {
      rotulo: 'Ordnance clearance as the commission reports it, 2004',
      clases: [
        { id: 'cuatro-pies', etiqueta: 'Clear to four feet', porcentaje: '10 %', acres: '2,647' },
        { id: 'superficie', etiqueta: 'Clear at the surface only, within the roughly 75 % surface-cleared total', porcentaje: '~65 %', acres: null },
        { id: 'sin-limpiar', etiqueta: 'Not cleared, unsafe for access without escort', porcentaje: '25 %', acres: '6,692' }
      ]
    }
  },

  enlaces: ['haena', 'molokai', 'konohiki', 'mahele'],

  fuentes: [
    'kirc-history',
    'hrs-6k',
    'hrs-6k',
    'hrs-6k-ley-340-1993',
    'har-13-261',
    'mou-marina-estado-1994',
    'kirc-50-aniversario',
    'cwa-319-cuencas',
    'act-258-2025',
    'mauna-kea-2019',
    'ley-255-2022',
    'blnr-pohakuloa-2025'
  ]
}
