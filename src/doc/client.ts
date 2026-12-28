// A page of the Library in the browser: its markup when the dev server serves
// the empty frame (the build fills it beforehand), then the site's own script.
// The page starts its manual itself (src/doc/manual-client.ts).

import type { Lang } from '../i18n.ts'
import { initPage } from '../page.ts'
import { initManual } from './manual-client.ts'

export async function initDoc(fill: () => Promise<Record<string, string>>) {
  if (!document.querySelector('#main')?.firstElementChild) {
    for (const [id, markup] of Object.entries(await fill())) document.getElementById(id)!.innerHTML = markup
  }
  initPage({ scenes: {}, three: false })
}

// a page that needs nothing more
export async function initText(lang: Lang, fill: () => Promise<Record<string, string>>) {
  await initDoc(fill)
  initManual(lang)
}
