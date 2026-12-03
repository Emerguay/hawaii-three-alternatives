// ===========================================================================
// contenido/fuentes.js  ·  EL APARATO DE FUENTES DEL VISOR ENTERO
// ---------------------------------------------------------------------------
// Una sola tabla. De aqui salen a la vez:
//   - los chips de fuente que cada seccion pone al lado de cada cifra,
//   - la pagina de bibliografia y sitografia de la seccion 13,
//   - y la lista que hay que revisar la semana de la entrega.
// Si una fuente no esta aqui, no se puede citar en pantalla. Y al contrario:
// nada entra aqui que no este en el dossier con confianza alta o media.
//
// REGLA QUE NO SE NEGOCIA: cada cifra de cada seccion lleva una clave de este
// objeto. Las claves son ASCII, en minusculas, con guiones. Los TITULOS y los
// nombres propios llevan su ortografia real, con ʻokina U+02BB y kahako.
//
// CAMPOS
//   autor      quien lo firma. '' si es una agencia que ya esta en `donde`.
//   titulo     tal como lo publica la fuente.
//   anio       string. Rango permitido ('2004-2016') si la fuente lo es.
//   donde      editorial, revista con volumen y paginas, agencia, o cuerpo legal.
//   url        enlace estable. '' cuando no hay uno comprobado: una homepage
//              de editorial NO es una fuente, y meterla es relleno detectable.
//   tipo       libro | capitulo | articulo | ley | reglamento | informe |
//              pagina | dato | prensa | archivo | grabacion | diccionario |
//              mapa | curso
//   consultado fecha de la ultima comprobacion del dossier (ISO).
//   bloque     teoria | hawaiian-studies | legal | institucional | prensa |
//              archivo | curso        (para agrupar la bibliografia en §13)
//   confianza  alta | media. Nunca se publica una cifra apoyada en 'media'
//              sin decir en la frase que es proyeccion, estimacion o propuesta.
//   nota       opcional. Aqui va lo que NO esta verificado de esta ficha, para
//              que nadie cite de memoria una pagina que no hemos visto.
// ===========================================================================

