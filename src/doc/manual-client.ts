// The Library's frame in the browser (src/doc/frame.ts): one article at a time,
// named by the address, the headings of that article beside it, and a filter on
// the contents. Back and Forward return to the place that was being read. On a
// page to be read in one go, the articles all stay and the contents follow.

import type { Lang } from '../i18n.ts'
import type { Deck, Player } from '../figures/deck.ts'

const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’']/g, ' ').toLowerCase()

export function initManual(lang: Lang): Deck | undefined {
  const root = document.querySelector<HTMLElement>('.dm')
  if (!root) return
  const $ = <E extends HTMLElement>(sel: string) => root.querySelector<E>(sel)!
  const nav = $('.dm-nav'), side = $('.dm-side'), opener = $<HTMLButtonElement>('.dm-open'), toc = root.querySelector<HTMLElement>('.dm-toc')
  const flow = root.classList.contains('flow')
  const docs = [...root.querySelectorAll<HTMLElement>('.dm-doc')]
  const entries = new Map([...nav.querySelectorAll<HTMLAnchorElement>('.dm-list a[href^="#"]')].map((a) => [a.hash.slice(1), a]))
  const siteTitle = document.title
  // an article out of sight stays within reach of the browser's search where it can open it
  const off = 'onbeforematch' in document.body ? 'until-found' : ''
  let current: HTMLElement | undefined, heads: HTMLElement[] = [], marks: HTMLAnchorElement[] = []

  const at = (hash: string) => {
    const el = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : docs[0]
    const doc = el?.closest<HTMLElement>('.dm-doc')
    return el && doc && root.contains(doc) ? { el, doc } : null
  }

  function show(doc: HTMLElement) {
    if (doc === current) return
    current = doc
    if (!flow) {
      for (const d of docs) if (d === doc) d.removeAttribute('hidden'); else d.setAttribute('hidden', off)
      document.title = doc === docs[0] ? siteTitle : `${doc.querySelector('h2')!.textContent!} · ${siteTitle}`
    }
    const entry = entries.get(doc.id)!
    entries.forEach((a) => { if (a === entry) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current') })
    opener.querySelector('b')!.textContent = entry.firstChild!.textContent!.trim()
    const group = entry.closest('details')
    if (group) group.open = true
    aim()
    if (!toc) return
    // the headings of the article; one is not worth a list
    heads = [...doc.querySelectorAll<HTMLElement>(doc === docs[0] ? 'h2, h3' : 'h3')]
    if (doc.classList.contains('wide')) heads = []
    toc.hidden = heads.length < 2
    marks = heads.map((h) => {
      const a = document.createElement('a')
      a.href = `#${h.id || h.closest('section')!.id}`
      a.textContent = h.textContent
      a.classList.toggle('sub', doc === docs[0] && h.tagName === 'H3')
      return a
    })
    toc.querySelector('ul')!.replaceChildren(...marks.map((a) => { const li = document.createElement('li'); li.append(a); return li }))
    follow()
  }

  // the current entry in sight, without moving the page
  function aim() {
    const a = nav.querySelector<HTMLElement>('[aria-current]')
    if (!a) return
    const box = nav.getBoundingClientRect(), r = a.getBoundingClientRect()
    if (r.top < box.top + 70 || r.bottom > box.bottom - 40) nav.scrollTop += r.top - box.top - box.height / 3
  }

  // the heading being read, or the article where they all follow one another
  function follow() {
    const line = 140
    if (flow) {
      const end = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      show(end ? docs.at(-1)! : docs.findLast((d) => d.getBoundingClientRect().top <= line) ?? docs[0])
      return
    }
    let i = heads.findLastIndex((h) => h.getBoundingClientRect().top <= line)
    if (i < 0) i = 0
    if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) i = heads.length - 1
    marks.forEach((a, k) => { if (k === i) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current') })
  }
  let queued = false
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; follow() }) } }, { passive: true })

  // the drawings of the chapters, once they are there; until then, the step to show
  const drawn = docs.filter((d) => d.querySelector('.hwf'))
  const players = new Map<HTMLElement, Player>()
  let step: number | 'last' | null = null, held = ''
  function settle() {
    const slot = current?.querySelector<HTMLElement>('.hwf'), player = slot && players.get(slot)
    if (!player) return
    if (step !== null) player.show(step === 'last' ? player.count - 1 : step)
    if (held) slot.querySelector<HTMLElement>(held)?.focus({ preventScroll: true })
    step = null; held = ''
  }
  // the step of a drawing that an address names
  function aimStep(el: HTMLElement, doc: HTMLElement) {
    const card = drawn.includes(doc) ? el.closest('.hw-step') : null
    step = card ? [...doc.querySelectorAll('.hw-step')].indexOf(card) : null
    held = ''
    settle()
  }

  const place = (el: HTMLElement, doc: HTMLElement) => { if ((el === doc && !flow) || (drawn.includes(doc) && el.closest('.hw-step'))) scrollTo({ top: 0, behavior: 'instant' }); else el.scrollIntoView({ block: 'start', behavior: 'instant' }) }

  // where the reader was in each history entry
  history.scrollRestoration = 'manual'
  const keep = () => history.replaceState({ ...history.state, y: scrollY }, '')
  let timer = 0
  addEventListener('scroll', () => { clearTimeout(timer); timer = window.setTimeout(keep, 120) }, { passive: true })

  const menu = (on: boolean) => {
    side.classList.toggle('open', on)
    opener.setAttribute('aria-expanded', String(on))
    if (on) aim()
  }
  opener.addEventListener('click', () => menu(!side.classList.contains('open')))
  side.addEventListener('keydown', (e) => { if (e.key === 'Escape' && side.classList.contains('open')) { menu(false); opener.focus() } })
  matchMedia('(min-width: 901px)').addEventListener('change', () => menu(false))

  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]')
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const to = at(a.hash)
    if (!to) return
    e.preventDefault()
    clearTimeout(timer)
    keep()
    menu(false)
    if (a.hash !== location.hash) history.pushState(null, '', a.hash)
    show(to.doc)
    aimStep(to.el, to.doc)
    place(to.el, to.doc)
    // the keyboard and the screen reader go on from where the link leads
    const head = to.el === to.doc || to.el.matches('.hw-step') ? to.doc.querySelector<HTMLElement>('h1, h2')! : to.el
    head.tabIndex = -1
    head.focus({ preventScroll: true })
  })
  addEventListener('popstate', (e) => {
    clearTimeout(timer)
    const to = at(location.hash)
    if (!to) return
    show(to.doc)
    aimStep(to.el, to.doc)
    const y = (e.state as { y?: number } | null)?.y
    if (y === undefined) place(to.el, to.doc); else scrollTo({ top: y, behavior: 'instant' })
  })
  for (const d of docs) d.addEventListener('beforematch', (e) => { history.pushState(null, '', `#${d.id}`); show(d); aimStep(e.target as HTMLElement, d) })

  // the filter: the entries whose name, or English name, holds every word typed
  const input = $<HTMLInputElement>('.dm-find input'), none = $('.dm-none')
  const groups = [...nav.querySelectorAll<HTMLElement>('.dm-list > details, .dm-list > ul')]
  // what an article holds and the contents do not name: the notions of a layer
  const inner = [...root.querySelectorAll<HTMLElement>('[data-n]')].map((el) => ({ el, text: fold(`${el.dataset.n} ${el.dataset.k ?? ''}`) }))
  const found = document.createElement('ul')
  found.className = 'dm-found'
  if (inner.length) nav.querySelector('.dm-list')!.append(found)
  let before: boolean[] | null = null
  input.addEventListener('input', () => {
    const words = fold(input.value).split(/\s+/).filter(Boolean)
    if (words.length) before ??= groups.map((g) => g instanceof HTMLDetailsElement && g.open)
    let hits = 0
    for (const [i, g] of groups.entries()) {
      let left = 0
      for (const li of g.querySelectorAll('li')) {
        const text = fold(`${li.textContent} ${li.dataset.k ?? ''}`)
        li.hidden = !words.every((w) => text.includes(w))
        if (!li.hidden) left++
      }
      g.hidden = !left
      hits += left
      if (!(g instanceof HTMLDetailsElement)) continue
      if (words.length) g.open = left > 0; else if (before) g.open = before[i] || g.contains(nav.querySelector('[aria-current]'))
    }
    if (!words.length) before = null
    const more = words.length ? inner.filter((n) => words.every((w) => n.text.includes(w))).slice(0, 40) : []
    hits += more.length
    found.replaceChildren(...more.map(({ el }) => {
      const li = document.createElement('li'), a = document.createElement('a'), where = document.createElement('small')
      a.href = `#${el.id}`
      where.textContent = el.closest('.dm-doc')!.querySelector('h2')!.textContent
      a.append(el.dataset.n!, ' ', where)
      li.append(a)
      return li
    }))
    none.textContent = hits ? '' : lang === 'fr' ? `Rien dans le sommaire pour « ${input.value.trim()} ».` : `Nothing in the contents for “${input.value.trim()}”.`
  })
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); if (input.value.trim()) nav.querySelector<HTMLAnchorElement>('.dm-list > :not([hidden]) li:not([hidden]) a')?.click() }
    if (e.key === 'Escape' && input.value) { e.stopPropagation(); input.value = ''; input.dispatchEvent(new Event('input')) }
  })

  root.classList.add('on')
  const first = at(location.hash) ?? { el: docs[0], doc: docs[0] }
  show(first.doc)
  aimStep(first.el, first.doc)
  const y = (history.state as { y?: number } | null)?.y
  requestAnimationFrame(() => { if (y !== undefined) scrollTo({ top: y, behavior: 'instant' }); else if (location.hash) place(first.el, first.doc) })

  // past the last step of a drawing comes the first of the next chapter
  const beside = (slot: HTMLElement, way: -1 | 1) => drawn[drawn.findIndex((d) => d.contains(slot)) + way] as HTMLElement | undefined
  return {
    join: (slot, player) => { players.set(slot, player); if (current?.contains(slot)) settle() },
    has: (slot, way) => !!beside(slot, way),
    name: (slot, way) => beside(slot, way)?.querySelector('h2')!.textContent ?? undefined,
    past: (slot, way) => {
      const to = beside(slot, way)
      if (!to) return
      const el = document.activeElement
      const keep = !el || !slot.contains(el) ? '' : el.matches('.iso-stage') ? '.iso-stage' : way > 0 ? '[data-next]' : '[data-prev]'
      entries.get(to.id)!.click()
      step = way > 0 ? 0 : 'last'
      held = keep
      settle()
    },
  }
}
