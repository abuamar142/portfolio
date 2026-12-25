const MIN_TARGET = 5

/**
 * Words needed to win, for the lobby preview. Copies the rule of the game
 * service (TestTargetFor in internal/game/room_test.go); the two must agree.
 */
export function resolveTarget(explicit: number, players: number): number {
  if (explicit > 0) return explicit
  return Math.max(MIN_TARGET, players * 2)
}
