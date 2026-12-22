// Acronyms, spelled out. The first time an acronym appears in a card, a node or
// a step, its expansion follows it in brackets: "ARP (Address Resolution
// Protocol)"; after that it is an <abbr> whose title gives the expansion. The
// glossary (acronyms.json) holds one meaning per acronym, a page may override
// it, and a short French gloss is added on French pages when the English alone
// stays obscure. Text in `backticks` is code: shown as code, never expanded.

import glossary from './acronyms.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import { esc } from '../html.ts'

export interface Meaning { x?: string; fr?: string; en?: string; skip?: boolean }
export interface Entry extends Meaning { by?: Record<string, Meaning> }
export interface Glossary { terms: Record<string, Entry>; skip: string[] }

const g = glossary as Glossary
const TERMS = Object.keys(g.terms).sort((a, b) => b.length - a.length)
const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// a term, maybe in the plural (GPUs), not glued to a longer word
const RE = TERMS.length ? new RegExp(`(?<![\\p{L}\\p{N}_-])(${TERMS.map(escRe).join('|')})(s?)(?![\\p{L}\\p{N}_-])`, 'gu') : null

// the words that stand for an acronym on a page, in a language; undefined when the page leaves it alone
export function meaning(term: string, lang: Lang, page: string): string | undefined {
  const e = g.terms[term]
  if (!e) return undefined
  const m: Meaning = { ...e, ...(e.by?.[page] ?? {}) }
  if (m.skip || !m.x) return undefined
  if (lang === 'en') return m.en ?? m.x
  return m.fr ? `${m.x}, ${m.fr}` : m.x
}

// one expander per card, node or step: it remembers which acronyms it has already spelled out;
// context is all the text of that card, so an acronym the card already spells out somewhere is left short
export function expander(lang: Lang, page: string, context = '') {
  const all = context.toLowerCase()
  const seen = new Set<string>()
  const plain = (s: string, whole: string) => {
    if (!RE) return esc(s)
    let out = '', last = 0
    for (const m of s.matchAll(RE)) {
      const [hit, term, plural] = m
      const words = meaning(term, lang, page)
      out += esc(s.slice(last, m.index))
      last = m.index! + hit.length
      if (!words) { out += esc(hit); continue }
      const told = seen.has(term) || (whole + ' ' + all).toLowerCase().includes(words.split(',')[0].toLowerCase()) || /^\s*\(/.test(s.slice(last))
      seen.add(term)
      out += told ? `<abbr title="${esc(words)}">${esc(term)}</abbr>${plural}` : `${esc(term)}${plural} <span class="acr">(${esc(words)})</span>`
    }
    return out + esc(s.slice(last))
  }
  return (text: string) => text.split(/`([^`\n]+)`/).map((part, i) => (i % 2 ? `<code>${esc(part)}</code>` : plain(part, text))).join('')
}

// the same, for a single piece of text
export const expand = (text: string, lang: Lang, page: string) => expander(lang, page)(text)
