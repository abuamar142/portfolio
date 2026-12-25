import type { Education, Experience, Portfolio, Skill } from '../../src/types/portfolio'
import {
  CERTIFICATES,
  ENGLISH,
  JOBS,
  LABELS,
  OPEN_SOURCE,
  PROJECTS,
  type Entry,
  type Lang,
} from './copy'

const LOCALE: Record<Lang, string> = { en: 'en-US', id: 'id-ID' }

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

const bareUrl = (url: string) => url.replace(/^https?:\/\/(?:www\.)?/, '').replace(/\/$/, '')

const link = (href: string, text = bareUrl(href)) => `<a href="${esc(href)}">${esc(text)}</a>`

function monthYear(year: number, month: number, lang: Lang): string {
  return new Date(Date.UTC(year, month - 1)).toLocaleDateString(LOCALE[lang], {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

/** "05/2026 - Present" and "2021 - Saat ini", as the data writes them. */
function period(duration: string, lang: Lang): string {
  return duration
    .replace(/(\d{2})\/(\d{4})/g, (_, month, year) => monthYear(Number(year), Number(month), lang))
    .replace(/\b(?:present|saat ini|sekarang)\b/i, LABELS.present[lang])
    .replace(' - ', ' – ')
}

/** Sortable start: year first, then month when there is one. */
function startOf(duration: string): number {
  const [, month = '0', year = '0'] = /(?:(\d{2})\/)?(\d{4})/.exec(duration) ?? []
  return Number(year) * 100 + Number(month)
}

/** Two rows for the same study (an open and a closed period) print once. */
function uniqueEducation(education: Education[]): Education[] {
  const key = (e: Education) => [e.institution, e.degree, e.field].join('|')
  return education.filter((e, i) => education.findIndex((other) => key(other) === key(e)) === i)
}

const section = (title: string, body: string) => (body ? `<h2>${esc(title)}</h2>${body}` : '')

const row = (left: string, right: string) =>
  `<div class="row"><div>${left}</div><div class="side">${right}</div></div>`

/**
 * Single-column CV that applicant-tracking systems can read: real text, plain
 * headings (no letter spacing, which they read as separate letters), no
 * external assets. `scale` shrinks the type when the content grows.
 */
export function renderCvHtml(data: Portfolio, lang: Lang, scale: number): string {
  const pi = data.personalInfo
  const t = (text: string) => (lang === 'en' ? (ENGLISH[text] ?? text) : text)
  const label = (key: keyof typeof LABELS) => LABELS[key][lang]

  const contacts = [
    [link(`mailto:${pi.email}`, pi.email), esc(pi.phone ?? ''), esc(t(pi.location ?? ''))],
    [pi.website, pi.github, pi.linkedin].map((url) => (url ? link(url) : '')),
  ].map((line) => line.filter(Boolean).join(' · '))

  const job = (e: Experience) => {
    const copy = JOBS[`${e.company} | ${e.position}`]
    if (!copy) console.warn(`CV: no copy for "${e.company} | ${e.position}", printing the data`)
    const position = copy?.position[lang] ?? e.position
    const points = copy?.points.map((point) => point[lang]) ?? e.description.slice(0, 3)
    const technologies = copy?.technologies ?? e.technologies ?? []
    return `<section>
      ${row(`<strong>${esc(position)}</strong>, ${esc(e.company)}`, esc(period(e.duration, lang)))}
      <ul>${points.map((point) => `<li>${esc(point)}</li>`).join('')}</ul>
      ${technologies.length ? `<p class="tech">${esc(technologies.join(', '))}</p>` : ''}
    </section>`
  }

  const entry = (e: Entry) => `<section>
      ${row(`<strong>${esc(e.name[lang])}</strong>`, e.url ? link(e.url) : '')}
      <p>${esc(e.text[lang])}</p>
      ${e.technologies ? `<p class="tech">${esc(e.technologies.join(', '))}</p>` : ''}
    </section>`

  const contribution = (e: Entry) =>
    `<li><strong>${link(e.url, e.name[lang])}</strong>: ${esc(e.text[lang])}</li>`

  const study = (e: Education) => {
    // The field also carries notes such as "Lulus 2 tahun"; only a number is a GPA.
    const gpa = Number(e.gpa || NaN).toLocaleString(LOCALE[lang], { minimumFractionDigits: 2 })
    const grade = /^\d/.test(e.gpa ?? '') ? `${label('gpa')} ${gpa}` : t(e.gpa ?? '')
    const details = [t(e.degree), t(e.field), grade].filter(Boolean).join(', ')
    return `<section>
      ${row(`<strong>${esc(e.institution)}</strong>`, esc(period(e.duration, lang)))}
      <p>${esc(details)}</p>
    </section>`
  }

  const certificates = Object.entries(CERTIFICATES).flatMap(([title, text]) => {
    const found = data.achievements.find((a) => a.title === title)
    if (!found) return []
    // "Dicoding | Bangkit collaborates with ...": the issuer comes first.
    const issuer = found.organizer.split(/[|,]/)[0]!.trim()
    return `<li><strong>${esc(text[lang])}</strong>, ${esc(issuer)}, ${found.date.slice(0, 4)}</li>`
  })

  const skillRow = (category: Skill['category'], name: string) => {
    const names = data.skills.filter((s) => s.category === category).map((s) => s.name)
    return names.length ? `<p><strong>${name}:</strong> ${esc(names.join(', '))}</p>` : ''
  }

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8" />
<title>${esc(pi.fullname)} | CV</title>
<style>
  @page { size: A4; margin: 14mm 16mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font: ${9.75 * scale}pt/1.42 'Liberation Sans', Arial, Helvetica, sans-serif; color: #1c2422; }
  a { color: inherit; text-decoration: none; }
  h1 { font: 400 2.3em/1.1 'Liberation Serif', Georgia, serif; }
  .title { font-size: 1.1em; color: #b8442a; margin-top: 0.2em; }
  .contacts { font-size: 0.92em; color: #39443f; margin-top: 0.5em; }
  h2 { font-size: 1.1em; color: #b8442a; border-bottom: 0.75pt solid #aab8b1; margin: 1.3em 0 0.6em; padding-bottom: 0.2em; break-after: avoid; }
  section { margin-bottom: 0.7em; break-inside: avoid; }
  .row { display: flex; justify-content: space-between; gap: 1.5em; align-items: baseline; }
  .side { color: #4e5a56; font-size: 0.92em; white-space: nowrap; }
  ul { margin: 0.2em 0 0 1.2em; }
  li { margin-bottom: 0.15em; }
  .tech { color: #4e5a56; font-size: 0.92em; }
  .more { margin-top: 0.3em; color: #4e5a56; }
</style>
</head>
<body>
  <header>
    <h1>${esc(pi.fullname)}</h1>
    <p class="title">${esc(pi.title)}</p>
    <p class="contacts">${contacts.join('<br />')}</p>
  </header>
  ${section(label('summary'), `<p>${esc((lang === 'en' ? pi.bio_en : pi.bio_id) ?? '')}</p>`)}
  ${section(
    label('experience'),
    [...data.experiences]
      .sort((a, b) => startOf(b.duration) - startOf(a.duration))
      .map(job)
      .join(''),
  )}
  ${section(label('projects'), PROJECTS.map(entry).join(''))}
  ${section(label('openSource'), `<ul>${OPEN_SOURCE.map(contribution).join('')}</ul>`)}
  ${section(
    label('skills'),
    skillRow('mobile', 'Mobile') +
      skillRow('web', 'Web') +
      skillRow('backend', 'Backend') +
      skillRow('tools', 'Tools'),
  )}
  ${section(label('education'), uniqueEducation(data.education).map(study).join(''))}
  ${section(
    label('certificates'),
    `<ul>${certificates.join('')}</ul>
    <p class="more">${esc(label('allCertificates'))}: ${link('https://abuamar.online/#achievements')}</p>`,
  )}
</body>
</html>`
}
