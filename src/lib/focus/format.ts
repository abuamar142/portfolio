import { dateLocaleFor } from '@/lib/formatDate'

function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

/** `MM:SS`, or `H:MM:SS` from an hour up. Truncates: 900 ms left reads `00:00`. */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) return `${hours}:${pad2(minutes)}:${pad2(seconds)}`
  return `${pad2(minutes)}:${pad2(seconds)}`
}

/** `formatDuration` plus hundredths. */
export function formatStopwatch(ms: number): string {
  return `${formatDuration(ms)}.${pad2(Math.floor((ms % 1000) / 10))}`
}

/** Parse `mm`, `mm:ss` or `h:mm:ss` into milliseconds; `null` when unusable. */
export function parseDurationInput(raw: string): number | null {
  const parts = raw.trim().split(':')
  if (parts.length > 3 || parts.some((part) => !/^\d+$/.test(part))) return null

  const numbers = parts.map(Number)
  const withHours = numbers.length === 3
  // A bare number is minutes: "5" is the five-minute timer, not five seconds.
  const [hours, minutes, seconds = 0] = withHours ? numbers : [0, ...numbers]
  // Without an hours part the minutes may pass 59: "90" is a common timer.
  if ((withHours && minutes > 59) || seconds > 59) return null

  const total = hours * 3_600_000 + minutes * 60_000 + seconds * 1000
  return total > 0 ? total : null
}

interface ClockParts {
  /** `HH:MM` in the chosen zone. */
  time: string
  /** `SS`, kept separate so the ticking digits can be styled apart. */
  seconds: string
  /** `AM`/`PM`, or empty in 24-hour mode. */
  meridiem: string
  /** Long weekday + date line under the clock. */
  date: string
}

/** Split the wall clock into the pieces the face renders. */
export function clockParts(
  at: number,
  options: { locale: string; hour12: boolean; timeZone?: string },
): ClockParts {
  const tag = dateLocaleFor(options.locale)
  const { timeZone } = options

  const timeParts = new Intl.DateTimeFormat(tag, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    // Not `hour12: false`: older Chrome shows midnight as 24:00 with it.
    hourCycle: options.hour12 ? 'h12' : 'h23',
    timeZone,
  }).formatToParts(at)

  const pick = (type: Intl.DateTimeFormatPartTypes): string =>
    timeParts.find((part) => part.type === type)?.value ?? ''

  return {
    time: `${pick('hour')}:${pick('minute')}`,
    seconds: pick('second'),
    meridiem: pick('dayPeriod'),
    date: new Intl.DateTimeFormat(tag, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone,
    }).format(at),
  }
}

/** `GMT+7` style offset of a zone, for the zone selector. */
export function zoneOffsetLabel(at: number, timeZone: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'shortOffset',
    }).formatToParts(at)
    return parts.find((part) => part.type === 'timeZoneName')?.value ?? ''
  } catch {
    // Browsers before 2022 do not know `shortOffset`.
    return ''
  }
}
