// ===========================================================================
// contenido/glosario.js  ·  LOS TERMINOS EN ʻŌLELO HAWAIʻI DEL VISOR
// ---------------------------------------------------------------------------
// Estos terminos NO se traducen nunca en el cuerpo del texto: se glosan aqui
// y el visor los muestra en un globo emergente. La razon es argumental, no
// decorativa: ahupuaʻa, kuleana, puʻuhonua y aloha ʻāina son CATEGORIAS DE
// GOBIERNO, y traducirlas por "district", "duty", "refuge" y "sustainability"
// es exactamente la operacion que el trabajo critica.
//
// FORMA DE UNA ENTRADA
//   glosa       la definicion, en INGLES, corta y precisa. Es texto visible.
//   fuente      clave de contenido/fuentes.js. Obligatoria.
//   confianza   alta | media.
//   verificado  'diccionario' = la entrada del Hawaiian Dictionary se abrio y
//                 se leyo en wehe.hilo.hawaii.edu durante la verificacion.
//               'dossier'     = la glosa esta en el dossier con confianza alta
//                 o media, atribuida a la fuente que se indica, pero la ficha
//                 de diccionario no se reabrio en la segunda pasada.
//               Quien tenga cinco minutos y el navegador abierto deberia subir
//               las 'dossier' a 'diccionario' una a una. No hace falta cambiar
//               ninguna glosa para eso: solo confirmarlas.
//   nota        opcional. Matiz que impide usar la palabra a la ligera.
//
// ORTOGRAFIA: la ʻokina es U+02BB (ʻ). Nunca un apostrofo recto ni uno curvo.
// Kahako: ā ē ī ō ū. Este archivo esta en UTF-8 y no se edita con PowerShell.
// ===========================================================================

