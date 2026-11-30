import { useEffect, useMemo, useRef, useState } from 'react'
import type { VocabEntry } from '../../types'
import { useStore } from '../../lib/store'
import { partOf } from '../../lib/parts'
import { cardMastery, isDue } from '../../lib/srs'
import { check, checkNoun, normalize, shuffle, type Verdict } from '../../lib/answer'
import { Btn, cx, Empty, ExampleText, inputCls, Kbd, Segmented, Term } from '../../components/ui'

const bareTerm = (v: VocabEntry) => v.term.replace(/^(de\/het|het\/de|de|het)\s+/, '')

/** Priorité : cartes dues, puis nouvelles, puis le reste (mélangé dans chaque groupe). */
function prioritize(pool: VocabEntry[], cards: Record<string, unknown>, onlyDue: boolean) {
  const st = cards as Record<string, import('../../types').CardState>
  const due = shuffle(pool.filter((v) => st[v.id] && isDue(st[v.id])))
  const fresh = shuffle(pool.filter((v) => !st[v.id]))
  const rest = shuffle(pool.filter((v) => st[v.id] && !isDue(st[v.id])))
  return onlyDue ? [...due, ...fresh] : [...due, ...fresh, ...rest]
}

function Option({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="flex min-w-0 flex-col gap-1.5"><span className="label">{label}</span>{children}</div>
}

function StartPanel({ children, onStart, count, disabled }: { children: React.ReactNode; onStart: () => void; count: number; disabled?: boolean }) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5">
      {children}
      <div className="flex flex-wrap items-center gap-3">
        <Btn variant="primary" onClick={onStart} disabled={disabled || !count}>Commencer ({count} carte{count > 1 ? 's' : ''})</Btn>
        <span className="text-sm text-muted">Utilise les filtres ci-dessus pour cibler un dossier ou un thème.</span>
      </div>
    </div>
  )
}

