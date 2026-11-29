import type { VocabEntry } from '../types'

// Export / import : CSV-TSV (Quizlet, Anki) et JSON (sauvegarde complète).

const clean = (s: string) => s.replace(/[\t\r\n]+/g, ' ').trim()

export function toQuizlet(vocab: VocabEntry[]): string {
  // Quizlet : « entre terme et définition : tabulation », « entre les cartes : nouvelle ligne »
  return vocab.map((v) => `${clean(v.term + (v.forms ? ' ' + v.forms : ''))}\t${clean(v.fr)}`).join('\n')
}

export function toAnki(vocab: VocabEntry[]): string {
  // Anki : texte séparé par tabulations, 4 champs (Recto, Verso, Exemple, Tags)
  const head = '#separator:tab\n#html:false\n#columns:NL\tFR\tVoorbeeld\tTags\n'
  return head + vocab.map((v) => [v.term + (v.forms ? ' ' + v.forms : ''), v.fr, v.example, `NDLS dossier${v.dossier} ${v.session}`].map(clean).join('\t')).join('\n')
}

export function toCsv(vocab: VocabEntry[]): string {
  const q = (s: string) => `"${(s ?? '').replace(/"/g, '""')}"`
  const rows = [['dossier', 'session', 'theme', 'nl', 'article', 'formes', 'fr', 'exemple', 'collocations', 'synonymes', 'antonymes']]
  for (const v of vocab) rows.push([String(v.dossier), v.session, v.theme, v.term, v.article, v.forms, v.fr, v.example, v.collocations.join(' | '), v.synonyms.join(' | '), v.antonyms.join(' | ')])
  return '﻿' + rows.map((r) => r.map(q).join(';')).join('\n')
}

/** Import de termes perso : une ligne = « nl ; fr ; exemple ; dossier » (séparateur ; , ou tabulation). */
export function parseVocabLines(text: string, defaultDossier: number): VocabEntry[] {
  const out: VocabEntry[] = []
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim() || line.startsWith('#')) continue
    const sep = line.includes('\t') ? '\t' : line.includes(';') ? ';' : ','
    const [nlRaw, fr = '', ex = '', dos = ''] = line.split(sep).map((s) => s.trim().replace(/^"|"$/g, ''))
    if (!nlRaw || nlRaw.toLowerCase() === 'nl') continue
    out.push(makeCustom(nlRaw, fr, ex, Number(dos) || defaultDossier))
  }
  return out
}

export function makeCustom(nl: string, fr: string, example: string, dossier: number): VocabEntry {
  const m = nl.match(/^(de|het)\s+(.*)$/i)
  const article = (m?.[1]?.toLowerCase() ?? '') as VocabEntry['article']
  const paren = nl.indexOf('(')
  const term = (paren > 0 ? nl.slice(0, paren) : nl).trim()
  const forms = paren > 0 ? nl.slice(paren).trim() : ''
  const words = term.split(/\s+/)
  const kind: VocabEntry['kind'] = article ? 'nom' : words.length > 1 ? 'expression' : /en$/.test(term) ? 'verbe' : 'adj./adv.'
  const session: VocabEntry['session'] = [1, 2, 6].includes(dossier) ? 'janvier' : 'juin'
  let cloze: VocabEntry['cloze'] = null
  const bare = term.replace(/^(de|het)\s+/i, '')
  if (example && bare) {
    const re = new RegExp(`(^|[^\\p{L}])(${bare.slice(0, Math.max(4, bare.length - 2)).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\p{L}*)`, 'iu')
    const hit = example.match(re)
    if (hit) cloze = { text: example.replace(hit[2], hit[2][0] + '___'), answer: hit[2] }
  }
  return {
    id: `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    dossier, session, page: 0, theme: 'Mes ajouts', nl, term, article, forms, synonyms: [], antonyms: [], kind, fr, frMain: fr,
    example, cloze, accept: bare.split(/\s+/).filter((w) => w.length > 2), collocations: [], custom: true,
  }
}

/** Téléchargement local ; renvoie false si le navigateur (ou l’hôte) bloque le téléchargement. */
export function download(name: string, text: string, mime = 'text/plain'): boolean {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: mime + ';charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = name
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 2000)
    return true
  } catch {
    return false
  }
}

export async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
