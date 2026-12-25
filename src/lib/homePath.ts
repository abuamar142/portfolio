/** The English landing page has an address of its own, so it can be shared and found. */
export const homePath = (locale: string) => (locale === 'en' ? '/en' : '/')

export const isHome = (path: string) => path === '/' || path === '/en'
