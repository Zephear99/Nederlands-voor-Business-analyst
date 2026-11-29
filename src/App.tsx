import { useEffect, useState, type ReactNode } from 'react'
import { useStore } from './lib/store'
import { cx } from './components/ui'
import Dashboard, { type Route } from './modules/Dashboard'
import VocabModule from './modules/vocab/VocabModule'
import GrammarModule from './modules/grammar/GrammarModule'
import OralModule from './modules/oral/OralModule'
import IrregularModule from './modules/IrregularModule'
import DataModule from './modules/DataModule'
import type { Session } from './types'
import { grammarTally, irregularTally, oralTally, vocabTally } from './lib/progress'

// ------------------------------------------------------------------ icônes (trait 1.6 px, style sobre)
const I = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)
const ICONS: Record<Route, ReactNode> = {
  accueil: <I><path d="M4 11.5 12 5l8 6.5" /><path d="M6 10v9h12v-9" /></I>,
  vocab: <I><rect x="4" y="5" width="16" height="14" rx="1.5" /><path d="M8 9h8M8 13h5" /></I>,
  verbes: <I><path d="M4 7h10M4 12h7M4 17h10" /><path d="m16 10 4 4-4 4" /></I>,
  grammaire: <I><path d="M5 19V5h9a3 3 0 0 1 0 6H5" /><path d="M5 11h10a4 4 0 0 1 0 8H5" /></I>,
  oral: <I><rect x="9" y="3.5" width="6" height="11" rx="3" /><path d="M6 11a6 6 0 0 0 12 0M12 17v3.5" /></I>,
  donnees: <I><ellipse cx="12" cy="6" rx="7" ry="2.5" /><path d="M5 6v12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5" /></I>,
}

const ROUTES: { id: Route; label: string; short: string }[] = [
  { id: 'accueil', label: 'Tableau de bord', short: 'Accueil' },
  { id: 'vocab', label: 'Vocabulaire', short: 'Vocab' },
  { id: 'grammaire', label: 'Grammaire', short: 'Grammaire' },
  { id: 'verbes', label: 'Verbes irréguliers', short: 'Verbes' },
  { id: 'oral', label: 'Oral', short: 'Oral' },
  { id: 'donnees', label: 'Mes données', short: 'Données' },
]

const readHash = (): Route => {
  const h = (typeof location !== 'undefined' ? location.hash.slice(1) : '') as Route
  return ROUTES.some((r) => r.id === h) ? h : 'accueil'
}

// ------------------------------------------------------------------ thème clair / sombre / système
type Theme = 'system' | 'light' | 'dark'
const THEME_KEY = 'ndls-theme'
function applyTheme(t: Theme) {
  const root = document.documentElement
  if (t === 'system') delete root.dataset.theme
  else root.dataset.theme = t
  const dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches)
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', dark ? '#1e1a16' : '#fffdf9'))
}
function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    try { return (localStorage.getItem(THEME_KEY) as Theme) || 'system' } catch { return 'system' }
  })
  useEffect(() => {
    applyTheme(theme)
    try { localStorage.setItem(THEME_KEY, theme) } catch { /* stockage indisponible */ }
  }, [theme])
  return [theme, setTheme] as const
}

