/* Gelernt ist gelernt – Inhalte (UI-Texte + Infoebene)
 * Grundlage: "Motiondesign_Screen_Info_Text.pages" (2016), überarbeitet 12/2026.
 * Fakten-Updates: DAlzG Informationsblatt 1 (2024), Lancet Commission 2024,
 * EU-Zulassungen Lecanemab (04/2025) und Donanemab (09/2025), Reisberg (Retrogenese).
 * en: null  -> englische Fassung folgt, es wird die deutsche angezeigt.
 */
window.GIG = window.GIG || {};

GIG.ui = {
  de: {
    title: 'Gelernt ist gelernt?',
    subtitle: 'Ein Leben in einem Luftballon. Vom ersten Gedanken bis zum Vergessen.',
    scroll: 'Scrollen, um zu leben',
    knowledge: 'Wissen',
    readMore: 'Mehr lesen',
    readLess: 'Weniger',
    source: 'Quelle',
    sound: 'Ton',
    soundOn: 'Ton an',
    soundOff: 'Ton aus',
    lang: 'EN',
    langLabel: 'Switch to English',
    learned: 'Gelerntes',
    age: 'Alter',
    chapter: 'Kapitel',
    mirror: 'Gespiegelt',
    tapHint: 'Tippe auf Dinge im Raum',
    prototypeEndTitle: 'Fortsetzung folgt …',
    prototypeEndText: 'Dies ist der Prototyp mit den ersten vier Lebensstationen. Kindergarten, Schule, Jugend, Erwachsenenleben und das Verlernen folgen im nächsten Schritt.',
    backToTop: 'Noch einmal von vorn',
    enFallback: '',
    close: 'Schließen'
  },
  en: {
    title: 'Learned is learned?',
    subtitle: 'A life inside a balloon. From the first thought to forgetting.',
    scroll: 'Scroll to live',
    knowledge: 'Knowledge',
    readMore: 'Read more',
    readLess: 'Less',
    source: 'Source',
    sound: 'Sound',
    soundOn: 'Sound on',
    soundOff: 'Sound off',
    lang: 'DE',
    langLabel: 'Auf Deutsch umschalten',
    learned: 'Learned',
    age: 'Age',
    chapter: 'Chapter',
    mirror: 'Mirrored',
    tapHint: 'Tap things in the room',
    prototypeEndTitle: 'To be continued …',
    prototypeEndText: 'This prototype covers the first four stages of life. Kindergarten, school, youth, adult life and unlearning follow in the next step.',
    backToTop: 'Start again',
    enFallback: 'English version coming soon – showing German text.',
    close: 'Close'
  }
};

/* Kapitel in Lebensreihenfolge. phase: lernen | leben | verlernen
 * Die ersten vier sind im Prototyp spielbar, die übrigen sind redaktionell vorbereitet. */
