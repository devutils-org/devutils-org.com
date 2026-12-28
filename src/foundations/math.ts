// Text with formulas, for the scientific foundations pages. A formula is written in
// TeX between $ signs ($$ for one on its own line) and becomes MathML when the page
// is built: browsers draw it and screen readers read it without any script or font to
// load. Temml (MIT, no dependency) does the conversion and stays out of the browser.
// A link is written [label](id), [label](page:id) or [label](/library/…/).

import temml from 'temml'
import type { Lang } from '../i18n.ts'
import { esc } from '../html.ts'
import { DOC_PAGES, docHref, type DocPage } from '../doc/render.ts'

const cache = new Map<string, string>()
export function tex(source: string, display = false) {
  const key = `${display}${source}`
  let out = cache.get(key)
  if (!out) {
    out = temml.renderToString(source, { displayMode: display, throwOnError: true, annotate: false })
    if (display) out = `<span class="fx-math" tabindex="0">${out}</span>`
    cache.set(key, out)
  }
  return out
}

export function refHref(ref: string, prefix: string, lang: Lang) {
  if (ref.startsWith('http')) return ref
  if (ref.startsWith('/')) return `${lang === 'fr' ? '/fr' : ''}${ref}`
  if (!ref.includes(':')) return `#${prefix}-${ref}`
  const [page, id] = ref.split(':') as [DocPage, string]
  if (!(page in DOC_PAGES)) throw new Error(`link to an unknown page: ${ref}`)
  return docHref(page, id, lang)
}

const PARTS = /(`[^`\n]+`|\$\$[^$]+\$\$|(?<!\\)\$[^$\n]+(?<!\\)\$|\[[^\]\n]+\]\((?:https?:|\/|[a-z])[^)\s]*\)|\*\*[^*\n]+\*\*)/

// x spells out the acronyms of the plain text (src/glossary/expand.ts)
// a sign never leaves the formula it touches for the next line, and a formula too long
// for a phone takes a line of its own there, which scrolls
const glue = (markup: string) => markup.replace(/([(«“]\s?)?(<math>(?:(?!<\/math>).)*<\/math>)([).,;:!?…’”]+)?/gs, (all, before = '', math, after = '') => {
  if (math.replace(/<[^>]+>/g, '').length > 22) return `<span class="fx-glue fx-long" tabindex="0">${all}</span>`
  return before || after ? `<span class="fx-glue">${all}</span>` : all
})
export const richText = (prefix: string) => (x: (s: string) => string, lang: Lang) => (text: string) => glue(text.split(PARTS).map((part, i) => {
  if (i % 2 === 0) return x(part.replaceAll('\\$', '$'))
  if (part.startsWith('$$')) return tex(part.slice(2, -2).trim(), true)
  if (part[0] === '$') return tex(part.slice(1, -1))
  if (part[0] === '`') return x(part)
  if (part[0] === '*') return `<b>${x(part.slice(2, -2))}</b>`
  const [, label, ref] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part)!
  return `<a href="${refHref(ref, prefix, lang)}">${esc(label)}</a>`
}).join(''))
