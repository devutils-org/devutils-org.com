// The hardware view in the browser: a link to a card opens it, and one button
// opens or closes every card. The page reads the same without it.

import { initPage } from '../page.ts'
import type { Lang } from '../i18n.ts'

export async function initHardware(lang: Lang) {
  // the dev server serves the empty frame; the build fills it beforehand
  if (!document.querySelector('#main')?.firstElementChild) {
    const { hardwareHtml } = await import('./render.ts')
    for (const [id, markup] of Object.entries(hardwareHtml(lang))) document.getElementById(id)!.innerHTML = markup
  }
  initPage({ scenes: {}, three: false })

  const openHash = () => {
    const el = location.hash.length > 1 ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null
    if (el instanceof HTMLDetailsElement) { el.open = true; el.scrollIntoView({ block: 'start' }) }
  }
  addEventListener('hashchange', openHash)
  openHash()

  const cards = [...document.querySelectorAll<HTMLDetailsElement>('.hw-card')]
  const btn = document.getElementById('hw-toggle') as HTMLButtonElement | null
  if (btn) {
    const sync = () => { btn.textContent = cards.every((c) => c.open) ? btn.dataset.close! : btn.dataset.open! }
    btn.hidden = false
    btn.addEventListener('click', () => { const open = !cards.every((c) => c.open); cards.forEach((c) => { c.open = open }); sync() })
    cards.forEach((c) => c.addEventListener('toggle', sync))
  }
}
