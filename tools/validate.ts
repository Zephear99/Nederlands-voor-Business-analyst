// Vérifie la cohérence des données d'exercices : npm run validate
import { GRAMMAR } from '../src/data/grammar'
import { EXERCISE_SETS } from '../src/data/exerciseSets'
import { ORAL_QUESTIONS } from '../src/data/oral'
import type { Exercise } from '../src/types'

const norm = (s: string) => s.toLowerCase().replace(/[.,!?]/g, '').replace(/\s+/g, ' ').trim()
const problems: string[] = []
const ids = new Set<string>()
const all: Exercise[] = [...GRAMMAR.flatMap((g) => g.exercises), ...EXERCISE_SETS.flatMap((s) => s.exercises)]

for (const e of all) {
  if (ids.has(e.id)) problems.push(`id en double : ${e.id}`)
  ids.add(e.id)
  if (e.kind === 'fill') {
    const n = e.text.split('___').length - 1
    if (n !== e.blanks.length) problems.push(`${e.id} : ${n} trous mais ${e.blanks.length} réponses`)
  }
  if (e.kind === 'mcq' && (e.answer < 0 || e.answer >= e.options.length)) problems.push(`${e.id} : index de réponse invalide`)
  if (e.kind === 'order') {
    const bag = norm(e.words.join(' ')).split(' ').sort().join(' ')
    for (const a of e.answers) if (norm(a).split(' ').sort().join(' ') !== bag) problems.push(`${e.id} : la réponse « ${a} » n'utilise pas exactement les blocs`)
  }
  if (e.kind === 'match' && new Set(e.pairs.map((p) => p[1])).size !== e.pairs.length) problems.push(`${e.id} : doublon à droite`)
}
const qids = new Set<string>()
for (const q of ORAL_QUESTIONS) { if (qids.has(q.id)) problems.push(`question orale en double : ${q.id}`); qids.add(q.id) }

console.log(`${all.length} exercices, ${ORAL_QUESTIONS.length} questions d'oral vérifiés.`)
if (problems.length) { console.log(problems.join('\n')); process.exit(1) } else console.log('Aucun problème.')
