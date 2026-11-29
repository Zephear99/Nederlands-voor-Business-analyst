# NDLS Trainer - Néerlandais B1-B2, Master Business Analyst (ICHEC)

Application locale pour préparer l’examen de néerlandais (cours 21BA080-A, syllabus 2026-27) :
**vocabulaire, grammaire et oral**. Le module d’écoute (*luisteren*) est volontairement exclu.

## Utilisation

### Sur téléphone et sur le web (GitHub Pages)

1. Pousse ce dossier dans un dépôt GitHub (branche `main`).
2. Dans le dépôt : **Settings → Pages → Build and deployment → Source : GitHub Actions**.
3. Chaque `git push` sur `main` relance `.github/workflows/deploy.yml` (validation des données, build, mise en ligne).
   L’adresse est du type `https://<ton-compte>.github.io/<nom-du-depot>/`.
4. Sur le téléphone, ouvre cette adresse puis :
   - **iPhone (Safari)** : Partager → « Sur l’écran d’accueil » ;
   - **Android (Chrome)** : menu ⋮ → « Installer l’application ».

L’app s’ouvre alors en plein écran comme une app native et fonctionne **hors ligne** après la première visite.
La progression reste enregistrée sur chaque appareil (localStorage) : pour passer de l’ordinateur au téléphone,
exporte la sauvegarde dans « Mes données » et importe-la sur l’autre appareil.

> GitHub Pages gratuit exige un dépôt **public**. Le vocabulaire et les exercices viennent du syllabus de ton cours :
> vérifie que la diffusion publique ne pose pas de problème, sinon garde le dépôt privé et utilise la version fichier unique.

### Fichier unique, sans serveur

`npm run build:single` produit `dist-single/index.html` : un seul fichier qui s’ouvre d’un double-clic
(pas d’installation sur téléphone ni de mode hors ligne dans ce cas).

### Développement

```
npm install
npm run dev        # serveur local
npm run validate   # vérifie la cohérence des exercices
npm run build      # site + PWA dans dist/
```

## Session Janvier / Juin

Source : PPT « Inleiding semester 1 », dia *Evaluatie*.

| | Janvier (partiel) | Juin (complet) |
|---|---|---|
| Vocabulaire | dossiers 1, 2, 6 (points 1-2) | dossiers 1 à 6 |
| Grammaire | vervoeging, zinsbouw, onregelmatige werkwoorden, lidwoorden, pronomen | + negatie, adjectief (toute l’année) |
| Oral | questions ouvertes D1, D2, D6 (1-2) | questions ouvertes D1 à D6 |

Le sélecteur en haut filtre tout le contenu ; le tableau de bord montre la progression
(maîtrisé / à revoir / non commencé) par compétence et par dossier.

## Où modifier le contenu

| Fichier | Contenu |
|---|---|
| `src/data/vocab.json` | Parties « Woordenschat » des dossiers (D1 84, D2 130, D3 305, D4 92, D5 117 termes) + vocabulaire complémentaire (`source: complement`, masqué par défaut) |
| `src/data/grammar.ts` | 16 fiches de grammaire + exercices corrigés |
| `src/data/exerciseSets.ts` | exercices de vocabulaire du syllabus (« Oefeningen bij de woordenschat ») |
| `src/data/irregular.json` | les 142 verbes irréguliers du syllabus (p. 163-167) + auxiliaire, et 13 composés des dossiers (`extra`) - section « Verbes irréguliers » |
| `src/data/oral.ts` | banque de questions d’oral, réponses modèles, tournures réflexes, grille d’auto-évaluation |
| `src/data/course.ts` | dossiers et répartition janvier / juin |

Les ajouts et corrections faits **dans l’app** (bouton « Modifier », « + Ajouter un terme », import)
sont stockés dans le navigateur et inclus dans la sauvegarde JSON ; ils ne modifient pas ces fichiers.

Formats d’exercice disponibles dans `grammar.ts` : `fill` (trous, réponses alternatives séparées par `|`),
`mcq`, `order` (blocs séparés par ` / `), `rewrite` (transformation ou correction d’erreur), `match`.
Après modification : `npm run validate` vérifie la cohérence (nombre de trous, blocs, index des QCM).

## Régénérer le vocabulaire depuis le PDF

```
python3 tools/extract_vocab_from_pdf.py "SYLLABUS 2026-27.pdf" tools/raw_vocab.json   # nécessite pdfplumber
python3 tools/build_vocab.py                                                           # nettoie et écrit src/data/vocab.json
python3 tools/audit_vocab.py "SYLLABUS 2026-27.pdf"                                    # contrôle : aucun mot des tableaux ne manque
```

Le vocabulaire hors tableaux (afdelingen, stakeholders, CV, offres d’emploi, appareils, adjectifs, AI…) est dans
`tools/extra_vocab.py`, avec la page du syllabus d’origine.

Les corrections des entrées mal découpées par la mise en page en colonnes sont dans `PATCHES`
(`tools/build_vocab.py`).

## Limites connues

- Le zip fourni ne contenait ni le PPT du dossier 2 ni le dossier « Juin » : ce contenu vient du syllabus.
- *Lidwoorden* et *pronomen* sont au programme de janvier mais absents de l’addendum : fiches rédigées pour l’app.
- Le syllabus ne donne pas les corrigés de l’addendum ni de la plupart des exercices de vocabulaire :
  corrigés rédigés pour l’app (le PPT du dossier 1 est utilisé quand il existe). À confronter en classe.
- L’auxiliaire (hebben/zijn) des verbes irréguliers n’est pas dans le syllabus : ajouté d’après les règles p. 141-142.
