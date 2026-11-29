"""Transforme tools/raw_vocab.json (extraction brute du syllabus) en src/data/vocab.json.

Usage : python3 tools/build_vocab.py
- Corrige les entrées mal découpées par la mise en page en colonnes du PDF (PATCHES)
- Découpe chaque entrée en champs : terme, article, formes, synonymes, antonymes, FR, exemple
- Génère une phrase à trous (cloze) et la liste des formes acceptées
- Ajoute le vocabulaire des listes non tabulaires (dossier 4 webshop, dossier 6 stage)
- Relie les collocations (expressions qui contiennent le nom)
"""
import json, re, os, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
raw = json.load(open(os.path.join(ROOT, 'tools', 'raw_vocab.json'), encoding='utf-8'))

DOSSIER_SESSION = {1: 'janvier', 2: 'janvier', 3: 'juin', 4: 'juin', 5: 'juin', 6: 'janvier'}

# ---------------------------------------------------------------- nettoyage
DROP_PREFIXES = ['2.2. WOORDENSCHAT', 'Hier volgen', 'De telefoon opnemen', 'Goeiedag, met', 'Met (de firma)',
                 'Met ….', 'U spreekt met', 'Daar spreekt', 'Iemand aan de lijn', 'Mag ik meneer', 'Is meneer',
                 'Ik zou graag met', 'Kan ik met iemand', 'Inlichtingen vragen', 'Ik bel (u)', 'Kunt u me',
                 'Ik heb een vraagje', 'Ik heb een klein', 'Ik zou graag weten', 'Ik wou graag', '1 Adapté',
                 '3. EEN VERGADERING', '- Heb je', '˃˂', '≠ winnen', 'de vraag naar']

