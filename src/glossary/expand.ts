// Acronyms, spelled out. Every acronym in a card, a node or a step stands out
// and shows its expansion in a bubble on hover or tap: "ARP" → "Address
// Resolution Protocol". The
// glossary (acronyms.json) holds one meaning per acronym, a page may override
// it, and a short French gloss is added on French pages when the English alone
// stays obscure. A code name (names.json: A-0, Raft, CoWoS…) stands for nothing
// that could be spelled out: it is said in plain words instead. Text in `backticks` is code: shown as code, never expanded.

import glossary from './acronyms.json' with { type: 'json' }
import codeNames from './names.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import { esc } from '../html.ts'

export interface Meaning { x?: string; fr?: string; en?: string; skip?: boolean }
export interface Entry extends Meaning { by?: Record<string, Meaning> }
export interface Glossary { terms: Record<string, Entry>; skip: string[] }

const g = glossary as Glossary
// on: the pages where the name has this sense, when it has others
// title: a common word that is a name only in a title, left alone in the text
export interface CodeName { en: string; fr: string; on?: string[]; title?: true }
export const NAMES = codeNames as Record<string, CodeName>
const TERMS = [...new Set([...Object.keys(g.terms), ...Object.keys(NAMES)])].sort((a, b) => b.length - a.length)
const escRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// a term, maybe in the plural (GPUs), not glued to a longer word
const RE = TERMS.length ? new RegExp(`(?<![\\p{L}\\p{N}_-])(${TERMS.map(escRe).join('|')})(s?)(?![\\p{L}\\p{N}_-])`, 'gu') : null

// a code name in plain words; a page that gives the acronym another sense keeps its own
const plain = (term: string, lang: Lang, page: string) => { const n = NAMES[term]; return n && (n.on ? n.on.includes(page) : !g.terms[term]?.by?.[page]) ? n[lang] : undefined }

// the words that stand for an acronym on a page, in a language; undefined when the page leaves it alone
export function meaning(term: string, lang: Lang, page: string): string | undefined {
  const n = NAMES[term]?.title ? undefined : plain(term, lang, page), e = g.terms[term]
  if (n) return e?.x && !e.by?.[page]?.skip ? `${n} (${e.x})` : n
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
  // a code name is said once per text: it comes back too often to stand out each time
  const said = new Set<string>()
  const spelled = (s: string) => {
    if (!RE) return esc(s)
    let out = '', last = 0
    for (const m of s.matchAll(RE)) {
      const [hit, term, plural] = m
      const words = said.has(term) ? undefined : meaning(term, lang, page)
      if (words && term in NAMES) said.add(term)
      out += esc(s.slice(last, m.index))
      last = m.index! + hit.length
      out += words ? `<abbr class="acr" tabindex="0" data-x="${esc(words)}" aria-label="${esc(`${term}: ${words}`)}">${esc(term)}${plural}</abbr>` : esc(hit)
    }
    return out + esc(s.slice(last))
  }
  return (text: string) => text.split(/`([^`\n]+)`/).map((part, i) => (i % 2 ? `<code>${esc(part)}</code>` : spelled(part))).join('')
}

// the same, for a single piece of text
export const expand = (text: string, lang: Lang, page: string) => expander(lang, page)(text)

// what the acronyms and code names of a title mean, for the line under it: nobody
// should have to know the name to know what an article is about
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/[’'-]/g, ' ').toLowerCase()
export function decode(title: string, lang: Lang, page: string): [term: string, words: string][] {
  const out = new Map<string, string>()
  for (const [, term] of title.matchAll(RE!)) {
    // the page's own subject, which its overview explains
    if (page.split('/').at(-1) === term.toLowerCase()) continue
    const e = g.terms[term], n = plain(term, lang, page)
    const m = e && { ...e, ...(e.by?.[page] ?? {}) }
    const x = m && !m.skip ? (lang === 'en' ? m.en ?? m.x : m.x) : undefined, words = n ?? (lang === 'fr' ? m?.skip ? undefined : m?.fr : undefined)
    // a title that says it already: "Domain-Driven Design (DDD)"
    if ([x, words].some((w) => w && fold(title).includes(fold(w)))) continue
    const said = words && x ? `${words} (${x})` : words ?? x
    if (said) out.set(term, said)
  }
  return [...out]
}
export const decoded = (title: string, lang: Lang, page: string) => {
  const rows = decode(title, lang, page)
  return rows.length ? `<p class="dm-code">${rows.map(([term, words]) => `<span><b>${esc(term)}</b>${lang === 'fr' ? ' : ' : ': '}${esc(words)}</span>`).join('')}</p>` : ''
}
// the same for the contents, when the title is nothing but a code
export function gloss(title: string, lang: Lang, page: string) {
  const rest = title.replace(RE!, '').replace(/(^|\s)(l’|le|la|les|the|un|une|a|an|et|and|ou|or)(?=\s|$)|[\s’'/&(),.…]/giu, '')
  const [first, second] = decode(title, lang, page)
  return rest || second || !first ? undefined : first[1].replace(/ \([^)]*\)$/, '')
}
