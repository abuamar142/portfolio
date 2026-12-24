/**
 * Durations are stored as one free-text string for both languages, and the
 * open end is written either way ("05/2026 - Present", "2021 - Saat ini").
 * Swap it for the active locale's wording.
 */
export function localizeDuration(duration: string, presentLabel: string): string {
  return duration.replace(/\b(?:present|saat ini|sekarang)\b/i, presentLabel)
}
