export interface FocusTask {
  id: string
  title: string
  done: boolean
  createdAt: number
}

export const TASK_MAX_LENGTH = 120

/** Keeps the localStorage record small. */
export const TASK_MAX_COUNT = 100

export function normalizeTaskTitle(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, TASK_MAX_LENGTH)
}

export function addTask(
  tasks: FocusTask[],
  title: string,
  now: number,
  id: string,
): FocusTask[] {
  const clean = normalizeTaskTitle(title)
  if (!clean || tasks.length >= TASK_MAX_COUNT) return tasks
  return [...tasks, { id, title: clean, done: false, createdAt: now }]
}

export function toggleTask(tasks: FocusTask[], id: string): FocusTask[] {
  return tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task))
}

export function removeTask(tasks: FocusTask[], id: string): FocusTask[] {
  return tasks.filter((task) => task.id !== id)
}

export function clearDoneTasks(tasks: FocusTask[]): FocusTask[] {
  return tasks.filter((task) => !task.done)
}

export function openTaskCount(tasks: FocusTask[]): number {
  return tasks.filter((task) => !task.done).length
}
