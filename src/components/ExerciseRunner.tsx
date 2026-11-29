import { useEffect, useMemo, useRef, useState } from 'react'
import type { Exercise, FillEx, MatchEx, McqEx, OrderEx, RewriteEx } from '../types'
import { check, normalize, shuffle } from '../lib/answer'
import { useStore } from '../lib/store'
import { Btn, cx, inputCls, Kbd, Rich, selectSm } from './ui'

interface Props {
  exercises: Exercise[]
  title?: string
  onExit?: () => void
}

type Result = { ok: boolean; detail: string[] } | null

export default function ExerciseRunner({ exercises, title, onExit }: Props) {
  const { state, recordExercise } = useStore()
  const [mode, setMode] = useState<'all' | 'errors' | 'new'>('all')
  const [shuffled, setShuffled] = useState(false)
  const [runKey, setRunKey] = useState(0)

  const queue = useMemo(() => {
    let list = exercises
    if (mode === 'errors') list = exercises.filter((e) => state.exercises[e.id] && !state.exercises[e.id].ok)
    if (mode === 'new') list = exercises.filter((e) => !state.exercises[e.id])
    return shuffled ? shuffle(list) : list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercises, mode, shuffled, runKey])

  const [i, setI] = useState(0)
  const [score, setScore] = useState({ ok: 0, done: 0 })
  const [missed, setMissed] = useState<Exercise[]>([])
  const [result, setResult] = useState<Result>(null)
  const nextRef = useRef<HTMLButtonElement>(null)

  useEffect(() => { setI(0); setScore({ ok: 0, done: 0 }); setMissed([]); setResult(null) }, [queue])
  useEffect(() => { if (result) nextRef.current?.focus() }, [result])

  const ex = queue[i]
  const finished = i >= queue.length

  const submit = (r: { ok: boolean; detail: string[] }) => {
    if (result) return
    setResult(r)
    recordExercise(ex.id, r.ok)
    setScore((s) => ({ ok: s.ok + (r.ok ? 1 : 0), done: s.done + 1 }))
    if (!r.ok) setMissed((m) => [...m, ex])
  }
  const next = () => { setResult(null); setI((n) => n + 1) }

  const errorsCount = exercises.filter((e) => state.exercises[e.id] && !state.exercises[e.id].ok).length
  const newCount = exercises.filter((e) => !state.exercises[e.id]).length

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          {title && <h3 className="text-lg font-bold">{title}</h3>}
          <p className="tabular text-sm text-muted">{queue.length ? `${Math.min(i + 1, queue.length)} / ${queue.length}` : '0 exercice'} · score {score.ok}/{score.done}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select aria-label="Sélection des exercices" className={selectSm} value={mode} onChange={(e) => setMode(e.target.value as typeof mode)}>
            <option value="all">Tous ({exercises.length})</option>
            <option value="new">Jamais faits ({newCount})</option>
            <option value="errors">Mes erreurs ({errorsCount})</option>
          </select>
          <Btn size="sm" variant={shuffled ? 'primary' : 'soft'} onClick={() => setShuffled((s) => !s)} aria-pressed={shuffled}>Mélanger</Btn>
          {onExit && <Btn size="sm" variant="ghost" onClick={onExit}>Retour</Btn>}
        </div>
      </div>

      {!queue.length ? (
        <div className="rounded-xl bg-surface-2 p-6 text-center text-muted">Aucun exercice dans cette sélection.</div>
      ) : finished ? (
        <div className="rounded-xl border border-line bg-surface p-6">
          <p className="font-display text-2xl font-bold tabular">{score.ok} / {score.done} correct{score.ok > 1 ? 's' : ''}</p>
          <p className="mt-1 text-muted">{score.done && score.ok / score.done >= 0.8 ? 'Objectif atteint (≥ 80 %) : thème marqué comme maîtrisé.' : 'Refais les erreurs : la répétition fixe la règle.'}</p>
          {missed.length > 0 && (
            <ul className="mt-4 flex flex-col gap-1 text-sm">
              {missed.map((m) => <li key={m.id} className="rounded bg-bad-soft px-3 py-1.5 text-bad">{label(m)}</li>)}
            </ul>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            {missed.length > 0 && <Btn variant="primary" onClick={() => { setMode('errors'); setRunKey((k) => k + 1) }}>Refaire mes erreurs</Btn>}
            <Btn onClick={() => setRunKey((k) => k + 1)}>Recommencer</Btn>
            {onExit && <Btn variant="ghost" onClick={onExit}>Retour</Btn>}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-line bg-surface p-4 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="label">{KIND_LABEL[ex.kind]}</span>
            {ex.level && <span className="text-xs text-muted">{'●'.repeat(ex.level)}{'○'.repeat(3 - ex.level)}</span>}
            {state.exercises[ex.id] && <span className={cx('text-xs', state.exercises[ex.id].ok ? 'text-ok' : 'text-bad')}>dernière tentative : {state.exercises[ex.id].ok ? 'juste' : 'fausse'}</span>}
          </div>
          <ExerciseView key={ex.id + runKey} ex={ex} disabled={!!result} onSubmit={submit} />
          {result && (
            <div className={cx('mt-4 rounded-lg p-4', result.ok ? 'border border-ok-line bg-ok-soft' : 'border border-bad-line bg-bad-soft')} role="status">
              <p className={cx('font-bold', result.ok ? 'text-ok' : 'text-bad')}>{result.ok ? 'Correct' : 'Pas tout à fait'}</p>
              {result.detail.map((d, k) => <p key={k} className="mt-1 text-ink"><Rich text={d} /></p>)}
              {ex.explain && <p className="mt-2 text-ink"><span className="font-semibold">Règle : </span><Rich text={ex.explain} /></p>}
              {ex.tr && <p className="mt-1 text-sm italic text-muted">FR : {ex.tr}</p>}
              <div className="mt-3 flex items-center gap-3">
                <Btn ref={nextRef} variant="primary" onClick={next}>Suivant</Btn>
                <span className="hidden text-xs text-muted sm:inline"><Kbd>Entrée</Kbd> pour continuer</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const KIND_LABEL: Record<Exercise['kind'], string> = { fill: 'Compléter', mcq: 'Choix multiple', order: 'Remettre dans l’ordre', rewrite: 'Transformer / corriger', match: 'Associer' }
const label = (e: Exercise) => (e.kind === 'fill' ? e.text : e.kind === 'mcq' ? e.text : e.kind === 'order' ? e.words.join(' / ') : e.kind === 'rewrite' ? e.source : e.prompt ?? 'Association')

function ExerciseView({ ex, disabled, onSubmit }: { ex: Exercise; disabled: boolean; onSubmit: (r: { ok: boolean; detail: string[] }) => void }) {
  switch (ex.kind) {
    case 'fill': return <Fill ex={ex} disabled={disabled} onSubmit={onSubmit} />
    case 'mcq': return <Mcq ex={ex} disabled={disabled} onSubmit={onSubmit} />
    case 'order': return <Order ex={ex} disabled={disabled} onSubmit={onSubmit} />
    case 'rewrite': return <Rewrite ex={ex} disabled={disabled} onSubmit={onSubmit} />
    case 'match': return <Match ex={ex} disabled={disabled} onSubmit={onSubmit} />
  }
}

type ViewProps<T> = { ex: T; disabled: boolean; onSubmit: (r: { ok: boolean; detail: string[] }) => void }

function Fill({ ex, disabled, onSubmit }: ViewProps<FillEx>) {
  const parts = ex.text.split('___')
  const [vals, setVals] = useState<string[]>(() => ex.blanks.map(() => ''))
  const [marks, setMarks] = useState<boolean[] | null>(null)
  const first = useRef<HTMLInputElement>(null)
  useEffect(() => { first.current?.focus() }, [])
  const go = () => {
    const res = ex.blanks.map((acc, k) => (acc.length === 1 && acc[0] === '' ? !vals[k]?.trim() : check(vals[k] ?? '', acc, false).verdict === 'exact'))
    setMarks(res)
    const ok = res.every(Boolean)
    onSubmit({ ok, detail: ok ? [] : [`Réponse attendue : **${ex.blanks.map((b) => b[0]).join(' … ')}**` + (ex.blanks.some((b) => b.length > 1) ? ` (accepté aussi : ${ex.blanks.map((b) => b.slice(1).join(', ')).filter(Boolean).join(' ; ')})` : '')] })
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); go() }}>
      {ex.prompt && <p className="mb-2 text-muted">{ex.prompt}</p>}
      <p className="text-lg leading-loose">
        {parts.map((p, k) => (
          <span key={k}>
            {p}
            {k < parts.length - 1 && (
              <input ref={k === 0 ? first : undefined} aria-label={`Trou ${k + 1}`} disabled={disabled} value={vals[k]} autoComplete="off" autoCapitalize="off" spellCheck={false}
                onChange={(e) => setVals((v) => v.map((x, j) => (j === k ? e.target.value : x)))}
                className={cx('mx-1 inline-block w-36 rounded-md border-b-2 bg-surface-2 px-2 py-0.5 text-center font-semibold focus:outline-none sm:w-44',
                  marks ? (marks[k] ? 'border-ok text-ok' : 'border-bad text-bad') : 'border-accent')} />
            )}
          </span>
        ))}
      </p>
      {!disabled && <Btn type="submit" variant="primary" className="mt-4">Vérifier</Btn>}
    </form>
  )
}

function Mcq({ ex, disabled, onSubmit }: ViewProps<McqEx>) {
  const [pick, setPick] = useState<number | null>(null)
  const choose = (k: number) => {
    if (disabled) return
    setPick(k)
    onSubmit({ ok: k === ex.answer, detail: k === ex.answer ? [] : [`Bonne réponse : **${ex.options[ex.answer]}**`] })
  }
  useEffect(() => {
    const h = (e: KeyboardEvent) => { const n = Number(e.key); if (n >= 1 && n <= ex.options.length && !disabled && !(e.target instanceof HTMLInputElement)) choose(n - 1) }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })
  return (
    <div>
      <p className="mb-3 text-lg"><Rich text={ex.text} /></p>
      <div className="flex flex-col gap-2">
        {ex.options.map((o, k) => (
          <button key={k} disabled={disabled && pick !== k && k !== ex.answer} onClick={() => choose(k)}
            className={cx('flex items-start gap-3 rounded-lg border px-4 py-2.5 text-left transition-colors disabled:opacity-60',
              pick === null && 'border-line hover:border-accent hover:bg-accent-soft',
              pick !== null && k === ex.answer && 'border-ok bg-ok-soft',
              pick === k && k !== ex.answer && 'border-bad bg-bad-soft',
              pick !== null && k !== ex.answer && pick !== k && 'border-line')}>
            <Kbd>{k + 1}</Kbd><span>{o}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function Order({ ex, disabled, onSubmit }: ViewProps<OrderEx>) {
  const bank = useMemo(() => shuffle(ex.words.map((w, k) => ({ w, k }))), [ex])
  const [picked, setPicked] = useState<number[]>([])
  const sentence = picked.map((k) => ex.words[k]).join(' ')
  const go = () => {
    const ok = ex.answers.some((a) => normalize(a) === normalize(sentence))
    onSubmit({ ok, detail: ok ? [] : [`Ordre attendu : **${ex.answers[0]}.**` + (ex.answers.length > 1 ? ` Aussi accepté : ${ex.answers.slice(1).join(' / ')}.` : '')] })
  }
  return (
    <div>
      <p className="mb-2 text-muted">Clique sur les blocs dans le bon ordre (clique sur un bloc placé pour le retirer).</p>
      <div className="min-h-14 rounded-lg border-2 border-dashed border-line bg-surface-2 p-2" aria-live="polite">
        <div className="flex flex-wrap gap-2">
          {picked.map((k) => (
            <button key={k} disabled={disabled} onClick={() => setPicked((p) => p.filter((x) => x !== k))} className="rounded-md bg-accent px-2.5 py-1 font-semibold text-accent-ink">{ex.words[k]}</button>
          ))}
          {!picked.length && <span className="px-2 py-1 text-muted">Ta phrase apparaîtra ici</span>}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {bank.filter((b) => !picked.includes(b.k)).map((b) => (
          <button key={b.k} disabled={disabled} onClick={() => setPicked((p) => [...p, b.k])} className="rounded-md border border-line bg-surface px-2.5 py-1 font-semibold hover:border-accent">{b.w}</button>
        ))}
      </div>
      {!disabled && (
        <div className="mt-4 flex gap-2">
          <Btn variant="primary" onClick={go} disabled={picked.length !== ex.words.length}>Vérifier</Btn>
          <Btn variant="ghost" onClick={() => setPicked([])}>Effacer</Btn>
        </div>
      )}
    </div>
  )
}

function Rewrite({ ex, disabled, onSubmit }: ViewProps<RewriteEx>) {
  const isFix = /corrige/i.test(ex.prompt ?? '')
  const [val, setVal] = useState(isFix ? ex.source : '')
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => { ref.current?.focus() }, [])
  const go = () => {
    const ok = check(val, ex.answers, false).verdict === 'exact'
    onSubmit({ ok, detail: ok ? [] : [`Réponse attendue : **${ex.answers[0]}**` + (ex.answers.length > 1 ? `\nAussi accepté : ${ex.answers.slice(1).join(' / ')}` : '')] })
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); go() }}>
      <p className="mb-1 font-semibold">{ex.prompt}</p>
      <p className="mb-3 rounded-lg bg-surface-2 px-3 py-2 text-lg">{ex.source}</p>
      <textarea ref={ref} aria-label="Ta réponse" rows={2} disabled={disabled} value={val} onChange={(e) => setVal(e.target.value)} spellCheck={false}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); go() } }} className={cx(inputCls, 'text-lg')} />
      {!disabled && <Btn type="submit" variant="primary" className="mt-3">Vérifier</Btn>}
    </form>
  )
}

function Match({ ex, disabled, onSubmit }: ViewProps<MatchEx>) {
  const right = useMemo(() => shuffle(ex.pairs.map((p) => p[1])), [ex])
  const [sel, setSel] = useState<number | null>(null)
  const [map, setMap] = useState<Record<number, string>>({})
  const [checked, setChecked] = useState(false)
  const used = new Set(Object.values(map))
  const go = () => {
    setChecked(true)
    const wrong = ex.pairs.filter((p, k) => map[k] !== p[1])
    onSubmit({ ok: !wrong.length, detail: wrong.length ? wrong.map((p) => `**${p[0]}** → ${p[1]}`) : [] })
  }
  return (
    <div>
      <p className="mb-3 text-muted">{ex.prompt ?? 'Associe les éléments.'} Clique d’abord à gauche, puis à droite.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <ul className="flex flex-col gap-2">
          {ex.pairs.map((p, k) => (
            <li key={k}>
              <button disabled={disabled} onClick={() => setSel(k)}
                className={cx('w-full rounded-lg border px-3 py-2 text-left', sel === k ? 'border-accent bg-accent-soft' : 'border-line',
                  checked && (map[k] === p[1] ? 'border-ok bg-ok-soft' : 'border-bad bg-bad-soft'))}>
                <span className="font-semibold">{p[0]}</span>
                {map[k] && <span className="block text-sm text-muted">→ {map[k]}</span>}
              </button>
            </li>
          ))}
        </ul>
        <ul className="flex flex-col gap-2">
          {right.map((r) => (
            <li key={r}>
              <button disabled={disabled || sel === null} onClick={() => { if (sel === null) return; setMap((m) => { const n = { ...m }; for (const k in n) if (n[k] === r) delete n[k]; n[sel] = r; return n }); setSel(null) }}
                className={cx('w-full rounded-lg border px-3 py-2 text-left', used.has(r) ? 'border-line bg-surface-2 text-muted' : 'border-line hover:border-accent')}>
                {r}
              </button>
            </li>
          ))}
        </ul>
      </div>
      {!disabled && <Btn variant="primary" className="mt-4" onClick={go} disabled={Object.keys(map).length !== ex.pairs.length}>Vérifier</Btn>}
    </div>
  )
}
