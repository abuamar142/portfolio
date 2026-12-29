import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { createHead } from '@unhead/vue/client'
import { createI18n } from 'vue-i18n'
import { createMemoryHistory, createRouter } from 'vue-router'
import id from '@/locales/id'
import { fetchNews } from '@/services/post'
import type { Post } from '@/types/post'

vi.mock('@/services/post')

/** One digest a day, newest first. Long ago, so a local src/generated cannot mix in. */
function days(newest: string, count: number): Post[] {
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(Date.parse(newest) - i * 86_400_000).toISOString().slice(0, 10)
    return {
      ...{ id: date, slug: `kabar-${date}`, date, kind: 'news', title: '', excerpt: '' },
      ...{ body: `Isi ${date}`, tags: [], published: true },
    }
  })
}

/** Answers like the API does. */
function serve(all: Post[]) {
  vi.mocked(fetchNews).mockImplementation(async ({ before, limit }) =>
    all.filter(({ date }) => !before || date < before).slice(0, limit),
  )
}

let wrapper: VueWrapper | undefined

async function open(path: string) {
  // The digests are shared by the whole app, so every test needs a new one.
  vi.resetModules()
  const { routes } = await import('@/router')
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  wrapper = mount(
    { template: '<router-view />' },
    {
      global: {
        plugins: [
          router,
          createI18n({ legacy: false, locale: 'id', messages: { id } }),
          createHead(),
        ],
      },
    },
  )
  await flushPromises()
  await vi.dynamicImportSettled()
  await flushPromises()
  return router
}

const shownDays = () => wrapper!.findAll('article').map((article) => article.attributes('id'))
const jumpLinks = () => wrapper!.findAll(`nav[aria-label="${id.news.jump}"] a`)
const older = () => wrapper!.findAll('button').find((b) => b.text() === id.news.older)

beforeEach(() => serve(days('2001-02-10', 20)))

afterEach(() => {
  wrapper?.unmount()
  vi.mocked(fetchNews).mockReset()
})

describe('/news', () => {
  it('loads a week at a time and drops the button at the end', async () => {
    await open('/news')
    expect(shownDays()).toHaveLength(7)

    await older()!.trigger('click')
    await flushPromises()
    expect(shownDays()).toHaveLength(14)
    // The rest of the archive was never asked for.
    expect(vi.mocked(fetchNews).mock.calls.map(([params]) => params)).toEqual([
      { limit: 8 },
      { before: '2001-02-03', limit: 7 },
    ])

    await older()!.trigger('click')
    await flushPromises()
    expect(new Set(shownDays()).size).toBe(20)
    expect(older()).toBeUndefined()
  })

  it('offers nothing older when a week is all there is', async () => {
    serve(days('2001-02-10', 7))
    await open('/news')
    expect(shownDays()).toHaveLength(7)
    expect(older()).toBeUndefined()
  })

  it('keeps the page and the button when older days fail to load', async () => {
    await open('/news')
    vi.mocked(fetchNews).mockRejectedValueOnce(new Error('offline'))
    await older()!.trigger('click')
    await flushPromises()
    expect(shownDays()).toHaveLength(7)

    await older()!.trigger('click')
    await flushPromises()
    expect(shownDays()).toHaveLength(14)
  })

  it('sends a link to an older day to the page of its month', async () => {
    const router = await open('/news#2001-01-25')
    expect(router.currentRoute.value.fullPath).toBe('/news/2001-01#2001-01-25')
    expect(shownDays()).toContain('2001-01-25')
  })

  it('stays for a day that is on the page', async () => {
    const router = await open('/news#2001-02-09')
    expect(router.currentRoute.value.fullPath).toBe('/news#2001-02-09')
  })
})

describe('/news/:month', () => {
  it('shows that month only', async () => {
    await open('/news/2001-01')
    expect(shownDays()).toHaveLength(10)
    expect(shownDays()[0]).toBe('2001-01-31')
    expect(shownDays().at(-1)).toBe('2001-01-22')
  })

  it('reaches the last day of December', async () => {
    serve(days('2001-01-02', 5))
    await open('/news/2000-12')
    expect(shownDays()).toEqual(['2000-12-31', '2000-12-30', '2000-12-29'])
  })

  it('follows the address from one month to the next', async () => {
    const router = await open('/news/2001-01')
    await router.push('/news/2001-02')
    await flushPromises()
    expect(shownDays()).toHaveLength(10)
    expect(shownDays()[0]).toBe('2001-02-10')
  })

  it('links to every day on the page, also after changing month', async () => {
    const router = await open('/news/2001-01')
    const targets = () => jumpLinks().map((link) => link.attributes('href')!.slice(1))
    expect(targets()).toEqual(shownDays())

    await jumpLinks()[3]!.trigger('click')
    await flushPromises()
    expect(router.currentRoute.value.fullPath).toBe('/news/2001-01#2001-01-28')

    await router.push('/news/2001-02')
    await flushPromises()
    expect(targets()[0]).toBe('2001-02-10')
    expect(targets()).toEqual(shownDays())
  })

  it('has no days to jump to when there is only one', async () => {
    serve(days('2001-02-01', 1))
    await open('/news/2001-02')
    expect(shownDays()).toHaveLength(1)
    expect(jumpLinks()).toHaveLength(0)
  })

  it('says so when a month has no news', async () => {
    await open('/news/1999-05')
    expect(wrapper!.text()).toContain(id.news.empty)
  })

  it('has no page for a month that does not exist', async () => {
    const router = await open('/news/2001-13')
    expect(router.currentRoute.value.name).toBe('not-found')
  })
})
