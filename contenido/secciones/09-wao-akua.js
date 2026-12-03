/* 09-wao-akua.js  ·  Seccion 9 del visor  ·  Wao akua
 *
 * REGLAS QUE ESTE ARCHIVO CUMPLE, por si alguien lo edita despues:
 *
 * 1. NO se fusionan los dos hechos del ʻoʻo. Son dos:
 *      - la grabacion conservada del canto: 6 de junio de 1975, Macaulay ML6049.
 *      - el ultimo dato de la especie: una RESPUESTA VOCAL a una grabadora,
 *        28 de abril de 1987, Halepaʻakai Stream (86 FR 54310).
 *    No existe "la grabacion de 1987 en la que llama y nadie responde".
 *
 * 2. NO aparece "canto durante diez anos": no tiene fuente. Entra en el panel
 *    documentadoVsLeyenda como afirmacion tachada, nunca como dato.
 *
 * 3. NO hay espectrograma con hueco. El duo antifonal es la afirmacion peor
 *    citada del dossier y la fuente primaria no la menciona aunque describe
 *    el canto en detalle. Ver escenaDatos.grabacion.sinEspectrograma.
 *
 * 4. NO se llama mielero (honeycreeper) al ʻoʻo, ni se menciona la mangosta
 *    entre sus depredadores: las dos cosas son errores de fuentes fiables.
 *
 * 5. NO se dibuja la serie 1.162 -> 765 de ʻakekeʻe: no tiene fuente.
 *
 * 6. Las dos cotas de cumbre (Kawaikini, Haleakala) van marcadas
 *    confianza 'media' y los perfiles se declaran ESQUEMATICOS en pantalla.
 *    Solo el umbral de 1.372 m es valor con fuente literal.
 *
 * 7. ORTOGRAFIA: la okina de este archivo es U+02BB y los kahako son
 *    a e i o u con macron. El UNICO U+2019 del archivo esta dentro de la cita
 *    literal del USFWS ("these species' decline"): es un apostrofo ingles de
 *    posesivo, no una okina. La prosa inglesa evita contracciones y posesivos
 *    precisamente para que no haya ningun otro apostrofo que confundir.
 */