# patches : début du terme NL -> champs remplacés (None = supprimer)
PATCHES = {
    'de opleiding (-en)': {'fr': 'la formation'},
    'de aanvullende opleiding de duale': [
        {'nl': 'de aanvullende opleiding', 'fr': 'la formation complémentaire', 'ex': ''},
        {'nl': 'de duale opleiding = het duaal leren', 'fr': 'la formation en alternance'}],
    'de moeilijkheid ( -heden)': {'nl': 'de moeilijkheid (-heden) >< het gemak', 'fr': 'la difficulté >< la facilité'},
    'de stage (-s)': {'fr': 'le stage', 'ex': 'Na Allerheiligen moeten onze studenten stage lopen bij een bedrijf.'},
    'stage lopen bij een bedrijf': {'nl': 'stage lopen bij een bedrijf (liep, h. gelopen)', 'fr': 'faire un stage dans une entreprise', 'ex': 'Na Allerheiligen moeten onze studenten stage lopen bij een bedrijf.'},
    'de actuele / huidige economische': {'nl': 'de actuele / huidige economische situatie = toestand', 'fr': 'la situation économique actuelle', 'ex': 'Door de huidige economische toestand zijn er minder jongeren die hun eigen bedrijf willen opstarten.'},
    'situatie/toestand': None,
    'het aanbod aan >< de vraag': {'nl': 'de vraag naar >< het aanbod aan', 'fr': 'la demande de >< l’offre de', 'ex': 'Er is een grote vraag naar flexibele werknemers.'},
    'het aanbod': {'ex': 'Door het ruime aanbod aan studierichtingen, vinden studenten het moeilijk een keuze te maken.'},
    '>< dalen': {'nl': 'dalen (daalde, is gedaald) = afnemen (nam af, is afgenomen)', 'fr': 'diminuer'},
    'de verhoging (-en)': {'nl': 'de verhoging (-en) >< de verlaging (-en)'},
    'de bevestiging (-en)': {'fr': 'la confirmation >< le démenti'},
    'bevestigen (bevestigde': {'fr': 'confirmer >< nier', 'ex': 'Kunt u mij onze afspraak per e-mail bevestigen?'},
    'het ontslag (-slagen)': {'fr': 'le licenciement / la démission', 'ex': 'Door de sluiting van de fabriek kregen veel werknemers hun ontslag.'},
    'ontslag nemen': {'fr': 'donner sa démission', 'ex': 'Ik neem ontslag omdat ik een betere job heb gevonden.'},
    'de kmo (-’s) (BE)': {'nl': 'de kmo (-’s) (BE) = de kleine en middelgrote onderneming = het mkb (NL)', 'fr': 'la PME (petites et moyennes entreprises)'},
    'onderneming het mkb': None,
    'het contract van bepaalde duur': {'fr': 'le contrat à durée déterminée', 'ex': 'Ik ben met een contract van bepaalde duur begonnen.'},
    '˃˂ het contract van onbepaalde duur': {'nl': 'het contract van onbepaalde duur', 'fr': 'le contrat à durée indéterminée', 'ex': 'Na mijn proefperiode heb ik een contract van onbepaalde duur gekregen.'},
    'de bestuurder (-s)': {'fr': 'le chauffeur ; le dirigeant'},
    'het onderzoek (-en)': {'fr': 'la recherche', 'ex': ''},
    'Onderzoek en Ontwikkeling': {'nl': 'Onderzoek en Ontwikkeling (O en O)', 'fr': 'la recherche et le développement (R&D)', 'ex': 'Om competitief te blijven, zal ons land in onderzoek en ontwikkeling moeten investeren.'},
    'een werkloosheidsuitkering': {'nl': 'een werkloosheidsuitkering ontvangen (ontving, h. ontvangen)', 'fr': 'recevoir une allocation de chômage', 'ex': 'Wie zijn baan verliest, ontvangt een werkloosheidsuitkering.'},
    'ontvangen (ontving, h. ontvangen) BEROEPEN': None,
    'de jeugdleider (-s)': {'fr': 'l’animateur (pour enfants ou jeunes)', 'ex': ''},
    'de jeugdleidster (-s)': {'fr': 'l’animatrice (pour enfants ou jeunes)', 'ex': 'Gedurende de zomermaanden heb ik als jeugdleidster gewerkt.'},
    'de artificiële': {'nl': 'de artificiële intelligentie (-) = de AI', 'fr': 'l’intelligence artificielle'},
    'intelligentie (-) = de AI': None,
    'het scherm (-en)': {'nl': 'het scherm (-en)', 'fr': 'l’écran', 'ex': 'Ik kijk elke ochtend op het s___ van mijn smartphone om de nieuwsberichten te lezen.'},
    'aanzetten (zette(n) aan': {'nl': 'aanzetten (zette(n) aan, h. aangezet) >< uitzetten (zette(n) uit, h. uitgezet)', 'fr': 'allumer (l’ordinateur) >< éteindre (l’ordinateur)', 'ex': 'Als je je laptop niet meer gebruikt, moet je hem u___.'},
    'de gegevens = de data': {'fr': 'les données'},
    'de serie (-s)': {'fr': 'la série'},
    'het bericht (-en)': {'nl': 'het bericht (-en) ≈ de boodschap (-pen)', 'fr': 'le message (bericht : ce qu’on poste ou partage ; boodschap : le contenu, aussi à l’oral)'},
    'afdrukken (drukte(n) af': {'fr': 'imprimer'},
    'verwijderen (verwijderde(n)': {'nl': 'verwijderen (verwijderde(n), h. verwijderd) = deleten (deletete(n), h. gedeletet)', 'fr': 'supprimer'},
    'opslaan (sloeg(en) op': [
        {'nl': 'opslaan (sloeg(en) op, h. opgeslagen) = saven (savede, h. gesaved)', 'fr': 'enregistrer, sauvegarder', 'ex': 'Voordat je de computer afsluit, moet je het document o___.'},
        {'nl': 'openen (opende(n), h. geopend) >< sluiten (sloot/sloten, h. gesloten)', 'fr': 'ouvrir >< fermer (un document, un programme)', 'ex': 'Je moet het programma s___ voordat je de computer uitzet.'}],
    'opstarten (startte(n) op': {'nl': 'opstarten (startte(n) op, h. opgestart) >< afsluiten (sloot/sloten af, h. afgesloten)', 'fr': 'démarrer >< éteindre (l’ordinateur)', 'ex': 'Soms moet je je computer a___ en opnieuw opstarten om belangrijke updates te installeren.'},
    'ontvangen (ontving, h. ontvangen) ˃˂': {'nl': 'ontvangen (ontving, h. ontvangen) >< versturen (verstuurde, h. verstuurd)', 'fr': 'recevoir >< envoyer'},
    'operator de': {'nl': 'de operator (-en/-s)'},
    'verbinding de': {'nl': 'de verbinding (-en)'},
    'opbellen (belde op': {'fr': 'appeler qqn (au téléphone)'},
    'de mobiele telefoon': {'fr': 'le portable, le gsm'},
    'het telefoontje (-s)': {'fr': 'l’appel téléphonique'},
    'een boodschap/een': {'nl': 'een boodschap / een bericht doorgeven (gaf door, h. doorgegeven)', 'fr': 'transmettre un message'},
    'de aanwezige afwezig': [
        {'nl': 'de aanwezige', 'fr': 'la personne présente', 'ex': 'Kan je de lijst met de aanwezigen doornemen?'},
        {'nl': 'afwezig', 'fr': 'absent', 'ex': 'Hij was opnieuw afwezig.'}],
    'de beslissing = het besluit': {'fr': 'la décision', 'ex': 'We moeten een beslissing nemen over de maatregelen voor de nieuwe collectie.'},
    'tot een besluit komen': {'fr': 'arriver à une décision', 'ex': 'Zijn ze tot een besluit gekomen?'},
    'de besluitvorming': {'ex': 'Ze willen haar buiten de besluitvorming houden.'},
    'de stem': {'fr': 'la voix (bij meerderheid van stemmen = à la majorité des voix)', 'ex': 'Dat besluit werd genomen bij meerderheid van stemmen.'},
    'het verslag': {'fr': 'le rapport (het verslag opmaken = rédiger le rapport)'},
    'aantekeningen maken': {'fr': 'prendre des notes, noter'},
    'een compromis bereiken': {'fr': 'arriver à un compromis / à un accord'},
    'de interviewer (-s)': {'fr': 'l’intervieweur'},
    'de trainingsbegeleider': {'fr': 'le maître de stage'},
    'het sterke punt (-en)': {'fr': 'le point fort >< le point faible'},
    'de soft skill (-s)': {'fr': 'les compétences relationnelles >< les compétences techniques'},
    'het extralegale': {'fr': 'l’avantage extralégal'},
    'beperkt >< onbeperkt': {'fr': 'limité >< illimité'},
    'inloggen (logde(n) in': {'fr': 'se connecter >< se déconnecter'},
    'downloaden (downloadde(n)': {'fr': 'télécharger >< téléverser (uploader)'},
    'de download (-s)': {'fr': 'le téléchargement >< l’envoi (upload)'},
    'de personeelsdienst': {'nl': 'de personeelsdienst (-en) = human resources = hr', 'fr': 'le service du personnel, les ressources humaines (RH)'},
    'een luisterend oor': {'nl': 'een luisterend oor bieden (bood/boden, h. geboden)', 'fr': 'offrir une oreille attentive', 'ex': 'Als collega’s problemen hebben, kan je hen een l___ oor b___.'},
    'bieden (bood/boden': None,
}

