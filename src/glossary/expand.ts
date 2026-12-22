// Acronyms, spelled out. Every acronym in a card, a node or a step stands out
// and shows its expansion in a bubble on hover or tap: "ARP" → "Address
// Resolution Protocol". The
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

// every acronym becomes an <abbr> that shows its expansion in a bubble, on hover or on focus
// (a tap, on a phone), so the text keeps its flow; text in `backticks` stays code.
// page picks the meaning when an acronym changes sense from page to page; context is unused now
// that nothing is spelled out in brackets, and stays so that callers keep one shape.
export function expander(lang: Lang, page: string, _context = '') {
  const plain = (s: string) => {
    if (!RE) return esc(s)
    let out = '', last = 0
    for (const m of s.matchAll(RE)) {
      const [hit, term, plural] = m
      const words = meaning(term, lang, page)
      out += esc(s.slice(last, m.index))
      last = m.index! + hit.length
      out += words ? `<abbr class="acr" tabindex="0" data-x="${esc(words)}" aria-label="${esc(`${term}: ${words}`)}">${esc(term)}${plural}</abbr>` : esc(hit)
    }
    return out + esc(s.slice(last))
  }
  return (text: string) => text.split(/`([^`\n]+)`/).map((part, i) => (i % 2 ? `<code>${esc(part)}</code>` : plain(part))).join('')
}

// the same, for a single piece of text
export const expand = (text: string, lang: Lang, page: string) => expander(lang, page)(text)
