// =============================================================================
// contenido/alternativas.js
// -----------------------------------------------------------------------------
// LAS TRES ALTERNATIVAS: el corazon del trabajo (15 de los 30 puntos). En la
// portada son los tres SOLES que flotan sobre el archipielago; al pulsar uno
// se entra en su pagina propia (#/alt/<id>), que construye
// js/nucleo/alternativa.js.
//
// ESQUEMA (contrato compartido por mapa3d.js, alternativa.js y la
// bibliografia; no cambiar nombres de campo sin avisar a los tres):
//   id, n ('01'..'03'), nombre, titulo, lema (una linea), isla (clave de
//   token de isla), tono (token CSS del sol), sol {x, y} (coordenadas del
//   viewBox 1200x760 del mapa, como SELLOS en mapa3d.js), lugar (texto corto),
//   logo (ruta en media/ o null -> emblema dibujado), fotos [{src, alt,
//   credito}], ficha {who, where, how, why}, cronologia [{anio, texto}],
//   cifras [{valor, unidad, etiqueta, fuente}], vinculos [{nombre, donde,
//   texto}], posdesarrollo (texto), fuentes [{autor, anio, titulo, donde,
//   url, consultado}].
//
// CAMPOS ANADIDOS por el agente de paginas (opcionales; quien no los conozca
// los ignora sin romper nada):
//   fotos[i].pie (pie corto visible) y fotos[i].url (ficha en Commons);
//               fotos[i].pos (object-position del recorte en la galeria).
//               La foto 0 es tambien la de portada y la grande de la galeria.
//   notaFotos   aviso honesto sobre lo que las fotos NO muestran.
//   claves      {who, where, how, why}: la respuesta en una linea, visible
//               en la cara de cada tarjeta sin girarla (la rubrica).
//   cronologia[i].fecha (dia/mes si la fuente lo da) y .clase
//               ('hito' | 'perdida' | 'clima' | 'pendiente').
//   cifras[i].fuente es el `id` de una entrada de `fuentes` de esta misma
//               alternativa; cifras[i].desde = anio -> la pagina cuenta los
//               anios transcurridos (no inventa dia ni mes). prefijo/sufijo
//               opcionales ('$', '+') se pintan junto al numero.
//   vinculos[i].fuente (id de fuente) y .alt (id de otra alternativa: el
//               nodo abre su pagina).
//   lugares     [{nombre, nota, x, y}] en el viewBox 1200x760 del mapa:
//               coordenadas de pueblo, no se rotulan como cifra.
//   cierre      {frase, atribucion}: la frase grande del final.
//   cifras[i].enGrafico  true si el grafico propio de la seccion ya la
//               muestra: no se repite como tarjeta.
//   entradaLugar una linea bajo el titulo del mapa (no repite la carta Where).
//   giro        {lead, decide, cambia, limite}: el cierre en tres bloques
//               cortos (quien decide, que cambia, el limite); si falta, la
//               pagina usa posdesarrollo.
//   fuentes[i].id  la clave con la que la citan cifras y vinculos. Las que
//               ya estaban en contenido/fuentes.js conservan su clave.
//
// PROCEDENCIA: Kahoʻolawe y Hāʻena salen del contenido verificado de
// contenido/secciones/11-kahoolawe.js y 10-haena.js; ʻAha Pūnana Leo y la
// correccion de la SB 897 salen de herramientas/investigacion-alternativas.md
// (todo leido el 2026-12-02). Fotos: Wikimedia Commons, licencia comprobada
// en la API y cada imagen mirada antes de usarla.
//
// Orden = el de las diapositivas del grupo: 01 Kahoʻolawe, 02 Hāʻena CBSFA,
// 03 ʻAha Pūnana Leo.
// =============================================================================

// --- Fuentes compartidas -----------------------------------------------------
const ESCOBAR = {
  id: 'escobar-1995',
  autor: 'Escobar, Arturo',
  anio: '1995',
  titulo: 'Encountering Development: The Making and Unmaking of the Third World',
  donde: 'Princeton University Press',
  url: 'https://press.princeton.edu/books/paperback/9780691150451/encountering-development',
  consultado: '2026-10-27'
};