GIG.chapters = [
  {
    id: 'geburt', phase: 'lernen',
    title: { de: 'Geburt', en: 'Birth' },
    age: { de: '0 Jahre', en: 'Age 0' },
    infos: [
      {
        id: 'hoeren', icon: 'ear',
        title: { de: 'Hören', en: 'Hearing' },
        short: {
          de: 'Das Ohr ist schon vor der Geburt fertig. Hören verstehen lernt das Gehirn aber erst danach.',
          en: 'The ear is complete before birth. Making sense of sound is learned afterwards.'
        },
        body: {
          de: 'Das Gehör ist bei der Geburt organisch fertig ausgebildet. In den ersten drei Lebensjahren – einer besonders „sensiblen Phase“ – lernt das Gehirn, Geräusche und Stimmen zu unterscheiden und ihnen Bedeutung zu geben. Voll ausgereift ist das Hören erst mit etwa fünf, sechs Jahren. Deshalb wird in Deutschland seit 2009 bei jedem Neugeborenen ein Hörscreening gemacht.',
          en: 'The ear is fully formed at birth. During the first three years – a particularly “sensitive period” – the brain learns to tell sounds and voices apart and to give them meaning. Hearing only fully matures around the age of five or six. That is why every newborn in Germany has received a hearing screening since 2009.'
        },
        mirror: 'hoeren-alt',
        sources: [
          { label: 'kindergesundheit-info.de (BIÖG) – Hörvermögen', url: 'https://www.kindergesundheit-info.de/themen/entwicklung/entwicklungsschritte/hoervermoegen/' },
          { label: 'G-BA – Neugeborenen-Hörscreening', url: 'https://www.g-ba.de/presse/pressemitteilungen-meldungen/244/' }
        ]
      },
      {
        id: 'sehen', icon: 'eye',
        title: { de: 'Sehen', en: 'Seeing' },
        short: {
          de: 'Neugeborene sehen noch unscharf, vor allem hell und dunkel. Mit einem Jahr haben sie schon die Hälfte der Sehschärfe eines Erwachsenen.',
          en: 'Newborns see blurrily, mostly light and dark. By their first birthday they already have half of an adult’s visual acuity.'
        },
        body: {
          de: 'Mit drei, vier Monaten erkennt ein Baby weiter entfernte Dinge und beginnt, nach ihnen zu greifen. Ab etwa sieben Monaten streckt es sich gezielt nach Gegenständen außer Reichweite. Rund 90 Prozent unserer Sinneseindrücke nehmen wir über die Augen auf. Räumliches Sehen ist mit etwa neun Jahren ausgereift, das volle Gesichtsfeld erst mit zehn bis zwölf.',
          en: 'At three to four months a baby notices things further away and starts reaching for them. From about seven months it deliberately stretches towards objects out of reach. Around 90 percent of our sensory impressions come through the eyes. Depth perception matures at about nine, the full field of vision only at ten to twelve.'
        },
        mirror: 'orientierung',
        sources: [{ label: 'kindergesundheit-info.de – Sehvermögen', url: 'https://www.kindergesundheit-info.de/themen/entwicklung/entwicklungsschritte/sehvermoegen/' }]
      },
      {
        id: 'gehirn', icon: 'spark',
        title: { de: 'Die ersten Gedanken', en: 'The first thoughts' },
        short: {
          de: 'In keiner Lebensphase knüpft das Gehirn so viele neue Verbindungen wie in den ersten Jahren.',
          en: 'At no other time does the brain form as many new connections as in the first years.'
        },
        body: {
          de: 'Jede Stimme, jedes Gesicht, jede Berührung hinterlässt Spuren. Verbindungen, die oft genutzt werden, werden stärker, ungenutzte werden wieder abgebaut. Die gute Nachricht: Neue Verbindungen können ein Leben lang entstehen.',
          en: 'Every voice, every face, every touch leaves a trace. Connections that are used often grow stronger, unused ones are pruned. The good news: new connections can form throughout life.'
        },
        sources: [{ label: 'Center on the Developing Child, Harvard University', url: 'https://developingchild.harvard.edu/fast-facts/the-early-years-are-the-most-active-period-for-establishing-neural-connections-but-new-connections-can-form-throughout-life' }]
      }
    ]
  },
  {
    id: 'kinderzimmer', phase: 'lernen',
    title: { de: 'Kinderzimmer', en: 'Nursery' },
    age: { de: '1 Jahr', en: 'Age 1' },
    infos: [
      {
        id: 'gefuehle', icon: 'heart',
        title: { de: 'Gefühle', en: 'Emotions' },
        short: {
          de: 'Die emotionalen Grundfertigkeiten entwickeln Kinder schon bis zum Schulalter.',
          en: 'Children develop the basic emotional skills before they start school.'
        },
        body: {
          de: 'Anders als das Laufenlernen zieht sich die emotionale Entwicklung durch die ganze Kindheit. Bis zum Schulalter lernen Kinder, sich ihrer Gefühle bewusst zu werden, sie mit Mimik und Sprache auszudrücken, sie nach und nach selbst zu regulieren und die Gefühle anderer zu erkennen.',
          en: 'Unlike learning to walk, emotional development runs through all of childhood. By school age children learn to become aware of their feelings, to express them with face and words, to gradually regulate them and to recognise the feelings of others.'
        },
        mirror: 'gefuehle-bleiben',
        sources: [{ label: 'kindergesundheit-info.de – Emotionale Entwicklung', url: 'https://www.kindergesundheit-info.de/themen/entwicklung/entwicklungsschritte/emotionale-entwicklung/' }]
      },
      {
        id: 'denken', icon: 'spark',
        title: { de: 'Denken', en: 'Thinking' },
        short: {
          de: 'Ein- und ausräumen, stapeln, sortieren: Im zweiten Lebensjahr entsteht räumliches Denken.',
          en: 'Filling, emptying, stacking, sorting: spatial thinking emerges in the second year.'
        },
        body: {
          de: 'Gegen Ende des zweiten Lebensjahres hat ein Kind eine stabile innere Vorstellung von Dingen: Was nicht da ist, kann es sich denken. Ein Stöckchen wird zum Löffel, ein Karton zum Schiff. Denken ist eng mit Bewegung, Wahrnehmung und Sprache verknüpft – und bis ein Kind „erwachsen“ denkt, ist es noch ein langer Weg.',
          en: 'By the end of the second year a child holds a stable inner picture of things: what is not there can be imagined. A stick becomes a spoon, a box becomes a ship. Thinking is closely tied to movement, perception and language – and thinking like an adult is still a long way off.'
        },
        sources: [{ label: 'kindergesundheit-info.de – Geistige Entwicklung', url: 'https://www.kindergesundheit-info.de/themen/entwicklung/entwicklungsschritte/geistige-entwicklung/' }]
      },
      {
        id: 'sprechen', icon: 'speech',
        title: { de: 'Sprechen', en: 'Speaking' },
        short: {
          de: 'Die meisten Kinder sprechen zwischen ein und anderthalb Jahren ihre ersten Wörter – meist „Mama“ oder „Papa“.',
          en: 'Most children say their first words between twelve and eighteen months – usually “Mama” or “Papa”.'
        },
        body: {
          de: 'Das Kind lernt ständig neue Wörter und bildet erste einfache Sätze. Danach werden die Sätze länger, die Aussprache klarer, und abstrakte Begriffe wie „morgen“ oder Farbwörter kommen dazu.',
          en: 'The child keeps picking up new words and forms first simple sentences. Then sentences get longer, pronunciation clearer, and abstract words like “tomorrow” or colours appear.'
        },
        mirror: 'gespraeche',
        sources: [{ label: 'kindergesundheit-info.de – Sprachentwicklung', url: 'https://www.kindergesundheit-info.de/themen/entwicklung/entwicklungsschritte/sprachentwicklung/' }]
      }
    ]
  },
  {
    id: 'bad', phase: 'lernen',
    title: { de: 'Badezimmer', en: 'Bathroom' },
    age: { de: '2 Jahre', en: 'Age 2' },
    infos: [
      {
        id: 'trocken', icon: 'drop',
        title: { de: 'Trocken werden', en: 'Potty training' },
        short: {
          de: 'Trocken- und Sauberwerden lässt sich nicht erzwingen. Es ist vor allem eine Frage der Reifung.',
          en: 'Becoming dry cannot be forced. It is mostly a matter of maturing.'
        },
        body: {
          de: 'Wann Blase und Darm kontrolliert werden, ist von Kind zu Kind sehr verschieden. Manche sind mit drei Jahren tags und nachts trocken, andere brauchen nachts noch mit sechs oder mehr Jahren eine Windel. Solange das Kind nicht darunter leidet, ist das meist kein Problem.',
          en: 'When bladder and bowel control arrives differs a lot between children. Some are dry day and night at three, others still need a nappy at night at six or older. As long as the child does not suffer, it is usually no problem.'
        },
        mirror: 'kontrolle',
        sources: [{ label: 'kindergesundheit-info.de – Trocken und sauber werden', url: 'https://www.kindergesundheit-info.de/themen/entwicklung/entwicklungsschritte/trocken-und-sauberwerden/' }]
      },
      {
        id: 'koerper', icon: 'body',
        title: { de: 'Den eigenen Körper entdecken', en: 'Discovering one’s body' },
        short: {
          de: 'Mit etwa zwei Jahren begreifen Kinder allmählich, ob sie Mädchen oder Junge sind – und fragen bald nach den Unterschieden.',
          en: 'Around the age of two children start to grasp whether they are a girl or a boy – and soon ask about the differences.'
        },
        body: {
          de: 'Kinder erkunden ihren ganzen Körper, auch die Geschlechtsteile. Das ist normal und gesund. Mit etwa drei Jahren verstehen sie, wenn man ihnen erklärt, dass manche Orte und Situationen dafür nicht passen. Fachleute empfehlen, Körperteile von Anfang an altersgerecht und ohne Scham beim Namen zu nennen.',
          en: 'Children explore their entire body, including their genitals. This is normal and healthy. From about three they understand when told that some places and situations are not suitable. Experts recommend naming body parts plainly and without shame from the start.'
        },
        sources: [{ label: 'kindergesundheit-info.de (BIÖG) – Sexualentwicklung', url: 'https://www.kindergesundheit-info.de/themen/entwicklung/entwicklungsschritte/sexualentwicklung/' }]
      }
    ]
  },
  {
    id: 'spielplatz', phase: 'lernen',
    title: { de: 'Spielplatz', en: 'Playground' },
    age: { de: '3 Jahre', en: 'Age 3' },
    infos: [
      {
        id: 'miteinander', icon: 'people',
        title: { de: 'Miteinander', en: 'Getting along' },
        short: {
          de: 'Teilen, abwechseln, sich wieder vertragen: Soziale Kompetenz lernt man nicht allein.',
          en: 'Sharing, taking turns, making up again: social skills are not learned alone.'
        },
        body: {
          de: 'Mit etwa drei Jahren knüpfen Kinder selbstständig Kontakte und schließen erste Freundschaften. Gegen Ende des vierten Lebensjahres können sie sich erstmals vorstellen, dass andere anders fühlen und denken als sie selbst. Aus der Ichbezogenheit wird Interesse am Gegenüber – die Grundlage für Mitgefühl und Zusammenarbeit.',
          en: 'Around three, children make contact on their own and form first friendships. Towards the end of their fourth year they can imagine for the first time that others feel and think differently from them. Self-centredness turns into interest in others – the basis for empathy and cooperation.'
        },
        sources: [
          { label: 'kindergesundheit-info.de (BIÖG) – Soziale Entwicklung', url: 'https://www.kindergesundheit-info.de/themen/entwicklung/entwicklungsschritte/soziale-entwicklung/' },
          { label: 'Wikipedia – Soziale Kompetenz', url: 'https://de.wikipedia.org/wiki/Soziale_Kompetenz' }
        ]
      },
      {
        id: 'bewegung', icon: 'body',
        title: { de: 'Das bin ich, das kann ich', en: 'This is me, this is what I can do' },
        short: {
          de: 'Beim Klettern, Balancieren und Toben finden Kinder ihre Möglichkeiten und Grenzen heraus – und gewinnen Selbstvertrauen.',
          en: 'Climbing, balancing and romping, children discover what they can and cannot do – and gain self-confidence.'
        },
        body: {
          de: 'Kinder lernen ihren Körper zu beherrschen, indem sie ihn benutzen: laufen, rennen, klettern, schaukeln. So wächst Sicherheit – im Körper und im Selbstbild. Bewegung wirkt ein Leben lang: Bewegungsmangel gehört zu den 14 beeinflussbaren Risikofaktoren für Demenz.',
          en: 'Children learn to master their bodies by using them: walking, running, climbing, swinging. Confidence grows – in the body and in the self. Movement pays off for life: physical inactivity is one of the 14 modifiable risk factors for dementia.'
        },
        sources: [
          { label: 'kindergesundheit-info.de (BIÖG) – Motorische Entwicklung', url: 'https://www.kindergesundheit-info.de/themen/entwicklung/entwicklungsschritte/motorische-entwicklung/' },
          { label: 'Livingston et al., The Lancet 2024', url: 'https://doi.org/10.1016/S0140-6736(24)01296-0' }
        ]
      }
    ]
  },

  /* ---------- Ab hier redaktionell vorbereitet (noch nicht spielbar) ---------- */
  {
    id: 'kindergarten', phase: 'lernen',
    title: { de: 'Kindergarten', en: 'Kindergarten' }, age: { de: '4 Jahre', en: 'Age 4' },
    infos: [
      { id: 'selbststaendig', icon: 'spark', title: { de: 'Ich kann das schon allein', en: null },
        short: { de: 'Selbstständigkeit beginnt, wenn ein Kind zum ersten Mal bewusst „ich“ sagt.', en: null },
        body: { de: 'Tisch decken, aufräumen, Schuhe binden: Selbstständigkeit stellt sich nicht in einem bestimmten Alter ein, sondern ist das Ergebnis unzähliger kleiner Schritte. Sie stärkt zugleich das Selbstwertgefühl.', en: null },
        sources: [] },
      { id: 'konzentration', icon: 'eye', title: { de: 'Konzentration', en: null },
        short: { de: 'Sechsjährige können sich im Schnitt etwa 20 Minuten am Stück konzentrieren.', en: null },
        body: { de: 'Konzentration wächst mit dem Alter – und mit der Veranlagung. Was bei Dreijährigen wie Unaufmerksamkeit wirkt, ist meist völlig normal.', en: null },
        sources: [] },
      { id: 'feinmotorik', icon: 'hand', title: { de: 'Feinmotorik', en: null },
        short: { de: 'Schneiden, kleben, malen: kleine Bewegungen bereiten aufs Schreiben vor.', en: null },
        body: { de: 'Feinmotorik umfasst alle filigranen Bewegungen – Stift halten, Knöpfe schließen, sogar die Mundbewegungen beim Sprechen. Spätestens in der Schule wird sie gebraucht.', en: null },
        mirror: 'alltag', sources: [] },
      { id: 'kreativ', icon: 'spark', title: { de: 'Kreativität', en: null },
        short: { de: 'Kinder müssen nicht lernen, kreativ zu sein. Sie sind es von selbst.', en: null },
        body: { de: 'Weil sie vieles noch nicht wissen und nicht an Konventionen gebunden sind, finden Kinder oft ausgefallene Lösungen. Beim Basteln lernen sie nebenbei, zu planen und Ideen umzusetzen.', en: null },
        sources: [] }
    ]
  },
  {
    id: 'schule', phase: 'lernen',
    title: { de: 'Schule', en: 'School' }, age: { de: '7 Jahre', en: 'Age 7' },
    infos: [
      { id: 'team', icon: 'people', title: { de: 'Teamfähigkeit', en: null },
        short: { de: 'Gemeinsam ein Ziel erreichen, Meinungsverschiedenheiten aushalten, sich gegenseitig unterstützen.', en: null },
        body: { de: 'Im Sportunterricht, bei Gruppenarbeiten und auf dem Pausenhof lernen Kinder, Stärken und Schwächen in der Gruppe einzuschätzen und Konflikte konstruktiv zu lösen.', en: null }, sources: [] },
      { id: 'autoritaet', icon: 'speech', title: { de: 'Umgang mit Autorität', en: null },
        short: { de: 'Plötzlich steht jemand vorn, der Noten gibt.', en: null },
        body: { de: 'Wie man mit Lehrkräften – und später mit Vorgesetzten – umgeht, lernen Kinder in der Schule. Auch Bewertung ist für viele neu.', en: null }, sources: [] },
      { id: 'toleranz', icon: 'heart', title: { de: 'Toleranz', en: null },
        short: { de: '„Tolerieren“ hieß ursprünglich „erdulden“. Heute geht es um echtes Miteinander.', en: null },
        body: { de: 'In Kitas und Schulen ist Vielfalt der Normalfall – selbstverständlich ist der respektvolle Umgang damit aber nicht. Er wird hier eingeübt.', en: null }, sources: [] },
      { id: 'enttaeuschung', icon: 'drop', title: { de: 'Mit Enttäuschungen umgehen', en: null },
        short: { de: 'Sieg und Niederlage ziehen sich als roter Faden durchs Leben.', en: null },
        body: { de: 'Schon kleine Kinder entwickeln Strategien, um Enttäuschungen zu verarbeiten. Eltern sind dabei die Psychologen des Alltags.', en: null }, sources: [] }
    ]
  },
  {
    id: 'wandertag', phase: 'lernen',
    title: { de: 'Wandertag', en: 'School trip' }, age: { de: '10 Jahre', en: 'Age 10' },
    infos: [
      { id: 'umwelt', icon: 'eye', title: { de: 'Die Welt erkunden', en: null },
        short: { de: 'Der Ausflug ist kein freier Tag – die Umwelt will erobert werden.', en: null },
        body: { de: 'Blätter sammeln, Tiere beschreiben, Wege finden: Kinder lernen, sich in unbekannter Umgebung zu orientieren und sich in ihr sicher zu fühlen.', en: null },
        mirror: 'orientierung', sources: [] }
    ]
  },
  {
    id: 'jugendzimmer', phase: 'lernen',
    title: { de: 'Jugendzimmer', en: 'Teenage room' }, age: { de: '15 Jahre', en: 'Age 15' },
    infos: [
      { id: 'pubertaet', icon: 'body', title: { de: 'Wer bin ich?', en: null },
        short: { de: 'Die Pubertät ist die Brücke zwischen Kindheit und Erwachsensein.', en: null },
        body: { de: 'Körperliche Veränderungen, neue Gefühle, Grenzen austesten: Das Gefühlsleben schwankt zwischen himmelhoch jauchzend und zu Tode betrübt. Das Gehirn baut sich dabei kräftig um – der vordere Stirnlappen, zuständig für Planung und Impulskontrolle, reift erst Mitte zwanzig aus.', en: null }, sources: [] },
      { id: 'vorbilder', icon: 'people', title: { de: 'Vorbilder', en: null },
        short: { de: 'Jugendliche suchen Orientierung – im Positiven wie im Negativen.', en: null },
        body: { de: 'Vorbilder helfen, sich zurechtzufinden und eigene Werte zu entwickeln. Heute kommen sie oft aus sozialen Medien statt vom Poster an der Wand.', en: null }, sources: [] }
    ]
  },
  {
    id: 'studibude', phase: 'leben',
    title: { de: 'Erste eigene Wohnung', en: 'First flat' }, age: { de: '20 Jahre', en: 'Age 20' },
    infos: [
      { id: 'auszug', icon: 'spark', title: { de: 'Auszug', en: null },
        short: { de: 'Der Wunsch nach Freiheit ist meist schon lange da – jetzt wird es ernst.', en: null },
        body: { de: 'Ob man regelmäßig zur Uni geht, was man einkauft und ob der WG-Putzplan eingehalten wird, liegt plötzlich in der eigenen Hand. Hier reißt sich der Ballon los.', en: null }, sources: [] },
      { id: 'geld', icon: 'drop', title: { de: 'Mit Geld umgehen', en: null },
        short: { de: 'Am Monatsende reicht es nur noch für Ketchup und Toast?', en: null },
        body: { de: 'Rechnungen, Miete, Rundfunkbeitrag: Wer auszieht, lernt schnell, was Geldnot bedeutet – und wägt ab, ob der Urlaub wirklich drin ist.', en: null }, sources: [] },
      { id: 'kompromiss', icon: 'speech', title: { de: 'Kompromisse', en: null },
        short: { de: 'Noch zwei Wochen bis zur Klausur. Das Handy vibriert: „Heute Party!“ Was tun?', en: null },
        body: { de: 'Abwägen zwischen Jetzt und Später ist eine Kompetenz, die man mit der Zeit entwickelt – manchmal auch erst nach der verpatzten Klausur.', en: null }, sources: [] },
      { id: 'organisation', icon: 'eye', title: { de: 'Organisation', en: null },
        short: { de: 'Uni, Job, Freundschaften – alles will gepflegt werden.', en: null },
        body: { de: 'Termine, Fristen, Einkäufe: Die eigene Wohnung ist ein Trainingslager für Organisationsfähigkeit.', en: null }, sources: [] }
    ]
  },
  {
    id: 'abschluss', phase: 'leben',
    title: { de: 'Abschluss', en: 'Graduation' }, age: { de: '25 Jahre', en: 'Age 25' },
    infos: [
      { id: 'abschluss-info', icon: 'spark', title: { de: 'Geschafft!', en: null },
        short: { de: 'Der Ballon ist so voll wie nie.', en: null },
        body: { de: 'Bildung ist mehr als ein Zeugnis: Wer viel und lange lernt, baut eine „kognitive Reserve“ auf. Sie kann helfen, Schäden im Gehirn länger auszugleichen. Geringe Bildung in der Kindheit ist einer der 14 beeinflussbaren Risikofaktoren für Demenz.', en: null },
        sources: [{ label: 'The Lancet Commission 2024', url: 'https://doi.org/10.1016/S0140-6736(24)01296-0' }] }
    ]
  },
  {
    id: 'familie', phase: 'leben',
    title: { de: 'Familie', en: 'Family' }, age: { de: '35 Jahre', en: 'Age 35' },
    infos: [
      { id: 'weitergeben', icon: 'heart', title: { de: 'Weitergeben', en: null },
        short: { de: 'Jetzt lernt man nicht nur – man lehrt.', en: null },
        body: { de: 'Beruf, Verantwortung, vielleicht eigene Kinder: Erwachsene wenden ihre Kompetenzen an, verfeinern sie in Weiterbildungen und geben sie an die nächste Generation weiter. Lebenslanges Lernen hält das Gehirn beweglich.', en: null }, sources: [] },
      { id: 'vorbeugen', icon: 'spark', title: { de: 'Fast die Hälfte ist beeinflussbar', en: null },
        short: { de: 'Rund 45 % aller Demenzfälle könnten verhindert oder hinausgezögert werden.', en: null },
        body: { de: 'Die Lancet-Kommission nennt 14 beeinflussbare Risikofaktoren – darunter unbehandelter Hörverlust, Bluthochdruck, hohes LDL-Cholesterin, Rauchen, Bewegungsmangel, Depression, soziale Isolation und unbehandelte Sehschwäche. Am meisten bewirkt man im mittleren Lebensalter.', en: null },
        sources: [{ label: 'The Lancet Commission 2024', url: 'https://doi.org/10.1016/S0140-6736(24)01296-0' }] }
    ]
  },
  {
    id: 'wohnzimmer', phase: 'verlernen',
    title: { de: 'Erste Lücken', en: 'First gaps' }, age: { de: '72 Jahre', en: 'Age 72' },
    infos: [
      { id: 'gespraeche', icon: 'ear', title: { de: 'Gesprächen folgen', en: null },
        short: { de: 'Wörter kommen an, ergeben aber keinen Sinn mehr: „#¿¶“{“.', en: null },
        body: { de: 'Im frühen Stadium leidet vor allem das Kurzzeitgedächtnis. Namen werden vergessen, Gesprächen zu folgen wird anstrengend. Unbehandelter Hörverlust verstärkt das – und ist selbst einer der größten beeinflussbaren Risikofaktoren. Ein Hörgerät kann helfen.', en: null },
        mirror: 'hoeren', sources: [{ label: 'Deutsche Alzheimer Gesellschaft', url: 'https://www.deutsche-alzheimer.de/' }] },
      { id: 'zeit', icon: 'clock', title: { de: 'Zeitgefühl', en: null },
        short: { de: 'Welches Jahr ist eigentlich? Und ist es morgens oder abends?', en: null },
        body: { de: 'Die zeitliche Orientierung geht früh verloren. Beim „Uhrentest“ zeichnen Betroffene eine Uhr – und merken dabei oft selbst, dass etwas nicht stimmt. Angst und Scham sind häufige Begleiter, denn diese Veränderungen werden anfangs bei vollem Bewusstsein erlebt.', en: null },
        sources: [{ label: 'Deutsche Alzheimer Gesellschaft', url: 'https://www.deutsche-alzheimer.de/' }] },
      { id: 'zahlen', icon: 'people', title: { de: '1,8 Millionen', en: null },
        short: { de: 'So viele Menschen in Deutschland leben mit einer Demenz.', en: null },
        body: { de: 'Jedes Jahr kommen etwa 360.000 bis 445.000 Neuerkrankungen hinzu. Ohne Durchbruch in Vorbeugung und Therapie könnten es 2050 bis zu 2,8 Millionen sein. Rund 100.000 Betroffene sind jünger als 65 Jahre.', en: null },
        sources: [{ label: 'DAlzG Informationsblatt 1 (2024)', url: 'https://www.deutsche-alzheimer.de/fileadmin/alz/pdf/factsheets/infoblatt1_haeufigkeit_demenzerkrankungen_dalzg.pdf' }] }
    ]
  },
  {
    id: 'strasse', phase: 'verlernen',
    title: { de: 'Wo bin ich?', en: 'Where am I?' }, age: { de: '75 Jahre', en: 'Age 75' },
    infos: [
      { id: 'orientierung', icon: 'eye', title: { de: 'Orientierung', en: null },
        short: { de: 'Wo man als Kind neugierig die Welt erkundet hat, ist man nun verloren.', en: null },
        body: { de: 'Zunächst fällt die Orientierung in fremder Umgebung schwer, später auch in vertrauter. Wahrnehmungsstörungen machen das Autofahren unmöglich.', en: null },
        mirror: 'umwelt', sources: [] },
      { id: 'wahrnehmung', icon: 'eye', title: { de: 'Wahrnehmung', en: null },
        short: { de: 'Der Mantel an der Garderobe wird zur fremden Person.', en: null },
        body: { de: 'Das Gehirn kann Wichtiges nicht mehr von Unwichtigem trennen. Gegenstände am Boden werden zu Stolperfallen, dunkle Flächen wirken bedrohlich.', en: null },
        mirror: 'sehen', sources: [] },
      { id: 'therapie', icon: 'spark', title: { de: 'Neue Medikamente', en: null },
        short: { de: 'Seit 2025 gibt es in der EU erstmals Antikörper, die den Verlauf bremsen können.', en: null },
        body: { de: 'Lecanemab und Donanemab wirken gegen Amyloid-Ablagerungen im Gehirn. Sie kommen nur für Menschen im Frühstadium und unter strengen Bedingungen infrage, verlangsamen den Abbau etwas – aufhalten oder heilen können sie ihn nicht.', en: null },
        sources: [{ label: 'Deutsches Ärzteblatt (11/2025)', url: 'https://www.aerzteblatt.de/news/zweiter-alzheimer-antikorper-in-deutschland-erhaltlich-2661ab3b-a30c-4b0e-b213-6a02c3d9d7b6' }] }
    ]
  },
  {
    id: 'bad-alt', phase: 'verlernen',
    title: { de: 'Badezimmer', en: 'Bathroom' }, age: { de: '80 Jahre', en: 'Age 80' },
    infos: [
      { id: 'alltag', icon: 'hand', title: { de: 'Anziehen, Essen, Waschen', en: null },
        short: { de: 'Was als Kind mühsam gelernt wurde, geht nun Schritt für Schritt verloren.', en: null },
        body: { de: 'Weil Verbindungen zwischen Nervenzellen abgebaut werden, gelingen Bewegungsabläufe immer weniger. Messer und Gabel, Knöpfe, Zähneputzen – alles braucht Hilfe.', en: null },
        mirror: 'feinmotorik', sources: [] },
      { id: 'kontrolle', icon: 'drop', title: { de: 'Kontrolle', en: null },
        short: { de: 'Blase und Darm lassen sich nicht mehr kontrollieren – wie in der Kindheit.', en: null },
        body: { de: 'Fachleute nennen das Muster „Retrogenese“: Fähigkeiten gehen oft in umgekehrter Reihenfolge verloren, wie sie erworben wurden. Wichtig dabei: Menschen mit Demenz sind keine Kinder. Sie haben ein ganzes Leben gelebt und verdienen Respekt.', en: null },
        mirror: 'trocken', sources: [{ label: 'Reisberg et al. (1999): Retrogenesis', url: 'https://doi.org/10.1007/PL00014170' }] }
    ]
  },
  {
    id: 'pflege', phase: 'verlernen',
    title: { de: 'An die Hand genommen', en: 'Taken by the hand' }, age: { de: '84 Jahre', en: 'Age 84' },
    infos: [
      { id: 'sprache-alt', icon: 'speech', title: { de: 'Einfache Sprache', en: null },
        short: { de: 'Wörter und Sätze werden wiederholt, die Sprache schrumpft auf wenige Worte.', en: null },
        body: { de: 'Das im zweiten Lebensjahr so schnell erworbene Sprachvermögen geht nun zurück. Kommunikation läuft zunehmend über Tonfall, Berührung und Blicke.', en: null },
        mirror: 'sprechen', sources: [] },
      { id: 'gefuehle-bleiben', icon: 'heart', title: { de: 'Gefühle bleiben', en: null },
        short: { de: 'Auch wenn Erinnerungen gehen: Gefühle und Musik erreichen Menschen mit Demenz oft bis zuletzt.', en: null },
        body: { de: 'Das Musikgedächtnis bleibt bei Alzheimer oft länger erhalten als Sprache oder Erinnerungen an das eigene Leben. Ein vertrautes Lied, eine Hand, ein freundlicher Ton erreichen Menschen auch dann noch, wenn Namen längst vergessen sind.', en: null },
        mirror: 'gefuehle', sources: [{ label: 'DAlzG – Broschüre „Musik in der Begleitung von Menschen mit Demenz“ (2025)', url: 'https://www.deutsche-alzheimer.de/fileadmin/Alz/pdf/pressemitteilungen/2025_Pressemitteilungen/2025-08-11-pm-dalzg-musik-broschuere.pdf' }] },
      { id: 'hilfe', icon: 'hand', title: { de: 'Hilfe holen', en: null },
        short: { de: 'Niemand muss das allein schaffen.', en: null },
        body: { de: 'Betroffene, Angehörige und Fachleute bekommen bundesweit Beratung am Alzheimer-Telefon der Deutschen Alzheimer Gesellschaft: 030 – 259 37 95 14. Weitere Hilfe und Adressen vor Ort bietet der Wegweiser Demenz des Bundesfamilienministeriums.', en: null },
        sources: [{ label: 'DAlzG – Alzheimer-Telefon', url: 'https://www.deutsche-alzheimer.de/alzheimer-telefon' }, { label: 'Wegweiser Demenz', url: 'https://www.wegweiser-demenz.de/' }] }
    ]
  },
  {
    id: 'ende', phase: 'verlernen',
    title: { de: 'Abschied', en: 'Farewell' }, age: { de: '86 Jahre', en: 'Age 86' },
    infos: [
      { id: 'spaet', icon: 'drop', title: { de: 'Spätstadium', en: null },
        short: { de: 'Neue Informationen können nicht mehr gespeichert werden.', en: null },
        body: { de: 'Am Ende sind Betroffene ganz auf Pflege angewiesen, oft bettlägerig, und können kaum noch schlucken. Häufig sterben sie an Begleiterkrankungen wie einer Lungenentzündung. Von den ersten Symptomen bis zum Tod vergehen meist drei bis zehn Jahre.', en: null },
        sources: [{ label: 'Bundesgesundheitsministerium – Online-Ratgeber Demenz', url: 'https://www.bundesgesundheitsministerium.de/themen/pflege/online-ratgeber-demenz/was-ist-demenz/auspraegungen-ursachen-und-praevention.html' }] },
      { id: 'schmerz', icon: 'heart', title: { de: 'Auf Schmerzen achten', en: null },
        short: { de: 'Wer nicht mehr sagen kann, dass es wehtut, braucht aufmerksame Begleitung.', en: null },
        body: { de: 'Mit fortschreitender Demenz können Betroffene oft nicht mehr zuverlässig sagen, ob ihnen etwas wehtut – manche antworten sogar „Nein“, obwohl sie Schmerzen haben. Dann kommt es auf Beobachtung an: Atmung, Laute, Gesichtsausdruck, Körpersprache. Pflegekräfte nutzen dafür Skalen wie die BESD – damit der Abschied so friedlich wie möglich wird.', en: null },
        sources: [{ label: 'DAlzG – Infoblatt 18: Schmerz erkennen', url: 'https://www.deutsche-alzheimer.de/fileadmin/alz/pdf/factsheets/infoblatt18_schmerz_erkennen_dalzg.pdf' }] }
    ]
  }
];

