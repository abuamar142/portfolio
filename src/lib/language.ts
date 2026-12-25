// index.html reads the same key before the first paint.
const STORAGE_KEY = 'portfolio-language'

export const LANGUAGES = ['id', 'en'] as const
type Language = (typeof LANGUAGES)[number]

/** Indonesian unless the visitor chose English; also while prerendering. */
export function savedLanguage(): Language {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'id'
  } catch {
    return 'id'
  }
}

export function saveLanguage(language: Language) {
  try {
    localStorage.setItem(STORAGE_KEY, language)
  } catch {
    // Storage can be blocked; the choice then lasts for this visit.
  }
}