// ================================================================== FLASHCARDS
export function Flashcards({ pool }: { pool: VocabEntry[] }) {
  const { state, grade, resetCards } = useStore()
  const [onlyDue, setOnlyDue] = useState(false)
  const [dir, setDir] = useState<'nl' | 'fr'>('nl')
  const [size, setSize] = useState(0) // 0 = toute la sélection
  const [order, setOrder] = useState<'syllabus' | 'shuffle' | 'priority'>('syllabus')
  const [deck, setDeck] = useState<VocabEntry[] | null>(null)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState(0)
  const [missed, setMissed] = useState<VocabEntry[]>([])
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetMsg, setResetMsg] = useState('')

  const candidates = useMemo(() => {
    const base = onlyDue ? pool.filter((v) => cardMastery(state.cards[v.id]) !== 'mastered') : pool
    return order === 'syllabus' ? base : order === 'shuffle' ? shuffle(base) : prioritize(base, state.cards, false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool, onlyDue, order, onlyDue && state.cards])
  const deckSize = size ? Math.min(size, candidates.length) : candidates.length
  const card = deck?.[0]
  const masteredInPool = pool.filter((v) => cardMastery(state.cards[v.id]) === 'mastered').length
  const trackedInPool = pool.filter((v) => state.cards[v.id]).length

  const start = (cards: VocabEntry[]) => { setDeck(cards); setKnown(0); setMissed([]); setFlipped(false); setResetMsg('') }

  /** gauche = je maîtrise ; droite = je ne maîtrise pas (la carte revient en fin de paquet) */
  const answer = (ok: boolean) => {
    if (!card) return
    grade(card.id, ok ? 3 : 0)
    if (ok) setKnown((n) => n + 1)
    else setMissed((m) => (m.some((x) => x.id === card.id) ? m : [...m, card]))
    setFlipped(false)
    setDeck((d) => (d ? (ok ? d.slice(1) : [...d.slice(1), d[0]]) : d))
  }

  useEffect(() => {
    if (!card) return
    const h = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setFlipped((f) => !f) }
      else if (e.key === 'ArrowLeft') answer(true)
      else if (e.key === 'ArrowRight') answer(false)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  const resetBlock = (
    <div className="flex flex-wrap items-center gap-2 border-t border-line-soft pt-3 text-sm">
      <span className="text-muted">Sélection : <b className="text-ok tabular">{masteredInPool}</b> maîtrisés sur <span className="tabular">{pool.length}</span>.</span>
      {confirmReset ? (
        <>
          <span className="font-semibold text-bad">Remettre ces {trackedInPool} cartes à « non commencé » ?</span>
          <Btn size="sm" variant="danger" onClick={() => { resetCards(pool.map((v) => v.id)); setConfirmReset(false); setResetMsg('Progression de la sélection réinitialisée.') }}>Oui, réinitialiser</Btn>
          <Btn size="sm" variant="ghost" onClick={() => setConfirmReset(false)}>Annuler</Btn>
        </>
      ) : (
        <Btn size="sm" variant="ghost" onClick={() => setConfirmReset(true)} disabled={!trackedInPool}>Réinitialiser cette sélection</Btn>
      )}
      {resetMsg && <span className="text-ok" role="status">{resetMsg}</span>}
    </div>
  )

  if (!deck) return (
    <StartPanel count={deckSize} onStart={() => start(candidates.slice(0, deckSize))}>
      <p className="text-sm text-muted">Le paquet reprend la sélection ci-dessus (dossiers, sous-parties, filtres) : <b className="text-ink tabular">{pool.length}</b> mots.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Option label="Nombre de cartes">
          <Segmented label="Nombre de cartes" value={String(size)} onChange={(v) => setSize(Number(v))} options={[{ value: '0', label: `Toutes (${candidates.length})` }, { value: '10', label: '10' }, { value: '20', label: '20' }, { value: '50', label: '50' }, { value: '100', label: '100' }]} />
        </Option>
        <Option label="Cartes incluses">
          <Segmented label="Cartes incluses" value={onlyDue ? 'due' : 'all'} onChange={(v) => setOnlyDue(v === 'due')} options={[{ value: 'all', label: 'Toute la sélection' }, { value: 'due', label: 'Non maîtrisées' }]} />
        </Option>
        <Option label="Ordre">
          <Segmented label="Ordre" value={order} onChange={setOrder} options={[{ value: 'syllabus', label: 'Ordre du syllabus' }, { value: 'shuffle', label: 'Mélangé' }, { value: 'priority', label: 'À réviser d’abord' }]} />
        </Option>
        <Option label="Sens">
          <Segmented label="Sens" value={dir} onChange={setDir} options={[{ value: 'nl', label: 'NL → FR' }, { value: 'fr', label: 'FR → NL' }]} />
        </Option>
      </div>
      <p className="text-sm text-muted">Glisse la carte <b className="text-ok">à gauche : je maîtrise</b>, <b className="text-bad">à droite : je ne maîtrise pas</b> (elle revient plus loin dans le paquet). Au clavier : <Kbd>←</Kbd> / <Kbd>→</Kbd>, <Kbd>Espace</Kbd> pour retourner.</p>
      {resetBlock}
    </StartPanel>
  )

  if (!card) return (
    <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-6">
      <p className="text-2xl font-semibold">Paquet terminé</p>
      <p className="tabular text-muted"><b className="text-ok">{known}</b> maîtrisées du premier coup ou après révision · <b className="text-bad">{missed.length}</b> cartes ratées au moins une fois</p>
      <div className="flex flex-wrap gap-2">
        {missed.length > 0 && <Btn variant="primary" onClick={() => start(missed)}>Revoir les {missed.length} cartes ratées</Btn>}
        <Btn onClick={() => setDeck(null)}>Nouveau paquet</Btn>
      </div>
      {resetBlock}
    </div>
  )

  const front = dir === 'nl'
    ? <><Term term={card.term} article={card.article} className="text-3xl font-semibold sm:text-4xl" />{card.forms && <p className="mt-2 font-mono text-sm text-muted">{card.forms}</p>}</>
    : <><p className="text-3xl font-semibold sm:text-4xl">{card.frMain}</p>{card.kind === 'nom' && <p className="mt-2 text-sm text-muted">Nom : pense à l’article</p>}</>
  const back = (
    <div className="flex flex-col gap-2">
      {dir === 'nl' ? <p className="text-2xl font-semibold">{card.fr}</p> : <Term term={card.term} article={card.article} className="text-2xl font-semibold" />}
      {dir === 'fr' && card.forms && <p className="font-mono text-sm text-muted">{card.forms}</p>}
      {(card.synonyms.length > 0 || card.antonyms.length > 0) && <p className="text-sm text-muted">{card.synonyms.map((s) => `= ${s}`).join('  ')} {card.antonyms.map((s) => `>< ${s}`).join('  ')}</p>}
      {card.example && <p className="italic"><ExampleText text={card.example.length > 260 ? card.example.slice(0, 260) + '…' : card.example} term={card.term} /></p>}
      {card.collocations.length > 0 && <p className="text-sm text-accent">{card.collocations.join(' · ')}</p>}
    </div>
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between text-sm text-muted">
        <span className="tabular">{deck.length} carte{deck.length > 1 ? 's' : ''} restante{deck.length > 1 ? 's' : ''} · <b className="text-ok">{known}</b> maîtrisées · D{card.dossier} · {partOf(card)}</span>
        <Btn size="sm" variant="ghost" onClick={() => setDeck(null)}>Arrêter</Btn>
      </div>
      <SwipeCard key={card.id + deck.length} flipped={flipped} onFlip={() => setFlipped((f) => !f)} onSwipe={answer} front={front} back={back} />
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => answer(true)} className="rounded-lg border border-ok-line bg-ok-soft px-3 py-3 font-semibold text-ok">← Je maîtrise</button>
        <button onClick={() => answer(false)} className="rounded-lg border border-bad-line bg-bad-soft px-3 py-3 font-semibold text-bad">À revoir →</button>
      </div>
    </div>
  )
}

