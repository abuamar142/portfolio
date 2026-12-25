/**
 * The focus session of this tab. Module scope on purpose: a running phase and
 * its chime must survive navigating to another page.
 *
 * `initFocusSession` is called from the page's `onMounted`, never at import
 * time, because the pages are prerendered in Node.
 */

import { reactive, ref } from 'vue'
import {
  createCountdown,
  isCountdownFinished,
  isCountdownRunning,
  nudgeCountdown,
  pauseCountdown,
  startCountdown,
} from '@/lib/focus/countdown'
import {
  completePhase,
  clampConfig,
  pausePomodoro,
  phaseDuration,
  resetPomodoro,
  skipPhase,
  startPomodoro,
  bumpDaily,
  type PomodoroConfig,
} from '@/lib/focus/pomodoro'
import {
  createStopwatch,
  lapStopwatch,
  pauseStopwatch,
  startStopwatch,
} from '@/lib/focus/stopwatch'
import {
  addTask,
  clearDoneTasks,
  removeTask,
  toggleTask,
} from '@/lib/focus/tasks'
import {
  FOCUS_STORAGE_KEY,
  type ClockPrefs,
  type FocusMode,
  type FocusSnapshot,
  emptySnapshot,
  parseSnapshot,
} from '@/lib/focus/store'
import { cancelChime, primeChime, scheduleChime } from '@/composables/useChime'
import { requestNotifyPermission } from '@/lib/focus/notify'
import { uuidV4 } from '@/lib/uuid'

/** Ticks repaint only; every number is derived from `now` and a deadline. */
const TICK_MS = 250

const snapshot = reactive<FocusSnapshot>(emptySnapshot())

/** Wall-clock reading that drives the display. `0` until the page mounts. */
const now = ref(0)

/** Set when a run ends; cleared by the next action, so the same notice can fire again. */
const noticeKey = ref<string | null>(null)

let started = false

function persist(): void {
  // Also in memory: a tab that looks older than its own record would adopt it back.
  snapshot.updatedAt = Date.now()
  try {
    window.localStorage.setItem(FOCUS_STORAGE_KEY, JSON.stringify(snapshot))
  } catch {
    // Private mode or a full quota: the session still works in memory.
  }
}

/** Arm the chime for whichever run ends first; the other follows when that one completes. */
function syncChime(): void {
  const timerEnd = snapshot.timer.endsAt ?? Infinity
  const phaseEnd = snapshot.pomodoro.countdown.endsAt ?? Infinity

  if (phaseEnd < timerEnd) scheduleChime(phaseEnd, 'phase')
  else if (timerEnd < Infinity) scheduleChime(timerEnd, 'done')
  else cancelChime()
}

function finishTimer(endedAt: number, announce: boolean): void {
  if (!isCountdownFinished(snapshot.timer, endedAt)) return
  snapshot.timer = pauseCountdown(snapshot.timer, endedAt)
  noticeKey.value = 'focus.notice.timerEnded'
  if (announce) syncChime()
  persist()
}

function finishPomodoroPhase(endedAt: number, announce: boolean): void {
  if (!isCountdownFinished(snapshot.pomodoro.countdown, endedAt)) return

  const wasFocus = snapshot.pomodoro.phase === 'focus'
  const autoStart = snapshot.pomodoro.autoStart

  // On restore, never cascade: the visitor may have been away for an hour, and
  // counting phases they never sat through would be a lie.
  snapshot.pomodoro = {
    ...completePhase(
      { ...snapshot.pomodoro, autoStart: autoStart && announce },
      snapshot.config,
      endedAt,
    ),
    autoStart,
  }
  if (wasFocus) snapshot.daily = bumpDaily(snapshot.daily, endedAt)

  noticeKey.value = wasFocus ? 'focus.notice.focusEnded' : 'focus.notice.breakEnded'
  if (announce) syncChime()
  persist()
}

function readSaved(): string | null {
  try {
    return window.localStorage.getItem(FOCUS_STORAGE_KEY)
  } catch {
    return null
  }
}

/** Restore what the last visit left behind, including a run that expired. */
function restore(): void {
  const at = Date.now()
  const saved = parseSnapshot(readSaved(), at)
  if (saved) Object.assign(snapshot, saved)

  // Silent: a sound from a session abandoned hours ago is startling, and the
  // notice already explains what happened.
  finishTimer(at, false)
  finishPomodoroPhase(at, false)
}

function tick(): void {
  now.value = Date.now()
  finishTimer(now.value, true)
  finishPomodoroPhase(now.value, true)
}

