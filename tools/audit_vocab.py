"""Audit de couverture : chaque mot-vedette de la colonne NL des pages de vocabulaire du syllabus
doit se retrouver dans src/data/vocab.json. Usage : python3 tools/audit_vocab.py "SYLLABUS 2026-27.pdf" """
import sys, json, re, collections, os, unicodedata
import pdfplumber

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
vocab = json.load(open(os.path.join(ROOT, 'src', 'data', 'vocab.json'), encoding='utf-8'))

def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')

hay = norm(' || '.join(v['nl'] + ' ' + v['term'] + ' ' + ' '.join(v['synonyms'] + v['antonyms']) for v in vocab)).replace('- ', '')
CFG = [(range(13, 19), 215), (range(34, 44), 190), (range(58, 74), 240), (range(105, 111), 180), (range(90, 92), 180), (range(96, 99), 220)]
pdf = pdfplumber.open(sys.argv[1])
missing = []
for pages, b1 in CFG:
    for pn in pages:
        pg = pdf.pages[pn - 1]
        lines = collections.OrderedDict()
        for w in pg.extract_words():
            if w['x0'] < b1 and w['top'] < pg.height - 50:
                lines.setdefault(round(w['top'] / 2), []).append(w['text'])
        for ws in lines.values():
            line = ' '.join(ws)
            m = re.match(r'^(?:de|het)\s+([\wÀ-ÿ-]{3,})', line)
            m2 = re.match(r'^([a-zà-ÿ]{4,}en)\s*\(', line)
            word = (m or m2).group(1) if (m or m2) else None
            if word and norm(word).rstrip('-') not in hay:
                missing.append((pn, line))
for pn, l in missing:
    print(pn, l)
print(len(missing), 'manquants')