def fix_text(s):
    s = re.sub(r'(\w)- (?!en\b)(\w)', r'\1\2', s)  # coupures de mots en fin de ligne
    s = re.sub(r'\(- (\w)', r'(-\1', s)
    s = s.replace('˃˂', '><').replace('  ', ' ').strip()
    s = re.sub(r'^(≠|><)\s*', '', s)
    return s

def dedupe_fr(s):
    s = s.strip()
    m = re.match(r'^(.+?)(?: \1)+$', s)
    return m.group(1) if m else s

entries = []
theme = {}
pending_theme = None
for e in raw:
    nl = fix_text(e['nl']); fr = fix_text(e.get('fr', '')); ex = fix_text(e.get('ex', ''))
    d = e['dossier']
    # titres de sous-thème (MAJUSCULES) collés à la fin d'une entrée
    m = re.search(r'\s+((?:[A-ZÀ-Ý]{2,}\s?){1,6})$', nl)
    next_theme = None
    if m and d == 3:
        next_theme = m.group(1).strip().capitalize()
        nl = nl[:m.start()].strip()
    if nl.startswith('Impact van de economie'):
        theme[d] = 'Impact van de economie op de arbeidsmarkt'; continue
    if any(nl.startswith(p) for p in DROP_PREFIXES) or not nl:
        if next_theme: theme[d] = next_theme
        continue
    rec = {'nl': nl, 'fr': fr, 'ex': ex, 'dossier': d, 'page': e['page']}
    patch, found = None, False
    for k in sorted(PATCHES, key=len, reverse=True):
        if nl.startswith(k):
            patch, found = PATCHES[k], True; break
    if found and patch is None:
        if next_theme: theme[d] = next_theme
        continue
    recs = [rec]
    if isinstance(patch, dict):
        rec.update(patch)
    elif isinstance(patch, list):
        recs = [{**rec, **p} for p in patch]
    for r in recs:
        if d == 3:
            r['theme'] = theme.get(3, 'De arbeidsmarkt')
        elif d == 4:
            r['theme'] = 'Telefoneren' if r['page'] in (90, 91) else 'Vergaderen'
        entries.append(r)
    if next_theme: theme[d] = next_theme