/** Idempotent; safe to call from every mount of the page. */
export function initFocusSession(): void {
  if (started) return
  started = true

  restore()
  now.value = Date.now()

  // Runs for the tab's lifetime, like the session itself.
  window.setInterval(tick, TICK_MS)

  // A hidden tab is throttled; catch up the instant it is looked at again.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') tick()
  })

  // Two tabs share one session; the newest write wins.
  window.addEventListener('storage', (event) => {
    if (event.key !== FOCUS_STORAGE_KEY) return
    const incoming = parseSnapshot(event.newValue, Date.now())
    if (!incoming || incoming.updatedAt <= snapshot.updatedAt) return
    Object.assign(snapshot, incoming)
    // The other tab may have paused the run this one would announce.
    syncChime()
  })

  // A restored timer is armed before the visitor has touched anything, when
  // browsers do not allow sound yet.
  const unlock = { once: true, capture: true } as const
  window.addEventListener('pointerdown', primeChime, unlock)
  window.addEventListener('keydown', primeChime, unlock)

  syncChime()
}

/** Save an action that may change when a run ends. */
function commit(): void {
  noticeKey.value = null
  persist()
  syncChime()
}

export const focusSession = {
  snapshot,
  now,
  noticeKey,

  dismissNotice(): void {
    noticeKey.value = null
  },

  setMode(mode: FocusMode): void {
    snapshot.mode = mode
    persist()
  },

  setClockPrefs(patch: Partial<ClockPrefs>): void {
    snapshot.clock = { ...snapshot.clock, ...patch }
    persist()
  },

  /** Always restarts: the elapsed part of the old length means nothing in the new one. */
  setTimerDuration(durationMs: number): void {
    snapshot.timer = createCountdown(durationMs)
    commit()
  },

  startTimer(): void {
    // Inside the click, so the permission prompt is allowed to appear.
    requestNotifyPermission()
    snapshot.timer = startCountdown(snapshot.timer, Date.now())
    commit()
  },

  pauseTimer(): void {
    snapshot.timer = pauseCountdown(snapshot.timer, Date.now())
    commit()
  },

  resetTimer(): void {
    snapshot.timer = createCountdown(snapshot.timer.durationMs)
    commit()
  },

  nudgeTimer(deltaMs: number): void {
    snapshot.timer = nudgeCountdown(snapshot.timer, deltaMs, Date.now())
    commit()
  },

  startWatch(): void {
    snapshot.stopwatch = startStopwatch(snapshot.stopwatch, Date.now())
    persist()
  },

  pauseWatch(): void {
    snapshot.stopwatch = pauseStopwatch(snapshot.stopwatch, Date.now())
    persist()
  },

  lapWatch(): void {
    snapshot.stopwatch = lapStopwatch(snapshot.stopwatch, Date.now())
    persist()
  },

  resetWatch(): void {
    snapshot.stopwatch = createStopwatch()
    persist()
  },

  startPomodoro(): void {
    requestNotifyPermission()
    snapshot.pomodoro = startPomodoro(snapshot.pomodoro, Date.now())
    commit()
  },

  pausePomodoro(): void {
    snapshot.pomodoro = pausePomodoro(snapshot.pomodoro, Date.now())
    commit()
  },

  skipPomodoroPhase(): void {
    snapshot.pomodoro = skipPhase(snapshot.pomodoro, snapshot.config, Date.now())
    commit()
  },

  resetPomodoroRun(): void {
    snapshot.pomodoro = resetPomodoro(snapshot.pomodoro, snapshot.config)
    commit()
  },

  setPomodoroConfig(patch: Partial<PomodoroConfig>): void {
    snapshot.config = clampConfig({ ...snapshot.config, ...patch })

    // A new length applies to a phase that is not running; a live one keeps its
    // deadline, so the minutes already sat through are not lost.
    const { countdown, phase } = snapshot.pomodoro
    const durationMs = phaseDuration(snapshot.config, phase)
    if (!isCountdownRunning(countdown) && countdown.durationMs !== durationMs) {
      snapshot.pomodoro = { ...snapshot.pomodoro, countdown: createCountdown(durationMs) }
    }
    commit()
  },

  setPomodoroAutoStart(autoStart: boolean): void {
    snapshot.pomodoro = { ...snapshot.pomodoro, autoStart }
    persist()
  },

  addTask(title: string): void {
    snapshot.tasks = addTask(snapshot.tasks, title, Date.now(), uuidV4())
    persist()
  },

  toggleTask(id: string): void {
    snapshot.tasks = toggleTask(snapshot.tasks, id)
    persist()
  },

  removeTask(id: string): void {
    snapshot.tasks = removeTask(snapshot.tasks, id)
    persist()
  },

  clearDoneTasks(): void {
    snapshot.tasks = clearDoneTasks(snapshot.tasks)
    persist()
  },
}