export default {

  // ---- La unidad territorial y su gobierno --------------------------------

  'ahupuaʻa': {
    glosa: 'A land division that usually runs from the uplands to the sea, holding forest, farmland, shore and reef in one unit of governance. The name comes from the boundary marker: an ahu, a cairn of stones, topped with a carved image of a pig, puaʻa.',
    fuente: 'pukui-elbert-1986',
    confianza: 'alta',
    verificado: 'dossier',
    nota: 'Es la unidad que explica el visor: el territorio se piensa de la cumbre al arrecife, no en parcelas rectangulares. Describirla con el marco de los comunes de Ostrom es legitimo para el mecanismo institucional; presentarla como un caso de estudio de Ostrom, no: tiene su propia genealogia.'
  },

  'moku': {
    glosa: 'The district above the ahupuaʻa: a group of ahupuaʻa on the same island. The state GIS layer of 727 ahupuaʻa carries the moku name as a field, so the larger division can be rebuilt from the smaller one.',
    fuente: 'geodata-ahupuaa',
    confianza: 'alta',
    verificado: 'dossier',
    nota: 'En este visor los cuatro racimos de la nube de conocimiento se llaman moku por analogia declarada, no porque correspondan a moku reales de ninguna isla.'
  },

  'mauka': {
    glosa: 'Toward the mountain; inland, upslope. One of the two directions Hawaiian uses instead of the compass.',
    fuente: 'mueller-dombois-2007',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'makai': {
    glosa: 'Toward the sea; seaward, downslope. The published ahupuaʻa model names its five resource zones "from mauka to makai", which is also how this viewer is read.',
    fuente: 'mueller-dombois-2007',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'kuleana': {
    glosa: 'Right and responsibility in the same word. The dictionary entry covers rights, responsibility, property, authority and claims; it also carries the sense of reason or justification, the sense of a blood relative through whom more distant ties are traced, and, literally, "small piece of property, as within an ahupuaʻa". It has a derived form for water rights, kuleana wai.',
    fuente: 'pukui-elbert-1986',
    confianza: 'alta',
    verificado: 'diccionario',
    nota: 'Entrada leida directamente en la verificacion. Es la palabra que sostiene la conclusion 1: donde derecho, deber y parcela son el mismo termino, convertir la parcela en mercancia reorganiza las otras dos.'
  },

  'konohiki': {
    glosa: 'The holder and manager of an ahupuaʻa, who allocated its water, land and marine resources on behalf of the chief.',
    fuente: 'pukui-elbert-1986',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'aliʻi': {
    glosa: 'Chief, ruler, the ruling class. The chief who held an ahupuaʻa was the aliʻi ʻai; the konohiki managed it and specialists called luna ran particular resources, such as the luna wai for water.',
    fuente: 'mueller-dombois-2007',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'makaʻāinana': {
    glosa: 'The people who live on and work the land, as distinct from the aliʻi. The standard analysis of the 1848 Māhele is that land was taken from the makaʻāinana as much as from the aliʻi.',
    fuente: 'kameeleihiwa-1992',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'lāhui': {
    glosa: 'Nation, people, a collective body. Used in Hawaiian political writing for the Hawaiian nation itself, as in the title of Osorio’s history of how Western law dismembered it between 1840 and 1887.',
    fuente: 'osorio-2002',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'Kānaka Maoli': {
    glosa: 'Native Hawaiians: the indigenous people of the archipelago. Since the 2020 census the state’s own agencies report that more Native Hawaiians live on the continental United States than in Hawaiʻi.',
    fuente: 'oha-censo-continente',
    confianza: 'alta',
    verificado: 'dossier',
    nota: 'Se escribe en plural tal cual, sin "s" inglesa. En este visor los autores Kānaka Maoli se citan como analisis y no como ilustracion; es una decision editorial declarada en la seccion 13.'
  },

  'ʻohana': {
    glosa: 'Family, including the extended family, and by extension the household as a unit that holds land, work and obligation together. It is also the word in the name of the Protect Kahoʻolawe ʻOhana.',
    fuente: 'kirc-history',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'hui': {
    glosa: 'An association, club or collective formed to do something together. Three of the organisations in this viewer are hui: Hui Makaʻāinana o Makana at Hāʻena, Hui Mālama Loko Iʻa, Hui Mālama o Moʻomomi.',
    fuente: 'kua',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'kūpuna': {
    glosa: 'Elders, grandparents, ancestors. On 17 July 2019, 33 kūpuna were arrested on the Maunakea Access Road: the demonstrators sent their elders to the front to be arrested first.',
    fuente: 'tribune-herald-maunakea-2019',
    confianza: 'alta',
    verificado: 'dossier'
  },

  // ---- Los estratos del ahupuaʻa, de la cumbre al mar --------------------

  'wao akua': {
    glosa: 'In the published ahupuaʻa model, the upper forest band glossed as "the wilderness of the gods and/or ghosts": small trees, probably cloud forest, between the high rainforest and the summit.',
    fuente: 'mueller-dombois-2007',
    confianza: 'alta',
    verificado: 'dossier',
    nota: 'Es el estrato de la seccion del ʻōʻō. La zona que la lengua marca como no humana es la que el ave necesitaba, y es la unica seccion del visor en la que el rail mauka-makai sube en vez de bajar.'
  },

  'wao nahele': {
    glosa: 'The inland and upland forest, also called wao lāʻau: the highest of the five resource zones that the ahupuaʻa model names from mauka to makai. Its springs, pūnāwai, feed the stream.',
    fuente: 'mueller-dombois-2007',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'wao kanaka': {
    glosa: 'Glossed in the same model as "the zone where humans (the kanaka) work and cultivate the land": the agricultural band of the ahupuaʻa.',
    fuente: 'mueller-dombois-2007',
    confianza: 'alta',
    verificado: 'dossier',
    nota: 'Importa para la seccion del relevo economico: la urbanizacion no llego a un terreno vacio, sustituyo una zona que ya tenia nombre y funcion.'
  },

  'kahakai': {
    glosa: 'The shore: the coastal zone of the ahupuaʻa, between the cultivated land and the sea.',
    fuente: 'mueller-dombois-2007',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'kai': {
    glosa: 'The sea. In the ahupuaʻa model it is one of the five resource zones, not a boundary: the unit of governance continues past the shoreline into the water.',
    fuente: 'mueller-dombois-2007',
    confianza: 'alta',
    verificado: 'dossier',
    nota: 'La misma logica reaparece en la ley moderna: la reserva de Kahoʻolawe es la isla mas las aguas hasta dos millas de la costa, y la CBSFA de Hāʻena llega a una milla mar adentro.'
  },

  'kahawai': {
    glosa: 'The stream and its ecosystem: in the ahupuaʻa model, the one element that crosses every zone from the forest springs to the brackish mouth.',
    fuente: 'mueller-dombois-2007',
    confianza: 'alta',
    verificado: 'dossier'
  },

  // ---- Lo que habia dentro -----------------------------------------------

  'loʻi kalo': {
    glosa: 'An irrigated terrace for growing kalo, taro, fed by an ʻauwai, a diversion ditch, and drained back into the stream.',
    fuente: 'mueller-dombois-2007',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'ʻauwai': {
    glosa: 'The irrigation ditch that takes water from a stream to the loʻi and returns it. The right to that water has its own term, kuleana wai.',
    fuente: 'pukui-elbert-1986',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'loko iʻa': {
    glosa: 'A fishpond, in the Hawaiian form a walled pond on the shore with a mākāhā, a sluice gate, that lets small fish in and keeps grown fish from leaving.',
    fuente: 'mueller-dombois-2007',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'limu': {
    glosa: 'Edible marine algae, gathered and tended. Native limu is the object of its own practitioner network, Limu Hui; invasive limu is the one marine resource the Hāʻena rules allow to be taken commercially.',
    fuente: 'civilbeat-haena-2026',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'ʻulu': {
    glosa: 'Breadfruit, Artocarpus altilis: the canonical starch of the pre-contact Hawaiian diet, today displaced by imported rice and potato.',
    fuente: 'civilbeat',
    confianza: 'media',
    verificado: 'dossier',
    nota: 'Si el visor da cifras de la Hawaiʻi ʻUlu Producers Cooperative, hay que citar la pieza concreta de Civil Beat de septiembre de 2026 con su firma, no esta cabecera.'
  },

  // ---- Refugio, autoridad, disciplina ------------------------------------

  'puʻuhonua': {
    glosa: 'A place of refuge, sanctuary, asylum; a place of peace and safety.',
    fuente: 'pukui-elbert-1986',
    confianza: 'alta',
    verificado: 'dossier',
    nota: 'PALABRA QUE NO SE USA A LA LIGERA. Es una institucion juridico-religiosa concreta, y nosotros no somos Kānaka Maoli. En este visor se usa solo donde la figura existe de verdad y con su fuente: el Makua Puʻuhonua dentro de la CBSFA de Hāʻena, y el repertorio de la Protect Kahoʻolawe ʻOhana que reaparece en Puʻuhonua o Puʻuhuluhulu en 2019. Como metafora de marca del trabajo entero, no.'
  },

  'kapu aloha': {
    glosa: 'A ritualised discipline of non-violence adopted by those holding a place. At Puʻuhonua o Puʻuhuluhulu in 2019 it was held publicly by Kahoʻokahi Kanuha.',
    fuente: 'tribune-herald-maunakea-2019',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'kiaʻi': {
    glosa: 'Guardians; those who keep and protect a place. The kiaʻi held the Maunakea Access Road from 15 July 2019 and built the refuge camp there. The caretakers of a fishpond are kiaʻi loko.',
    fuente: 'tribune-herald-maunakea-2019',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'aloha ʻāina': {
    glosa: 'The dictionary gives it as "love of the land or of one’s country, patriotism", and the entry points to a Hawaiian-language newspaper of that name published between 1893 and 1920, the years between the overthrow and the first decades of annexation.',
    fuente: 'pukui-elbert-1986',
    confianza: 'alta',
    verificado: 'diccionario',
    nota: 'MATIZ QUE IMPORTA Y QUE SE DICE EN PANTALLA. Entrada leida directamente en la verificacion. La glosa canonica es politica -patriotismo-, y el nombre pertenece a un periodico de un periodo de resistencia a la anexion. Por eso aloha ʻāina NO se puede usar como sinonimo de "sostenibilidad", "respeto por la naturaleza" o "custodia ambiental": vaciarla de su contenido politico es precisamente el uso que este trabajo describe como apropiacion.'
  },

  'kīpuka': {
    glosa: 'An island of older land left intact when a lava flow passes around it. Used by McGregor for the rural places where Hawaiian practice was never interrupted (Molokaʻi, Hāna, Puna, Waipiʻo, Kahoʻolawe), which is where two of our three alternatives are.',
    fuente: 'mcgregor-2007',
    confianza: 'media',
    verificado: 'dossier'
  },

  'huakaʻi': {
    glosa: 'A journey or trip. On Kahoʻolawe it names the monthly access visits that the Protect Kahoʻolawe ʻOhana has sustained since the occupations began in 1976, now the island’s only regular presence alongside the state commission.',
    fuente: 'kirc-history',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'mele': {
    glosa: 'A song or chant: a composition, often naming a place. Kahoʻolawe is named poetically in mele and oli as Kohemālamalama o Kanaloa.',
    fuente: 'hta-maemae-2022',
    confianza: 'alta',
    verificado: 'dossier',
    nota: 'Por esto el visor no tiene musica ambiente. Un mele o un oli no es una pista de audio de fondo, y usarlo asi seria lo contrario de lo que el trabajo defiende. El unico sonido del visor es la grabacion del ʻōʻō, silenciada por defecto.'
  },

  'ʻōlelo Hawaiʻi': {
    glosa: 'The Hawaiian language. Its orthography is part of the argument of this viewer, not a styling choice: the ʻokina is the consonant U+02BB and the kahakō marks a long vowel, so "Hawaii" and "Hawaiʻi" are not the same word spelled two ways.',
    fuente: 'olelo-unicode',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'Māhele': {
    glosa: 'The division of 1848, which converted the ahupuaʻa system into parcels that could be held and sold as private property. The standard analysis from Hawaiian-language sources is that it struck the makaʻāinana and the aliʻi alike.',
    fuente: 'kameeleihiwa-1992',
    confianza: 'alta',
    verificado: 'dossier'
  },

  'hinahina': {
    glosa: 'The lei material of Kahoʻolawe, whose official island colour is grey under HRS §5-16.5.',
    fuente: 'hrs-5-16-5',
    confianza: 'alta',
    verificado: 'dossier',
    nota: 'En este visor ese gris tiene una segunda funcion declarada: es el color del dato ausente en todos los ejes y todas las leyendas. Si algo esta en gris hinahina, es que no se sabe o no se puede pisar.'
  }

}
