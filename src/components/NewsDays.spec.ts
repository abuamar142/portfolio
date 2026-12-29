import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createI18n } from 'vue-i18n'
import NewsDays from '@/components/NewsDays.vue'
import id from '@/locales/id'

// The page under test: digests of equal height, below a heading.
const VIEWPORT = 900
const LIST_TOP = 480
const DIGEST = 500

let scrollY = 0
const observers = new Set<FakeObserver>()

/** jsdom has no layout. This one works it out, and like a browser reports changes only. */
class FakeObserver {
  private seen = new Map<Element, boolean>()
  private band: [number, number]

  constructor(
    private callback: (entries: Partial<IntersectionObserverEntry>[]) => void,
    { rootMargin }: { rootMargin: string },
  ) {
    const [top, , bottom] = rootMargin
      .split(' ')
      .map((side) => parseFloat(side) * (side.endsWith('%') ? VIEWPORT / 100 : 1))
    this.band = [-top!, VIEWPORT + bottom!]
    observers.add(this)
  }

  observe(element: Element) {
    this.seen.set(element, false)
  }

  disconnect() {
    observers.delete(this)
  }

  report() {
    const digests = [...document.querySelectorAll('article')]
    const changes = [...this.seen].flatMap(([target, was]) => {
      const top = LIST_TOP + digests.indexOf(target as HTMLElement) * DIGEST - scrollY
      const isIntersecting = top < this.band[1] && top + DIGEST > this.band[0]
      this.seen.set(target, isIntersecting)
      return isIntersecting === was
        ? []
        : [{ target, isIntersecting, boundingClientRect: { top } as DOMRectReadOnly }]
    })
    if (changes.length) this.callback(changes)
  }
}

async function scrollTo(y: number) {
  scrollY = y
  for (const observer of observers) observer.report()
  await nextTick()
}

/** Where a click on the nth day lands: its digest right below the row. */
const landing = (n: number) => LIST_TOP + n * DIGEST - 116

const DECEMBER = ['2026-12-28', '2026-12-27', '2026-12-26', '2026-12-25']
const NOVEMBER = ['2026-11-30', '2026-11-29']

let wrapper: VueWrapper

const marked = () => wrapper.findAll('[aria-current="location"]').map((day) => day.text())

beforeEach(async () => {
  vi.stubGlobal('IntersectionObserver', FakeObserver)
  wrapper = mount(
    {
      components: { NewsDays },
      props: ['dates'],
      template: `<NewsDays :dates="dates" /><article v-for="d in dates" :id="d" :key="d" />`,
    },
    {
      props: { dates: DECEMBER },
      attachTo: document.body,
      global: { plugins: [createI18n({ legacy: false, locale: 'id', messages: { id } })] },
    },
  )
  await scrollTo(0)
})

afterEach(() => {
  wrapper.unmount()
  vi.unstubAllGlobals()
})

describe('the marked day', () => {
  it('is none while the heading is being read', () => {
    expect(marked()).toEqual([])
  })

  it('is the one a click has led to', async () => {
    for (const n of [2, 0, 3, 1]) {
      await scrollTo(landing(n))
      expect(marked()).toEqual([String(28 - n)])
    }
  })

  it('stays with the upper day until its text has gone', async () => {
    // Both the 28th and the 27th are in view.
    await scrollTo(landing(1) - 150)
    expect(marked()).toEqual(['28'])
    await scrollTo(landing(1))
    expect(marked()).toEqual(['27'])
    await scrollTo(landing(1) - 150)
    expect(marked()).toEqual(['28'])
  })

  it('is none again after a jump back to the top', async () => {
    await scrollTo(landing(2))
    await scrollTo(0)
    expect(marked()).toEqual([])
  })

  it('stays the last one below the end of the list', async () => {
    await scrollTo(landing(3))
    await scrollTo(landing(3) + 2 * DIGEST)
    expect(marked()).toEqual(['25'])
  })

  it('follows the digests of another month', async () => {
    await scrollTo(landing(1))
    await wrapper.setProps({ dates: NOVEMBER })
    expect(marked()).toEqual([])

    await scrollTo(landing(1))
    expect(marked()).toEqual(['29'])
    expect(observers.size).toBe(1)
  })

  it('survives a refresh that brings the same days', async () => {
    await scrollTo(landing(1))
    await wrapper.setProps({ dates: [...DECEMBER] })
    expect(marked()).toEqual(['27'])
  })

  it('stops watching when the page is left', () => {
    wrapper.unmount()
    expect(observers.size).toBe(0)
  })
})
