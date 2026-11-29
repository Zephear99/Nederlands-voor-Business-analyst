export type Session = 'janvier' | 'juin'
export type Skill = 'vocab' | 'grammar' | 'oral'
export type Mastery = 'new' | 'review' | 'mastered'

export interface VocabEntry {
  id: string
  dossier: number
  session: Session
  page: number
  theme: string
  nl: string // ligne brute du syllabus
  term: string // terme principal (avec article pour les noms)
  article: '' | 'de' | 'het' | 'de/het' | 'het/de'
  forms: string // pluriel ou temps primitifs
  synonyms: string[]
  antonyms: string[]
  kind: 'nom' | 'verbe' | 'expression' | 'adj./adv.'
  fr: string
  frMain: string
  example: string
  cloze: { text: string; answer: string | null } | null
  accept: string[] // formes acceptées dans les phrases à trous
  collocations: string[]
  custom?: boolean // ajouté par l'utilisateur
  source?: 'woordenschat' | 'complement' // liste « Woordenschat » du dossier, ou vocabulaire complémentaire des textes
}

// ------------------------------------------------------------------ exercices (grammaire + vocabulaire du syllabus)
interface ExBase {
  id: string
  prompt?: string
  explain: string // explication FR (règle appliquée)
  tr?: string // traduction FR
  level?: 1 | 2 | 3
}
export interface FillEx extends ExBase { kind: 'fill'; text: string; blanks: string[][] } // text contient ___ pour chaque trou
export interface McqEx extends ExBase { kind: 'mcq'; text: string; options: string[]; answer: number }
export interface OrderEx extends ExBase { kind: 'order'; words: string[]; answers: string[] }
export interface RewriteEx extends ExBase { kind: 'rewrite'; source: string; answers: string[] } // transformation / correction d'erreur
export interface MatchEx extends ExBase { kind: 'match'; pairs: [string, string][] }
export type Exercise = FillEx | McqEx | OrderEx | RewriteEx | MatchEx

export type Block =
  | { t: 'p'; text: string }
  | { t: 'rule'; text: string; ex?: [string, string][] }
  | { t: 'table'; head: string[]; rows: string[][] }
  | { t: 'warn'; text: string }
  | { t: 'tip'; text: string }

export interface GrammarTopic {
  id: string
  title: string // NL
  titleFr: string
  session: Session
  source: string // page du syllabus ou « complément »
  summary: Block[]
  pitfalls: string[]
  exercises: Exercise[]
}

export interface ExerciseSet {
  id: string
  title: string
  dossier: number
  session: Session
  source: string
  exercises: Exercise[]
}

// ------------------------------------------------------------------ oral
export interface OralQuestion {
  id: string
  dossier: number
  session: Session
  theme: string
  format: 'spreekbeurt' | 'open vraag' | 'discussie' | 'rollenspel' | 'telefoongesprek'
  prompt: string // NL
  promptFr: string
  subQuestions?: string[]
  source: string
  prepSec: number
  speakSec: number
  useVocab?: string[]
  phrases?: string[] // taalsteun conseillé
  model?: { text: string; notes: string[] } // réponse modèle commentée (placeholders entre [ ])
}

export interface PhraseGroup {
  id: string
  title: string
  titleFr: string
  phrases: { nl: string; fr: string; grammar?: string }[]
}

// ------------------------------------------------------------------ progression
export interface CardState {
  ease: number
  interval: number // jours
  reps: number
  due: number // timestamp ms
  lapses: number
  last: number // timestamp ms
  lastGrade: 0 | 1 | 2 | 3
}
export interface ExResult { ok: boolean; at: number }
export interface OralResult { scores: Record<string, number>; at: number; notes?: string }

export interface AppState {
  version: 1
  session: Session
  cards: Record<string, CardState>
  exercises: Record<string, ExResult> // clé : id d'exercice
  oral: Record<string, OralResult>
  customVocab: VocabEntry[]
  editedVocab: Record<string, Partial<VocabEntry>>
  hiddenVocab: string[]
  settings: { requireArticle: boolean; prepSec: number; speakSec: number; includeComplement: boolean }
}
