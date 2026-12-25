/**
 * Contribution descriptions end with their evidence: a pull request, an issue,
 * a release, each on a line of its own. Printed raw, those URLs wrap over
 * several lines on a phone, so they are lifted out and shown as named links.
 * A URL inside a sentence stays where it is, because removing it would break
 * the sentence.
 */
export type ContributionLinkKind = 'pull' | 'pulls' | 'issue' | 'release' | 'code' | 'other'

export interface ContributionLink {
  href: string
  kind: ContributionLinkKind
}

/** A whole line holding one URL, optionally introduced as "Label: URL". */
const LINK_LINE = /^\s*(?:[^:\n]{1,40}:\s+)?(https?:\/\/[^\s<>"']+)\s*$/

function linkKind(href: string): ContributionLinkKind {
  let url: URL
  try {
    url = new URL(href)
  } catch {
    return 'other'
  }
  if (/\/(?:pull|merge_requests)\/\d+/.test(url.pathname)) return 'pull'
  if (/\/pulls\/?$/.test(url.pathname)) return 'pulls'
  if (/\/issues\/\d+/.test(url.pathname)) return 'issue'
  if (/\/releases(?:\/|$)/.test(url.pathname)) return 'release'
  if (url.hostname === 'github.com' || url.hostname.startsWith('gitlab.')) return 'code'
  return 'other'
}

export function splitContributionLinks(description: string): {
  prose: string
  links: ContributionLink[]
} {
  const prose: string[] = []
  const links: ContributionLink[] = []

  for (const line of description.split('\n')) {
    const href = LINK_LINE.exec(line)?.[1]
    if (href) links.push({ href, kind: linkKind(href) })
    else prose.push(line)
  }

  return { prose: prose.join('\n').trim(), links }
}
