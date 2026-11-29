import { useState } from 'react'
import type { AppState } from '../types'
import { useStore } from '../lib/store'
import { copy, download, toAnki, toCsv, toQuizlet } from '../lib/io'
import { Btn, cx, inputCls } from '../components/ui'

export default function DataModule() {
  const { state, vocab, replaceState, resetProgress, storageOk } = useStore()
  const [text, setText] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  const exportJson = async () => {
    const json = JSON.stringify(state, null, 1)
    setText(json)
    const dl = download(`ndls-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`, json, 'application/json')
    const cp = await copy(json)
    setMsg({ ok: true, text: `Sauvegarde prête. ${dl ? 'Téléchargement lancé (si autorisé). ' : ''}${cp ? 'Copiée dans le presse-papiers.' : 'Copie le texte ci-dessous.'}` })
  }
  const importJson = (raw: string) => {
    try {
      const parsed = JSON.parse(raw) as AppState
      if (parsed.version !== 1 || typeof parsed.cards !== 'object') throw new Error('format')
      replaceState(parsed)
      setMsg({ ok: true, text: `Sauvegarde importée : ${Object.keys(parsed.cards).length} cartes, ${Object.keys(parsed.exercises).length} exercices, ${parsed.customVocab.length} termes perso.` })
    } catch {
      setMsg({ ok: false, text: 'Ce texte n’est pas une sauvegarde NDLS Trainer valide (fichier .json exporté depuis cette page).' })
    }
  }
  const exportVocab = async (kind: 'quizlet' | 'anki' | 'csv') => {
    const t = kind === 'quizlet' ? toQuizlet(vocab) : kind === 'anki' ? toAnki(vocab) : toCsv(vocab)
    setText(t)
    download(`ndls-vocab-complet.${kind === 'csv' ? 'csv' : 'txt'}`, t, kind === 'csv' ? 'text/csv' : 'text/plain')
    const cp = await copy(t)
    setMsg({ ok: true, text: `${vocab.length} termes exportés (${kind}). ${cp ? 'Copiés dans le presse-papiers.' : ''}` })
  }

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <h2 className="text-2xl font-semibold">Mes données</h2>
        <p className="text-muted">Ta progression est enregistrée dans ce navigateur (localStorage), sur cet appareil uniquement. Exporte une sauvegarde pour la transférer sur un autre appareil ou la conserver.</p>
        {!storageOk && <p className="mt-2 rounded-lg bg-warn-soft p-3 text-warn">Le stockage local est bloqué ici (navigation privée ?) : ta progression sera perdue à la fermeture. Exporte une sauvegarde régulièrement.</p>}
      </div>

      <section className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5">
        <h3 className="font-display text-lg font-bold">Sauvegarde complète (JSON)</h3>
        <p className="tabular text-sm text-muted">{Object.keys(state.cards).length} cartes suivies · {Object.keys(state.exercises).length} exercices · {Object.keys(state.oral).length} oraux · {state.customVocab.length} termes perso · {Object.keys(state.editedVocab).length} termes modifiés</p>
        <div className="flex flex-wrap gap-2">
          <Btn variant="primary" onClick={exportJson}>Exporter ma sauvegarde</Btn>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-surface-2 px-4 py-2 font-semibold hover:bg-accent-soft">
            Importer un fichier .json
            <input type="file" accept=".json,application/json" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) importJson(await f.text()) }} />
          </label>
        </div>
        <label className="label mt-2" htmlFor="json-box">Ou colle / copie le contenu ici</label>
        <textarea id="json-box" className={cx(inputCls, 'h-32 font-mono text-xs')} value={text} onChange={(e) => setText(e.target.value)} placeholder="{ &quot;version&quot;: 1, … }" />
        <div><Btn size="sm" onClick={() => importJson(text)} disabled={!text.trim()}>Importer le texte collé</Btn></div>
        {msg && <p className={cx('text-sm', msg.ok ? 'text-ok' : 'text-bad')} role="status">{msg.text}</p>}
      </section>

      <section className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5">
        <h3 className="font-display text-lg font-bold">Tout le vocabulaire (janvier + juin)</h3>
        <p className="text-sm text-muted">Pour Quizlet (Créer → Importer → coller), Anki (Fichier → Importer) ou un tableur.</p>
        <div className="flex flex-wrap gap-2">
          <Btn onClick={() => exportVocab('quizlet')}>Quizlet</Btn><Btn onClick={() => exportVocab('anki')}>Anki</Btn><Btn onClick={() => exportVocab('csv')}>CSV (Excel)</Btn>
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5">
        <h3 className="font-display text-lg font-bold">Réinitialiser la progression</h3>
        <p className="text-sm text-muted">Efface les cartes, exercices et résultats d’oral. Tes termes ajoutés ou modifiés sont conservés.</p>
        {confirmReset ? (
          <div className="flex flex-wrap items-center gap-2"><span className="text-sm font-semibold text-bad">Effacer définitivement ta progression ?</span><Btn variant="danger" onClick={() => { resetProgress(); setConfirmReset(false); setMsg({ ok: true, text: 'Progression réinitialisée.' }) }}>Oui, effacer</Btn><Btn variant="ghost" onClick={() => setConfirmReset(false)}>Annuler</Btn></div>
        ) : <div><Btn variant="danger" onClick={() => setConfirmReset(true)}>Réinitialiser…</Btn></div>}
      </section>

      <section className="text-sm text-muted">
        <h3 className="font-display text-lg font-bold text-ink">Sources et limites</h3>
        <ul className="mt-2 list-disc pl-5">
          <li>Vocabulaire extrait automatiquement des tableaux du syllabus 2026-27 (pages indiquées) puis corrigé ; des coupures de mise en page peuvent subsister : corrige-les avec « Modifier ».</li>
          <li>Les fiches « lidwoorden » et « pronomen » sont au programme de janvier mais absentes de l’addendum : elles sont rédigées pour l’app, à confronter à tes notes de cours.</li>
          <li>Le zip fourni ne contenait ni le dossier 2 (PPT) ni le dossier « Juin » : leur contenu vient du syllabus.</li>
          <li>Corrigés : ceux du PPT dossier 1 quand ils existent, sinon rédigés pour l’app (signalés).</li>
        </ul>
      </section>
    </div>
  )
}
