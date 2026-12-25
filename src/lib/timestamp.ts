/** Unix timestamp <-> date conversion. */

export type TimestampUnit = 'auto' | 'seconds' | 'milliseconds'

type ParseResult =
  | { ok: true; date: Date; unit: 'seconds' | 'milliseconds' }
  | { ok: false; error: string }

/** `auto` reads a number from here up as milliseconds. */
const MS_THRESHOLD = 1e11

const NUMERIC_RE = /^-?\d{1,16}(?:\.\d+)?$/

/** Parse a bare unix timestamp or a date string. */
export function parseTimestamp(input: string, unit: TimestampUnit = 'auto'): ParseResult {
  const text = input.trim()
  if (!text) return { ok: false, error: 'Enter a timestamp or a date' }

  if (NUMERIC_RE.test(text)) {
    const value = Number(text)
    const resolved =
      unit === 'auto' ? (Math.abs(value) >= MS_THRESHOLD ? 'milliseconds' : 'seconds') : unit

    const date = new Date(resolved === 'seconds' ? value * 1000 : value)
    if (Number.isNaN(date.getTime())) return { ok: false, error: 'This is not a valid date' }
    return { ok: true, date, unit: resolved }
  }

  const date = new Date(text)
  if (Number.isNaN(date.getTime())) {
    return { ok: false, error: 'This is not a date this browser understands' }
  }
  return { ok: true, date, unit: 'milliseconds' }
}

/**
 * `YYYY-MM-DD HH:mm:ss` in the given offset. Not Intl: a tool's output must not
 * change with the browser language.
 */
export function formatInOffset(date: Date, offsetMinutes: number): string {
  const shifted = new Date(date.getTime() + offsetMinutes * 60_000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}` +
    ` ${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}:${pad(shifted.getUTCSeconds())}`
  )
}

/** "+07:00" / "-03:30" */
export function formatOffset(offsetMinutes: number): string {
  const sign = offsetMinutes < 0 ? '-' : '+'
  const abs = Math.abs(offsetMinutes)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`
}

export interface DateTimeParts {
  iso: string
  utc: string
  local: string
  offset: string
  unixSeconds: number
  unixMilliseconds: number
  /** Distance from now in the given locale, e.g. "3 days ago". */
  relative: string
}

/** Everything the page shows, derived once so the rows cannot disagree. */
export function describeDate(date: Date, now: Date, locale: string): DateTimeParts {
  const ms = date.getTime()
  // Minutes east of UTC on that date, so daylight saving is right.
  const offset = -date.getTimezoneOffset()

  return {
    iso: date.toISOString(),
    utc: formatInOffset(date, 0),
    local: formatInOffset(date, offset),
    offset: formatOffset(offset),
    unixSeconds: Math.floor(ms / 1000),
    unixMilliseconds: ms,
    relative: relativeLabel(ms - now.getTime(), locale),
  }
}

function relativeLabel(diffMs: number, locale: string): string {
  const absMinutes = Math.floor(Math.abs(diffMs) / 60_000)
  if (absMinutes < 1) {
    return new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(0, 'second')
  }
  const format = new Intl.RelativeTimeFormat(locale)
  const unit = (n: number, name: Intl.RelativeTimeFormatUnit) =>
    format.format(diffMs < 0 ? -n : n, name)
  if (absMinutes < 60) return unit(absMinutes, 'minute')
  const absHours = Math.floor(absMinutes / 60)
  if (absHours < 24) return unit(absHours, 'hour')
  const absDays = Math.floor(absHours / 24)
  if (absDays < 30) return unit(absDays, 'day')
  const months = Math.floor(absDays / 30)
  if (months < 12) return unit(months, 'month')
  return unit(Math.floor(months / 12), 'year')
}
