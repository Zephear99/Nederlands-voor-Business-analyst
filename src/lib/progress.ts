import type { AppState, Mastery, Session, VocabEntry } from '../types'
import { GRAMMAR } from '../data/grammar'
import { ORAL_QUESTIONS } from '../data/oral'
import { inSession } from '../data/course'
import { cardMastery } from './srs'

export interface Tally { mastered: number; review: number; new: number; total: number }
const empty = (): Tally => ({ mastered: 0, review: 0, new: 0, total: 0 })
const add = (t: Tally, m: Mastery) => { t[m] += 1; t.total += 1 }

/** strict = uniquement les éléments de cette session (juin = matière ajoutée en juin) ; sinon cumulatif. */
const pick = (item: Session, s: Session, strict: boolean) => (strict ? item === s : inSession(item, s))

export function vocabTally(vocab: VocabEntry[], st: AppState, s: Session, strict = false, dossier?: number): Tally {
  const t = empty()
  for (const v of vocab) if (pick(v.session, s, strict) && (dossier === undefined || v.dossier === dossier)) add(t, cardMastery(st.cards[v.id]))
  return t
}

export function topicMastery(exIds: string[], st: AppState): Mastery {
  const done = exIds.filter((id) => st.exercises[id])
  if (!done.length) return 'new'
  const ok = exIds.filter((id) => st.exercises[id]?.ok).length
  return ok / exIds.length >= 0.8 ? 'mastered' : 'review'
}

export function grammarTally(st: AppState, s: Session, strict = false): Tally {
  const t = empty()
  for (const g of GRAMMAR) if (pick(g.session, s, strict)) add(t, topicMastery(g.exercises.map((e) => e.id), st))
  return t
}

export function oralMastery(id: string, st: AppState): Mastery {
  const r = st.oral[id]
  if (!r) return 'new'
  const vals = Object.values(r.scores)
  const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
  return avg >= 2.5 ? 'mastered' : 'review'
}

export function oralTally(st: AppState, s: Session, strict = false, dossier?: number): Tally {
  const t = empty()
  for (const q of ORAL_QUESTIONS) if (pick(q.session, s, strict) && (dossier === undefined || q.dossier === dossier)) add(t, oralMastery(q.id, st))
  return t
}

import irregular from '../data/irregular.json'
/** Verbes irréguliers de la liste du syllabus (programme de janvier, donc aussi de juin). */
export function irregularTally(st: AppState, s: Session, strict = false): Tally {
  const t = empty()
  if (strict && s === 'juin') return t
  for (const v of irregular as { inf: string; extra?: boolean }[]) {
    if (v.extra) continue
    const r = st.exercises['irr-' + v.inf]
    add(t, !r ? 'new' : r.ok ? 'mastered' : 'review')
  }
  return t
}

export const pct = (t: Tally) => (t.total ? Math.round((t.mastered / t.total) * 100) : 0)
