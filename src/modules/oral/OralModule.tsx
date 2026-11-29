import { useEffect, useMemo, useRef, useState } from 'react'
import type { OralQuestion } from '../../types'
import { ANSWER_STRUCTURE, CHECKLIST, ORAL_QUESTIONS, PHRASE_GROUPS } from '../../data/oral'
import { DOSSIERS, dossierById, inSession } from '../../data/course'
import { useStore } from '../../lib/store'
import { oralMastery } from '../../lib/progress'
import { Btn, cx, inputCls, MasteryPill, selectSm, Tabs } from '../../components/ui'

type Tab = 'banque' | 'structure' | 'simulation'

export default function OralModule() {
  const { state } = useStore()
  const [tab, setTab] = useState<Tab>('banque')
  const [simId, setSimId] = useState<string | null>(null)
  const questions = ORAL_QUESTIONS.filter((q) => inSession(q.session, state.session))
  const launch = (id: string) => { setSimId(id); setTab('simulation'); window.scrollTo({ top: 0 }) }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-2xl font-semibold">Préparation à l’oral</h2>
        <p className="text-muted">{state.session === 'janvier' ? 'Janvier : questions ouvertes sur les dossiers 1, 2 et 6 (points 1 et 2).' : 'Juin : questions ouvertes sur les dossiers 1 à 6.'} {questions.length} consignes, tirées du syllabus et des PPT.</p>
      </div>
      <Tabs<Tab> label="Section" value={tab} onChange={setTab} options={[{ value: 'banque', label: 'Banque de questions' }, { value: 'structure', label: 'Structure & tournures' }, { value: 'simulation', label: 'Simulation chronométrée' }]} />
      {tab === 'banque' && <Bank questions={questions} onLaunch={launch} />}
      {tab === 'structure' && <Structure />}
      {tab === 'simulation' && <Simulation questions={questions} initialId={simId} key={simId ?? 'none'} />}
    </div>
  )
}

const FORMAT_LABEL: Record<OralQuestion['format'], string> = { spreekbeurt: 'Spreekbeurt', 'open vraag': 'Question ouverte', discussie: 'Discussion', rollenspel: 'Jeu de rôle', telefoongesprek: 'Téléphone' }
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