/** Carte glissable : un tap la retourne, un glissement horizontal la note. */
function SwipeCard({ flipped, onFlip, onSwipe, front, back }: { flipped: boolean; onFlip: () => void; onSwipe: (ok: boolean) => void; front: React.ReactNode; back: React.ReactNode }) {
  const [dx, setDx] = useState(0)
  const [leaving, setLeaving] = useState<0 | -1 | 1>(0)
  const [dragging, setDragging] = useState(false)
  const start = useRef<{ x: number; y: number; id: number } | null>(null)
  const moved = useRef(false)
  const THRESHOLD = 90

  const onDown = (e: React.PointerEvent) => { start.current = { x: e.clientX, y: e.clientY, id: e.pointerId }; moved.current = false }
  const onMove = (e: React.PointerEvent) => {
    if (!start.current || leaving) return
    const x = e.clientX - start.current.x
    const y = e.clientY - start.current.y
    if (!moved.current && Math.abs(x) > 8 && Math.abs(x) > Math.abs(y)) {
      moved.current = true
      setDragging(true)
      try { (e.currentTarget as HTMLElement).setPointerCapture(start.current.id) } catch { /* navigateur sans capture */ }
    }
    if (moved.current) setDx(x)
  }
  const onCancel = () => { start.current = null; moved.current = false; setDragging(false); setDx(0) }
  const onUp = () => {
    if (!start.current) return
    start.current = null
    setDragging(false)
    if (!moved.current) { onFlip(); return }
    if (Math.abs(dx) > THRESHOLD) {
      const side = dx < 0 ? -1 : 1
      setLeaving(side)
      setTimeout(() => onSwipe(side === -1), 180)
    } else setDx(0)
  }
  const x = leaving ? leaving * 600 : dx
  const hint = Math.min(1, Math.abs(dx) / THRESHOLD)

  return (
    <div className="relative select-none overflow-hidden rounded-2xl" style={{ touchAction: 'pan-y' }}>
      <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-6 text-lg font-semibold">
        <span className="text-ok" style={{ opacity: dx < 0 ? hint : 0 }}>Je maîtrise</span>
        <span className="text-bad" style={{ opacity: dx > 0 ? hint : 0 }}>Je ne maîtrise pas</span>
      </div>
      {/* le glissement s'applique à un conteneur externe : il marche pareil au recto et au verso */}
      <div style={{ transform: `translateX(${x}px) rotate(${x / 25}deg)`, transition: dragging ? 'none' : 'transform .18s ease-out', touchAction: 'pan-y' }}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onCancel}>
        <div role="button" tabIndex={0} aria-label={flipped ? 'Voir le recto' : 'Retourner la carte'}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onFlip() } }}
          className="flip w-full cursor-grab text-left active:cursor-grabbing">
          <div className={cx('flip-inner grid min-h-64', flipped && 'on')}>
            <div className={cx('flip-face flex min-h-64 flex-col items-center justify-center rounded-2xl border bg-surface p-6 text-center [grid-area:1/1]', dx < -20 ? 'border-ok' : dx > 20 ? 'border-bad' : 'border-line')}>
              {front}
              <p className="mt-6 text-xs text-muted">Touche pour retourner · glisse à gauche si tu maîtrises, à droite sinon</p>
            </div>
            <div className={cx('flip-face flip-back flex min-h-64 flex-col justify-center rounded-2xl border-2 bg-surface p-6 [grid-area:1/1]', dx < -20 ? 'border-ok' : dx > 20 ? 'border-bad' : 'border-accent')}>{back}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

