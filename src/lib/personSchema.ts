import type { Portfolio } from '../types/portfolio'
import { SITE_URL } from '../site'
import { ONGOING } from './duration'

/** Schema.org data about the owner, from the portfolio data so that it never lags behind the page. */
export function personSchema({ personalInfo, experiences, education, skills }: Portfolio) {
  const { fullname, nickname, title, location, github, linkedin, instagram } = personalInfo
  const employer = experiences.find(({ duration }) => ONGOING.test(duration))?.company
  return {
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    // Without the academic title behind the comma.
    name: fullname.replace(/,.*$/, ''),
    alternateName: nickname,
    url: `${SITE_URL}/`,
    jobTitle: title,
    homeLocation: { '@type': 'Place', name: location },
    ...(employer && { worksFor: { '@type': 'Organization', name: employer } }),
    alumniOf: education.map(({ institution }) => ({
      '@type': 'EducationalOrganization',
      name: institution,
    })),
    knowsAbout: skills.map(({ name }) => name),
    sameAs: [github, linkedin, instagram].filter(Boolean),
  }
}
