import { useEffect, useMemo, useRef, useState } from 'react'
import type { Block, GrammarTopic } from '../../types'
import { GRAMMAR } from '../../data/grammar'
import irregularRaw from '../../data/irregular.json'
import { inSession } from '../../data/course'
import { useStore } from '../../lib/store'
import { topicMastery } from '../../lib/progress'
import { check, shuffle } from '../../lib/answer'
import ExerciseRunner from '../../components/ExerciseRunner'
import { Btn, cx, Field, inputCls, MasteryPill, Rich, Segmented } from '../../components/ui'

interface Irr { inf: string; ovt: string; vd: string; fr: string; aux: string; extra?: boolean }
const ALL_IRREGULAR = irregularRaw as Irr[]

export default function GrammarModule() {
  const { state } = useStore()
  const [open, setOpen] = useState<string | null>(null)
  const tab = 'fiches' as 'fiches' | 'irr'
  const topics = GRAMMAR.filter((g) => inSession(g.session, state.session))
  const topic = topics.find((t) => t.id === open)

  if (topic) return <TopicView topic={topic} onBack={() => setOpen(null)} />

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-2xl font-semibold">Grammaire</h2>
        <p className="text-muted">{state.session === 'janvier' ? 'Programme de janvier : vervoeging, zinsbouw, onregelmatige werkwoorden, lidwoorden, pronomen.' : 'Programme de juin : toute la grammaire de l’année, négation et adjectif compris.'}</p>
      </div>
      <p className="text-sm text-muted">Les verbes irréguliers ont leur propre section (menu « Verbes irréguliers »).</p>
      {tab === 'fiches' ? (
        <div className="flex flex-col gap-6">
          {(['janvier', 'juin'] as const).filter((s) => topics.some((t) => t.session === s)).map((s) => (
            <section key={s} className="flex flex-col gap-3">
              <h3 className="label">{s === 'janvier' ? 'Matière de janvier' : 'Ajouté pour juin'}</h3>
              <ul className="grid gap-3 sm:grid-cols-2">
                {topics.filter((t) => t.session === s).map((t) => {
                  const ids = t.exercises.map((e) => e.id)
                  const done = ids.filter((id) => state.exercises[id]).length
                  const ok = ids.filter((id) => state.exercises[id]?.ok).length
                  return (
                    <li key={t.id}>
                      <button onClick={() => setOpen(t.id)} className="flex h-full w-full flex-col gap-2 rounded-xl border border-line bg-surface p-4 text-left hover:border-accent">
                        <span className="flex w-full items-start justify-between gap-2">
                          <span className="min-w-0"><span className="block font-display text-lg font-bold">{t.titleFr}</span><span className="text-sm text-muted">{t.title}</span></span>
                          <MasteryPill m={topicMastery(ids, state)} />
                        </span>
                        <span className="tabular text-xs text-muted">{t.exercises.length} exercices · {done} faits · {ok} justes · {t.source}</span>
                        <span className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2"><span className="block h-full bg-ok" style={{ width: `${(ok / ids.length) * 100}%` }} /></span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      ) : <IrregularDrill />}
    </div>
  )
}

function TopicView({ topic, onBack }: { topic: GrammarTopic; onBack: () => void }) {
  const [practice, setPractice] = useState(false)
  useEffect(() => { window.scrollTo({ top: 0 }) }, [practice])
  if (practice) return <ExerciseRunner exercises={topic.exercises} title={topic.titleFr} onExit={() => setPractice(false)} />
  return (
    <article className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <button className="text-sm font-semibold text-accent" onClick={onBack}>← Toutes les fiches</button>
          <h2 className="mt-1 text-2xl font-semibold">{topic.titleFr}</h2>
          <p className="text-muted">{topic.title} · {topic.source}</p>
        </div>
        <Btn variant="primary" onClick={() => setPractice(true)}>S’entraîner ({topic.exercises.length})</Btn>
      </div>
      <div className="flex max-w-3xl flex-col gap-4">
        {topic.summary.map((b, k) => <BlockView key={k} b={b} />)}
      </div>
      {topic.pitfalls.length > 0 && (
        <section className="max-w-3xl rounded-xl bg-bad-soft p-4">
          <h3 className="font-bold text-bad">Pièges fréquents des francophones</h3>
          <ul className="mt-2 flex list-disc flex-col gap-1 pl-5">{topic.pitfalls.map((p, k) => <li key={k}><Rich text={p} /></li>)}</ul>
        </section>
      )}
      <div><Btn variant="primary" onClick={() => setPractice(true)}>S’entraîner sur cette fiche</Btn></div>
    </article>
  )
}

function BlockView({ b }: { b: Block }) {
  if (b.t === 'p') return <p><Rich text={b.text} /></p>
  if (b.t === 'warn') return <p className="rounded-lg border border-l-4 border-warn-line border-l-warn bg-warn-soft px-4 py-3"><Rich text={b.text} /></p>
  if (b.t === 'tip') return <p className="rounded-lg border border-l-4 border-ok-line border-l-accent bg-accent-soft px-4 py-3"><Rich text={b.text} /></p>
  if (b.t === 'table') return (
    <div className="overflow-x-auto rounded-xl border border-line bg-surface">
      <table className="w-full border-collapse text-left text-[0.95rem]">
        <thead className="bg-surface-2"><tr>{b.head.map((h, k) => <th key={k} className="px-3 py-2 font-semibold">{h}</th>)}</tr></thead>
        <tbody>{b.rows.map((r, k) => <tr key={k} className="border-t border-line">{r.map((c, j) => <td key={j} className={cx('px-3 py-1.5', j === 0 && 'font-semibold')}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <p><Rich text={b.text} /></p>
      {b.ex && b.ex.length > 0 && (
        <ul className="mt-2 flex flex-col gap-1">
          {b.ex.map(([nl, fr], k) => <li key={k} className="flex flex-wrap gap-x-3"><span className="font-semibold text-accent">{nl}</span>{fr && <span className="text-sm text-muted">{fr}</span>}</li>)}
        </ul>
      )}
    </div>
  )
}

// ------------------------------------------------------------------ verbes irréguliers
const variants = (s: string) => s.split(/[,/]/).map((x) => x.trim()).filter(Boolean)

export function IrregularDrill() {
  const [withExtra, setWithExtra] = useState(false)
  const IRREGULAR = useMemo(() => ALL_IRREGULAR.filter((v) => withExtra || !v.extra), [withExtra])
  const { state, recordExercise } = useStore()
  const [view, setView] = useState<'drill' | 'liste'>('drill')
  const [q, setQ] = useState('')
  const [deck, setDeck] = useState<Irr[] | null>(null)
  const [i, setI] = useState(0)
  const [vals, setVals] = useState({ ovt: '', vd: '', aux: '' })
  const [res, setRes] = useState<{ ovt: boolean; vd: boolean; aux: boolean } | null>(null)
  const [score, setScore] = useState(0)
  const first = useRef<HTMLInputElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const cur = deck?.[i]
  useEffect(() => { if (cur && !res) first.current?.focus(); if (res) nextRef.current?.focus() }, [cur, res])

  const errors = IRREGULAR.filter((v) => state.exercises['irr-' + v.inf] && !state.exercises['irr-' + v.inf].ok)
  const fresh = IRREGULAR.filter((v) => !state.exercises['irr-' + v.inf])
  const okCount = IRREGULAR.filter((v) => state.exercises['irr-' + v.inf]?.ok).length

  const start = (src: Irr[]) => { setDeck(shuffle(src).slice(0, 15)); setI(0); setScore(0); setRes(null); setVals({ ovt: '', vd: '', aux: '' }) }
  const submit = () => {
    if (!cur || res) return
    const r = {
      ovt: check(vals.ovt, variants(cur.ovt), false).verdict === 'exact',
      vd: check(vals.vd, variants(cur.vd), false).verdict === 'exact',
      aux: cur.aux.split('/').includes(vals.aux) || (cur.aux === 'hebben/zijn' && vals.aux === 'hebben/zijn'),
    }
    setRes(r)
    const ok = r.ovt && r.vd && r.aux
    recordExercise('irr-' + cur.inf, ok)
    if (ok) setScore((s) => s + 1)
  }
  const next = () => { setRes(null); setVals({ ovt: '', vd: '', aux: '' }); setI((n) => n + 1) }

  const list = useMemo(() => IRREGULAR.filter((v) => !q || `${v.inf} ${v.ovt} ${v.vd} ${v.fr}`.toLowerCase().includes(q.toLowerCase())), [q, IRREGULAR])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Vue" value={view} onChange={setView} options={[{ value: 'drill', label: 'Drill' }, { value: 'liste', label: 'Liste du syllabus' }]} />
        <p className="tabular text-sm text-muted">{okCount} / {IRREGULAR.length} maîtrisés · {errors.length} à revoir</p>
      </div>
      <div className="-mt-2">
        <label className="inline-flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={withExtra} onChange={(e) => setWithExtra(e.target.checked)} className="accent-[var(--accent)]" />
          Ajouter les {ALL_IRREGULAR.filter((v) => v.extra).length} verbes composés rencontrés dans les dossiers (ontslaan, toenemen, aanwerven…)
        </label>
      </div>
      {view === 'liste' ? (
        <>
          <input aria-label="Chercher un verbe" className={inputCls} placeholder="Chercher (infinitif, forme, traduction)…" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="overflow-x-auto rounded-xl border border-line bg-surface">
            <table className="w-full min-w-[36rem] border-collapse text-left">
              <thead className="bg-surface-2"><tr className="label"><th className="px-3 py-2">Infinitief</th><th className="px-3 py-2">OVT</th><th className="px-3 py-2">Voltooid deelwoord</th><th className="px-3 py-2">Aux.</th><th className="px-3 py-2">FR</th></tr></thead>
              <tbody>{list.map((v) => (
                <tr key={v.inf} className="border-t border-line">
                  <td className="px-3 py-1.5 font-semibold">{v.inf}{v.extra && <span className="ml-1 text-xs text-muted">(ajout)</span>}</td><td className="px-3 py-1.5">{v.ovt}</td><td className="px-3 py-1.5">{v.vd}</td>
                  <td className={cx('px-3 py-1.5 text-sm', v.aux !== 'hebben' && 'font-semibold text-accent')}>{v.aux}</td><td className="px-3 py-1.5 text-muted">{v.fr}</td>
                </tr>))}</tbody>
            </table>
          </div>
          <p className="text-xs text-muted">Liste du syllabus p. 163-167. Les verbes marqués « (ajout) » viennent des dossiers (composés fréquents). L’auxiliaire n’est pas indiqué dans le syllabus : il est ajouté selon les règles p. 141-142 (h/z = hebben avec COD, zijn pour un changement de lieu/état).</p>
        </>
      ) : !deck ? (
        <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5">
          <p>Pour chaque verbe : écris l’<b>OVT</b> (singulier suffit), le <b>participe</b> et choisis l’<b>auxiliaire</b>.</p>
          <div className="flex flex-wrap gap-2">
            <Btn variant="primary" onClick={() => start(IRREGULAR)}>15 verbes au hasard</Btn>
            <Btn onClick={() => start(fresh)} disabled={!fresh.length}>Jamais vus ({fresh.length})</Btn>
            <Btn onClick={() => start(errors)} disabled={!errors.length}>Mes erreurs ({errors.length})</Btn>
          </div>
        </div>
      ) : !cur ? (
        <div className="rounded-xl border border-line bg-surface p-6">
          <p className="font-display text-2xl font-bold tabular">{score} / {deck.length}</p>
          <Btn variant="primary" className="mt-4" onClick={() => setDeck(null)}>Nouvelle série</Btn>
        </div>
      ) : (
        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between text-sm text-muted"><span className="tabular">{i + 1} / {deck.length} · score {score}</span><Btn size="sm" variant="ghost" onClick={() => setDeck(null)}>Arrêter</Btn></div>
          <p className="mt-2 font-display text-3xl font-bold">{cur.inf}</p>
          <p className="text-muted">{cur.fr}</p>
          <form className="mt-4 grid gap-3 sm:grid-cols-3" onSubmit={(e) => { e.preventDefault(); if (res) next(); else submit() }}>
            <Field label="OVT" htmlFor="irr-ovt"><input ref={first} id="irr-ovt" className={cx(inputCls, res && (res.ovt ? 'border-ok' : 'border-bad'))} value={vals.ovt} disabled={!!res} onChange={(e) => setVals({ ...vals, ovt: e.target.value })} autoComplete="off" autoCapitalize="off" spellCheck={false} /></Field>
            <Field label="Voltooid deelwoord" htmlFor="irr-vd"><input id="irr-vd" className={cx(inputCls, res && (res.vd ? 'border-ok' : 'border-bad'))} value={vals.vd} disabled={!!res} onChange={(e) => setVals({ ...vals, vd: e.target.value })} autoComplete="off" autoCapitalize="off" spellCheck={false} /></Field>
            <Field label="Auxiliaire" htmlFor="irr-aux">
              <select id="irr-aux" className={cx(inputCls, res && (res.aux ? 'border-ok' : 'border-bad'))} value={vals.aux} disabled={!!res} onChange={(e) => setVals({ ...vals, aux: e.target.value })}>
                <option value="">Choisir</option><option value="hebben">hebben</option><option value="zijn">zijn</option><option value="hebben/zijn">hebben/zijn</option>
              </select>
            </Field>
            {!res && <div className="sm:col-span-3"><Btn type="submit" variant="primary">Vérifier</Btn></div>}
          </form>
          {res && (
            <div className={cx('mt-4 rounded-lg p-4', res.ovt && res.vd && res.aux ? 'border border-ok-line bg-ok-soft' : 'border border-bad-line bg-bad-soft')} role="status">
              <p className="font-semibold">{cur.inf} - {cur.ovt} - {cur.vd} <span className="text-muted">({cur.aux})</span></p>
              <Btn ref={nextRef} variant="primary" className="mt-3" onClick={next}>Suivant</Btn>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