export default {

  // =========================================================================
  // (a) TEORIA DEL POST-DESARROLLO
  //     El banco conceptual. Da el vocabulario de "alternativa AL desarrollo"
  //     frente a "desarrollo alternativo", que es la distincion exacta que la
  //     rubrica puntua en las secciones 10, 11 y 12.
  // =========================================================================

  'escobar-1995': {
    autor: 'Escobar, Arturo',
    titulo: 'Encountering Development: The Making and Unmaking of the Third World',
    anio: '1995',
    donde: 'Princeton University Press',
    url: 'https://press.princeton.edu/books/paperback/9780691150451/encountering-development',
    tipo: 'libro',
    consultado: '2026-10-27',
    bloque: 'teoria',
    confianza: 'alta',
    nota: 'La ficha del editor da la rustica el 30/10/2011 con copyright 2012, 344 pp. Citese 1995, o 1995 con la nota de la rustica; NO "reedicion de 2012" a secas.'
  },

  'esteva-1992': {
    autor: 'Esteva, Gustavo',
    titulo: 'Development',
    anio: '1992',
    donde: 'En Wolfgang Sachs (ed.), The Development Dictionary: A Guide to Knowledge as Power, Zed Books, cap. 1',
    url: '',
    tipo: 'capitulo',
    consultado: '2026-10-27',
    bloque: 'teoria',
    confianza: 'alta',
    nota: 'Sin URL a proposito: zedbooks.net es una homepage, no una fuente. La paginacion del capitulo cambia entre la 1a ed. (1992) y la 2a (2010): no dar rango de paginas sin el libro delante.'
  },

  'rist-2014': {
    autor: 'Rist, Gilbert',
    titulo: 'The History of Development: From Western Origins to Global Faith',
    anio: '2014',
    donde: '4a ed., Zed Books, trad. Patrick Camiller',
    url: '',
    tipo: 'libro',
    consultado: '2026-10-27',
    bloque: 'teoria',
    confianza: 'media',
    nota: 'Existe 5a ed. de 2019. Ni la traduccion ni la edicion se pudieron comprobar en ficha de editor; indicad la edicion que useis.'
  },

  'gudynas-2011': {
    autor: 'Gudynas, Eduardo',
    titulo: 'Buen Vivir: Today’s Tomorrow',
    anio: '2011',
    donde: 'Development, vol. 54, pp. 441-447',
    url: 'https://doi.org/10.1057/dev.2011.86',
    tipo: 'articulo',
    consultado: '2026-10-27',
    bloque: 'teoria',
    confianza: 'alta',
    nota: 'Volumen, paginas y DOI verificados en la ficha del editor; el numero de fasciculo no aparece en ella. Hay version castellana abierta.'
  },

  'kothari-2019': {
    autor: 'Kothari, Ashish; Salleh, Ariel; Escobar, Arturo; Demaria, Federico y Acosta, Alberto (eds.)',
    titulo: 'Pluriverse: A Post-Development Dictionary',
    anio: '2019',
    donde: 'Tulika Books / AuthorsUpFront',
    url: 'https://www.authorsupfront.com/pluriverse.htm',
    tipo: 'libro',
    consultado: '2026-10-27',
    bloque: 'teoria',
    confianza: 'alta',
    nota: 'Circula un PDF en repositorios pero la licencia de la edicion de 2019 no esta confirmada. No enlazar ese PDF.'
  },

  'demaria-kothari-2017': {
    autor: 'Demaria, Federico y Kothari, Ashish',
    titulo: 'The Post-Development Dictionary agenda: paths to the pluriverse',
    anio: '2017',
    donde: 'Third World Quarterly 38(12): 2588-2599',
    url: '',
    tipo: 'articulo',
    consultado: '2026-10-27',
    bloque: 'teoria',
    confianza: 'media',
    nota: 'El postprint abierto de ddd.uab.cat no se pudo abrir (antibots). Volumen y paginas vienen del dossier, no de la ficha. Citar por DOI y no prometer acceso abierto.'
  },

  'ostrom-1990': {
    autor: 'Ostrom, Elinor',
    titulo: 'Governing the Commons: The Evolution of Institutions for Collective Action',
    anio: '1990',
    donde: 'Cambridge University Press',
    url: 'https://www.cambridge.org/core/books/governing-the-commons/7AC5E298EEF52C3F989D6B59C04D7FD5',
    tipo: 'libro',
    consultado: '2026-10-27',
    bloque: 'teoria',
    confianza: 'alta',
    nota: 'Uso correcto: describir el mecanismo institucional de la gestion comun. Uso incorrecto, y lo evitamos: "explicar" el ahupuaʻa como caso de estudio de Ostrom. El ahupuaʻa tiene su propia genealogia.'
  },

  'dalisa-2015': {
    autor: 'D’Alisa, Giacomo; Demaria, Federico y Kallis, Giorgos (eds.)',
    titulo: 'Degrowth: A Vocabulary for a New Era',
    anio: '2015',
    donde: 'Routledge',
    url: 'https://www.routledge.com/Degrowth-A-Vocabulary-for-a-New-Era/DAlisa-Demaria-Kallis/p/book/9781138000773',
    tipo: 'libro',
    consultado: '2026-10-27',
    bloque: 'teoria',
    confianza: 'alta',
    nota: 'Hay indicios de edicion en acceso abierto, sin repositorio ni licencia confirmados.'
  },

  'hauofa-1994': {
    autor: 'Hauʻofa, Epeli',
    titulo: 'Our Sea of Islands',
    anio: '1994',
    donde: 'The Contemporary Pacific 6(1): 148-161',
    url: '',
    tipo: 'articulo',
    consultado: '2026-10-27',
    bloque: 'teoria',
    confianza: 'media',
    nota: 'El handle de ScholarSpace no abrio (pantalla de verificacion de navegador). Volumen y paginas vienen del dossier. Es el puente para vincular las alternativas hawaianas con otras islas del Pacifico.'
  },

  'kent-1993': {
    autor: 'Kent, Noel J.',
    titulo: 'Hawaii: Islands Under the Influence',
    anio: '1983, ed. con epilogo 1993',
    donde: 'Monthly Review Press / University of Hawaiʻi Press',
    url: '',
    tipo: 'libro',
    consultado: '2026-10-27',
    bloque: 'teoria',
    confianza: 'media',
    nota: 'Economia politica del archipielago: azucar, pina, turismo, dependent development. Ni el handle de ScholarSpace ni la paginacion ni el epilogo "The Harsh Nineties" se pudieron comprobar.'
  },

  // =========================================================================
  // (b) ESTUDIOS HAWAIANOS
  //     Escritos por Kanaka Maoli y por especialistas del archipielago.
  //     Van como ANALISIS, no como ilustracion: cada alternativa del visor
  //     apoya su argumento en al menos uno de estos, no solo en Escobar.
  //       Hāʻena       -> vaughan-2018 (kuleana y pesca de subsistencia)
  //       Kahoʻolawe   -> mcgregor-2007 y goodyear-kaopua-2014
  //       Molokaʻi     -> mcgregor-2007 y beamer-2014 / aina-aloha-futures
  // =========================================================================

  'kameeleihiwa-1992': {
    autor: 'Kameʻeleihiwa, Lilikalā',
    titulo: 'Native Land and Foreign Desires: Pehea Lā E Pono Ai? How Shall We Live in Harmony?',
    anio: '1992',
    donde: 'Bishop Museum Press, Honolulu',
    url: 'https://bishopmuseumpress.org/products/native-land-and-foreign-desires',
    tipo: 'libro',
    consultado: '2026-10-27',
    bloque: 'hawaiian-studies',
    confianza: 'alta',
    nota: 'Analisis de referencia del Māhele de 1848 desde fuentes en ʻōlelo Hawaiʻi: la tierra se arrebato tanto a los aliʻi como a los makaʻāinana. La ficha del editor confirma autora, titulo completo y edicion electronica, pero NO muestra el ano 1992 ni ISBN: no publicar ISBN sin comprobarlo en catalogo.'
  },

  'trask-1999': {
    autor: 'Trask, Haunani-Kay',
    titulo: 'From a Native Daughter: Colonialism and Sovereignty in Hawaiʻi',
    anio: '1999',
    donde: 'Ed. revisada, University of Hawaiʻi Press (1a ed. Common Courage Press, 1993)',
    url: 'https://uhpress.hawaii.edu/title/from-a-native-daughter-colonialism-and-sovereignty-in-hawaii-revised-edition/',
    tipo: 'libro',
    consultado: '2026-10-27',
    bloque: 'hawaiian-studies',
    confianza: 'media',
    nota: 'La voz kanaka mas citada sobre turismo corporativo y soberania; la ed. revisada anade el plan de Ka Lāhui Hawaiʻi y la declaracion ecumenica de 1989 sobre turismo. El dominio del editor corto la conexion: ano, ISBN y paginacion sin verificar. NO citar paginas.'
  },

  'silva-2004': {
    autor: 'Silva, Noenoe K.',
    titulo: 'Aloha Betrayed: Native Hawaiian Resistance to American Colonialism',
    anio: '2004',
    donde: 'Duke University Press',
    url: 'https://www.dukeupress.edu/aloha-betrayed',
    tipo: 'libro',
    consultado: '2026-10-27',
    bloque: 'hawaiian-studies',
    confianza: 'alta',
    nota: 'Reconstruye con prensa en lengua hawaiana la resistencia a la anexion y las peticiones Kūʻē de 1897. Desmonta el relato de la aceptacion pasiva.'
  },

  'osorio-2002': {
    autor: 'Osorio, Jonathan Kay Kamakawiwoʻole',
    titulo: 'Dismembering Lāhui: A History of the Hawaiian Nation to 1887',
    anio: '2002',
    donde: 'University of Hawaiʻi Press',
    url: 'https://uhpress.hawaii.edu/title/dismembering-lahui-a-history-of-the-hawaiian-nation-to-1887/',
    tipo: 'libro',
    consultado: '2026-10-27',
    bloque: 'hawaiian-studies',
    confianza: 'media',
    nota: 'El mecanismo juridico del desmembramiento entre 1840 y la Constitucion de la Bayoneta de 1887. Ficha del editor inaccesible en la verificacion: sin paginas.'
  },

  'mcgregor-2007': {
    autor: 'McGregor, Davianna Pōmaikaʻi',
    titulo: 'Nā Kuaʻāina: Living Hawaiian Culture',
    anio: '2007',
    donde: 'University of Hawaiʻi Press',
    url: 'https://uhpress.hawaii.edu/title/na-kuaaina-living-hawaiian-culture/',
    tipo: 'libro',
    consultado: '2026-10-27',
    bloque: 'hawaiian-studies',
    confianza: 'media',
    nota: 'Los kīpuka culturales: Molokaʻi, Hāna, Puna, Waipiʻo, Kahoʻolawe. Es la referencia analitica de las alternativas 2 y 3, porque describe comunidades donde la practica nunca se interrumpio. Ficha del editor inaccesible: sin paginas.'
  },

  'beamer-2014': {
    autor: 'Beamer, Kamanamaikalani',
    titulo: 'No Mākou Ka Mana: Liberating the Nation',
    anio: '2014',
    donde: 'Kamehameha Publishing',
    url: 'https://www.ksbe.edu/article/no-maakou-ka-mana-liberating-the-nation-now-available-from-kamehameha-publi',
    tipo: 'libro',
    consultado: '2026-10-27',
    bloque: 'hawaiian-studies',
    confianza: 'alta',
    nota: 'Los aliʻi usando instituciones occidentales con agencia propia ("ʻōiwi optics"). Antidoto contra la narrativa de pura victimizacion. Premio Samuel M. Kamakau al libro del ano 2015.'
  },

  'vaughan-2018': {
    autor: 'Vaughan, Mehana Blaich',
    titulo: 'Kaiāulu: Gathering Tides',
    anio: '2018',
    donde: 'Oregon State University Press',
    url: 'https://osupress.oregonstate.edu/book/kaiaulu',
    tipo: 'libro',
    consultado: '2026-10-27',
    bloque: 'hawaiian-studies',
    confianza: 'media',
    nota: 'Pesca de subsistencia en la costa norte de Kauaʻi articulada en torno a kuleana: es la fuente analitica de la alternativa 1 y la definicion operativa de kuleana. La URL fallo por certificado; ano y editorial sin reverificar.'
  },

  'goodyear-kaopua-2014': {
    autor: 'Goodyear-Kaʻōpua, Noelani; Hussey, Ikaika y Wright, Erin Kahunawaikaʻala (eds.)',
    titulo: 'A Nation Rising: Hawaiian Movements for Life, Land, and Sovereignty',
    anio: '2014',
    donde: 'Duke University Press, serie Narrating Native Histories, 416 pp., 16 capitulos y 5 retratos',
    url: 'https://www.dukeupress.edu/a-nation-rising',
    tipo: 'libro',
    consultado: '2026-10-27',
    bloque: 'hawaiian-studies',
    confianza: 'alta',
    nota: 'Verificado en la ficha del editor: 16 capitulos en tres partes (Life, Land, Sovereignty) y CINCO piezas "Portrait", no seis. Si se da la cifra, se da 5.'
  },

  'aikau-gonzalez-2019': {
    autor: 'Aikau, Hōkūlani K. y Gonzalez, Vernadette Vicuña (eds.)',
    titulo: 'Detours: A Decolonial Guide to Hawaiʻi',
    anio: '2019',
    donde: 'Duke University Press, 448 pp.',
    url: 'https://www.dukeupress.edu/detours',
    tipo: 'libro',
    consultado: '2026-10-27',
    bloque: 'hawaiian-studies',
    confianza: 'alta',
    nota: 'Una guia de viaje que se vuelve contra el turismo: es el precedente formal mas proximo a este visor y por eso se cita al justificar el formato.'
  },

  'kajihiro-kekoolani-2019': {
    autor: 'Kajihiro, Kyle y Kekoʻolani-Raymond, Terrilee N.',
    titulo: 'The Hawaiʻi DeTour Project: Demilitarizing Sites and Sights on Oʻahu',
    anio: '2019',
    donde: 'En Aikau y Gonzalez (eds.), Detours, Duke University Press, parte III, desde la p. 249',
    url: 'https://www.dukeupress.edu/detours',
    tipo: 'capitulo',
    consultado: '2026-10-27',
    bloque: 'hawaiian-studies',
    confianza: 'alta',
    nota: 'Pagina inicial 249 segun el indice del editor, no 246 como circulaba. El indice no imprime pagina final: NO dar rango.'
  },

  'fujikane-okamura-2008': {
    autor: 'Fujikane, Candace y Okamura, Jonathan Y. (eds.)',
    titulo: 'Asian Settler Colonialism: From Local Governance to the Habits of Everyday Life in Hawaiʻi',
    anio: '2008',
    donde: 'University of Hawaiʻi Press',
    url: 'https://uhpress.hawaii.edu/title/asian-settler-colonialism-from-local-governance-to-the-habits-of-everyday-life-in-hawaii/',
    tipo: 'libro',
    consultado: '2026-10-27',
    bloque: 'hawaiian-studies',
    confianza: 'media',
    nota: 'Contiene el capitulo de Kyle Kajihiro sobre militarizacion. Aporta el argumento incomodo que rompe el relato binario: las comunidades asiaticas tambien son colonos con obligaciones hacia los Kānaka Maoli. Ano, ISBN y paginas (170-194) SIN verificar.'
  },

  'sai-2011': {
    autor: 'Sai, David Keanu',
    titulo: 'Ua Mau Ke Ea: Sovereignty Endures',
    anio: '2011',
    donde: 'Pūʻā Foundation',
    url: '',
    tipo: 'libro',
    consultado: '2026-10-27',
    bloque: 'hawaiian-studies',
    confianza: 'media',
    nota: 'La tesis de la ocupacion beligerante, alternativa al marco indigena. Posicion contestada dentro del propio Hawaiʻi: se cita para mostrar que hay debate interno. Editorial y paginacion sin verificar; quitar "156 pp.".'
  },

  'pukui-elbert-1986': {
    autor: 'Pukui, Mary Kawena y Elbert, Samuel H.',
    titulo: 'Hawaiian Dictionary: Hawaiian-English, English-Hawaiian',
    anio: '1986',
    donde: 'University of Hawaiʻi Press; consultado en el espejo de la UH Hilo',
    url: 'https://wehe.hilo.hawaii.edu/',
    tipo: 'diccionario',
    consultado: '2026-10-27',
    bloque: 'hawaiian-studies',
    confianza: 'alta',
    nota: 'Fuente canonica del glosario. El dominio wehewehe.org devuelve 403; este espejo si funciona. Verificadas directamente las entradas de aloha ʻāina y kuleana; ahupuaʻa, puʻuhonua y konohiki constan en el dossier con confianza alta pero no se reabrieron en la segunda pasada.'
  },

  'mueller-dombois-2007': {
    autor: 'Mueller-Dombois, Dieter',
    titulo: 'The Hawaiian Ahupuaʻa Land Use System: Its Biological Resource Zones and the Challenge for Silvicultural Restoration',
    anio: '2007',
    donde: 'Bishop Museum Bulletin in Cultural and Environmental Studies 3',
    url: 'https://hbs.bishopmuseum.org/pubs-online/strm/04-Mueller-Domboisr.pdf',
    tipo: 'articulo',
    consultado: '2026-10-27',
    bloque: 'hawaiian-studies',
    confianza: 'alta',
    nota: 'Reproduce el modelo de ahupuaʻa de Luciano Minerbi (1999) con cinco zonas de mauka a makai -wao nahele, wao kanaka, kahakai, kai y el kahawai- y la escalera vertical completa de kua lono a kula kai. Es la fuente del rail mauka-makai del visor y de las glosas de los estratos.'
  },

  // =========================================================================
  // (c) DERECHO Y DOCUMENTO LEGAL PRIMARIO
  // =========================================================================

  'pl-103-150': {
    autor: 'Congreso de los Estados Unidos',
    titulo: 'Public Law 103-150, Apology Resolution (S.J. Res. 19), 107 Stat. 1510',
    anio: '1993',
    donde: 'Aprobada por el Senado el 27/10/1993, por la Camara el 15/11/1993, firmada el 23/11/1993',
    url: 'https://www.govinfo.gov/content/pkg/STATUTE-107/pdf/STATUTE-107-Pg1510.pdf',
    tipo: 'ley',
    consultado: '2026-10-27',
    bloque: 'legal',
    confianza: 'alta',
    nota: 'PDF oficial leido entero y verificado palabra por palabra. Citable: que los hawaianos nunca cedieron su soberania; que el Gobierno Provisional no reunio los dos tercios del Senado para ratificar un tratado y la anexion se hizo por la Newlands Resolution (07/07/1898); que se cedieron 1.800.000 acres sin consentimiento ni compensacion; que el 21/08/1959 Hawaiʻi fue el 50o estado; y el disclaimer de la SEC. 3. NO esta en el texto el recuento de votos 65-34: no publicarlo.'
  },

  'hawaii-v-oha-2009': {
    autor: 'Corte Suprema de los Estados Unidos',
    titulo: 'Hawaii v. Office of Hawaiian Affairs, nº 07-1372',
    anio: '2009',
    donde: 'U.S. Supreme Court',
    url: 'https://www.law.cornell.edu/supremecourt/text/07-1372.ZO.html',
    tipo: 'ley',
    consultado: '2026-10-27',
    bloque: 'legal',
    confianza: 'media'
  },

  'hrs-6k': {
    autor: 'Legislatura del Estado de Hawaiʻi',
    titulo: 'Hawaiʻi Revised Statutes, capitulo 6K: Kahoʻolawe Island Reserve',
    anio: '1993',
    donde: 'Creado por la Ley 340, Session Laws of Hawaiʻi 1993. §6K-3 usos permitidos y prohibicion comercial; §6K-9 transferencia a la entidad soberana',
    url: 'https://data.capitol.hawaii.gov/hrscurrent/Vol01_Ch0001-0042F/HRS0006K/HRS_0006K-.htm',
    tipo: 'ley',
    consultado: '2026-10-27',
    bloque: 'legal',
    confianza: 'alta',
    nota: 'Articulos confirmados en la segunda pasada. §6K-3 reserva la isla a perpetuidad para cuatro fines -practicas culturales, espirituales y de subsistencia nativo-hawaianas; proteccion de recursos arqueologicos, historicos y ambientales; rehabilitacion de habitat; educacion- y prohibe estrictamente los usos comerciales. La reserva es la isla mas las aguas y tierras sumergidas hasta dos millas de la costa (mismo texto en el MOU Marina-Estado de 06/05/1994, secc. I.N, y en el Site Protection Agreement, secc. II.D).'
  },

  'har-13-261': {
    autor: 'Department of Land and Natural Resources',
    titulo: 'Hawaiʻi Administrative Rules, titulo 13, capitulo 261: Kahoʻolawe Island Reserve',
    anio: 's.f.',
    donde: 'Reglamento complementario del HRS cap. 6K',
    url: '',
    tipo: 'reglamento',
    consultado: '2026-10-27',
    bloque: 'legal',
    confianza: 'media',
    nota: 'Repite que la actividad comercial esta prohibida en la reserva. Sin URL estable comprobada.'
  },

  'act-258-2025': {
    autor: 'Legislatura del Estado de Hawaiʻi',
    titulo: 'Act 258, Session Laws of Hawaiʻi 2025 (SB 897)',
    anio: '2025',
    donde: 'Promulgada el 1 de julio de 2025',
    url: '',
    tipo: 'ley',
    consultado: '2026-10-27',
    bloque: 'legal',
    confianza: 'media',
    nota: 'USO RESTRINGIDO. En 2025 una enmienda a SB 897 habria permitido "actividades limitadas generadoras de ingresos" en Kahoʻolawe retirando la frase de prohibicion estricta. El texto promulgado que aparece en las fuentes trata de recuperacion de costes de incendios para cooperativas electricas. NO esta confirmado si el lenguaje de Kahoʻolawe sobrevivio. Esta clave solo puede usarse para DECLARAR LA DUDA en §11 y §13, nunca para afirmar que la prohibicion se modifico ni que sigue intacta.'
  },

  'hrs-188-22-9': {
    autor: 'Legislatura del Estado de Hawaiʻi',
    titulo: 'Hawaiʻi Revised Statutes §188-22.9: Hāʻena community-based subsistence fishing area',
    anio: '2006',
    donde: 'Promulgado por L 2006, c 241, §3; division de Aquatic Resources, DLNR',
    url: 'https://dlnr.hawaii.gov/dar/files/2015/08/HRS_188-22.9.pdf',
    tipo: 'ley',
    consultado: '2026-10-27',
    bloque: 'legal',
    confianza: 'alta',
    nota: 'ES EL ARTICULO DE HĀʻENA, y es el que invocan las propias reglas; §188-22.6 es la facultad general del DLNR para designar areas de pesca de subsistencia comunitaria. El PDF confirma literalmente el area de la orilla a una milla mar adentro. El PDF es una instantanea de 2015 de una sola seccion y NO contiene nada de Miloliʻi, Kīpahulu, Kaʻūpūlehu ni Moʻomomi.'
  },

  'har-13-60-8': {
    autor: 'Department of Land and Natural Resources',
    titulo: 'Hawaiʻi Administrative Rules, capitulo 13-60.8: Hāʻena Community-Based Subsistence Fishing Area',
    anio: '2015',
    donde: 'Aprobado por el Board of Land and Natural Resources el 24/10/2014; vigente desde el 14/08/2015. Autoridad: HRS §188-22.9, §188-53 y §190-3',
    url: '',
    tipo: 'reglamento',
    consultado: '2026-10-27',
    bloque: 'legal',
    confianza: 'alta',
    nota: 'Contiene el Makua Puʻuhonua (Marine Refuge), descrito como habitat de cria de peces juveniles de arrecife, y el ʻŌpihi Management Area. Prohibicion clave, literal: es ilegal vender o poner a la venta cualquier recurso marino extraido del area. Sin URL estable comprobada.'
  },

  'hrs-5-16-5': {
    autor: 'Legislatura del Estado de Hawaiʻi',
    titulo: 'Hawaiʻi Revised Statutes §5-16.5: Official island colors',
    anio: '2000',
    donde: 'Ley 165, Session Laws of Hawaiʻi 2000; flores y materiales de lei en §5-16',
    url: 'https://law.justia.com/codes/hawaii/title-1/chapter-5/section-5-16-5/',
    tipo: 'ley',
    consultado: '2026-10-27',
    bloque: 'legal',
    confianza: 'alta',
    nota: 'Ocho islas con color oficial: Hawaiʻi rojo (ʻōhiʻa lehua), Maui rosa (lokelani), Oʻahu amarillo (pua ʻilima), Kauaʻi morado (mokihana), Molokaʻi verde (pua kukui), Lānaʻi naranja (kaunaʻoa), Niʻihau blanco (pūpū, una concha), Kahoʻolawe gris (hinahina). Varias webs anaden "Nihoa, azul": NO esta en el estatuto, son ocho islas. El estatuto nombra los colores en palabras y no define ningun valor: los hex del visor son decision de autor.'
  },

  'act-255-2022': {
    autor: 'Legislatura del Estado de Hawaiʻi',
    titulo: 'Act 255, Session Laws of Hawaiʻi 2022 (HB 2024): Mauna Kea Stewardship and Oversight Authority',
    anio: '2022',
    donde: 'Session Laws of Hawaiʻi',
    url: 'https://data.capitol.hawaii.gov/sessions/sessionlaws/Years/SLH2022/SLH2022_Act255.pdf',
    tipo: 'ley',
    consultado: '2026-10-27',
    bloque: 'legal',
    confianza: 'alta',
    nota: 'Creo una autoridad de 12 miembros que desplaza a la universidad. Es la consecuencia institucional fechada de Puʻuhonua o Puʻuhuluhulu, y por eso es una arista solida del mapa de vinculos.'
  },

  // =========================================================================
  // (d) INSTITUCIONAL Y DATO ABIERTO
  // =========================================================================

  'kirc-history': {
    autor: 'Kahoʻolawe Island Reserve Commission',
    titulo: 'History (kahoolawe.hawaii.gov)',
    anio: '2026',
    donde: 'KIRC, Estado de Hawaiʻi',
    url: 'https://www.kahoolawe.hawaii.gov/history.shtml',
    tipo: 'pagina',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta',
    nota: 'Verbatim verificado: aproximadamente el 75 % de la isla esta limpio en superficie; de ese total el 10 %, o 2.647 acres, esta ademas limpio hasta cuatro pies de profundidad; el 25 % restante, o 6.692 acres, no esta limpio y sigue siendo inseguro para el acceso sin escolta. Tambien: titulo a la Marina por Eisenhower en 1953 con la condicion de devolverla "in a condition suitable for habitation"; 1990 Bush ordena detener el bombardeo; escritura al Estado en 1994; control del acceso al Estado en ʻIolani Palace el 11/11/2003; la Marina cierra el proyecto de retirada en 2004. La KIRC reconoce 2026 como ano del cincuentenario del desembarco de la PKO de 1976.'
  },

  'dlnr-haena-park': {
    autor: 'Division of State Parks, DLNR',
    titulo: 'Hāʻena State Park',
    anio: '2026',
    donde: 'Department of Land and Natural Resources, Estado de Hawaiʻi',
    url: 'https://dlnr.hawaii.gov/dsp/parks/kauai/haena-state-park/',
    tipo: 'pagina',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta',
    nota: 'Confirmado en la segunda pasada: entrada 5 USD por persona y estacionamiento 10 USD por vehiculo para no residentes; reserva de hasta 30 dias de antelacion; residentes de Hawaiʻi exentos de tarifa y de reserva, con 30 plazas reservadas; desde el 19/04/2021 la reserva es obligatoria para todos los ocupantes del vehiculo; horario 7:00-18:45. Plan maestro y EIS aceptados en 2018 y "redimensionados" para reducir huella. Y el dato de 2026: el parque cerro el 6 de septiembre de 2026 por el huracan Lowell y reabrio el 15 de octubre de 2026 -uno de los seis parques estatales de Kauaʻi cerrados-; siguen cerrados el camping y el Kalalau mas alla de la milla 2.'
  },

  'kua': {
    autor: 'Kuaʻāina Ulu ʻAuamo (KUA)',
    titulo: 'kuahawaii.org',
    anio: '2026',
    donde: 'KUA, Hawaiʻi',
    url: 'https://kuahawaii.org/',
    tipo: 'pagina',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta',
    nota: 'Del sitio solo se pueden afirmar DOS cosas, y son las que sostienen el mapa de vinculos: KUA se define como "a backbone organization that supports grassroots growing through shared responsibility", y E Alu Pū es "a network linking more than 32 communities from around Hawaiʻi". NO publicar: 60 sitios de loko iʻa, 1.208 lideres de 48 comunidades, membresia de la UICN, 100 kiaʻi loko. Ninguna de esas cifras esta en la web.'
  },

  'kua-haena': {
    autor: 'Kuaʻāina Ulu ʻAuamo (KUA)',
    titulo: 'Hāʻena CBSFA (entrada del 28 de octubre de 2014)',
    anio: '2014',
    donde: 'kuahawaii.org/haenacbsfa',
    url: 'https://kuahawaii.org/',
    tipo: 'pagina',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta',
    nota: 'Anuncia la aprobacion unanime de las reglas de Hāʻena por el BLNR. Confirma que el hui presento las reglas al Estado en 2011, que KUA facilito el proceso y testifico ante el Board (Hiʻilei Kawelo, presidenta del directorio; Kevin Chang). ATRIBUCION CORRECTA: los diez anos y las mas de 60 reuniones son de Hui Makaʻāinana o Makana, no de KUA.'
  },

  'hoahu-cbre': {
    autor: 'Hoʻāhu Energy Cooperative Molokai',
    titulo: 'Community-Based Renewable Energy (hoahuenergy.coop/cbre)',
    anio: '2023',
    donde: 'Hoʻāhu Energy Cooperative Molokai',
    url: 'https://hoahuenergy.coop/cbre/',
    tipo: 'pagina',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'media',
    nota: 'La pagina parece de principios de 2023: NINGUNA afirmacion sobre el estado en 2026 puede apoyarse en ella. Solido: cooperativa formada en 2020 por advocates de Molokaʻi, co-desarrolladores Shake Energy Collaborative y Mana Pacific; mas de 40 talleres publicos entre marzo de 2020 y marzo de 2022; terminos cerrados con Hawaiian Electric en diciembre de 2022; Pālāʻau 2,2 MW AC / 3,3 MW DC con bateria LFP de 2,2 MW / 10,1 MWh en ~6,7 acres; ahorro esperado del 10 al 25 %; hasta 7,5 M USD de la HGIA y 3 M de gasto dirigido por el Congreso. Para Kualapuʻu la propia pagina da DOS capacidades (250 y 325 kW AC): declarar las dos o ninguna. NO publicar "2,45 MW" ni "cubre el 20 % de la isla" como hecho.'
  },

  'aina-aloha-futures': {
    autor: 'ʻĀina Aloha Economic Futures',
    titulo: 'Declaration',
    anio: '2020',
    donde: 'ainaalohafutures.com',
    url: 'https://www.ainaalohafutures.com/declaration',
    tipo: 'pagina',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta',
    nota: 'Catorce autores colaborativos listados con nombre (entre ellos Kamana Beamer, Kalani Kaʻanāʻanā, Noe Noe Wong-Wilson, Ulalia Woodside, Ikaika Hussey). Enviada el 19/05/2020 al gobernador David Ige. Cuatro principios: ʻĀina Aloha, ʻŌpū Aliʻi, ʻImi ʻOi Kelakela y Hoʻokipa.'
  },

  'usfws-86-fr-54298': {
    autor: 'U.S. Fish and Wildlife Service',
    titulo: 'Endangered and Threatened Wildlife and Plants; Removal of 23 Extinct Species From the Lists (propuesta)',
    anio: '2021',
    donde: '86 FR 54298-54338, 30 de septiembre de 2021',
    url: 'https://fws.gov/sites/default/files/federal_register_document/2021-21219.pdf',
    tipo: 'informe',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta',
    nota: 'Es la fuente del ultimo dato de la especie: una RESPUESTA VOCAL a una llamada grabada que un biologo puso en Halepaʻakai Stream el 28 de abril de 1987. Reconoce al ʻōʻō de Kauaʻi como una de cuatro especies del genero Moho y una de cinco de la familia Mohoidae (p. 54310).'
  },

  'usfws-delistado-2023': {
    autor: 'U.S. Fish and Wildlife Service',
    titulo: '21 Species Delisted from the Endangered Species Act due to Extinction',
    anio: '2023',
    donde: 'Nota de prensa del 16 de octubre de 2023; regla final 88 FR 71644, 17 de octubre de 2023',
    url: 'https://www.fws.gov/press-release/2023-10/21-species-delisted-endangered-species-act-due-extinction',
    tipo: 'informe',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta',
    nota: 'Moho braccatus delistado por extincion en la regla final del 17 de octubre de 2023.'
  },

  'macaulay-ml6049': {
    autor: 'Zeillemaker, C. Fred (grabacion)',
    titulo: 'Moho braccatus, canto del macho. Asset ML6049',
    anio: '1975',
    donde: 'Macaulay Library, Cornell Lab of Ornithology. Grabado el 6 de junio de 1975 en el Alakaʻi, Kauaʻi',
    url: 'https://macaulaylibrary.org/asset/6049',
    tipo: 'grabacion',
    consultado: '2026-10-27',
    bloque: 'archivo',
    confianza: 'alta',
    nota: 'NO FUSIONAR CON 1987. La grabacion conservada del canto es de 1975; el ultimo dato de la especie es la respuesta vocal del 28/04/1987 a una grabadora. La frase "la grabacion de 1987 en la que el macho llama y nadie responde" es incorrecta, y "canto diez anos" no aparece en ninguna fuente: no usarlas. Derechos: comprobar los terminos de la Macaulay Library antes de alojar el audio; alternativa limpia, enlazar o incrustar desde macaulaylibrary.org.'
  },

  'macaulay-uso': {
    autor: 'Macaulay Library, Cornell Lab of Ornithology',
    titulo: 'Use and attribution of Macaulay Library material',
    anio: '2026',
    donde: 'macaulaylibrary.org',
    url: 'https://www.macaulaylibrary.org/use',
    tipo: 'pagina',
    consultado: '2026-10-27',
    bloque: 'archivo',
    confianza: 'alta'
  },

  'fleischer-2008': {
    autor: 'Fleischer, Robert C.; James, Helen F. y Olson, Storrs L.',
    titulo: 'Convergent Evolution of Hawaiian and Australo-Pacific Honeyeaters from Distant Songbird Ancestors',
    anio: '2008',
    donde: 'Current Biology 18(24): 1927-1931',
    url: '',
    tipo: 'articulo',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'media',
    nota: 'Establece Mohoidae con ADN de especimenes de museo: los ʻōʻō no eran Meliphagidae. Es la unica extincion completa de una familia entera de aves en tiempos modernos. Citado por 86 FR 54298 p. 54310. Volumen y paginas vienen del dossier, no de la ficha del editor.'
  },

  'paxton-2016': {
    autor: 'Paxton, Eben H. y otros',
    titulo: 'Collapsing avian community on a Hawaiian island',
    anio: '2016',
    donde: 'Science Advances 2(9): e1600029',
    url: 'https://pubs.usgs.gov/publication/70176477',
    tipo: 'articulo',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'dbedt-poblacion-2025': {
    autor: 'State Data Center, DBEDT',
    titulo: 'Hawaii Population Characteristics 2025',
    anio: '2026',
    donde: 'Department of Business, Economic Development and Tourism, junio de 2026',
    url: 'https://files.hawaii.gov/dbedt/census/popestimate/2025/state-county-char/Highlights_Hawaii-Population-Characteristics-2025.pdf',
    tipo: 'dato',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'dbedt-turismo-2026': {
    autor: 'Research and Economic Analysis Division, DBEDT',
    titulo: 'Tourism and Hawaii Economy',
    anio: '2026',
    donde: 'DBEDT, marzo de 2026',
    url: 'https://files.hawaii.gov/dbedt/economic/data_reports/download/Tourism-and-Hawaii-Economy_Mar2026.pdf',
    tipo: 'dato',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'dbedt-visitantes-2024': {
    autor: 'DBEDT',
    titulo: '2024 Annual Visitor Research Report',
    anio: '2025',
    donde: 'Department of Business, Economic Development and Tourism',
    url: 'https://files.hawaii.gov/dbedt/visitor/visitor-research/2024-annual-visitor.pdf',
    tipo: 'dato',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta',
    nota: 'Fuente del censo diario medio de visitantes por isla, que es la medida honesta de la presion turistica: 412 en Molokaʻi frente a 28.534 en Kauaʻi en 2025.'
  },

  'dbedt-propiedad-2025': {
    autor: 'DBEDT',
    titulo: 'Hawaiʻi property ownership: its history and potential future implications',
    anio: '2025',
    donde: 'DBEDT, 28 de febrero de 2025, 27 pp.',
    url: 'https://files.hawaii.gov/dbedt/economic/reports/Hawaii%20Home%20Ownership%20Report%202-28-25.pdf',
    tipo: 'informe',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta',
    nota: 'Serie de suelo en manos de propietarios privados de 1.000+ acres por isla: Molokaʻi 58,9 %, Lānaʻi 99,0 %. NO publicar la serie de propiedad estatal por isla, que la critica desarmo.'
  },

  'dbedt-databook-propietarios': {
    autor: 'DBEDT',
    titulo: 'State of Hawaiʻi Data Book, tabla 6.07: Major landowners, by type and by island, 2017',
    anio: '2021',
    donde: 'DBEDT',
    url: 'https://files.hawaii.gov/dbedt/economic/databook/2021-individual/06/060721.pdf',
    tipo: 'dato',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'dbedt-hawaianos-2020': {
    autor: 'DBEDT',
    titulo: 'Native Hawaiian Population in Hawaii: 2020',
    anio: '2026',
    donde: 'DBEDT, enero de 2026',
    url: 'https://files.hawaii.gov/dbedt/census/census_2020/data/reports/Native_Hawaiian_Population_in_Hawaii_in_2020.pdf',
    tipo: 'dato',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'oha-censo-continente': {
    autor: 'Office of Hawaiian Affairs',
    titulo: 'New census data confirms more Native Hawaiians reside on the continent than in Hawaiʻi',
    anio: '2026',
    donde: 'OHA',
    url: 'https://www.oha.org/news/new-census-data-more-native-hawaiians-reside-continent/',
    tipo: 'pagina',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'oha-fideicomiso': {
    autor: 'Office of Hawaiian Affairs',
    titulo: 'Fulfilling the State’s Public Land Trust Revenue Obligations',
    anio: '2026',
    donde: 'OHA',
    url: 'https://www.oha.org/plt/',
    tipo: 'pagina',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'dhhl-testimonio-2026': {
    autor: 'Department of Hawaiian Home Lands',
    titulo: 'Informational testimony before the Senate Committee on Ways and Means',
    anio: '2026',
    donde: 'Legislatura del Estado de Hawaiʻi, 8 de enero de 2026',
    url: 'https://www.capitol.hawaii.gov/sessions/session2026/testimony/Info_Testimony_WAM_01-08-26_HHL.pdf',
    tipo: 'informe',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'uhero-vivienda-2025': {
    autor: 'University of Hawaiʻi Economic Research Organization',
    titulo: 'The Hawaii Housing Factbook 2025',
    anio: '2025',
    donde: 'UHERO',
    url: 'https://uhero.hawaii.edu/the-hawaii-housing-factbook-2025/',
    tipo: 'informe',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'ips-bases-militares': {
    autor: 'Vine, David y otros',
    titulo: 'The True Cost of U.S. Military Bases in Hawaiʻi',
    anio: '2025',
    donde: 'Institute for Policy Studies',
    url: 'https://ips-dc.org/report-true-cost-of-u-s-military-bases-in-hawaii/',
    tipo: 'informe',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'media'
  },

  'macro-factbook-2026': {
    autor: 'Military and Community Relations Office (MACRO)',
    titulo: 'Factbook del impacto economico militar en Hawaiʻi',
    anio: '2026',
    donde: 'Estado de Hawaiʻi, enero de 2026',
    url: 'https://www.macro.hawaii.gov/military-and-community-relations-office-releases-new-factbook-detailing-the-militarys-economic-impact-in-hawaii/',
    tipo: 'informe',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'nhlc-pohakuloa-2025': {
    autor: 'Native Hawaiian Legal Corporation',
    titulo: 'BLNR Rejects U.S. Army’s FEIS Required to Renew Lease for Continued Bombing of Pōhakuloa',
    anio: '2025',
    donde: 'NHLC, mayo de 2025',
    url: 'https://nativehawaiianlegalcorp.org/blnr-rejects-u-s-armys-feis-required-to-renew-lease-for-continued-bombing-of-pohakuloa/',
    tipo: 'pagina',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'cwrm-dlnr': {
    autor: 'Commission on Water Resource Management, DLNR',
    titulo: 'Commission on Water Resource Management',
    anio: '2026',
    donde: 'Department of Land and Natural Resources',
    url: 'https://dlnr.hawaii.gov/cwrm/',
    tipo: 'pagina',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta',
    nota: 'La via tecnica para el expediente de Nā Wai ʻEhā y los desvios de agua. Preferible a una revista de asociacion profesional sin verificar para el angulo Lahaina-agua-resorts.'
  },

  'earthjustice-caudales': {
    autor: 'Earthjustice',
    titulo: 'Restore Stream Flow',
    anio: '2026',
    donde: 'Earthjustice',
    url: 'https://earthjustice.org/feature/restore-stream-flow',
    tipo: 'pagina',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'media'
  },

  'hta-maemae-2022': {
    autor: 'Hawaiʻi Tourism Authority con NaHHA',
    titulo: 'Maʻemaʻe Hawaiʻi Style and Resource Toolkit',
    anio: '2022',
    donde: 'HTA, 64 pp.',
    url: 'https://hta.hawaii.gov/wp-content/uploads/2026/06/maemae-toolkit_withspread-1.pdf',
    tipo: 'informe',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta',
    nota: 'Fuente de ortografia y de uso de nombres. Entre otras cosas: Kahoʻolawe se nombra poeticamente "Kohemālamalama o Kanaloa" en mele y oli.'
  },

  'hidot-cag-2011': {
    autor: 'Hawaiʻi Department of Transportation (SustainableDOT-A)',
    titulo: 'Cultural Appropriateness Guidelines: Honoring Place and Culture in Hawaiʻi',
    anio: '2011',
    donde: 'Hawaiʻi DOT, 47 pp.',
    url: 'https://hidot.hawaii.gov/airports/files/2012/12/sDOTA_04-CAG_-PRINT-110818.pdf',
    tipo: 'informe',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta',
    nota: 'Seccion 2.05: ciertas combinaciones de color cargan significado -amarillo y rojo se asocian a la realeza, negro y rojo a Kū-. Es la razon documentada de que el cromado por defecto del visor NO sea negro con rojo. Se cita en la nota de metodo de §13.'
  },

  'olelo-unicode': {
    autor: 'Hale Kuamoʻo, Ka Haka ʻUla O Keʻelikōlani, University of Hawaiʻi at Hilo',
    titulo: 'Unicode on the Web',
    anio: 's.f.',
    donde: 'olelo.hawaii.edu',
    url: 'http://www.olelo.hawaii.edu/en/enehana/unicode',
    tipo: 'pagina',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta',
    nota: 'Autoridad para la ʻokina como U+02BB y para los kahako. Sostiene la regla ortografica del visor, que es parte del argumento y no un detalle de estilo.'
  },

  'geodata-ahupuaa': {
    autor: 'Office of Hawaiian Affairs (2009) y SHPD; Hawaiʻi Statewide GIS Program',
    titulo: 'Capa de ahupuaʻa, HistoricCultural/MapServer/1',
    anio: '2026',
    donde: 'geodata.hawaii.gov; 727 poligonos; campos ahupuaa, moku, mokupuni, gisacres; WKID 102202. Ultima actualizacion del geoportal: 1 de octubre de 2026',
    url: 'https://geodata.hawaii.gov/arcgis/rest/services/HistoricCultural/MapServer/1',
    tipo: 'mapa',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta',
    nota: 'maxRecordCount 5000: cabe en una sola peticion. La capa de moku se deriva disolviendo ahupuaʻa por nombre de moku. Nota de la propia capa: limites de Maunalua y Kuliʻouʻou movidos al moku de Kona.'
  },

  'geoportal-hawaii': {
    autor: 'Hawaiʻi Statewide GIS Program',
    titulo: 'Hawaiʻi Statewide GIS Program geoportal',
    anio: '2026',
    donde: 'Office of Planning and Sustainable Development',
    url: 'https://geoportal.hawaii.gov/',
    tipo: 'mapa',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'luc-hawaii': {
    autor: 'Land Use Commission',
    titulo: 'About the Land Use Commission',
    anio: '2026',
    donde: 'Estado de Hawaiʻi',
    url: 'https://luc.hawaii.gov/about',
    tipo: 'pagina',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'hdoa-historia-agricultura': {
    autor: 'Hawaiʻi Department of Agriculture',
    titulo: 'History of Agriculture in Hawaii',
    anio: 's.f.',
    donde: 'Hawaiʻi Department of Agriculture',
    url: 'https://dab.hawaii.gov/wp-content/uploads/2013/01/HISTORY-OF-AGRICULTURE-IN-HAWAII.pdf',
    tipo: 'informe',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'hceo-rps-2025': {
    autor: 'Hawaiian Electric',
    titulo: 'Hawaiian Electric announces 2025 RPS',
    anio: '2026',
    donde: 'Hawaiian Electric, 10 de marzo de 2026',
    url: 'https://www.hawaiianelectric.com/documents/about_us/news/2026/20260310_hawaiian_electric_announces_2025_RPS.pdf',
    tipo: 'informe',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'nrel-hcei-2018': {
    autor: 'National Renewable Energy Laboratory',
    titulo: 'Hawaii Clean Energy Initiative 2008-2018: Celebrating 10 Years of Success',
    anio: '2018',
    donde: 'NREL',
    url: 'https://docs.nrel.gov/docs/fy18osti/70709.pdf',
    tipo: 'informe',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'hawaii-vlr-2023': {
    autor: 'Estado de Hawaiʻi',
    titulo: 'Hawaiʻi Voluntary Local Review 2023',
    anio: '2023',
    donde: 'Presentada ante Naciones Unidas',
    url: 'https://sdgs.un.org/sites/default/files/vlrs/2023-08/hawaii_vlr_2023.pdf',
    tipo: 'informe',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'loke-leung-2013': {
    autor: 'Loke, Matthew K. y Leung, PingSun',
    titulo: 'Hawaiʻi’s food consumption and supply sources: benchmark estimates and measurement issues',
    anio: '2013',
    donde: 'Agricultural and Food Economics 1:10',
    url: 'https://link.springer.com/article/10.1186/2193-7532-1-10',
    tipo: 'articulo',
    consultado: '2026-10-27',
    bloque: 'institucional',
    confianza: 'alta'
  },

  'ulukau': {
    autor: 'College of Hawaiian Language, University of Hawaiʻi at Hilo',
    titulo: 'Ulukau: The Hawaiian Electronic Library',
    anio: '2026',
    donde: 'ulukau.org',
    url: 'https://ulukau.org/',
    tipo: 'archivo',
    consultado: '2026-10-27',
    bloque: 'archivo',
    confianza: 'alta',
    nota: 'Prensa en ʻōlelo Hawaiʻi, diccionarios y libros, gratis. NO publicar la cifra de "~125.000 paginas": no se pudo comprobar en el propio sitio. Describirlo sin numerar.'
  },

  'papakilo': {
    autor: 'Office of Hawaiian Affairs',
    titulo: 'Papakilo Database',
    anio: '2026',
    donde: 'papakilodatabase.com',
    url: 'https://www.papakilodatabase.com/',
    tipo: 'archivo',
    consultado: '2026-10-27',
    bloque: 'archivo',
    confianza: 'media',
    nota: 'Prensa historica y documentos, gratis. NO publicar "12.642 numeros y 411.719 articulos": el sitio devolvio 403 y las cifras no se pudieron comprobar.'
  },

  'scholarspace': {
    autor: 'University of Hawaiʻi at Mānoa Library',
    titulo: 'ScholarSpace',
    anio: '2026',
    donde: 'scholarspace.manoa.hawaii.edu',
    url: 'https://scholarspace.manoa.hawaii.edu/',
    tipo: 'archivo',
    consultado: '2026-10-27',
    bloque: 'archivo',
    confianza: 'alta',
    nota: 'Aloja The Contemporary Pacific y Hūlili completas. En la verificacion respondio con pantalla de comprobacion de navegador: hay que abrirlo a mano.'
  },

  // =========================================================================
  // (e) PRENSA  ·  fechada y con firma donde la hay
  // =========================================================================

  'civilbeat-haena-2026': {
    autor: 'Fujii-Oride, Noelle',
    titulo: 'Community Control Of Kauaʻi Fishery Is Showing Remarkable Results',
    anio: '2026',
    donde: 'Honolulu Civil Beat, 23 de julio de 2026',
    url: 'https://www.civilbeat.org/2026/07/community-control-of-kauai-fishery-is-showing-remarkable-results/',
    tipo: 'prensa',
    consultado: '2026-10-27',
    bloque: 'prensa',
    confianza: 'alta',
    nota: 'Verificado: CBSFA designada en 2015, de la orilla a una milla mar adentro; el informe 2016-2020 del Hawaiʻi Institute of Marine Biology con la DLNR hallo numero de peces, numero de especies y biomasa "consistentemente mayores" dentro que fuera, y mas densidad y biomasa dentro del puʻuhonua; la tormenta de abril de 2018 redujo peces y erizos; el hui sostuvo mas de 60 reuniones comunitarias en un empuje de diez anos. Y el dato que sostiene el mapa de vinculos: hay TRES CBSFA -Hāʻena, Miloliʻi y Kīpahulu-. Una ley reciente permite al Board firmar acuerdos de cogestion de hasta 65 anos con organizaciones comunitarias.'
  },

  'tribune-herald-maunakea-2019': {
    autor: 'Hawaii Tribune-Herald',
    titulo: 'Dozens of kūpuna arrested on third consecutive day of TMT protest',
    anio: '2019',
    donde: 'Hawaii Tribune-Herald, 18 de julio de 2019',
    url: 'https://www.hawaiitribune-herald.com/2019/07/18/hawaii-news/dozens-of-kupuna-arrested-on-third-consecutive-day-of-tmt-protest/',
    tipo: 'prensa',
    consultado: '2026-10-27',
    bloque: 'prensa',
    confianza: 'alta',
    nota: 'Verificado: 33 kūpuna arrestados el miercoles 17 de julio de 2019 en el Maunakea Access Road, tercer dia consecutivo; los manifestantes enviaron a los mayores al frente para ser arrestados primero. Recoge el kapu aloha de boca de Kahoʻokahi Kanuha. Usar 33, no 38.'
  },

  'starbulletin-laau-2008': {
    autor: 'Honolulu Star-Bulletin',
    titulo: 'Molokai Ranch cesa operaciones',
    anio: '2008',
    donde: 'Honolulu Star-Bulletin, 25 de marzo de 2008 (archivo)',
    url: 'https://archives.starbulletin.com/2008/03/25/news/story01.html',
    tipo: 'prensa',
    consultado: '2026-10-27',
    bloque: 'prensa',
    confianza: 'media',
    nota: 'Laʻau Point: 200 lotes de lujo en 500 acres abandonados; Molokai Properties, subsidiaria de GuocoLeisure, ceso operaciones en la isla en marzo de 2008, ~120 empleos, culpando a la oposicion comunitaria.'
  },

  'molokai-dispatch-2023': {
    autor: 'The Molokai Dispatch',
    titulo: 'Cobertura de los proyectos solares comunitarios de Hoʻāhu',
    anio: '2023',
    donde: 'The Molokai Dispatch, 18 de enero de 2023',
    url: '',
    tipo: 'prensa',
    consultado: '2026-10-27',
    bloque: 'prensa',
    confianza: 'media',
    nota: 'Origen de "mas del 20 % de la energia de la isla" y "~1.500 hogares". Es una PROYECCION de enero de 2023 y solo puede citarse como proyeccion, nunca como hecho. El plazo de "operativos a mediados de 2025" se incumplio. Sin URL estable comprobada.'
  },

  'civilbeat': {
    autor: 'Honolulu Civil Beat',
    titulo: 'Honolulu Civil Beat',
    anio: '2026',
    donde: 'civilbeat.org',
    url: 'https://www.civilbeat.org/',
    tipo: 'prensa',
    consultado: '2026-10-27',
    bloque: 'prensa',
    confianza: 'alta',
    nota: 'Cabecera general. Para citar en pantalla hay que usar la pieza concreta, con firma y fecha, no esta clave.'
  },

  // =========================================================================
  // (f) EL ENCARGO
  // =========================================================================

  'brusarosco-examen': {
    autor: 'Brusarosco, Anna',
    titulo: 'Detailed instructions for the exam (including evaluation), Unit B',
    anio: '2026',
    donde: 'Territory, development and alternatives, master Erasmus Mundus. 14 laminas',
    url: '',
    tipo: 'curso',
    consultado: '2026-10-27',
    bloque: 'curso',
    confianza: 'alta',
    nota: 'Leido entero. Lamina 2 formatos (story map va primero); lamina 4 paises ya cubiertos; laminas 8-9 rubrica de 30 puntos; lamina 12 plazos; lamina 13 el aviso de clarificacion; lamina 14 ejemplos. Reparto real de los 15 puntos de alternativas: 1,5 por presentar tres o mas; 12 por descripcion a 4 por ejemplo sin escalon intermedio (NO 0 / PARTIALLY 2 / FULLY 4); 1,5 por vinculacion a 0,5 por ejemplo, admitiendose la justificacion de ausencia.'
  }

}
