import type { Portfolio } from '../types/portfolio'

/** The item in the visitor's language. Fields without English text stay Indonesian. */
export function localize<T extends { en?: object }>(item: T, locale: string): T {
  return locale === 'en' ? { ...item, ...item.en } : item
}

export function localizePortfolio(portfolio: Portfolio, locale: string): Portfolio {
  const all = <T extends { en?: object }>(items: T[]) => items.map((item) => localize(item, locale))
  return {
    ...portfolio,
    personalInfo: localize(portfolio.personalInfo, locale),
    experiences: all(portfolio.experiences),
    projects: all(portfolio.projects),
    education: all(portfolio.education),
    achievements: all(portfolio.achievements),
  }
}
