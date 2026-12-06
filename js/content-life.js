/* Kapitel 5–23: Texte, „Im Leben“-Zeilen (beats) und Easter Eggs.
 * Fakten nur mit geprüfter Quelle (Stand 12/2026). Reflexive Karten ohne Zahlen kommen ohne Quelle aus. */
window.GIG = window.GIG || {};

(function () {
  const BIOEG = (path, label) => ({ label: 'kindergesundheit-info.de (BIÖG) – ' + label, url: 'https://www.kindergesundheit-info.de/themen/entwicklung/entwicklungsschritte/' + path + '/' });
  const BMG = { label: 'Bundesgesundheitsministerium – Online-Ratgeber Demenz', url: 'https://www.bundesgesundheitsministerium.de/themen/pflege/online-ratgeber-demenz/was-ist-demenz/auspraegungen-ursachen-und-praevention.html' };
  const LANCET = { label: 'Livingston et al., The Lancet 2024', url: 'https://doi.org/10.1016/S0140-6736(24)01296-0' };
  const DALZG1 = { label: 'DAlzG – Informationsblatt 1 (2024)', url: 'https://www.deutsche-alzheimer.de/fileadmin/alz/pdf/factsheets/infoblatt1_haeufigkeit_demenzerkrankungen_dalzg.pdf' };
  const c = (id, phase, de, en, ageDe, ageEn, infos) => ({ id, phase, title: { de, en }, age: { de: ageDe, en: ageEn }, infos });
  const card = (id, icon, tDe, tEn, sDe, sEn, bDe, bEn, sources = [], mirror) => ({ id, icon, title: { de: tDe, en: tEn }, short: { de: sDe, en: sEn }, body: { de: bDe, en: bEn }, sources, mirror });

  // die ersten vier Kapitel bleiben, alles danach wird ersetzt
  GIG.chapters = GIG.chapters.slice(0, 4).concat([
    c('kindergarten', 'lernen', 'Kindergarten', 'Kindergarten', '4 Jahre', 'Age 4', [
      card('feinmotorik', 'hand', 'Stift, Papier, Schere', 'Pencil, paper, scissors',
        'Malen, schneiden, kleben: Im Kindergarten werden die Hände geschickt.', 'Drawing, cutting, gluing: in kindergarten hands become skilful.',
        'Ob ein Kind bereit für die Schule ist, hängt auch davon ab, ob es sich selbst anziehen kann und weiß, mit Bleistift, Papier und Schere umzugehen – und ob es Farben, Formen und Größen einordnen kann. All das wird spielerisch geübt.',
        'Whether a child is ready for school also depends on whether it can dress itself and handle pencil, paper and scissors – and sort colours, shapes and sizes. All of this is practised through play.',
        [BIOEG('einschulung', 'Einschulung')], 'alltag'),
      card('selbststaendig', 'spark', 'Ich kann das schon allein!', 'I can do it myself!',
        'Tisch decken, aufräumen, Schuhe anziehen: Selbstständigkeit entsteht in vielen kleinen Schritten.', 'Laying the table, tidying up, putting on shoes: independence grows in many small steps.',
        'Jeder kleine Erfolg stärkt das Selbstvertrauen – und mit dem Wissen „Das kann ich“ traut sich ein Kind beim nächsten Mal noch ein bisschen mehr zu.',
        'Every small success builds confidence – and knowing “I can do this” makes a child try a little more next time.')
    ]),
    c('schule', 'lernen', 'Schule', 'School', '7 Jahre', 'Age 7', [
      card('schulstart', 'eye', 'Durchhalten', 'Staying power',
        'Stillsitzen, zuhören, sich Dinge merken: Schule verlangt Ausdauer.', 'Sitting still, listening, remembering: school demands stamina.',
        'Bei der Schuleingangsuntersuchung wird unter anderem geschaut, ob ein Kind genug Durchhaltevermögen hat, um dem Unterricht zu folgen, und ob es sich Dinge merken kann.',
        'The school entry check looks, among other things, at whether a child has enough staying power to follow lessons and can remember things.',
        [BIOEG('einschulung', 'Einschulung')]),
      card('team', 'people', 'Gemeinsam', 'Together',
        'Gruppenarbeit, Pausenhof, Sportunterricht: In der Schule lernt man auch miteinander.', 'Group work, schoolyard, PE: school is also about learning together.',
        'Meinungsverschiedenheiten aushalten, sich abwechseln, einander helfen – Teamfähigkeit wird nicht im Lehrplan benotet, aber jeden Tag geübt.',
        'Putting up with disagreement, taking turns, helping each other – teamwork is not graded, but practised every day.')
    ]),
    c('jugendzimmer', 'lernen', 'Jugendzimmer', 'Teenage room', '12 Jahre', 'Age 12', [
      card('pubertaet', 'spark', 'Baustelle Gehirn', 'Brain under construction',
        'In der Pubertät wird das Gehirn kräftig umgebaut – das beginnt schon mit etwa neun Jahren.', 'During puberty the brain is heavily remodelled – starting as early as around nine.',
        'Oft lange bevor das Erwachsenwerden körperlich sichtbar ist, baut sich das Gehirn um. Was Kinder noch einfach hinnehmen, wird jetzt hinterfragt – was nicht selten zu Konflikten mit der Familie führt.',
        'Often long before growing up shows on the outside, the brain is rebuilding itself. What children simply accept is now questioned – which often leads to conflict at home.',
        [{ label: 'Planet Wissen (WDR) – Was in der Pubertät im Gehirn passiert', url: 'https://www.planet-wissen.de/natur/forschung/hirnforschung/hirnstrukturen-wandel-100.html' }]),
      card('vorbilder', 'people', 'Vorbilder', 'Role models',
        'Poster an der Wand, Idole im Netz: Jugendliche suchen Orientierung.', 'Posters on the wall, idols online: teenagers look for orientation.',
        'Wen man bewundert, prägt mit, wer man werden will – im Guten wie im weniger Guten. Früher hing Led Zeppelin an der Wand, heute scrollt man durch Feeds.',
        'Who you admire shapes who you want to become – for better or worse. Back then Led Zeppelin hung on the wall, today it is feeds.')
    ]),
    c('wandertag', 'lernen', 'Klassenfahrt', 'School trip', '13 Jahre', 'Age 13', [
      card('umwelt', 'eye', 'Die Welt erkunden', 'Exploring the world',
        'Raus aus dem Klassenzimmer: Neue Wege, neue Orte, sich zurechtfinden.', 'Out of the classroom: new paths, new places, finding your way.',
        'Karten lesen, Wege merken, sich in fremder Umgebung orientieren – genau diese Fähigkeit geht bei einer Demenz oft als eine der ersten verloren.',
        'Reading maps, remembering routes, finding your way somewhere new – exactly this ability is often one of the first to go in dementia.',
        [], 'orientierung')
    ]),
    c('ersteliebe', 'lernen', 'Erste Liebe', 'First love', '16 Jahre', 'Age 16', [
      card('liebe', 'heart', 'Herzklopfen', 'Butterflies',
        'Verliebt sein ist ein Lernprozess: Nähe zulassen, Gefühle zeigen, auch mal verletzt werden.', 'Falling in love is a learning process: letting someone close, showing feelings, sometimes getting hurt.',
        'Die Gefühle, die man als Kind zu erkennen und auszudrücken gelernt hat, werden jetzt auf die Probe gestellt – und weiterentwickelt.',
        'The feelings learned to recognise and express in childhood are now put to the test – and developed further.'),
      card('loslassen', 'hand', 'Loslassen', 'Letting go',
        'Hier wird die Schnur durchgeschnitten: Der Ballon fliegt ab jetzt ohne die Hand der Eltern.', 'This is where the string is cut: from now on the balloon flies without its parents’ hand.',
        'Sich abzunabeln ist für beide Seiten ein Lernschritt – für die Jugendlichen und für die Eltern, die loslassen müssen.',
        'Cutting the cord is a learning step for both sides – for the teenager and for the parents who have to let go.')
    ]),
    c('studibude', 'leben', 'Erste eigene Wohnung', 'First flat', '19 Jahre', 'Age 19', [
      card('auszug', 'spark', 'Auf eigenen Füßen', 'Standing on your own feet',
        'Einkaufen, Müll rausbringen, Rechnungen bezahlen: Alles liegt plötzlich in der eigenen Hand.', 'Shopping, taking out the rubbish, paying bills: suddenly it is all up to you.',
        'Ob der WG-Putzplan eingehalten wird und was am Monatsende noch auf dem Konto ist, lernt man oft erst durch Ausprobieren – und durch Fruchtfliegen in der Küche.',
        'Whether the flat-share cleaning rota works and what is left at the end of the month is often learned by trial and error – and fruit flies in the kitchen.')
    ]),
    c('buergeramt', 'leben', 'Bürgeramt', 'Citizens’ office', '20 Jahre', 'Age 20', [
      card('entscheidungen', 'speech', 'Eigene Entscheidungen', 'Own decisions',
        'Ummelden, Formulare, Wartenummern: Erwachsensein heißt auch Bürokratie.', 'Registering, forms, queue tickets: being an adult also means bureaucracy.',
        'Niemand füllt die Formulare mehr für einen aus. Sich zu organisieren und Entscheidungen selbst zu treffen, wird zur Alltagskompetenz.',
        'Nobody fills in the forms for you any more. Getting organised and making your own decisions becomes an everyday skill.')
    ]),
    c('lernen', 'leben', 'Lernen für die Prüfung', 'Studying for exams', '22 Jahre', 'Age 22', [
      card('kompromiss', 'speech', 'Kompromisse', 'Compromises',
        'Noch zwei Wochen bis zur Klausur. Das Handy vibriert: „Heute Party!“ Was tun?', 'Two weeks until the exam. The phone buzzes: “Party tonight!” What now?',
        'Zwischen Jetzt und Später abzuwägen, ist eine Kompetenz, die man mit der Zeit entwickelt – manchmal auch erst nach der verpatzten Klausur.',
        'Weighing now against later is a skill that develops over time – sometimes only after a failed exam.')
    ]),
    c('abschluss', 'leben', 'Abschluss', 'Graduation', '25 Jahre', 'Age 25', [
      card('bildung', 'spark', 'Bildung schützt', 'Education protects',
        'Der Ballon ist so voll wie nie – und das wirkt ein Leben lang nach.', 'The balloon is fuller than ever – and that pays off for life.',
        'Geringe Bildung in jungen Jahren gehört zu den 14 beeinflussbaren Risikofaktoren für Demenz, die die Lancet-Kommission beschreibt. Lernen ist also auch Vorsorge.',
        'Less education early in life is one of the 14 modifiable dementia risk factors described by the Lancet Commission. Learning is also prevention.',
        [LANCET])
    ]),
    c('familie', 'leben', 'Familie', 'Family', '35 Jahre', 'Age 35', [
      card('weitergeben', 'heart', 'Weitergeben', 'Passing it on',
        'Jetzt lernt man nicht nur – man lehrt.', 'Now you don’t just learn – you teach.',
        'Beruf, Verantwortung, vielleicht eigene Kinder und ein Hund: Erwachsene geben weiter, was sie gelernt haben – und lernen dabei selbst ständig dazu.',
        'Job, responsibility, maybe children and a dog: adults pass on what they have learned – and keep learning along the way.'),
      card('vorbeugen', 'spark', 'Fast die Hälfte ist beeinflussbar', 'Almost half can be influenced',
        'Rund 45 % aller Demenzfälle könnten verhindert oder hinausgezögert werden.', 'Around 45 % of dementia cases could be prevented or delayed.',
        'Die Lancet-Kommission nennt 14 beeinflussbare Risikofaktoren – darunter unbehandelter Hörverlust, Bluthochdruck, hohes LDL-Cholesterin, Rauchen, Bewegungsmangel, Depression, soziale Isolation und unbehandelte Sehschwäche. Am meisten bewirkt man im mittleren Lebensalter.',
        'The Lancet Commission lists 14 modifiable risk factors – including untreated hearing loss, high blood pressure, high LDL cholesterol, smoking, inactivity, depression, social isolation and untreated vision loss. Midlife matters most.',
        [LANCET])
    ]),
    c('stadt', 'leben', 'Älter werden', 'Growing older', '62 Jahre', 'Age 62', [
      card('hoeren-alt', 'ear', 'Gut hinhören', 'Listen carefully',
        'Unbehandelter Hörverlust gehört zu den beeinflussbaren Risikofaktoren für Demenz.', 'Untreated hearing loss is one of the modifiable risk factors for dementia.',
        'Was mit dem Hörscreening nach der Geburt begann, bleibt ein Leben lang wichtig: Wer schlecht hört, sollte das behandeln lassen – zum Beispiel mit einem Hörgerät.',
        'What began with the newborn hearing screening stays important for life: hearing loss should be treated – for example with a hearing aid.',
        [LANCET], 'hoeren')
    ]),
    c('wohnzimmer', 'verlernen', 'Erste Lücken', 'First gaps', '72 Jahre', 'Age 72', [
      card('gespraeche', 'speech', 'Wörter fehlen', 'Missing words',
        'Sätze brechen mittendrin ab, Gedanken lassen sich nicht zu Ende bringen: „#¿¶“{“.', 'Sentences break off, thoughts cannot be finished: “#¿¶“{”.',
        'Eine Alzheimer-Demenz beginnt schleichend: leichte Gedächtnislücken, Stimmungsschwankungen, erste Sprachschwierigkeiten. Viele erleben diese Veränderungen bewusst – und reagieren mit Wut, Angst oder Scham.',
        'Alzheimer’s begins gradually: small memory gaps, mood swings, first difficulties with language. Many notice these changes themselves – and react with anger, fear or shame.',
        [BMG], 'sprechen'),
      card('zahlen', 'people', '1,8 Millionen', '1.8 million',
        'So viele Menschen in Deutschland leben mit einer Demenz.', 'That is how many people in Germany live with dementia.',
        'Jedes Jahr kommen etwa 364.000 bis 445.000 Neuerkrankungen hinzu. Ohne Durchbruch in Vorbeugung und Therapie könnten es 2050 bis zu 2,8 Millionen sein.',
        'Every year about 364,000 to 445,000 new cases are added. Without a breakthrough in prevention and therapy there could be up to 2.8 million by 2050.',
        [DALZG1])
    ]),
    c('strasse', 'verlernen', 'Wo bin ich?', 'Where am I?', '75 Jahre', 'Age 75', [
      card('orientierung', 'eye', 'Orientierung', 'Orientation',
        'Wo man als Kind neugierig die Welt erkundet hat, findet man sich nun nicht mehr zurecht.', 'Where you once explored the world as a child, you can no longer find your way.',
        'Örtliche und zeitliche Orientierungsstörungen gehören zu den frühen Zeichen. Spätestens wenn die Symptome unübersehbar werden, müssen Beruf und Autofahren aufgegeben werden.',
        'Disorientation in place and time is among the early signs. Once symptoms become obvious, work and driving have to be given up.',
        [BMG], 'umwelt'),
      card('therapie', 'spark', 'Neue Medikamente', 'New drugs',
        'Seit 2025 gibt es in der EU erstmals Antikörper, die den Verlauf bremsen können.', 'Since 2025 the EU has approved the first antibodies that can slow the disease.',
        'Lecanemab und Donanemab richten sich gegen Amyloid-Ablagerungen im Gehirn. Sie kommen nur für Menschen im Frühstadium und unter strengen Bedingungen infrage und können den Abbau etwas verlangsamen – heilen können sie ihn nicht.',
        'Lecanemab and donanemab target amyloid deposits in the brain. They are only an option in the early stage under strict conditions and can slow decline somewhat – they cannot cure it.',
        [{ label: 'Deutsches Ärzteblatt (11/2025)', url: 'https://www.aerzteblatt.de/news/zweiter-alzheimer-antikorper-in-deutschland-erhaltlich-2661ab3b-a30c-4b0e-b213-6a02c3d9d7b6' }])
    ]),
    c('treppe', 'verlernen', 'Namen vergessen', 'Forgotten names', '78 Jahre', 'Age 78', [
      card('namen', 'people', 'Wie hieß sie noch?', 'What was her name?',
        'Nahe Verwandte können nicht mehr beim Namen genannt werden.', 'Close relatives can no longer be named.',
        'Im weiteren Verlauf wird das Gedächtnis schwer gestört, Zeit- und Ortsgefühl gehen verloren, die Sprache wird undeutlich und inhaltsleer.',
        'As the disease progresses, memory is severely affected, the sense of time and place is lost, and speech becomes unclear and empty.',
        [BMG]),
      card('retrogenese', 'clock', 'Rückwärts', 'In reverse',
        'Fähigkeiten gehen oft in umgekehrter Reihenfolge verloren, wie sie gelernt wurden.', 'Abilities are often lost in the reverse order in which they were learned.',
        'Fachleute nennen dieses Muster „Retrogenese“. Es ist der Kern dieser Geschichte. Wichtig dabei: Menschen mit Demenz sind keine Kinder. Sie haben ein ganzes Leben gelebt und verdienen Respekt.',
        'Experts call this pattern “retrogenesis”. It is the heart of this story. Important: people with dementia are not children. They have lived a whole life and deserve respect.',
        [{ label: 'Reisberg et al. (1999): Retrogenesis', url: 'https://doi.org/10.1007/PL00014170' }])
    ]),
    c('badalt', 'verlernen', 'Badezimmer', 'Bathroom', '80 Jahre', 'Age 80', [
      card('alltag', 'hand', 'Waschen, Essen, Trinken', 'Washing, eating, drinking',
        'Was als Kind mühsam gelernt wurde, braucht jetzt Hilfe.', 'What was once learned so carefully now needs help.',
        'Bei alltäglichen Tätigkeiten wie Körperpflege, Toilettengang oder Essen und Trinken sind Menschen mit Demenz zunehmend auf Unterstützung angewiesen. Und manchmal landen die Spaghetti eben auf dem Kopf.',
        'People with dementia increasingly need support with everyday tasks such as personal hygiene, going to the toilet or eating and drinking. And sometimes the spaghetti ends up on your head.',
        [BMG], 'feinmotorik'),
      card('kontrolle', 'drop', 'Kontrolle', 'Control',
        'Die Kontrolle über Blase und Darm nimmt ab – wie ganz am Anfang des Lebens.', 'Control over bladder and bowel declines – just like at the very beginning of life.',
        'Im Spätstadium sind Menschen mit Demenz vollkommen auf Pflege angewiesen. Was ein Kleinkind mit zwei, drei Jahren lernt, geht nun wieder verloren.',
        'In the late stage people with dementia depend entirely on care. What a toddler learns at two or three is now lost again.',
        [BMG], 'trocken')
    ]),
    c('heim', 'verlernen', 'An die Hand genommen', 'Taken by the hand', '83 Jahre', 'Age 83', [
      card('hilfe', 'hand', 'Hilfe holen', 'Getting help',
        'Niemand muss das allein schaffen.', 'Nobody has to manage this alone.',
        'Betroffene, Angehörige und Fachleute bekommen bundesweit Beratung am Alzheimer-Telefon der Deutschen Alzheimer Gesellschaft: 030 – 259 37 95 14. Weitere Hilfe und Adressen vor Ort bietet der Wegweiser Demenz.',
        'People affected, relatives and professionals can get advice from the German Alzheimer Society’s helpline: +49 30 259 37 95 14. The “Wegweiser Demenz” lists local support.',
        [{ label: 'DAlzG – Alzheimer-Telefon', url: 'https://www.deutsche-alzheimer.de/alzheimer-telefon' }, { label: 'Wegweiser Demenz', url: 'https://www.wegweiser-demenz.de/' }])
    ]),
    c('pflege', 'verlernen', 'Pflege', 'Care', '85 Jahre', 'Age 85', [
      card('spaet', 'speech', 'Ohne Worte', 'Without words',
        'Familienmitglieder werden nicht mehr erkannt, eine Verständigung mit Worten ist unmöglich.', 'Family members are no longer recognised, communication with words is impossible.',
        'Im Spätstadium kommen körperliche Symptome hinzu: Gehschwäche, Schluckstörungen, Bettlägerigkeit. Dann zählen Tonfall, Berührung und Blicke.',
        'In the late stage physical symptoms follow: weakness when walking, difficulty swallowing, being bedridden. Then tone of voice, touch and eye contact matter most.',
        [BMG], 'sprechen'),
      card('gefuehle-bleiben', 'heart', 'Musik erreicht mehr', 'Music reaches further',
        'Ein vertrautes Lied erreicht Menschen mit Demenz oft noch, wenn Worte nicht mehr ankommen.', 'A familiar song often still reaches people with dementia when words no longer do.',
        'Die Deutsche Alzheimer Gesellschaft widmet dem Thema eine eigene Broschüre: Musik kann Erinnerungen und Gefühle wecken und die Begleitung erleichtern. Tipp: Den Fernseher antippen.',
        'The German Alzheimer Society has a whole brochure on it: music can awaken memories and feelings and make care easier. Tip: tap the TV.',
        [{ label: 'DAlzG – Musik in der Begleitung von Menschen mit Demenz (2025)', url: 'https://www.deutsche-alzheimer.de/fileadmin/Alz/pdf/pressemitteilungen/2025_Pressemitteilungen/2025-08-11-pm-dalzg-musik-broschuere.pdf' }], 'gefuehle'),
      card('schmerz', 'heart', 'Auf Schmerzen achten', 'Watch for pain',
        'Wer nicht mehr sagen kann, dass es wehtut, braucht aufmerksame Begleitung.', 'Someone who can no longer say it hurts needs attentive care.',
        'Mit fortschreitender Demenz können Betroffene oft nicht mehr zuverlässig sagen, ob ihnen etwas wehtut – manche antworten sogar „Nein“, obwohl sie Schmerzen haben. Dann kommt es auf Beobachtung an: Atmung, Laute, Gesichtsausdruck, Körpersprache.',
        'As dementia progresses, people often cannot reliably say whether something hurts – some even say “no” while in pain. Then observation matters: breathing, sounds, facial expression, body language.',
        [{ label: 'DAlzG – Infoblatt 18: Schmerz erkennen', url: 'https://www.deutsche-alzheimer.de/fileadmin/alz/pdf/factsheets/infoblatt18_schmerz_erkennen_dalzg.pdf' }])
    ]),
    c('grab', 'verlernen', 'Abschied', 'Farewell', '86 Jahre', 'Age 86', [
      card('abschied', 'drop', 'Am Ende', 'At the end',
        'Von den ersten Symptomen bis zum Tod vergehen meist drei bis zehn Jahre.', 'From the first symptoms to death usually takes three to ten years.',
        'Bettlägerigkeit erhöht die Gefahr von Infektionen. Menschen mit Demenz sterben häufig an Komplikationen wie einer Lungenentzündung.',
        'Being bedridden increases the risk of infection. People with dementia often die of complications such as pneumonia.',
        [BMG])
    ]),
    c('ende', 'ende', 'Gelernt ist gelernt?', 'Learned is learned?', '', '', [
      card('danke', 'heart', 'Danke fürs Mitleben', 'Thanks for living along',
        'Ein Leben in einem Luftballon – vom ersten Gedanken bis zum Vergessen.', 'A life in a balloon – from the first thought to forgetting.',
        'Rund 1,8 Millionen Menschen in Deutschland leben mit einer Demenz. Fast die Hälfte aller Fälle wäre vermeidbar oder könnte hinausgezögert werden. Lernen lohnt sich – ein Leben lang.',
        'Around 1.8 million people in Germany live with dementia. Almost half of all cases could be prevented or delayed. Learning pays off – for life.',
        [DALZG1, LANCET])
    ])
  ]);

  // „Im Leben“-Zeilen je Szene (t = Takt in der Szene)
  const B = (t, de, en) => ({ t, leben: { de, en } });
  Object.assign(GIG.beats, {
    kindergarten: [B(0, 'Viele Kinder auf einmal: Teilen, warten, sich durchsetzen.', 'Lots of children at once: sharing, waiting, standing your ground.'), B(2.2, 'Schneiden, malen, rechnen – die Hände werden geschickt, der Kopf auch.', 'Cutting, drawing, counting – hands and head get skilful.'), B(4.4, 'Mit jeder Kleinigkeit, die allein klappt, wächst das Selbstvertrauen.', 'Every little thing done alone builds confidence.')],
    schule: [B(0, 'Plötzlich gibt es Noten, Stundenpläne und eine Lehrerin.', 'Suddenly there are grades, timetables and a teacher.'), B(2.4, 'Lesen, Schreiben, Rechnen: das Fundament für alles Weitere.', 'Reading, writing, arithmetic: the foundation for everything else.'), B(4.4, 'Und nebenbei: Freundschaften, Streit und Versöhnung auf dem Pausenhof.', 'And on the side: friendships, fights and making up in the schoolyard.')],
    jugendzimmer: [B(0, 'Das eigene Zimmer wird zum Rückzugsort.', 'Your own room becomes a refuge.'), B(2.4, 'Pickel, Poster, Playstation: Das Gehirn baut sich um, alles wird hinterfragt.', 'Spots, posters, games: the brain rebuilds itself, everything is questioned.'), B(4.4, 'Wer bin ich – und wer will ich sein?', 'Who am I – and who do I want to be?')],
    wandertag: [B(0, 'Raus aus der Schule, rein in die Welt.', 'Out of school, into the world.'), B(2.4, 'Wege finden, Karten lesen, sich orientieren.', 'Finding routes, reading maps, getting your bearings.'), B(4.4, 'Genau das wird im Alter als Erstes wieder schwer.', 'Exactly this is the first thing to get hard again in old age.')],
    ersteliebe: [B(0, 'Pizza, Couch, Konsole – und dann klingelt es.', 'Pizza, couch, console – and then the doorbell rings.'), B(2.6, 'Herzklopfen: Gefühle zeigen lernt man nicht aus Büchern.', 'Butterflies: you don’t learn to show feelings from books.'), B(4.4, 'Abnabeln: Die Hand der Eltern lässt los.', 'Cutting the cord: the parents’ hand lets go.')],
    studibude: [B(0, 'Die erste eigene Wohnung – mit allem, was dazugehört.', 'The first flat of your own – with everything that comes with it.'), B(2.4, 'Rechnungen, Müll, Fruchtfliegen: Verantwortung lernt man durch Ausprobieren.', 'Bills, rubbish, fruit flies: responsibility is learned by doing.')],
    buergeramt: [B(0, 'Ummelden, Ausweis, Formulare: Willkommen im Erwachsenenleben.', 'Registering, ID, forms: welcome to adult life.'), B(2.6, 'Warten will gelernt sein.', 'Waiting is a skill too.')],
    lernen: [B(0, 'Schreibtisch, Laptop, To-do-Liste – und ein Bier im Kühlschrank.', 'Desk, laptop, to-do list – and a beer in the fridge.'), B(2.6, 'Jetzt oder später? Abwägen ist eine Kompetenz.', 'Now or later? Weighing things up is a skill.')],
    abschluss: [B(0, 'Geschafft! Der Ballon ist so voll wie nie.', 'Done! The balloon has never been fuller.'), B(2.6, 'Bildung wirkt ein Leben lang – auch als Schutz vor Demenz.', 'Education lasts a lifetime – also as protection against dementia.')],
    familie: [B(0, 'Ein Haus, ein Hund, eine Familie: jetzt gibt man weiter, was man gelernt hat.', 'A house, a dog, a family: now you pass on what you have learned.'), B(4.4, 'Die Jahre vergehen – im mittleren Alter lässt sich am meisten für später vorsorgen.', 'The years go by – midlife is when you can do the most for later.')],
    stadt: [B(0, 'Älter werden: Das Leben wird ruhiger, die Stadt nicht.', 'Getting older: life gets quieter, the city doesn’t.'), B(2.6, 'Gut hören, gut sehen, in Bewegung bleiben – das schützt das Gehirn.', 'Good hearing, good eyesight, staying active – that protects the brain.')],
    wohnzimmer: [B(0, 'Kleine Lücken: ein Name, ein Termin, ein Wort fehlt.', 'Small gaps: a name, an appointment, a word is missing.'), B(3, 'Sätze brechen ab – und man merkt es selbst. Das macht Angst.', 'Sentences break off – and you notice it yourself. That is frightening.')],
    strasse: [B(0, 'Wo war noch mal der Weg nach Hause?', 'Where was the way home again?'), B(3.4, 'Orientierung, die man als Kind gelernt hat, geht verloren.', 'The sense of direction learned as a child is fading.'), B(5.4, 'Autofahren ist jetzt nicht mehr möglich.', 'Driving is no longer possible.')],
    treppe: [B(0, 'Die Enkel kommen zu Besuch – aber wie heißen sie noch?', 'The grandchildren visit – but what are their names again?'), B(2.6, 'Jetzt braucht der Ballon wieder eine Hand, die ihn hält.', 'Now the balloon needs a hand to hold it again.')],
    badalt: [B(0, 'Zähneputzen, Waschen, Essen – alles braucht Hilfe.', 'Brushing teeth, washing, eating – everything needs help.'), B(3, 'Rückwärts gelernt: Was zuletzt kam, geht zuerst.', 'Learned in reverse: what came last goes first.')],
    heim: [B(0, 'Umzug ins Pflegeheim.', 'Moving into a care home.'), B(3, 'Eine neue Hand übernimmt – die einer Pflegekraft.', 'A new hand takes over – a carer’s.')],
    pflege: [B(0, 'Worte erreichen ihn kaum noch.', 'Words hardly reach him any more.'), B(2.6, 'Aber Musik, Berührung und Zuwendung kommen an.', 'But music, touch and care still get through.')],
    grab: [B(0, 'Abschied.', 'Farewell.'), B(2, 'Was bleibt, sind die Erinnerungen der anderen.', 'What remains are the memories of others.')],
    ende: [B(0, 'Gelernt ist gelernt? Nicht für immer – aber jeder Gedanke hat gezählt.', 'Learned is learned? Not forever – but every thought counted.')]
  });

  Object.assign(GIG.eggs, {
    abacus: { de: 'Rechenkünstler', en: 'Maths whiz' },
    paint: { de: 'Kunstwerk', en: 'Masterpiece' },
    teacher: { de: 'Klassenclown', en: 'Class clown' },
    airguitar: { de: 'Luftgitarre', en: 'Air guitar' },
    cactus: { de: 'Autsch!', en: 'Ouch!' },
    honk: { de: 'Hupkonzert', en: 'Honk concert' },
    love: { de: 'Verliebt', en: 'In love' },
    flies: { de: 'Fliegenklatsche', en: 'Fly swatter' },
    bill: { de: 'Erste Rechnung', en: 'First bill' },
    ticket: { de: 'Wartemarke', en: 'Queue ticket' },
    beer: { de: 'Prost!', en: 'Cheers!' },
    camera: { de: 'Kein Speicher', en: 'No memory' },
    dog: { de: 'Wuff', en: 'Woof' },
    cuckoo: { de: 'Kuckuck', en: 'Cuckoo' },
    traffic: { de: 'Rot? Grün?', en: 'Red? Green?' },
    signpost: { de: 'Wohin?', en: 'Which way?' },
    stairlift: { de: 'Treppenlift', en: 'Stairlift' },
    names: { de: 'Wie hieß sie noch?', en: 'What was her name?' },
    mirror: { de: 'Spiegelbild', en: 'Reflection' },
    song: { de: 'Lieblingslied', en: 'Favourite song' },
    bloom: { de: 'Vergissmeinnicht', en: 'Forget-me-not' }
  });

  Object.assign(GIG.ui.de, {
    phase_lernen: 'Lernen', phase_leben: 'Leben', phase_verlernen: 'Verlernen', phase_ende: 'Ende',
    prototypeEndTitle: 'Gelernt ist gelernt?',
    prototypeEndText: 'Rund 1,8 Millionen Menschen in Deutschland leben mit einer Demenz. Fast die Hälfte aller Fälle könnte verhindert oder hinausgezögert werden. Lernen lohnt sich – ein Leben lang.',
    backToTop: 'Noch einmal leben',
    makingOf: 'Making-of ansehen'
  });
  Object.assign(GIG.ui.en, {
    phase_lernen: 'Learning', phase_leben: 'Living', phase_verlernen: 'Unlearning', phase_ende: 'End',
    prototypeEndTitle: 'Learned is learned?',
    prototypeEndText: 'Around 1.8 million people in Germany live with dementia. Almost half of all cases could be prevented or delayed. Learning pays off – for life.',
    backToTop: 'Live it again',
    makingOf: 'See the making-of'
  });
})();
