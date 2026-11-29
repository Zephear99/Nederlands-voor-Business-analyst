import type { VocabEntry } from '../types'

/** Sous-partie d'un mot : le titre de section du syllabus, ou la page quand le dossier n'a qu'une seule liste. */
export const partOf = (v: VocabEntry) => (!v.theme || v.theme === 'Woordenlijst van het dossier' ? `Woordenschat p. ${v.page}` : v.theme)
