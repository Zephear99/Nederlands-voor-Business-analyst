import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react'
import type { Mastery } from '../types'
import type { Tally } from '../lib/progress'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

/** Rend **gras** et *italique* dans les textes de contenu. */
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g)
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith('**') ? <strong key={i}>{p.slice(2, -2)}</strong> : p.startsWith('*') && p.length > 2 ? <em key={i}>{p.slice(1, -1)}</em> : <span key={i}>{p}</span>,
      )}
    </>
  )
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'soft' | 'danger'; size?: 'sm' | 'md'; ref?: Ref<HTMLButtonElement> }
export function Btn({ variant = 'soft', size = 'md', className, ...p }: BtnProps) {
  return (
    <button
      {...p}
      className={cx(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors',
        size === 'sm' ? 'px-3 py-1.5 text-sm' : 'px-4 py-2',
        variant === 'primary' && 'bg-accent text-accent-ink hover:bg-accent-hover',
        variant === 'soft' && 'border border-line bg-surface text-ink hover:bg-hover',
        variant === 'ghost' && 'text-muted hover:text-ink hover:bg-surface-2',
        variant === 'danger' && 'border border-bad-line bg-bad-soft text-bad hover:bg-red hover:text-red-ink',
        className,
      )}
    />
  )
}

export function ArticleChip({ article }: { article: string }) {
  if (!article) return null
  const het = article.startsWith('het')
  return (
    <span className={cx('inline-block rounded px-1.5 py-px font-mono text-[0.78em] font-semibold align-[0.08em]', het ? 'bg-het-soft text-het' : 'bg-de-soft text-de')}>
      {article}
    </span>
  )
}

/** Terme NL avec article coloré (de = bleu, het = violet). */
export function Term({ term, article, className }: { term: string; article: string; className?: string }) {
  const bare = article ? term.replace(/^(de\/het|het\/de|de|het)\s+/, '') : term
  return (
    <span className={cx('whitespace-nowrap', className)}>
      {article && <><ArticleChip article={article} />{' '}</>}
      <span className="whitespace-normal">{bare}</span>
    </span>
  )
}

const M_LABEL: Record<Mastery, string> = { mastered: 'Maîtrisé', review: 'À revoir', new: 'Non commencé' }
export function MasteryPill({ m }: { m: Mastery }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-semibold',
      m === 'mastered' && 'border-ok-line bg-ok-soft text-ok', m === 'review' && 'border-bad-line', m === 'new' && 'border-line', m === 'review' && 'bg-bad-soft text-bad', m === 'new' && 'bg-surface-2 text-muted')}>
      <span className={cx('h-1.5 w-1.5 rounded-full', m === 'mastered' && 'bg-ok', m === 'review' && 'bg-bad', m === 'new' && 'bg-new')} />
      {M_LABEL[m]}
    </span>
  )
}

export function StackBar({ t, className }: { t: Tally; className?: string }) {
  const w = (n: number) => (t.total ? `${(n / t.total) * 100}%` : '0%')
  return (
    <div className={cx('flex h-2.5 w-full overflow-hidden rounded-full bg-surface-2', className)} role="img"
      aria-label={`${t.mastered} maîtrisés, ${t.review} à revoir, ${t.new} non commencés sur ${t.total}`}>
      <div className="bg-ok" style={{ width: w(t.mastered) }} />
      <div className="bg-bad/70" style={{ width: w(t.review) }} />
    </div>
  )
}

export function TallyLegend({ t }: { t: Tally }) {
  return (
    <div className="tabular flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
      <span><b className="text-ok">{t.mastered}</b> maîtrisés</span>
      <span><b className="text-bad">{t.review}</b> à revoir</span>
      <span><b className="text-ink">{t.new}</b> non commencés</span>
    </div>
  )
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex max-w-full flex-wrap rounded-lg border border-line bg-surface p-0.5">
      {options.map((o) => (
        <button key={o.value} role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={cx('rounded-md px-3 py-1.5 text-sm font-medium transition-colors', value === o.value ? 'bg-accent text-accent-ink' : 'text-muted hover:text-ink')}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Onglets soulignés (sous-sections d’un module), défilables sur mobile. */
export function Tabs<T extends string>({ value, options, onChange, label }: { value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="no-scrollbar -mx-4 flex gap-5 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)}
          className={cx('-mb-px shrink-0 whitespace-nowrap border-b-2 pb-2.5 pt-1 text-[0.95rem] transition-colors', value === o.value ? 'border-accent font-semibold text-ink' : 'border-transparent text-muted hover:text-ink')}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded border border-line bg-surface px-1.5 py-px font-mono text-[0.72rem] text-muted">{children}</kbd>
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-line p-8 text-center">
      <p className="font-display text-lg font-bold">{title}</p>
      {children && <div className="mt-2 text-muted">{children}</div>}
    </div>
  )
}

export function Field({ label, children, htmlFor }: { label: string; children: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="flex min-w-0 flex-col gap-1">
      <span className="label">{label}</span>
      {children}
    </label>
  )
}

/** Exemple du syllabus : les blancs « w...... » sont remplacés par le terme (entre crochets, à accorder). */
export function ExampleText({ text, term }: { text: string; term: string }) {
  const bare = term.replace(/^(de\/het|het\/de|de|het|zich|iets)\s+/, '')
  const parts = text.split(/(\p{L}{0,3}(?:\.{3,}|…{2,}|_{3,})[.…_]*)/u)
  return (
    <>
      {parts.map((p, i) => (i % 2 ? <span key={i} className="not-italic font-semibold text-accent">[{bare}]</span> : <span key={i}>{p}</span>))}
    </>
  )
}

export const selectSm = 'rounded-lg border border-line bg-surface px-3 py-1.5 text-sm text-ink focus:border-accent focus:outline-none max-w-full'

export const inputCls = 'w-full min-w-0 rounded-lg border border-line bg-surface px-3 py-2 text-ink placeholder:text-muted/70 focus:border-accent focus:outline-none'
