import type { OralQuestion, PhraseGroup } from '../types'

// Banque de questions d'oral tirée du syllabus 2026-27 et des PPT des dossiers.
// Les réponses modèles utilisent des [placeholders] : remplace-les par TES informations réelles.

const SP = { prepSec: 120, speakSec: 120 } // « spreekbeurt van 2 minuten » (PPT dossier 1)
const OV = { prepSec: 60, speakSec: 90 }

export const ORAL_QUESTIONS: OralQuestion[] = [
  // ---------------------------------------------------------------- DOSSIER 1 (janvier)
  {
    id: 'o1-traject', dossier: 1, session: 'janvier', theme: 'Mijn traject in het hoger onderwijs', format: 'spreekbeurt', ...SP,
    prompt: 'Beschrijf jouw traject in het hoger onderwijs.',
    promptFr: 'Décris ton parcours dans l’enseignement supérieur (spreekbeurt de 2 minutes).',
    subQuestions: ['Welke hogeschool, welke keuzevakken?', 'Waarom heb je voor de opleiding Business Analyst gekozen? Vond je het moeilijk om een keuze te maken?', 'Waarom heb je voor een duale opleiding gekozen?', 'Waarom heb je besloten om verder te studeren?', 'Waarom heb je voor het ICHEC gekozen?', 'Wat zijn/waren je moeilijkste en je interessantste vakken?'],
    source: 'Syllabus p. 21 + PPT dossier 1 (dia 2 et 11)',
    useVocab: ['de hogeschool', 'het keuzevak', 'de opleiding', 'de duale opleiding', 'het traject', 'het vak', 'beslissen', 'kiezen', 'afstuderen', 'een diploma behalen'],
    phrases: ['Ik heb gekozen voor … omdat …', 'Na mijn bachelor heb ik besloten om …', 'Wat mij aantrok, was …', 'Mijn moeilijkste vak was …, want …'],
    model: {
      text: 'Ik ben [naam] en ik zit nu in de master Business Analyst aan het ICHEC. Eerst heb ik een bachelor in [richting] behaald aan [hogeschool]. Tijdens die bachelor heb ik het keuzevak [data-analyse] gekozen, en dat vak heeft mijn interesse voor data en processen gewekt. Na mijn bachelor heb ik besloten om verder te studeren, omdat ik meer verantwoordelijkheid wilde kunnen opnemen in een bedrijf. Het was niet zo moeilijk om een keuze te maken: de opleiding BA combineert business en IT, en dat spreekt mij echt aan. Ik heb ook voor een duale opleiding gekozen, want ik wil de theorie meteen in de praktijk toepassen. Ten slotte heb ik voor het ICHEC gekozen omdat de school een goede reputatie heeft en dicht bij [woonplaats] ligt. Mijn moeilijkste vak was [statistiek], maar dankzij veel oefeningen ben ik geslaagd. Mijn lievelingsvak was [procesanalyse], omdat het heel concreet is.',
      notes: [
        'Structure chronologique claire : bachelor → décision → master → choix de l’école.',
        'Passé composé maîtrisé : heb behaald / heb gekozen / heb besloten / ben geslaagd (slagen → zijn).',
        'Subordonnées avec verbe final : omdat ik … wilde kunnen opnemen ; omdat de school een goede reputatie heeft.',
        '« want » sans inversion ; « Ten slotte heb ik » avec inversion.',
        'Vocabulaire du dossier : keuzevak, duale opleiding, verantwoordelijkheid opnemen, in de praktijk toepassen.',
      ],
    },
  },
  {
    id: 'o1-herinneringen', dossier: 1, session: 'janvier', theme: 'Vertellen in de verleden tijd', format: 'open vraag', ...OV, speakSec: 120,
    prompt: 'Vertel over je beste herinnering aan je studies, de leerkracht van wie je het meest geleerd hebt, of een leuke ervaring tijdens je studietijd (in de verleden tijd, minimaal 10 zinnen).',
    promptFr: 'Raconte un souvenir d’études, l’enseignant dont tu as le plus appris ou une expérience marquante — au passé, minimum 10 phrases.',
    source: 'Syllabus p. 21', useVocab: ['de herinnering', 'zich herinneren', 'het groepsproject', 'de leraar'],
    phrases: ['Ik herinner me nog goed dat …', 'Toen ik in het eerste jaar zat, …', 'Wat ik nooit zal vergeten, is …', 'Daaruit heb ik geleerd dat …'],
    model: {
      text: 'Mijn beste herinnering aan mijn studies is een groepsproject in mijn tweede bachelorjaar. We moesten het bestelproces van een lokale kmo analyseren. In het begin was het chaotisch: niemand wist precies wat zijn taak was. Toen heb ik voorgesteld om een planning te maken en de taken te verdelen. Elke week hadden we een korte vergadering en we noteerden wat we gedaan hadden. Na drie weken presenteerden we onze resultaten aan de zaakvoerder. Hij was heel tevreden en hij heeft zelfs twee van onze voorstellen toegepast. Ik herinner me nog goed hoe trots we waren. Ik heb daaruit geleerd dat structuur en communicatie even belangrijk zijn als de analyse zelf. Daarom wil ik vandaag business analyst worden.',
      notes: [
        'Alternance OVT (décor, habitudes : was, wist, hadden, noteerden) et VTT (faits ponctuels : heb voorgesteld, heeft toegepast).',
        'Toen + OVT pour un moment précis du récit.',
        'VVT : « wat we gedaan hadden ».',
        'Conclusion qui relie l’anecdote au métier de BA : excellente stratégie à l’examen.',
      ],
    },
  },
  {
    id: 'o1-duaal', dossier: 1, session: 'janvier', theme: 'De kracht van duaal leren', format: 'open vraag', ...OV,
    prompt: 'Er wordt vaak gezegd dat duaal leren een win-win is voor studenten en voor bedrijven. Wat zijn volgens jou de voordelen voor jou en voor de bedrijven?',
    promptFr: 'Avantages de la formation en alternance pour l’étudiant et pour l’entreprise.',
    source: 'Syllabus p. 23 + PPT dossier 1 (dia 13)', useVocab: ['de duale opleiding', 'ervaring opdoen', 'de troef', 'de aanwerving', 'in de praktijk toepassen'],
    phrases: ['Voor studenten is het grootste voordeel dat …', 'Voor bedrijven is duaal leren interessant omdat …', 'Bovendien …', 'Kortom, …'],
    model: {
      text: 'Volgens mij is duaal leren inderdaad een win-win. Voor studenten is het grootste voordeel dat je praktische ervaring opdoet. Je leert sneller over het beroep, omdat je de theorie meteen in de praktijk kunt toepassen. Bovendien is die ervaring een echte troef op je cv, en je verdient ook wat geld. Voor bedrijven is het ook interessant. Ten eerste is een student goedkoper dan een ervaren werknemer. Daarnaast brengen studenten nieuwe ideeën mee: ze staan open en hebben nog geen vaste gewoontes. Tenslotte kan het bedrijf de student op maat opleiden en testen. Als de samenwerking goed verloopt, kan dat tot een aanwerving leiden. Kortom, iedereen wint erbij.',
      notes: ['Deux parties symétriques (studenten / bedrijven) annoncées dès la 1re phrase.', 'Connecteurs + inversion : Bovendien is…, Ten eerste is…, Daarnaast brengen…, Tenslotte kan…', 'Reprend les idées du PPT (dia 13) avec ses propres mots — c’est ce qui est attendu.'],
    },
  },
  {
    id: 'o1-verantwoordelijkheden', dossier: 1, session: 'janvier', theme: 'Taken en vaardigheden van een BA', format: 'spreekbeurt', ...SP,
    prompt: 'Spreek over de verantwoordelijkheden (= taken) en de vaardigheden (= competenties) van een business analyst.',
    promptFr: 'Spreekbeurt de 2 minutes : les responsabilités et les compétences d’un BA.',
    source: 'Syllabus p. 24-28 + PPT dossier 1 (dia 15-16, 23, 27)',
    useVocab: ['de belanghebbende', 'in kaart brengen', 'de behoefte', 'de eis', 'de specificatie', 'de oplossing', 'analyseren', 'kritisch nadenken', 'de communicatie', 'de schakel'],
    phrases: ['Een BA is verantwoordelijk voor …', 'Hij/zij zorgt voor …', 'Zijn/haar functie omvat …', 'Hij/zij fungeert als …', 'Eerst en vooral moet een BA …', 'Dan moet een BA ook over … beschikken.', 'Tenslotte moet een BA in staat zijn om … te …'],
    model: {
      text: 'Een business analyst vormt de brug tussen de business en IT. Hij of zij is in de eerste plaats verantwoordelijk voor het analyseren van de behoeften van een organisatie. Concreet brengt een BA de wensen en eisen van de stakeholders in kaart, documenteert hij die en vertaalt hij ze naar functionele specificaties voor de ontwikkelaars. Daarnaast houdt een BA zich bezig met het optimaliseren van bedrijfsprocessen en het analyseren van data om beslissingen te ondersteunen. Om die taken goed uit te voeren, moet een BA over verschillende vaardigheden beschikken. Eerst en vooral moet hij analytisch en kritisch kunnen nadenken. Dan moet hij ook over sterke communicatieve vaardigheden beschikken: actief luisteren, de juiste vragen stellen en complexe informatie eenvoudig uitleggen. Vaak wordt van een BA ook verwacht dat hij kan onderhandelen. Tenslotte moet een goede BA in staat zijn om mensen, processen en technologie met elkaar te verbinden. Kortom, een BA is een echte analytische octopus.',
      notes: ['Deux blocs annoncés : taken puis vaardigheden (respecte la consigne).', 'Reprend les taalfuncties du syllabus p. 24 et p. 28 (verantwoordelijk voor, houdt zich bezig met, moet beschikken over, in staat zijn om … te …).', 'Nominalisation « het analyseren van » : registre B2 professionnel.', 'Image du PPT (« analytische octopus ») réutilisée en conclusion.'],
    },
  },
  {
    id: 'o1-aantrekkelijk', dossier: 1, session: 'janvier', theme: 'Motivatie voor het beroep', format: 'spreekbeurt', ...SP,
    prompt: 'Wat vind je aantrekkelijk aan de job van business analyst? Wat motiveert je om BA te worden?',
    promptFr: 'Ce qui t’attire dans le métier de BA et ce qui te motive.',
    source: 'PPT dossier 1 (dia 22 et 28)', useVocab: ['aantrekkelijk', 'de afwisseling', 'de uitdaging', 'samenwerken', 'het maatschappelijk belang'],
    phrases: ['Wat ik aantrekkelijk aan deze job vind, is … ', 'Wat mij het meest aantrekt, is …', 'Ik vind het leuk dat ik … + catapulte', 'Bovendien vind ik het spannend om … te + infinitief', 'Ik hou van deze functie omdat ik … + catapulte'],
    model: {
      text: 'Er zijn verschillende redenen waarom ik business analyst wil worden. Wat mij het meest aantrekt, is de combinatie van business en technologie. Ik vind het leuk dat ik met heel verschillende mensen samenwerk: klanten, gebruikers, managers en ontwikkelaars. Ten tweede is de job heel afwisselend. Zoals Mariëlle van PinkRoccade zegt, is geen enkele werkdag hetzelfde. Bovendien vind ik het spannend om een concreet probleem te analyseren en een oplossing te vinden die echt waarde creëert voor een organisatie. Tenslotte motiveert het mij dat het beroep evolueert, bijvoorbeeld door AI: ik zal altijd nieuwe dingen moeten leren. Kortom, ik hou van deze functie omdat ik er mijn analytische en mijn sociale vaardigheden kan combineren.',
      notes: ['Utilise exactement les structures du PPT (dia 22) avec la bonne syntaxe (« + catapulte », « te + infinitief »).', 'Référence à un témoignage du cours (Mariëlle) : montre que tu as travaillé le dossier.', 'Inversion après Ten tweede / Bovendien / Tenslotte.'],
    },
  },
  {
    id: 'o1-ideale-ba', dossier: 1, session: 'janvier', theme: 'De ideale BA', format: 'open vraag', ...OV,
    prompt: 'Welke business analyst wil jij worden? Welke must-haves vind je het belangrijkst?',
    promptFr: 'Quel BA veux-tu devenir ? Quels « must-haves » sont pour toi essentiels ?',
    source: 'Syllabus p. 28 + PPT dossier 1 (dia 23-24)', useVocab: ['de competentie', 'beschikken over', 'in staat zijn', 'stressbestendig', 'nauwkeurig'],
    phrases: ['Een belangrijk aspect van het werk van een BA is …', 'Een goede BA heeft uitgebreide kennis van …', 'Ik wil een BA worden die …'],
  },
  {
    id: 'o1-getuigenis', dossier: 1, session: 'janvier', theme: 'Getuigenissen (Salah, Thomas, Mariëlle)', format: 'open vraag', ...OV,
    prompt: 'Vertel wat je weet over de job van Salah bij Deloitte of van Thomas bij FOD Financiën. Wat spreekt je aan in hun ervaring?',
    promptFr: 'Résume le témoignage de Salah (Deloitte) ou de Thomas (SPF Finances) et dis ce qui te parle.',
    source: 'Syllabus p. 22, 27 + PPT dossier 1 (dia 8-10, 21)', useVocab: ['de schakel', 'de behoefte identificeren', 'onthalen', 'de werksfeer', 'de flexibiliteit'],
    phrases: ['Hij legt uit dat …', 'Volgens hem …', 'Wat mij aanspreekt in zijn verhaal, is dat …'],
    model: {
      text: 'Thomas werkt als business analyst bij de FOD Financiën. Hij legt uit dat een BA de brug vormt tussen de business en IT: hij moet ervoor zorgen dat de communicatie tussen beide goed verloopt. Toen hij begon, had hij geen voorkennis van de job, maar hij volgde een opleidingstraject en hij werd goed onthaald: een coach en een mentor beantwoordden zijn vragen. Wat hij het leukste vindt, is dat hij zijn werkdagen vrij kan organiseren. Volgens hem is de werksfeer heel goed, met een combinatie van serieus werken en ontspanning. Wat mij aanspreekt in zijn verhaal, is het maatschappelijke belang: hij werkt niet alleen voor een bedrijf, maar ook een beetje voor het land.',
      notes: ['Discours indirect (Hij legt uit dat …) avec verbe final.', 'Passif à l’imparfait : hij werd goed onthaald.', 'Fin personnelle : toujours terminer par TON avis.'],
    },
  },
  // ---------------------------------------------------------------- DOSSIER 2 (janvier)
  {
    id: 'o2-afdelingen', dossier: 2, session: 'janvier', theme: 'Structuur van een bedrijf', format: 'discussie', ...OV,
    prompt: 'Met welke afdeling ga je in het kader van je stage werken? Met welke afdeling moet een BA volgens jou het meest samenwerken, en waarom?',
    promptFr: 'Avec quel département travailles-tu en stage ? Avec quel département un BA doit-il le plus collaborer ?',
    subQuestions: ['Wat zijn de belangrijkste taken van deze afdeling?', 'Wat kan een BA doen om de communicatie tussen afdelingen te verbeteren?', 'Welke afdeling lijkt jou het moeilijkst om mee samen te werken?'],
    source: 'Syllabus p. 46-47', useVocab: ['de afdeling', 'de IT-afdeling', 'de klantendienst', 'de personeelsdienst', 'samenwerken met', 'de communicatie'],
    phrases: ['Tijdens mijn stage werk ik vooral samen met …', 'Die afdeling houdt zich bezig met …', 'Volgens mij moet een BA het meest samenwerken met …, omdat …'],
    model: {
      text: 'Tijdens mijn stage zal ik vooral met de [IT-afdeling] werken. Die afdeling houdt zich bezig met de infrastructuur, de software, de support en de beveiliging van de data. Volgens mij moet een business analyst het meest samenwerken met de IT-afdeling, omdat hij de behoeften van de business moet vertalen naar technische specificaties. Toch is de samenwerking met de klantendienst ook heel belangrijk: die afdeling kent de klachten en de problemen van de klanten het best. Om de communicatie tussen afdelingen te verbeteren, kan een BA regelmatige vergaderingen organiseren en duidelijke verslagen schrijven. Zo weet iedereen wat er beslist is.',
      notes: ['Futur (zal … werken) pour un stage à venir — adapte au présent si tu es déjà en stage.', 'Nuance avec « Toch » + inversion.', 'om … te + infinitif pour exprimer le but.'],
    },
  },
  {
    id: 'o2-stakeholders', dossier: 2, session: 'janvier', theme: 'Stakeholders', format: 'discussie', ...OV,
    prompt: 'Met welke interne en externe stakeholders komt een BA in contact? Welke verwachtingen en noden kunnen ze hebben ten aanzien van de BA?',
    promptFr: 'Parties prenantes internes et externes d’un BA ; leurs attentes envers lui.',
    source: 'Syllabus p. 47-48', useVocab: ['de belanghebbende', 'de eindgebruiker', 'de leverancier', 'de aandeelhouder', 'de verwachting', 'de nood', 'behoefte hebben aan'],
    phrases: ['Ik verwacht dat de business analyst …', 'Vanuit ons perspectief is het belangrijk dat …', 'Een van onze prioriteiten is dat …', 'Wij hebben nood aan duidelijke communicatie over …', 'Wij moeten kunnen rekenen op …'],
    model: {
      text: 'Een BA staat op het kruispunt van business en IT en werkt dus met heel wat stakeholders samen. De interne belanghebbenden werken aan het project mee: het management, de projectleider, de ontwikkelaars en de medewerkers van de afdelingen. De externe stakeholders zijn bijvoorbeeld de klanten, de eindgebruikers, de leveranciers of de overheid. Elke groep heeft andere verwachtingen. Het management verwacht dat het project waarde creëert en binnen het budget blijft. De ontwikkelaars hebben nood aan duidelijke en volledige specificaties. De eindgebruikers willen vooral een systeem dat gebruiksvriendelijk is. Een BA moet dus voortdurend balanceren tussen strategische, operationele en menselijke verwachtingen.',
      notes: ['Distingue clairement interne / externe (définition du syllabus).', 'Réutilise la synthèse du syllabus (strategisch – operationeel – menselijk) en conclusion.', 'Relative « een systeem dat gebruiksvriendelijk is » : dat pour un het-woord.'],
    },
  },
  {
    id: 'o2-top3', dossier: 2, session: 'janvier', theme: 'Loon, bedrijfswagen of leuke collega’s?', format: 'discussie', ...OV,
    prompt: 'Wat vind jij het belangrijkst in een job? Kies je top 3 (een goed salaris, werkzekerheid, thuiswerken, flexibele werkuren, sympathieke collega’s, kansen om te leren…) en verdedig je keuze.',
    promptFr: 'Ton top 3 de ce qui compte dans un emploi — argumente et convaincs.',
    source: 'Syllabus p. 49-50', useVocab: ['het salaris', 'de werkzekerheid', 'thuiswerken', 'de werksfeer', 'de doorgroeimogelijkheid', 'de balans tussen werk en privé'],
    phrases: ['Ik vind dat …', 'Persoonlijk denk ik dat …', 'Ik geef de voorkeur aan … omdat …', 'Daar ben ik het mee eens.', 'Ik ben het er niet mee eens.', 'Dat kan wel zijn, maar …', 'Voor mij is … belangrijker dan …'],
    model: {
      text: 'Voor mij staan kansen om te leren en te groeien op de eerste plaats. Aan het begin van je carrière is het volgens mij belangrijker om veel te leren dan om meteen een hoog salaris te verdienen. Op de tweede plaats kies ik sympathieke collega’s, want je brengt meer tijd door met je collega’s dan met je familie. Een goede werksfeer helpt ook om stress te vermijden. Op de derde plaats staat een goede balans tussen werk en privé, bijvoorbeeld dankzij flexibele werkuren of thuiswerken. Natuurlijk is een goed salaris ook belangrijk, dat kan wel zijn, maar voor mij is het geen prioriteit. Ik denk dat een gemotiveerde werknemer op lange termijn ook beter betaald wordt.',
      notes: ['Classement explicite (op de eerste / tweede / derde plaats) + justification pour chaque point.', 'Comparatif : belangrijker dan.', 'Concession pour anticiper l’objection (dat kan wel zijn, maar …) : très valorisé en discussion.'],
    },
  },
  {
    id: 'o2-werk-vinden', dossier: 2, session: 'janvier', theme: 'Diploma op zak … en dan?', format: 'discussie', ...OV,
    prompt: 'Wat kan een pas afgestudeerde helpen om snel werk te vinden? Welke drie elementen vind je het belangrijkst? Wat kun je tijdens je studies al doen?',
    promptFr: 'Ce qui aide un jeune diplômé à trouver vite un emploi ; ce que tu peux déjà faire pendant tes études.',
    source: 'Syllabus p. 51-52', useVocab: ['de werkervaring', 'de talenkennis', 'het netwerk', 'het cv', 'de sollicitatievaardigheden', 'de flexibiliteit'],
    phrases: ['Volgens mij is … belangrijk om snel werk te vinden.', '… kan helpen, omdat …', 'Het belangrijkste element is volgens mij …', 'Tijdens mijn studies kan ik …'],
  },
  {
    id: 'o2-contract', dossier: 2, session: 'janvier', theme: 'Contract en type werkgever', format: 'discussie', ...OV,
    prompt: 'Hoe zou jij later het liefst werken: met een vast contract, een contract van bepaalde duur of als zelfstandige? Voor welk type werkgever (multinational, kmo, start-up, overheid…) zou je het liefst werken?',
    promptFr: 'Type de contrat et d’employeur préférés — avantages et inconvénients.',
    source: 'Syllabus p. 53-56', useVocab: ['het contract van onbepaalde duur', 'de zelfstandige', 'de multinational', 'de kmo', 'de overheid', 'de werkzekerheid', 'de doorgroeimogelijkheid'],
    phrases: ['Ik zou het liefst met een vast contract werken, omdat …', 'Een voordeel van werken voor … is dat …', 'Een nadeel is dat …', 'Bij … heb je meer/minder … dan bij …', 'Enerzijds …, maar anderzijds …'],
    model: {
      text: 'Bij mijn eerste baan zou ik het liefst met een vast contract werken, omdat werkzekerheid voor mij belangrijk is. Later zou ik eventueel als zelfstandig consultant willen werken, maar eerst wil ik ervaring opdoen. Wat het type werkgever betreft, aarzel ik tussen een multinational en een kmo. Enerzijds biedt een multinational meer doorgroeimogelijkheden, opleidingen en een internationale omgeving. Anderzijds is de sfeer in een kmo vaak informeler en krijg je sneller verantwoordelijkheid. Een nadeel van een multinational is dat je soms maar een klein onderdeel van het project ziet. Volgens mij is een middelgroot bedrijf daarom de interessantste keuze voor een junior BA.',
      notes: ['Conditionnel (zou … werken) pour un souhait.', 'Enerzijds … anderzijds + inversion.', 'Superlatif : de interessantste keuze.'],
    },
  },
  // ---------------------------------------------------------------- DOSSIER 6, points 1-2 (janvier)
  {
    id: 'o6-voor', dossier: 6, session: 'janvier', theme: 'Vóór de stage – wat verwacht ik?', format: 'spreekbeurt', ...SP,
    prompt: 'Stel je stage en je verwachtingen voor (± 2 minuten).',
    promptFr: 'Présente ton stage et tes attentes (mini-gesprek de 2 minutes).',
    subQuestions: ['Waar ga je stage lopen? Stel het bedrijf kort voor.', 'Waarom heb je voor dit bedrijf of deze stage gekozen?', 'Wat verwacht je van je stage?', 'Welke taken zal je krijgen?', 'Over welke kwaliteiten beschik je al?', 'Welke vaardigheden kan je al goed gebruiken?', 'Wat wil je tijdens je stage graag leren of verbeteren?'],
    source: 'Syllabus p. 129 + DOCX « Mijn stageparcours vóór de stage » + PPT « Vóór de stage »',
    useVocab: ['stage lopen bij', 'gevestigd zijn in', 'actief zijn in de … sector', 'zich bezighouden met', 'de kmo', 'werknemers in dienst hebben', 'nauwkeurig', 'leergierig', 'zelfstandig', 'de troef', 'ervaring opdoen'],
    phrases: ['Ik ga stage lopen bij …', 'Het bedrijf is gevestigd in …', 'Het bedrijf is actief in de … sector.', 'Het bedrijf houdt zich bezig met … / biedt … aan.', 'Ik heb voor dit bedrijf gekozen omdat …', 'Wat mij vooral aanspreekt, is …', 'Ik hoop dat ik … zal leren.', 'Ik denk dat ik vooral … zal moeten doen.', 'Een van mijn sterke punten is …', 'Tijdens mijn stage wil ik graag leren om … te …'],
    model: {
      text: 'Volgend semester ga ik stage lopen bij een bedrijf dat DataSolutions heet. Het bedrijf is gevestigd in Brussel en is actief in de IT-sector. DataSolutions is gespecialiseerd in data-analyse en digitale oplossingen voor bedrijven. Het helpt organisaties om hun gegevens beter te gebruiken en hun werkprocessen te verbeteren. Het is een middelgroot bedrijf met ongeveer 150 werknemers. De belangrijkste klanten zijn banken en verzekeringsmaatschappijen. Ik heb voor dit bedrijf gekozen omdat ik geïnteresseerd ben in technologie en data-analyse. Tijdens mijn stage zal ik samenwerken met business analysts en deelnemen aan verschillende projecten. Ik hoop dat ik mijn kennis in de praktijk kan toepassen en veel ervaring kan opdoen. Ik denk dat ik over verschillende kwaliteiten beschik die belangrijk zijn voor mijn stage. Ten eerste ben ik leergierig en nauwkeurig. Daarnaast kan ik goed samenwerken en luister ik graag naar de ideeën van anderen. Tenslotte wil ik graag mijn communicatieve vaardigheden verder ontwikkelen, vooral in het Nederlands.',
      notes: ['Texte modèle du cours (DOCX « Voorbeeldtekst – Mijn stagebedrijf ») : remplace DataSolutions par TON entreprise réelle.', 'Suit l’ordre des 7 questions : entreprise → choix → attentes → tâches → qualités → compétences → objectifs.', 'Futur avec zal + infinitif final ; « Ik hoop dat … kan toepassen » (catapulte).', 'Inversion : Ten eerste ben ik…, Daarnaast kan ik…, luister ik…'],
    },
  },
  {
    id: 'o6-begin', dossier: 6, session: 'janvier', theme: 'Begin van de stage – mijn eerste indrukken', format: 'discussie', ...OV, speakSec: 120,
    prompt: 'Hoe waren je eerste dagen op je stage? Beschrijf het onthaal, je team, je taken en de werksfeer.',
    promptFr: 'Tes premières impressions de stage (stage-speeddate : comparer avec un autre étudiant).',
    subQuestions: ['Hoe werd je onthaald?', 'Hoe ziet je team eruit en met wie werk je samen?', 'Wat zijn je belangrijkste taken op dit moment?', 'Hoe ziet een typische stagedag eruit?', 'Hoe zou je de werksfeer beschrijven?', 'Wat heeft je tot nu toe het meest verrast?'],
    source: 'Syllabus p. 130', useVocab: ['onthalen', 'de mentor', 'de werksfeer', 'de werkomgeving', 'verrassen', 'een typische stagedag'],
    phrases: ['Dat herken ik. Bij ons …', 'Dat is bij mij helemaal anders, want …', 'Bij ons gaat dat op dezelfde manier.', 'Wat bedoel je precies met …?', 'Wat heeft jou het meest verrast?'],
    model: {
      text: 'Mijn eerste dagen waren intensief maar heel positief. Ik werd goed onthaald door mijn mentor, [naam], die me het bedrijf en de belangrijkste tools heeft voorgesteld. Ik werk in een team van [zes] mensen: twee business analysts, drie ontwikkelaars en een projectleider. Op dit moment bestaat mijn taak vooral uit het documenteren van processen en het voorbereiden van workshops met de gebruikers. Een typische stagedag begint om negen uur met een korte stand-up meeting. Daarna werk ik aan mijn analyses en ’s namiddags heb ik vaak vergaderingen. De werksfeer is ontspannen maar professioneel. Wat mij het meest verrast heeft, is dat ik al snel bij echte klantvergaderingen mocht zijn.',
      notes: ['Passif : ik werd goed onthaald.', 'Relative avec verbe final : die me … heeft voorgesteld.', '« bestaan uit » + nominalisation (het documenteren van).', 'À personnaliser : remplace les [ ] par ta réalité — ne récite pas un texte inventé.'],
    },
  },
  // ---------------------------------------------------------------- DOSSIER 6, points 3-4 (juin)
  {
    id: 'o6-uitdaging', dossier: 6, session: 'juin', theme: 'Halverwege – een uitdaging uit mijn stage', format: 'spreekbeurt', prepSec: 120, speakSec: 180,
    prompt: 'Vertel over één concrete uitdaging uit je stage (2 à 3 minuten): de situatie, het probleem, wat jij gedaan hebt, het resultaat en wat je eruit geleerd hebt.',
    promptFr: 'Raconte un défi concret de ton stage (situation → problème → action → résultat → leçon).',
    subQuestions: ['Welke taken kan je nu al zelfstandig uitvoeren?', 'Wat gaat goed? Wat vind je nog moeilijk?', 'Welke feedback heb je al gekregen en wat heb je dankzij die feedback veranderd?'],
    source: 'Syllabus p. 131', useVocab: ['de uitdaging', 'aanpakken', 'de feedback', 'de autonomie', 'zelfstandig', 'ontwikkelen'],
    phrases: ['Eerst …', 'Dan …', 'Vervolgens …', 'Daarna …', 'Tenslotte …', 'Ik heb daaruit geleerd dat …'],
    model: {
      text: 'Halverwege mijn stage kreeg ik een echte uitdaging. De situatie was de volgende: de klantendienst klaagde dat het team te veel tijd verloor met dubbele bestellingen. Mijn manager vroeg me om het probleem te analyseren. Eerst heb ik gesprekken gevoerd met drie medewerkers om het proces te begrijpen. Dan heb ik de data van de laatste zes maanden geanalyseerd. Vervolgens heb ik een schema van het proces gemaakt en ontdekt dat er geen automatische controle was. Daarna heb ik twee oplossingen voorgesteld aan het team. Tenslotte hebben we samen de eenvoudigste oplossing gekozen. Het resultaat was positief: het aantal fouten is met de helft gedaald. Mijn mentor gaf me wel als feedback dat ik mijn presentatie korter moest maken. Ik heb daaruit geleerd dat een goede analyse pas waarde heeft als je ze duidelijk communiceert.',
      notes: ['Suit exactement les taalfuncties du syllabus (Eerst → Dan → Vervolgens → Daarna → Tenslotte) avec inversion à chaque fois.', 'Structure situatie – probleem – actie – resultaat – les (proche de la méthode STAR).', 'dalen → zijn gedaald ; discours indirect au passé (dat ik … moest maken).'],
    },
  },
  {
    id: 'o6-einde', dossier: 6, session: 'juin', theme: 'Einde van de stage – toen en nu', format: 'discussie', prepSec: 90, speakSec: 150,
    prompt: 'Blik terug op je stage: wat heb je geleerd, welke vaardigheid heb je het meest ontwikkeld en hoe ziet je professionele toekomst eruit?',
    promptFr: 'Bilan de stage : apprentissages, évolution, projet professionnel.',
    subQuestions: ['Waar ben je het meest trots op?', 'Wat heb je over jezelf geleerd?', 'Wat zou je achteraf anders doen?', 'Heeft je stage je beeld van de job van BA veranderd?', 'Zou je later in dit bedrijf, deze sector of deze functie willen werken?', 'Wat is je volgende professionele doel?'],
    source: 'Syllabus p. 132', useVocab: ['terugblikken op', 'trots zijn op', 'het leerproces', 'achteraf', 'de balans opmaken'],
    phrases: ['Voor mijn stage dacht ik dat … Nu weet ik dat …', 'Voor mijn stage wilde ik … Nu heb ik …', 'Ik dacht dat ik goed/minder goed was in … Nu heb ik gemerkt dat …', 'In het begin vond ik … moeilijk. Nu …', 'Mijn belangrijkste doel was … Uiteindelijk …'],
    model: {
      text: 'Als ik terugblik op mijn stage, ben ik vooral trots op mijn eindpresentatie voor het management. Voor mijn stage dacht ik dat een business analyst vooral met data werkte. Nu weet ik dat communicatie minstens even belangrijk is: je moet voortdurend luisteren, doorvragen en uitleggen. In het begin vond ik het moeilijk om in een vergadering het woord te nemen, zeker in het Nederlands. Nu durf ik mijn mening te geven en kan ik een vergadering zelfs samenvatten. Achteraf zou ik sneller om feedback vragen. Mijn beeld van de job is dus veranderd: het is menselijker dan ik dacht. Later zou ik graag in de [financiële] sector werken, en mijn volgende doel is een certificaat in business analysis behalen.',
      notes: ['Utilise les structures « toen en nu » du syllabus (Voor mijn stage dacht ik dat … Nu weet ik dat …).', 'Conditionnel pour le regret (achteraf zou ik …).', 'veranderen → is veranderd (le sujet change).'],
    },
  },
  // ---------------------------------------------------------------- DOSSIER 3 (juin)
  {
    id: 'o3-beroepen', dossier: 3, session: 'juin', theme: 'Over beroepen gesproken', format: 'open vraag', ...OV,
    prompt: 'Welk soort beroep wil je later uitoefenen en waarom? Welke factoren zullen doorslaggevend zijn bij het kiezen van een baan? Waar zie je jezelf over 10 jaar?',
    promptFr: 'Ton futur métier, les critères décisifs, où tu te vois dans 10 ans.',
    source: 'Syllabus p. 76', useVocab: ['een beroep uitoefenen', 'doorslaggevend', 'de loopbaan', 'carrière maken', 'het vooruitzicht', 'ambitieus'],
    phrases: ['Later wil ik graag als … werken.', 'Doorslaggevend voor mij is …', 'Over tien jaar zie ik mezelf als …', 'Ik ben vrij ambitieus, want …'],
  },
  {
    id: 'o3-stage-vinden', dossier: 3, session: 'juin', theme: 'Een stage vinden / in het buitenland werken', format: 'open vraag', ...OV,
    prompt: 'Welke middelen bestaan er om een stage te vinden? Hoe heb jij je stage gevonden? Zou je bereid zijn om een job in het buitenland te aanvaarden? Onder welke omstandigheden?',
    promptFr: 'Moyens de trouver un stage ; ton expérience ; travailler à l’étranger ?',
    source: 'Syllabus p. 76', useVocab: ['de jobadvertentie', 'de vacature', 'solliciteren naar', 'het netwerk', 'de jobbeurs', 'aanvaarden', 'het uitzendbureau'],
    phrases: ['Je kan een stage vinden via …', 'Ik heb mijn stage gevonden dankzij …', 'Ik zou een job in het buitenland aanvaarden op voorwaarde dat …'],
  },
  {
    id: 'o3-profiel', dossier: 3, session: 'juin', theme: 'Jobaanbiedingen en mijn profiel', format: 'open vraag', ...OV,
    prompt: 'Kies een van de vacatures (The Park, FKS, DAS). Past jouw profiel bij die vacature? Welke kennis, vaardigheden of ervaring zou je tijdens een sollicitatiegesprek benadrukken?',
    promptFr: 'Ton profil correspond-il à une des offres du syllabus ? Qu’est-ce que tu mettrais en avant ?',
    source: 'Syllabus p. 81-85', useVocab: ['de vacature', 'het profiel', 'beschikken over', 'stressbestendig', 'gestructureerd', 'proactief', 'aan de eisen voldoen'],
    phrases: ['Mijn profiel past goed bij … omdat …', 'Ik zou vooral benadrukken dat …', 'Ik voldoe aan de meeste eisen: …', 'Een concreet voorbeeld daarvan is …'],
    model: {
      text: 'De vacature die mij het meest aanspreekt, is de stage van FKS in Hasselt. FKS implementeert Odoo bij bedrijven en zoekt een analytische BA die de processen van de klant analyseert voordat er een oplossing wordt voorgesteld. Ik denk dat mijn profiel daar goed bij past. Ten eerste heb ik in mijn opleiding veel aan procesanalyse gedaan. Ten tweede ben ik gestructureerd en nauwkeurig. Tijdens een sollicitatiegesprek zou ik vooral benadrukken dat ik goed kan luisteren en de juiste vragen kan stellen, want volgens FKS is kennis van bedrijven belangrijker dan kennis van Odoo. Een concreet voorbeeld is [een groepsproject waarin ik de behoeften van een kmo in kaart heb gebracht]. Wat ik nog moet ontwikkelen, is mijn kennis van ERP-systemen, maar ik leer snel.',
      notes: ['Lien explicite entre l’offre (exigences) et ton profil (preuves).', 'Passif dans la subordonnée : voordat er een oplossing wordt voorgesteld.', 'Point faible présenté positivement en fin.'],
    },
  },
  {
    id: 'o3-vaardigheden', dossier: 3, session: 'juin', theme: 'Welke vaardigheden heb jij?', format: 'open vraag', ...OV,
    prompt: 'Kies twee vaardigheden die bij jou passen (sociaal, flexibel, stressbestendig, georganiseerd, zelfstandig, betrouwbaar, stipt…) en geef bij elke competentie een concreet voorbeeld. Heb je al gewerkt? Wat heb je daar geleerd?',
    promptFr: 'Deux compétences qui te correspondent, chacune avec un exemple concret ; ton expérience de travail.',
    source: 'Syllabus p. 85', useVocab: ['stressbestendig', 'georganiseerd', 'zelfstandig', 'betrouwbaar', 'stipt', 'de studentenjob', 'de werkervaring'],
    phrases: ['Ik ben vrij … Een voorbeeld daarvan is …', 'In mijn studentenjob moest ik …', 'Daar heb ik geleerd om …'],
  },
  {
    id: 'o3-sollicitatie', dossier: 3, session: 'juin', theme: 'Het sollicitatiegesprek', format: 'rollenspel', prepSec: 120, speakSec: 240,
    prompt: 'Rollenspel: je hebt vandaag een interview voor je stage. Beantwoord de vragen van de rekruteerder en stel op het einde twee vragen over de stage.',
    promptFr: 'Jeu de rôle : entretien de stage. Prépare les questions probables et deux questions à poser au recruteur.',
    subQuestions: ['Kunt u zich even voorstellen?', 'Waarom solliciteert u voor deze stage?', 'Wat zijn uw sterke en zwakke punten?', 'Wat weet u over ons bedrijf?', 'Hoe reageert u op stress?', 'Waar ziet u zichzelf over vijf jaar?', 'Hebt u nog vragen voor ons?'],
    source: 'Syllabus p. 80, 84-86', useVocab: ['het sollicitatiegesprek', 'de rekruteerder', 'de motivatie', 'het sterke punt', 'het zwakke punt', 'stressbestendig', 'de functiebeschrijving'],
    phrases: ['Ik solliciteer voor deze stage omdat …', 'Mijn grootste troef is …', 'Een zwak punt van mij is …, maar ik werk eraan door …', 'Mag ik vragen hoe … verloopt?', 'Hoe ziet een typische werkdag van een stagiair eruit?'],
  },
  // ---------------------------------------------------------------- DOSSIER 4 (juin)
  {
    id: 'o4-communicatie', dossier: 4, session: 'juin', theme: 'Communiceren als BA', format: 'open vraag', ...OV,
    prompt: 'Met wie moet een business analyst vaak communiceren? Bel je liever of stuur je liever een e-mail? Wat is moeilijk aan telefoneren in een vreemde taal?',
    promptFr: 'Avec qui le BA communique ; téléphone ou mail ; difficultés au téléphone en langue étrangère.',
    source: 'Syllabus p. 88-89', useVocab: ['de communicatie', 'opbellen', 'de e-mail', 'de verbinding', 'het misverstand', 'beleefd'],
    phrases: ['Ik bel liever, omdat …', 'Een e-mail is handiger als …', 'Wat ik moeilijk vind aan telefoneren in het Nederlands, is dat …'],
  },
  {
    id: 'o4-afspraak', dossier: 4, session: 'juin', theme: 'Even bellen', format: 'telefoongesprek', prepSec: 90, speakSec: 120,
    prompt: 'Telefoongesprek: je belt een projectmanager om een afspraak vast te leggen om een project te bespreken. Stel jezelf voor, vraag wanneer de persoon tijd heeft, stel een datum en uur voor en bevestig de afspraak.',
    promptFr: 'Appel : fixer un rendez-vous avec un chef de projet.',
    source: 'Syllabus p. 94-95', useVocab: ['opbellen', 'de afspraak', 'vastleggen', 'beschikbaar', 'bevestigen'],
    phrases: ['Goedemiddag, met …, business analyst bij …', 'Ik bel u in verband met …', 'Wanneer zou het u passen?', 'Laten we afspreken op … om …', 'Dus we zien elkaar maandag om 14u in lokaal E101, klopt dat?', 'Dank u wel voor uw tijd.'],
    model: {
      text: '— Goedemiddag, met [naam], business analyst bij [bedrijf]. Spreek ik met mevrouw Janssens?\n— Daar spreekt u mee.\n— Ik bel u in verband met het project rond het nieuwe klantenportaal. Ik zou graag de eerste resultaten van mijn analyse met u bespreken. Wanneer zou het u passen?\n— Deze week is het moeilijk.\n— Dat begrijp ik. Past dinsdag 14 mei om 10 uur voor u?\n— Dinsdag kan ik pas om 14 uur.\n— Prima, laten we dan dinsdag om 14 uur afspreken. Dus we zien elkaar dinsdag om 14 uur in lokaal E101, klopt dat?\n— Dat klopt.\n— Ik stuur u nog een uitnodiging per e-mail. Dank u wel voor uw tijd en nog een prettige dag!',
      notes: ['Registre formel : u, uw, mevrouw.', 'Les 4 étapes de la consigne sont toutes présentes (se présenter → disponibilité → proposition → confirmation).', 'Reformulation de confirmation (« Dus … klopt dat? ») : réflexe du spiekbriefje p. 95.'],
    },
  },
  {
    id: 'o4-misverstand', dossier: 4, session: 'juin', theme: 'Een misverstand rechtzetten', format: 'telefoongesprek', prepSec: 90, speakSec: 120,
    prompt: 'Een stakeholder heeft een requirement verkeerd geïnterpreteerd. Je belt om het misverstand te corrigeren: leg uit wat verkeerd begrepen werd, verduidelijk, stel de persoon gerust en eindig vriendelijk.',
    promptFr: 'Appel : corriger un malentendu sur une exigence.',
    source: 'Syllabus p. 94-95', useVocab: ['het misverstand', 'verduidelijken', 'bedoelen', 'geruststellen', 'de requirement'],
    phrases: ['Er is blijkbaar een misverstand over …', 'Wat wij bedoelen is …', 'Als ik het goed begrijp, dan …', 'Maakt u zich geen zorgen, …', 'Prima, dan is alles duidelijk.'],
  },
  {
    id: 'o4-vergadering', dossier: 4, session: 'juin', theme: 'Business case – webshop EasyFit', format: 'rollenspel', prepSec: 180, speakSec: 240,
    prompt: 'Vergadering in groep van 3 (BA, klantendienst, IT): de webshop EasyFit krijgt klachten over late leveringen, foutieve bestellingen en een onduidelijke bestelpagina. Als BA-stagiair presenteer je je analyse van het bestelproces en stel je oplossingen voor.',
    promptFr: 'Réunion : tu présentes ton analyse du processus de commande et proposes des solutions.',
    source: 'Syllabus p. 100-103', useVocab: ['de bestelling', 'de foutieve bestelling', 'het voorraadbeheer', 'het klantenportaal', 'de synchronisatie', 'het validatiesysteem', 'de klanttevredenheid', 'dalen', 'verminderen'],
    phrases: ['Ik heb gemerkt dat …', 'Volgens mijn analyse …', 'Een mogelijke oplossing is …', 'Begrijp ik goed dat …?', 'Dus we moeten … verbeteren?', 'Laten we afronden.'],
    model: {
      text: 'Goedemorgen allemaal, bedankt om aanwezig te zijn. Ik heb het volledige bestelproces geanalyseerd, van de bestelling tot de levering. Volgens mijn analyse zijn er drie grote problemen. Ten eerste is de voorraadinformatie in de webshop niet altijd correct: producten die niet beschikbaar zijn, kunnen toch besteld worden. Ten tweede worden de klantgegevens manueel in het CRM-systeem ingevoerd, wat tot foutieve facturen en leveringen leidt. Ten derde vinden klanten de bestelpagina verwarrend. Een mogelijke oplossing is een automatische synchronisatie tussen de webshop en het magazijnsysteem. Daarnaast stel ik een validatiesysteem voor dat dubbele bestellingen detecteert. Begrijp ik goed dat de klantendienst vooral klachten over leveringen krijgt? En is zo’n synchronisatie technisch haalbaar? Ons doel is dat het aantal fouten daalt en dat de klanttevredenheid stijgt.',
      notes: ['Ouverture polie + annonce du plan (drie grote problemen).', 'Passif : kunnen besteld worden, worden ingevoerd.', 'Relatif « wat » pour reprendre toute une proposition (wat tot … leidt).', 'Questions de vérification aux autres rôles : montre l’interaction attendue en réunion.'],
    },
  },
  {
    id: 'o4-ba-vergadering', dossier: 4, session: 'juin', theme: 'Een vergadering bijwonen', format: 'open vraag', ...OV,
    prompt: 'Heb je al een vergadering in het Nederlands bijgewoond? Wat doet een BA in een vergadering? Wat doe je als je iets niet begrijpt tijdens een vergadering?',
    promptFr: 'Rôle du BA en réunion ; que faire quand on ne comprend pas.',
    source: 'Syllabus p. 98-99', useVocab: ['een vergadering bijwonen', 'de agenda', 'de notulen', 'samenvatten', 'de voorzitter', 'een akkoord bereiken'],
    phrases: ['Mag ik iets vragen?', 'Wat bedoel je precies?', 'Kan je dat herhalen?', 'Dus, als ik het goed begrijp …', 'Kortom …'],
  },
  // ---------------------------------------------------------------- DOSSIER 5 (juin)
  {
    id: 'o5-digitaal', dossier: 5, session: 'juin', theme: 'Hoe digitaal ben jij?', format: 'open vraag', ...OV,
    prompt: 'Wat is jouw favoriete technologie? Wat vind jij het grootste voordeel en het grootste gevaar van digitale media? Kan jij een dag zonder technologie?',
    promptFr: 'Ta technologie préférée ; avantage et danger des médias numériques ; une journée sans technologie ?',
    source: 'Syllabus p. 113', useVocab: ['de schermtijd', 'het sociale netwerk', 'de privacy', 'het nepnieuws', 'de app'],
    phrases: ['Volgens mij …', 'Ik ben van mening dat …', 'De voordelen zijn dat …', 'Ik maak me zorgen over …', 'Er zijn voor- en nadelen.'],
  },
  {
    id: 'o5-nepnieuws', dossier: 5, session: 'juin', theme: 'Deepfakes en sociale media', format: 'discussie', ...OV,
    prompt: 'Hoe weet je of iets nepnieuws is of niet? Vertrouw jij informatie die je via sociale media krijgt? Hoe beïnvloeden sociale media jouw leven als student?',
    promptFr: 'Fake news, confiance dans les réseaux sociaux, influence sur ta vie d’étudiant.',
    source: 'Syllabus p. 114-116', useVocab: ['het nepnieuws', 'de deepfake', 'verspreiden', 'controleren', 'de bron', 'betrouwbaar'],
    phrases: ['Ik controleer altijd …', 'Ik vertrouw … niet helemaal, omdat …', 'Mag ik je even onderbreken?', 'Dat denk ik ook. / Dat denk ik niet.', 'De conclusie is dat …'],
  },
  {
    id: 'o5-vroeger-nu', dossier: 5, session: 'juin', theme: 'Back to the future: vroeger en nu', format: 'open vraag', ...OV,
    prompt: 'Vergelijk twee à drie apparaten van vroeger met hun huidige versie (diskette >< usb-stick, typemachine >< laptop, papieren agenda >< Google Calendar…).',
    promptFr: 'Compare des appareils d’hier et d’aujourd’hui (comparatif obligatoire).',
    source: 'Syllabus p. 117-121', useVocab: ['de diskette', 'de usb-stick', 'de cloud', 'handig', 'ouderwets', 'efficiënt'],
    phrases: ['X is groter/sneller/handiger dan Y, omdat …', 'X is minder snel dan Y.', 'X is net zo … als Y.', 'X is niet zo … als Y.', 'Vroeger gebruikten we …, nu …'],
    model: {
      text: 'Vroeger gebruikten mensen een papieren agenda, nu gebruiken de meeste studenten Google Calendar. Een digitale agenda is veel handiger dan een papieren agenda, omdat je hem op al je toestellen kan raadplegen en je automatisch herinneringen krijgt. Bovendien kan je je agenda delen met je collega’s, wat heel praktisch is om vergaderingen te plannen. Toch is een papieren agenda niet zo afhankelijk van een batterij of een internetverbinding. Een tweede voorbeeld is de diskette: een usb-stick is kleiner, sneller en veel betrouwbaarder. Vandaag bewaren we onze bestanden zelfs in de cloud, wat nog efficiënter is, maar ook minder veilig voor onze privacy.',
      notes: ['Toutes les structures de comparaison de la page 120 (handiger dan, niet zo … als, kleiner/sneller, nog efficiënter, minder veilig).', 'OVT (gebruikten) pour « vroeger », présent pour « nu ».', 'Nuance avec Toch + inversion.'],
    },
  },
  {
    id: 'o5-slimme-apparaten', dossier: 5, session: 'juin', theme: 'Slimme apparaten', format: 'discussie', ...OV,
    prompt: 'Maken slimme apparaten het leven makkelijker of juist moeilijker? Zijn ze altijd veilig? Maken ze ons te afhankelijk van technologie?',
    promptFr: 'Objets connectés : plus simple ou plus compliqué ? Sûrs ? Dépendance ?',
    source: 'Syllabus p. 121', useVocab: ['het slimme apparaat', 'veilig', 'hacken', 'afhankelijk zijn van', 'de privacy'],
    phrases: ['Aan de ene kant …, aan de andere kant …', 'Ik denk dat … juist …', 'Het risico is dat …'],
  },
  {
    id: 'o5-ai-ba', dossier: 5, session: 'juin', theme: 'Hoe verandert het beroep van BA door AI?', format: 'spreekbeurt', ...SP,
    prompt: 'Hoe beïnvloedt AI het werk van een business analyst? Welke nieuwe vaardigheden zijn nodig, wat zijn de voordelen en de risico’s, en welke taken kan AI niet overnemen?',
    promptFr: 'Impact de l’IA sur le métier de BA : tâches, nouvelles compétences, avantages, risques.',
    subQuestions: ['Wat is de huidige rol van een BA en waarom zal die veranderen?', 'Welke nieuwe vaardigheden hebben BA’s nodig in het AI-tijdperk?', 'Welke risico’s brengt automatisering met zich mee?', 'Hoe merk jij AI in je werk en opleiding?'],
    source: 'Syllabus p. 122-124', useVocab: ['de artificiële intelligentie', 'de digitale transformatie', 'automatiseren', 'het risico', 'kritisch nadenken', 'de duiding'],
    phrases: ['AI maakt het mogelijk om …', 'Het grootste voordeel is dat …', 'Een mogelijk risico is …', 'AI kan … niet volledig overnemen, omdat …', 'Technologie wordt slimmer, maar juist daardoor …'],
    model: {
      text: 'De rol van de business analyst verandert sneller dan ooit. Vroeger lag de focus vooral op het in kaart brengen van processen en requirements. Vandaag kan AI veel van die taken sneller maken: een tool kan bijvoorbeeld een interview samenvatten, een eerste versie van user stories schrijven of grote hoeveelheden data analyseren. Het grootste voordeel is dus tijdwinst: de BA kan zich meer concentreren op strategische vragen. Toch brengt AI ook risico’s met zich mee. AI kan fouten maken of verkeerde informatie geven, en het werkt met gevoelige gegevens. Daarom moet een BA nieuwe vaardigheden ontwikkelen: kritisch nadenken, de resultaten van AI controleren en de ethische impact inschatten. Bepaalde taken kan AI volgens mij niet volledig overnemen, zoals onderhandelen met stakeholders of het vertrouwen van een klant winnen. Zoals Rik zegt: technologie wordt slimmer, maar juist daardoor wordt menselijke duiding nog belangrijker.',
      notes: ['Contraste vroeger / vandaag puis voordelen / risico’s : plan argumentatif clair.', 'Exemples concrets propres au BA (interview, user stories, data).', 'Inversion après Toch / Daarom / Bepaalde taken (COD en tête).', 'Citation du syllabus (Rik) en conclusion.'],
    },
  },
  {
    id: 'o5-chatbot', dossier: 5, session: 'juin', theme: 'Rollenspel: een chatbot voor de klantendienst?', format: 'rollenspel', prepSec: 180, speakSec: 180,
    prompt: 'Je bent junior BA. De klantendienst krijgt 500 vragen per dag (leveringen, facturen, openingsuren, retours). Het management denkt aan een chatbot. Stel vragen om de behoeften en de risico’s te begrijpen en formuleer daarna jullie advies (± 1 minuut).',
    promptFr: 'Jeu de rôle : faut-il une IA (chatbot) au service client ? Questions d’analyse puis recommandation.',
    source: 'Syllabus p. 125-126', useVocab: ['de klantendienst', 'de chatbot', 'de werkdruk', 'automatisch', 'het risico', 'de aanbeveling'],
    phrases: ['Als ik het goed begrijp, is het belangrijkste probleem …', 'Jullie willen vooral …', 'AI zou kunnen helpen om …', 'We moeten wel rekening houden met …', 'Volgens ons is AI hier wel/geen goede oplossing, omdat …', 'Daarom raden we het bedrijf aan om …'],
    model: {
      text: 'Als ik het goed begrijp, is het belangrijkste probleem dat zes medewerkers veel tijd verliezen met dezelfde eenvoudige vragen. Jullie willen vooral klanten sneller helpen en de werkdruk verminderen. Volgens ons is AI hier wel een goede oplossing, maar alleen voor de eenvoudige vragen. Een belangrijk voordeel is dat de chatbot dag en nacht vragen over leveringen en openingsuren kan beantwoorden. Zo hebben de medewerkers meer tijd voor moeilijke problemen. Een mogelijk risico is dat de chatbot verkeerde informatie geeft. Daarom raden we het bedrijf aan om eerst een test van drie maanden te doen en klanten altijd de keuze te geven om met een echte persoon te spreken. Het is ook belangrijk dat we het succes meten, bijvoorbeeld met de klanttevredenheid en de wachttijd.',
      notes: ['Reprend la structure de conclusion imposée (voordeel – risico – aanbeveling).', 'aanraden om … te + infinitif.', 'Critères mesurables en fin : réflexe BA très apprécié.'],
    },
  },
]