// ================================================================== QCM & TRADUCTION ACTIVE
type QuizMode = 'qcm-nl' | 'qcm-fr' | 'write-fr' | 'write-nl'
interface Q { v: VocabEntry; options?: string[] }

const frVariants = (fr: string) => fr
  .split(/,|;|\/|=|><|\bou\b/)
  .map((s) => s.replace(/\(.*?\)/g, '').replace(/^\s*(le|la|les|l’|l'|un|une|des)\s*/i, '').trim())
  .filter((s) => s.length > 1)

export function Quiz({ pool, all }: { pool: VocabEntry[]; all: VocabEntry[] }) {
  const { state, grade, setSettings } = useStore()
  const [mode, setMode] = useState<QuizMode>('write-fr')
  const [size, setSize] = useState(15)
  const [qs, setQs] = useState<Q[] | null>(null)
  const [i, setI] = useState(0)
  const [val, setVal] = useState('')
  const [res, setRes] = useState<{ verdict: Verdict; note: string; override?: boolean } | null>(null)
  const [score, setScore] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)

  const start = () => {
    const picks = prioritize(pool, state.cards, false).slice(0, size || pool.length)
    const opts = (v: VocabEntry) => {
      const same = all.filter((o) => o.id !== v.id && o.kind === v.kind)
      const src = same.length >= 3 ? same : all.filter((o) => o.id !== v.id)
      const field = (o: VocabEntry) => (mode === 'qcm-nl' ? o.frMain : o.term)
      const uniq = [...new Set(shuffle(src).map(field))].filter((x) => x !== field(v)).slice(0, 3)
      return shuffle([field(v), ...uniq])
    }
    setQs(picks.map((v) => ({ v, options: mode.startsWith('qcm') ? opts(v) : undefined })))
    setI(0); setScore(0); setRes(null); setVal('')
  }
  const q = qs?.[i]
  useEffect(() => { if (q && !res) inputRef.current?.focus(); if (res) nextRef.current?.focus() }, [q, res])

  const finish = (verdict: Verdict, note = '') => {
    if (!q) return
    setRes({ verdict, note })
    grade(q.v.id, verdict === 'exact' ? 2 : verdict === 'close' ? 1 : 0)
    if (verdict !== 'wrong') setScore((s) => s + 1)
  }
  const submitWrite = () => {
    if (!q || res) return
    const v = q.v
    if (mode === 'write-fr') {
      if (v.kind === 'nom' && v.article) {
        const r = checkNoun(val, v.term, v.article, v.synonyms, state.settings.requireArticle)
        return finish(r.verdict, r.note)
      }
      const accepted = [v.term, v.term.replace(/^(zich|iets)\s+/, ''), ...v.synonyms.map((s) => s.replace(/\(.*?\)/g, '').trim())]
      const r = check(val, accepted, true)
      return finish(r.verdict, r.verdict === 'close' ? 'Presque : attention à l’orthographe.' : '')
    }
    const r = check(val.replace(/^\s*(le|la|les|l’|l'|un|une)\s*/i, ''), frVariants(v.fr), true)
    finish(r.verdict, r.verdict === 'close' ? 'Presque juste.' : '')
  }
  const override = () => {
    if (!q || !res) return
    grade(q.v.id, 2)
    setScore((s) => s + 1)
    setRes({ ...res, verdict: 'exact', note: 'Corrigé manuellement : compté comme juste.', override: true })
  }
  const next = () => { setRes(null); setVal(''); setI((n) => n + 1) }

  if (!qs) return (
    <StartPanel count={size ? Math.min(size, pool.length) : pool.length} onStart={start}>
      <div className="flex flex-wrap gap-4">
        <Segmented<QuizMode> label="Type de question" value={mode} onChange={setMode} options={[
          { value: 'write-fr', label: 'Écrire FR → NL' }, { value: 'write-nl', label: 'Écrire NL → FR' }, { value: 'qcm-fr', label: 'QCM FR → NL' }, { value: 'qcm-nl', label: 'QCM NL → FR' },
        ]} />
        <Segmented label="Nombre" value={String(size)} onChange={(v) => setSize(Number(v))} options={[{ value: '10', label: '10' }, { value: '15', label: '15' }, { value: '30', label: '30' }, { value: '0', label: `Toutes (${pool.length})` }]} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={state.settings.requireArticle} onChange={(e) => setSettings({ requireArticle: e.target.checked })} id="req-art" />
        <span>Exiger l’article <b className="text-de">de</b>/<b className="text-het">het</b> pour les noms (FR → NL)</span>
      </label>
      <p className="text-sm text-muted">Tolérance : une faute de frappe sur un mot de 5 lettres et plus est acceptée et signalée. Un mauvais article compte comme une erreur.</p>
    </StartPanel>
  )

  if (!q) return (
    <div className="rounded-xl border border-line bg-surface p-6">
      <p className="font-display text-2xl font-bold tabular">{score} / {qs.length}</p>
      <p className="text-muted">Chaque réponse a mis à jour la répétition espacée du mot.</p>
      <Btn variant="primary" className="mt-4" onClick={() => setQs(null)}>Nouvelle série</Btn>
    </div>
  )

  const correctDisplay = mode === 'qcm-nl' || mode === 'write-nl' ? q.v.fr : `${q.v.term}${q.v.forms ? ' ' + q.v.forms : ''}`
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between text-sm text-muted">
        <span className="tabular">Question {i + 1} / {qs.length} · score {score}</span>
        <Btn size="sm" variant="ghost" onClick={() => setQs(null)}>Arrêter</Btn>
      </div>
      <div className="rounded-xl border border-line bg-surface p-5 sm:p-6">
        <p className="label">{mode === 'qcm-nl' || mode === 'write-nl' ? 'Traduis en français' : 'Traduis en néerlandais'}</p>
        <p className="mt-2 font-display text-2xl font-semibold">
          {mode === 'qcm-nl' || mode === 'write-nl' ? <Term term={q.v.term} article={q.v.article} /> : q.v.frMain}
        </p>
        {mode.endsWith('fr') && <p className="mt-1 text-sm text-muted">{q.v.kind}{q.v.kind === 'nom' ? ' (avec article)' : ''}{q.v.kind === 'verbe' ? ' (infinitif)' : ''}</p>}

        {q.options ? (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {q.options.map((o) => {
              const correct = o === (mode === 'qcm-nl' ? q.v.frMain : q.v.term)
              return (
                <button key={o} disabled={!!res} onClick={() => { setVal(o); finish(correct ? 'exact' : 'wrong') }}
                  className={cx('rounded-lg border px-4 py-2.5 text-left', !res && 'border-line hover:border-accent hover:bg-accent-soft', res && correct && 'border-ok bg-ok-soft', res && !correct && val === o && 'border-bad bg-bad-soft', res && !correct && val !== o && 'border-line opacity-60')}>
                  {mode === 'qcm-fr' ? <Term term={o} article={(o.match(/^(de|het)\s/) ?? [])[1] ?? ''} /> : o}
                </button>
              )
            })}
          </div>
        ) : (
          <form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); if (res) next(); else submitWrite() }}>
            <input ref={inputRef} aria-label="Ta réponse" className={cx(inputCls, 'text-lg')} value={val} onChange={(e) => setVal(e.target.value)} disabled={!!res} autoComplete="off" autoCapitalize="off" spellCheck={false} placeholder={mode === 'write-fr' ? 'de / het …' : 'en français…'} />
            {!res && <Btn type="submit" variant="primary">Vérifier</Btn>}
          </form>
        )}

        {res && (
          <div className={cx('mt-4 rounded-lg p-4', res.verdict === 'exact' ? 'border border-ok-line bg-ok-soft' : res.verdict === 'close' ? 'border border-warn-line bg-warn-soft' : 'border border-bad-line bg-bad-soft')} role="status">
            <p className={cx('font-bold', res.verdict === 'exact' ? 'text-ok' : res.verdict === 'close' ? 'text-warn' : 'text-bad')}>
              {res.verdict === 'exact' ? 'Juste' : res.verdict === 'close' ? 'Presque juste (compté « difficile »)' : 'Faux'}
            </p>
            {res.note && <p>{res.note}</p>}
            <p className="mt-1">Réponse : <b>{correctDisplay}</b></p>
            {q.v.example && <p className="mt-1 text-sm italic text-muted"><ExampleText text={q.v.example.length > 200 ? q.v.example.slice(0, 200) + '…' : q.v.example} term={q.v.term} /></p>}
            <div className="mt-3 flex flex-wrap gap-2">
              <Btn ref={nextRef} variant="primary" onClick={next}>Suivant</Btn>
              {res.verdict === 'wrong' && !q.options && !res.override && <Btn variant="ghost" onClick={override}>J’avais juste (synonyme)</Btn>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
// ================================================================== PHRASES À TROUS
export function Cloze({ pool }: { pool: VocabEntry[] }) {
  const { state, grade } = useStore()
  const usable = useMemo(() => pool.filter((v) => v.cloze), [pool])
  const [clozeSize, setClozeSize] = useState(15)
  const [qs, setQs] = useState<VocabEntry[] | null>(null)
  const [i, setI] = useState(0)
  const [val, setVal] = useState('')
  const [hint, setHint] = useState(false)
  const [res, setRes] = useState<{ verdict: Verdict; expected: string } | null>(null)
  const [score, setScore] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const q = qs?.[i]
  useEffect(() => { if (q && !res) inputRef.current?.focus(); if (res) nextRef.current?.focus() }, [q, res])

  const submit = () => {
    if (!q?.cloze || res) return
    const prefix = q.cloze.text.match(/(\p{L}{1,3})___/u)?.[1] ?? ''
    const accepted = [...(q.cloze.answer ? [q.cloze.answer] : []), ...q.accept, bareTerm(q)]
    const tries = [val, prefix + val]
    let best: { verdict: Verdict; best: string } = { verdict: 'wrong', best: q.cloze.answer ?? bareTerm(q) }
    for (const t of tries) {
      const r = check(t, accepted, true)
      if (r.verdict === 'exact') { best = r; break }
      if (r.verdict === 'close') best = r
    }
    // si le trou commence par une lettre, la réponse doit commencer par cette lettre
    if (best.verdict !== 'wrong' && prefix && !normalize(prefix + val).startsWith(normalize(prefix)) && !normalize(val).startsWith(normalize(prefix))) best = { ...best, verdict: 'wrong' }
    setRes({ verdict: best.verdict, expected: q.cloze.answer ?? bareTerm(q) })
    grade(q.id, best.verdict === 'exact' ? (hint ? 1 : 2) : best.verdict === 'close' ? 1 : 0)
    if (best.verdict !== 'wrong') setScore((s) => s + 1)
  }
  const next = () => { setRes(null); setVal(''); setHint(false); setI((n) => n + 1) }

  if (!usable.length) return <Empty title="Aucune phrase à trous pour cette sélection">Élargis les filtres (toutes les catégories, tous les thèmes).</Empty>
  if (!qs) return (
    <StartPanel count={clozeSize ? Math.min(clozeSize, usable.length) : usable.length} onStart={() => { setQs(prioritize(usable, state.cards, false).slice(0, clozeSize || usable.length)); setI(0); setScore(0) }}>
      <Segmented label="Nombre de phrases" value={String(clozeSize)} onChange={(v) => setClozeSize(Number(v))} options={[{ value: '10', label: '10' }, { value: '15', label: '15' }, { value: '30', label: '30' }, { value: '0', label: `Toutes (${usable.length})` }]} />
      <p>Complète des phrases professionnelles et académiques tirées du syllabus. Si le trou commence par une lettre (« w___ »), tape le mot entier ou seulement la suite. Le mot attendu peut être conjugué ou au pluriel.</p>
    </StartPanel>
  )
  if (!q?.cloze) return (
    <div className="rounded-xl border border-line bg-surface p-6">
      <p className="font-display text-2xl font-bold tabular">{score} / {qs.length}</p>
      <Btn variant="primary" className="mt-4" onClick={() => setQs(null)}>Nouvelle série</Btn>
    </div>
  )
  const [before, after] = q.cloze.text.replace(/\p{L}{0,3}___/u, '§').split('§')
  const hintPrefix = q.cloze.text.match(/(\p{L}{1,3})___/u)?.[1] ?? ''
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between text-sm text-muted"><span className="tabular">Phrase {i + 1} / {qs.length} · score {score}</span><Btn size="sm" variant="ghost" onClick={() => setQs(null)}>Arrêter</Btn></div>
      <div className="rounded-xl border border-line bg-surface p-5 sm:p-6">
        <p className="label">Indice FR : {q.frMain}</p>
        <p className="mt-3 text-xl leading-relaxed sm:text-2xl">{before}<span className={cx('mx-1 rounded px-2 font-semibold', res ? (res.verdict === 'wrong' ? 'bg-bad-soft text-bad' : 'bg-ok-soft text-ok') : 'bg-accent-soft text-accent')}>{res ? res.expected : (hintPrefix ? hintPrefix + '____' : '_____')}</span>{after}</p>
        {hint && !res && <p className="mt-2 text-sm text-muted">Mot du syllabus : <Term term={q.term} article={q.article} /> {q.forms}</p>}
        <form className="mt-4 flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); if (res) next(); else submit() }}>
          <input ref={inputRef} aria-label="Mot manquant" className={cx(inputCls, 'text-lg')} value={val} onChange={(e) => setVal(e.target.value)} disabled={!!res} autoComplete="off" autoCapitalize="off" spellCheck={false} />
          {!res && <><Btn type="submit" variant="primary">Vérifier</Btn><Btn type="button" variant="ghost" onClick={() => setHint(true)}>Indice</Btn></>}
        </form>
        {res && (
          <div className={cx('mt-4 rounded-lg p-4', res.verdict === 'wrong' ? 'border border-bad-line bg-bad-soft' : 'border border-ok-line bg-ok-soft')} role="status">
            <p className={cx('font-bold', res.verdict === 'wrong' ? 'text-bad' : 'text-ok')}>{res.verdict === 'exact' ? 'Juste' : res.verdict === 'close' ? 'Presque juste' : 'Faux'}</p>
            <p>Terme : <Term term={q.term} article={q.article} className="font-semibold" /> {q.forms && <span className="font-mono text-sm text-muted">{q.forms}</span>} - {q.fr}</p>
            <Btn ref={nextRef} variant="primary" className="mt-3" onClick={next}>Suivant</Btn>
          </div>
        )}
      </div>
    </div>
  )
}

// ================================================================== DE / HET
function articleRule(word: string): string {
  const w = word.toLowerCase()
  if (/(heid|ing|tie|sie|teit|ij|ie)$/.test(w)) return 'Suffixe -heid, -ing, -tie, -sie, -teit, -ij, -ie → presque toujours « de ».'
  if (/(je|ment|um|isme|sel)$/.test(w)) return 'Diminutif -je ou suffixe -ment, -um, -isme, -sel → « het ».'
  if (/^(be|ge|ver|ont)/.test(w) && w.length <= 9) return 'Mots courts en be-, ge-, ver-, ont- → souvent « het » (het beleid, het gesprek, het verslag).'
  return ''
}

export function Articles({ pool }: { pool: VocabEntry[] }) {
  const { state, recordExercise } = useStore()
  const nouns = useMemo(() => pool.filter((v) => v.article === 'de' || v.article === 'het'), [pool])
  const [qs, setQs] = useState<VocabEntry[] | null>(null)
  const [i, setI] = useState(0)
  const [ans, setAns] = useState<'de' | 'het' | null>(null)
  const [score, setScore] = useState({ ok: 0, streak: 0, best: 0 })
  const q = qs?.[i]

  const answer = (a: 'de' | 'het') => {
    if (!q || ans) return
    setAns(a)
    const ok = a === q.article
    recordExercise('art-' + q.id, ok)
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), streak: ok ? s.streak + 1 : 0, best: Math.max(s.best, ok ? s.streak + 1 : 0) }))
    if (ok) setTimeout(() => { setAns(null); setI((n) => n + 1) }, 650)
  }
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (!q) return
      if (ans && ans !== q.article && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setAns(null); setI((n) => n + 1); return }
      if (e.key === 'd' || e.key === 'ArrowLeft') answer('de')
      if (e.key === 'h' || e.key === 'ArrowRight') answer('het')
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  if (!nouns.length) return <Empty title="Aucun nom dans cette sélection" />
  if (!qs) {
    const wrongFirst = nouns.filter((v) => state.exercises['art-' + v.id] && !state.exercises['art-' + v.id].ok)
    return (
      <StartPanel count={Math.min(25, nouns.length)} onStart={() => { setQs([...shuffle(wrongFirst), ...shuffle(nouns.filter((v) => !wrongFirst.includes(v)))].slice(0, 25)); setI(0); setScore({ ok: 0, streak: 0, best: 0 }) }}>
        <p>Choisis l’article de chaque nom du syllabus ({nouns.length} noms dans la sélection{wrongFirst.length ? `, dont ${wrongFirst.length} déjà ratés : ils passent en premier` : ''}).</p>
        <p className="text-sm text-muted">Raccourcis : <Kbd>D</Kbd> ou <Kbd>←</Kbd> = de · <Kbd>H</Kbd> ou <Kbd>→</Kbd> = het. Rappel : au pluriel, toujours « de ».</p>
      </StartPanel>
    )
  }
  if (!q) return (
    <div className="rounded-xl border border-line bg-surface p-6">
      <p className="font-display text-2xl font-bold tabular">{score.ok} / {qs.length}</p>
      <p className="text-muted">Meilleure série : {score.best}</p>
      <Btn variant="primary" className="mt-4" onClick={() => setQs(null)}>Nouvelle série</Btn>
    </div>
  )
  const word = bareTerm(q)
  const wrong = ans && ans !== q.article
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between text-sm text-muted"><span className="tabular">{i + 1} / {qs.length} · {score.ok} justes · série {score.streak}</span><Btn size="sm" variant="ghost" onClick={() => setQs(null)}>Arrêter</Btn></div>
      <div className="rounded-2xl border border-line bg-surface p-6 text-center">
        <p className="font-display text-4xl font-bold sm:text-5xl">
          {ans ? <span className={cx('mr-2', q.article === 'het' ? 'text-het' : 'text-de')}>{q.article}</span> : <span className="mr-2 text-muted">___</span>}
          {word}
        </p>
        <p className="mt-2 text-muted">{q.fr}</p>
        <div className="mx-auto mt-6 grid max-w-sm grid-cols-2 gap-3">
          <button onClick={() => answer('de')} disabled={!!ans} className={cx('rounded-xl py-4 font-display text-2xl font-bold', ans === 'de' ? (q.article === 'de' ? 'bg-ok text-accent-ink' : 'bg-bad text-accent-ink') : 'bg-de-soft text-de')}>de</button>
          <button onClick={() => answer('het')} disabled={!!ans} className={cx('rounded-xl py-4 font-display text-2xl font-bold', ans === 'het' ? (q.article === 'het' ? 'bg-ok text-accent-ink' : 'bg-bad text-accent-ink') : 'bg-het-soft text-het')}>het</button>
        </div>
        {wrong && (
          <div className="mt-5 rounded-lg bg-bad-soft p-3 text-left" role="status">
            <p className="font-semibold text-bad">C’est « {q.article} {word} ».</p>
            {articleRule(word) && <p className="text-sm">{articleRule(word)}</p>}
            <Btn variant="primary" className="mt-2" autoFocus onClick={() => { setAns(null); setI((n) => n + 1) }}>Suivant</Btn>
          </div>
        )}
      </div>
    </div>
  )
}

