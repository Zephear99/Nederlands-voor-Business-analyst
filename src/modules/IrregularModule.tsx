import { IrregularDrill } from './grammar/GrammarModule'
import irregular from '../data/irregular.json'

export default function IrregularModule() {
  const n = (irregular as { extra?: boolean }[]).filter((v) => !v.extra).length
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-2xl font-semibold">Verbes irréguliers</h2>
        <p className="text-muted">Les {n} verbes de la liste « Onregelmatige werkwoorden » du syllabus (p. 163-167) : infinitif, OVT, voltooid deelwoord, auxiliaire et traduction. Au programme dès janvier.</p>
      </div>
      <IrregularDrill />
    </div>
  )
}
