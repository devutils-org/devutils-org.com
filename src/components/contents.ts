// The drawn components in the contents and on the overview of a manual: the
// Hardware page lists them all, the page of one of them its neighbours.

import type { Lang } from '../i18n.ts'
import { indexSection } from '../doc/frame.ts'
import { COMPONENTS, GROUPS, componentHref, type Component } from './list.ts'

const row = (c: Component, lang: Lang): [string, string] => [`<a href="${componentHref(c, lang)}">${c.name[lang]}</a>`, c.line[lang]]
const entries = (list: Component[], name: string, lang: Lang) => `<details><summary>${name}</summary><ul>${list.map((c) => `<li data-k="${c.url}"><a href="${componentHref(c, lang)}">${c.name[lang]}</a></li>`).join('')}</ul></details>`

// the drawn components at the end of the Hardware manual: in its contents, and on its overview by group
export function componentsIndex(lang: Lang) {
  const name = lang === 'fr' ? 'Anatomies dessinées' : 'Drawn anatomies'
  return {
    nav: entries(COMPONENTS, name, lang),
    overview: `<h2 id="components">${name}</h2>${GROUPS.map((g) => indexSection(`drawn-${g.id}`, g[lang], '', COMPONENTS.filter((c) => c.group === g.id).map((c) => row(c, lang)))).join('')}`,
  }
}

// the other components, from the page of one of them: all in its contents, its neighbours on its overview
export const componentsBeside = (url: string) => (lang: Lang) => {
  const here = COMPONENTS.find((c) => c.url === url)
  if (!here) throw new Error(`no component ${url}`)
  const others = COMPONENTS.filter((c) => c !== here), group = GROUPS.find((g) => g.id === here.group)!
  return {
    nav: entries(others, lang === 'fr' ? 'Les autres composants' : 'The other components', lang),
    overview: `<h2 id="beside">${lang === 'fr' ? 'À côté, dans la machine' : 'Beside it, in the machine'}</h2>${indexSection(`drawn-${group.id}`, group[lang], '', others.filter((c) => c.group === here.group).map((c) => row(c, lang)))}`,
  }
}
