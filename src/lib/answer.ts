// Comparaison de réponses : normalisation, tolérance aux fautes mineures, gestion des articles de/het.

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’‘`´]/g, "'")
    .replace(/[.,!?;:"«»()…]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0
  const m = a.length, n = b.length
  if (!m) return n
  if (!n) return m
  let prev = Array.from({ length: n + 1 }, (_, i) => i)
  for (let i = 1; i <= m; i++) {
    const cur = [i]
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    prev = cur
  }
  return prev[n]
}

export type Verdict = 'exact' | 'close' | 'wrong'

/** tolerant = vocabulaire (fautes de frappe tolérées) ; strict = grammaire (seuls casse, accents et ponctuation sont ignorés). */
export function check(input: string, accepted: string[], tolerant: boolean): { verdict: Verdict; best: string } {
  const ni = normalize(input)
  if (!ni) return { verdict: 'wrong', best: accepted[0] ?? '' }
  let best = accepted[0] ?? ''
  let bestD = Infinity
  for (const a of accepted) {
    const na = normalize(a)
    if (na === ni) return { verdict: 'exact', best: a }
    const d = levenshtein(ni, na)
    if (d < bestD) { bestD = d; best = a }
  }
  if (tolerant) {
    const len = normalize(best).length
    const allowed = len >= 10 ? 2 : len >= 5 ? 1 : 0
    if (bestD <= allowed) return { verdict: 'close', best }
  }
  return { verdict: 'wrong', best }
}

const ART = /^(de|het|de\/het|het\/de)\s+/

/** Vérifie un nom avec son article. Renvoie aussi un diagnostic précis pour l’article. */
export function checkNoun(input: string, term: string, article: string, synonyms: string[], requireArticle: boolean) {
  const ni = normalize(input)
  const inArt = ni.match(ART)?.[1] ?? ''
  const inWord = ni.replace(ART, '')
  const word = normalize(term).replace(ART, '')
  const synWords = synonyms.map((s) => normalize(s.replace(/\(.*?\)/g, '')).replace(ART, '')).filter(Boolean)
  const res = check(inWord, [word, ...synWords], true)
  if (res.verdict === 'wrong') return { verdict: 'wrong' as Verdict, note: '' }
  const okArticles = article.split('/').filter(Boolean)
  if (!inArt) {
    if (requireArticle && okArticles.length) return { verdict: 'close' as Verdict, note: `Article manquant : c’est « ${article} ${word} ».` }
    return { verdict: res.verdict, note: '' }
  }
  if (okArticles.length && !okArticles.includes(inArt)) return { verdict: 'wrong' as Verdict, note: `Mauvais article : on dit « ${article} ${word} ».`, articleError: true }
  return { verdict: res.verdict, note: res.verdict === 'close' ? 'Presque : attention à l’orthographe.' : '' }
}

export function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
