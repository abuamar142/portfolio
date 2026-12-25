import { whenIdle } from './idle'

/**
 * Off-screen landing sections are laid out with an estimated height
 * (`content-visibility: auto` in main.css), so a scroll target below them is
 * computed wrong until each one has been rendered once: the browser then
 * remembers its real height. Doing that for all sections in one go froze slow
 * phones for close to half a second after a tap on the navigation, so it happens
 * ahead of time, one section per idle moment.
 */
interface Measured {
  /** First section; a new page visit creates new elements with no memory. */
  section: Element | null
  /** What the heights depend on. */
  layout: string
}

let measured: Measured | null = null

const current = (): Measured => ({
  section: document.querySelector('.section'),
  layout: `${window.innerWidth} ${document.documentElement.lang}`,
})

/**
 * One frame to lay out, one for "show more" toggles to appear (ExpandableText
 * measures itself), one to record the result.
 */
async function threeFrames() {
  for (let frame = 0; frame < 3; frame++) {
    await new Promise((resolve) => requestAnimationFrame(resolve))
  }
}

/** Render each section once while nobody is waiting for it. */
export async function warmSections(root: HTMLElement) {
  const target = current()
  for (const section of root.querySelectorAll<HTMLElement>('.section')) {
    await whenIdle()
    section.style.contentVisibility = 'visible'
    await threeFrames()
    section.style.removeProperty('content-visibility')
  }
  measured = target
}

/** Before a jump: render whatever `warmSections` has not covered yet. */
export async function measureSections() {
  const target = current()
  if (measured?.section === target.section && measured.layout === target.layout) return
  const root = document.documentElement
  root.classList.add('measure-sections')
  await threeFrames()
  root.classList.remove('measure-sections')
  measured = target
}
