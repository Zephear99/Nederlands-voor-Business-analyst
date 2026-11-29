import type { Session } from '../types'

// Cartographie Janvier / Juin — source : « Inleiding semester 1 », dia « Evaluatie »
// Janvier : dossiers 1-2-6 (punten 1 & 2) + grammaire (vervoeging, zinsbouw, onregelmatige werkwoorden, lidwoorden, pronomen)
// Juin    : grammaire + vocabulaire de toute l'année ; oral : hoofdstukken 1 à 6
// Le module « luisteren » est volontairement exclu.

export interface Dossier {
  id: number
  nl: string
  fr: string
  session: Session // première session où le dossier est évalué
  pages: string
  note?: string
}

// Les 6 thèmes du cours = les 6 dossiers du syllabus, dans l'ordre du syllabus.
export const DOSSIERS: Dossier[] = [
  { id: 1, nl: 'De opleiding en het beroep van business analyst', fr: 'La formation et le métier de BA', session: 'janvier', pages: 'p. 12-32' },
  { id: 2, nl: 'De arbeidsmarkt', fr: 'Le marché du travail', session: 'janvier', pages: 'p. 33-56' },
  { id: 3, nl: 'Solliciteren', fr: 'Postuler', session: 'juin', pages: 'p. 57-86' },
  { id: 4, nl: 'Professioneel communiceren', fr: 'Communiquer de façon professionnelle', session: 'juin', pages: 'p. 87-103' },
  { id: 5, nl: 'Media en nieuwe technologieën', fr: 'Médias et nouvelles technologies', session: 'juin', pages: 'p. 104-126' },
  { id: 6, nl: 'Mijn stageparcours', fr: 'Mon parcours de stage', session: 'janvier', pages: 'p. 127-132', note: 'Janvier : points 1 et 2 seulement (vóór de stage, begin van de stage). Juin : les 4 points.' },
]

/** Libellé d'un dossier selon la session (janvier : D6 limité aux points 1 et 2). */
export const dossierLabel = (d: Dossier, s: Session) => `${d.id}. ${d.nl}${d.id === 6 && s === 'janvier' ? ' (punten 1-2)' : ''}`

export const dossierById = (id: number) => DOSSIERS.find((d) => d.id === id)!

export const EXAMS: Record<Session, { title: string; parts: string[]; weight: string }> = {
  janvier: {
    title: 'Examen de janvier (matière partielle, obligatoire)',
    parts: [
      'Écrit : grammaire — conjugaison (vervoeging), structure de phrase (zinsbouw), verbes irréguliers, articles (lidwoorden), pronoms (pronomen)',
      'Oral : questions ouvertes sur les dossiers 1, 2 et 6 (points 1 et 2)',
      'Vocabulaire : dossiers 1, 2 et 6 (points 1 et 2)',
    ],
    weight: 'Écrit 40 % · Oral 60 % (réparti entre janvier et juin)',
  },
  juin: {
    title: 'Examen de juin (matière complète, obligatoire)',
    parts: [
      'Écrit : grammaire + vocabulaire de toute l’année (dossiers 1 à 6, addendum grammatical complet, négation et adjectif compris)',
      'Oral : questions ouvertes sur les dossiers 1, 2, 3, 4, 5 et 6',
    ],
    weight: 'Écrit 40 % · Oral 60 % (réparti entre janvier et juin)',
  },
}

export const inSession = (itemSession: Session, current: Session) => current === 'juin' || itemSession === 'janvier'