# ---------------------------------------------------------------- listes non tabulaires
EXTRA = [
    # Dossier 4 - Business case webshop (p.103)
    *[{'nl': nl, 'fr': fr, 'ex': '', 'dossier': 4, 'page': 103, 'theme': 'Business case - webshop'} for nl, fr in [
        ('de webshop', 'la boutique en ligne'), ('de verkoopcijfers', 'les chiffres de vente'), ('de bestelling (-en)', 'la commande'),
        ('het product (-en)', 'le produit'), ('de levertermijn (-en)', 'le délai de livraison'), ('het proces analyseren', 'analyser le processus'),
        ('de foutieve bestelling (-en)', 'la commande erronée'), ('verwarrend', 'confus'), ('onoverzichtelijk', 'peu clair'),
        ('de foutmelding (-en)', 'le message d’erreur'), ('het klantenportaal (-en)', 'le portail client'), ('het voorraadbeheer', 'la gestion de stock'),
        ('een oplossing voorstellen (stelde voor, h. voorgesteld)', 'proposer une solution'), ('de synchronisatie (-s)', 'la synchronisation'),
        ('het validatiesysteem (-systemen)', 'le système de validation'), ('de interface (-s)', 'l’interface'), ('de knop (-pen)', 'le bouton'),
        ('de stap (-pen)', 'l’étape'), ('de klanttevredenheid', 'la satisfaction client'), ('de score (-s)', 'la note, le score'),
        ('het resultaat (-taten)', 'le résultat'), ('verminderen (verminderde, h. verminderd)', 'diminuer, réduire')]],
    # Dossier 6 - Mijn stageparcours : vocabulaire tiré des taalsteun (DOCX + PPT)
    *[{'nl': nl, 'fr': fr, 'ex': ex, 'dossier': 6, 'page': 129, 'theme': 'Vóór de stage - wat verwacht ik?'} for nl, fr, ex in [
        ('stage lopen / stage doen bij (liep, h. gelopen)', 'faire un stage chez', 'Volgend semester ga ik stage lopen bij een bedrijf dat DataSolutions heet.'),
        ('gevestigd zijn in', 'être établi à', 'Het bedrijf is gevestigd in Brussel.'),
        ('het hoofdkantoor (-kantoren) = de hoofdzetel (-s)', 'le siège central', 'Het hoofdkantoor bevindt zich in Antwerpen.'),
        ('actief zijn in de … sector', 'être actif dans le secteur …', 'Het bedrijf is actief in de IT-sector.'),
        ('zich bezighouden met (hield zich bezig, h. zich beziggehouden)', 's’occuper de, être actif dans', 'Het bedrijf houdt zich bezig met data-analyse.'),
        ('aanbieden (bood aan, h. aangeboden)', 'offrir, proposer', 'Het bedrijf biedt digitale oplossingen aan.'),
        ('ontwikkelen (ontwikkelde, h. ontwikkeld)', 'développer', 'Het bedrijf ontwikkelt software voor banken.'),
        ('leveren aan (leverde, h. geleverd)', 'livrer, fournir à', 'Het bedrijf levert IT-diensten aan verzekeringsmaatschappijen.'),
        ('werknemers in dienst hebben', 'employer des travailleurs', 'Het bedrijf heeft ongeveer 150 werknemers in dienst.'),
        ('zich richten op (richtte zich, h. zich gericht)', 'se concentrer sur, cibler', 'Het bedrijf richt zich vooral op banken.'),
        ('aanspreken (sprak aan, h. aangesproken)', 'plaire, attirer', 'Wat mij vooral aanspreekt, is de combinatie van data en business.'),
        ('ervaring opdoen met (deed op, h. opgedaan)', 'acquérir de l’expérience en', 'Ik zou graag ervaring opdoen met procesanalyse.'),
        ('verantwoordelijk zijn voor', 'être responsable de', 'Ik zal verantwoordelijk zijn voor het documenteren van de requirements.'),
        ('bestaan uit (bestond, h. bestaan)', 'consister en', 'Mijn taken zullen vooral bestaan uit het analyseren van gegevens.'),
        ('beschikken over (beschikte, h. beschikt)', 'disposer de', 'Ik beschik over goede analytische vaardigheden.'),
        ('nauwkeurig', 'précis, minutieux', 'Een business analyst moet nauwkeurig werken.'),
        ('leergierig', 'désireux d’apprendre', 'Ik ben leergierig en stel graag vragen.'),
        ('zelfstandig', 'autonome', 'Halverwege de stage kan ik al zelfstandig werken.'),
        ('flexibel', 'flexible', 'Ik ben flexibel en pas me snel aan.'),
        ('de troef (troeven)', 'l’atout', 'Mijn grootste troef is mijn analytisch denkvermogen.'),
        ('het leerdoel (-en)', 'l’objectif d’apprentissage', 'Mijn belangrijkste leerdoel is beter communiceren met stakeholders.'),
        ('toepassen in de praktijk (paste toe, h. toegepast)', 'appliquer dans la pratique', 'Ik hoop dat ik mijn kennis in de praktijk kan toepassen.')]],
    *[{'nl': nl, 'fr': fr, 'ex': ex, 'dossier': 6, 'page': 130, 'theme': 'Begin van de stage - eerste indrukken'} for nl, fr, ex in [
        ('onthalen (onthaalde, h. onthaald)', 'accueillir', 'Ik werd heel goed onthaald door mijn mentor.'),
        ('het onthaal', 'l’accueil', 'Het onthaal op mijn eerste dag was goed georganiseerd.'),
        ('de mentor (-s/-en) = de stagebegeleider (-s)', 'le tuteur, le maître de stage', 'Mijn mentor beantwoordt al mijn vragen.'),
        ('de werksfeer', 'l’ambiance de travail', 'De werksfeer is ontspannen maar professioneel.'),
        ('de werkomgeving (-en)', 'l’environnement de travail', 'Ik werk in een internationale werkomgeving.'),
        ('verrassen (verraste, h. verrast)', 'surprendre', 'Wat mij het meest verraste, is de snelheid van de beslissingen.'),
        ('een typische stagedag', 'une journée de stage typique', 'Een typische stagedag begint met een stand-up meeting.')]],
    *[{'nl': nl, 'fr': fr, 'ex': ex, 'dossier': 6, 'page': 131, 'theme': 'Halverwege - een uitdaging'} for nl, fr, ex in [
        ('de uitdaging (-en)', 'le défi', 'Mijn grootste uitdaging was een vergadering met vijf stakeholders voorbereiden.'),
        ('aanpakken (pakte aan, h. aangepakt)', 'aborder, s’attaquer à', 'Ik heb het probleem stap voor stap aangepakt.'),
        ('de feedback', 'le retour, le feedback', 'Dankzij de feedback van mijn mentor heb ik mijn rapporten verbeterd.'),
        ('de autonomie', 'l’autonomie', 'Ik heb meer autonomie gekregen.'),
        ('ontwikkelen (ontwikkelde, h. ontwikkeld)', 'développer', 'Ik heb een nieuwe vaardigheid ontwikkeld.'),
        ('leren uit (leerde, h. geleerd)', 'tirer une leçon de', 'Ik heb daaruit geleerd dat je altijd moet doorvragen.')]],
    *[{'nl': nl, 'fr': fr, 'ex': ex, 'dossier': 6, 'page': 132, 'theme': 'Einde van de stage - toen en nu'} for nl, fr, ex in [
        ('terugblikken op (blikte terug, h. teruggeblikt)', 'faire le bilan de, revenir sur', 'Ik blik terug op een leerrijke stage.'),
        ('vooruitkijken naar (keek vooruit, h. vooruitgekeken)', 'se projeter vers', 'Ik kijk vooruit naar mijn professionele toekomst.'),
        ('trots zijn op', 'être fier de', 'Ik ben het meest trots op mijn eindpresentatie.'),
        ('het leerproces (-sen)', 'le processus d’apprentissage', 'Mijn stage was vooral een leerproces.'),
        ('de balans opmaken (maakte op, h. opgemaakt)', 'faire le bilan', 'Aan het einde van de stage maak ik de balans op.'),
        ('achteraf', 'après coup, rétrospectivement', 'Achteraf zou ik meer vragen stellen.')]],
]
entries.extend(EXTRA)

