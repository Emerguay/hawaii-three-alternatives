// Seccion 1, kai · racimo origin · rubrica: descripcion del pais (1,0 de 2,5)
// Todo el texto visible va en ingles. Claves e identificadores en espanol sin tildes.
// Cada cifra lleva clave de fuente y codigo de confianza. Nada sin fuente en el dossier.

export default {
  id: 'kai',
  n: 1,
  moku: 'origin',
  isla: 'hawaii',
  estrato: 'kai',
  escena: 'info-kai',          // antes: 'oceano' (escena larga, sigue en el repo)

  titulo: 'Kai',
  tituloEn: 'Almost all of this is ocean',
  entradilla: 'The territory is mostly water, and the land it does have is young, unrepeatable and temporary.',
  rubrica: 'Country description',
  puntos: 1.0,
  minutos: 2,

  texto: [
    'The eight main islands hold about **6,425 square miles of dry land**, roughly 16,640 km². Measured with its surrounding waters and outer islands, the same state is about 10,932 square miles. Two numbers, one place: the first decision any map of Hawaiʻi makes is which of them it draws, and most maps do not say [[dbedt-area-tierra]]. Northwest of the inhabited chain, the **Papahānaumokuākea Marine National Monument** covers 1,508,870 km² [[papahanaumokuakea-new-about]], about ninety times the land area of the eight islands, by our own arithmetic on the two published figures. The two areas do not overlap. Oʻahu, Maui, Kauaʻi and Hawaiʻi Island lie outside the monument, and any drawing that nests one inside the other is making a geographic claim that is false.',
    'The monument is also a lesson in reading sources. Its own site gives two different areas: the page at */about/* says 139,797 square miles, 362,073 km² [[papahanaumokuakea-about]], while the page at */new-about/* says 582,578 square miles, 1,508,870 km² [[papahanaumokuakea-new-about]]. We print both and name the page each one comes from. Other accounts describe a 2016 expansion out to the limit of the exclusive economic zone; we could not open the primary instrument, so this viewer does not assert it.',
    'The chain itself is a record of a plate moving over something that does not. The Pacific plate travels northwest across a stationary mantle plume, so each island was built while crossing the hotspot and then eroded and subsided as it drifted away. The age gradient follows the geography: the northwest end is the oldest, Hawaiʻi Island at the southeast is still under construction, and **Mauna Kea** reaches 4,207.3 m, the highest point in the state [[mauna-kea-alt]]. Published counts of the chain’s islands, atolls, reefs and shoals disagree with each other, so we give none. What matters for a territorial argument is the direction of the gradient: Papahānaumokuākea is not somewhere else, it is this archipelago, older and already sinking. This ground is on loan.',
    'Isolation wrote the biology twice, and the second time it wrote a debt. The U.S. Fish and Wildlife Service states that *in Hawaii, more than 90% of our flora is found nowhere else in the world* [[usfws-pacific-islands]]. The same office states that *the Pacific Islands are home to 44% of the threatened and endangered plants listed under the Endangered Species Act*, and the subject of that sentence is the Service’s Pacific Islands region, which also covers Guam, the Northern Marianas, American Samoa and Micronesia, not Hawaiʻi on its own. We keep the sentence exactly as it is written, because the version that shrinks it to Hawaiʻi is the version a reader can check in a minute. Nothing that evolved only here can be replaced from anywhere else. One bird carries that argument to its end, and it is waiting in node 9.'
  ],

  destacado: {
    cita: 'In Hawaii, more than 90% of our flora is found nowhere else in the world.',
    atribucion: 'U.S. Fish and Wildlife Service, Pacific Islands Fish and Wildlife Office'
  },

  // Las 2-3 cifras que salen en la diapositiva 2 (indices en `cifras`).
  clave: [0, 3, 5],

  // Textos cortos de la infografia compacta (esc-info-kai.js). Solo rotulos:
  // todas las cifras salen de `cifras` y `escenaDatos`.
  info: {
    titulo: 'A speck of land on a moving plate',
    lema: 'Drawn to scale, the eight main islands are a red dot beside the monument. Below them, the chain drifts northwest off the hotspot.',
    svgEtiqueta: 'Two discs drawn apart to scale: the Papahānaumokuākea Marine National Monument, about ninety times the land area of the eight main islands. Below, a schematic cross-section of the chain riding the Pacific plate northwest over a stationary hotspot, on ordinal axes with no ages.',
    escalaTitulo: 'SCALE, BY AREA',
    escalaSub: 'Two areas drawn apart, never nested',
    monuSub: 'Marine National Monument',
    segun: 'per',
    razonSub: 'monument over land, by area',
    razonPropia: 'our own division',
    disjuntas: 'The two areas do not overlap',
    dosCifras: 'the monument’s own site gives both figures.',
    otraMedida: 'a different measure of the same state.',
    corteTitulo: 'THE CHAIN AS A CONVEYOR BELT',
    corteSub: 'Northwest to southeast, ordinal axes, no ages',
    viejo: 'Oldest end, eroded and sinking',
    dentro: 'inside the monument',
    fuera: 'the eight main islands, outside the monument',
    placa: '← Pacific plate, moving northwest',
    pluma: 'Hotspot, a plume that stays put',
    hitoNombre: 'Mauna Kea',
    hitoValor: '4,207.3 m',
    nuevo: 'new node',
    nuevoNota: 'A new node appears behind the active end. Qualitative, with no dates: temporary, not when',
    fuenteEtiqueta: 'The monument’s site gives two areas',
    placaPista: 'Drag: one step northwest',
    placaNota: 'No dates: temporary, not when',
    pie: 'Discs to scale by area; the ratios are our own division of the published figures. Chain heights are a schematic on ordinal axes. Sources: DBEDT, Papahānaumokuākea site.'
  },

  cifras: [
    { valor: '16,640', unidad: 'km²', etiqueta: 'Land, eight main islands (6,425 sq mi, land only)', fuente: 'dbedt-area-tierra', confianza: 'alta' },
    { valor: '1,508,870', unidad: 'km²', etiqueta: 'Papahānaumokuākea Marine National Monument, as given on the site’s /new-about/ page', fuente: 'papahanaumokuakea-new-about', confianza: 'media' },
    { valor: '362,073', unidad: 'km²', etiqueta: 'The same monument, as given on the site’s /about/ page', fuente: 'papahanaumokuakea-about', confianza: 'media' },
    { valor: '×90', unidad: '', etiqueta: 'Monument area over land area of the eight main islands (our own division of the two published figures)', fuente: 'calculo-propio', confianza: 'propia' },
    { valor: '4,207.3', unidad: 'm', etiqueta: 'Mauna Kea, highest point in the state', fuente: 'mauna-kea-alt', confianza: 'alta' },
    { valor: '>90', unidad: '%', etiqueta: 'Native flora found nowhere else in the world', fuente: 'usfws-pacific-islands', confianza: 'alta' },
    { valor: '44', unidad: '%', etiqueta: 'Threatened and endangered plants listed under the Endangered Species Act that are in the USFWS Pacific Islands region', fuente: 'usfws-pacific-islands', confianza: 'alta' },
    { valor: '30 July 2010', unidad: '', etiqueta: 'UNESCO inscription: the first mixed site, natural and cultural at once, in the United States', fuente: 'papahanaumokuakea-about', confianza: 'alta' },
    { valor: '15 June 2006', unidad: '', etiqueta: 'Monument established by Presidential Proclamation 8031; Hawaiian name adopted in 2007', fuente: 'papahanaumokuakea-about', confianza: 'alta' }
  ],

  escenaDatos: {
    // --- PANEL A: la regla de escala honesta. Dos areas DISJUNTAS, rotuladas como lo que son.
    areas: {
      titulo: 'Two areas, side by side, and they do not overlap',
      disjuntas: true,
      avisoDisjuntas: 'The monument lies northwest of the inhabited chain. It does not cover the eight main islands. Draw them apart, never nested.',
      comparacion: [
        {
          id: 'tierra',
          etiqueta: 'Land, eight main islands',
          km2: 16640,
          mi2: 6425,
          medida: 'land only',
          color: '--isla-hawaii',
          fuente: 'dbedt-area-tierra',
          confianza: 'alta'
        },
        {
          id: 'monumento',
          etiqueta: 'Papahānaumokuākea Marine National Monument',
          km2: 1508870,
          mi2: 582578,
          medida: 'marine, northwest of the main islands',
          color: '--isla-niihau',
          fuente: 'papahanaumokuakea-new-about',
          confianza: 'media'
        }
      ],
      // El mismo sitio oficial se contradice. Las dos cifras se muestran, cada una con su pagina.
      cifraAlternativaMonumento: {
        km2: 362073,
        mi2: 139797,
        pagina: '/about/',
        fuente: 'papahanaumokuakea-about',
        nota: 'The monument’s own site gives this smaller area on another page. Show both figures and name the page.'
      },
      medidaAlternativaTierra: {
        mi2: 10932,
        etiqueta: 'Land plus water and outer islands',
        nota: 'A different measure of the same state. Whatever the drawing uses, it must be labelled.',
        fuente: 'dbedt-area-tierra',
        confianza: 'media'
      },
      razon: {
        valor: 90,
        texto: 'The monument is about ninety times the land area of the eight main islands.',
        tipo: 'calculo-propio',
        nota: 'Our own division of the two published figures. Label it as ours.'
      },
      prohibido: 'No concentric circles. Nesting the land inside the monument asserts an inclusion that is geographically false.'
    },

    // --- PANEL B: la cinta transportadora del hotspot. EJES ORDINALES, SIN NUMEROS.
    // El dossier no publica edades en Ma ni distancias al punto caliente para estos lugares.
    // No se inventan: el eje es de orden, no de magnitud.
    cadena: {
      titulo: 'The chain is a conveyor belt',
      ordinal: true,
      ejeX: 'Position along the chain, northwest to southeast',
      ejeY: 'Relative age: older to younger',
      nota: 'Our verified sources publish no ages in millions of years and no distances to the hotspot for these places. The axes are therefore ordinal. Print no numbers on them, and print this note.',
      ordenDefinido: 'Index from west to east by longitude, used as a proxy for position along the chain.',
      nodos: [
        { id: 'kure', nombre: 'Kure', orden: 1, grupo: 'nwhi', color: '--isla-niihau' },
        { id: 'midway', nombre: 'Midway', orden: 2, grupo: 'nwhi', color: '--isla-niihau' },
        { id: 'laysan', nombre: 'Laysan', orden: 3, grupo: 'nwhi', color: '--isla-niihau' },
        { id: 'niihau', nombre: 'Niʻihau', orden: 4, grupo: 'principal', color: '--isla-niihau' },
        { id: 'kauai', nombre: 'Kauaʻi', orden: 5, grupo: 'principal', color: '--isla-kauai' },
        { id: 'oahu', nombre: 'Oʻahu', orden: 6, grupo: 'principal', color: '--isla-oahu' },
        { id: 'molokai', nombre: 'Molokaʻi', orden: 7, grupo: 'principal', color: '--isla-molokai' },
        { id: 'lanai', nombre: 'Lānaʻi', orden: 8, grupo: 'principal', color: '--isla-lanai' },
        { id: 'kahoolawe', nombre: 'Kahoʻolawe', orden: 9, grupo: 'principal', color: '--isla-kahoolawe' },
        { id: 'maui', nombre: 'Maui', orden: 10, grupo: 'principal', color: '--isla-maui' },
        { id: 'hawaii', nombre: 'Hawaiʻi', orden: 11, grupo: 'principal', color: '--isla-hawaii' },
        { id: 'loihi', nombre: 'Loʻihi', orden: 12, grupo: 'submarino', color: '--isla-hawaii' }
      ],
      extremoActivo: { id: 'loihi', etiqueta: 'Active southeast end of the chain, still below sea level' },
      extremoAntiguo: { id: 'kure', etiqueta: 'Oldest end, eroded and sinking' },
      grupos: [
        { id: 'nwhi', etiqueta: 'Northwestern Hawaiian Islands, inside the monument' },
        { id: 'principal', etiqueta: 'The eight main islands, outside the monument' },
        { id: 'submarino', etiqueta: 'Submarine' }
      ],
      hito: { id: 'hawaii', etiqueta: 'Mauna Kea, 4,207.3 m', fuente: 'mauna-kea-alt' },
      controlRebobinar: {
        etiqueta: 'Rewind the plate',
        descripcion: 'Shifts the whole chain one ordinal step northwest; the southeast end drops below sea level and a new node appears behind it. Qualitative, with no dates: the control says that this territory is temporary, not when.',
        reducido: 'With prefers-reduced-motion, draw the shifted end state once, with both positions marked and no movement.'
      },
      leyenda: 'Papahānaumokuākea is not somewhere else. It is this archipelago, older and already sinking.'
    },

    // --- PANEL C: la bisagra endemismo / extincion. Dos frases literales, una sola idea.
    bisagra: {
      titulo: 'The same sentence explains both',
      literales: [
        {
          id: 'endemismo',
          texto: 'In Hawaii, more than 90% of our flora is found nowhere else in the world',
          sujeto: 'Hawaiʻi',
          fuente: 'usfws-pacific-islands',
          confianza: 'alta'
        },
        {
          id: 'listadas',
          texto: 'The Pacific Islands are home to 44% of the threatened and endangered plants listed under the Endangered Species Act',
          sujeto: 'the USFWS Pacific Islands region, which also covers Guam, the Northern Marianas, American Samoa and Micronesia',
          fuente: 'usfws-pacific-islands',
          confianza: 'alta',
          aviso: 'The subject is the region, not Hawaiʻi alone. Do not shrink it.'
        }
      ],
      noPublicar: 'The claim that Hawaiʻi accounts for about a third of the world’s recorded bird extinctions since 1700 is not established by any source we could open. It does not go on screen, here or anywhere.',
      enlaceDiferido: { destino: 'wao-akua', etiqueta: 'The extinction itself is node 9' }
    },

    // --- Tira de metodo, fija en la seccion: fecha, fuente y confianza a la vista.
    tiraMetodo: {
      mostrar: true,
      capturado: '27 October 2026',
      codigos: [
        { id: 'alta', etiqueta: 'High: read in the primary document' },
        { id: 'media', etiqueta: 'Medium: published, but the source is secondary or contradicts itself' },
        { id: 'propia', etiqueta: 'Ours: a calculation we made, with its terms shown' }
      ]
    }
  },

  enlaces: ['lahui', 'wao-akua', 'kahakai'],

  fuentes: [
    'dbedt-area-tierra',
    'papahanaumokuakea-new-about',
    'papahanaumokuakea-about',
    'mauna-kea-alt',
    'usfws-pacific-islands'
  ]
}
