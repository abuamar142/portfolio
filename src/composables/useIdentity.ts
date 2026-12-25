import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePortfolio } from './usePortfolio'

export const SITE_TIME_ZONE_LABEL = 'WIB (UTC+7)'

/** The CV in the language the visitor reads (written by scripts/cv). */
export function useResumeHref() {
  const { locale } = useI18n()
  return computed(() => (locale.value === 'id' ? '/cv-id.pdf' : '/cv.pdf'))
}

/** Who the site is about, from the portfolio data only: no hardcoded fallback. */
export function useIdentity() {
  const { portfolio } = usePortfolio()

  const identity = computed(() => portfolio.value?.personalInfo ?? null)

  const initials = computed(() => {
    const name = identity.value?.fullname ?? ''
    const parts = name.replace(/,.*$/, '').trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return ''
    if (parts.length === 1) return (parts[0]?.slice(0, 2) ?? '').toUpperCase()
    return `${parts[0]?.[0] ?? ''}${parts[parts.length - 1]?.[0] ?? ''}`.toUpperCase()
  })

  const phoneHref = computed(() => {
    const whatsApp = identity.value?.whatsApp
    if (whatsApp) return whatsApp
    const phone = identity.value?.phone ?? ''
    return `https://wa.me/${phone.replace(/\D/g, '')}`
  })

  return { identity, initials, phoneHref }
}
