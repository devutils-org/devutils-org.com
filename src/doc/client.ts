// A documentation page in the browser: its long sections read one item at a
// time (src/doc/explorer.ts). The page reads the same without it.

import { initPage } from '../page.ts'
import { initExplorers } from './explorer.ts'

export async function initDoc(fill: () => Promise<Record<string, string>>) {
  // the dev server serves the empty frame; the build fills it beforehand
  if (!document.querySelector('#main')?.firstElementChild) {
    for (const [id, markup] of Object.entries(await fill())) document.getElementById(id)!.innerHTML = markup
  }
  initPage({ scenes: {}, three: false })
  initExplorers(document.documentElement.lang === 'fr' ? 'fr' : 'en')
}
