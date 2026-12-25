import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createHead } from '@unhead/vue/client'
import { createI18n } from 'vue-i18n'
import { createRouter, createWebHashHistory } from 'vue-router'
import BlogDetail from '@/pages/BlogDetail.vue'
import id from '@/locales/id'
import { fetchPosts } from '@/services/post'
import type { Post } from '@/types/post'

vi.mock('@/services/post')

const POST: Post = {
  id: '1',
  kind: 'article',
  slug: 'tulisan-uji',
  title: 'Tulisan Uji',
  excerpt: 'Ringkasan uji',
  body: '## Bagian Satu\n\nIsi **tebal**.\n\n### Rincian\n\n## Bagian Satu\n',
  tags: ['Web'],
  date: '2026-09-09',
  published: true,
}

// jsdom ships no matchMedia, and the theme helper reads it.
window.matchMedia = window.matchMedia || ((query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
})) as unknown as typeof window.matchMedia

let cleanup: (() => void) | null = null

async function mountPage(slug: string) {
  const router = createRouter({
    history: createWebHashHistory(),
    routes: [{ path: '/blogs/:slug', component: BlogDetail }],
  })
  await router.push(`/blogs/${slug}`)
  await router.isReady()

  // The DOM renderer is debounced (setTimeout 0), so each case waits a real
  // macrotask after the render — asserting straight after flushPromises()
  // reads a <head> the renderer has not written yet.
  const head = createHead()
  const wrapper = mount(BlogDetail, {
    global: {
      plugins: [router, createI18n({ legacy: false, locale: 'id', messages: { id } }), head],
    },
  })
  await flushPromises()
  await new Promise((resolve) => setTimeout(resolve, 0))
  cleanup = () => wrapper.unmount()
  return wrapper
}

const robots = () => document.head.querySelector('meta[name="robots"]')?.getAttribute('content') ?? null

beforeEach(() => {
  vi.mocked(fetchPosts).mockResolvedValue([POST])
})

afterEach(() => {
  cleanup?.()
  cleanup = null
  document.head.innerHTML = ''
})

describe('BlogDetail', () => {
  it('renders a post that only the API knows, and leaves it indexable', async () => {
    const wrapper = await mountPage(POST.slug)
    expect(wrapper.text()).toContain('Tulisan Uji')
    expect(wrapper.text()).toContain('9 September 2026')
    expect(wrapper.text()).toContain('1 menit baca')
    expect(wrapper.html()).toContain('<strong>tebal</strong>')
    expect(robots()).toBeNull()
  })

  it('links the table of contents to ids that exist', async () => {
    const wrapper = await mountPage(POST.slug)
    const targets = wrapper.findAll('aside nav a').map((a) => a.attributes('href'))
    expect(targets).toEqual(['#bagian-satu', '#rincian', '#bagian-satu-2'])
    for (const target of targets) expect(wrapper.find(target!).exists()).toBe(true)
  })

  it('marks an unknown slug noindex', async () => {
    const wrapper = await mountPage('slug-yang-tidak-ada')
    expect(wrapper.text()).toContain(id.blog.postNotFound)
    expect(robots()).toBe('noindex,nofollow')
  })

  it('does not call a post missing when the API is unreachable', async () => {
    vi.mocked(fetchPosts).mockRejectedValue(new Error('offline'))
    const wrapper = await mountPage('tulisan-baru')
    expect(wrapper.text()).toContain(id.blog.loadFailed)
    expect(robots()).toBeNull()
  })
})
