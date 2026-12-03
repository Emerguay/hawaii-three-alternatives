// 04-mahele.js, Seccion 4, racimo "dispossession". NODO HEROE.
// Rubrica: Development strategies (1,0 de 3), declarado como antecedente de 1980.
// Tesis del grupo: en Hawaiʻi el ajuste estructural no llego por la deuda,
// llego por la escritura de propiedad, y produjo lo mismo.
// Todo lo que hay aqui esta en el dossier con confianza alta o media.
// ARCHIVO EN UTF-8. La ʻokina es U+02BB. No editar con PowerShell.

export default {
  id: 'mahele',
  n: 4,
  moku: 'dispossession',
  isla: 'maui',
  estrato: 'wao nahele',
  escena: 'info-mahele',          // antes: 'mahele' (escena larga, sigue en el repo)

  titulo: 'Māhele',
  tituloEn: 'Structural adjustment arrived a century before the IMF',
  entradilla: 'There was no loan and no conditionality. The adjustment came as a deed of title, in 1848, and it ended where adjustment ends.',
  rubrica: 'Development strategies',
  puntos: 1,
  minutos: 3,

  texto: [
    'Hawaiʻi never signed a letter of intent. There was no loan, no conditionality, no structural adjustment programme and no poverty reduction strategy paper, and there could not have been: a state of the United States issues no currency, keeps no balance of payments of its own, and cannot contract sovereign debt. The adjustment arrived anyway, a century before the Fund existed, and it arrived as a deed of title. In **1848 the Māhele** divided the land of the Kingdom and made the ʻāina, for the first time, something a person could own and sell [[kameeleihiwa-1992]].',

    'What was divided had a shape, and the shape was the argument. The unit was the **ahupuaʻa**, which the standard dictionary glosses as a *land division usually extending from the uplands to the sea*, and whose name comes from the ahu, a cairn of stones topped with a carved image of a puaʻa, a pig: the marker that fixed the boundary and the altar where tribute for the use of the land was left [[pukui-elbert-1986]]. A published model of the windward side of an old island reads, from mauka to makai, **wao nahele, wao kanaka, kahakai and kai**, with the **kahawai**, the stream ecosystem, cutting across all four [[mueller-dombois-2007]]. Inside the strip: heiau, burial grounds, loʻi kalo irrigated by ʻauwai, loko iʻa walled with a mākāhā sluice, springs in the upland forest feeding the stream, and the muliwai where salt and fresh water mix. An aliʻi ʻai held it, a **konohiki** managed it, and specialists answered for its parts, among them a luna wai for the water.',

    'The regime had no word for ownership that could be separated from obligation. Pukui and Elbert give **kuleana** as *right, privilege, concern, responsibility, title, business, property, estate, portion, jurisdiction, authority, liability, interest, claim, ownership, tenure*, and, in the same entry, *small piece of property, as within an ahupuaʻa* [[pukui-elbert-1986]]. Right, duty and parcel are one word. That is the thing the Māhele had to break before land could become a commodity, and it is why the loss recorded here is not only material. A property regime arrived that had no grammatical room for the second half of the word, and Mehana Blaich Vaughan builds an entire book on that translation [[vaughan-2018]].',

    'The outcome was written down by the court that approved the remedy. Upholding Hawaiʻi’s Land Reform Act of 1967, the United States Supreme Court recorded that the pre-Māhele system had been *a feudal land tenure system* in which *there was no private ownership of land*, and that by the mid-1960s, while the state and federal governments owned almost **49 per cent** of the land, another **47 per cent was in the hands of only 72 private landowners**, of whom **18, with tracts of 21,000 acres or more, held more than 40 per cent** of that private share [[midkiff-1984]]. Six years earlier the University of Hawaiʻi’s Land Study Bureau had counted fifty owners with more than 5,000 acres each holding **44.8 per cent** of the six largest islands [[dbedt-propiedad-2025]]. Annexation in 1898 had already moved the Crown and Government lands of the Kingdom into federal hands as *ceded lands*, and that transfer is still the open account of the archipelago [[tesis-grupo]].',

    'Noel Kent gave the sequence its name in 1983: **dependent development**, two centuries of it, running from sugar and pineapple to tourism and the base [[kent-1993]]. Set beside the development literature, 1848 is the primitive accumulation that later programmes had to arrange by other means, and it happened a hundred years before the word *development* acquired its policy meaning [[kameeleihiwa-1992]]. The claim of this section is narrow and it is ours: not that Hawaiʻi resembles a structurally adjusted country, but that two different roads arrive at the same place, concentrated title, export monoculture, imported food, a displaced native population, and only one of them needed a creditor.',

    'The older geometry did not vanish from the record. The state’s own historic and cultural layer carries **727 ahupuaʻa polygons and 33 moku**, compiled by the Office of Hawaiian Affairs in October 2009, with spellings and diacritics verified and corrected by the historic preservation division of the DLNR in April 2017, attribute fixes in March 2021, and a February 2024 update that added the Maunalua and Kuliʻouʻou ahupuaʻa on Oʻahu to the moku of Kona [[geodata-ahupuaa]]. Seven hundred and twenty-seven is what the layer holds, not a census of every ahupuaʻa that ever existed, and we say so on screen. The lines are still queryable. What was repealed was the regime, not the map.'
  ],

  destacado: {
    cita: 'while the State and Federal Governments owned almost 49 percent of the State’s land, another 47 percent was in the hands of only 72 private landowners',
    atribucion: 'United States Supreme Court, Hawaii Housing Authority v. Midkiff, 1984'
  },

  // Las 2-3 cifras que salen en la diapositiva 2 (indices en `cifras`).
  clave: [0, 1, 4],

  cifras: [
    { valor: '1848', unidad: '', etiqueta: 'the year the ʻāina became sellable', fuente: 'kameeleihiwa-1992', confianza: 'alta' },
    { valor: '0', unidad: 'IMF programmes', etiqueta: 'no sovereign debt, no conditionality, no letter of intent', fuente: 'tesis-grupo', confianza: 'alta' },
    { valor: '727', unidad: 'ahupuaʻa', etiqueta: 'polygons in the state historic and cultural layer', fuente: 'geodata-ahupuaa', confianza: 'alta' },
    { valor: '33', unidad: 'moku', etiqueta: 'districts in the same layer', fuente: 'geodata-ahupuaa', confianza: 'alta' },
    { valor: '72', unidad: 'landowners', etiqueta: 'held 47 per cent of the land by the mid-1960s', fuente: 'midkiff-1984', confianza: 'alta' },
    { valor: '44.8', unidad: '%', etiqueta: 'of the six largest islands held by fifty owners of more than 5,000 acres, 1961', fuente: 'dbedt-propiedad-2025', confianza: 'alta' }
  ],

  escenaDatos: {
    // La escena dibuja una isla en 3D con sus cunas de ahupuaʻa que rotan, y el
    // Mahele las fractura en un catastro rectangular que se desprende. Al soltar,
    // vuelve despacio a la geometria del ahupuaʻa: restitucion.
    modo: 'cunas-a-catastro',

    // ANADIDO POR EL AUTOR DE js/escenas/esc-mahele.js (27/10/2026).
    // El contrato prohibe escribir texto dentro de una escena: todo rotulo
    // visible tiene que salir de los datos. Estos son los rotulos de interfaz
    // de la escena, en ingles. Son etiquetas, no afirmaciones nuevas: la unica
    // cifra que aparece aqui, 727, ya esta verificada en el bloque capa.
    interfaz: {
      esquemaAviso: 'Illustrative scheme, not a map: one island of revolution with twelve wedges, generated by code. The state layer holds 727 real ahupuaʻa polygons and not one of them is drawn here.',
      orbitaEtiqueta: 'Scheme of an island divided into ahupuaʻa, each strip running from the uplands to the sea. Drag it, or use the arrow keys, to orbit it.',
      tiradorEtiqueta: 'Drag from the ahupuaʻa geometry to the cadastre of 1848',
      ejeMauka: 'mauka',
      ejeMakai: 'makai',
      estratosTitulo: 'The strip, mauka to makai',
      escaleraTitulo: 'The full vertical ladder, summit to shore',
      gobiernoTitulo: 'Who answered for the strip',
      elementosTitulo: 'What stood inside it',
      capaTitulo: 'The lines are still queryable',
      resultadoTitulo: 'What the other geometry left'
    },

    ahupuaa: {
      termino: 'ahupuaʻa',
      glosa: 'land division usually extending from the uplands to the sea',
      etimologia: 'ahu, a cairn of stones, topped with a carved image of a puaʻa, a pig: the marker that fixed the boundary and the altar where tribute was left',
      fuentes: ['pukui-elbert-1986'],

      // Modelo de cinco zonas, de mauka a makai (Fig. 3). El orden es el orden de dibujo.
      estratos: [
        { id: 'wao-nahele', haw: 'wao nahele', glosa: 'upland and interior forest; its springs feed the stream', orden: 1 },
        { id: 'wao-kanaka', haw: 'wao kanaka', glosa: 'the zone where humans, the kanaka, work and cultivate the land', orden: 2 },
        { id: 'kahakai', haw: 'kahakai', glosa: 'the shore', orden: 3 },
        { id: 'kai', haw: 'kai', glosa: 'the sea', orden: 4 }
      ],
      transversal: { id: 'kahawai', haw: 'kahawai', glosa: 'the stream ecosystem, crossing every other zone' },
      fuenteEstratos: 'mueller-dombois-2007',

      // Escalera vertical completa, de la cumbre al mar (Fig. 1). Para el rail lateral.
      escalera: [
        { haw: 'kua lono', glosa: 'the region nearest the summit' },
        { haw: 'kua-hiwi', glosa: 'the ridge, the spine' },
        { haw: 'kua-mauna', glosa: 'slope without significant vegetation' },
        { haw: 'kua-hea', glosa: 'where trees are stunted by altitude' },
        { haw: 'wao kele', glosa: 'rainforest; maukele' },
        { haw: 'wao akua', glosa: 'the wilderness of the gods and ghosts; smaller trees, probably cloud forest' },
        { haw: 'wao nahele', glosa: 'interior and upland forest; wao lāʻau' },
        { haw: 'wao ʻamaʻu', glosa: 'named for the ʻamaʻu fern' },
        { haw: 'wao kanaka', glosa: 'the zone where humans work and cultivate the land' },
        { haw: 'wao ʻilima', glosa: 'named for the ʻilima shrub; below about 3,000 feet' },
        { haw: 'kula uka', glosa: 'open inland grassland' },
        { haw: 'kula kai', glosa: 'open coastal grassland' }
      ],
      fuenteEscalera: 'mueller-dombois-2007',

      elementos: [
        { haw: 'heiau', glosa: 'temple' },
        { haw: 'loʻi kalo', glosa: 'flooded taro terraces' },
        { haw: 'ʻauwai', glosa: 'irrigation ditch feeding the terraces' },
        { haw: 'loko iʻa', glosa: 'walled fishpond, of several hectares' },
        { haw: 'mākāhā', glosa: 'the sluice gate of the fishpond' },
        { haw: 'pūnāwai', glosa: 'spring in the upland forest' },
        { haw: 'muliwai', glosa: 'estuary, where the tide mixes salt and fresh water' }
      ],

      gobierno: [
        { haw: 'aliʻi ʻai', glosa: 'the chief who held the ahupuaʻa' },
        { haw: 'konohiki', glosa: 'the manager of the ahupuaʻa' },
        { haw: 'luna', glosa: 'specialists; the luna wai answered for the water' }
      ],
      fuenteGobierno: 'mueller-dombois-2007'
    },

    kuleana: {
      termino: 'kuleana',
      clase: 'nvt.',
      glosa: 'right, privilege, concern, responsibility, title, business, property, estate, portion, jurisdiction, authority, liability, interest, claim, ownership, tenure, affair, province; reason, cause, function, justification',
      glosaSegunda: 'small piece of property, as within an ahupuaʻa',
      remate: 'Right, duty and parcel are one word.',
      fuentes: ['pukui-elbert-1986', 'vaughan-2018']
    },

    fractura: {
      anio: 1848,
      rotulo: 'The Māhele',
      texto: 'The land of the Kingdom is divided and becomes sellable. Kameʻeleihiwa reads it from sources in ʻōlelo Hawaiʻi: land was taken from the makaʻāinana and from the aliʻi alike.',
      fuentes: ['kameeleihiwa-1992'],
      // Lo que queda del otro lado del deslizador, en cifras verificadas.
      resultado: [
        { valor: '72', etiqueta: 'private landowners holding 47 per cent of the land', anio: 1967, fuentes: ['midkiff-1984'], confianza: 'alta' },
        { valor: '18', etiqueta: 'of them, with tracts of 21,000 acres or more, holding more than 40 per cent of that share', anio: 1967, fuentes: ['midkiff-1984'], confianza: 'alta' },
        { valor: '44.8%', etiqueta: 'of the six largest islands held by fifty owners of more than 5,000 acres', anio: 1961, fuentes: ['dbedt-propiedad-2025'], confianza: 'alta' }
      ],
      citaTribunal: {
        cita: 'a feudal land tenure system',
        citaSegunda: 'there was no private ownership of land',
        atribucion: 'Hawaii Housing Authority v. Midkiff, 1984, on tenure before the Māhele',
        fuentes: ['midkiff-1984']
      }
    },

    capa: {
      ahupuaa: 727,
      moku: 33,
      origen: 'Office of Hawaiian Affairs, October 2009',
      correcciones: [
        'Spellings and diacritics verified and corrected by the DLNR historic preservation division, April 2017',
        'Attribute corrections, March 2021',
        'February 2024: the Maunalua and Kuliʻouʻou ahupuaʻa on Oʻahu assigned to the moku of Kona'
      ],
      advertencia: '727 is what the layer holds, not a census of every ahupuaʻa that ever existed.',
      fuentes: ['geodata-ahupuaa']
    },

    fechas: [
      { anio: 1848, que: 'The Māhele divides the land of the Kingdom; the ʻāina becomes sellable', fuentes: ['kameeleihiwa-1992'] },
      { anio: 1898, que: 'Annexation: Crown and Government lands pass to the federal government as ceded lands', fuentes: ['tesis-grupo'] },
      { anio: 1921, que: 'Congress passes the Hawaiian Homes Commission Act on 9 July, setting aside roughly 200,000 acres', fuentes: ['hhca-1921'] },
      { anio: 1961, que: 'The State Land Use Law classifies every acre into four districts', fuentes: ['luc-about'] },
      { anio: 1967, que: 'The Land Reform Act converts residential leaseholds to fee simple', fuentes: ['midkiff-1984'] },
      { anio: 1983, que: 'Noel Kent names the sequence dependent development', fuentes: ['kent-1993'] },
      { anio: 1984, que: 'The Supreme Court upholds the 1967 act and records the concentration', fuentes: ['midkiff-1984'] },
      { anio: 2009, que: 'The ahupuaʻa layer is compiled: 727 polygons, 33 moku', fuentes: ['geodata-ahupuaa'] }
    ],

    reversible: {
      nota: 'Release the slider and the geometry returns, slowly, to the ahupuaʻa. It is the only animation in this viewer that undoes itself, and that is what it means.'
    },

    textoAlternativo: 'Two geometries over the same coast. On one side the curved mauka-makai strips of the ahupuaʻa, running from the upland forest through the cultivated zone and the shore into the sea, crossed by a stream. On the other, a rectangular cadastre of saleable parcels. The figures of the second geometry: 72 private landowners holding 47 per cent of the land by the mid-1960s, 18 of them with more than 21,000 acres each holding over 40 per cent of that.'
  },

  // Textos cortos de la infografia compacta (esc-info-mahele.js, dic-2026).
  // Solo rotulos y parafrasis de lo que ya dicen texto y escenaDatos.
  info: {
    titulo: 'The land becomes title',
    lema: 'The ahupuaʻa ran from the uplands to the sea. In 1848 the Māhele cut it into parcels that could be sold. Drag the year.',
    pie: 'Illustrative scheme, not a map: the state layer holds 727 real ahupuaʻa. Tints show shares, not places; “everyone else” is our own remainder.',
    tirador: 'Drag from the ahupuaʻa to the cadastre of 1848',
    pistaTirador: 'Release, and it returns slowly to the ahupuaʻa.',
    pistaTocar: 'Hover a zone, a stream or a cairn',
    ahuGlosa: 'ahu: a cairn topped with a carved puaʻa, the marker that fixed the boundary and the altar where tribute was left',
    kuleanaTitulo: 'One word, before and after',
    kuleanaDeber: ['concern', 'responsibility', 'jurisdiction', 'authority', 'liability'],
    kuleanaRemate: 'Right, duty and parcel are one word.',
    kuleanaDespues: 'No room left for the second half of the word.',
    barraTitulo: 'Who held the land, mid-1960s',
    barra: [
      { id: 'estado', pct: 49, rotulo: '≈49%', nombre: 'State and federal governments', nota: 'almost 49 per cent of the land' },
      { id: 'grandes', pct: 47, rotulo: '47%', nombre: '72 private landowners', nota: '18 of them, with tracts of 21,000 acres or more, held more than 40 per cent of this share' },
      { id: 'resto', pct: 4, rotulo: '≈4%', nombre: 'Everyone else', nota: 'the remainder, 100 minus 49 minus 47: our own calculation' }
    ],
    barraSub: '18 owners: over 40% of it',
    barraPista: 'Hover a share to see it on the parcels'
  },

  enlaces: ['lahui', 'wao-kanaka', 'konohiki', 'haena'],

  fuentes: [
    'kameeleihiwa-1992',
    'pukui-elbert-1986',
    'mueller-dombois-2007',
    'geodata-ahupuaa',
    'midkiff-1984',
    'dbedt-propiedad-2025',
    'kent-1993',
    'vaughan-2018',
    'hhca-1921',
    'luc-about',
    'tesis-grupo'
  ],

  glosario: ['ahupuaʻa', 'ʻāina', 'aliʻi', 'ʻauwai', 'heiau', 'kahakai', 'kahawai', 'kai', 'kānaka', 'konohiki', 'kuleana', 'kula kai', 'kula uka', 'loko iʻa', 'loʻi kalo', 'luna wai', 'makaʻāinana', 'makai', 'mākāhā', 'Māhele', 'mauka', 'moku', 'muliwai', 'ʻōlelo Hawaiʻi', 'puaʻa', 'pūnāwai', 'wao akua', 'wao ʻamaʻu', 'wao ʻilima', 'wao kanaka', 'wao kele', 'wao nahele']
};
