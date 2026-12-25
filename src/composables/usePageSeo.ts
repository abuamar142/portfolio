import { computed, unref, type MaybeRef } from 'vue'
import { useHead } from '@unhead/vue'
import { SITE_URL } from '@/site'

/**
 * Title, description, Open Graph tags and breadcrumbs of a page. Pages that
 * need article markup or another title template call useHead themselves.
 */
export function usePageSeo(opts: {
  title: MaybeRef<string>
  description: MaybeRef<string>
  /** Extra metas, e.g. robots noindex. A ref when it depends on loaded data. */
  meta?: MaybeRef<{ name: string; content: string }[]>
  /** The page's ancestors; home and the page itself are added. */
  breadcrumbs?: { name: string; path: string }[]
  /** Full URL of the social card. Defaults to one the preview server draws from the texts. */
  ogImage?: MaybeRef<string>
  /** Card label for the generated image (defaults to the page title). */
  ogLabel?: string
}) {
  const title = computed(() => unref(opts.title))
  const description = computed(() => unref(opts.description))

  const generatedCard = computed(() => {
    const params = new URLSearchParams({
      label: opts.ogLabel || title.value,
      title: title.value,
      subtitle: description.value,
    })
    return `${SITE_URL}/api/og/page?${params}`
  })
  const ogImage = computed(() => unref(opts.ogImage) || generatedCard.value)

  // One computed, so a page can still add robots=noindex after its fetch.
  const meta = computed(() => [
    ...(unref(opts.meta) ?? []),
    { name: 'description', content: description.value },
    { property: 'og:title', content: `${title.value} - Abu Amar` },
    { property: 'og:description', content: description.value },
    { property: 'og:image', content: ogImage.value },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
  ])

  useHead({
    title,
    meta,
    script: computed(() => {
      if (!opts.breadcrumbs?.length) return []
      const trail = [
        { name: 'Beranda', path: '/' },
        ...opts.breadcrumbs,
        { name: title.value, path: '' },
      ]
      return [
        {
          type: 'application/ld+json',
          textContent: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: trail.map((crumb, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: crumb.name,
              ...(crumb.path ? { item: `${SITE_URL}${crumb.path}` } : {}),
            })),
          }),
        },
      ]
    }),
  })
}