GIG.credits = {
  de: 'Entstanden im Kurs Motiondesign an der Hochschule für Technik und Wirtschaft (HTW), Wintersemester 2015/16. Von Marvin Meyer, Henning Bauschulte und Samuel Weber. Betreuung: Jan Marius Bansche. Neu umgesetzt 2026.',
  en: 'Created in the motion design course at the University of Applied Sciences HTW, winter semester 2015/16. By Marvin Meyer, Henning Bauschulte and Samuel Weber. Supervised by Jan Marius Bansche. Rebuilt in 2026.'
};

/* "Übersetzung" Ballon-Szene ↔ echtes Leben, wechselt mit dem Scrollen (t = Takt in der Szene) */
GIG.beats = {
  geburt: [
    { t: 0, bild: { de: 'Eine Hand, eine Schnur – noch ist der Ballon leer.', en: 'A hand, a string – the balloon is still empty.' },
      leben: { de: 'Bei der Geburt ist das Gehirn bereit, aber fast alles muss erst gelernt werden.', en: 'At birth the brain is ready, but almost everything still has to be learned.' } },
    { t: 1.3, bild: { de: 'Stimmen, Ticken, Piepen: Die ersten Eindrücke strömen in den Ballon.', en: 'Voices, ticking, beeping: the first impressions stream into the balloon.' },
      leben: { de: 'Hören, Sehen, Fühlen – jeder Reiz knüpft neue Verbindungen im Gehirn.', en: 'Hearing, seeing, feeling – every stimulus forms new connections in the brain.' } },
    { t: 4.3, bild: { de: 'Level up! Der Ballon ist zum ersten Mal richtig rund.', en: 'Level up! For the first time the balloon is properly round.' },
      leben: { de: 'In keiner Lebensphase knüpft das Gehirn so viele neue Verbindungen wie jetzt.', en: 'At no other stage of life does the brain form as many new connections.' } }
  ],
  kinderzimmer: [
    { t: 0, bild: { de: 'Ein eigenes Zimmer voller Dinge zum Anschauen.', en: 'A room of its own, full of things to look at.' },
      leben: { de: 'Das Kind erkundet die Welt mit Augen, Händen und Mund.', en: 'The child explores the world with eyes, hands and mouth.' } },
    { t: 1.9, bild: { de: 'Der Ballon fliegt zum Mobile – er will es greifen.', en: 'The balloon flies to the mobile – it wants to grab it.' },
      leben: { de: 'Sehen und Greifen verbinden sich: Ab etwa sieben Monaten streckt sich ein Baby gezielt nach Dingen außer Reichweite.', en: 'Seeing and grasping connect: from about seven months a baby deliberately reaches for things out of reach.' } },
    { t: 4.4, bild: { de: 'Zurück an der Hand – und ein Stück größer.', en: 'Back at the hand – and a little bigger.' },
      leben: { de: 'Die Eltern geben Halt, während die Neugier wächst. Bald kommen die ersten Wörter.', en: 'Parents offer support while curiosity grows. First words are on their way.' } }
  ],
  bad: [
    { t: 0, bild: { de: 'Badewanne, Quietscheente, Toilette.', en: 'Bathtub, rubber duck, toilet.' },
      leben: { de: 'Der Alltag wird zum Lernfeld: waschen, planschen, trocken werden.', en: 'Everyday life becomes a classroom: washing, splashing, getting dry.' } },
    { t: 2.0, bild: { de: 'Huch – da hängt plötzlich etwas am Ballon.', en: 'Whoops – suddenly something is dangling from the balloon.' },
      leben: { de: 'Kinder entdecken ihren Körper. Mit etwa zwei Jahren begreifen sie, ob sie Junge oder Mädchen sind.', en: 'Children discover their bodies. Around two they grasp whether they are a boy or a girl.' } },
    { t: 3.6, bild: { de: 'Ein vorsichtiger Blick zur Toilette.', en: 'A careful look at the toilet.' },
      leben: { de: 'Blase und Darm zu kontrollieren ist Reifung – kein Wettbewerb. Im Alter kann genau das wieder verloren gehen.', en: 'Bladder and bowel control is a matter of maturing – not a contest. In old age it is exactly this that can be lost again.' } }
  ],
  spielplatz: [
    { t: 0, bild: { de: 'Raus! Wippe, Tunnel, Schaukel.', en: 'Outside! Spring rider, tunnel, swing.' },
      leben: { de: 'Bewegung macht sicher: Kinder finden heraus, was ihr Körper kann.', en: 'Movement builds confidence: children find out what their bodies can do.' } },
    { t: 2.4, bild: { de: 'Ein zweiter Ballon taucht auf.', en: 'A second balloon appears.' },
      leben: { de: 'Mit etwa drei Jahren knüpfen Kinder selbst Kontakte und schließen erste Freundschaften.', en: 'Around three, children make contact on their own and form first friendships.' } },
    { t: 4.2, bild: { de: 'Die beiden Ballons stupsen sich an.', en: 'The two balloons nudge each other.' },
      leben: { de: 'Sich in andere hineinversetzen: Das gelingt gegen Ende des vierten Lebensjahres zum ersten Mal.', en: 'Putting yourself in someone else’s shoes: this first succeeds towards the end of the fourth year.' } }
  ]
};