// ------------------------------------------------------------------ tournures « réflexes »
export const PHRASE_GROUPS: PhraseGroup[] = [
  {
    id: 'structuur', title: 'Structureren', titleFr: 'Structurer sa réponse',
    phrases: [
      { nl: 'Ik wil het hebben over drie punten.', fr: 'Je voudrais parler de trois points.' },
      { nl: 'Eerst en vooral …', fr: 'Tout d’abord …', grammar: '+ inversie' },
      { nl: 'Ten eerste … ten tweede … ten derde …', fr: 'Premièrement … deuxièmement …', grammar: '+ inversie' },
      { nl: 'Daarnaast … / Bovendien …', fr: 'En outre … / De plus …', grammar: '+ inversie' },
      { nl: 'Vervolgens … / Daarna …', fr: 'Ensuite …', grammar: '+ inversie' },
      { nl: 'Tenslotte … / Ten slotte …', fr: 'Enfin …', grammar: '+ inversie' },
      { nl: 'Kortom, …', fr: 'Bref, …', grammar: 'pas d’inversion (virgule)' },
      { nl: 'De conclusie is dat …', fr: 'La conclusion est que …', grammar: '+ bijzin (catapulte)' },
      { nl: 'Om af te sluiten …', fr: 'Pour conclure …', grammar: '+ inversie' },
    ],
  },
  {
    id: 'mening', title: 'Je mening geven', titleFr: 'Donner son avis',
    phrases: [
      { nl: 'Volgens mij …', fr: 'Selon moi …', grammar: '+ inversie' },
      { nl: 'Naar mijn mening …', fr: 'À mon avis …', grammar: '+ inversie' },
      { nl: 'Ik vind dat …', fr: 'Je trouve que …', grammar: '+ bijzin (catapulte)' },
      { nl: 'Persoonlijk denk ik dat …', fr: 'Personnellement, je pense que …', grammar: '+ bijzin' },
      { nl: 'Ik ben van mening dat …', fr: 'Je suis d’avis que …', grammar: '+ bijzin' },
      { nl: 'Voor mij is het belangrijk dat …', fr: 'Pour moi, il est important que …', grammar: '+ bijzin' },
      { nl: 'Ik geef de voorkeur aan … omdat …', fr: 'Je préfère … parce que …' },
      { nl: 'Wat mij betreft, …', fr: 'En ce qui me concerne, …', grammar: 'pas d’inversion si je parle de moi' },
    ],
  },
  {
    id: 'nuanceren', title: 'Nuanceren', titleFr: 'Nuancer',
    phrases: [
      { nl: 'Aan de ene kant …, aan de andere kant …', fr: 'D’un côté …, de l’autre …', grammar: '+ inversie' },
      { nl: 'Enerzijds …, anderzijds …', fr: 'D’une part …, d’autre part …', grammar: '+ inversie' },
      { nl: 'Toch …', fr: 'Pourtant / tout de même …', grammar: '+ inversie' },
      { nl: 'Dat kan wel zijn, maar …', fr: 'C’est possible, mais …' },
      { nl: 'Hoewel …, …', fr: 'Bien que …, …', grammar: 'bijzin + inversie dans la principale' },
      { nl: 'Het hangt ervan af of …', fr: 'Ça dépend si …', grammar: '+ bijzin' },
      { nl: 'In zekere zin heb je gelijk, maar …', fr: 'D’une certaine manière tu as raison, mais …' },
      { nl: 'Er zijn voor- en nadelen.', fr: 'Il y a des avantages et des inconvénients.' },
    ],
  },
  {
    id: 'akkoord', title: 'Akkoord / niet akkoord', titleFr: 'Être d’accord ou non',
    phrases: [
      { nl: 'Daar ben ik het mee eens.', fr: 'Je suis d’accord avec ça.' },
      { nl: 'Je hebt (absoluut) gelijk.', fr: 'Tu as (absolument) raison.' },
      { nl: 'Klopt, dat is waar.', fr: 'Exact, c’est vrai.' },
      { nl: 'Ik ben het er niet mee eens.', fr: 'Je ne suis pas d’accord.' },
      { nl: 'Daarmee ga ik niet akkoord.', fr: 'Je ne suis pas d’accord avec ça.' },
      { nl: 'Ik denk er anders over.', fr: 'Je vois les choses autrement.' },
      { nl: 'Dat zie ik anders.', fr: 'Je vois ça différemment.' },
    ],
  },
  {
    id: 'argumenteren', title: 'Argumenteren en overtuigen', titleFr: 'Argumenter, convaincre',
    phrases: [
      { nl: '… omdat … / want …', fr: '… parce que … / car …', grammar: 'omdat → verbe à la fin ; want → ordre normal' },
      { nl: 'De reden is dat …', fr: 'La raison est que …' },
      { nl: 'Het voordeel is dat …', fr: 'L’avantage est que …' },
      { nl: 'Dat helpt om … te …', fr: 'Ça aide à …', grammar: 'om … te + infinitief' },
      { nl: 'Bijvoorbeeld …', fr: 'Par exemple …' },
      { nl: 'Maar denk eens aan …', fr: 'Mais pense un peu à …' },
      { nl: 'Voor mij is … belangrijker dan …', fr: 'Pour moi, … est plus important que …' },
      { nl: 'Laten we kiezen voor …', fr: 'Choisissons …' },
    ],
  },
  {
    id: 'herformuleren', title: 'Herformuleren en verduidelijken', titleFr: 'Reformuler, clarifier',
    phrases: [
      { nl: 'Met andere woorden …', fr: 'En d’autres termes …', grammar: '+ inversie' },
      { nl: 'Wat ik bedoel, is dat …', fr: 'Ce que je veux dire, c’est que …' },
      { nl: 'Als ik het goed begrijp, …', fr: 'Si je comprends bien, …', grammar: '+ inversie' },
      { nl: 'Dus u bedoelt dat …?', fr: 'Donc vous voulez dire que … ?' },
      { nl: 'Begrijp ik goed dat …?', fr: 'Ai-je bien compris que … ?' },
      { nl: 'Kunt u wat meer uitleg geven?', fr: 'Pouvez-vous expliquer un peu plus ?' },
    ],
  },
  {
    id: 'onverwacht', title: 'Een onverwachte vraag', titleFr: 'Gérer une question inattendue / gagner du temps',
    phrases: [
      { nl: 'Dat is een goede vraag.', fr: 'C’est une bonne question.' },
      { nl: 'Laat me even nadenken.', fr: 'Laissez-moi réfléchir un instant.' },
      { nl: 'Daar heb ik nog niet over nagedacht, maar …', fr: 'Je n’y ai pas encore réfléchi, mais …' },
      { nl: 'Sorry, kunt u de vraag herhalen?', fr: 'Pardon, pouvez-vous répéter la question ?' },
      { nl: 'Ik ken het woord niet meer, maar het is iets wat …', fr: 'Je ne connais plus le mot, mais c’est quelque chose qui …' },
      { nl: 'Hoe zeg je dat in het Nederlands?', fr: 'Comment dit-on ça en néerlandais ?' },
      { nl: 'Mag ik even terugkomen op …?', fr: 'Puis-je revenir sur … ?' },
    ],
  },
  {
    id: 'ba-taken', title: 'Over taken spreken (BA)', titleFr: 'Parler de tâches et responsabilités',
    phrases: [
      { nl: 'Ik ben verantwoordelijk voor …', fr: 'Je suis responsable de …' },
      { nl: 'Ik zorg voor …', fr: 'Je m’occupe de / veille à …' },
      { nl: 'Ik houd me bezig met …', fr: 'Je m’occupe de …' },
      { nl: 'Mijn werk bestaat uit …', fr: 'Mon travail consiste en …' },
      { nl: 'Ik ben belast met …', fr: 'Je suis chargé de …' },
      { nl: 'Mijn functie omvat …', fr: 'Ma fonction comprend …' },
      { nl: 'Hij/zij fungeert als schakel tussen … en …', fr: 'Il/elle fait le lien entre … et …' },
    ],
  },
  {
    id: 'telefoon', title: 'Telefoneren', titleFr: 'Au téléphone',
    phrases: [
      { nl: 'Goeiedag, met … Waarmee kan ik u helpen?', fr: 'Bonjour, … à l’appareil. Que puis-je pour vous ?' },
      { nl: 'Spreek ik met …? / Mag ik meneer … spreken?', fr: 'Suis-je bien avec … ? / Puis-je parler à … ?' },
      { nl: 'Ik bel u in verband met …', fr: 'Je vous appelle au sujet de …' },
      { nl: 'Een ogenblikje, ik verbind u door.', fr: 'Un instant, je vous transfère.' },
      { nl: 'Hij/zij is momenteel in vergadering.', fr: 'Il/elle est en réunion pour le moment.' },
      { nl: 'Kan ik een boodschap doorgeven?', fr: 'Puis-je transmettre un message ?' },
      { nl: 'Kunt u dat spellen, a.u.b.?', fr: 'Pouvez-vous épeler, s’il vous plaît ?' },
      { nl: 'De verbinding is slecht.', fr: 'La communication est mauvaise.' },
      { nl: 'Dat is dan afgesproken!', fr: 'C’est convenu !' },
      { nl: 'Bedankt voor het bellen. Een prettige dag nog!', fr: 'Merci de votre appel. Bonne journée !' },
    ],
  },
  {
    id: 'vergadering', title: 'Vergaderen', titleFr: 'En réunion',
    phrases: [
      { nl: 'Wat staat er op de agenda?', fr: 'Qu’y a-t-il à l’ordre du jour ?' },
      { nl: 'Laten we beginnen met een rondvraag.', fr: 'Commençons par un tour de table.' },
      { nl: 'Mag ik iets vragen?', fr: 'Puis-je poser une question ?' },
      { nl: 'Mag ik je even onderbreken?', fr: 'Puis-je t’interrompre ?' },
      { nl: 'Interessant punt. Wat denk jij daarvan?', fr: 'Point intéressant. Qu’en penses-tu ?' },
      { nl: 'We kunnen nu overgaan tot punt 2.', fr: 'Nous pouvons passer au point 2.' },
      { nl: 'We zijn het eens over …', fr: 'Nous sommes d’accord sur …' },
      { nl: 'Laten we afronden.', fr: 'Concluons.' },
    ],
  },
  {
    id: 'stage', title: 'Over je stage vertellen', titleFr: 'Parler de son stage',
    phrases: [
      { nl: 'Ik ga stage lopen bij …', fr: 'Je vais faire mon stage chez …' },
      { nl: 'Het bedrijf is actief in de … sector.', fr: 'L’entreprise est active dans le secteur …' },
      { nl: 'Wat mij vooral aanspreekt, is …', fr: 'Ce qui m’attire surtout, c’est …' },
      { nl: 'Ik verwacht dat ik veel zal leren over …', fr: 'Je m’attends à apprendre beaucoup sur …', grammar: '+ bijzin' },
      { nl: 'Mijn taken zullen vooral bestaan uit …', fr: 'Mes tâches consisteront surtout en …' },
      { nl: 'Mijn grootste troef is …', fr: 'Mon plus grand atout est …' },
      { nl: 'Voor mijn stage dacht ik dat … Nu weet ik dat …', fr: 'Avant mon stage, je pensais que … Maintenant je sais que …' },
      { nl: 'Ik heb daaruit geleerd dat …', fr: 'J’en ai appris que …', grammar: '+ bijzin' },
    ],
  },
]

