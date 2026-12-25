/** Command mode for the palette: `>` starts an action instead of a search. */

type CommandId = 'theme-dark' | 'theme-light' | 'theme-system' | 'lang-id' | 'lang-en'

export interface CommandDef {
  id: CommandId
  label: string
  /** Secondary line explaining the effect. */
  hint: string
  /** Lowercase words that select this command, matched by prefix. */
  keywords: string[]
}

const COMMANDS: CommandDef[] = [
  {
    id: 'theme-dark',
    label: 'Dark',
    hint: 'Switch the theme to dark',
    keywords: ['dark', 'gelap', 'malam', 'theme dark', 'tema gelap'],
  },
  {
    id: 'theme-light',
    label: 'Light',
    hint: 'Switch the theme to light',
    keywords: ['light', 'terang', 'siang', 'theme light', 'tema terang'],
  },
  {
    id: 'theme-system',
    label: 'System',
    hint: 'Follow the operating system theme',
    keywords: ['system', 'sistem', 'auto', 'otomatis', 'os'],
  },
  {
    id: 'lang-id',
    label: 'Bahasa Indonesia',
    hint: 'Ganti bahasa ke Indonesia',
    keywords: ['id', 'indonesia', 'bahasa', 'ind', 'lang id'],
  },
  {
    id: 'lang-en',
    label: 'English',
    hint: 'Switch the language to English',
    keywords: ['en', 'english', 'inggris', 'lang en'],
  },
]

export function isCommandQuery(query: string): boolean {
  return query.trimStart().startsWith('>')
}

/** Everything after the `>`, trimmed. */
export function commandText(query: string): string {
  return query.trimStart().replace(/^>\s*/, '').trim()
}

/** Commands with a keyword that starts with the typed text; all of them for no text. */
export function matchCommands(text: string): CommandDef[] {
  const needle = text.trim().toLowerCase()
  if (!needle) return COMMANDS
  return COMMANDS.filter((command) =>
    command.keywords.some((keyword) => keyword.startsWith(needle)),
  )
}