# vocabulaire hors tableaux (textes, listes, exercices) - doublons ignorés
import sys as _sys
_sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from extra_vocab import EXTRA_SYLLABUS
def _key(nl):
    head = re.split(r'\s(?:=|><)\s|\(', nl)[0]
    return unicodedata.normalize('NFD', head.lower()).encode('ascii', 'ignore').decode().strip()
_seen = {_key(r['nl']) for r in entries}
for d, page, theme, rows in EXTRA_SYLLABUS:
    for row in rows:
        nl, fr, ex = [x.strip() for x in row.split(' | ')]
        if _key(nl) in _seen: continue
        _seen.add(_key(nl))
        entries.append({'nl': nl, 'fr': fr, 'ex': ex, 'dossier': d, 'page': page, 'theme': theme, 'complement': True})

# ---------------------------------------------------------------- parsing des champs
SEP = re.compile(r'\s+(=|><|≈|≠)\s+')

def split_top(s):
    """Coupe sur = / >< / ≈ au niveau 0 des parenthèses."""
    parts, buf, depth, i = [], '', 0, 0
    tokens = re.split(r'(\(|\)|\s=\s|\s><\s|\s≈\s|\s=$|\s><$)', s)
    rel = '='
    out = []
    cur = ''
    for t in tokens:
        if t is None: continue
        if t == '(': depth += 1
        if t == ')': depth = max(0, depth - 1)
        if depth == 0 and t.strip() in ('=', '><', '≈'):
            out.append((rel, cur.strip())); rel = t.strip(); cur = ''
        else:
            cur += t
    out.append((rel, cur.strip()))
    return [(r, p) for r, p in out if p]

