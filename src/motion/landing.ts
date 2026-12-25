import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { glideTo } from './smoothScroll'

/**
 * GSAP scroll motion for the landing page. Loaded after the page is readable,
 * so it only ever hides what is still below the fold.
 *
 * The stacking itself is `position: sticky` in main.css (`.project-stack`, same
 * media query as DESKTOP); this adds the depth on top of it.
 */
const DESKTOP =
  '(min-width: 1100px) and (min-height: 760px) and (pointer: fine) and (prefers-reduced-motion: no-preference)'

export function startLandingMotion(root: HTMLElement): () => void {
  gsap.registerPlugin(ScrollTrigger)
  const media = gsap.matchMedia()

  media.add('(prefers-reduced-motion: no-preference)', () => revealHeadings(root))
  media.add(DESKTOP, () => {
    const stops = [revealRows(root), scrubHero(root), stackProjects(root)]
    return () => stops.forEach((stop) => stop())
  })

  return () => media.revert()
}

/**
 * Play each timeline once, when its element scrolls into view. An observer
 * rather than ScrollTrigger: phones keep `content-visibility`, where the offsets
 * ScrollTrigger would precompute are estimates.
 */
function playOnEnter(timelines: Map<Element, gsap.core.Timeline>): () => void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        observer.unobserve(entry.target)
        timelines.get(entry.target)?.play()
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  )
  timelines.forEach((_, element) => observer.observe(element))
  return () => observer.disconnect()
}

function belowFold(root: HTMLElement, selector: string): HTMLElement[] {
  return gsap.utils
    .toArray<HTMLElement>(root.querySelectorAll(selector))
    .filter((element) => element.getBoundingClientRect().top > window.innerHeight)
}

/** Section heads: the rule draws, the title rises, the rest follows. */
function revealHeadings(root: HTMLElement) {
  const timelines = new Map<Element, gsap.core.Timeline>()
  for (const header of belowFold(root, '[data-section-header]')) {
    const rule = header.querySelector('.section-head-rule')
    const title = header.querySelector('.display-2')
    const rest = [...header.children].slice(2)
    const timeline = gsap.timeline({
      paused: true,
      defaults: { ease: 'expo.out', immediateRender: true, clearProps: 'all' },
    })
    timeline
      .fromTo(rule, { scaleX: 0, transformOrigin: 'left' }, { scaleX: 1, duration: 1.1 }, 0)
      .fromTo(
        title,
        { yPercent: 40, clipPath: 'inset(0% 0% 100% 0%)' },
        // Past the bottom edge, so descenders are not cut.
        { yPercent: 0, clipPath: 'inset(0% 0% -20% 0%)', duration: 0.9 },
        0.08,
      )
    if (rest.length) {
      timeline.fromTo(
        rest,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.08 },
        0.2,
      )
    }
    timelines.set(header, timeline)
  }
  return playOnEnter(timelines)
}

/** Ledger rows. Their children move: `.row` has a CSS transform transition. */
function revealRows(root: HTMLElement) {
  const timelines = new Map<Element, gsap.core.Timeline>()
  for (const row of belowFold(root, '[data-reveal]')) {
    const timeline = gsap.timeline({ paused: true })
    timeline.fromTo(
      [...row.children],
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        stagger: 0.07,
        ease: 'expo.out',
        immediateRender: true,
        clearProps: 'all',
      },
    )
    timelines.set(row, timeline)
  }
  return playOnEnter(timelines)
}

/** The profile record trails the headline as the hero scrolls away. */
function scrubHero(root: HTMLElement) {
  const hero = root.querySelector('#hero')
  const figure = root.querySelector('[data-hero-figure]')
  if (hero && figure) {
    gsap.to(figure, {
      y: 72,
      ease: 'none',
      scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
    })
  }
  return () => {}
}

/** Featured projects recede as the next card slides over them. */
function stackProjects(root: HTMLElement) {
  const stack = root.querySelector<HTMLElement>('.project-stack')
  if (!stack) return () => {}
  const cards = [...stack.children] as HTMLElement[]
  const stickyTop = (card: HTMLElement) => parseFloat(getComputedStyle(card).top)

  // Precomputed offsets need the real height of every section above.
  document.documentElement.classList.add('full-layout')

  cards.forEach((card, index) => {
    const image = card.querySelector('img')
    if (image) {
      gsap.fromTo(
        image,
        { scale: 1.12 },
        {
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: card,
            start: 'top bottom',
            end: () => `top ${stickyTop(card)}px`,
            scrub: true,
          },
        },
      )
    }

    const next = cards[index + 1]
    if (!next) return
    gsap.to(card, {
      scale: 1 - (cards.length - 1 - index) * 0.02,
      transformOrigin: 'top center',
      ease: 'none',
      scrollTrigger: {
        trigger: next,
        start: 'top bottom',
        end: () => `top ${stickyTop(next)}px`,
        scrub: true,
      },
    })
  })

  // Fonts, language and toggles change heights above the stack.
  let timer = 0
  let height = root.offsetHeight
  const resize = new ResizeObserver(() => {
    if (root.offsetHeight === height) return
    height = root.offsetHeight
    clearTimeout(timer)
    timer = window.setTimeout(() => ScrollTrigger.refresh(), 200)
  })
  resize.observe(root)

  // Tab can land on a link under another card. The browser sees it inside the
  // viewport and does not scroll, so bring that card back on top.
  const uncover = (event: FocusEvent) => {
    const target = event.target as HTMLElement
    const index = cards.findIndex((card) => card.contains(target))
    const next = cards[index + 1]
    if (!next || !target.matches(':focus-visible')) return
    if (next.getBoundingClientRect().top >= target.getBoundingClientRect().bottom) return
    const flowTop = cards
      .slice(0, index)
      .reduce(
        (top, card) => top + card.offsetHeight + parseFloat(getComputedStyle(card).marginBottom),
        stack.getBoundingClientRect().top + window.scrollY,
      )
    glideTo(flowTop, stickyTop(cards[index]!))
  }
  stack.addEventListener('focusin', uncover)

  return () => {
    clearTimeout(timer)
    resize.disconnect()
    stack.removeEventListener('focusin', uncover)
    document.documentElement.classList.remove('full-layout')
  }
}
