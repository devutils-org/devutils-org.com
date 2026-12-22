// The catalogue on one screen, on the model of the journey: a family among the
// numbered links, its parts on the left, the card of one part on the right, read in
// three views. The markup is the plain catalogue (src/doc/render.ts): without this
// script the cards fold and unfold down the page.

import type { Lang } from '../i18n.ts'

// returns whether the page has an explorer
export function initExplorer(lang: Lang): boolean {
  const root = document.querySelector<HTMLElement>('#catalog[data-explorer]')
  const nav = root?.querySelector<HTMLElement>('.hw-fams')
  if (!root || !nav) return false
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  const families = [...root.querySelectorAll<HTMLElement>('.hw-family')]
  const cards = [...root.querySelectorAll<HTMLDetailsElement>('.hw-card')]
  const pills = families.map((f) => nav.querySelector<HTMLAnchorElement>(`a[href="#${f.id}"]`)!)
  const familyOf = (card: HTMLElement) => families.findIndex((f) => f.contains(card))
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const off = 'onbeforematch' in document.body ? 'until-found' : ''
  const show = (el: HTMLElement, on: boolean) => { if (on) el.removeAttribute('hidden'); else el.setAttribute('hidden', off) }
  const last = families.map((f) => f.querySelector<HTMLDetailsElement>('.hw-card')!) // the part left open in each family
  let current = cards[0]

  // the parts of each family, as links to their cards
  const entries = new Map<HTMLElement, HTMLAnchorElement>()
  for (const f of families) {
    const list = document.createElement('nav')
    list.className = 'xp-list'
    list.setAttribute('aria-label', f.querySelector('h3')!.textContent!)
    for (const card of f.querySelectorAll<HTMLElement>('.hw-card')) {
      const a = document.createElement('a')
      a.href = `#${card.id}`
      a.innerHTML = card.querySelector('summary b')!.innerHTML
      entries.set(card, a)
      list.append(a)
    }
    f.querySelector('.hw-famline')!.after(list)
  }

  // the views of a card and the way to the next one: one bar, carried from card to card
  const bar = document.createElement('div')
  bar.className = 'xp-bar'
  bar.innerHTML = `<div class="xp-views" role="group" aria-label="${t('What to read', 'Que lire')}">${[t('How it works', 'Fonctionnement'), t('Numbers and limits', 'Chiffres et limites'), t('Links', 'Liens')].map((x, i) => `<button type="button" data-view="${i + 1}" aria-pressed="${i === 0}">${x}</button>`).join('')}</div><div class="xp-move"><button type="button" data-way="-1" aria-label="${t('Previous part', 'Pièce précédente')}">←</button><button type="button" data-way="1" aria-label="${t('Next part', 'Pièce suivante')}">→</button></div>`
  const moves = [...bar.querySelectorAll<HTMLButtonElement>('[data-way]')]

  function select(card: HTMLDetailsElement, animate = true) {
    const from = familyOf(current), to = familyOf(card)
    const held = bar.contains(document.activeElement) ? document.activeElement as HTMLElement : null
    current = card
    last[to] = card
    cards.forEach((c) => show(c, c === card))
    card.open = true
    card.querySelector('summary')!.before(bar)
    held?.focus({ preventScroll: true })
    entries.forEach((a, c) => { if (c === card) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current') })
    families.forEach((f, i) => show(f, i === to))
    pills.forEach((a, i) => { if (i === to) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current') })
    moves.forEach((b) => b.setAttribute('aria-disabled', String(!cards[cards.indexOf(card) + Number(b.dataset.way)])))
    // on a narrow screen both rows of links scroll sideways
    for (const a of [pills[to], entries.get(card)!]) a.parentElement!.scrollTo({ left: a.offsetLeft - (a.parentElement!.clientWidth - a.offsetWidth) / 2, behavior: animate && !calm.matches ? 'smooth' : 'auto' })
    if (animate && to !== from && !calm.matches) families[to].animate([{ opacity: 0, transform: `translateX(${to > from ? 72 : -72}px)` }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.16, 1, .3, 1)' })
  }
  const address = (card: HTMLElement) => history.replaceState(history.state, '', `#${card.id}`)
  // the card named by an address, wherever the link was
  const cardAt = (hash: string) => cards.find((c) => `#${c.id}` === decodeURIComponent(hash))
  const reveal = () => { const top = nav.getBoundingClientRect().top; if (top < 72 || top > innerHeight * .4) nav.scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' }) }

  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]')
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return
    const pill = pills.indexOf(a), card = pill < 0 ? cardAt(a.hash) : last[pill]
    if (!card) return
    e.preventDefault()
    // a link from elsewhere on the page is a step the Back button undoes
    if (root.contains(a)) address(card); else history.pushState(null, '', a.hash)
    select(card)
    if (!root.contains(a)) reveal()
  })
  bar.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('button')
    if (!b) return
    if (b.dataset.view) {
      root.dataset.view = b.dataset.view
      bar.querySelectorAll('[data-view]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)))
      return
    }
    const to = cards[cards.indexOf(current) + Number(b.dataset.way)]
    if (to) { address(to); select(to) }
  })
  for (const c of cards) {
    const s = c.querySelector('summary')!
    s.tabIndex = -1
    s.addEventListener('click', (e) => { if (!(e.target as Element).closest('a')) e.preventDefault() })
    c.addEventListener('beforematch', () => select(c, false))
  }
  const fromHash = () => { const card = cardAt(location.hash); if (card) { select(card, false); nav.scrollIntoView({ block: 'start', behavior: 'instant' }) } }
  addEventListener('hashchange', fromHash)
  addEventListener('popstate', fromHash)

  root.classList.add('xp')
  root.dataset.view = '1'
  select(current, false)
  // the journey above folds into one screen after this script: aim once it has
  requestAnimationFrame(() => requestAnimationFrame(fromHash))
  return true
}