def parse_head(h):
    h = h.strip()
    article = ''
    m = re.match(r'^(de/het|het/de|de|het)\s+(.*)$', h)
    if m: article = m.group(1)
    # formes : entre parenthèses ou après tiret -
    forms = ''
    pm = re.search(r'\s*\((.*)\)\s*(\(.*\))?\s*$', h)
    term = h
    first_paren = h.find('(')
    if first_paren > 0:
        term = h[:first_paren].strip(); forms = h[first_paren:].strip()
    elif first_paren == 0:
        # « (de computer) aanzetten » : complément entre parenthèses au début
        term = h
    if not article and ',' in term:
        term, rest = term.split(',', 1); term = term.strip(); forms = (rest.strip() + ' ' + forms).strip()
    dm = re.search(r'\s[\u2013\u2014-]\s', term)
    if dm and not article:
        forms = term[dm.end():].strip() + (' ' + forms if forms else ''); term = term[:dm.start()].strip()
    forms = re.sub(r'\s+\(n\)', '(n)', forms)
    return term, article, forms.strip()

def kind_of(term, article, forms):
    if article: return 'nom'
    words = term.split()
    if re.search(r'\bh\.|\bis\s|\bheeft\s', forms) or ('/' in forms and '\u2013' in forms) or ('\u2013' in forms):
        return 'verbe' if len(words) <= 2 or words[0] in ('zich', 'iets') else 'expression'
    if len(words) == 1:
        return 'verbe' if term.endswith('en') and forms else 'adj./adv.'
    return 'expression'

