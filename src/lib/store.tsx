import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AppState, CardState, ExResult, OralResult, Session, VocabEntry } from '../types'
import rawVocab from '../data/vocab.json'
import { gradeCard, type Grade } from './srs'

const KEY = 'ndls-trainer-v1'
const BASE_VOCAB = rawVocab as VocabEntry[]

const DEFAULT: AppState = {
  version: 1,
  session: 'janvier',
  cards: {},
  exercises: {},
  oral: {},
  customVocab: [],
  editedVocab: {},
  hiddenVocab: [],
  settings: { requireArticle: true, prepSec: 120, speakSec: 120, includeComplement: false },
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return DEFAULT
    const parsed = JSON.parse(raw)
    return { ...DEFAULT, ...parsed, settings: { ...DEFAULT.settings, ...(parsed.settings ?? {}) } }
  } catch {
    return DEFAULT
  }
}

interface Store {
  state: AppState
  vocab: VocabEntry[] // vocabulaire effectif (base + modifications + ajouts - masqués)
  setSession: (s: Session) => void
  grade: (id: string, g: Grade) => void
  resetCards: (ids: string[]) => void
  recordExercise: (id: string, ok: boolean) => void
  recordOral: (id: string, r: OralResult) => void
  upsertVocab: (e: VocabEntry) => void
  removeVocab: (id: string) => void
  restoreVocab: () => void
  setSettings: (s: Partial<AppState['settings']>) => void
  replaceState: (s: AppState) => void
  resetProgress: () => void
  storageOk: boolean
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(load)
  const [storageOk, setStorageOk] = useState(true)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
      setStorageOk(true)
    } catch {
      setStorageOk(false)
    }
  }, [state])

  const vocab = useMemo(() => {
    const hidden = new Set(state.hiddenVocab)
    // par défaut : uniquement les listes « Woordenschat » des dossiers
    const base = BASE_VOCAB.filter((v) => !hidden.has(v.id) && (state.settings.includeComplement || v.source !== 'complement')).map((v) => (state.editedVocab[v.id] ? { ...v, ...state.editedVocab[v.id] } : v))
    return [...base, ...state.customVocab.filter((v) => !hidden.has(v.id))]
  }, [state.hiddenVocab, state.editedVocab, state.customVocab, state.settings.includeComplement])

  const setSession = useCallback((s: Session) => setState((p) => ({ ...p, session: s })), [])
  const grade = useCallback((id: string, g: Grade) => setState((p) => ({ ...p, cards: { ...p.cards, [id]: gradeCard(p.cards[id] as CardState | undefined, g) } })), [])
  const resetCards = useCallback((ids: string[]) => setState((p) => {
    const cards = { ...p.cards }
    for (const id of ids) delete cards[id]
    return { ...p, cards }
  }), [])
  const recordExercise = useCallback((id: string, ok: boolean) => setState((p) => ({ ...p, exercises: { ...p.exercises, [id]: { ok, at: Date.now() } as ExResult } })), [])
  const recordOral = useCallback((id: string, r: OralResult) => setState((p) => ({ ...p, oral: { ...p.oral, [id]: r } })), [])
  const upsertVocab = useCallback((e: VocabEntry) => setState((p) => {
    if (e.custom) {
      const exists = p.customVocab.some((v) => v.id === e.id)
      return { ...p, customVocab: exists ? p.customVocab.map((v) => (v.id === e.id ? e : v)) : [...p.customVocab, e] }
    }
    return { ...p, editedVocab: { ...p.editedVocab, [e.id]: e } }
  }), [])
  const removeVocab = useCallback((id: string) => setState((p) => (
    p.customVocab.some((v) => v.id === id)
      ? { ...p, customVocab: p.customVocab.filter((v) => v.id !== id) }
      : { ...p, hiddenVocab: [...p.hiddenVocab, id] }
  )), [])
  const restoreVocab = useCallback(() => setState((p) => ({ ...p, hiddenVocab: [], editedVocab: {} })), [])
  const setSettings = useCallback((s: Partial<AppState['settings']>) => setState((p) => ({ ...p, settings: { ...p.settings, ...s } })), [])
  const replaceState = useCallback((s: AppState) => setState({ ...DEFAULT, ...s, settings: { ...DEFAULT.settings, ...(s.settings ?? {}) } }), [])
  const resetProgress = useCallback(() => setState((p) => ({ ...p, cards: {}, exercises: {}, oral: {} })), [])

  const value = useMemo(() => ({ state, vocab, setSession, grade, resetCards, recordExercise, recordOral, upsertVocab, removeVocab, restoreVocab, setSettings, replaceState, resetProgress, storageOk }),
    [state, vocab, setSession, grade, resetCards, recordExercise, recordOral, upsertVocab, removeVocab, restoreVocab, setSettings, replaceState, resetProgress, storageOk])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore(): Store {
  const s = useContext(Ctx)
  if (!s) throw new Error('StoreProvider manquant')
  return s
}
