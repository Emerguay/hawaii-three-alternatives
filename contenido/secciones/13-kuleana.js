// ===========================================================================
// contenido/secciones/13-kuleana.js  ·  SECCION 13 · KULEANA
// ---------------------------------------------------------------------------
// El centro de la nube. Vale 1,0 punto de rubrica -conclusiones DEL GRUPO- y
// cierra la fila de calidad general y coherencia del formato. Aqui se cuelgan
// los dos entregables obligatorios y aqui se declara el metodo.
//
// Lo que la rubrica premia en esta fila no es un resumen: es una POSICION.
// Por eso las cuatro conclusiones estan escritas en primera persona del plural
// y cada una arranca con una frase discutible, no con una sintesis.
//
// ORTOGRAFIA: ʻokina U+02BB, kahako ā ē ī ō ū. UTF-8. No editar con PowerShell.
// ===========================================================================

export default {
  id: 'kuleana',
  n: 13,
  moku: 'centro',

  // Gris hinahina a proposito: en todo el visor es el color del dato ausente,
  // y esta seccion es el unico sitio donde el hueco se rellena. El nodo central
  // nace en --isla-kahoolawe y se completa a --tinta cuando los doce nodos
  // anteriores estan visitados.
  isla: 'kahoolawe',

  // Cierra en el mar, que es donde termina el descenso: aqui el rail
  // mauka-makai se completa de la cumbre al agua por primera y unica vez.
  // (El kahawai, la corriente que cruza todos los estratos, seria el nombre
  // exacto de lo que hace esta seccion, pero no es uno de los siete estratos
  // que el rail reconoce.)
  estrato: 'kai',

  escena: 'kuleana',

  titulo: 'Kuleana',
  tituloEn: 'Our conclusions, our video, our sources',
  entradilla: 'Four positions we are willing to defend, said on camera, with the limits of our own standpoint declared rather than footnoted.',
  rubrica: 'Group conclusions',
  puntos: 1.0,
  minutos: 4,

  texto: [
    'This is the part we wrote ourselves. Everything before it is an argument assembled out of statutes, agency pages, land records and published scholarship; this section is the reading we are prepared to defend, and the standpoint from which we made it. We put it at the centre of the cloud rather than at the end of a scroll because it is not a summary of the twelve nodes around it. It is a claim about them.',

    'We worked under one rule, and it shaped the viewer more than any design decision: **nothing reaches the screen that we could not trace to a named source**. Where a figure existed only in secondary coverage we labelled it a projection. Where two sources disagreed we showed the disagreement instead of averaging it. Where a number could not be confirmed at all we left the space grey, the grey of hinahina, which is the official colour of Kahoʻolawe under [[hrs-5-16-5]] and, throughout this viewer, the colour of the absent datum. A reader who sees grey is seeing the edge of what we know, and that edge is information too.',

    'We also chose not to translate. Terms such as *ahupuaʻa*, *kuleana*, *puʻuhonua* and *aloha ʻāina* stay in ʻōlelo Hawaiʻi and are glossed on contact, because they are categories of government rather than local colour. The dictionary gives *aloha ʻāina* as "love of the land or of one’s country, patriotism" and ties the phrase to a Hawaiian-language newspaper published between 1893 and 1920 [[pukui-elbert-1986]]. Rendering it as "sustainability" would perform, in one word, the emptying that this whole viewer documents.',

    'Four conclusions follow. We read Kānaka Maoli scholars as the analysis and not as the illustration, Kameʻeleihiwa on the Māhele [[kameeleihiwa-1992]], Osorio on how the law dismembered the nation [[osorio-2002]], Silva on a resistance that the standard story erases [[silva-2004]], Trask on tourism [[trask-1999]], McGregor on the rural places where practice never stopped [[mcgregor-2007]], Beamer on Hawaiian agency inside Western institutions [[beamer-2014]], Vaughan on kuleana and subsistence fishing [[vaughan-2018]], Goodyear-Kaʻōpua and colleagues on the movements themselves [[goodyear-kaopua-2014]]. The post-development vocabulary we use to frame them, Escobar, Esteva, Gudynas, Ostrom, came second, and we think the order matters.'
  ],

  destacado: {
    cita: 'the indigenous Hawaiian people never directly relinquished their claims to their inherent sovereignty as a people or over their national lands to the United States, either through their monarchy or through a plebiscite or referendum',
    atribucion: 'Public Law 103-150, 23 November 1993. The same statute adds that nothing in it settles any claim.'
  },

  cifras: [
    {
      valor: '1848',
      unidad: '',
      etiqueta: 'The Māhele: the year a deed replaced a relationship',
      fuente: 'kameeleihiwa-1992',
      confianza: 'alta'
    },
    {
      valor: '1,800,000',
      unidad: 'acres',
      etiqueta: 'Crown, government and public lands ceded, in the words of the statute, without the consent of or compensation to the Native Hawaiian people',
      fuente: 'pl-103-150',
      confianza: 'alta'
    },
    {
      valor: '1993',
      unidad: '',
      etiqueta: 'The year the United States recorded in law that sovereignty was never relinquished, and that saying so settles nothing',
      fuente: 'pl-103-150',
      confianza: 'alta'
    }
  ],

  // =========================================================================
  // DATOS DE LA ESCENA
  // Ocho bloques independientes. La escena los dibuja en este orden y ninguno
  // depende de otro: si falta uno, los demas siguen funcionando.
  // =========================================================================
  escenaDatos: {
    tipo: 'cierre',

    // ---------------------------------------------------------------------
    // 0 · ROTULOS DE INTERFAZ        [anadido el 27/10/2026 por esc-kuleana]
    //     AVISO AL REDACTOR: este bloque es nuevo. No toca ningun otro campo
    //     de escenaDatos; solo se anade. Existe porque el contrato prohibe que
    //     una escena escriba una sola frase, y el cierre necesita rotulos.
    //     Misma convencion que el objeto `textos` de js/nucleo/nube.js: si
    //     falta una clave, la escena NO dibuja esa pieza. Nunca inventa texto.
    //     Todo en ingles, que es lo que ve el evaluador. Los nombres en
    //     ʻōlelo Hawaiʻi se dejan intactos.
    // ---------------------------------------------------------------------
    rotulos: {
      conclusiones: 'Four conclusions we are willing to defend',
      tesis: 'The claim',
      apoyo: 'Rests on',
      fuentesDe: 'Sources',

      red: 'How the three alternatives connect',
      redAyuda: 'Pick a relationship to read it. A solid line is dated and sourced. A dashed line is our own comparison, offered as a comparison.',
      redDocumentadas: 'Dated and sourced',
      redAnalogicas: 'Our own comparisons',
      redSinSeleccion: 'Nothing selected yet. Pick a relationship.',
      redFecha: 'Dated',
      redSinFecha: 'No date shown, on purpose',
      redFigura: 'Three alternatives, Hāʻena, Kanaloa Kahoʻolawe and Molokaʻi, with the networks, relatives and outside comparisons they are tied to. Solid lines are dated and sourced; dashed lines are our own comparisons. Every line is also written out in the list below this figure.',

      videoEstado: 'Not filmed yet',
      videoDuracion: 'Target length',
      videoEncargo: 'Shooting brief',
      videoReproducir: 'Play',
      videoRespaldo: 'If the player does not load',

      metodo: 'Five rules this viewer was built under',
      incertidumbres: 'What we could not confirm, published as a gap',
      entregables: 'Deliverables',
      estadoPendiente: 'Pending',
      estadoListo: 'Ready',

      fuentes: 'Bibliography and sitography',
      bibliografia: 'Bibliography',
      sitografia: 'Sitography',
      bloques: {
        teoria: 'Post-development theory',
        'hawaiian-studies': 'Hawaiian studies',
        institucional: 'Institutional, legal and documentary sources'
      },
      entradas: 'entries',
      consultado: 'Checked',
      sinEnlace: 'No stable link checked',

      postdata: 'Postscript',

      cierre: 'Mauka to makai, complete',
      cierreAyuda: 'Seven strata of the ahupuaʻa, from the summit to the sea. The rail in the margin has named one of them in every section. Here it fills, once, from kua lono down to kai.',
      mauka: 'mauka',
      makai: 'makai',
      kahawai: 'kahawai',
      doce: 'The twelve nodes this one is a claim about',
      firma: 'Written by',
      curso: 'Course',
      entrega: 'Submission',

      // Los nombres hawaianos de los trece nodos. Son los titulos del plan,
      // no una traduccion: la escena los necesita para rotular los enlaces de
      // vuelta a cada seccion sin escribir texto propio.
      nodos: {
        'kai': 'Kai',
        'lahui': 'Lāhui',
        'makaainana': 'Makaʻāinana',
        'mahele': 'Māhele',
        'wao-kanaka': 'Wao kanaka',
        'konohiki': 'Konohiki',
        'kahakai': 'Kahakai',
        'wai': 'Wai',
        'wao-akua': 'Wao akua',
        'haena': 'Hāʻena',
        'kahoolawe': 'Kanaloa Kahoʻolawe',
        'molokai': 'Molokaʻi',
        'kuleana': 'Kuleana'
      }
    },

    // ---------------------------------------------------------------------
    // 1 · LAS CUATRO CONCLUSIONES
    //     Son el contenido evaluado de esta seccion. Cada una: un rotulo, una
    //     TESIS de una frase (la parte discutible, que va en grande) y dos o
    //     tres frases de desarrollo. `apoyo` son los ids de las secciones que
    //     la sostienen, para que la escena pueda encender esos nodos de la
    //     nube al abrir la conclusion.
    // ---------------------------------------------------------------------
    conclusiones: [
      {
        n: 1,
        clave: 'escritura',
        titulo: 'Development arrived as a deed, not as a loan',
        tesis: 'Hawaiʻi never signed a letter of intent, never carried sovereign debt and never met a conditionality clause, and it produced the entire inventory of structural adjustment anyway.',
        cuerpo: [
          'Land dispossession, monoculture for export, food dependency and the displacement of the native population are the standard results of adjustment, and here they were produced by property law. The division of 1848 turned a system in which right, duty and parcel were the same word, kuleana, into parcels that could be sold, and the plantation, the hotel and the base followed through the opening it made.',
          'We think this is the finding that makes Hawaiʻi worth a case study in a post-development course rather than a tourism one. If development were only economic policy, nothing should have happened here. Everything happened.'
        ],
        apoyo: ['mahele', 'makaainana', 'wao-kanaka', 'konohiki'],
        fuentes: ['kameeleihiwa-1992', 'pl-103-150', 'escobar-1995', 'esteva-1992']
      },
      {
        n: 2,
        clave: 'quien-decide',
        titulo: 'The three alternatives change the owner, not the policy',
        tesis: 'None of our three cases asks the state for a better plan; each one changes who writes the rule and who holds the asset.',
        cuerpo: [
          'At Hāʻena a community wrote a fishing regulation and the state adopted it as its own. On Kahoʻolawe a statute removes commercial use from an entire island and its surrounding two miles of sea, in perpetuity. On Molokaʻi a cooperative is trying to own the generation rather than negotiate the tariff, and has spent six years doing it.',
          'That is the difference Gudynas draws between an alternative development and an alternative to development, and in these three cases it is visible in the paperwork rather than in the rhetoric. It is also why none of them reads as corporate responsibility: the measure of success is who decides, not how much is produced.'
        ],
        apoyo: ['haena', 'kahoolawe', 'molokai'],
        fuentes: ['gudynas-2011', 'har-13-60-8', 'hrs-6k', 'hoahu-cbre', 'vaughan-2018']
      },
      {
        n: 3,
        clave: 'limite',
        titulo: 'Autonomy a legislature can withdraw is the finding, not the failure',
        tesis: 'All three alternatives exist inside the state that can revoke them, and Kahoʻolawe is the one that measures that limit most precisely.',
        cuerpo: [
          'Hāʻena’s rules are adopted by the Board of Land and Natural Resources and can be amended by it. The island reserve is administered by a state commission, not by the ʻohana whose occupations from 1976 onwards forced the issue. The cooperative negotiates with the utility and the regulator, which is why its timeline is measured in years while a resort permit is measured in months.',
          'Chapter 6K reserves Kahoʻolawe in perpetuity and promises transfer to a sovereign Native Hawaiian entity once one is recognised, an entity that does not yet exist, so the clause has been waiting since 1993. In 2025 an amendment to a senate bill would have allowed limited revenue-generating activity on the island, and we could not confirm from the enacted text whether that language survived. We are leaving that square grey on purpose: the promise and the erosion are the same measurement.'
        ],
        apoyo: ['kahoolawe', 'haena', 'molokai', 'konohiki'],
        fuentes: ['hrs-6k', 'act-258-2025', 'har-13-60-8', 'kirc-history', 'goodyear-kaopua-2014']
      },
      {
        n: 4,
        clave: 'posicion',
        titulo: 'We are four students in Europe describing an occupied territory',
        tesis: 'We did no fieldwork, we interviewed nobody, we speak for no one, and we would rather say that on camera than in a footnote.',
        cuerpo: [
          'Everything here comes from public documents and published scholarship, read from the other side of the planet. That is a real limit on what we can claim, and it is the reason we were strict about sourcing instead of expansive about meaning: a group in our position can verify, and should not interpret on behalf of anyone.',
          'What we can do is choose whose analysis frames the case. We put Kānaka Maoli scholars and practitioners in the analytical seat and the European post-development canon in the comparative one, and we kept the Hawaiian words intact. If there is one editorial decision in this viewer we would defend hardest, it is that one.'
        ],
        apoyo: ['lahui', 'kai', 'wao-akua'],
        fuentes: ['trask-1999', 'silva-2004', 'mcgregor-2007', 'aikau-gonzalez-2019', 'brusarosco-examen']
      }
    ],

    // ---------------------------------------------------------------------
    // 2 · EL VIDEO DEL GRUPO
    //     Hueco declarado. Mientras `estado` sea 'pendiente' la escena dibuja
    //     la tarjeta de encargo con el guion visible; cuando haya archivo se
    //     cambia `estado` a 'local' y se pone `src`. No se autoreproduce nunca
    //     y no lleva audio de fondo.
    // ---------------------------------------------------------------------
    video: {
      estado: 'pendiente',
      titulo: 'Our four conclusions, on camera',
      duracionObjetivo: '3-4 minutes',
      src: 'media/video/conclusiones.mp4',
      poster: 'media/video/conclusiones-poster.jpg',
      subtitulos: 'media/video/conclusiones.vtt',
      pie: 'One take, four speakers, one conclusion each, in the order they are written above. Muted by default; the only sound that ever starts on its own in this viewer is none.',
      respaldo: 'If the player does not load, the four conclusions above are the complete content of the video. Nothing is said on camera that is not written here.',
      encargo: [
        'Single recording, fixed frame, outdoors or against a plain wall. Lapel microphone or a phone held close.',
        'Four speakers, one conclusion each, in order. The fourth speaker says the standpoint out loud: a group studying territorial development in Europe describing an occupied territory, with no fieldwork and no mandate.',
        'Three extra takes of 30 to 40 seconds, same day and same frame, for the "why it is an alternative" box of sections 10, 11 and 12.',
        'Hand-written WebVTT subtitles with the Hawaiian names spelled correctly, ʻokina and kahakō included. Platform auto-captions destroy the place names.',
        'If the master file exceeds roughly 80 MB it does not go in the repository: embed it unlisted and keep the poster, the subtitles and a text fallback here.'
      ]
    },

    // ---------------------------------------------------------------------
    // 3 · EL MAPA DE VINCULOS
    //     Aqui se cobran los 0,5 puntos de vinculacion por ejemplo, redibujados
    //     juntos. DOS CLASES DE ARISTA Y LA DISTINCION ES EL ARGUMENTO:
    //       tipo 'documentado' -> solida. Lleva `fecha` y `fuente`. Es un hecho.
    //       tipo 'analogico'   -> discontinua. Lleva `nuestraLectura: true`, no
    //                             lleva fecha y NO afirma un vinculo real: es
    //                             nuestra comparacion, declarada como tal.
    //     La rubrica acepta expresamente una comparacion justificada, asi que
    //     la honestidad de la linea discontinua no cuesta puntos: los da.
    // ---------------------------------------------------------------------
    red: {
      leyenda: {
        documentado: 'Solid: a dated, sourced relationship between two initiatives.',
        analogico: 'Dashed: our own comparison, offered as a comparison. We are not claiming a documented link.'
      },
      // x, y normalizados 0..1 para los nodos internos. Son una sugerencia de
      // reparto: a 375 px la escena puede recolocarlos, pero debe conservar el
      // triangulo haena / kahoolawe / molokai con kua en el centro.
      // Los nodos externos no llevan x,y: llevan `anillo`, el angulo en grados
      // de un anillo exterior, para que la escena los ponga fuera del grafo.
      nodos: [
        { id: 'haena', etiqueta: 'Hāʻena', sub: 'Alternative 1', tipo: 'alternativa', isla: 'kauai', x: 0.20, y: 0.28, seccion: 'haena' },
        { id: 'kahoolawe', etiqueta: 'Kanaloa Kahoʻolawe', sub: 'Alternative 2', tipo: 'alternativa', isla: 'kahoolawe', x: 0.80, y: 0.28, seccion: 'kahoolawe' },
        { id: 'molokai', etiqueta: 'Molokaʻi', sub: 'Alternative 3', tipo: 'alternativa', isla: 'molokai', x: 0.50, y: 0.82, seccion: 'molokai' },
        { id: 'kua', etiqueta: 'Kuaʻāina Ulu ʻAuamo', sub: 'E Alu Pū links more than 32 communities', tipo: 'red', isla: 'oahu', x: 0.50, y: 0.46 },
        { id: 'milolii', etiqueta: 'Miloliʻi', sub: 'Community-based subsistence fishing area', tipo: 'pariente', isla: 'hawaii', x: 0.14, y: 0.62 },
        { id: 'kipahulu', etiqueta: 'Kīpahulu', sub: 'Community-based subsistence fishing area', tipo: 'pariente', isla: 'maui', x: 0.30, y: 0.09 },
        { id: 'puuhuluhulu', etiqueta: 'Puʻuhonua o Puʻuhuluhulu', sub: 'Maunakea Access Road, 2019', tipo: 'pariente', isla: 'hawaii', x: 0.90, y: 0.58 },
        { id: 'autoridad-maunakea', etiqueta: 'Mauna Kea Stewardship and Oversight Authority', sub: 'Act 255 (2022), 12 members', tipo: 'consecuencia', isla: 'hawaii', x: 0.74, y: 0.74 },
        { id: 'icca', etiqueta: 'Indigenous and community conserved areas', sub: 'ICCA Consortium, and the rāhui of Aotearoa', tipo: 'externo', externo: true, anillo: 200 },
        { id: 'vieques', etiqueta: 'Vieques', sub: 'Former bombing range, Puerto Rico', tipo: 'externo', externo: true, anillo: 330 },
        { id: 'marshall', etiqueta: 'Marshall Islands atolls', sub: 'Weapons testing and return', tipo: 'externo', externo: true, anillo: 10 },
        { id: 'cooperativas', etiqueta: 'Energy cooperative movement', sub: 'Member-owned generation', tipo: 'externo', externo: true, anillo: 95 }
      ],
      aristas: [
        {
          de: 'haena', a: 'kua', tipo: 'documentado',
          etiqueta: 'KUA facilitated the community process and testified before the Board when the rules were approved unanimously. The ten years and more than sixty community meetings belong to Hui Makaʻāinana o Makana, the Hāʻena organisation itself.',
          fecha: '2014-10-28', fuente: 'kua-haena'
        },
        {
          de: 'haena', a: 'milolii', tipo: 'documentado',
          etiqueta: 'Three community-based subsistence fishing areas now hold state rules: Hāʻena, Miloliʻi and Kīpahulu. Hāʻena was the first.',
          fecha: null, sinFecha: true, fuente: 'civilbeat-haena-2026'
        },
        {
          de: 'haena', a: 'kipahulu', tipo: 'documentado',
          etiqueta: 'Same designation, same statutory route. We could not verify the individual dates of the Miloliʻi and Kīpahulu rules, so none is shown.',
          fecha: null, sinFecha: true, fuente: 'civilbeat-haena-2026'
        },
        {
          de: 'kahoolawe', a: 'puuhuluhulu', tipo: 'documentado',
          etiqueta: 'The occupation-as-puʻuhonua repertoire invented on Kahoʻolawe from 1976 reappears at Puʻuhuluhulu, held under kapu aloha, where 33 kūpuna were arrested on the Maunakea Access Road.',
          fecha: '2019-07-17', fuente: 'tribune-herald-maunakea-2019'
        },
        {
          de: 'puuhuluhulu', a: 'autoridad-maunakea', tipo: 'documentado',
          etiqueta: 'The occupation produced an institution: a twelve-member authority that displaces the university as steward of the summit.',
          fecha: '2022', fuente: 'act-255-2022'
        },
        {
          de: 'molokai', a: 'haena', tipo: 'analogico', nuestraLectura: true,
          etiqueta: 'Both cases move the decision about a coastline, or about an island’s power supply, to the people who live there. Our comparison, not a documented link.',
          fecha: null, fuente: null
        },
        {
          de: 'haena', a: 'icca', tipo: 'analogico', nuestraLectura: true,
          etiqueta: 'Community-governed marine access elsewhere, including the rāhui of Aotearoa. Our comparison.',
          fecha: null, fuente: null
        },
        {
          de: 'kahoolawe', a: 'vieques', tipo: 'analogico', nuestraLectura: true,
          etiqueta: 'A bombing range handed back with its ordnance still in the ground. Our comparison.',
          fecha: null, fuente: null
        },
        {
          de: 'kahoolawe', a: 'marshall', tipo: 'analogico', nuestraLectura: true,
          etiqueta: 'Weapons use on islands whose inhabitants were not consulted, and a return that does not undo it. Our comparison.',
          fecha: null, fuente: null
        },
        {
          de: 'molokai', a: 'cooperativas', tipo: 'analogico', nuestraLectura: true,
          etiqueta: 'Member-owned generation as a way of changing who holds the asset. Our comparison.',
          fecha: null, fuente: null
        }
      ]
    },

    // ---------------------------------------------------------------------
    // 4 · EL HUECO DEL KAPA
    //     En los doce separadores anteriores la banda de sellos geometricos
    //     tiene siempre un sello ausente, en gris hinahina. Aqui, y solo aqui,
    //     se rellena, con los nombres del grupo dentro. Es el unico cierre del
    //     visor y no se repite.
    //     (Nombres completados el 1-nov-2026: el equipo son tres.)
    // ---------------------------------------------------------------------
    hueco: {
      leyenda: 'Twelve section breaks, twelve bands of stamps, one stamp missing from each. It fills once.',
      pie: 'The gap closes here because this is the part we wrote.',
      equipo: [
        { nombre: 'Emerson Espinoza Becerra', pendiente: false },
        { nombre: 'Aline de Matos Tavares', pendiente: false },
        { nombre: 'Sofia Mrachkovska', pendiente: false }
      ],
      curso: 'Territory, development and alternatives · Unit B · Erasmus Mundus',
      entrega: '2026-12-24'
    },

    // ---------------------------------------------------------------------
    // 5 · NOTA DE METODO
    //     Cuatro reglas de construccion, cada una con su fuente. Es lo que
    //     convierte el diseno en argumento y no en decoracion, y es la fila de
    //     "calidad general y coherencia con el formato".
    // ---------------------------------------------------------------------
    metodo: [
      {
        titulo: 'The island colours are law; the values are ours',
        texto: 'HRS §5-16.5 names an official colour for each of the eight islands in words, red, pink, yellow, purple, green, orange, white, grey, and defines no value for any of them. Every hex in this viewer is therefore our design decision over a legal name, and the eight are used as the single categorical scale of the whole site: if a figure breaks data down by island it uses these eight and no others.',
        fuente: 'hrs-5-16-5'
      },
      {
        titulo: 'Grey means absent, everywhere',
        texto: 'Hinahina grey, the official colour of Kahoʻolawe, is also the colour of the missing datum in every axis and every legend here. Kahoʻolawe is the island that is not marketed as a destination and that cannot be walked without an escort, so the hole is the data point.',
        fuente: 'hrs-5-16-5'
      },
      {
        titulo: 'Black with red is not a default',
        texto: 'Section 2.05 of the Hawaiʻi Department of Transportation cultural guidelines records that certain colour pairs carry meaning: yellow with red is associated with chiefly rank, black with red with Kū. A viewer about Hawaiʻi cannot use those pairs as generic interface chrome, so the default accent here is an oceanic blue-green and red is reserved.',
        fuente: 'hidot-cag-2011'
      },
      {
        titulo: 'The spelling is part of the argument',
        texto: 'The ʻokina is the consonant U+02BB and the kahakō marks vowel length. Several widely used web fonts declare the ʻokina range and do not contain the glyph, so the browser silently substitutes another typeface in the middle of the word "Hawaiʻi". The two families used here were checked glyph by glyph against the font binaries.',
        fuente: 'olelo-unicode'
      },
      {
        titulo: 'No external code',
        texto: 'Static files, native ES modules, inline SVG and hand-written Canvas. No framework, no CDN, no build step, so nothing outside this repository can fail on the day it is read.',
        fuente: 'brusarosco-examen'
      }
    ],

    // ---------------------------------------------------------------------
    // 6 · LO QUE NO SABEMOS
    //     Se publica a proposito. La presentacion del curso pide una lamina de
    //     dudas y criticidades, y declarar el hueco es mas fuerte que taparlo.
    //     Cada entrada es una NO-AFIRMACION: dice que no pudimos confirmar algo,
    //     no afirma su contenido.
    // ---------------------------------------------------------------------
    incertidumbres: [
      {
        texto: 'Whether Act 258 of 2025 altered the commercial prohibition of HRS §6K-3 for Kahoʻolawe. The enacted text we could reach deals with another matter, so we state the question and not an answer.',
        fuente: 'act-258-2025'
      },
      {
        texto: 'The regulatory approval of the Hoʻāhu Energy Cooperative’s contracts. The cooperative’s own page carries a headline saying the commission approved them, with an empty body and no date, and no other source confirms it. Everything we publish about Molokaʻi’s generation is therefore described as a proposal.',
        fuente: 'hoahu-cbre'
      },
      {
        texto: 'The burned area of Lahaina. Published figures disagree by an order of magnitude and we found no official downloadable perimeter, so we show no single acreage at headline size.',
        fuente: 'cwrm-dlnr'
      },
      {
        texto: 'The adoption dates of the Miloliʻi and Kīpahulu fishing rules. The statute snapshot we verified covers Hāʻena only, so the related nodes carry no dates.',
        fuente: 'hrs-188-22-9'
      },
      {
        texto: 'The licensing terms for the 1975 recording of the ʻōʻō held by the Macaulay Library, which is why the sound is linked rather than hosted.',
        fuente: 'macaulay-uso'
      }
    ],

    // ---------------------------------------------------------------------
    // 7 · ENTREGABLES
    //     Se cuelgan aqui para que no se pierdan. `estado` 'pendiente' hace que
    //     la escena dibuje el hueco en gris en vez de un enlace muerto.
    // ---------------------------------------------------------------------
    entregables: [
      {
        etiqueta: 'How we organised the work',
        descripcion: 'Two pages on division of labour, difficulties and criticalities, with bibliography and sitography. Required alongside the viewer.',
        archivo: 'media/informe-organizacion.pdf',
        estado: 'pendiente'
      },
      {
        etiqueta: 'Bibliography and sitography',
        descripcion: 'Every source behind every figure in the viewer, in two blocks: post-development theory, and Hawaiian studies written from the archipelago. Generated from the same table that feeds the source chips, so the two cannot diverge.',
        archivo: '#fuentes',
        estado: 'listo'
      },
      {
        etiqueta: 'Evaluator map',
        descripcion: 'One row per rubric line with a direct link to the node that answers it.',
        archivo: '#mapa-evaluador',
        estado: 'pendiente'
      }
    ],

    // ---------------------------------------------------------------------
    // 8 · POSTDATA
    //     Una sola frase, al final, en cuerpo pequeno. Cierra el visor atando
    //     la alternativa que mejor gobierna su propio turismo con el tema del
    //     master, sin forzar nada: paso siete semanas antes de la entrega.
    // ---------------------------------------------------------------------
    postdata: {
      texto: 'Seven weeks before we submitted this, Hāʻena State Park was closed by Hurricane Lowell, from 6 September to 15 October 2026, one of six state parks on Kauaʻi shut by the storm. The camping area and the trail beyond mile two are still closed. The place in this viewer that governs its own visitors best is also the one a single weather event can close.',
      fuente: 'dlnr-haena-park'
    },

    // ---------------------------------------------------------------------
    // 9 · CIERRE
    //     Señales para que la escena pueda cerrar el visor entero. El rail
    //     mauka-makai se completa de la cumbre al mar aqui, y solo aqui.
    // ---------------------------------------------------------------------
    cierre: {
      completarRail: true,
      rellenarHueco: true,
      nodosQueEnciende: ['kai', 'lahui', 'makaainana', 'mahele', 'wao-kanaka', 'konohiki', 'kahakai', 'wai', 'wao-akua', 'haena', 'kahoolawe', 'molokai'],
      anuncio: 'End of the viewer. The mauka-makai rail is complete and the kapa gap is filled.'
    }
  },

  // Es el centro: conecta con los doce.
  enlaces: ['kai', 'lahui', 'makaainana', 'mahele', 'wao-kanaka', 'konohiki', 'kahakai', 'wai', 'wao-akua', 'haena', 'kahoolawe', 'molokai'],

  fuentes: [
    'pl-103-150',
    'kameeleihiwa-1992',
    'osorio-2002',
    'silva-2004',
    'trask-1999',
    'mcgregor-2007',
    'beamer-2014',
    'vaughan-2018',
    'goodyear-kaopua-2014',
    'aikau-gonzalez-2019',
    'pukui-elbert-1986',
    'escobar-1995',
    'esteva-1992',
    'gudynas-2011',
    'hrs-5-16-5',
    'hrs-6k',
    'act-258-2025',
    'har-13-60-8',
    'hrs-188-22-9',
    'act-255-2022',
    'kirc-history',
    'dlnr-haena-park',
    'kua-haena',
    'civilbeat-haena-2026',
    'tribune-herald-maunakea-2019',
    'hoahu-cbre',
    'cwrm-dlnr',
    'macaulay-uso',
    'hidot-cag-2011',
    'olelo-unicode',
    'brusarosco-examen'
  ]
}
