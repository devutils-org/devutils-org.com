// A long section on one screen, on the model of the illustrated journey: its groups
// in a menu above, one line however many they are, the group's items on the left, one item on the right, read in
// up to four views. The markup is the plain section (src/doc/render.ts and
// src/lens/render.ts): without this script everything follows down the page.

import type { Lang } from '../i18n.ts'

interface Section {
  root: HTMLElement
  // the links to the groups, when there are several
  nav?: HTMLElement | null
  groups: HTMLElement[]
  items: HTMLElement[]
  // what the list says for an item, as HTML
  name?: (item: HTMLElement) => string
  // the page's own link to an item, instead of a list made here
  link?: (item: HTMLElement) => HTMLAnchorElement | null
  // the list goes after this child of its group; first without it
  after?: string
  // the values of data-v and their labels; an item only offers those it has
  views?: [key: string, label: string][]
  // links that lead elsewhere than here
  skip?: string
  // a link asks for an item the filter holds back: the page clears its filter
  reset?: () => void
}

// gives back a way to keep only some of the items; it says whether any is left
export function explore(s: Section, lang: Lang): ((test: (item: HTMLElement) => boolean) => boolean) | undefined {
  const { root, nav, groups, items, views = [] } = s
  if (!items.length) return
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  const pills = groups.map((g) => nav?.querySelector<HTMLAnchorElement>(`a[href="#${g.id}"]`) ?? null)
  const groupOf = (item: HTMLElement) => groups.findIndex((g) => g.contains(item))
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  // what is not on show stays within reach of the browser's search where it can open it
  const off = 'onbeforematch' in document.body ? 'until-found' : ''
  const show = (el: Element, on: boolean) => { if (on) el.removeAttribute('hidden'); else el.setAttribute('hidden', off) }
  const last = groups.map((g) => items.find((i) => g.contains(i))!) // the item left open in each group
  let kept = items
  let current = items[0], view = views[0]?.[0] ?? ''

  const picker = nav && groups.length > 1 ? groupPicker(nav) : null

  const entries = new Map<HTMLElement, HTMLAnchorElement>()
  if (s.link) for (const i of items) { const a = s.link(i); if (a) entries.set(i, a) }
  for (const g of groups) {
    g.classList.add('xp-group')
    if (!s.name) continue
    const list = document.createElement('nav')
    list.className = 'xp-list'
    list.setAttribute('aria-label', (g.querySelector('h2, h3') ?? root.querySelector('h2'))!.textContent!)
    for (const item of items.filter((i) => g.contains(i))) {
      const a = document.createElement('a')
      a.href = `#${item.id}`
      a.innerHTML = s.name(item)
      entries.set(item, a)
      list.append(a)
    }
    const lead = s.after && g.querySelector(s.after)
    if (lead) lead.after(list); else g.prepend(list)
  }

  // the views of an item and the way to the next one: one bar, carried from item to item
  const bar = document.createElement('div')
  bar.className = 'xp-bar'
  bar.innerHTML = `${views.length ? `<div class="xp-views" role="group" aria-label="${t('What to read', 'Que lire')}">${views.map(([k, label]) => `<button type="button" data-view="${k}">${label}</button>`).join('')}</div>` : ''}<div class="xp-move"><button type="button" data-way="-1" aria-label="${t('Previous', 'Précédent')}">←</button><button type="button" data-way="1" aria-label="${t('Next', 'Suivant')}">→</button></div>`
  const tabs = [...bar.querySelectorAll<HTMLButtonElement>('[data-view]')]
  const moves = [...bar.querySelectorAll<HTMLButtonElement>('[data-way]')]

  // the view asked for, or the first one the item has
  function read() {
    const blocks = [...current.querySelectorAll<HTMLElement>('[data-v]')]
    const has = (k: string) => blocks.some((b) => b.dataset.v === k)
    const on = has(view) ? view : views.find(([k]) => has(k))?.[0]
    for (const b of tabs) { b.hidden = !has(b.dataset.view!); b.setAttribute('aria-pressed', String(b.dataset.view === on)) }
    for (const b of blocks) show(b, b.dataset.v === on)
    // a column with nothing left to show gives its place up
    for (const c of new Set(blocks.map((b) => b.parentElement!))) if (c !== current) show(c, blocks.some((b) => b.parentElement === c && b.dataset.v === on))
    root.dataset.view = on ?? ''
  }

  function select(item: HTMLElement, animate = true) {
    const from = groupOf(current), to = groupOf(item)
    const held = bar.contains(document.activeElement) ? document.activeElement as HTMLElement : null
    current = item
    last[to] = item
    items.forEach((i) => show(i, i === item))
    if (item instanceof HTMLDetailsElement) item.open = true
    item.prepend(bar)
    read()
    held?.focus({ preventScroll: true })
    entries.forEach((a, i) => { if (i === item) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current') })
    groups.forEach((g, i) => show(g, i === to))
    pills.forEach((a, i) => { if (i === to) a?.setAttribute('aria-current', 'true'); else a?.removeAttribute('aria-current') })
    if (pills[to]) picker?.name(pills[to])
    moves.forEach((b) => b.setAttribute('aria-disabled', String(!kept[kept.indexOf(item) + Number(b.dataset.way)])))
    // the rows of links scroll sideways on a narrow screen, a long list down on a wide one
    const a = entries.get(item), box = a?.closest<HTMLElement>('nav, ol, ul')
    if (a && box) {
      box.scrollTo({ left: a.offsetLeft - (box.clientWidth - a.offsetWidth) / 2, top: a.offsetTop - (box.clientHeight - a.offsetHeight) / 2, behavior: animate && !calm.matches ? 'smooth' : 'auto' })
    }
    if (animate && to !== from && !calm.matches) groups[to].animate([{ opacity: 0, transform: `translateX(${to > from ? 72 : -72}px)` }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.16, 1, .3, 1)' })
  }

  const address = (item: HTMLElement) => history.replaceState(history.state, '', `#${item.id}`)
  // the item an address names, or holds
  function at(hash: string) {
    const el = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null
    if (!el || !root.contains(el)) return null
    const g = groups.indexOf(el), item = g < 0 ? items.find((i) => i.contains(el)) : kept.includes(last[g]) ? last[g] : kept.find((i) => el.contains(i)) ?? last[g]
    return item ? { el, item } : null
  }
  function open({ el, item }: { el: HTMLElement; item: HTMLElement }, animate = true) {
    if (!kept.includes(item)) s.reset?.()
    const inner = el.closest<HTMLElement>('[data-v]')
    if (inner && item.contains(inner)) view = inner.dataset.v!
    select(item, animate)
  }
  const anchor = picker?.box ?? nav
  function reveal(target: { el: HTMLElement; item: HTMLElement }, always = false) {
    const inside = target.el !== target.item && target.item.contains(target.el)
    const el = inside ? target.el : anchor ?? groups[groupOf(target.item)]
    const top = el.getBoundingClientRect().top
    if (always || top < 72 || top > innerHeight * .4) el.scrollIntoView({ block: 'start', behavior: always || calm.matches ? 'instant' : 'smooth' })
  }

  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]')
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || (s.skip && a.matches(s.skip))) return
    const target = at(a.hash)
    if (!target) return
    e.preventDefault()
    const near = [...entries.values()].includes(a) || a.parentElement === nav
    // a link met while reading is a step the Back button undoes
    if (near) address(target.item); else history.pushState(null, '', a.hash)
    open(target)
    if (!near) reveal(target)
  })
  bar.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('button')
    if (!b) return
    if (b.dataset.view) { view = b.dataset.view; read(); return }
    const to = kept[kept.indexOf(current) + Number(b.dataset.way)]
    if (to) { address(to); select(to) }
  })
  for (const i of items) {
    const head = i.querySelector<HTMLElement>(':scope > summary')
    if (head) { head.tabIndex = -1; head.addEventListener('click', (e) => { if (!(e.target as Element).closest('a')) e.preventDefault() }) }
    i.addEventListener('beforematch', (e) => open({ el: e.target as HTMLElement, item: i }, false))
  }
  const fromHash = () => { const target = at(location.hash); if (target) { open(target, false); reveal(target, true) } }
  addEventListener('hashchange', fromHash)
  addEventListener('popstate', fromHash)

  root.classList.add('xp')
  select(current, false)
  // the sections above fold into one screen after this script: aim once they have
  requestAnimationFrame(() => requestAnimationFrame(fromHash))

  return (test) => {
    kept = items.filter(test)
    entries.forEach((a, i) => { a.hidden = !kept.includes(i) })
    pills.forEach((a, i) => { if (a) a.hidden = !kept.some((k) => groups[i].contains(k)) })
    if (kept.length) select(kept.includes(current) ? current : kept[0], false)
    return kept.length > 0
  }
}

