import type { Session } from '../types'
import { DOSSIERS, EXAMS, inSession } from '../data/course'
import { useStore } from '../lib/store'
import { grammarTally, irregularTally, oralTally, pct, vocabTally, type Tally } from '../lib/progress'
import { isDue } from '../lib/srs'
import { Btn, cx, StackBar, TallyLegend } from '../components/ui'

export type Route = 'accueil' | 'vocab' | 'grammaire' | 'verbes' | 'oral' | 'donnees'

export default function Dashboard({ go }: { go: (r: Route) => void }) {
  const { state, vocab } = useStore()
  const s = state.session
  const exam = EXAMS[s]
  const due = vocab.filter((v) => inSession(v.session, s) && state.cards[v.id] && isDue(state.cards[v.id])).length
  const fresh = vocab.filter((v) => inSession(v.session, s) && !state.cards[v.id]).length

  const skills: { key: Route; label: string; sub: string; tally: (x: Session, strict?: boolean) => Tally }[] = [
    { key: 'vocab', label: 'Vocabulaire', sub: 'mots', tally: (x, strict) => vocabTally(vocab, state, x, strict) },
    { key: 'grammaire', label: 'Grammaire', sub: 'fiches', tally: (x, strict) => grammarTally(state, x, strict) },
    { key: 'verbes', label: 'Verbes irréguliers', sub: 'verbes', tally: (x, strict) => irregularTally(state, x, strict) },
    { key: 'oral', label: 'Oral', sub: 'consignes', tally: (x, strict) => oralTally(state, x, strict) },
  ]

  return (
    <div className="flex flex-col gap-8">
      <section className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-3">
          <p className="label">{s === 'janvier' ? 'Session de janvier · matière partielle' : 'Session de juin · matière complète'}</p>
          <h2 className="text-2xl font-semibold sm:text-[1.75rem]">{s === 'janvier' ? 'Dossiers 1, 2 et 6 + grammaire de base' : 'Toute l’année : dossiers 1 à 6 + grammaire complète'}</h2>
          <ul className="flex flex-col gap-1.5 text-[0.98rem]">
            {exam.parts.map((p) => <li key={p} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{p}</li>)}
          </ul>
          <p className="text-sm text-muted">{exam.weight}. La compréhension à l’audition (luisteren) fait partie de l’examen mais n’est pas couverte ici.</p>
        </div>
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5">
          <p className="label">Aujourd’hui</p>
          <p className="tabular"><span className="font-display text-4xl font-bold">{due}</span> <span className="text-muted">mots à réviser</span></p>
          <p className="tabular text-muted">{fresh} mots jamais vus au programme</p>
          <div className="flex flex-wrap gap-2">
            <Btn variant="primary" onClick={() => go('vocab')}>Réviser le vocabulaire</Btn>
            <Btn onClick={() => go('oral')}>Simuler un oral</Btn>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="font-display text-xl font-bold">Progression par compétence</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {skills.map((k) => {
            const cur = k.tally(s)
            return (
              <button key={k.key} onClick={() => go(k.key)} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 text-left hover:border-accent">
                <span className="flex items-baseline justify-between gap-2"><span className="font-display text-lg font-bold">{k.label}</span><span className="tabular font-mono text-2xl font-semibold">{pct(cur)}%</span></span>
                <StackBar t={cur} />
                <TallyLegend t={cur} />
                <span className="border-t border-line pt-2 text-xs text-muted">
                  {(['janvier', 'juin'] as Session[]).map((x) => {
                    const t = k.tally(x, true)
                    return <span key={x} className="tabular mr-3 inline-block">{x === 'janvier' ? 'Janvier' : 'Ajouts juin'} : {t.mastered}/{t.total} {k.sub}</span>
                  })}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="font-display text-xl font-bold">Par dossier</h3>
        <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full min-w-[40rem] border-collapse text-left">
            <thead className="bg-surface-2"><tr className="label"><th className="px-4 py-2">Dossier</th><th className="px-4 py-2">Session</th><th className="px-4 py-2">Vocabulaire</th><th className="px-4 py-2">Oral</th></tr></thead>
            <tbody>
              {DOSSIERS.map((d) => {
                const active = inSession(d.session, s) || (d.id === 6)
                const vt = vocabTally(vocab, state, s, false, d.id)
                const ot = oralTally(state, s, false, d.id)
                return (
                  <tr key={d.id} className={cx('border-t border-line', !active && 'opacity-45')}>
                    <td className="px-4 py-3"><span className="font-semibold">D{d.id} · {d.nl}</span><span className="block text-sm text-muted">{d.fr} · {d.pages}</span></td>
                    <td className="px-4 py-3 text-sm">{d.id === 6 ? 'janvier (1-2) · juin (3-4)' : d.session}</td>
                    <td className="w-48 px-4 py-3">{vt.total ? <><StackBar t={vt} /><span className="tabular text-xs text-muted">{vt.mastered}/{vt.total} maîtrisés</span></> : <span className="text-xs text-muted">{active ? (d.id === 6 ? 'pas de woordenschat' : '—') : 'en juin'}</span>}</td>
                    <td className="w-48 px-4 py-3">{ot.total ? <><StackBar t={ot} /><span className="tabular text-xs text-muted">{ot.mastered}/{ot.total} consignes</span></> : <span className="text-xs text-muted">en juin</span>}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted">Légende : <span className="font-semibold text-ok">maîtrisé</span> (mot revu avec succès à intervalle ≥ 7 jours ; fiche ≥ 80 % d’exercices justes ; oral ≥ 2,5/3), <span className="font-semibold text-warn">à revoir</span>, <span className="font-semibold">non commencé</span>.</p>
      </section>
    </div>
  )
}
