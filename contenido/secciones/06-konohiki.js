// 06-konohiki.js, Seccion 6, racimo "dispossession".
// Rubrica: Development actors (3,0 de 3). Es la seccion que responde literalmente
// a la pregunta del examen, incluida la casilla que queda vacia y por que.
// ADVERTENCIA PARA LA ESCENA: el "peso" de cada vinculo es una codificacion
// cualitativa del grupo a partir de los expedientes citados. NO es una medicion.
// La leyenda tiene que decirlo. Ver escenaDatos.leyenda.
// ARCHIVO EN UTF-8. La ʻokina es U+02BB. No editar con PowerShell.

export default {
  id: 'konohiki',
  n: 6,
  moku: 'dispossession',
  isla: 'lanai',
  estrato: 'wao kanaka',
  escena: 'info-konohiki',          // antes: 'konohiki' (escena larga, sigue en el repo)

  titulo: 'Konohiki',
  tituloEn: 'Who set the agenda?',
  entradilla: 'The exam offers a list of suspects. One box is structurally empty here, and the emptiness is the finding.',
  rubrica: 'Development actors',
  puntos: 3,
  minutos: 3,

  texto: [
    'The question asks who sets the development agenda, and it offers a list: **government, the World Bank and the IMF, foreign transnational corporations, NGOs, and domestic interests**, landowners, industrialists, traders, workers, peasants. In Hawaiʻi one of those boxes is structurally empty, and that is not a gap in our research. There is **no IMF programme and no World Bank operation** because the archipelago is not a sovereign borrower: it issues no currency, keeps no balance of payments of its own, cannot contract sovereign debt and cannot sign a letter of intent. The discipline a Fund programme imposes elsewhere is imposed here by municipal bond ratings and by conditioned federal transfers. What conditionality does, three other hands do: **the owner of the land, the utility and the Pentagon**. This paragraph is our reasoning and not a quotation, and we label it as ours throughout the viewer [[tesis-grupo]].',

    'Government is first on the list, but here government is a landlord before it is a regulator. The state’s own economic department reports that the three branches of government hold **52.4 per cent** of the archipelago’s **4.102 million acres**: the state government **37.7 per cent**, the federal government **12.9**, including 16.0 per cent of Honolulu and 16.8 per cent of Hawaiʻi County, and the counties **0.9** [[dbedt-propiedad-2025]]. Facing them, **141 private entities with at least 1,000 acres each hold another 33.2 per cent**, some 1.363 million acres, and the entities holding 10,000 acres or more hold **80.1 per cent** of the state’s land [[dbedt-propiedad-2025]]. The 2017 landowner table gives them names: **Kamehameha Schools 363,244.5 acres**, **Pūlama Lānaʻi 89,075.1**, **Alexander & Baldwin 86,514.4**, the Department of Hawaiian Home Lands 198,896.0, The Nature Conservancy 13,357.6 [[databook-t607]]. The limit case is a whole island, and the sentence is the state’s rather than ours: *With the exception of just over 800 acres of government land, Lanai is entirely owned by entities controlled by a single investor, Larry Ellison* [[dbedt-propiedad-2025]]. Ellison bought about **98 per cent** of the island from Castle & Cooke in **June 2012**, at a reported 300 million dollars; the 2020 census counted **3,367 residents** on its 140.5 square miles [[ellison-lanai-2012]].',

    'Four state bodies hold the pens that matter, and each has a file. The **Land Use Commission**, nine appointees, four districts, every boundary petition above fifteen acres and everything inside Conservation [[luc-about]]. The **Commission on Water Resource Management**, which administers water as a public trust, and whose Nā Wai ʻEhā proceeding over the four streams of **Waiheʻe, Waiehu, ʻĪao and Waikapū** on Maui is the longest-running test of that trust; the official record we were able to open stops in 2008, so this viewer names the case and not the flows [[cwrm-nawaieha]]. The **Board of Land and Natural Resources**, which on **9 May 2025** rejected the US Army’s final environmental impact statement for continued use of state land at **Pōhakuloa**, where the Army sought to retain up to **22,750 acres** of a **65-year lease taken for one dollar that expires in 2029** [[nhlc-pohakuloa-2025]]; and which in **June 2025** rejected the Army’s statement for **three Oʻahu sites, Kahuku, Kawailoa-Poamoho and Mākua, on more than 6,000 acres** of lease also expiring in 2029 [[dlnr-nr25-94]]. Those are **two separate files** and we cite them separately, because merging them is the easiest mistake to catch. In **June 2026** the Senate Armed Services Committee wrote into the defence authorisation an instruction to negotiate renewal of about **20,000 acres at Pōhakuloa and 450 at Kahuku**, and to file a new statement [[hnn-ndaa-2026]]. A subnational board set a condition on the most powerful actor in the system, and the federal legislature answered it.',

    'Two agencies exist to return land and revenue to kānaka maoli, and both are kept short of means. The **Hawaiian Homes Commission Act** set aside roughly **200,000 acres** for homestead leases at one dollar a year to people of 50 per cent or more Hawaiian ancestry; Congress passed it on **9 July 1921**, and the delegate Jonah Kūhiō Kalanianaʻole had asked for a threshold of one thirty-second [[hhca-1921]]. The **Office of Hawaiian Affairs**, created by the 1978 constitutional convention and often called the fourth branch, is owed a pro rata share of ceded-land revenue: **Act 226 of 2022 raised the provisional annual payment from 15.1 to 21.5 million dollars** and added a one-off 64 million, while OHA maintains that the correct figure is **78.9 million a year**, twenty per cent of the trust’s gross revenue, and claims **638 million for 2012 to 2022** [[oha-plt]]. Two arms of the same state argue over the rent of confiscated land, and the mandate dates from 1920 and 1978 respectively.',

    'The foreign-corporation box fills twice, and the second filling is quieter than the first. After the Japanese decade came the funds: in **December 2018** Alexander & Baldwin sold about 41,000 acres of central Maui for **262 million dollars** to Mahi Pono, a joint venture that includes the **Public Sector Pension Investment Board of Canada** [[mauinews-mahipono-2018]]. An attempt to tax real estate investment trusts passed the legislature on **30 April 2019** and went to the governor with a deadline of 9 July; we could not open the veto message, so we say only that the bill did not become law [[ey-sb301-2019]]. **Workers** are the one domestic interest on the exam’s list with a continuous record of winning, and their power sits in no approval column: the ILWU organised the plantations and struck the sugar industry in **1946** with **28,000 sugar workers and their 47,000 family members** behind them, and followed it with a **171-day dock strike in 1949** [[ilwu-local142]]. Nobody files a petition on their behalf. They decide by withholding the thing the agenda runs on.',

    'The actor the list omits has changed outcomes rather than only opposing them. Bombing of **Kahoʻolawe** stopped in **1990**; Title X of the 1994 defence appropriations act, pressed by Senator Daniel K. Inouye, authorised the island’s return and **400 million dollars** for ordnance removal; the Navy conveyed the deed in **1994**; and when the project closed in **2004**, about **75 per cent of the surface had been cleared**, ten per cent of that, **2,647 acres**, also to four feet, leaving **25 per cent, 6,692 acres, uncleared** and unsafe for unescorted access [[kirc-history]]. NGOs here do not implement: they litigate, and they buy. One of them appears in the landowner table at 13,357.6 acres [[databook-t607]]. Finally, one case measures what accountability from the federal actor is worth. After the **Red Hill** fuel leaks a federal judge found the government liable under the Federal Tort Claims Act on **9 May 2025** and awarded **more than 680,000 dollars across 17 families**, between 5,000 and more than 104,000 dollars a person, against the 225,000 to 1.25 million per claimant their counsel had asked; another **7,500 claims** were pending, and the water system involved serves **90,000 people** [[hpr-red-hill-2025]]. Ninety thousand people, seventeen families, six hundred and eighty thousand dollars. That ratio is the answer to the question this section asks.'
  ],

  destacado: {
    cita: 'With the exception of just over 800 acres of government land, Lanai is entirely owned by entities controlled by a single investor, Larry Ellison.',
    atribucion: 'DBEDT, Hawaiʻi property ownership: its history and potential future implications, 28 February 2025. Spelling as printed in the source.'
  },

  // Las 2-3 cifras que salen en la diapositiva 2 (indices en `cifras`).
  clave: [0, 3, 6],

  cifras: [
    { valor: '52.4', unidad: '%', etiqueta: 'of the land held by the three branches of government; the state alone holds 37.7', fuente: 'dbedt-propiedad-2025', confianza: 'alta' },
    { valor: '141', unidad: 'private entities', etiqueta: 'with 1,000 acres or more hold 33.2 per cent of the land', fuente: 'dbedt-propiedad-2025', confianza: 'alta' },
    { valor: '99.0', unidad: '%', etiqueta: 'of Lānaʻi held by large private owners; just over 800 acres of the island is public', fuente: 'dbedt-propiedad-2025', confianza: 'alta' },
    { valor: '1', unidad: 'USD', etiqueta: 'the rent on the 65-year Pōhakuloa lease, which expires in 2029', fuente: 'nhlc-pohakuloa-2025', confianza: 'alta' },
    { valor: '21.5 / 78.9', unidad: 'million USD a year', etiqueta: 'what the state pays OHA, against what OHA says it is owed', fuente: 'oha-plt', confianza: 'alta' },
    { valor: '6,692', unidad: 'acres', etiqueta: 'of Kahoʻolawe still uncleared when the ordnance project closed in 2004', fuente: 'kirc-history', confianza: 'alta' },
    { valor: '0', unidad: 'IMF or World Bank operations', etiqueta: 'the empty box: no sovereign debt, no conditionality', fuente: 'tesis-grupo', confianza: 'alta' }
  ],

  escenaDatos: {
    // Actores a un lado, cuatro recursos al otro. Para cada par: quien propone,
    // quien aprueba, quien vigila. Al entrar, TODOS los vinculos parten de 'estado'
    // (que es lo que supone un lector europeo); al avanzar, se redibujan con su peso
    // real y el flujo mas grueso se desplaza a propietarios privados y al gasto federal.
    modo: 'actores-recursos',

    // ATENCION: OBLIGATORIO EN PANTALLA, JUNTO AL DIAGRAMA. No es decorativo.
    leyenda: {
      titulo: 'How to read this',
      texto: 'Ribbon weight is a qualitative coding by our group, read off the files cited in each cell. It is not a measurement and nothing here was counted. The cells, not the ribbons, are the evidence.',
      escala: [
        { peso: 3, rotulo: 'holds the decision' },
        { peso: 2, rotulo: 'shapes the decision' },
        { peso: 1, rotulo: 'has a mandate, little leverage' },
        { peso: 0, rotulo: 'does not apply' }
      ]
    },

    // AVISO AL INTEGRADOR · anadido el 27/10/2026 por el autor de
    // js/escenas/esc-konohiki.js. El contrato prohibe escribir texto visible
    // dentro de una escena, y la escena necesitaba rotulos de interfaz en
    // ingles que no existian en este objeto. Aqui solo hay ROTULOS: ni un
    // dato, ni una cifra, ni una afirmacion. Nada mas de escenaDatos se toco.
    // Nota de coherencia: el rotulo de la tercera casilla es "Who oversees";
    // textoAlternativo, escrito antes, dice "who watches". Si se unifica, que
    // sea en los dos sitios a la vez.
    rotulos: {
      celdas: [
        { clave: 'propone', rotulo: 'Who proposes' },
        { clave: 'aprueba', rotulo: 'Who approves' },
        { clave: 'vigila', rotulo: 'Who oversees' }
      ],
      expediente: 'The file',
      fuentes: 'Sources',
      categoria: 'Exam category',
      confianza: { titulo: 'Our confidence', alta: 'high', media: 'medium' },
      control: 'Redraw the diagram',
      diagrama: 'Actors and resources'
    },

    recursos: [
      { id: 'tierra', rotulo: 'Land', nota: '4.102 million acres. 52.4 per cent government, 33.2 per cent in 141 private hands of 1,000 acres or more.', fuentes: ['dbedt-propiedad-2025'] },
      { id: 'agua', rotulo: 'Water', nota: 'Administered as a public trust under the State Water Code of 1987.', fuentes: ['cwrm-nawaieha'] },
      { id: 'zonificacion', rotulo: 'Zoning', nota: 'Four districts since 1961; petitions above fifteen acres go to the commission.', fuentes: ['luc-about'] },
      { id: 'suelo-militar', rotulo: 'Military ground', nota: 'State land under federal lease, plus 12.9 per cent of the archipelago in federal title.', fuentes: ['dbedt-propiedad-2025', 'nhlc-pohakuloa-2025'] }
    ],

    actores: [
      { id: 'estado', rotulo: 'State of Hawaiʻi', categoriaExamen: 'government', resumen: 'Largest landowner: 37.7 per cent of the archipelago.', fuentes: ['dbedt-propiedad-2025'] },
      { id: 'legislatura', rotulo: 'State legislature', categoriaExamen: 'government', resumen: 'Writes the instruments the agencies then apply.', fuentes: ['oha-plt', 'greenfee-hawaii'] },
      { id: 'luc', rotulo: 'Land Use Commission', categoriaExamen: 'government', resumen: 'Nine appointees. Chapter 205, adopted 1961.', fuentes: ['luc-about'] },
      { id: 'cwrm', rotulo: 'Commission on Water Resource Management', categoriaExamen: 'government', resumen: 'Water as a public trust, State Water Code of 1987.', fuentes: ['cwrm-nawaieha'] },
      { id: 'blnr', rotulo: 'Board of Land and Natural Resources', categoriaExamen: 'government', resumen: 'Rejected two Army impact statements in 2025.', fuentes: ['nhlc-pohakuloa-2025', 'dlnr-nr25-94'] },
      { id: 'dhhl', rotulo: 'Department of Hawaiian Home Lands', categoriaExamen: 'government', resumen: 'Trust of roughly 200,000 acres since 1921.', fuentes: ['hhca-1921', 'databook-t607'] },
      { id: 'oha', rotulo: 'Office of Hawaiian Affairs', categoriaExamen: 'government', resumen: 'Constitutional mandate from 1978; paid a fraction of what it claims.', fuentes: ['oha-plt'] },
      { id: 'federal-dod', rotulo: 'United States Army and Department of Defense', categoriaExamen: 'government', resumen: '12.9 per cent of the land in federal title; leases at one dollar.', fuentes: ['dbedt-propiedad-2025', 'nhlc-pohakuloa-2025', 'hnn-ndaa-2026'] },
      { id: 'propietarios', rotulo: 'Large private landowners', categoriaExamen: 'domestic interests: landowners', resumen: '141 entities of 1,000 acres or more hold 33.2 per cent.', fuentes: ['dbedt-propiedad-2025'] },
      { id: 'kamehameha', rotulo: 'Kamehameha Schools', categoriaExamen: 'domestic interests: landowners', resumen: '363,244.5 acres: third owner of the archipelago, first in the private sector.', fuentes: ['databook-t607'] },
      { id: 'pulama-lanai', rotulo: 'Pūlama Lānaʻi', categoriaExamen: 'foreign and absentee capital', resumen: '89,075.1 acres: one island, one investor.', fuentes: ['databook-t607', 'ellison-lanai-2012'] },
      { id: 'mahi-pono', rotulo: 'Mahi Pono', categoriaExamen: 'foreign transnational corporations', resumen: 'Pomona Farming with a Canadian public pension board; 41,000 acres of central Maui since December 2018.', fuentes: ['mauinews-mahipono-2018'] },
      { id: 'capital-japones', rotulo: 'Japanese capital, 1985-1995', categoriaExamen: 'foreign transnational corporations', resumen: 'No less than 12 billion dollars in ten years.', fuentes: ['uhero-japon-1998'] },
      { id: 'reit', rotulo: 'Real estate investment trusts', categoriaExamen: 'foreign transnational corporations', resumen: 'An attempt to tax them passed the legislature in 2019 and did not become law.', fuentes: ['ey-sb301-2019'] },
      { id: 'sindicatos', rotulo: 'Unions', categoriaExamen: 'domestic interests: workers', resumen: 'The only actor on the list whose leverage is not in the approval column.', fuentes: ['ilwu-local142'] },
      { id: 'movimientos', rotulo: 'Kānaka maoli movements', categoriaExamen: 'not on the exam’s list', resumen: 'Recovered an island and rewrote the statute that governs it.', fuentes: ['kirc-history'] },
      { id: 'ong', rotulo: 'NGOs', categoriaExamen: 'NGOs', resumen: 'They do not implement here. They litigate, and they buy land.', fuentes: ['databook-t607'] }
    ],

    // Un vinculo por par actor-recurso documentado. Las tres casillas van SIEMPRE
    // en el mismo orden y con el mismo rotulo: propone / aprueba / vigila.
    vinculos: [
      {
        actor: 'luc', recurso: 'zonificacion', peso: 3,
        propone: 'A landowner or a county files a boundary amendment petition',
        aprueba: 'The nine commissioners, for any petition above fifteen acres and anything inside Conservation',
        vigila: 'The commission, through conditions attached to its own decisions; counties below the threshold',
        expediente: 'Chapter 205 of the Hawaiʻi Revised Statutes, adopted 1961. Four districts: Urban, Rural, Agricultural, Conservation',
        fuentes: ['luc-about'], confianza: 'alta'
      },
      {
        actor: 'cwrm', recurso: 'agua', peso: 3,
        propone: 'A diverter asking for water, or a community petitioning for instream flow standards',
        aprueba: 'The commission',
        vigila: 'The commission, and the courts when its decisions are challenged',
        expediente: 'State Water Code, 1987. Nā Wai ʻEhā: the four streams of Waiheʻe, Waiehu, ʻĪao and Waikapū, Maui. The official record we could open stops in 2008, so no flow figures appear here',
        fuentes: ['cwrm-nawaieha'], confianza: 'media'
      },
      {
        actor: 'blnr', recurso: 'suelo-militar', peso: 3,
        propone: 'The United States Army, applying to continue or acquire use of state land',
        aprueba: 'The Board of Land and Natural Resources',
        vigila: 'The board, through the sufficiency of the environmental impact statement',
        expediente: 'Pōhakuloa, 9 May 2025: statement rejected; the Army sought to retain up to 22,750 acres of a 65-year lease at one dollar, expiring 2029. Kahuku, Kawailoa-Poamoho and Mākua, June 2025: statement rejected on more than 6,000 acres of lease also expiring 2029. Two separate files',
        fuentes: ['nhlc-pohakuloa-2025', 'dlnr-nr25-94'], confianza: 'alta'
      },
      {
        actor: 'federal-dod', recurso: 'suelo-militar', peso: 3,
        propone: 'The Army and the Department of Defense',
        aprueba: 'Congress, in the annual defence authorisation',
        vigila: 'No state body once the ground is in federal title',
        expediente: 'June 2026: the Senate Armed Services Committee instructs the Army to negotiate renewal of about 20,000 acres at Pōhakuloa and 450 at Kahuku, and to file a new environmental impact statement',
        fuentes: ['hnn-ndaa-2026'], confianza: 'alta'
      },
      {
        actor: 'federal-dod', recurso: 'tierra', peso: 2,
        propone: 'Acquisition or lease renewal',
        aprueba: 'Congress; the state only where the title is still its own',
        vigila: 'The courts, after the damage. Red Hill: liability found on 9 May 2025, more than 680,000 dollars across 17 families, 7,500 claims pending, 90,000 people served by the water system',
        expediente: '12.9 per cent of the archipelago in federal title, including 16.0 per cent of Honolulu and 16.8 per cent of Hawaiʻi County',
        fuentes: ['dbedt-propiedad-2025', 'hpr-red-hill-2025'], confianza: 'alta'
      },
      {
        actor: 'estado', recurso: 'tierra', peso: 3,
        propone: 'The managing agency for each parcel',
        aprueba: 'The Board of Land and Natural Resources, for dispositions of public land',
        vigila: 'The legislature, by appropriation, and the courts',
        expediente: '37.7 per cent of 4.102 million acres. Table 6.07, 2017: 1,574,530.8 acres of state land in total, 1,375,634.9 excluding Hawaiian Home Lands',
        fuentes: ['dbedt-propiedad-2025', 'databook-t607'], confianza: 'alta'
      },
      {
        actor: 'legislatura', recurso: 'zonificacion', peso: 2,
        propone: 'Members, agencies and lobbies',
        aprueba: 'Both chambers, then the governor',
        vigila: 'Nobody between sessions',
        expediente: 'Chapter 205 of 1961; Act 226 of 2022 on the OHA payment; Act 96 of 2025, which established a state green fee. Of Act 96 we can document only that it exists',
        fuentes: ['luc-about', 'oha-plt', 'greenfee-hawaii'], confianza: 'media'
      },
      {
        actor: 'propietarios', recurso: 'tierra', peso: 3,
        propone: 'The owner, who decides what is even asked for',
        aprueba: 'The owner, inside the existing classification',
        vigila: 'No one, where no permit is required',
        expediente: '141 entities with 1,000 acres or more hold 33.2 per cent of the land, some 1.363 million acres; entities of 10,000 acres or more hold 80.1 per cent of the state’s land',
        fuentes: ['dbedt-propiedad-2025'], confianza: 'alta'
      },
      {
        actor: 'pulama-lanai', recurso: 'tierra', peso: 3,
        propone: 'The owner of the island, who also owns the water and sewer utilities',
        aprueba: 'The owner',
        vigila: 'The county and the state, on the fraction that needs a permit',
        expediente: '89,075.1 acres in the 2017 table. About 98 per cent of Lānaʻi bought from Castle & Cooke in June 2012 at a reported 300 million dollars; just over 800 acres of the island is public; 3,367 residents at the 2020 census',
        fuentes: ['databook-t607', 'ellison-lanai-2012', 'dbedt-propiedad-2025'], confianza: 'alta'
      },
      {
        actor: 'kamehameha', recurso: 'tierra', peso: 2,
        propone: 'The trust, as landowner and developer',
        aprueba: 'Its trustees, then the county for consents',
        vigila: 'The probate court and the beneficiaries',
        expediente: '363,244.5 acres: 297,008.6 on Hawaiʻi Island and 47,806.5 on Oʻahu. Third owner of the archipelago, first in the private sector. Financial figures are omitted here because we could not open the trust’s own reports',
        fuentes: ['databook-t607'], confianza: 'alta'
      },
      {
        actor: 'mahi-pono', recurso: 'tierra', peso: 2,
        propone: 'The joint venture, which decides the cropping plan',
        aprueba: 'The joint venture; the land stayed classified as agricultural',
        vigila: 'The water commission, over the streams the fields depend on',
        expediente: 'December 2018: about 41,000 acres of central Maui, 36,000 of them former cane, for 262 million dollars. Partners: Pomona Farming and the Public Sector Pension Investment Board of Canada',
        fuentes: ['mauinews-mahipono-2018'], confianza: 'alta'
      },
      {
        actor: 'capital-japones', recurso: 'tierra', peso: 2,
        propone: 'The buyer, with a currency advantage',
        aprueba: 'The seller',
        vigila: 'Nobody: no screening of foreign purchase existed',
        expediente: 'No less than 12 billion dollars between 1985 and 1995, against 850 million in the preceding ten years; nearly 5 billion net in 1989 alone; hotel rooms from 60,000 in 1985 to over 73,000 in 1992; two thirds of all upper-end rooms by the end of the decade',
        fuentes: ['uhero-japon-1998'], confianza: 'alta'
      },
      {
        actor: 'reit', recurso: 'tierra', peso: 1,
        propone: 'The trust, as owner of the building',
        aprueba: 'Its shareholders',
        vigila: 'The tax code, which the legislature tried and failed to change',
        expediente: 'A bill to suspend the dividends-paid deduction passed the legislature on 30 April 2019 and went to the governor with a deadline of 9 July. We could not open the veto message; it did not become law',
        fuentes: ['ey-sb301-2019'], confianza: 'media'
      },
      {
        actor: 'dhhl', recurso: 'tierra', peso: 1,
        propone: 'The department, within its own trust only',
        aprueba: 'The Hawaiian Homes Commission',
        vigila: 'The legislature, which funds it',
        expediente: 'Hawaiian Homes Commission Act, passed by Congress on 9 July 1921: roughly 200,000 acres for homestead leases at one dollar a year to people of 50 per cent or more Hawaiian ancestry. Jonah Kūhiō Kalanianaʻole had asked for one thirty-second. 198,896.0 acres in the 2017 table. Waiting-list figures are omitted because we could not verify them',
        fuentes: ['hhca-1921', 'databook-t607'], confianza: 'media'
      },
      {
        actor: 'oha', recurso: 'tierra', peso: 1,
        propone: 'The agency, by claim and by litigation',
        aprueba: 'Nothing: it holds a revenue right, not a veto',
        vigila: 'Its elected trustees, and the courts',
        expediente: 'Act 226 of 2022 raised the provisional annual payment from 15.1 to 21.5 million dollars and added a one-off 64 million. OHA maintains the correct figure is 78.9 million a year, twenty per cent of gross trust revenue, and claims 638 million for 2012 to 2022',
        fuentes: ['oha-plt'], confianza: 'alta'
      },
      {
        actor: 'sindicatos', recurso: 'tierra', peso: 1,
        propone: 'Nothing. The union is not a petitioner in any of these files',
        aprueba: 'Nothing',
        vigila: 'The workforce, by withholding it',
        expediente: '1946: the ILWU struck the sugar industry with 28,000 sugar workers and their 47,000 family members. 1949: a 171-day dock strike. Harry Kamoku organised the longshoremen on Hawaiʻi Island',
        nota: 'This is the cell that makes the matrix worth drawing: the one actor with a record of winning has no box in the approval column.',
        fuentes: ['ilwu-local142'], confianza: 'media'
      },
      {
        actor: 'movimientos', recurso: 'suelo-militar', peso: 2,
        propone: 'Occupation and litigation, from 1976',
        aprueba: 'Congress and the Navy, in 1990 and 1994',
        vigila: 'The reserve commission, and the ordnance still in the ground',
        expediente: 'Bombing halted in 1990. Title X of the 1994 defence appropriations act, pressed by Senator Daniel K. Inouye, authorised the return and 400 million dollars for ordnance removal. Deed conveyed in 1994. Project closed in 2004 with about 75 per cent of the surface cleared, ten per cent of that (2,647 acres) also to four feet, and 25 per cent (6,692 acres) uncleared',
        fuentes: ['kirc-history'], confianza: 'alta'
      },
      {
        actor: 'ong', recurso: 'tierra', peso: 1,
        propone: 'A complaint, or an offer to purchase',
        aprueba: 'Nothing; they are parties, not authorities',
        vigila: 'The courts, which is the whole of their leverage',
        expediente: 'The Nature Conservancy appears in the 2017 landowner table with 13,357.6 acres. Here NGOs litigate and own; they do not implement programmes',
        fuentes: ['databook-t607'], confianza: 'media'
      }
    ],

    // La casilla que queda vacia. Es la diapositiva de la seccion.
    ausente: {
      id: 'fmi',
      rotulo: 'World Bank / IMF',
      categoriaExamen: 'international financial institutions',
      veredicto: 'Does not apply',
      texto: 'Hawaiʻi is not a sovereign borrower. It issues no currency, keeps no balance of payments of its own, cannot contract sovereign debt and cannot sign a letter of intent. There was no programme, no conditionality and no adjustment document. The role is filled instead by the owner of the land, the utility and the Pentagon, and the fiscal discipline by bond ratings and conditioned federal transfers.',
      nota: 'This is our reasoning, not a source. We mark it as the group’s.',
      fuentes: ['tesis-grupo'],
      recursosVacios: ['tierra', 'agua', 'zonificacion', 'suelo-militar']
    },

    animacion: {
      estadoInicial: 'Every ribbon leaves the state government, which is what a European reader assumes.',
      estadoFinal: 'Ribbons redrawn from the files: the heaviest move to large private owners and to federal defence.',
      rotuloFinal: 'If the state is not the one deciding most, why does a community take a rulebook to the state?',
      nota: 'Con ctx.reducido, pintar directamente el estado final y no animar el trasvase.'
    },

    textoAlternativo: 'A diagram pairing seventeen actors with four resources: land, water, zoning and military ground. For each pair the viewer gives three fixed cells in the same order: who proposes, who approves, who watches. The heaviest links are the Land Use Commission over zoning, the water commission over water, the land board and the US Army over military ground, and large private owners over land: 141 entities of 1,000 acres or more hold 33.2 per cent of the archipelago, and on Lānaʻi a single investor holds about 99 per cent. The World Bank and IMF column is empty across all four resources, because Hawaiʻi has no sovereign debt. Unions appear with nothing in the approval column and a record of winning anyway.'
  },

  // Textos cortos de la infografia compacta (esc-info-konohiki.js, dic-2026).
  // Solo rotulos y frases de interfaz: ningun dato nuevo. Los datos salen de
  // escenaDatos.
  info: {
    titulo: 'Seventeen hands, four resources, one empty chair',
    lema: 'A reader expects the state to decide. Flip to the files: the heaviest ribbons move to private owners and federal defence, and the IMF chair stays empty.',
    modos: { supuesto: 'What a reader assumes', archivo: 'What the files show' },
    pista: 'Touch an actor, a ribbon or a resource to open its file.',
    hilos: [
      { id: 'pulama-lanai', rotulo: 'One island, one investor' },
      { id: 'fmi', rotulo: 'The empty chair' },
      { id: 'sindicatos', rotulo: 'Wins without a vote' }
    ],
    hilosTitulo: 'Follow a thread',
    grupos: {
      gobierno: 'Government',
      interno: 'Landowners',
      capital: 'Outside capital',
      otros: 'Workers, movements, NGOs',
      fmi: 'World Bank and IMF'
    },
    cortos: {
      estado: 'State of Hawaiʻi',
      legislatura: 'State legislature',
      luc: 'Land Use Commission',
      cwrm: 'Water commission',
      blnr: 'Land board',
      dhhl: 'Hawaiian Home Lands',
      oha: 'Office of Hawaiian Affairs',
      'federal-dod': 'US Army and DoD',
      propietarios: 'Large private owners',
      kamehameha: 'Kamehameha Schools',
      'pulama-lanai': 'Pūlama Lānaʻi',
      'mahi-pono': 'Mahi Pono',
      'capital-japones': 'Japanese capital',
      reit: 'Investment trusts',
      sindicatos: 'Unions',
      movimientos: 'Kānaka maoli movements',
      ong: 'NGOs'
    },
    pesados: 'The heaviest ribbons now leave',
    supuestoSale: 'Every ribbon leaves',
    recursoTitulo:'Who holds this resource',
    vacioCorto: 'does not apply',
    volver: 'Back to the reading',
    pie: 'The World Bank and IMF row is our reasoning, not a source. Ribbon weight is our coding, not a measurement.'
  },

  enlaces: ['mahele', 'wao-kanaka', 'wai', 'kahoolawe', 'molokai'],

  fuentes: [
    'dbedt-propiedad-2025',
    'databook-t607',
    'luc-about',
    'cwrm-nawaieha',
    'nhlc-pohakuloa-2025',
    'dlnr-nr25-94',
    'hnn-ndaa-2026',
    'hpr-red-hill-2025',
    'oha-plt',
    'hhca-1921',
    'ellison-lanai-2012',
    'mauinews-mahipono-2018',
    'uhero-japon-1998',
    'ey-sb301-2019',
    'ilwu-local142',
    'kirc-history',
    'greenfee-hawaii',
    'tesis-grupo'
  ],

  glosario: ['ahupuaʻa', 'ʻĪao', 'kānaka maoli', 'Kahoʻolawe', 'konohiki', 'Lānaʻi', 'Mākua', 'Nā Wai ʻEhā', 'Pōhakuloa', 'Pūlama Lānaʻi', 'Waiehu', 'Waiheʻe', 'Waikapū']
};