/* Easter Eggs – werden beim Entdecken gezählt */
GIG.eggs = {
  stopTime: { de: 'Die Zeit anhalten', en: 'Stop time' },
  spinClock: { de: 'Zeitraffer', en: 'Time-lapse' },
  babble: { de: 'Babysprache', en: 'Baby talk' },
  heartbeat: { de: 'Herzschlag', en: 'Heartbeat' },
  goodnight: { de: 'Gute Nacht', en: 'Good night' },
  musicBox: { de: 'Spieluhr', en: 'Music box' },
  blocks: { de: 'Bauklötze', en: 'Building blocks' },
  duck: { de: 'Quietscheente', en: 'Rubber duck' },
  paperRoll: { de: 'Klopapier-Lawine', en: 'Toilet paper avalanche' },
  flush: { de: 'Spülung', en: 'Flush' },
  rodeo: { de: 'Rodeo', en: 'Rodeo' },
  friends: { de: 'Freundschaft', en: 'Friendship' },
  rain: { de: 'Regenwolke', en: 'Rain cloud' },
  tickle: { de: 'Kitzeln', en: 'Tickle' },
  firstWord: { de: 'Erstes Wort (tippe „mama“ oder „papa“)', en: 'First word (type “mama” or “papa”)' },
  nap: { de: 'Mittagsschlaf', en: 'Nap time' }
};

Object.assign(GIG.ui.de, {
  inPicture: 'Im Bild', inLife: 'Im Leben', learnPhase: 'Lernen', discovered: 'Entdeckt',
  eggToast: 'Entdeckt', topics: 'Themen', tickle: 'Hihi – nicht kitzeln!', zzz: 'Psst … der Ballon macht ein Nickerchen.'
});
Object.assign(GIG.ui.en, {
  inPicture: 'In the picture', inLife: 'In real life', learnPhase: 'Learning', discovered: 'Found',
  eggToast: 'Found', topics: 'Topics', tickle: 'Hehe – stop tickling!', zzz: 'Shh … the balloon is taking a nap.'
});