export const ANSWER_STRUCTURE = [
  { step: 'Inleiding', fr: 'Accroche + annonce du plan', example: 'Er zijn verschillende redenen waarom ik business analyst wil worden. Ik wil het hebben over drie punten.', time: '± 15 s' },
  { step: 'Ontwikkeling', fr: '2-3 arguments, chacun avec un exemple concret (stage, cours, témoignage du syllabus)', example: 'Ten eerste … Bijvoorbeeld … Daarnaast … Bovendien …', time: '± 80 s' },
  { step: 'Nuance', fr: 'Une limite, une objection anticipée', example: 'Toch … / Dat kan wel zijn, maar …', time: '± 15 s' },
  { step: 'Conclusie', fr: 'Synthèse + lien personnel ou ouverture', example: 'Kortom, … Daarom wil ik later …', time: '± 10 s' },
]

export const CHECKLIST = [
  { id: 'vlotheid', nl: 'Vlotheid', fr: 'Fluidité : peu d’hésitations, pas de lecture, débit régulier' },
  { id: 'woordenschat', nl: 'Woordenschat', fr: 'Précision lexicale : vocabulaire du dossier, collocations justes, articles de/het' },
  { id: 'zinsbouw', nl: 'Zinsbouw', fr: 'Syntaxe : inversion, verbe à la fin des subordonnées, temps du passé corrects' },
  { id: 'structuur', nl: 'Structuur', fr: 'Structure : introduction, connecteurs, conclusion' },
  { id: 'inhoud', nl: 'Inhoud', fr: 'Contenu : réponse à toutes les sous-questions, exemples concrets' },
]
