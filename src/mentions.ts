// Links a page's mentions of the other devutils tools to their pages: the first
// time a tool is named in the page's prose, its name becomes a link to the
// tool's page in the same language. Readers can follow a tool they meet in
// passing, and search engines see how the pages relate.
//
// Only the first mention links, and none when the page already links to that
// tool, so a page is not covered in repeated links. Names inside links, code,
// headings, buttons and labels stay as they are: a heading or a button is not
// the place for an inline link, and code shows a name as typed.

import type { Lang } from './i18n.ts'
import { pageOf, route } from './pages.ts'
import { tools } from './tools.ts'

// elements whose text is left alone; void elements never hold text
const SKIP = new Set(['a', 'code', 'pre', 'kbd', 'samp', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'button', 'label', 'summary',
  'script', 'style', 'svg', 'textarea', 'select', 'option', 'title', 'small'])
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])

const escapeRe = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// a name standing as a word: not part of a longer word, a path or a domain
const mention = (name: string) => new RegExp(`(?<![\\w./@-])${escapeRe(name)}(?![\\w@-]|\\.\\w)`)

export function linkToolMentions(html: string, { lang, self }: { lang: Lang; self?: string }) {
  const pending = tools.filter((tool) => tool.id !== self).map((tool) => {
    const href = route(pageOf(tool.id, lang))
    return { name: tool.name, href, pattern: mention(tool.name) }
  }).filter((tool) => !html.includes(`href="${tool.href}"`) && !html.includes(`href="${tool.href}#`))
  if (!pending.length) return html

  const stack: string[] = []
  return html.replace(/(<!--[\s\S]*?-->|<(?:[^>"']|"[^"]*"|'[^']*')*>)|([^<]+)/g, (part, tag: string | undefined, text: string | undefined) => {
    if (tag) {
      const m = /^<(\/?)([a-zA-Z][\w-]*)/.exec(tag)
      if (m) {
        const name = m[2].toLowerCase()
        if (m[1]) {
          const at = stack.lastIndexOf(name)
          if (at >= 0) stack.length = at
        } else if (!VOID.has(name) && !tag.endsWith('/>')) stack.push(name)
      }
      return part
    }
    if (!text || !pending.length || stack.some((name) => SKIP.has(name))) return part
    return linkText(text)
  })

  // the earliest mention of a tool still unlinked becomes a link, then the rest of the text is searched;
  // the text is already escaped by the renderer, so the link goes in as is
  function linkText(text: string): string {
    let first: { at: number; length: number; tool: (typeof pending)[number] } | null = null
    for (const tool of pending) {
      const found = tool.pattern.exec(text)
      if (found && (!first || found.index < first.at)) first = { at: found.index, length: found[0].length, tool }
    }
    if (!first) return text
    pending.splice(pending.indexOf(first.tool), 1)
    const name = text.slice(first.at, first.at + first.length)
    return `${text.slice(0, first.at)}<a class="tool-mention" href="${first.tool.href}">${name}</a>${linkText(text.slice(first.at + first.length))}`
  }
}
