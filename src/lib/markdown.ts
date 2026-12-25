import { marked } from 'marked'

/** Words per minute used for the reading-time estimate shown in the UI. */
const WPM = 200

/** HTML for v-html. Only the owner can write a post, so it is not sanitised. */
export function renderMarkdown(markdown: string): string {
  return marked.parse(markdown, { async: false, gfm: true, breaks: false })
}

/** Minutes, at least one. */
export function readingTime(markdown: string): number {
  const words = markdown
    .replace(/```[\s\S]*?```/g, ' ') // fenced code is not reading prose
    .replace(/`[^`]*`/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.ceil(words / WPM))
}