// the links to the groups, folded into a menu that says which one is on show
export function groupPicker(nav: HTMLElement) {
  const box = document.createElement('div'), button = document.createElement('button')
  box.className = 'xp-pick'
  button.type = 'button'
  nav.id ||= `${nav.className.split(' ')[0]}-menu`
  button.setAttribute('aria-controls', nav.id)
  nav.before(box)
  box.append(button, nav)
  const links = () => [...nav.querySelectorAll<HTMLAnchorElement>('a:not([hidden])')]
  const toggle = (on: boolean) => {
    button.setAttribute('aria-expanded', String(on))
    box.classList.toggle('open', on)
    const a = on && nav.querySelector<HTMLElement>('[aria-current]')
    if (a) nav.scrollTop = a.offsetTop - (nav.clientHeight - a.offsetHeight) / 2
  }
  toggle(false)
  const isOpen = () => box.classList.contains('open')
  button.addEventListener('click', () => toggle(!isOpen()))
  nav.addEventListener('click', (e) => { if ((e.target as Element).closest('a') && !e.metaKey && !e.ctrlKey && !e.shiftKey) { toggle(false); button.focus({ preventScroll: true }) } })
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) { toggle(false); button.focus() }
    const way = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (!way) return
    e.preventDefault()
    const was = isOpen(), list = links(), i = list.indexOf(document.activeElement as HTMLAnchorElement)
    if (!was) toggle(true)
    const to = i < 0 ? list.find((a) => a.hasAttribute('aria-current')) ?? list[0] : list[(i + way + list.length) % list.length]
    to?.focus()
  })
  box.addEventListener('focusout', (e) => { if (e.relatedTarget && !box.contains(e.relatedTarget as Node)) toggle(false) })
  document.addEventListener('pointerdown', (e) => { if (isOpen() && !box.contains(e.target as Node)) toggle(false) })
  return { box, name: (a: HTMLAnchorElement) => { button.innerHTML = a.innerHTML; button.style.cssText = a.style.cssText; button.setAttribute('aria-label', `${nav.getAttribute('aria-label')}: ${a.textContent!.trim()}`) } }
}

