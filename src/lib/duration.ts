import { dateLocaleFor } from './formatDate'

/**
 * "05/2026 - Present" as "Mei 2026 – Sekarang". Durations are stored as one
 * text for both languages, with the open end written either way ("Present",
 * "Saat ini"); one without months ("2021 - 2025") keeps its years.
 */
export function formatDuration(duration: string, locale: string): string {
  return duration
    .replace(/(\d{2})\/(\d{4})/g, (_, month, year) =>
      new Date(Date.UTC(Number(year), Number(month) - 1)).toLocaleDateString(
        dateLocaleFor(locale),
        { month: 'short', year: 'numeric', timeZone: 'UTC' },
      ),
    )
    .replace(/\b(?:present|saat ini|sekarang)\b/i, locale === 'en' ? 'Present' : 'Sekarang')
    .replace(' - ', ' – ')
}
