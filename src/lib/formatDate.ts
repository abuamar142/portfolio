/** Map an app locale (`id`/`en`) to a BCP-47 tag. */
export function dateLocaleFor(locale: string): string {
  return locale === 'en' ? 'en-US' : 'id-ID'
}

/** `25 September 2026` */
export function formatDateLong(value: string | null | undefined, locale: string): string {
  return formatDate(value, locale, { day: 'numeric', month: 'long', year: 'numeric' })
}

/** `25 Sep 2026` */
export function formatDateShort(value: string | null | undefined, locale: string): string {
  return formatDate(value, locale, { day: 'numeric', month: 'short', year: 'numeric' })
}

/** `September 2026`, from YYYY-MM */
export function formatMonth(month: string, locale: string): string {
  return formatDate(`${month}-01`, locale, { month: 'long', year: 'numeric' })
}

/** Today as YYYY-MM-DD in the viewer's time zone, the format of `<input type="date">`. */
export function localDay(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

function formatDate(
  value: string | null | undefined,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string {
  if (!value) return ''
  // A date without a time means midnight UTC. In local time that is the day
  // before for everyone west of it.
  const timeZone = DATE_ONLY.test(value) ? 'UTC' : undefined
  try {
    return new Intl.DateTimeFormat(dateLocaleFor(locale), { ...options, timeZone }).format(
      new Date(value),
    )
  } catch {
    // Unparseable input: show it verbatim rather than "Invalid Date".
    return value
  }
}
