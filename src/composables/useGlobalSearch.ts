import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { loadPosts } from '../../scripts/blog/content'
import { fetchQuotes } from '@/services/quote'
import { fetchSnippets } from '@/services/snippet'
import { fetchLinks } from '@/services/link'
import { usePortfolio } from '@/composables/usePortfolio'
import { formatDuration } from '@/lib/duration'
import { staticItems } from '@/lib/searchSources'
import type { SearchItem } from '@/lib/search'
import type { Portfolio } from '@/types/portfolio'

/** Generous upper bound; the live corpus is far below it. */
const FETCH_LIMIT = 100

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&') // Last, or "&amp;lt;" is decoded twice.
    .replace(/\s+/g, ' ')
    .trim()
}

function postItems(): SearchItem[] {
  return loadPosts().map((post) => ({
    id: `post-${post.slug}`,
    kind: 'post',
    title: post.title,
    subtitle: post.excerpt,
    to: `/blogs/${post.slug}`,
    body: stripHtml(post.contentHtml),
    date: post.date,
    tags: post.tags,
  }))
}

async function quoteItems(): Promise<SearchItem[]> {
  const { quotes } = await fetchQuotes({ limit: FETCH_LIMIT })
  return quotes.map((quote) => ({
    id: `quote-${quote.id}`,
    kind: 'quote',
    title: quote.content.slice(0, 90),
    subtitle: quote.author_name ? `(${quote.author_name})` : '',
    to: `/quotes/${quote.id}`,
    body: `${quote.content} ${quote.author_name ?? ''}`,
    date: quote.created_at,
    tags: quote.tags,
  }))
}

async function snippetItems(): Promise<SearchItem[]> {
  const { snippets } = await fetchSnippets({ limit: FETCH_LIMIT })
  return snippets.map((snippet) => ({
    id: `snippet-${snippet.id}`,
    kind: 'snippet',
    title: snippet.title,
    subtitle: snippet.language,
    to: `/snippets/${snippet.id}`,
    body: `${snippet.description} ${snippet.code}`,
    date: snippet.created_at,
    tags: snippet.tags,
  }))
}

async function linkItems(): Promise<SearchItem[]> {
  const { links } = await fetchLinks({ limit: FETCH_LIMIT })
  return links.map((link) => ({
    id: `link-${link.id}`,
    kind: 'link',
    title: link.title,
    subtitle: link.url,
    // Links have no detail page.
    to: '/links',
    body: `${link.description} ${link.url}`,
    date: link.created_at,
    tags: link.tags,
  }))
}

/** What the landing page says, from the data it is showing. */
function portfolioItems(data: Portfolio, locale: string): SearchItem[] {
  return [
    {
      id: 'portfolio-about',
      kind: 'section',
      title: data.personalInfo.fullname,
      subtitle: data.personalInfo.title ?? '',
      to: '/#about',
      body: data.about,
    },
    ...data.projects.map(
      (project): SearchItem => ({
        id: `project-${project.title}`,
        kind: 'section',
        title: project.title,
        subtitle: project.technologies.join(' · '),
        to: '/#projects',
        body: project.description,
        tags: project.technologies,
      }),
    ),
    ...data.experiences.map(
      (experience): SearchItem => ({
        id: `experience-${experience.company}-${experience.position}`,
        kind: 'section',
        title: `${experience.position}, ${experience.company}`,
        subtitle: formatDuration(experience.duration, locale),
        to: '/#experiences',
        body: experience.description.join(' '),
        tags: experience.technologies,
      }),
    ),
    ...data.skills.map(
      (skill): SearchItem => ({
        id: `skill-${skill.name}`,
        kind: 'section',
        title: skill.name,
        subtitle: skill.category,
        to: '/#skills',
        body: `${skill.category} ${skill.level}`,
      }),
    ),
    ...data.achievements.map(
      (achievement): SearchItem => ({
        id: `achievement-${achievement.id}`,
        kind: 'achievement',
        title: achievement.title,
        subtitle: [achievement.organizer, achievement.type].filter(Boolean).join(' · '),
        to: '/#achievements',
        body: [achievement.description, achievement.participant_as, achievement.certificate_number]
          .filter(Boolean)
          .join(' '),
        date: achievement.date,
      }),
    ),
  ]
}

/**
 * The searchable corpus. It is small, so it is loaded once, in full, on the
 * first `search()` and ranked in the browser: the API matches only titles and
 * tags, and would miss a word inside a snippet's code or a link's description.
 */
export function useGlobalSearch() {
  const { portfolio } = usePortfolio()
  const { locale } = useI18n()
  const loaded = ref<SearchItem[]>([])
  const items = computed(() => [
    ...staticItems(),
    ...(portfolio.value ? portfolioItems(portfolio.value, locale.value) : []),
    ...loaded.value,
  ])
  const loading = ref(false)
  /** Names of the sources that could not be loaded. */
  const failed = ref<string[]>([])
  let corpus: Promise<void> | null = null

  async function loadCorpus(): Promise<void> {
    loading.value = true
    const failures: string[] = []

    const settle = async (name: string, source: Promise<SearchItem[]>): Promise<SearchItem[]> => {
      try {
        return await source
      } catch {
        failures.push(name)
        return []
      }
    }

    const remote = await Promise.all([
      settle('quotes', quoteItems()),
      settle('snippets', snippetItems()),
      settle('links', linkItems()),
    ])

    loaded.value = [...postItems(), ...remote.flat()]
    failed.value = failures
    loading.value = false
    // Try again the next time the palette opens.
    if (failures.length > 0) corpus = null
  }

  function search(): Promise<void> {
    corpus ??= loadCorpus()
    return corpus
  }

  return { items, loading, failed, search }
}