def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')

STOP = {'de', 'het', 'een', 'zich', 'iets', 'van', 'aan', 'met', 'voor', 'op', 'in', 'bij', 'te', 'zijn', 'h.', 'is', 'en', 'of', 'naar', 'over', 'om', 'tot', 'uit'}

def answer_forms(term, forms, syns):
    words = set()
    for chunk in [term, forms] + syns:
        for w in re.findall(r"[\wÀ-ÿ’'-]+", chunk):
            w = w.strip("’'-")
            if len(w) >= 3 and w.lower() not in STOP and w not in ('mv', 'SING', 'PLUR', 'enkel', 'BE', 'NL', 'VL', 'formeel'):
                words.add(w)
    return sorted(words)

BLANK = re.compile(r"(\b[\wÀ-ÿ]{1,3})?(\.{3,}|…{2,}|_{3,})[.…_]*")

def first_sentence_with(text, pred):
    sents = re.split(r'(?<=[.!?])\s+', text)
    for s in sents:
        if pred(s): return s
    return None

def make_cloze(ex, term, cands):
    if not ex: return None
    if BLANK.search(ex):
        tmp = BLANK.sub(lambda m: (m.group(1) or '') + '§§', ex)
        s = first_sentence_with(tmp, lambda x: '§§' in x)
        if not s: return None
        return {'text': s.replace('§§', '___'), 'answer': None}
    # phrase complète : retrouver une forme du mot
    words = re.findall(r"[\wÀ-ÿ’'-]+", ex)
    nc = [norm(c) for c in cands]
    core = [norm(w) for w in term.split() if w.lower() not in STOP]
    best = None
    for w in words:
        nw = norm(w)
        if len(nw) < 3: continue
        hit = nw in nc or any(len(c) >= 5 and (nw.startswith(c[:max(5, len(c) - 2)])) for c in core)
        if hit and (best is None or len(w) > len(best)): best = w
    for w in ([best] if best else []):
        if True:
            s = first_sentence_with(ex, lambda x: w in x) or ex
            return {'text': re.sub(r'(?<![\wÀ-ÿ])' + re.escape(w) + r'(?![\wÀ-ÿ])', w[0] + '___', s, count=1), 'answer': w}
    return None

