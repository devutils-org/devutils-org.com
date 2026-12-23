// The big sections of an illustrated journey on one screen: the numbered links above
// them choose the one on show, and the step after a section's last one is the first of
// the next. Without the script the sections follow one another down the page.

import { groupPicker } from '../doc/explorer.ts'

export interface Player { count: number; show: (step: number) => void }

export interface Deck {
  // a figure is ready to be driven
  join: (slot: HTMLElement, player: Player) => void
  // the reader goes past the first (-1) or the last (1) step of a figure
  // reveal: come back up to the section's drawing if the page has left it
  past: (slot: HTMLElement, way: -1 | 1, reveal?: boolean) => void
  // is there a section on that side?
  has: (slot: HTMLElement, way: -1 | 1) => boolean
  name: (slot: HTMLElement, way: -1 | 1) => string | undefined
}

export function initDeck(prefetch: (slot: HTMLElement) => void): Deck | null {
  const journey = document.getElementById('journey')
  const phases = [...(journey?.querySelectorAll<HTMLElement>('.hw-phase') ?? [])]
  const nav = journey?.querySelector<HTMLElement>('.hw-phases')
  const slotOf = (p: HTMLElement) => p.querySelector<HTMLElement>(':scope > .hwf')
  if (!journey || !nav || phases.length < 2 || !phases.every(slotOf)) return null

  const links = phases.map((p) => nav.querySelector<HTMLAnchorElement>(`a[href="#${p.id}"]`))
  // on a phone the links fold into a menu, like the other sections' (src/doc/doc.css)
  const picker = groupPicker(nav)
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const players = new Map<HTMLElement, Player>()
  const indexOf = (slot: HTMLElement) => phases.findIndex((p) => p.contains(slot))
  // hidden sections stay within reach of the browser's search where it can open them
  const off = 'onbeforematch' in document.body ? 'until-found' : ''
  let current = 0
  // what waits for a figure still on its way: the step to show, the control to focus
  let step: number | 'last' | null = null
  let focus = ''

  function settle() {
    const slot = slotOf(phases[current])!, player = players.get(slot)
    if (!player) return
    if (step !== null) player.show(step === 'last' ? player.count - 1 : step)
    if (focus) slot.querySelector<HTMLElement>(focus)?.focus({ preventScroll: true })
    step = null; focus = ''
  }

  function go(to: number, at: typeof step = null, animate = true) {
    const from = current
    step = at
    if (to !== from) {
      const el = document.activeElement
      focus = el && phases[from].contains(el) ? (el.matches('[data-prev]') ? '[data-prev]' : el.matches('.iso-stage') ? '.iso-stage' : '[data-next]') : ''
      current = to
      mark()
      if (animate && !calm.matches) phases[to].animate([{ opacity: 0, transform: `translateX(${to > from ? 72 : -72}px)` }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.16, 1, .3, 1)' })
    }
    settle()
  }

  function mark() {
    phases.forEach((p, i) => { if (i === current) p.removeAttribute('hidden'); else p.setAttribute('hidden', off) })
    links.forEach((a, i) => { if (i === current) a?.setAttribute('aria-current', 'step'); else a?.removeAttribute('aria-current') })
    const a = links[current]
    if (a) picker.name(a)
    if (a) nav!.scrollTo({ left: a.offsetLeft - (nav!.clientWidth - a.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' })
    for (const i of [current + 1, current - 1]) if (phases[i]) prefetch(slotOf(phases[i])!)
  }

  // an address that names a section or a step opens it
  function fromHash() {
    const el = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null
    const i = el ? phases.findIndex((p) => p.contains(el)) : -1
    if (i < 0) return
    const li = el!.closest('.hw-step')
    go(i, li ? [...phases[i].querySelectorAll('.hw-step')].indexOf(li) : null, false)
    picker.box.scrollIntoView({ block: 'start', behavior: 'instant' })
  }

  journey.classList.add('hw-deck')
  links.forEach((a, i) => a?.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    history.replaceState(history.state, '', a.hash)
    go(i)
  }))
  phases.forEach((p, i) => p.addEventListener('beforematch', () => go(i, null, false)))
  addEventListener('hashchange', fromHash)
  mark()
  fromHash()

  return {
    join: (slot, player) => { players.set(slot, player); if (slot === slotOf(phases[current])) settle() },
    past: (slot, way, reveal) => {
      const to = indexOf(slot) + way
      if (!phases[to]) return
      go(to, way > 0 ? 0 : 'last')
      if (reveal && picker.box.getBoundingClientRect().top < 64) picker.box.scrollIntoView({ block: 'start', behavior: calm.matches ? 'instant' : 'smooth' })
    },
    name: (slot, way) => links[indexOf(slot) + way]?.querySelector('span')?.textContent ?? undefined,
    has: (slot, way) => !!phases[indexOf(slot) + way],
  }
}