export default {
  id: 'wao-akua',
  n: 9,
  moku: 'damage',
  isla: 'kauai',
  estrato: 'wao akua',
  escena: 'oo',

  titulo: 'Wao akua',
  tituloEn: 'The refuge that did not exist',
  entradilla: 'The refuge was never a place. It was a floor of territory defined by temperature, and that floor is being erased.',
  rubrica: 'Development results',
  puntos: 0.5,
  minutos: 3,

  texto: [
    'On 28 April 1987 a field biologist in the Alakaʻi played a recording of a Kauaʻi ʻōʻō and a bird answered him. The U.S. Fish and Wildlife Service calls that exchange **the last plausible record** of the species [[usfws-86-fr-54298]]. Nothing was collected and nothing was photographed; the evidence is a reply. **The last conversation this species had was with a tape recorder.**',

    'The song that circulates is older and belongs to a different day. It was recorded on **6 June 1975**, also in the Alakaʻi, and is held by the Macaulay Library at the Cornell Lab of Ornithology as asset **ML6049**, credited to C. Fred Zeillemaker [[macaulay-ml6049]]. This viewer links to it and does not host it: the use terms for that file have not been cleared, and a borrowed recording is not ours to copy. One detail of the official description matters for everything that follows. The voice was *loud, distinctive, and unlikely to be overlooked* [[usfws-86-fr-54298]]. A bird that cannot be missed is a bird whose absence from a survey counts as evidence, not as a failure of effort.',

    'The ʻōʻō was also not a bird with relatives waiting elsewhere. DNA taken from museum skins showed in 2008 that the Hawaiian ʻōʻō were not Australasian honeyeaters but a family of their own, **Mohoidae**, which diverged from its nearest living kin **14 to 17 million years ago**; the resemblance to the honeyeaters is convergence [[fleischer-2008]]. Mohoidae held five species: four ʻōʻō, one per island, and the kioea. The Federal Register states the rank plainly, one of four known Hawaiian species of the genus *Moho* and one of five within the family Mohoidae [[usfws-86-fr-54298]]. When the Kauaʻi bird stopped answering, the family closed with it, and that makes this the only complete extinction of a bird family in modern times. A later section of the very same document files the ʻōʻō among the Hawaiian honeycreepers, contradicting its own background pages; the ʻōʻō was never a honeycreeper.',

    'The cause was neither cruelty nor weather. *Culex quinquefasciatus* reached the archipelago in the first quarter of the nineteenth century. The shipboard story fixed on 1826 does not survive scrutiny, and the window that does is **1822 to 1826** [[civilbeat-mosquitos-2026]]. With the mosquito came avian malaria, *Plasmodium relictum*, and avian pox. Below roughly **1,372 m (4,500 ft)** the factor that drives outbreaks of both is the seasonal and altitudinal distribution and density of that vector; above that elevation the cold slowed the cycle in the parasite [[usfws-86-fr-54298]]. For a century that temperature line, and nothing else, was the refuge. Note what kind of thing it is. Not a forest, not a reserve, not a title. **A floor of territory.**',

    'Kauaʻi is a low island, and that is the whole argument. Its highest ground rises only a short distance above the disease line, and the Alakaʻi plateau where the last native forest birds persist sits at or just under it, so almost the entire forest fits underneath. On Maui or Hawaiʻi there is mountain left above the line; on Kauaʻi there is almost none, which means warming does not shrink this refuge, it removes it. The measurement is already in. At the highest-elevation site sampled on the Alakaʻi plateau, malaria prevalence rose from **2.0 % in 1994-1997 to 19.3 % in 2007-2013** [[usgs-malaria-2014]]. Three decades of counts on the same island show the native forest bird community collapsing in step: standardised to twenty-five-year trends, **-94 %** at the periphery of the species ranges, from data for 2000-2012, and **-68 %** in their cores, from data for 1981-2012, which the authors read as a threshold crossed, with high-elevation forest now warm enough for mosquito and parasite to occupy the entire range of the birds [[paxton-2016]]. The timeline of the bird itself is short. At listing on 11 March 1967 the estimate was **36 individuals**, and the threats recorded that year were already the final ones: the effects of low population numbers, habitat loss, avian disease, and predation by introduced mammals [[usfws-86-fr-54298]]. Hurricane ʻIwa, in 1982, probably killed one of the last two [[hpr-aves-huracanes-2024]]; hurricanes are accelerators, falling on populations that disease had already thinned. Working from 1987 as the last credible sighting, Elphick and colleagues date the extinction to **1991**, with 95 % confidence that the species was gone by 2000 [[usfws-86-fr-54298]]. Federal protection was withdrawn on **17 October 2023** [[88-fr-71644]], and the Service summarised the whole file in one sentence: “Federal protection came too late to reverse these species’ decline.” [[usfws-delistado-2023]]',

    'This is not an epilogue. The ʻakikiki has not been recorded in the wild on Kauaʻi since August 2025 and is now treated as extinct there, with 41 birds in captive breeding as of July 2026; of the ʻakekeʻe, biologists believe a single wild female may remain, after an unprecedented mosquito surge on the Alakaʻi plateau from late 2025 [[kauai-now-2026-07]]. The ark leaks as well: in August 2026 the breeding centres reported **18 ʻakikiki and three kiwikiu dead** of an unidentified disease, with influenza and malaria ruled out, leaving 29 ʻakikiki alive [[maui-news-2026-08]]. Said once and not pressed: the same thing happened to people by another route, the lower floor stopped existing, and since the 2020 census the majority of Kānaka Maoli, **53 %**, live outside Hawaiʻi [[oha-censo-2020]]. A **puʻuhonua** is not a wilderness and not a park. It is a place where something is safe because somebody with standing declared it safe and other people kept the declaration. For the ʻōʻō there was never one. The three sections that follow are three that exist.'
  ],

  destacado: {
    cita: 'The last plausible record of a Kauaʻi ʻōʻō was a vocal response to a recorded vocalization played by a field biologist on April 28, 1987, in the locality of Halepaʻakai Stream.',
    atribucion: 'U.S. Fish and Wildlife Service, 86 FR 54310 (30 September 2021)'
  },

  // Las 2-3 cifras que salen en la diapositiva 2 (indices en `cifras`).
  clave: [1, 2, 3],

  cifras: [
    { valor: '1,372', unidad: 'm', etiqueta: 'Elevation below which the vector drives malaria and pox outbreaks (4,500 ft)', fuente: 'usfws-86-fr-54298', confianza: 'alta' },
    { valor: '2.0', unidad: '%', etiqueta: 'Malaria prevalence, highest site sampled on the Alakaʻi plateau, 1994-1997', fuente: 'usgs-malaria-2014', confianza: 'alta' },
    { valor: '19.3', unidad: '%', etiqueta: 'The same site, 2007-2013', fuente: 'usgs-malaria-2014', confianza: 'alta' },
    { valor: '36', unidad: 'birds', etiqueta: 'Population estimate when the species was listed as endangered, 11 March 1967', fuente: 'usfws-86-fr-54298', confianza: 'alta' },
    { valor: '14-17', unidad: 'Ma', etiqueta: 'Divergence of Mohoidae from its nearest living kin', fuente: 'fleischer-2008', confianza: 'alta' },
    { valor: '5', unidad: 'species', etiqueta: 'The whole of Mohoidae: four ʻōʻō and the kioea', fuente: 'fleischer-2008', confianza: 'alta' },
    { valor: '18', unidad: 'ʻakikiki', etiqueta: 'Dead in captive breeding of an unidentified disease, August 2026', fuente: 'maui-news-2026-08', confianza: 'alta' },
    { valor: '53', unidad: '%', etiqueta: 'Share of Kānaka Maoli living outside Hawaiʻi since the 2020 census', fuente: 'oha-censo-2020', confianza: 'alta' }
  ],

  /* ------------------------------------------------------------------ *
   * escenaDatos  ·  lo dibuja js/escenas/esc-oo.js
   *
   * Seis paneles en orden fijo, sin scroll horizontal:
   *   1 apertura   2 ficha   3 grabacion   4 documentadoVsLeyenda
   *   5 prevalencia   6 perfiles      (+ cronologia, linaje, arca, entrega)
   *
   * Todo el texto visible esta aqui. La escena no escribe ni una frase.
   * Todo el color viene por nombre de token: ctx.token(obj.token).
   * ------------------------------------------------------------------ */
  escenaDatos: {

    paleta: {
      fondo: '--lava-0',
      fondoPanel: '--lava-1',
      isla: '--isla-kauai',
      islaAlta: '--isla-maui',
      umbral: '--alerta',
      bosque: '--verde-wao',
      mar: '--oceano-profundo',
      tinta: '--tinta',
      tintaSuave: '--tinta-suave',
      tintaTenue: '--tinta-tenue',
      dato: '--acento-calido',
      borde: '--borde'
    },

    rail: {
      direccion: 'mauka',
      nota: 'The only section where the mauka-makai rail climbs instead of falling: the scroll goes up toward the refuge and runs out of mountain.'
    },

    apertura: {
      ms: 800,
      etiqueta: 'Silence',
      nota: 'On entry the panel holds at the background colour with nothing moving. If ctx.reducido is true, skip the hold and paint the first panel.'
    },

    ficha: {
      rotulo: 'The last plausible record',
      citaEn: 'The last plausible record of a Kauaʻi ʻōʻō was a vocal response to a recorded vocalization played by a field biologist on April 28, 1987, in the locality of Halepaʻakai Stream.',
      cita: '86 FR 54310',
      glosa: 'The last conversation this species had was with a tape recorder.',
      notaOrtografia: 'Hawaiian diacriticals restored; the Federal Register prints these names without ʻokina or kahakō.',
      fuente: 'usfws-86-fr-54298',
      confianza: 'alta'
    },

    grabacion: {
      rotulo: 'The song that is kept',
      asset: 'ML6049',
      fecha: '6 June 1975',
      lugar: 'Alakaʻi, Kauaʻi',
      credito: 'C. Fred Zeillemaker',
      archivo: 'Macaulay Library, Cornell Lab of Ornithology',
      url: 'https://macaulaylibrary.org/asset/6049',
      textoEnlace: 'Listen at the Macaulay Library',
      seAloja: false,
      notaLicencia: 'Linked, not hosted: the use terms for this asset have not been cleared.',
      descripcionVoz: 'Loud whistles, described as flute-like, echoing and haunting; loud, distinctive, and unlikely to be overlooked.',
      fuenteVoz: 'usfws-86-fr-54298',
      sinEspectrograma: true,
      notaEspectrograma: 'Draw no spectrogram and no missing-duet gap. The antiphonal-duet claim rests on a single social-media source and the primary source does not mention it, although it describes the song in detail.',
      confianza: 'alta'
    },

    documentadoVsLeyenda: {
      rotulos: { documentado: 'Documented', leyenda: 'Legend' },
      inicial: 'documentado',
      leyenda: [
        { texto: 'The male sang alone for ten years, calling a mate that was already dead.', estado: 'sin-fuente', nota: 'No source. Checked against USFWS, BirdLife, IUCN, Macaulay and the popular press.' },
        { texto: 'He kept returning to an empty nest.', estado: 'sin-fuente', nota: 'Interpretation. No primary source.' },
        { texto: 'The famous recording is the moment he called and nothing answered.', estado: 'sin-fuente', nota: 'Fuses two separate events: an archive recording from 1975 and a field response in 1987.' }
      ],
      documentado: [
        { texto: 'A bird answered a recording played by a field biologist on 28 April 1987 at Halepaʻakai Stream. That is the last plausible record.', fuente: 'usfws-86-fr-54298' },
        { texto: 'A song recorded on 6 June 1975 in the Alakaʻi is held by the Macaulay Library as asset ML6049.', fuente: 'macaulay-ml6049' },
        { texto: 'Nobody watched the bird die. The extinction date is an estimate: 1991, with 95 % confidence that the species was gone by 2000.', fuente: 'usfws-86-fr-54298' }
      ],
      testimonio: {
        texto: 'The reason it came back is it heard another bird.',
        quien: 'Jim Jacobi, describing a field recording of his own',
        via: 'Newsweek, quoting The Rumpus, 2 July 2018',
        nota: 'A different episode from ML6049, which the press dates to 1986. Quoted for what the recorder did, never as the date of the species record.',
        confianza: 'media'
      },
      cierre: 'The honest version is shorter and harder.'
    },

    prevalencia: {
      rotulo: 'Avian malaria at the highest site sampled, Alakaʻi plateau, Kauaʻi',
      eje: { min: 0, max: 25, paso: 5, unidad: '%' },
      barras: [
        { ventana: '1994-1997', valor: 2.0, etiqueta: '2.0 %' },
        { ventana: '2007-2013', valor: 19.3, etiqueta: '19.3 %' }
      ],
      lectura: 'Roughly tenfold in thirteen years, at the one place that was supposed to be safe.',
      pie: 'Three sites were sampled on the plateau; these two figures are the highest-elevation site only.',
      fuente: 'usgs-malaria-2014',
      confianza: 'alta'
    },

    perfiles: {
      rotulo: 'The refuge was a floor of territory',
      subrotulo: 'Two islands at one vertical scale, against one temperature line',
      escalaVertical: { min: 0, max: 3200, unidad: 'm', paso: 500 },
      umbral: {
        metros: 1372,
        pies: 4500,
        etiqueta: 'Avian malaria threshold · 4,500 ft (1,372 m)',
        fuente: 'usfws-86-fr-54298',
        confianza: 'alta'
      },
      islas: [
        {
          id: 'kauai',
          nombre: 'Kauaʻi',
          token: '--isla-kauai',
          cumbreNombre: 'Kawaikini',
          cumbreM: 1598,
          cumbreConfianza: 'media',
          lectura: 'Almost the whole forest fits under the line. There is nowhere left to climb.',
          perfil: [
            [0.00, 0], [0.05, 140], [0.12, 420], [0.20, 760], [0.28, 1010],
            [0.36, 1150], [0.44, 1215], [0.50, 1250], [0.56, 1290], [0.60, 1340],
            [0.63, 1470], [0.655, 1598], [0.68, 1430], [0.72, 1300], [0.78, 1180],
            [0.84, 940], [0.90, 600], [0.95, 260], [1.00, 0]
          ]
        },
        {
          id: 'maui',
          nombre: 'Maui',
          token: '--isla-maui',
          cumbreNombre: 'Haleakalā',
          cumbreM: 3055,
          cumbreConfianza: 'media',
          lectura: 'Here there is mountain left above the line. The wedge thins; it does not vanish.',
          perfil: [
            [0.00, 0], [0.05, 200], [0.11, 560], [0.17, 950], [0.23, 1340],
            [0.29, 1700], [0.36, 2060], [0.44, 2420], [0.52, 2720], [0.60, 2950],
            [0.66, 3055], [0.72, 2930], [0.79, 2660], [0.86, 2150], [0.92, 1480],
            [0.96, 820], [1.00, 0]
          ]
        }
      ],
      mostrarCotas: false,
      mostrarPorcentajeCuna: false,
      nota: 'Schematic cross-sections drawn to a shared vertical scale, not surveyed transects. Only the 1,372 m threshold is a sourced value; the two summit elevations are still to be fixed against a USGS topographic source.',
      deriva: {
        activa: true,
        amplitud: 0.06,
        mostrarValor: false,
        etiqueta: 'A temperature line does not hold still',
        nota: 'Illustrative only. No rate of rise is published, so no number is shown. The measured evidence is the prevalence pair in the previous panel.'
      },
      lecturaConjunta: 'Nothing was taken away here. What disappeared was height.'
    },

    cronologia: [
      { ano: '1975', fecha: '6 June 1975', titulo: 'The song is recorded', texto: 'Alakaʻi, Kauaʻi. Held by the Macaulay Library as ML6049, credited to C. Fred Zeillemaker.', fuente: 'macaulay-ml6049', confianza: 'alta' },
      { ano: '1982', titulo: 'Hurricane ʻIwa', texto: 'Probably killed one of the last two birds. An accelerator, not the cause.', fuente: 'hpr-aves-huracanes-2024', confianza: 'alta' },
      { ano: '1987', fecha: '28 April 1987', titulo: 'A reply to a recording', texto: 'Halepaʻakai Stream. The last plausible record of the species.', fuente: 'usfws-86-fr-54298', confianza: 'alta', hito: true },
      { ano: '2023', fecha: '17 October 2023', titulo: 'Delisted by reason of extinction', texto: 'Final rule, 88 FR 71644. Twenty-one species removed, eight of them Hawaiian birds.', fuente: '88-fr-71644', confianza: 'alta' }
    ],

    linaje: {
      etiqueta: 'A family, not a species',
      familia: 'Mohoidae',
      especies: 5,
      generos: ['Moho', 'Chaetoptila'],
      ooPorIsla: ['Kauaʻi', 'Oʻahu', 'Molokaʻi', 'Hawaiʻi'],
      otraEspecie: 'kioea (Chaetoptila angustipluma)',
      divergenciaMa: [14, 17],
      pie: 'The only complete extinction of a bird family in modern times.',
      advertencia: 'The ʻōʻō was not a honeycreeper. The resemblance to Australasian honeyeaters is convergence.',
      fuente: 'fleischer-2008',
      confianza: 'alta'
    },

    arca: {
      rotulo: 'The ark leaks as well',
      de: { valor: 41, etiqueta: 'ʻakikiki in captive breeding, July 2026', fuente: 'kauai-now-2026-07' },
      a: { valor: 29, etiqueta: 'Alive, August 2026', fuente: 'maui-news-2026-08' },
      perdidas: '18 ʻakikiki and three kiwikiu dead of an unidentified disease. Influenza and malaria ruled out; necropsies pending.',
      pie: 'The number inside the refuge also falls.',
      confianza: 'alta'
    },

    entrega: {
      palabra: 'puʻuhonua',
      texto: 'A puʻuhonua is not a wilderness and not a park. It is a place where something is safe because somebody with standing declared it safe and other people kept the declaration. For the ʻōʻō there was never one.',
      etiquetaEnlaces: 'Three that exist',
      enlaces: [
        { id: 'haena', nombre: 'Hāʻena' },
        { id: 'kahoolawe', nombre: 'Kanaloa Kahoʻolawe' },
        { id: 'molokai', nombre: 'Molokaʻi' }
      ]
    },

    textoAlternativo: 'Six panels. One: silence. Two: the Federal Register sentence recording the last plausible trace of the Kauaʻi ʻōʻō, a vocal response to a recorded vocalization on 28 April 1987 at Halepaʻakai Stream. Three: the surviving song, recorded 6 June 1975, held by the Macaulay Library as ML6049 and linked rather than hosted. Four: a switch between the legend and the documented record, in which the legend claims are struck through as unsourced. Five: two bars on one axis from zero to twenty-five per cent, malaria prevalence at the highest site sampled on the Alakaʻi plateau, 2.0 per cent in 1994-1997 and 19.3 per cent in 2007-2013. Six: two schematic island cross-sections at one vertical scale, Kauaʻi and Maui, crossed by a single line at 1,372 m, the elevation below which the mosquito drives malaria and pox outbreaks. Above that line Maui keeps a wedge of mountain and Kauaʻi keeps almost nothing.'
  },

  glosario: [
    { termino: 'wao akua', glosa: 'The upland forest belt of the ahupuaʻa, above the zone of everyday human use.' },
    { termino: 'ʻōʻō', glosa: 'Moho braccatus, the Kauaʻi ʻōʻō; the last species of the family Mohoidae.' },
    { termino: 'Alakaʻi', glosa: 'The high plateau and wilderness preserve of central Kauaʻi; the last refuge of the native forest birds.' },
    { termino: 'Halepaʻakai', glosa: 'A stream in the Alakaʻi; the locality of the last plausible record of the species.' },
    { termino: 'ʻIwa', glosa: 'The 1982 hurricane that struck Kauaʻi.' },
    { termino: 'ʻakikiki', glosa: 'Oreomystis bairdi, the Kauaʻi creeper; not recorded in the wild since August 2025.' },
    { termino: 'ʻakekeʻe', glosa: 'Loxops caeruleirostris, a Kauaʻi honeycreeper; possibly down to a single wild female.' },
    { termino: 'kiwikiu', glosa: 'Pseudonestor xanthophrys, the Maui parrotbill.' },
    { termino: 'kioea', glosa: 'Chaetoptila angustipluma, the fifth and non-Moho member of Mohoidae.' },
    { termino: 'puʻuhonua', glosa: 'A place of refuge, safe because it was declared so and the declaration was kept.' },
    { termino: 'Kānaka Maoli', glosa: 'Native Hawaiians.' },
    { termino: 'mauka / makai', glosa: 'Toward the mountain / toward the sea.' }
  ],

  enlaces: ['haena', 'kahoolawe', 'molokai', 'wai'],

  fuentes: [
    'usfws-86-fr-54298',
    '88-fr-71644',
    'usfws-delistado-2023',
    'fleischer-2008',
    'paxton-2016',
    'usgs-malaria-2014',
    'civilbeat-mosquitos-2026',
    'hpr-aves-huracanes-2024',
    'kauai-now-2026-07',
    'maui-news-2026-08',
    'macaulay-ml6049',
    'oha-censo-2020'
  ]
}