function Bank({ questions, onLaunch }: { questions: OralQuestion[]; onLaunch: (id: string) => void }) {
  const { state } = useStore()
  const [dossier, setDossier] = useState(0)
  const [open, setOpen] = useState<string | null>(null)
  const ds = DOSSIERS.filter((d) => questions.some((q) => q.dossier === d.id))
  const shown = questions.filter((q) => !dossier || q.dossier === dossier)
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <Btn size="sm" variant={dossier === 0 ? 'primary' : 'soft'} onClick={() => setDossier(0)}>Tous</Btn>
        {ds.map((d) => <Btn key={d.id} size="sm" variant={dossier === d.id ? 'primary' : 'soft'} onClick={() => setDossier(d.id)} title={d.nl}><span className="sm:hidden">D{d.id}</span><span className="hidden sm:inline">{d.id}. {d.nl}{d.id === 6 && state.session === 'janvier' ? ' (punten 1-2)' : ''}</span></Btn>)}
      </div>
      {ds.filter((d) => !dossier || d.id === dossier).map((d) => (
        <section key={d.id} className="flex flex-col gap-2">
          <h3 className="label">Dossier {d.id} — {d.nl} <span className="normal-case tracking-normal">({d.fr})</span></h3>
          {d.note && <p className="text-sm text-muted">{d.note}</p>}
          <ul className="flex flex-col gap-2">
            {shown.filter((q) => q.dossier === d.id).map((q) => {
              const isOpen = open === q.id
              return (
                <li key={q.id} className="rounded-xl border border-line bg-surface">
                  <button className="flex w-full flex-col gap-1.5 p-4 text-left" onClick={() => setOpen(isOpen ? null : q.id)} aria-expanded={isOpen}>
                    <span className="flex w-full flex-wrap items-center gap-2 text-xs">
                      <span className="rounded bg-surface-2 px-2 py-0.5 font-semibold text-muted">{FORMAT_LABEL[q.format]}</span>
                      <span className="min-w-0 flex-1 truncate text-muted">{q.theme}</span>
                      {q.session === 'juin' && d.id === 6 && <span className="text-warn">juin</span>}
                      <MasteryPill m={oralMastery(q.id, state)} />
                    </span>
                    <span className="font-semibold">{q.prompt}</span>
                    <span className="text-sm text-muted">{q.promptFr}{q.model && <span className="ml-1 text-accent">· réponse modèle</span>}</span>
                  </button>
                  {isOpen && <QuestionDetail q={q} onLaunch={() => onLaunch(q.id)} />}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

function QuestionDetail({ q, onLaunch }: { q: OralQuestion; onLaunch: () => void }) {
  const [showModel, setShowModel] = useState(false)
  return (
    <div className="flex flex-col gap-4 border-t border-line p-4">
      {q.subQuestions && (
        <div><p className="label">Sous-questions à couvrir</p><ul className="mt-1 list-disc pl-5">{q.subQuestions.map((s) => <li key={s}>{s}</li>)}</ul></div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {q.useVocab && <div><p className="label">Vocabulaire à placer</p><p className="mt-1 text-accent">{q.useVocab.join(' · ')}</p></div>}
        {q.phrases && <div><p className="label">Taalsteun</p><ul className="mt-1 flex flex-col gap-0.5">{q.phrases.map((p) => <li key={p}>{p}</li>)}</ul></div>}
      </div>
      <p className="text-xs text-muted">Source : {q.source} · préparation {fmt(q.prepSec)} · prise de parole {fmt(q.speakSec)}</p>
      <div className="flex flex-wrap gap-2">
        <Btn variant="primary" onClick={onLaunch}>Simuler cette question</Btn>
        {q.model && <Btn onClick={() => setShowModel((s) => !s)} aria-expanded={showModel}>{showModel ? 'Masquer' : 'Voir'} la réponse modèle</Btn>}
      </div>
      {showModel && q.model && <Model q={q} />}
    </div>
  )
}

function Model({ q }: { q: OralQuestion }) {
  if (!q.model) return null
  return (
    <div className="rounded-lg border border-ok-line bg-accent-soft p-4">
      <p className="label">Réponse modèle (niveau B1-B2) — remplace les [ ] par tes informations réelles</p>
      <div className="mt-2 flex flex-col gap-1 leading-relaxed">{q.model.text.split('\n').map((l, k) => <p key={k}>{l}</p>)}</div>
      <p className="label mt-4">Pourquoi cette réponse fonctionne</p>
      <ul className="mt-1 list-disc pl-5 text-sm">{q.model.notes.map((n) => <li key={n}>{n}</li>)}</ul>
    </div>
  )
}

function Structure() {
  const [q, setQ] = useState('')
  const groups = PHRASE_GROUPS.map((g) => ({ ...g, phrases: g.phrases.filter((p) => !q || `${p.nl} ${p.fr}`.toLowerCase().includes(q.toLowerCase())) })).filter((g) => g.phrases.length)
  return (
    <div className="flex flex-col gap-5">
      <section>
        <h3 className="font-display text-xl font-bold">Structure de réponse recommandée (± 2 minutes)</h3>
        <ol className="mt-3 grid gap-3 md:grid-cols-4">
          {ANSWER_STRUCTURE.map((s, k) => (
            <li key={s.step} className="rounded-xl border border-line bg-surface p-4">
              <p className="tabular text-xs font-semibold text-muted">{k + 1} · {s.time}</p>
              <p className="font-display text-lg font-bold">{s.step}</p>
              <p className="text-sm">{s.fr}</p>
              <p className="mt-2 text-sm italic text-accent">{s.example}</p>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-sm text-muted">Conseils du PPT dossier 1 : prépare sur papier, entraîne-toi sans lire, chronomètre-toi, n’apprends pas par cœur, garde seulement quelques mots-clés devant toi, réutilise le vocabulaire du dossier et surveille la grammaire.</p>
      </section>
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h3 className="font-display text-xl font-bold">Tournures « réflexes »</h3>
          <input aria-label="Chercher une tournure" className={cx(inputCls, 'max-w-xs')} placeholder="Chercher (NL ou FR)…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {groups.map((g) => (
            <div key={g.id} className="rounded-xl border border-line bg-surface p-4">
              <p className="font-bold">{g.titleFr} <span className="font-normal text-muted">· {g.title}</span></p>
              <ul className="mt-2 flex flex-col gap-1.5">
                {g.phrases.map((p) => (
                  <li key={p.nl} className="text-[0.95rem]">
                    <span className="font-semibold">{p.nl}</span>
                    {p.grammar && <span className="ml-2 rounded bg-surface-2 px-1.5 py-px font-mono text-[0.7rem] text-accent">{p.grammar}</span>}
                    <span className="block text-sm text-muted">{p.fr}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

// ------------------------------------------------------------------ simulation
type Phase = 'choose' | 'prep' | 'speak' | 'eval' | 'done'

function useCountdown(seconds: number, running: boolean, onEnd: () => void) {
  const [left, setLeft] = useState(seconds)
  const endRef = useRef(onEnd)
  endRef.current = onEnd
  useEffect(() => { setLeft(seconds) }, [seconds])
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setLeft((l) => {
      if (l <= 1) { clearInterval(t); setTimeout(() => endRef.current(), 0); return 0 }
      return l - 1
    }), 1000)
    return () => clearInterval(t)
  }, [running])
  return [left, setLeft] as const
}

function Simulation({ questions, initialId }: { questions: OralQuestion[]; initialId: string | null }) {
  const { state, recordOral } = useStore()
  const [qid, setQid] = useState<string | null>(initialId)
  const [phase, setPhase] = useState<Phase>(initialId ? 'prep' : 'choose')
  const [paused, setPaused] = useState(false)
  const [notes, setNotes] = useState('')
  const [scores, setScores] = useState<Record<string, number>>({})
  const [comment, setComment] = useState('')
  const q = questions.find((x) => x.id === qid)
  const [prepLeft, setPrepLeft] = useCountdown(q?.prepSec ?? 60, phase === 'prep' && !paused, () => setPhase('speak'))
  const [speakLeft, setSpeakLeft] = useCountdown(q?.speakSec ?? 120, phase === 'speak' && !paused, () => setPhase('eval'))
  const rec = useRecorder()

  const pickRandom = () => {
    const weak = questions.filter((x) => oralMastery(x.id, state) !== 'mastered')
    const src = weak.length ? weak : questions
    const n = src[Math.floor(Math.random() * src.length)]
    begin(n.id)
  }
  const begin = (id: string) => { setQid(id); setPhase('prep'); setPaused(false); setNotes(''); setScores({}); setComment(''); rec.reset() }
  useEffect(() => { if (phase === 'speak') setSpeakLeft(q?.speakSec ?? 120); if (phase === 'prep') setPrepLeft(q?.prepSec ?? 60) }, [phase, q, setPrepLeft, setSpeakLeft])
  useEffect(() => { if (phase === 'eval' && rec.recording) rec.stop() }, [phase, rec])

  if (phase === 'choose' || !q) return (
    <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5">
      <p>Conditions d’examen : une consigne, un temps de préparation (notes autorisées, mots-clés seulement), puis une prise de parole chronométrée. Ensuite, auto-évaluation et réponse modèle commentée.</p>
      <div className="flex flex-wrap gap-2">
        <Btn variant="primary" onClick={pickRandom}>Tirer une question au hasard</Btn>
        <select aria-label="Choisir une question" className={selectSm} value="" onChange={(e) => e.target.value && begin(e.target.value)}>
          <option value="">… ou choisir une question</option>
          {questions.map((x) => <option key={x.id} value={x.id}>D{x.dossier} · {x.theme}</option>)}
        </select>
      </div>
      <p className="text-sm text-muted">Le tirage au hasard privilégie les questions pas encore maîtrisées.</p>
    </div>
  )

  const total = phase === 'prep' ? q.prepSec : q.speakSec
  const left = phase === 'prep' ? prepLeft : speakLeft
  const save = () => { recordOral(q.id, { scores, at: Date.now(), notes: comment }); setPhase('done') }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
          <span>D{q.dossier} · {dossierById(q.dossier).nl} · {FORMAT_LABEL[q.format]}</span>
          <Btn size="sm" variant="ghost" onClick={() => { setPhase('choose'); rec.reset() }}>Changer de question</Btn>
        </div>
        <p className="mt-2 font-display text-xl font-bold sm:text-2xl">{q.prompt}</p>
        {q.subQuestions && <ul className="mt-2 list-disc pl-5 text-[0.95rem]">{q.subQuestions.map((s) => <li key={s}>{s}</li>)}</ul>}
      </div>

      {(phase === 'prep' || phase === 'speak') && (
        <div className={cx('rounded-xl p-5', phase === 'prep' ? 'border border-ok-line bg-accent-soft' : 'border border-bad-line bg-red-soft')}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="label">{phase === 'prep' ? 'Préparation' : 'Prise de parole'}</p>
              <p className="tabular font-mono text-5xl font-semibold" aria-live="off">{fmt(left)}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Btn onClick={() => setPaused((p) => !p)}>{paused ? 'Reprendre' : 'Pause'}</Btn>
              <Btn variant="primary" onClick={() => setPhase(phase === 'prep' ? 'speak' : 'eval')}>{phase === 'prep' ? 'Je suis prêt·e : parler' : 'Terminer'}</Btn>
            </div>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface"><div className={cx('h-full', phase === 'prep' ? 'bg-accent' : 'bg-red')} style={{ width: `${(left / total) * 100}%`, transition: 'width 1s linear' }} /></div>
          {phase === 'prep' ? (
            <>
              <label className="label mt-4 block" htmlFor="sim-notes">Mes mots-clés (pas de phrases complètes)</label>
              <textarea id="sim-notes" rows={4} className={cx(inputCls, 'mt-1')} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="ex. bachelor TEW · keuzevak data · duaal → praktijk · ICHEC reputatie" />
              {q.phrases && <p className="mt-2 text-sm"><b>Taalsteun :</b> {q.phrases.join(' · ')}</p>}
            </>
          ) : (
            <div className="mt-4 flex flex-col gap-3">
              {notes && <p className="rounded-lg bg-surface p-3 text-lg">{notes}</p>}
              <RecorderControls rec={rec} />
            </div>
          )}
        </div>
      )}

      {phase === 'eval' && (
        <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5">
          <p className="font-display text-xl font-bold">Auto-évaluation</p>
          {rec.url && <audio controls src={rec.url} className="w-full" />}
          <ul className="flex flex-col gap-3">
            {CHECKLIST.map((c) => (
              <li key={c.id} className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span className="min-w-0"><b>{c.nl}</b> <span className="text-sm text-muted">— {c.fr}</span></span>
                <span className="flex shrink-0 gap-1" role="radiogroup" aria-label={c.nl}>
                  {[1, 2, 3].map((n) => (
                    <button key={n} role="radio" aria-checked={scores[c.id] === n} onClick={() => setScores((s) => ({ ...s, [c.id]: n }))}
                      className={cx('rounded-md px-3 py-1.5 text-sm font-semibold', scores[c.id] === n ? (n === 3 ? 'bg-ok text-accent-ink' : n === 2 ? 'bg-warn text-accent-ink' : 'bg-bad text-accent-ink') : 'bg-surface-2 text-muted')}>
                      {n === 1 ? 'À travailler' : n === 2 ? 'Correct' : 'Solide'}
                    </button>
                  ))}
                </span>
              </li>
            ))}
          </ul>
          <label className="label" htmlFor="sim-comment">Ce que je dois améliorer</label>
          <textarea id="sim-comment" rows={2} className={inputCls} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="ex. oubli d’inversion après « Daarnaast », pas d’exemple concret…" />
          <div className="flex flex-wrap gap-2">
            <Btn variant="primary" onClick={save} disabled={Object.keys(scores).length < CHECKLIST.length}>Enregistrer et voir la réponse modèle</Btn>
            {Object.keys(scores).length < CHECKLIST.length && <span className="self-center text-sm text-muted">Évalue les {CHECKLIST.length} critères.</span>}
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-line bg-surface p-5">
            <p className="font-display text-xl font-bold">Résultat enregistré</p>
            <p className="text-muted">Moyenne : {(Object.values(scores).reduce((a, b) => a + b, 0) / CHECKLIST.length).toFixed(1)} / 3 · la question est « maîtrisée » à partir de 2,5.</p>
            {q.useVocab && <p className="mt-2 text-sm">As-tu placé ce vocabulaire ? <span className="text-accent">{q.useVocab.join(' · ')}</span></p>}
          </div>
          {q.model ? <Model q={q} /> : <p className="rounded-xl bg-surface-2 p-4 text-muted">Pas de réponse modèle pour cette consigne : compare ta réponse à la structure recommandée (onglet « Structure & tournures ») et au taalsteun ci-dessus.</p>}
          <div className="flex flex-wrap gap-2"><Btn variant="primary" onClick={pickRandom}>Question suivante (au hasard)</Btn><Btn onClick={() => begin(q.id)}>Recommencer celle-ci</Btn></div>
        </div>
      )}
    </div>
  )
}

// ------------------------------------------------------------------ enregistrement audio (facultatif)
function useRecorder() {
  const [recording, setRecording] = useState(false)
  const [url, setUrl] = useState<string | null>(null)
  const [error, setError] = useState('')
  const mr = useRef<MediaRecorder | null>(null)
  const chunks = useRef<Blob[]>([])
  return useMemo(() => ({
    recording, url, error,
    async start() {
      setError('')
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        const r = new MediaRecorder(stream)
        chunks.current = []
        r.ondataavailable = (e) => chunks.current.push(e.data)
        r.onstop = () => { setUrl(URL.createObjectURL(new Blob(chunks.current, { type: r.mimeType }))); stream.getTracks().forEach((t) => t.stop()) }
        r.start()
        mr.current = r
        setRecording(true)
      } catch {
        setError('Micro indisponible ici (permission refusée ou navigateur/hôte qui le bloque). Utilise l’enregistreur de ton téléphone en parallèle.')
      }
    },
    stop() { mr.current?.stop(); setRecording(false) },
    reset() { if (mr.current?.state === 'recording') mr.current.stop(); setRecording(false); setUrl(null); setError('') },
  }), [recording, url, error])
}

function RecorderControls({ rec }: { rec: ReturnType<typeof useRecorder> }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {!rec.recording ? <Btn onClick={rec.start}>● S’enregistrer (facultatif)</Btn> : <Btn variant="danger" onClick={rec.stop}>■ Arrêter l’enregistrement</Btn>}
      {rec.recording && <span className="text-sm font-semibold text-bad">Enregistrement en cours…</span>}
      {rec.error && <span className="text-sm text-muted">{rec.error}</span>}
    </div>
  )
}
