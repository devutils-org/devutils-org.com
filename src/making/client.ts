// The page on how the library is made, in the browser: the site's frame only.

import type { Lang } from '../i18n.ts'
import { initPage } from '../page.ts'

export async function initMaking(lang: Lang) {
  // the dev server serves the empty frame; the build fills it beforehand
  if (!document.querySelector('#main')?.firstElementChild) {
    for (const [id, markup] of Object.entries((await import('./render.ts')).makingHtml(lang))) document.getElementById(id)!.innerHTML = markup
  }
  initPage({ scenes: {}, three: false })
}