const all = (root: HTMLElement, sel: string) => [...root.querySelectorAll<HTMLElement>(sel)]

// every section of the page that reads this way
export function initExplorers(lang: Lang) {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)

  // a running story without drawings; with drawings, src/figures/deck.ts does the same
  const story = document.getElementById('journey')
  if (story && !story.querySelector('.hwf')) {
    explore({
      root: story, nav: story.querySelector<HTMLElement>('.hw-phases'), groups: all(story, '.hw-phase'), items: all(story, '.hw-step'), after: ':scope > h3',
      name: (i) => `<i>${i.querySelector('.hw-num')!.textContent}</i><span>${i.querySelector('h4')!.firstChild!.textContent!.trim()}</span>`,
    }, lang)
  }

  const catalog = document.getElementById('catalog')
  if (catalog) {
    explore({
      root: catalog, nav: catalog.querySelector<HTMLElement>('.hw-fams'), groups: all(catalog, '.hw-family'), items: all(catalog, '.hw-card'), after: '.hw-famline',
      name: (i) => i.querySelector('summary b')!.innerHTML,
      views: [['how', t('How it works', 'Fonctionnement')], ['formal', t('Statement and proof', 'Énoncé et preuve')], ['code', t('Example', 'Exemple')], ['facts', t('Numbers and limits', 'Chiffres et limites')], ['practice', t('Exercises', 'Exercices')], ['links', catalog.querySelector('.fx-sources') ? t('Links and sources', 'Liens et sources') : t('Links', 'Liens')]],
    }, lang)
  }

  // the trades: one card, in three views
  const trades = document.getElementById('specialties')
  if (trades) {
    explore({
      root: trades, groups: all(trades, '.sp-cards'), items: all(trades, '.sp-card'), name: (i) => i.querySelector('h3')!.innerHTML,
      views: [['how', t('The work', 'Le métier')], ['path', t('Getting there', 'S’y former')], ['market', t('Jobs', 'Débouchés')]],
    }, lang)
  }

  const quiz = document.getElementById('orientation')
  if (quiz) explore({ root: quiz, groups: all(quiz, '.qz'), items: all(quiz, '.qz-q'), name: (i) => `<i>${Number(i.id.slice(3)) + 1}</i><span>${i.querySelector('legend')!.innerHTML}</span>` }, lang)

  // the map of the stack: its drawing is the list
  const atlas = document.querySelector<HTMLElement>('.atlas')?.parentElement
  if (atlas) explore({ root: atlas, groups: all(atlas, '.atlas-body'), items: all(atlas, '.layer'), link: (i) => atlas.querySelector<HTMLAnchorElement>(`.diagram a[href="#${i.id}"]`) }, lang)

  const layers = document.getElementById('layers')
  if (layers) {
    for (const d of layers.querySelectorAll<HTMLDetailsElement>('.sec-list')) d.open = true
    explore({
      root: layers, groups: all(layers, '.sec-stack'), items: all(layers, '.sec-layer'),
      name: (i) => `<i>${i.querySelector('.num')!.textContent}</i><span>${i.querySelector('h3')!.innerHTML}</span>${i.querySelector('.sec-meter')!.outerHTML}`,
      views: [['how', t('Overview', 'Vue d’ensemble')], ['nodes', t('Nodes', 'Nœuds')]],
      // a node named in the journey opens on the graph (src/lens/client.ts)
      skip: '#journey a',
    }, lang)
  }
}
