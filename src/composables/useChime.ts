/**
 * The end-of-phase sound, synthesised so it needs no request and works offline.
 *
 * Notes are scheduled on the Web Audio clock: hidden tabs throttle `setTimeout`
 * to about one callback a minute, which would announce a pomodoro late.
 */

type ChimeKind = 'done' | 'phase'

interface Note {
  /** Seconds from the start of the pattern. */
  at: number
  /** Hz. */
  frequency: number
  duration: number
}

const PATTERNS: Record<ChimeKind, Note[]> = {
  done: [
    { at: 0, frequency: 880, duration: 0.14 },
    { at: 0.2, frequency: 1174.7, duration: 0.14 },
    { at: 0.4, frequency: 1568, duration: 0.22 },
  ],
  phase: [
    { at: 0, frequency: 660, duration: 0.12 },
    { at: 0.16, frequency: 990, duration: 0.16 },
  ],
}

let context: AudioContext | null = null
let scheduled: OscillatorNode[] = []
let fallbackTimer: number | undefined
/** The run to announce, kept so it can be re-armed once audio unlocks. */
let pending: { endsAt: number; kind: ChimeKind } | null = null

/** Safari before 14.1 exposes only the prefixed constructor. */
interface LegacyAudioWindow extends Window {
  webkitAudioContext?: typeof AudioContext
}

function audioContext(): AudioContext | null {
  if (context) return context

  const Ctor = window.AudioContext ?? (window as LegacyAudioWindow).webkitAudioContext
  if (!Ctor) return null

  try {
    context = new Ctor()
  } catch {
    context = null
  }
  return context
}

/**
 * Call from a gesture so the context is allowed to make sound.
 *
 * Until then it is suspended and its clock stands still, so a run restored on
 * page load waits on a JS timer and moves to the audio clock here.
 */
export function primeChime(): void {
  const ctx = audioContext()
  if (!ctx || ctx.state === 'running') return
  void ctx.resume().then(() => {
    if (scheduled.length > 0 || !pending) return
    disarm()
    arm()
  })
}

function play(kind: ChimeKind, delaySeconds = 0): void {
  const ctx = audioContext()
  // Notes on a suspended clock would sound at the next click, however late.
  if (ctx?.state !== 'running') return

  const start = ctx.currentTime + delaySeconds
  for (const note of PATTERNS[kind]) {
    const oscillator = ctx.createOscillator()
    const gain = ctx.createGain()

    oscillator.type = 'sine'
    oscillator.frequency.value = note.frequency

    // Short attack and exponential decay: a square-edged beep clicks.
    const begins = start + note.at
    gain.gain.setValueAtTime(0.0001, begins)
    gain.gain.exponentialRampToValueAtTime(0.25, begins + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, begins + note.duration)

    oscillator.connect(gain).connect(ctx.destination)
    oscillator.start(begins)
    oscillator.stop(begins + note.duration + 0.02)
    scheduled.push(oscillator)
  }
}

/** Stop whatever is armed; `pending` is left alone. */
function disarm(): void {
  window.clearTimeout(fallbackTimer)
  // A pattern that is due plays to its end: the session notices a finished run
  // up to a tick late, and would cut the sound off after the first note.
  if (pending && pending.endsAt > Date.now()) {
    for (const oscillator of scheduled) oscillator.stop()
  }
  scheduled = []
}

function arm(): void {
  if (!pending) return
  const { endsAt, kind } = pending
  const delayMs = Math.max(0, endsAt - Date.now())

  if (audioContext()?.state === 'running') {
    play(kind, delayMs / 1000)
    return
  }

  fallbackTimer = window.setTimeout(() => {
    pending = null
    play(kind)
  }, delayMs)
}

/** Announce a run that ends at wall-clock time `endsAt`. Replaces any previous one. */
export function scheduleChime(endsAt: number, kind: ChimeKind): void {
  disarm()
  pending = { endsAt, kind }
  arm()
}

export function cancelChime(): void {
  disarm()
  pending = null
}
