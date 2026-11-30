import type { CardState, Mastery } from '../types'

// Répétition espacée : SM-2 simplifié.
// 0 = à revoir (raté), 1 = difficile, 2 = moyen, 3 = facile
export type Grade = 0 | 1 | 2 | 3
export const GRADE_LABELS: Record<Grade, string> = { 0: 'À revoir', 1: 'Difficile', 2: 'Moyen', 3: 'Facile' }

const DAY = 86_400_000
const MIN = 60_000

export function gradeCard(prev: CardState | undefined, g: Grade, now = Date.now()): CardState {
  const c: CardState = prev ? { ...prev } : { ease: 2.5, interval: 0, reps: 0, due: now, lapses: 0, last: now, lastGrade: 0 }
  if (g === 0) {
    c.reps = 0
    c.interval = 0
    c.lapses += 1
    c.ease = Math.max(1.3, c.ease - 0.2)
    c.due = now + 10 * MIN
  } else {
    c.reps += 1
    if (c.reps === 1) c.interval = g === 3 ? 3 : 1
    else if (c.reps === 2) c.interval = g === 1 ? 3 : g === 3 ? 8 : 6
    else c.interval = Math.max(c.interval + 1, Math.round(c.interval * c.ease * (g === 1 ? 0.8 : g === 3 ? 1.3 : 1)))
    c.ease = Math.min(3, Math.max(1.3, c.ease + (g === 1 ? -0.15 : g === 3 ? 0.15 : 0)))
    c.due = now + c.interval * DAY
  }
  c.last = now
  c.lastGrade = g
  return c
}

export function cardMastery(c: CardState | undefined): Mastery {
  if (!c) return 'new'
  if (c.lastGrade === 3 || c.interval >= 7 || (c.reps >= 3 && c.lastGrade >= 2)) return 'mastered'
  return 'review'
}

export const isDue = (c: CardState | undefined, now = Date.now()) => !c || c.due <= now

export function describeInterval(c: CardState | undefined): string {
  if (!c) return 'jamais vu'
  if (c.interval === 0) return 'à revoir aujourd’hui'
  const days = Math.round((c.due - Date.now()) / DAY)
  return days <= 0 ? 'à réviser' : `dans ${days} j`
}
