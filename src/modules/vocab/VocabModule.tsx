import { useMemo, useState } from 'react'
import type { Mastery, VocabEntry } from '../../types'
import { useStore } from '../../lib/store'
import { cardMastery, describeInterval, isDue } from '../../lib/srs'
import { DOSSIERS, dossierLabel, inSession } from '../../data/course'
import { EXERCISE_SETS } from '../../data/exerciseSets'
import { copy, download, makeCustom, parseVocabLines, toAnki, toCsv, toQuizlet } from '../../lib/io'
import { Btn, cx, ExampleText, Field, inputCls, MasteryPill, selectSm, Tabs, Term } from '../../components/ui'
import ExerciseRunner from '../../components/ExerciseRunner'
import { Articles, Cloze, Flashcards, Quiz } from './Practice'
import { topicMastery } from '../../lib/progress'
import { partOf } from '../../lib/parts'

type Tab = 'liste' | 'flashcards' | 'quiz' | 'trous' | 'dehet' | 'syllabus'
export interface Filters { dossiers: number[]; parts: string[]; status: Mastery | 'due' | ''; kind: string; q: string }

const partKey = (v: VocabEntry) => `${v.dossier}|${partOf(v)}`

export default function VocabModule() {
  const { state, vocab, setSettings } = useStore()
  const [tab, setTab] = useState<Tab>('liste')
  const [f, setF] = useState<Filters>({ dossiers: [], parts: [], status: '', kind: '', q: '' })
  const [showFilters, setShowFilters] = useState(false)
  const activeFilters = [f.status, f.kind].filter(Boolean).length

  const sessionVocab = useMemo(() => vocab.filter((v) => inSession(v.session, state.session)), [vocab, state.session])
  const dossiers = DOSSIERS.filter((d) => sessionVocab.some((v) => v.dossier === d.id))
  // sous-parties de chaque dossier, dans l'ordre du syllabus, avec leur nombre de mots
  const partsByDossier = useMemo(() => {
    const m = new Map<number, { key: string; label: string; n: number }[]>()
    for (const v of sessionVocab) {
      const list = m.get(v.dossier) ?? []
      const key = partKey(v)
      const hit = list.find((x) => x.key === key)
      if (hit) hit.n += 1
      else list.push({ key, label: partOf(v), n: 1 })
      m.set(v.dossier, list)
    }
    return m
  }, [sessionVocab])

  const toggleDossier = (id: number) => setF((p) => {
    const on = p.dossiers.includes(id)
    return { ...p, dossiers: on ? p.dossiers.filter((x) => x !== id) : [...p.dossiers, id].sort((a, b) => a - b), parts: on ? p.parts.filter((k) => !k.startsWith(id + '|')) : p.parts }
  })
  const togglePart = (key: string) => setF((p) => ({ ...p, parts: p.parts.includes(key) ? p.parts.filter((k) => k !== key) : [...p.parts, key] }))

  const filtered = useMemo(() => {
    const q = f.q.trim().toLowerCase()
    const partDossiers = new Set(f.parts.map((k) => Number(k.split('|')[0])))
    return sessionVocab.filter((v) => {
      if (f.dossiers.length && !f.dossiers.includes(v.dossier)) return false
      // si des sous-parties sont cochées pour ce dossier, on ne garde qu'elles ; sinon tout le dossier
      if (partDossiers.has(v.dossier) && !f.parts.includes(partKey(v))) return false
      if (f.kind && v.kind !== f.kind) return false
      const c = state.cards[v.id]
      if (f.status === 'due' && !(c && isDue(c))) return false
      if (f.status && f.status !== 'due' && cardMastery(c) !== f.status) return false
      if (q && !(`${v.term} ${v.fr} ${v.example} ${v.synonyms.join(' ')}`.toLowerCase().includes(q))) return false
      return true
    })
  }, [sessionVocab, f, state.cards])

  const chip = (on: boolean) => cx('shrink-0 whitespace-nowrap rounded-full border px-3 py-1 text-sm transition-colors', on ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface text-muted hover:bg-hover hover:text-ink')
  const selectionLabel = f.dossiers.length === 0 ? 'tous les dossiers' : f.dossiers.map((id) => {
    const n = f.parts.filter((k) => k.startsWith(id + '|')).length
    return `D${id}${n ? ` (${n} sous-partie${n > 1 ? 's' : ''})` : ''}`
  }).join(' + ')

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Vocabulaire</h2>
          <p className="text-muted">{sessionVocab.length} termes {state.settings.includeComplement ? '(Woordenschat + complément)' : 'des parties « Woordenschat »'} · programme de {state.session === 'janvier' ? 'janvier' : 'juin (toute l’année)'} · <span className="font-semibold text-de">de</span> / <span className="font-semibold text-het">het</span></p>
          <label className="mt-2 inline-flex items-center gap-2 text-sm text-muted">
            <input type="checkbox" checked={state.settings.includeComplement} onChange={(e) => setSettings({ includeComplement: e.target.checked })} className="accent-[var(--accent)]" />
            Ajouter le vocabulaire complémentaire (mots des textes, listes et exercices hors « Woordenschat », taalsteun du dossier 6)
          </label>
        </div>
      </div>
      <section className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-3 sm:p-4" aria-label="Sélection des dossiers et sous-parties">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="label">Dossiers — un, plusieurs ou tous</p>
          <p className="text-sm text-muted"><span className="font-semibold text-ink tabular">{filtered.length}</span> mots · {selectionLabel}</p>
        </div>
        <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 sm:mx-0 sm:flex-wrap sm:px-0">
          <button aria-pressed={f.dossiers.length === 0} onClick={() => setF({ ...f, dossiers: [], parts: [] })} className={chip(f.dossiers.length === 0)}>Tous les dossiers</button>
          {dossiers.map((d) => (
            <button key={d.id} aria-pressed={f.dossiers.includes(d.id)} onClick={() => toggleDossier(d.id)} className={chip(f.dossiers.includes(d.id))}>
              {dossierLabel(d, state.session)} <span className="opacity-70 tabular">({sessionVocab.filter((v) => v.dossier === d.id).length})</span>
            </button>
          ))}
        </div>
        {f.dossiers.length === 0 ? (
          <p className="text-sm text-muted">Sélectionne un ou plusieurs dossiers pour choisir leurs sous-parties.</p>
        ) : (
          <div className="flex flex-col gap-2 border-t border-line-soft pt-3">
            <p className="label">Sous-parties — aucune cochée = tout le dossier</p>
            {f.dossiers.map((id) => (
              <div key={id} className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
                <span className="w-10 shrink-0 pt-1 text-sm font-semibold text-accent">D{id}</span>
                <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 sm:mx-0 sm:flex-wrap sm:px-0">
                  {(partsByDossier.get(id) ?? []).map((p) => (
                    <button key={p.key} aria-pressed={f.parts.includes(p.key)} onClick={() => togglePart(p.key)} className={chip(f.parts.includes(p.key))}>
                      {p.label.replace(/^Woordenschat /, '')} <span className="opacity-70 tabular">({p.n})</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      <div>
        <Tabs<Tab> label="Mode d’apprentissage" value={tab} onChange={setTab} options={[
          { value: 'liste', label: 'Liste' }, { value: 'flashcards', label: 'Flashcards' }, { value: 'quiz', label: 'QCM & traduction' },
          { value: 'trous', label: 'Phrases à trous' }, { value: 'dehet', label: 'de / het' }, { value: 'syllabus', label: 'Exercices du syllabus' },
        ]} />
      </div>

      {tab !== 'syllabus' && (
        <div className="flex gap-2 md:hidden">
          <input aria-label="Recherche" className={inputCls} placeholder="Rechercher un mot NL ou FR…" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
          <Btn onClick={() => setShowFilters((v) => !v)} aria-expanded={showFilters}>Filtres{activeFilters ? ` (${activeFilters})` : ''}</Btn>
        </div>
      )}
      {tab !== 'syllabus' && (
        <div className={cx('grid-cols-2 gap-3 rounded-xl border border-line bg-surface p-3 md:grid md:grid-cols-3', showFilters ? 'grid' : 'hidden')}>
          <Field label="Statut" htmlFor="f-status">
            <select id="f-status" className={inputCls} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as Filters['status'] })}>
              <option value="">Tous</option><option value="new">Non commencé</option><option value="review">À revoir</option><option value="mastered">Maîtrisé</option><option value="due">À réviser maintenant</option>
            </select>
          </Field>
          <Field label="Catégorie" htmlFor="f-kind">
            <select id="f-kind" className={inputCls} value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>
              <option value="">Toutes</option><option value="nom">Noms (de/het)</option><option value="verbe">Verbes</option><option value="expression">Expressions</option><option value="adj./adv.">Adjectifs / adverbes</option>
            </select>
          </Field>
          <div className="hidden md:block"><Field label="Recherche" htmlFor="f-q">
            <input id="f-q" className={inputCls} placeholder="mot NL ou FR…" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
          </Field></div>
        </div>
      )}

      {tab === 'liste' && <VocabList list={filtered} />}
      {tab === 'flashcards' && <Flashcards pool={filtered} />}
      {tab === 'quiz' && <Quiz pool={filtered} all={sessionVocab} />}
      {tab === 'trous' && <Cloze pool={filtered} />}
      {tab === 'dehet' && <Articles pool={filtered} />}
      {tab === 'syllabus' && <SyllabusSets />}
    </div>
  )
}

// ------------------------------------------------------------------ liste brute
function VocabList({ list }: { list: VocabEntry[] }) {
  const { state, removeVocab, upsertVocab, restoreVocab } = useStore()
  const [limit, setLimit] = useState(60)
  const [editing, setEditing] = useState<VocabEntry | null>(null)
  const [panel, setPanel] = useState<'' | 'export' | 'import'>('')
  const [exportText, setExportText] = useState('')
  const [msg, setMsg] = useState('')
  const [importText, setImportText] = useState('')
  const [importDossier, setImportDossier] = useState(1)
  const [confirmDel, setConfirmDel] = useState<string | null>(null)

  const doExport = async (kind: 'quizlet' | 'anki' | 'csv') => {
    const text = kind === 'quizlet' ? toQuizlet(list) : kind === 'anki' ? toAnki(list) : toCsv(list)
    setExportText(text)
    const ok = download(`ndls-vocab-${state.session}.${kind === 'csv' ? 'csv' : 'txt'}`, text, kind === 'csv' ? 'text/csv' : 'text/plain')
    const copied = await copy(text)
    setMsg(`${list.length} termes exportés. ${ok ? 'Fichier téléchargé (si ton navigateur l’autorise). ' : ''}${copied ? 'Copié dans le presse-papiers.' : 'Sélectionne le texte ci-dessous pour le copier.'}`)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="tabular text-sm text-muted">{list.length} terme{list.length > 1 ? 's' : ''} affiché{list.length > 1 ? 's' : ''}</p>
        <div className="flex flex-wrap gap-2">
          <Btn size="sm" variant="primary" onClick={() => setEditing(makeCustom('', '', '', state.session === 'janvier' ? 1 : 3))}>+ Ajouter un terme</Btn>
          <Btn size="sm" onClick={() => setPanel(panel === 'import' ? '' : 'import')} aria-expanded={panel === 'import'}>Importer</Btn>
          <Btn size="sm" onClick={() => setPanel(panel === 'export' ? '' : 'export')} aria-expanded={panel === 'export'}>Exporter</Btn>
        </div>
      </div>

      {panel === 'export' && (
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="text-sm text-muted">Exporte la sélection actuelle (filtres compris). Quizlet : « Importer » → coller le texte (tabulation entre terme et définition). Anki : Fichier → Importer.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Btn size="sm" onClick={() => doExport('quizlet')}>Quizlet (TSV)</Btn>
            <Btn size="sm" onClick={() => doExport('anki')}>Anki (TSV)</Btn>
            <Btn size="sm" onClick={() => doExport('csv')}>Tableau CSV complet</Btn>
          </div>
          {msg && <p className="mt-2 text-sm text-ok" role="status">{msg}</p>}
          {exportText && <textarea readOnly aria-label="Texte exporté" className={cx(inputCls, 'mt-2 h-32 font-mono text-xs')} value={exportText} onFocus={(e) => e.target.select()} />}
        </div>
      )}
      {panel === 'import' && (
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="text-sm text-muted">Colle une ligne par terme : <code className="font-mono">nl ; fr ; exemple ; dossier</code> (séparateur « ; », virgule ou tabulation). Exemple : <code className="font-mono">de requirement (-s) ; l’exigence ; De BA documenteert de requirements. ; 1</code></p>
          <textarea aria-label="Termes à importer" className={cx(inputCls, 'mt-2 h-28 font-mono text-sm')} value={importText} onChange={(e) => setImportText(e.target.value)} />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <label className="text-sm text-muted" htmlFor="imp-d">Dossier par défaut</label>
            <select id="imp-d" className={selectSm} value={importDossier} onChange={(e) => setImportDossier(Number(e.target.value))}>
              {DOSSIERS.map((d) => <option key={d.id} value={d.id}>D{d.id}</option>)}
            </select>
            <input type="file" accept=".csv,.txt,.tsv" aria-label="Fichier à importer" className="text-sm" onChange={async (e) => { const file = e.target.files?.[0]; if (file) setImportText(await file.text()) }} />
            <Btn size="sm" variant="primary" onClick={() => { const items = parseVocabLines(importText, importDossier); items.forEach(upsertVocab); setMsg(`${items.length} terme(s) ajouté(s) au thème « Mes ajouts ».`); setImportText('') }}>Ajouter</Btn>
          </div>
          {msg && <p className="mt-2 text-sm text-ok" role="status">{msg}</p>}
          {(state.hiddenVocab.length > 0 || Object.keys(state.editedVocab).length > 0) && (
            <p className="mt-3 text-sm text-muted">{state.hiddenVocab.length} terme(s) masqué(s), {Object.keys(state.editedVocab).length} modifié(s). <button className="font-semibold text-accent underline" onClick={restoreVocab}>Restaurer la liste du syllabus</button></p>
          )}
        </div>
      )}

      {editing && <Editor entry={editing} onClose={() => setEditing(null)} onSave={(e) => { upsertVocab(e); setEditing(null) }} />}

      {/* tableau (≥ md) */}
      <div className="hidden overflow-x-auto rounded-xl border border-line bg-surface md:block">
        <table className="w-full min-w-[56rem] border-collapse text-left text-[0.95rem]">
          <thead className="bg-surface-2">
            <tr className="label">
              <th className="px-3 py-2">Terme NL</th><th className="px-3 py-2">Traduction FR</th><th className="px-3 py-2">Cat.</th><th className="px-3 py-2">Exemple · collocations</th><th className="px-3 py-2">Statut</th><th className="px-3 py-2"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {list.slice(0, limit).map((v) => (
              <tr key={v.id} className="border-t border-line align-top">
                <td className="px-3 py-2.5">
                  <Term term={v.term} article={v.article} className="font-semibold" />
                  {v.forms && <div className="font-mono text-xs text-muted">{v.forms}</div>}
                  {(v.synonyms.length > 0 || v.antonyms.length > 0) && <div className="text-xs text-muted">{v.synonyms.map((s) => `= ${s}`).join(' ')} {v.antonyms.map((s) => `>< ${s}`).join(' ')}</div>}
                </td>
                <td className="px-3 py-2.5">{v.fr}</td>
                <td className="px-3 py-2.5 text-sm text-muted">{v.kind}<div className="text-xs">D{v.dossier}{v.page ? ` · p. ${v.page}` : ''}</div></td>
                <td className="max-w-md px-3 py-2.5 text-sm">
                  {v.example && <p className="italic"><ExampleText text={v.example.length > 220 ? v.example.slice(0, 220) + '…' : v.example} term={v.term} /></p>}
                  {v.collocations.length > 0 && <p className="mt-1 text-xs text-accent">{v.collocations.join(' · ')}</p>}
                </td>
                <td className="px-3 py-2.5"><MasteryPill m={cardMastery(state.cards[v.id])} /><div className="mt-1 text-xs text-muted">{describeInterval(state.cards[v.id])}</div></td>
                <td className="px-3 py-2.5 text-right">
                  <RowActions v={v} confirm={confirmDel === v.id} onEdit={() => setEditing(v)} onAskDel={() => setConfirmDel(v.id)} onDel={() => { removeVocab(v.id); setConfirmDel(null) }} onCancel={() => setConfirmDel(null)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* cartes (mobile) */}
      <ul className="flex flex-col gap-2 md:hidden">
        {list.slice(0, limit).map((v) => (
          <li key={v.id} className="rounded-xl border border-line bg-surface p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <Term term={v.term} article={v.article} className="font-semibold" />
                {v.forms && <span className="block break-words font-mono text-xs text-muted">{v.forms}</span>}
                <p>{v.fr}</p>
              </div>
              <MasteryPill m={cardMastery(state.cards[v.id])} />
            </div>
            {v.example && <p className="mt-1 text-sm italic text-muted"><ExampleText text={v.example.length > 160 ? v.example.slice(0, 160) + '…' : v.example} term={v.term} /></p>}
            {v.collocations.length > 0 && <p className="mt-1 text-xs text-accent">{v.collocations.join(' · ')}</p>}
            <div className="mt-2 flex justify-end"><RowActions v={v} confirm={confirmDel === v.id} onEdit={() => setEditing(v)} onAskDel={() => setConfirmDel(v.id)} onDel={() => { removeVocab(v.id); setConfirmDel(null) }} onCancel={() => setConfirmDel(null)} /></div>
          </li>
        ))}
      </ul>
      {list.length > limit && <Btn className="self-center" onClick={() => setLimit((l) => l + 120)}>Afficher plus ({list.length - limit} restants)</Btn>}
    </div>
  )
}

function RowActions({ v, confirm, onEdit, onAskDel, onDel, onCancel }: { v: VocabEntry; confirm: boolean; onEdit: () => void; onAskDel: () => void; onDel: () => void; onCancel: () => void }) {
  if (confirm) return (
    <span className="inline-flex flex-wrap items-center justify-end gap-1 text-sm">
      <span className="text-muted">{v.custom ? 'Supprimer ?' : 'Masquer ?'}</span>
      <Btn size="sm" variant="danger" onClick={onDel}>Oui</Btn><Btn size="sm" variant="ghost" onClick={onCancel}>Non</Btn>
    </span>
  )
  return (
    <span className="inline-flex gap-1">
      <Btn size="sm" variant="ghost" onClick={onEdit} aria-label={`Modifier ${v.term}`}>Modifier</Btn>
      <Btn size="sm" variant="ghost" onClick={onAskDel} aria-label={`${v.custom ? 'Supprimer' : 'Masquer'} ${v.term}`}>{v.custom ? 'Supprimer' : 'Masquer'}</Btn>
    </span>
  )
}

function Editor({ entry, onClose, onSave }: { entry: VocabEntry; onClose: () => void; onSave: (e: VocabEntry) => void }) {
  const [nl, setNl] = useState(entry.custom && !entry.term ? '' : `${entry.term}${entry.forms ? ' ' + entry.forms : ''}`)
  const [fr, setFr] = useState(entry.fr)
  const [ex, setEx] = useState(entry.example)
  const [coll, setColl] = useState(entry.collocations.join(' | '))
  const [dossier, setDossier] = useState(entry.dossier)
  const save = () => {
    if (!nl.trim()) return
    const base = makeCustom(nl.trim(), fr.trim(), ex.trim(), dossier)
    const merged: VocabEntry = entry.custom
      ? { ...base, id: entry.id }
      : { ...entry, term: base.term, article: base.article || entry.article, forms: base.forms, fr: fr.trim(), frMain: fr.trim(), example: ex.trim(), cloze: base.cloze ?? entry.cloze, dossier, collocations: coll.split('|').map((s) => s.trim()).filter(Boolean) }
    if (entry.custom) merged.collocations = coll.split('|').map((s) => s.trim()).filter(Boolean)
    onSave(merged)
  }
  return (
    <div className="rounded-xl border-2 border-accent bg-surface p-4">
      <p className="mb-3 font-display text-lg font-bold">{entry.custom && !entry.term ? 'Nouveau terme' : `Modifier « ${entry.term} »`}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Terme NL (avec de/het et formes entre parenthèses)" htmlFor="ed-nl"><input id="ed-nl" className={inputCls} value={nl} onChange={(e) => setNl(e.target.value)} placeholder="de requirement (-s)" /></Field>
        <Field label="Traduction FR" htmlFor="ed-fr"><input id="ed-fr" className={inputCls} value={fr} onChange={(e) => setFr(e.target.value)} placeholder="l’exigence" /></Field>
        <Field label="Exemple en contexte BA" htmlFor="ed-ex"><input id="ed-ex" className={inputCls} value={ex} onChange={(e) => setEx(e.target.value)} /></Field>
        <Field label="Collocations (séparées par |)" htmlFor="ed-co"><input id="ed-co" className={inputCls} value={coll} onChange={(e) => setColl(e.target.value)} /></Field>
        <Field label="Dossier" htmlFor="ed-d">
          <select id="ed-d" className={inputCls} value={dossier} onChange={(e) => setDossier(Number(e.target.value))}>
            {DOSSIERS.map((d) => <option key={d.id} value={d.id}>D{d.id} · {d.nl}</option>)}
          </select>
        </Field>
      </div>
      <div className="mt-4 flex gap-2"><Btn variant="primary" onClick={save} disabled={!nl.trim()}>Enregistrer</Btn><Btn variant="ghost" onClick={onClose}>Annuler</Btn></div>
    </div>
  )
}

// ------------------------------------------------------------------ exercices du syllabus
function SyllabusSets() {
  const { state } = useStore()
  const [open, setOpen] = useState<string | null>(null)
  const sets = EXERCISE_SETS.filter((s) => inSession(s.session, state.session))
  const cur = sets.find((s) => s.id === open)
  if (cur) return <ExerciseRunner exercises={cur.exercises} title={cur.title} onExit={() => setOpen(null)} />
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {sets.map((s) => (
        <li key={s.id}>
          <button onClick={() => setOpen(s.id)} className="flex h-full w-full flex-col items-start gap-1 rounded-xl border border-line bg-surface p-4 text-left hover:border-accent">
            <span className="flex w-full items-start justify-between gap-2"><span className="font-semibold">{s.title}</span><MasteryPill m={topicMastery(s.exercises.map((e) => e.id), state)} /></span>
            <span className="text-sm text-muted">{s.exercises.length} exercice{s.exercises.length > 1 ? 's' : ''} · {s.source}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
