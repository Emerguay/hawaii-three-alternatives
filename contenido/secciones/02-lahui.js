// Seccion 2, lahui · racimo origin · rubrica: calidad general y coherencia con el formato (2,5)
// Esta seccion declara POR QUE un visor y POR QUE Hawaiʻi, y encadena los documentos.
// Texto visible en ingles. Claves e identificadores en espanol sin tildes.

export default {
  id: 'lahui',
  n: 2,
  moku: 'origin',
  isla: 'oahu',
  estrato: 'wao akua',
  escena: 'cronologia',

  titulo: 'Lāhui',
  tituloEn: 'This is not a country, and that is where the argument starts',
  entradilla: 'Hawaiʻi is not a country because it stopped being one, and how it stopped is exactly what this unit studies.',
  rubrica: 'Overall quality and coherence with the chosen format',
  puntos: 2.5,
  minutos: 3,

  texto: [
    'First, the format, because the format is part of the argument. The exam’s list of accepted deliverables opens with **story map**, ahead of video, paper, reportage, podcast, travel guide, infographic and fairytale, and the example the professor gives is a storymap about Brazil built with Knightlab StoryMapJS [[brusarosco-examen]]. A viewer written by hand, no external library, no build step, nothing that can fail on 24 December, clears that bar rather than ducking under it. It also buys something a linear scrollytelling cannot: thirteen nodes in a cloud, entered in any order and left at will, so the reader assembles the argument instead of receiving it. A territory that was reorganised by someone else’s sequence is badly served by a single scroll.',
    'Second, why Hawaiʻi, including the awkward part. Hawaiʻi is already on slide 4, in a list of twenty-one *Countries already covered (last 3 years)*. We print that list rather than hide it. Two of the other entries, **Kurdistan** and **Puerto Rico**, are not sovereign states either, and the same deck suggests *Tuvalu (or other small islands)* under the heading *Countries (suggestions)* [[brusarosco-examen]]. We do not claim this amounts to prior approval: a list of what has been covered reads just as easily as a list of what is taken. The narrower claim is the one we will defend. The course’s own list shows that the working unit in this field is a territory and a decision about it, not a seat at the United Nations, and if that is true, then a place whose sovereignty is formally contested is not a worse case than a member state. It is a sharper one.',
    'Third, the documentary chain, and this is where the viewer does something a page of prose cannot. Public Law 103-150 records that *from 1826 until 1893, the United States recognized the independence of the Kingdom of Hawaii*, and lists treaties and conventions of 1826, 1842, 1849, 1875 and 1887 [[pl-103-150]]. On 17 January 1893 the Kingdom was overthrown; the same statute quotes Queen Liliʻuokalani, *I yield to the superior force of the United States of America whose Minister Plenipotentiary, His Excellency John L. Stevens, has caused United States troops to be landed at Honolulu*, and calls the act an *illegal overthrow*. Annexation followed in 1898, but not by treaty: McKinley sent the treaty to the Senate on 16 June 1897 and the Senate adjourned on 24 July without acting on it. What passed instead was the **Newlands Resolution**, an ordinary joint resolution needing only a simple majority: House 290–91 on 15 June 1898, Senate 42–21 on 6 July, signed the next day [[house-history-hawaii]]. Statehood came on 21 August 1959 [[history-estadidad-1959]].',
    'Fourth, where each sentence sits, which is the whole thesis. In 1993 Congress apologised: Section 1(3) of Public Law 103-150, operative text under the heading *SECTION 1. ACKNOWLEDGMENT AND APOLOGY*, apologises for the overthrow *with the participation of agents and citizens of the United States* [[pl-103-150]]. The sentence everyone quotes, that the Hawaiian people *never directly relinquished their claims to their inherent sovereignty as a people or over their national lands to the United States, either through their monarchy or through a plebiscite or referendum*, is not in that operative text. It is a whereas clause. In 2009 the Supreme Court used exactly that: in *Hawaii v. Office of Hawaiian Affairs* it held that such clauses *lack operative legal effect* [[hawaii-v-oha-2009]]. Section 3 is blunter still: *Nothing in this Joint Resolution is intended to serve as a settlement of any claims against the United States*. Congress wrote the recognition in the part that does not bind, and wrote the disclaimer in the part that does. That gap between acknowledging and owing is why this cloud is organised as **dispossession, damage and refuge** instead of as a chronology: a timeline would imply that the last date settled something.',
    'Fifth, what we could not verify, said out loud rather than smoothed over. We could not confirm what the 1959 plebiscite ballot actually offered, nor the reported seventeen-to-one margin, nor United Nations General Assembly resolution 1469 (XIV) of December 1959; the documents were behind dead or blocked links. The claim we would most like to make here, that independence and free association were never on the ballot, is therefore absent from this viewer, and the gap is drawn where the claim would have gone. Every node in the chain below carries two labels that most storymaps omit: **where the sentence is written** in its document, and **how confident we are**. A viewer that shows its own confidence is making a methodological argument, and in a unit on alternatives to development, who gets to produce authoritative knowledge is not a side issue.'
  ],

  destacado: {
    cita: 'Nothing in this Joint Resolution is intended to serve as a settlement of any claims against the United States.',
    atribucion: 'Public Law 103-150, Section 3 (Disclaimer), 23 November 1993'
  },

  // Las 2-3 cifras que salen en la diapositiva 2 (indices en `cifras`).
  clave: [1, 4, 6],

  cifras: [
    { valor: '1826–1893', unidad: '', etiqueta: 'Period in which the United States recognized the independence of the Kingdom of Hawaii, as recorded in Public Law 103-150', fuente: 'pl-103-150', confianza: 'alta' },
    { valor: '17 Jan 1893', unidad: '', etiqueta: 'Overthrow of the Kingdom; called an illegal overthrow in Section 1(1)', fuente: 'pl-103-150', confianza: 'alta' },
    { valor: '290–91', unidad: 'votes', etiqueta: 'House of Representatives passes the Newlands Resolution, 15 June 1898', fuente: 'house-history-hawaii', confianza: 'alta' },
    { valor: '42–21', unidad: 'votes', etiqueta: 'Senate passes the Newlands Resolution, 6 July 1898', fuente: 'house-history-hawaii', confianza: 'alta' },
    { valor: '7 July 1898', unidad: '', etiqueta: 'Newlands Resolution signed: a joint resolution, not a ratified treaty', fuente: 'house-history-hawaii', confianza: 'alta' },
    { valor: '21 Aug 1959', unidad: '', etiqueta: 'Admitted as the 50th state, by proclamation signed by President Eisenhower', fuente: 'history-estadidad-1959', confianza: 'media' },
    { valor: '23 Nov 1993', unidad: '', etiqueta: 'Public Law 103-150, 107 Stat. 1510, the Apology Resolution', fuente: 'pl-103-150', confianza: 'alta' },
    { valor: '21', unidad: 'territories', etiqueta: 'Entries on the exam slide listing countries already covered in the last three years; three of them are not sovereign states', fuente: 'brusarosco-examen', confianza: 'alta' }
  ],

  escenaDatos: {
    // --- PANEL A: por que este formato. Se lee de la propia consigna.
    formato: {
      titulo: 'Why a viewer',
      formatosAdmitidos: [
        'Story map',
        'Video (max 30 min)',
        'Scientific paper (max 15 pp)',
        'Reportage (max 15 pp)',
        'Podcast (max 30 min)',
        'Travel guide',
        'Infographic',
        'Fairytale',
        'Other, to be previously discussed with the professor'
      ],
      primero: 'Story map',
      ejemploDelProfesor: 'A storymap about Brazil, made with Knightlab StoryMapJS',
      notaEjemplo: 'The example is named on the slide. We did not test whether its link still loads.',
      nuestroArgumento: 'Thirteen nodes in a cloud, entered in any order and left at will. No library, no build step, nothing external that can fail on the delivery date.',
      fuente: 'brusarosco-examen',
      confianza: 'alta'
    },

    // --- PANEL B: las 21 fichas. Se muestran las dos lecturas, no solo la que conviene.
    fichas: {
      titulo: 'Countries already covered (last 3 years)',
      lista: [
        'Albania', 'Bangladesh', 'Bolivia', 'Bosnia Herzegovina', 'Burkina Faso',
        'Brazil', 'Buthan', 'Chile', 'China', 'Costa Rica', 'Cuba', 'Ethiopia',
        'Hawaii', 'Jamaica', 'Kurdistan', 'Malaysia', 'Mexico', 'Perù',
        'Puerto Rico', 'Rwanda', 'Somalia'
      ],
      encendidas: ['Hawaii', 'Kurdistan', 'Puerto Rico'],
      pieEncendidas: 'None of the three is a sovereign state.',
      notaOrtografia: 'Spellings are reproduced exactly as the slide prints them, Buthan and Perù included. Hawaii appears there without the ʻokina; everywhere else in this viewer it is Hawaiʻi.',
      dobleLectura: {
        aFavor: 'The course has already worked on units that are not sovereign states, so the working object here is a territory and a decision about it.',
        enContra: 'The slide is headed with what has been covered, not with what has been approved. It can be read as a list of subjects already taken.',
        sugerenciaDeLaLamina: 'Tuvalu (or other small islands)',
        notaSugerencia: 'Listed under the heading Countries (suggestions), whose first item is One of the Countries you come from. An archipelago is explicitly invited.',
        nuestraPostura: 'We state both readings and rest the case on the narrow one.'
      },
      fuente: 'brusarosco-examen',
      confianza: 'alta'
    },

    // --- PANEL C: la linea de tiempo que cita sus propios documentos.
    // Cada nodo: texto literal + DONDE esta escrito + que peso juridico tiene ahi.
    cronologia: {
      titulo: 'Five documents, and where each sentence sits inside them',
      sellos: [
        { id: 'articulado', etiqueta: 'Operative text', nota: 'Binds.' },
        { id: 'considerando', etiqueta: 'Whereas clause', nota: 'Does not bind. The Supreme Court said so.' },
        { id: 'registro', etiqueta: 'Institutional record', nota: 'A date or a count, not a legal provision.' },
        { id: 'hueco', etiqueta: 'Not verified', nota: 'We could not open the document. The claim is withheld.' }
      ],
      nodos: [
        {
          id: 'reconocimiento',
          fecha: '1826–1893',
          titulo: 'A kingdom the United States recognized',
          literal: 'from 1826 until 1893, the United States recognized the independence of the Kingdom of Hawaii',
          donde: 'Public Law 103-150, preamble',
          sello: 'considerando',
          apoyo: 'The same preamble lists treaties and conventions of 1826, 1842, 1849, 1875 and 1887.',
          fuente: 'pl-103-150',
          confianza: 'alta'
        },
        {
          id: 'derrocamiento',
          fecha: '17 January 1893',
          titulo: 'The overthrow',
          literal: 'I yield to the superior force of the United States of America whose Minister Plenipotentiary, His Excellency John L. Stevens, has caused United States troops to be landed at Honolulu',
          atribucionLiteral: 'Queen Liliʻuokalani, quoted in the preamble of Public Law 103-150',
          donde: 'Public Law 103-150, preamble',
          sello: 'considerando',
          segundaCita: {
            literal: 'illegal overthrow',
            donde: 'Public Law 103-150, Section 1(1)',
            sello: 'articulado'
          },
          apoyo: 'The preamble describes John L. Stevens as the United States Minister assigned to the sovereign and independent Kingdom of Hawaii, who conspired with a small group of non-Hawaiian residents on 14 January 1893.',
          fuente: 'pl-103-150',
          confianza: 'alta'
        },
        {
          id: 'anexion',
          fecha: '7 July 1898',
          titulo: 'Annexed without a ratified treaty',
          literal: null,
          hechos: [
            'McKinley sent the annexation treaty to the Senate on 16 June 1897.',
            'The Senate adjourned on 24 July 1897 without acting on it.',
            'Newlands Resolution (H. Res. 259), introduced on 4 May 1898 by Representative Francis Newlands of Nevada; debated in the House from 11 to 14 June.',
            'House: 290 to 91, on 15 June 1898.',
            'Senate: 42 to 21, on 6 July 1898.',
            'Signed by the President the following day, 7 July 1898.',
            'Hawaiian Organic Act signed on 30 April 1900; Sanford Dole nominated territorial governor on 4 May 1900.'
          ],
          donde: 'U.S. House of Representatives, History, Art & Archives',
          sello: 'registro',
          instrumento: 'A joint resolution, carried by a simple majority in both chambers.',
          fuente: 'house-history-hawaii',
          confianza: 'alta'
        },
        {
          id: 'estadidad',
          fecha: '21 August 1959',
          titulo: 'The fiftieth state',
          literal: null,
          hechos: [
            'Admitted as the 50th state on 21 August 1959, by proclamation signed by President Eisenhower.'
          ],
          donde: 'Secondary source; we did not open the Admission Act itself.',
          sello: 'registro',
          hueco: {
            titulo: 'What we could not verify',
            puntos: [
              'What the 1959 plebiscite ballot offered. The claim that it listed only statehood or continued territorial status, with independence and free association absent, is not supported by any source we could open.',
              'The reported margin of roughly seventeen to one.',
              'United Nations General Assembly resolution 1469 (XIV) of December 1959. The document link returned 403.'
            ],
            regla: 'Draw the gap where the claim would have gone. Do not draw a ballot nobody on this team has seen.'
          },
          fuente: 'history-estadidad-1959',
          confianza: 'media'
        },
        {
          id: 'disculpa',
          fecha: '23 November 1993',
          titulo: 'An apology that returns nothing',
          literal: 'apologizes to Native Hawaiians on behalf of the people of the United States for the overthrow of the Kingdom of Hawaii on January 17, 1893 with the participation of agents and citizens of the United States, and the deprivation of the rights of Native Hawaiians to self-determination',
          donde: 'Public Law 103-150, Section 1(3), under the heading SECTION 1. ACKNOWLEDGMENT AND APOLOGY',
          sello: 'articulado',
          notaLiteral: 'The word active does not appear in the statute. Any version of this quotation that contains it is wrong.',
          citaDesplazada: {
            literal: 'never directly relinquished their claims to their inherent sovereignty as a people or over their national lands to the United States, either through their monarchy or through a plebiscite or referendum',
            donde: 'Public Law 103-150, preamble',
            sello: 'considerando',
            nota: 'This is the sentence the sovereignty argument rests on, and Congress put it where it does not bind.'
          },
          descargo: {
            literal: 'Nothing in this Joint Resolution is intended to serve as a settlement of any claims against the United States',
            donde: 'Public Law 103-150, Section 3, Disclaimer',
            sello: 'articulado'
          },
          historiaLegislativa: 'CONGRESSIONAL RECORD, Vol. 139 (1993): Oct. 27, considered and passed Senate. Nov. 15, considered and passed House.',
          notaHistoria: 'The roll-call counts are not in the enacted text, so this viewer prints none.',
          sentencia: {
            caso: 'Hawaii v. Office of Hawaiian Affairs, no. 07-1372',
            fecha: '31 March 2009',
            ponente: 'Justice Alito',
            fallo: 'Reversed and remanded',
            literal: 'lack operative legal effect',
            sobre: 'the whereas clauses of the Apology Resolution',
            matiz: 'The opinion calls Acknowledgement and Apology the only substantive section in one passage, while in Part III.A it speaks of two substantive provisions, counting Section 3. Do not print only substantive section without that qualification.',
            fuente: 'hawaii-v-oha-2009',
            confianza: 'alta'
          },
          fuente: 'pl-103-150',
          confianza: 'alta'
        }
      ],
      animacionClave: {
        nodo: 'disculpa',
        descripcion: 'The sovereignty sentence starts in the body of the document and slides outward until it lands under the label Whereas clause. The text moves to the place where it does not bind.',
        reducido: 'Draw it already in the margin, under the label, with a static connector back to the body.'
      }
    },

    // --- PANEL D: las dos votaciones de 1898.
    votacion1898: {
      titulo: 'Two recorded votes, and one that never happened',
      barras: [
        { id: 'camara', camara: 'House of Representatives', fecha: '15 June 1898', si: 290, no: 91, total: 381, color: '--isla-oahu' },
        { id: 'senado', camara: 'Senate', fecha: '6 July 1898', si: 42, no: 21, total: 63, color: '--isla-oahu' }
      ],
      instrumento: 'Joint resolution: a simple majority in both chambers.',
      umbral: {
        fraccion: 0.6667,
        etiqueta: 'Two thirds, the threshold a treaty must clear',
        regla: 'The Constitution requires two thirds of the senators present to ratify a treaty. A joint resolution requires only a simple majority.',
        dibujarComoLinea: true,
        avisoDiseno: 'Do not animate the bars failing to reach this line. Measured as a share of the votes cast, the House is at 290 of 381 and the Senate at 42 of 63, so both bars reach or sit exactly on two thirds. The honest claim is not that the threshold was missed: it is that the instrument requiring it was never put to a vote. Draw the line, draw the bars, and label the line as the test that was avoided.'
      },
      pie: 'The 1897 annexation treaty was never brought to a vote. The threshold was not missed; it was bypassed.',
      fuente: 'house-history-hawaii',
      confianza: 'alta'
    },

    tiraMetodo: {
      mostrar: true,
      capturado: '27 October 2026',
      nota: 'Every node carries where its sentence is written and how confident we are. Nodes marked Not verified stay empty on purpose.'
    }
  },

  enlaces: ['kai', 'mahele', 'konohiki', 'kuleana'],

  fuentes: [
    'brusarosco-examen',
    'pl-103-150',
    'hawaii-v-oha-2009',
    'house-history-hawaii',
    'history-estadidad-1959'
  ]
}