out = []
seen_ids = {}
for r in entries:
    parts = split_top(r['nl'])
    head = parts[0][1]
    term, article, forms = parse_head(head)
    syns = [p for rel, p in parts[1:] if rel in ('=', '≈')]
    ants = [p for rel, p in parts[1:] if rel == '><']
    fr = dedupe_fr(r['fr'])
    frmain = re.split(r'\s(?:=|><)\s', fr)[0].strip() if fr else ''
    k = kind_of(term, article, forms)
    cands = answer_forms(term, forms, syns + ants)
    cl = make_cloze(r['ex'], term, answer_forms(term, forms, []))
    base = re.sub(r'[^a-z0-9]+', '-', norm(term))[:40].strip('-') or 'x'
    vid = f"d{r['dossier']}-{base}"
    seen_ids[vid] = seen_ids.get(vid, 0) + 1
    if seen_ids[vid] > 1: vid += f"-{seen_ids[vid]}"
    out.append({
        'id': vid, 'dossier': r['dossier'], 'session': ('juin' if r['dossier'] == 6 and r['page'] >= 131 else DOSSIER_SESSION[r['dossier']]), 'page': r['page'],
        'theme': r.get('theme', '') or 'Woordenlijst van het dossier', 'nl': r['nl'], 'term': term, 'article': article, 'forms': forms,
        'synonyms': syns, 'antonyms': ants, 'kind': k, 'fr': fr, 'frMain': frmain or fr,
        'example': r['ex'], 'cloze': cl, 'accept': cands, 'collocations': [],
        # woordenschat = listes « Woordenschat » des dossiers ; complement = vocabulaire des textes/exercices (D6 : taalsteun)
        'source': 'complement' if (r.get('complement') or r['dossier'] == 6) else 'woordenschat',
    })

_dups = set(); _clean = []
for v in out:
    k = (v['dossier'], v['source'], norm(v['term']))
    if k in _dups: continue
    _dups.add(k); _clean.append(v)
out = _clean

# collocations : expressions/verbes du même dossier qui contiennent le nom
by_d = {}
for v in out: by_d.setdefault(v['dossier'], []).append(v)
for v in out:
    if v['kind'] != 'nom': continue
    bare = norm(re.sub(r'^(de/het|de|het)\s+', '', v['term']))
    if len(bare) < 4: continue
    coll = []
    for w in out:
        if w is v or w['kind'] == 'nom': continue
        if re.search(r'(?<![a-z])' + re.escape(bare) + r'(?![a-z])', norm(w['term'])):
            coll.append(w['term'])
    v['collocations'] = sorted(set(coll))[:6]

MANUAL_COLL = {  # syllabus p.20 (exercice « Verbind met elkaar ») + taalfuncties
    'het examen': ['een examen afleggen', 'slagen voor een examen', 'zakken voor een examen'],
    'de stage': ['stage lopen bij', 'een stage zoeken', 'een stage vinden'],
    'het diploma': ['een diploma behalen'],
    'de gegevens': ['gegevens verzamelen', 'gegevens analyseren', 'gegevens opnemen'],
    'het contract': ['een contract ondertekenen', 'een contract verlengen'],
    'de analyse': ['een analyse uitvoeren'],
    'de klacht': ['een klacht indienen'],
    'het traject': ['een traject volgen'],
    'de verantwoordelijkheid': ['verantwoordelijkheid opnemen', 'verantwoordelijkheid delen', 'verantwoordelijk zijn voor'],
    'het rapport': ['een rapport opstellen'],
    'de behoefte': ['behoefte hebben aan', 'behoeften in kaart brengen'],
    'de vergadering': ['een vergadering houden', 'een vergadering bijwonen', 'een vergadering voorbereiden'],
    'de beslissing': ['een beslissing nemen'],
    'de ervaring': ['ervaring opdoen'],
}
for v in out:
    if v['term'] in MANUAL_COLL:
        v['collocations'] = sorted(set(v['collocations'] + MANUAL_COLL[v['term']]))

def _dash(x):
    if isinstance(x, str): return x.replace(' \u2013 ', ' - ').replace('\u2013', '-').replace(' \u2014 ', ' - ').replace('\u2014', '-')
    if isinstance(x, list): return [_dash(y) for y in x]
    if isinstance(x, dict): return {k: _dash(v) for k, v in x.items()}
    return x
out = _dash(out)  # pas de tirets longs : tiret simple
json.dump(out, open(os.path.join(ROOT, 'src', 'data', 'vocab.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
from collections import Counter
print(len(out), Counter((v['dossier'], v['source']) for v in out), Counter(v['kind'] for v in out), 'cloze:', sum(1 for v in out if v['cloze']))