function ThemeButton() {
  const [theme, setTheme] = useTheme()
  const next: Record<Theme, Theme> = { system: 'light', light: 'dark', dark: 'system' }
  const label = { system: 'Thème : système', light: 'Thème : clair', dark: 'Thème : sombre' }[theme]
  return (
    <button onClick={() => setTheme(next[theme])} aria-label={`${label} (changer)`} title={label}
      className="grid h-9 w-9 place-items-center rounded-lg border border-line text-muted hover:text-ink">
      {theme === 'light' && <I><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" /></I>}
      {theme === 'dark' && <I><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" /></I>}
      {theme === 'system' && <I><rect x="3.5" y="4.5" width="17" height="12" rx="1.5" /><path d="M9 20h6M12 16.5V20" /></I>}
    </button>
  )
}

function SessionSwitch({ value, onChange }: { value: Session; onChange: (s: Session) => void }) {
  return (
    <div role="radiogroup" aria-label="Session d’examen" className="inline-flex rounded-lg border border-line p-0.5 text-sm">
      {(['janvier', 'juin'] as Session[]).map((s) => (
        <button key={s} role="radio" aria-checked={value === s} onClick={() => onChange(s)}
          className={cx('whitespace-nowrap rounded-md px-2.5 py-1 font-medium sm:px-3', value === s ? 'bg-red text-red-ink' : 'text-muted hover:text-ink')}>
          <span className="xl:hidden">{s === 'janvier' ? 'Janvier' : 'Juin'}</span>
          <span className="hidden xl:inline">Examen de {s}</span>
        </button>
      ))}
    </div>
  )
}

export default function App() {
  const { state, vocab, setSession } = useStore()
  // fil de progression global (mots + fiches + consignes maîtrisés) pour la session choisie
  const tallies = [vocabTally(vocab, state, state.session), grammarTally(state, state.session), irregularTally(state, state.session), oralTally(state, state.session)]
  const overall = Math.round((tallies.reduce((a, t) => a + (t.total ? t.mastered / t.total : 0), 0) / tallies.length) * 100)
  const [route, setRoute] = useState<Route>(readHash)
  const [navKey, setNavKey] = useState(0) // cliquer sur un module le ramène à son accueil

  useEffect(() => {
    const h = () => setRoute(readHash())
    window.addEventListener('hashchange', h)
    return () => window.removeEventListener('hashchange', h)
  }, [])
  const go = (r: Route) => {
    setRoute(r)
    setNavKey((k) => k + 1)
    try { history.replaceState(null, '', '#' + r) } catch { /* hôte sans historique */ }
    window.scrollTo({ top: 0 })
  }

  return (
    <div className="min-h-screen">
      <header className="sticky z-20 border-b border-line bg-surface" style={{ top: 'env(safe-area-inset-top, 0px)' }}>
        <div className="gutter mx-auto flex h-14 max-w-5xl items-center justify-between gap-3">
          <button onClick={() => go('accueil')} className="flex items-center gap-2.5 text-left" aria-label="NDLS Trainer, accueil">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-accent font-mono text-[0.7rem] font-semibold text-accent-ink">NL</span>
            <span className="leading-tight">
              <span className="block whitespace-nowrap text-[0.95rem] font-semibold">NDLS Trainer</span>
            </span>
          </button>
          <nav aria-label="Modules" className="hidden items-center gap-1 lg:flex">
            {ROUTES.map((r) => (
              <button key={r.id} onClick={() => go(r.id)} aria-current={route === r.id ? 'page' : undefined}
                className={cx('whitespace-nowrap rounded-md px-3 py-1.5 text-sm transition-colors', route === r.id ? 'bg-accent-soft font-semibold text-accent' : 'text-muted hover:bg-hover hover:text-ink')}>
                {r.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <SessionSwitch value={state.session} onChange={setSession} />
            <ThemeButton />
          </div>
        </div>
        <div className="absolute inset-x-0 -bottom-px h-[2px]" role="progressbar" aria-label={`Progression globale ${state.session}`} aria-valuenow={overall} aria-valuemin={0} aria-valuemax={100} title={`Progression ${state.session} : ${overall} % maîtrisé`}>
          <div className="h-full bg-accent transition-[width] duration-500" style={{ width: `${overall}%` }} />
        </div>
      </header>

      <main key={navKey} className="gutter mx-auto max-w-5xl pb-28 pt-6 lg:pb-16 lg:pt-8">
        {route === 'accueil' && <Dashboard go={go} />}
        {route === 'vocab' && <VocabModule />}
        {route === 'grammaire' && <GrammarModule />}
        {route === 'verbes' && <IrregularModule />}
        {route === 'oral' && <OralModule />}
        {route === 'donnees' && <DataModule />}
      </main>

      {/* navigation basse (mobile) */}
      <nav aria-label="Modules" className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface lg:hidden">
        <div className="gutter grid grid-cols-6">
          {ROUTES.map((r) => (
            <button key={r.id} onClick={() => go(r.id)} aria-current={route === r.id ? 'page' : undefined}
              className={cx('flex flex-col items-center gap-0.5 py-2 text-[0.66rem] font-medium', route === r.id ? 'text-accent' : 'text-muted')}>
              {ICONS[r.id]}
              {r.short}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}
