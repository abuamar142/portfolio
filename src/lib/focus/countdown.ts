/**
 * A countdown whose truth is a wall-clock deadline, not a tick counter: hidden
 * tabs throttle intervals and a sleeping laptop stops them, so counting ticks
 * would drift.
 */

export interface Countdown {
  /** Full length of the current run; the progress ring divides by it. */
  durationMs: number
  /** Wall-clock instant this run ends. `null` means paused or never started. */
  endsAt: number | null
  /** Time left while paused. Ignored while running (`endsAt` wins). */
  remainingMs: number
}

export function createCountdown(durationMs: number): Countdown {
  const total = Math.max(0, durationMs)
  return { durationMs: total, endsAt: null, remainingMs: total }
}

/** Milliseconds left at `now`; never negative. */
export function remainingAt(countdown: Countdown, now: number): number {
  if (countdown.endsAt === null) return Math.max(0, countdown.remainingMs)
  return Math.max(0, countdown.endsAt - now)
}

export function isCountdownRunning(countdown: Countdown): boolean {
  return countdown.endsAt !== null
}

/** True when a running countdown has reached zero but has not been reset. */
export function isCountdownFinished(countdown: Countdown, now: number): boolean {
  return countdown.endsAt !== null && remainingAt(countdown, now) === 0
}

/** Start, or restart at full length when the previous run already finished. */
export function startCountdown(countdown: Countdown, now: number): Countdown {
  const { durationMs } = countdown
  const remainingMs = remainingAt(countdown, now) || durationMs
  return { durationMs, endsAt: now + remainingMs, remainingMs }
}

export function pauseCountdown(countdown: Countdown, now: number): Countdown {
  if (countdown.endsAt === null) return countdown
  return {
    durationMs: countdown.durationMs,
    endsAt: null,
    remainingMs: remainingAt(countdown, now),
  }
}

/**
 * Add or remove time mid-run. The duration grows with the remaining time, or
 * the ring would draw more than a full circle.
 */
export function nudgeCountdown(countdown: Countdown, deltaMs: number, now: number): Countdown {
  const remaining = remainingAt(countdown, now) + deltaMs
  if (remaining <= 0) {
    return { durationMs: countdown.durationMs, endsAt: null, remainingMs: 0 }
  }

  return {
    durationMs: Math.max(countdown.durationMs, remaining),
    endsAt: countdown.endsAt === null ? null : now + remaining,
    remainingMs: remaining,
  }
}

/** Elapsed fraction, 0..1. */
export function countdownProgress(countdown: Countdown, now: number): number {
  if (countdown.durationMs <= 0) return 1
  const elapsed = 1 - remainingAt(countdown, now) / countdown.durationMs
  return Math.min(1, Math.max(0, elapsed))
}