export const ALTERNATIVAS = [
  // ===========================================================================
  // 01 · KAHOʻOLAWE
  // ===========================================================================
  {
    id: 'kahoolawe', n: '01',
    nombre: 'Kahoʻolawe',
    titulo: 'Kanaloa Kahoʻolawe',
    lema: 'From bombing range to cultural reserve',
    isla: 'kahoolawe', tono: '--sol-kahoolawe',
    sol: { x: 845, y: 418 },
    lugar: 'Kahoʻolawe, off Maui',
    logo: { src: './media/logos/alt-kahoolawe-pko.png', alt: 'Logo of the Protect Kahoʻolawe ʻOhana: the island inside two rings' },
    // la pantalla que el sol proyecta sobre el mar en la portada 3D (dx en radios de sol)
    proyeccion: { src: './media/logos/alt-kahoolawe-pko.png', tipo: 'logo', pie: 'Protect Kahoʻolawe ʻOhana', dx: -2.6 },

    fotos: [
      {
        src: './media/fotos/alt-kahoolawe-1.jpg',
        alt: 'Kahoʻolawe as a long low island on the horizon, seen across the channel from the black lava shore at Mākena, Maui',
        pie: 'Kahoʻolawe seen from the lava shore at Mākena, Maui, 2012',
        credito: 'Ryan Lackey · CC BY 2.0 · via Wikimedia Commons',
        url: 'https://commons.wikimedia.org/wiki/File:Kahoolawe_from_Makena_Maui.jpg'
      },
      {
        src: './media/fotos/alt-kahoolawe-5.jpg',
        alt: 'A dancer in pale clothes performs hula on a lawn while Navy admirals in white uniforms and State officials wearing lei watch, in front of ʻIolani Palace',
        pie: 'November 2003: hula at ʻIolani Palace as the Navy hands control of access to the State',
        credito: 'U.S. Navy, PH1 William R. Goodwin · Public domain · via Wikimedia Commons',
        url: 'https://commons.wikimedia.org/wiki/File:US_Navy_hula_031112-N-3228G-001.jpg'
      },
      {
        src: './media/fotos/alt-kahoolawe-6.jpg',
        alt: 'A man with a backpack walks along a red dirt track between low shrubs and young trees under a blue sky',
        pie: 'A restoration site at Kaukaukapapa, 2013: replanting the bare red earth',
        credito: 'Forest and Kim Starr · CC BY 3.0 US · via Wikimedia Commons',
        url: 'https://commons.wikimedia.org/wiki/File:Starr-131218-3820-Gossypium_tomentosum-restoration_site_with_Forest-Kaukaukapapa-Kahoolawe_(24933390140).jpg'
      },
      {
        src: './media/fotos/alt-kahoolawe-2.jpg',
        alt: 'Satellite view of the whole island in natural colour, with bare red earth spreading across its eastern half',
        pie: 'From space, 2020: the bare red earth of the eastern half',
        credito: 'NASA Earth Observatory, Lauren Dauphin, Landsat data USGS · Public domain · via Wikimedia Commons',
        url: 'https://commons.wikimedia.org/wiki/File:Kaho%E2%80%99olawe.jpeg'
      },
      {
        src: './media/fotos/alt-kahoolawe-3.jpg',
        alt: 'Military trucks, a pickup and a backhoe parked on flat red earth under a cloudy sky',
        pie: 'Clearing unexploded bombs at K1, March 2004',
        credito: 'Forest and Kim Starr · CC BY 3.0 US · via Wikimedia Commons',
        url: 'https://commons.wikimedia.org/wiki/File:Starr-040330-0130-Prosopis_pallida-UXO_cleanup-K1-Kahoolawe_(24605595301).jpg'
      }
    ],
    notaFotos: '',

    claves: {
      who: 'Protect Kahoʻolawe ʻOhana, the movement that occupied the island',
      where: 'The whole island, plus two miles of sea around it',
      how: 'Occupation from 1976, then a law: Act 340 of 1993',
      why: 'The law takes the island out of the market, for good'
    },

    ficha: {
      who: 'The **Protect Kahoʻolawe ʻOhana** (PKO), formed in 1976 to stop the bombing. Its members landed on the island while the Navy still used it as a target. Two of them, George Helm and Kimo Mitchell, were lost at sea in 1977. Since 1994 a State body, the Kahoʻolawe Island Reserve Commission, manages the reserve. The PKO still leads the monthly access trips and the ceremonies.',
      where: 'The **whole island**, southwest of Maui, plus the sea and seabed **two miles** around it. Nobody lives there, and a quarter of the land is still unsafe without an escort. The PKO base camp is at **Hakioawa**, on the north coast facing Maui.',
      how: 'First the land was taken: a bombing range from **1941**, handed to the Navy in 1953. Then people occupied it: PKO landings and lawsuits from **1976**. Then the law followed: bombing stopped in 1990, **Act 340** created the reserve in **1993**, and the Navy gave the island to the State in 1994.',
      why: 'The law takes the island out of the market for good. It allows only four uses: Native Hawaiian culture and subsistence, protection of sites and nature, restoration, and education. **“Commercial uses shall be strictly prohibited.”** And the island must pass to a sovereign Native Hawaiian entity once one is recognised.'
    },

    // Seccion 3: una linea bajo el titulo del mapa (no repite la carta Where).
    entradaLugar: 'The reserve is the island and a ring of sea two miles wide. Hakioawa, on the north coast, is where the PKO lands.',

    // Seccion 8: el giro en tres bloques cortos (alternativa.js; si falta, se usa posdesarrollo).
    giro: {
      lead: 'Kahoʻolawe is not development done better. It is land the law has taken out of development altogether.',
      decide: 'A Native Hawaiian movement forced the change. A State commission manages the island today. The law names its final owner: a sovereign Native Hawaiian entity that does not yet exist.',
      cambia: 'No resort, no plantation, no housing is possible. The island is valued for culture, restoration and learning, not for income.',
      limite: 'The manager is still a State body and a quarter of the island is still unsafe. In 2015, with federal money running out, a bill proposed limited revenue-generating activities. The ban still stands.'
    },

    cronologia: [
      { anio: '1941', fecha: '', texto: 'Bombing range under martial law after Pearl Harbor', clase: 'perdida' },
      { anio: '1953', fecha: '', texto: 'Eisenhower transfers title to the Navy, on the condition of returning the island in a condition suitable for habitation', clase: 'perdida' },
      { anio: '1976', fecha: '', texto: 'The Protect Kahoʻolawe ʻOhana begins occupying the island; litigation follows', clase: 'hito' },
      { anio: '1977', fecha: '', texto: 'George Helm and Kimo Mitchell are lost at sea returning from a crossing', clase: 'perdida' },
      { anio: '1990', fecha: '', texto: 'Bombing ordered stopped', clase: 'hito' },
      { anio: '1993', fecha: '', texto: 'Act 340 creates chapter 6K and the Kahoʻolawe Island Reserve: commercial uses strictly prohibited', clase: 'hito' },
      { anio: '1994', fecha: '', texto: 'The Navy hands the deed to the State; the Kahoʻolawe Island Reserve Commission is created', clase: 'hito' },
      { anio: '2003', fecha: '11 November', texto: 'Control of access passes to the State in a ceremony at ʻIolani Palace', clase: 'hito' },
      { anio: '2004', fecha: '', texto: 'The Navy closes the clearance project: 6,692 acres uncleared and unsafe without escort', clase: 'perdida' },
      { anio: '2015', fecha: '', texto: 'Bill SB 897 SD2 proposes limited revenue-generating activities in the reserve, after an audit warned that the federal fund would run out in 2016', clase: 'perdida' },
      { anio: '2026', fecha: '', texto: 'Fiftieth year of the Protect Kahoʻolawe ʻOhana. HRS §6K-3 still reads: commercial uses shall be strictly prohibited, unamended since 1993', clase: 'hito' },
      { anio: 'Pending', fecha: '', texto: 'Transfer of management and control to a sovereign Native Hawaiian entity: pending, because no recognised entity exists', clase: 'pendiente' }
    ],

    cifras: [
      { valor: '6,692', enGrafico: true, unidad: 'acres', etiqueta: 'not cleared of ordnance and unsafe for access without escort: 25 % of the island', fuente: 'kirc-history' },
      { valor: '2,647', enGrafico: true, unidad: 'acres', etiqueta: 'clear to a depth of four feet: 10 % of the island, out of roughly 75 % clear at the surface', fuente: 'kirc-history' },
      { valor: '2', unidad: 'miles', etiqueta: 'of waters and submerged lands around the island, part of the reserve by HRS chapter 6K', fuente: 'hrs-6k' },
      { valor: '44', unidad: 'million USD', etiqueta: 'approximate federal allocation to the Kahoʻolawe Rehabilitation Trust Fund, over seven years', fuente: 'sb-897-sd2-2015' },
      { valor: '', desde: 1994, unidad: 'years', etiqueta: 'since the deed passed to the State, and the sovereign entity that should receive the island still does not exist', fuente: 'kirc-history' }
    ],

    lugares: [
      { nombre: 'Hakioawa', nota: 'PKO base camp and ahu, north coast, facing Maui', x: 850, y: 412 }
    ],

    vinculos: [
      {
        nombre: 'Puʻuhonua o Puʻuhuluhulu',
        donde: 'Mauna Kea, Hawaiʻi island · 2019',
        texto: 'Occupation as puʻuhonua returns on Mauna Kea: kiaʻi held the access road from 15 July 2019, and on 17 July 2019 police arrested 33 kūpuna, under kapu aloha, the same ritualised discipline of non-violence. Several of those kiaʻi had trained on PKO accesses.',
        fuente: 'tribune-herald-maunakea-2019'
      },
      {
        nombre: 'Mauna Kea Stewardship and Oversight Authority',
        donde: 'Act 255 of 2022 · State of Hawaiʻi',
        texto: 'The institutional consequence of the Mauna Kea occupation, dated like chapter 6K: a new authority that takes over from the university in 2028. Protest turned into statute, twice.',
        fuente: 'act-255-2022'
      },
      {
        nombre: 'Pōhakuloa',
        donde: 'Hawaiʻi island · Board of Land and Natural Resources, May 2025',
        texto: 'The dispute over military land is live: in 2025 the Board rejected the US Army environmental impact statement needed to renew its lease for continued bombing at Pōhakuloa. Kahoʻolawe is the precedent of a bombed island returned.',
        fuente: 'nhlc-pohakuloa-2025'
      },
      {
        nombre: 'Hāʻena CBSFA',
        donde: 'Alternative 02 · Kauaʻi',
        texto: 'Both turn a Hawaiian institution, the puʻuhonua, into State law: here a whole island set aside, there a marine refuge written into an administrative rule.',
        alt: 'haena'
      },
      {
        nombre: 'ʻAha Pūnana Leo',
        donde: 'Alternative 03 · all islands',
        texto: 'Both turn a movement into a law: chapter 6K in 1993 here, the two language laws of May 1986 there. In both, the community acted first and the State followed.',
        alt: 'punana'
      }
    ],

    posdesarrollo: 'Here the alternative to development is not a project but a statute. Kahoʻolawe is territory removed from accumulation by the organic law of the reserve rather than by revisable zoning: no resort, no plantation, no subdivision is possible. And the State of Hawaiʻi has legislated the future existence of another sovereign political entity and set land aside for it, a state writing its own provisionality. The limits must be said too: the administrator is a State commission, the island is neither inhabited nor open to the public, and in 2015, with the federal money running down, a bill already proposed opening the reserve to revenue-generating activities. The prohibition still stands.',

    cierre: {
      frase: 'Commercial uses shall be strictly prohibited.',
      atribucion: 'HRS §6K-3, Kahoʻolawe Island Reserve · unamended since Act 340 of 1993'
    },

    fuentes: [
      {
        id: 'kirc-history',
        autor: 'Kahoʻolawe Island Reserve Commission', anio: '2026',
        titulo: 'History', donde: 'KIRC, State of Hawaiʻi',
        url: 'https://www.kahoolawe.hawaii.gov/history.shtml', consultado: '2026-10-27'
      },
      {
        id: 'hrs-6k',
        autor: 'Hawaiʻi State Legislature', anio: '1993',
        titulo: 'Hawaiʻi Revised Statutes, chapter 6K: Kahoʻolawe Island Reserve',
        donde: 'Created by Act 340, Session Laws of Hawaiʻi 1993',
        url: 'https://data.capitol.hawaii.gov/hrscurrent/Vol01_Ch0001-0042F/HRS0006K/HRS_0006K-.htm', consultado: '2026-10-27'
      },
      {
        id: 'hrs-6k-3',
        autor: 'Hawaiʻi State Legislature', anio: '1993',
        titulo: 'HRS §6K-3, Use of island and waters (current text, history note L 1993, c 340, pt of §2)',
        donde: 'Hawaiʻi Revised Statutes',
        url: 'https://data.capitol.hawaii.gov/hrscurrent/Vol01_Ch0001-0042F/HRS0006K/HRS_0006K-0003.htm', consultado: '2026-12-02'
      },
      {
        id: 'sb-897-sd2-2015',
        autor: 'Hawaiʻi State Senate', anio: '2015',
        titulo: 'S.B. No. 897, S.D. 2, Relating to the Kahoʻolawe Island Reserve Commission',
        donde: 'Twenty-eighth Legislature, 2015',
        url: 'https://data.capitol.hawaii.gov/sessions/session2016/Bills/SB897_SD2_.PDF', consultado: '2026-12-02'
      },
      {
        id: 'tribune-herald-maunakea-2019',
        autor: 'Hawaii Tribune-Herald', anio: '2019',
        titulo: 'Dozens of kūpuna arrested on third consecutive day of TMT protest',
        donde: 'Hawaii Tribune-Herald, 18 July 2019',
        url: 'https://www.hawaiitribune-herald.com/2019/07/18/hawaii-news/dozens-of-kupuna-arrested-on-third-consecutive-day-of-tmt-protest/', consultado: '2026-10-27'
      },
      {
        id: 'act-255-2022',
        autor: 'Hawaiʻi State Legislature', anio: '2022',
        titulo: 'Act 255, Session Laws of Hawaiʻi 2022 (HB 2024): Mauna Kea Stewardship and Oversight Authority',
        donde: 'Session Laws of Hawaiʻi',
        url: 'https://data.capitol.hawaii.gov/sessions/sessionlaws/Years/SLH2022/SLH2022_Act255.pdf', consultado: '2026-10-27'
      },
      {
        id: 'nhlc-pohakuloa-2025',
        autor: 'Native Hawaiian Legal Corporation', anio: '2025',
        titulo: 'BLNR Rejects U.S. Army’s FEIS Required to Renew Lease for Continued Bombing of Pōhakuloa',
        donde: 'NHLC, May 2025',
        url: 'https://nativehawaiianlegalcorp.org/blnr-rejects-u-s-armys-feis-required-to-renew-lease-for-continued-bombing-of-pohakuloa/', consultado: '2026-10-27'
      },
      ESCOBAR
    ]
  },

  // ===========================================================================
  // 02 · HĀʻENA CBSFA
  // ===========================================================================
  {
    id: 'haena', n: '02',
    nombre: 'Hāʻena CBSFA',
    titulo: 'Hāʻena Community-Based Subsistence Fishing Area',
    lema: 'The community wrote the rule; the State adopted it',
    isla: 'kauai', tono: '--sol-haena',
    sol: { x: 418, y: 170 },
    lugar: 'Hāʻena, north shore of Kauaʻi',
    // sin logo propio: la foto del grupo recortada en circulo (foto: true)
    logo: { src: './media/logos/alt-haena-circulo.jpg', alt: 'Supporters in Support Hāʻena T-shirts', foto: true },
    // la pantalla que el sol proyecta sobre el mar en la portada 3D (dx en radios de sol)
    proyeccion: { src: './media/fotos/alt-haena-0.jpg', tipo: 'foto', pie: 'Support Hāʻena', dx: -1.6 },

    // La foto 0 es tambien la portada: la costa de Hāʻena con su arrecife.
    // alt-haena-0 (la foto del grupo) la siguen usando el logo y la proyeccion.
    fotos: [
      {
        src: './media/fotos/alt-haena-5.jpg',
        alt: 'A flat shelf of green algae-covered reef running along a sandy beach, with calm shallow water and the jagged green peaks of Makana behind',
        pie: 'Hāʻena Beach, 2010: the reef flat inside the community fishing area, and the Makana ridge behind',
        credito: 'Travis.Thurston · CC BY-SA 3.0 · via Wikimedia Commons',
        url: 'https://commons.wikimedia.org/wiki/File:Haena_Kauai.jpg'
      },
      {
        src: './media/fotos/alt-haena-0.jpg',
        alt: 'Supporters in purple Support Hāʻena T-shirts embracing and talking in a hall',
        pie: 'Supporters of the community fishing rules, in purple Support Hāʻena shirts',
        credito: 'Image supplied by the group · original source to be credited',
        url: ''
      },
      {
        src: './media/fotos/alt-haena-6.jpg',
        alt: 'A green sea turtle swimming over a turquoise reef, seen from above underwater',
        pie: 'A green sea turtle on the reef at Tunnels, Hāʻena, 2012',
        credito: 'SNORKELINGDIVES.COM · CC BY 2.0 · via Wikimedia Commons',
        url: 'https://commons.wikimedia.org/wiki/File:Snorkeling_at_Tunnels_Beach,_Kauai.jpg'
      },
      {
        src: './media/fotos/alt-haena-7.jpg',
        alt: 'Old tinted photograph of a Hawaiian man standing on a rock in the sea, holding a folded throw net',
        pie: 'A Hawaiian fisherman with a throw net, around 1915. Not Hāʻena: the practice the rule protects',
        pos: '50% 6%',
        credito: 'Unknown author · Public domain · via Wikimedia Commons',
        url: 'https://commons.wikimedia.org/wiki/File:Hawaiian_fisherman_with_throw_net,_c._1915.jpg'
      },
      {
        src: './media/fotos/alt-haena-8.jpg',
        alt: 'View from a cliff trail down onto a curved beach and a turquoise lagoon edged by reef, with many swimmers in the water',
        pie: 'Keʻe beach from the Kalalau trail, 2006: the crowds that the park cap now limits',
        credito: 'ericrichardson (Flickr) · CC BY 2.0 · via Wikimedia Commons',
        url: 'https://commons.wikimedia.org/wiki/File:2006-08-02_-_Kee_Beach_from_Kalalau_Trail.jpg'
      }
    ],
    notaFotos: '',

    claves: {
      who: 'Hui Makaʻāinana o Makana, descendants of Hāʻena families',
      where: 'The sea from the shore to one mile out: about six square miles',
      how: 'The community wrote the rules; the State adopted them in 2014',
      why: 'Success is counted in fish and reef, not in visitors'
    },

    ficha: {
      who: '**Hui Makaʻāinana o Makana**, a group of lineal descendants of Hāʻena families, led by Presley Wann. Lifelong fishers such as Keliʻi Alapai and Tom Hashimoto shaped the rules. The non-profit Kuaʻāina Ulu ʻAuamo (KUA) supported the process. The State comes in only at the end, as the body that adopts the rules.',
      where: '**Hāʻena**, where the road ends on the north shore of Kauaʻi. In the sea: the fishing area from the shore to **one mile out**, about six square miles, with a refuge (Makua Puʻuhonua) and an ʻōpihi management area. On land: Hāʻena State Park, the gateway to Keʻe beach and the Kalalau trail.',
      how: 'A **2006** law named Hāʻena a community fishing area. The hui then spent ten years and **more than sixty meetings** writing its own rules, and sent them to the State in **2011**. The Board approved them unanimously on **24 October 2014**. They took effect on 14 August 2015.',
      why: 'The rule travels upwards: **the community writes it, the State adopts it**. Fish taken here cannot be sold. Success is counted in fish and reef biomass, not in visitors or spending. On land, residents enter free while visitors are capped and pay.'
    },

    entradaLugar: 'At the north end of Kauaʻi, where the road ends. The same model later reached Miloliʻi and Kīpahulu.',

    giro: {
      lead: 'Hāʻena does not manage tourism better. It changes who writes the rules, and what counts as success.',
      decide: 'Local families wrote the fishing rules. The State adopted them, and a community Makai Watch helps enforce them alongside State officers.',
      cambia: 'Selling the catch is banned. The aim is fish for families and a healthy reef. On land, access is a right for residents, not a product.',
      limite: 'The rule exists because the State adopted it, so the State could also change it. The park is run by State Parks, not by the community. And in 2026 a hurricane closed the coast for five weeks.'
    },

    cronologia: [
      { anio: '1992', fecha: '', texto: 'HRS §188-22.6 empowers the State to designate community subsistence fishing areas', clase: 'hito' },
      { anio: '2006', fecha: '', texto: 'The legislature designates the Hāʻena area: shoreline to one mile out, about six square miles (§188-22.9)', clase: 'hito' },
      { anio: '2011', fecha: '', texto: 'Hui Makaʻāinana o Makana submits its own draft rules to the State, after ten years and more than sixty community meetings', clase: 'hito' },
      { anio: '2014', fecha: '24 October', texto: 'The Board of Land and Natural Resources approves them unanimously; four hours of testimony, one testimony against', clase: 'hito' },
      { anio: '2015', fecha: '14 August', texto: 'The rules take effect as HAR chapter 13-60.8: no marine resource taken from the area may be sold', clase: 'hito' },
      { anio: '2016-20', fecha: '', texto: 'First five-year review by the Hawaiʻi Institute of Marine Biology with the DLNR: fish numbers, species and biomass consistently higher inside than outside', clase: 'hito' },
      { anio: '2018', fecha: 'August', texto: 'Park master plan approved, right-sized to cut the built footprint; daily cap and reservations follow', clase: 'hito' },
      { anio: '2021', fecha: '19 April', texto: 'Every occupant of a vehicle needs an entry reservation; Hawaiʻi residents remain exempt', clase: 'hito' },
      { anio: '2026', fecha: '6 September to 15 October', texto: 'Hurricane Lowell closes the park, one of six Kauaʻi state parks shut. It reopens on 15 October; the campground and the Kalalau trail beyond mile two stay closed', clase: 'clima' }
    ],

    cifras: [
      { valor: '6', unidad: 'square miles', etiqueta: 'Community-Based Subsistence Fishing Area, from the shoreline to one mile seaward', fuente: 'kua-haena' },
      { valor: '60', sufijo: '+', unidad: 'meetings', etiqueta: 'more than sixty community meetings in a ten-year push before the hui sent its own draft rules to the State', fuente: 'civilbeat-haena-2026' },
      { valor: '5', enGrafico: true, prefijo: '$', unidad: 'per person', etiqueta: 'park entry for a non-resident, plus 10 USD per vehicle. A Hawaiʻi resident pays nothing and needs no booking', fuente: 'dlnr-haena-park' },
      { valor: '30', enGrafico: true, unidad: 'parking stalls', etiqueta: 'held back for Hawaiʻi residents inside the daily cap of the park', fuente: 'dlnr-haena-park' },
      { valor: '3', unidad: 'fishing areas', etiqueta: 'community subsistence fishing areas with rules in Hawaiʻi: Hāʻena, Miloliʻi and Kīpahulu. Hāʻena was the first', fuente: 'civilbeat-haena-2026' }
    ],

    lugares: [
      { nombre: 'Hāʻena', nota: 'Where the belt road ends, north shore of Kauaʻi', x: 412, y: 174 },
      { nombre: 'Miloliʻi', nota: 'Community fishing area, rules adopted 2022', x: 945, y: 620 },
      { nombre: 'Kīpahulu', nota: 'Community fishing area, rules in force 2025', x: 922, y: 405 }
    ],

    vinculos: [
      {
        nombre: 'Miloliʻi CBSFA',
        donde: 'Hawaiʻi island · rules adopted 9 June 2022',
        texto: 'The Hāʻena template travelled south. The Board adopted the Miloliʻi rules on a file built by the community group Kalanihale, creating four puʻuhonua on the Hawaiʻi island coast.',
        fuente: 'civilbeat-haena-2026'
      },
      {
        nombre: 'Kīpahulu CBSFA',
        donde: 'Maui · designated January 2024, rules in force March 2025',
        texto: 'The third community fishing area with live rules, with Kīpahulu ʻOhana running its own Makai Watch. Hāʻena, Miloliʻi and Kīpahulu: three, and Hāʻena is the first.',
        fuente: 'civilbeat-haena-2026'
      },
      {
        nombre: 'Kuaʻāina Ulu ʻAuamo · E Alu Pū',
        donde: 'Network across the islands',
        texto: 'KUA facilitated the Hāʻena process and testified before the Board. Its E Alu Pū network links more than 32 communities from around Hawaiʻi: the way one community rule becomes a repertoire.',
        fuente: 'kua'
      },
      {
        nombre: 'Kanaloa Kahoʻolawe',
        donde: 'Alternative 01 · off Maui',
        texto: 'A marine refuge here, a whole island there: both turn the puʻuhonua, a Hawaiian institution older than the State, into State law.',
        alt: 'kahoolawe'
      },
      {
        nombre: 'ʻAha Pūnana Leo',
        donde: 'Alternative 03 · all islands',
        texto: 'The same direction of travel: fishers drafted the rule the State adopted, parents and teachers opened the language nests that the 1986 laws later recognised.',
        alt: 'punana'
      }
    ],

    posdesarrollo: 'Hāʻena reverses the direction the rule travels: the community writes, the State adopts. Every sustainable-tourism plan in the archipelago manages demand; this one removes an access right from the market for one group of people and prices it for another. The measure of success changes with it: not arrivals and visitor spend, but pounds of fish a family can take and biomass on the reef. The limits must be said too: the autonomy exists inside a structure that can revoke it, because the rule is adopted by the State, and the park is managed by the Division of State Parks, not co-managed. And in 2026 a hurricane closed the park for five weeks. The quota held. The coast did not.',

    cierre: {
      frase: 'It is unlawful to sell, or offer for sale, any marine resource taken from the area.',
      atribucion: 'Hawaiʻi Administrative Rules chapter 13-60.8 · in force since 14 August 2015'
    },

    fuentes: [
      {
        id: 'kua-haena',
        autor: 'Kuaʻāina Ulu ʻAuamo (KUA)', anio: '2014',
        titulo: 'Hāʻena CBSFA (post of 28 October 2014)', donde: 'kuahawaii.org',
        url: 'https://kuahawaii.org/', consultado: '2026-10-27'
      },
      {
        id: 'hrs-188-22-9',
        autor: 'Hawaiʻi State Legislature', anio: '2006',
        titulo: 'Hawaiʻi Revised Statutes §188-22.9: Hāʻena community-based subsistence fishing area',
        donde: 'Enacted by L 2006, c 241, §3; Division of Aquatic Resources, DLNR',
        url: 'https://dlnr.hawaii.gov/dar/files/2015/08/HRS_188-22.9.pdf', consultado: '2026-10-27'
      },
      {
        id: 'har-13-60-8',
        autor: 'Department of Land and Natural Resources', anio: '2015',
        titulo: 'Hawaiʻi Administrative Rules, chapter 13-60.8: Hāʻena Community-Based Subsistence Fishing Area',
        donde: 'Approved by the Board of Land and Natural Resources on 24 October 2014; in force 14 August 2015',
        url: '', consultado: '2026-10-27'
      },
      {
        id: 'dlnr-haena-park',
        autor: 'Division of State Parks, DLNR', anio: '2026',
        titulo: 'Hāʻena State Park', donde: 'Department of Land and Natural Resources, State of Hawaiʻi',
        url: 'https://dlnr.hawaii.gov/dsp/parks/kauai/haena-state-park/', consultado: '2026-10-27'
      },
      {
        id: 'civilbeat-haena-2026',
        autor: 'Fujii-Oride, Noelle', anio: '2026',
        titulo: 'Community Control Of Kauaʻi Fishery Is Showing Remarkable Results',
        donde: 'Honolulu Civil Beat, 23 July 2026',
        url: 'https://www.civilbeat.org/2026/07/community-control-of-kauai-fishery-is-showing-remarkable-results/', consultado: '2026-10-27'
      },
      {
        id: 'kua',
        autor: 'Kuaʻāina Ulu ʻAuamo (KUA)', anio: '2026',
        titulo: 'kuahawaii.org', donde: 'KUA, Hawaiʻi',
        url: 'https://kuahawaii.org/', consultado: '2026-10-27'
      },
      ESCOBAR
    ]
  },

  // ===========================================================================
  // 03 · ʻAHA PŪNANA LEO
  // ===========================================================================
  {
    id: 'punana', n: '03',
    nombre: 'ʻAha Pūnana Leo',
    titulo: 'ʻAha Pūnana Leo · Hawaiian language nests',
    lema: 'A language brought back through its youngest speakers',
    isla: 'hawaii', tono: '--sol-punana',
    sol: { x: 1064, y: 541 },
    lugar: 'Hilo (Hawaiʻi) and Kekaha (Kauaʻi)',
    logo: { src: './media/logos/alt-punana-leo.png', alt: 'Logo of the ʻAha Pūnana Leo' },
    // la pantalla que el sol proyecta sobre el mar en la portada 3D (dx en radios de sol)
    proyeccion: { src: './media/logos/alt-punana-leo.png', tipo: 'logo', pie: 'ʻAha Pūnana Leo', dx: 2.6 },

    fotos: [
      {
        src: './media/fotos/alt-punana-5.jpg',
        alt: 'Young hula dancers in yellow skirts and leaf lei dance in a line on a lawn, while a woman with a guitar sits on a mat in front of a microphone',
        pie: 'Young dancers of Hālau o Kekuhi at the 2013 Hawaiian Cultural Festival, Hawaiʻi Volcanoes National Park. Hula is chanted in Hawaiian. Not a Pūnana Leo',
        credito: 'National Park Service, Jay Robinson · Public domain · via Wikimedia Commons',
        url: 'https://commons.wikimedia.org/wiki/File:Keiki_o_H%C4%81lau_o_Kekuhi.jpg'
      },
      {
        src: './media/fotos/alt-punana-7.jpg',
        alt: 'Small children in yellow shirts stand in a line in a classroom, with teachers in green shirts and a Hawaiian flag on the wall',
        pie: 'Keiki lined up in a Pūnana Leo classroom, under the Hawaiian flag',
        credito: '© ʻAha Pūnana Leo · ahapunanaleo.org · used here for academic purposes only',
        url: 'https://www.ahapunanaleo.org/'
      },
      {
        src: './media/fotos/alt-punana-8.jpg',
        alt: 'Children in orange and yellow shirts sit on the wooden steps of a school building with two teachers in green shirts',
        pie: 'Keiki and their kumu on the steps of a Pūnana Leo',
        credito: '© ʻAha Pūnana Leo · ahapunanaleo.org · used here for academic purposes only',
        url: 'https://www.ahapunanaleo.org/'
      },
      {
        src: './media/fotos/alt-punana-9.jpg',
        alt: 'Black and white photograph of an elderly woman speaking while young children sit around her on the floor',
        pie: 'A kupuna with young children, from the history of ʻAha Pūnana Leo: elders passing the language to the youngest',
        credito: '© ʻAha Pūnana Leo · ahapunanaleo.org · used here for academic purposes only',
        url: 'https://www.ahapunanaleo.org/'
      },
      {
        src: './media/fotos/alt-punana-10.jpg',
        alt: 'A class of small children in blue sits on the grass with teachers wearing lei',
        pie: 'A Pūnana Leo class and its kumu on the grass',
        credito: '© ʻAha Pūnana Leo · ahapunanaleo.org · used here for academic purposes only',
        url: 'https://www.ahapunanaleo.org/'
      }
    ],
    notaFotos: 'The cover photo is openly licensed. The four classroom photos belong to ʻAha Pūnana Leo and are shown with credit, for academic purposes only.',

    claves: {
      who: 'Hawaiian-language educators and families, organised since 1983',
      where: 'From Kekaha (Kauaʻi) and Hilo to every inhabited island',
      how: 'Language nests first, then the 1986 laws, then public schools',
      why: 'Counted in speakers and graduates, not in growth'
    },

    ficha: {
      who: '**ʻAha Pūnana Leo**, a non-profit founded in **1983** by Hawaiian-language educators, among them Larry Kimura, Kauanoe Kamanā and Pila Wilson. When they started, they counted every child under eighteen who spoke Hawaiian. There were **36**, some of them the founders’ own children, the rest from Niʻihau.',
      where: 'The first nest opened at **Kekaha**, Kauaʻi, in August 1984. **Hilo** and Honolulu followed in 1985; in Hilo it began under a house on Kinoʻole Street. Today children learn in Hawaiian, from preschool to grade 12, on **every inhabited island**.',
      how: 'The model came from the Māori **Kōhanga Reo** of Aotearoa (1982): preschools where children learn in their own language. The nests opened first. In **May 1986** two laws ended the school ban of 1896. In **1987** the first public immersion classes opened.',
      why: 'It does not add a language class to the usual school. It **rebuilds the school around ʻōlelo Hawaiʻi**, from below, before the law allowed it. Success is counted in speakers and graduates, not in growth.'
    },

    entradaLugar: 'Two first nests on two islands, then every inhabited island. The idea came from Aotearoa, far to the southwest.',

    giro: {
      lead: 'ʻAha Pūnana Leo did not wait for permission. Teachers and families opened the schools first; the law followed.',
      decide: 'Hawaiian-language educators and families, not a ministry or a development agency. The State recognised the nests in 1986 and opened public Kaiapuni classes after them.',
      cambia: 'School is rebuilt around ʻōlelo Hawaiʻi. The measure is not income or growth but speakers: a language with almost no young speakers now has graduating classes.',
      limite: 'The State moved slowly: in 1986 the Department of Education did not open the planned kindergarten, so the nest opened its own. After preschool, the path runs through State public and charter schools, so it still depends on State policy.'
    },

    cronologia: [
      { anio: '1896', fecha: '', texto: 'Act 57 makes English the medium and basis of instruction in all public and private schools', clase: 'perdida' },
      { anio: '1978', fecha: '', texto: 'The Constitutional Convention makes Hawaiian an official language of the State and creates the Office of Hawaiian Affairs', clase: 'hito' },
      { anio: '1982', fecha: '13 April', texto: 'The first Kōhanga Reo opens at Pukeatua, Wainuiomata, in Aotearoa: the model and the name', clase: 'hito' },
      { anio: '1983', fecha: '', texto: 'ʻAha Pūnana Leo is founded. The founders count every Hawaiian-speaking child under eighteen: 36', clase: 'hito' },
      { anio: '1984', fecha: 'August', texto: 'The first Pūnana Leo opens at Kekaha, Kauaʻi', clase: 'hito' },
      { anio: '1985', fecha: '', texto: 'Pūnana Leo open in Hilo, under a house on Kinoʻole Street, and in Honolulu', clase: 'hito' },
      { anio: '1986', fecha: 'May', texto: 'Two laws end the 90-year ban: rights for the nests, and public education in Hawaiian allowed again. In autumn the Department of Education does not open the planned kindergarten, so the nest opens its own class in Hilo', clase: 'hito' },
      { anio: '1987', fecha: '', texto: 'First public Hawaiian immersion classes, at Keaukaha (Hilo) and Waiau (Oʻahu): the start of the Kaiapuni schools', clase: 'hito' },
      { anio: '1995', fecha: 'Autumn', texto: 'The Nāwahīokalaniʻōpuʻu campus opens at Keaʻau, Puna', clase: 'hito' },
      { anio: '1999', fecha: '', texto: 'Nāwahī graduates its first five high-school students', clase: 'hito' },
      { anio: '2014', fecha: '', texto: 'First graduates who studied at Nāwahī from kindergarten to grade 12; WINHEC accredits the early education of ʻAha Pūnana Leo', clase: 'hito' },
      { anio: '2024-25', fecha: '', texto: '4,313 students from preschool to grade 12 learn in Hawaiian, on every inhabited island', clase: 'hito' },
      { anio: '2025', fecha: 'May', texto: 'Nāwahī graduates 40 students; with ten other programmes, 136 high-school graduates in Hawaiian', clase: 'hito' }
    ],

    cifras: [
      { valor: '36', enGrafico: true, unidad: 'children', etiqueta: 'under eighteen who spoke Hawaiian when the founders made their count, in 1983', fuente: 'uhh-2025' },
      { valor: '4,313', enGrafico: true, unidad: 'students', etiqueta: 'from preschool to grade 12 learning in Hawaiian in the 2024-25 school year', fuente: 'uhh-2025' },
      { valor: '90', unidad: 'years', etiqueta: 'of the ban on Hawaiian-medium schooling, from Act 57 of 1896 to the two laws of May 1986', fuente: 'apl-historia' },
      { valor: '28', unidad: 'Kaiapuni schools', etiqueta: 'in 2024-25: 22 of the Department of Education, 2,452 students, plus 6 charter schools, 1,320 students', fuente: 'doe-kaiapuni' },
      { valor: '136', unidad: 'graduates', etiqueta: 'of high school in Hawaiian in May 2025, 40 of them from Nāwahī', fuente: 'uhh-2025' }
    ],

    lugares: [
      { nombre: 'Kekaha', nota: 'First Pūnana Leo, August 1984', x: 392, y: 211 },
      { nombre: 'Honolulu', nota: 'Pūnana Leo, 1985', x: 662, y: 308 },
      { nombre: 'Hilo', nota: 'Pūnana Leo, 1985 · Keaukaha public classes, 1987', x: 1064, y: 540 },
      { nombre: 'Keaʻau', nota: 'Nāwahīokalaniʻōpuʻu campus, 1995', x: 1071, y: 556 }
    ],

    vinculos: [
      {
        nombre: 'Te Kōhanga Reo',
        donde: 'Aotearoa · from 13 April 1982',
        texto: 'The model and the name: Pūnana Leo is the Hawaiian equivalent of Kōhanga Reo, language nest. ʻAha Pūnana Leo calls itself closely tied to the Māori movement, which opened its first nest at Pukeatua, Wainuiomata.',
        fuente: 'kohanga-trust'
      },
      {
        nombre: 'Ka Papahana Kaiapuni',
        donde: 'Hawaiʻi Department of Education · since 1987',
        texto: 'The public schools that continue the nests. In 2024-25: 22 Department of Education Kaiapuni schools with 2,452 students on five islands, plus 6 Kaiapuni charter schools with 1,320 students.',
        fuente: 'doe-kaiapuni'
      },
      {
        nombre: 'Ka Haka ʻUla O Keʻelikōlani',
        donde: 'University of Hawaiʻi at Hilo · law of 1996',
        texto: 'A 1996 law made Nāwahīokalaniʻōpuʻu the laboratory school of the new Hawaiian language college of UH Hilo: from the nest to the university, in one language.',
        fuente: 'wilson-2021'
      },
      {
        nombre: 'Kanaloa Kahoʻolawe',
        donde: 'Alternative 01 · off Maui',
        texto: 'Both turn a movement into a law: the two language laws of May 1986 here, chapter 6K in 1993 there. In both, the community acted first and the State followed.',
        alt: 'kahoolawe'
      },
      {
        nombre: 'Hāʻena CBSFA',
        donde: 'Alternative 02 · Kauaʻi',
        texto: 'The same direction of travel: parents and teachers opened the nests before the law allowed them, fishers drafted the rule the State later adopted.',
        alt: 'haena'
      }
    ],

    posdesarrollo: 'ʻAha Pūnana Leo does not add a language course to the development model; it rebuilds education around ʻōlelo Hawaiʻi, from below and before the law allowed it. The nests came first and the State followed: the two laws of May 1986 and the public Kaiapuni schools answer a movement that already existed. Its measure is not growth but speakers: from 36 children under eighteen in 1983 to 4,313 students in 2024-25. And it travelled across the Pacific rather than from a development agency: named after and inspired by the Māori Kōhanga Reo, an alternative learned from another Indigenous people.',

    cierre: {
      frase: 'The largest and most developed Hawaiian immersion and Indigenous language immersion campus in the United States.',
      atribucion: 'University of Hawaiʻi at Hilo, on Nāwahīokalaniʻōpuʻu, 15 September 2025'
    },

    fuentes: [
      {
        id: 'apl-historia',
        autor: 'ʻAha Pūnana Leo', anio: '2026',
        titulo: 'Our History', donde: 'ahapunanaleo.org',
        url: 'https://www.ahapunanaleo.org/history-hl-1', consultado: '2026-12-02'
      },
      {
        id: 'uhh-2025',
        autor: 'University of Hawaiʻi at Hilo', anio: '2025',
        titulo: 'Hawaiian language college marks generational milestone',
        donde: 'UH Hilo Stories, 15 September 2025',
        url: 'https://hilo.hawaii.edu/chancellor/stories/2025/09/15/hawaiian-language-college-marks-generational-milestone/', consultado: '2026-12-02'
      },
      {
        id: 'wilson-2021',
        autor: 'Wilson, William H. “Pila”', anio: '2021',
        titulo: 'History of Nāwahī', donde: 'UH Hilo Stories, 21 September 2021',
        url: 'https://hilo.hawaii.edu/chancellor/stories/2021/09/21/history-of-nawahi-by-pila-wilson/', consultado: '2026-12-02'
      },
      {
        id: 'doe-kaiapuni',
        autor: 'Hawaiʻi State Department of Education', anio: '2026',
        titulo: 'Moʻaukala o ka Papahana Kaiapuni', donde: 'hawaiipublicschools.org',
        url: 'https://hawaiipublicschools.org/academics/hawaiian-education/mo%CA%BBaukala-o-ka-papahana-kaiapuni/', consultado: '2026-12-02'
      },
      {
        id: 'coe-act-57',
        autor: 'University of Hawaiʻi at Mānoa, College of Education', anio: '1896',
        titulo: 'Act 57, Section 30, 1896: English made the medium and basis of instruction for all schools',
        donde: 'Territorial history of schools, document archive',
        url: 'https://coe.hawaii.edu/territorial-history-of-schools/document/act-57-section-30-1896-english-made-the-medium-and-basis-of-instruction-for-all-schools', consultado: '2026-12-02'
      },
      {
        id: 'kawaiola-2025',
        autor: 'Ka Wai Ola (Office of Hawaiian Affairs)', anio: '2025',
        titulo: 'ʻAha Pūnana Leo: The Preschool Program that Inspired a Movement',
        donde: 'Ka Wai Ola, 2 January 2025',
        url: 'https://kawaiola.news/hoonaauao/aha-punana-leo-the-preschool-program-that-inspired-a-movement/', consultado: '2026-12-02'
      },
      {
        id: 'kohanga-trust',
        autor: 'Te Kōhanga Reo National Trust', anio: '2026',
        titulo: 'Te Ōrokohanganga', donde: 'kohanga.ac.nz',
        url: 'https://www.kohanga.ac.nz/te-reo/te-oorokohanganga', consultado: '2026-12-02'
      },
      ESCOBAR
    ]
  }
];

export const ALT_POR_ID = new Map(ALTERNATIVAS.map((a) => [a.id, a]));

export default ALTERNATIVAS;
