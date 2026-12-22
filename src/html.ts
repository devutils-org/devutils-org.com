// The small pieces every page's HTML is written with, in the browser and in
// the build alike: escaping, card numbers and the link icons.

import type { Lang } from './i18n.ts'

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c)
export const pad = (i: number) => String(i + 1).padStart(2, '0')

// an icon from public/icons.svg, sized like the text beside it
export const icon = (name: string) => `<svg class="link-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><use href="/icons.svg#${name}"></use></svg>`

// a sign or a unit never starts a line alone: the space before it does not break
// (French " : ", " ; ", « … »; "4 GHz" everywhere). Code keeps its own spaces.
export function spaced(markup: string, lang: Lang) {
  let raw = 0
  return markup.replace(/<(?:[^>"']|"[^"]*"|'[^']*')*>|[^<]+/g, (part) => {
    if (part[0] === '<') { if (/^<(pre|code|textarea)\b/.test(part)) raw++; else if (/^<\/(pre|code|textarea)>/.test(part)) raw--; return part }
    if (raw) return part
    const units = part.replace(/(\d) (?=(?:[kMGTµmnpf]?(?:Hz|V|A|W|Ω|F|J|s|m|o|B|T|bit|bits)|[kMGT]i?[oB]|[kMGT]bit\/s|cm|min|h|ans|octets|bytes|cycles)(?![\p{L}\p{N}])|%|°)/gu, '$1\u00a0')
    const whole = units.replace(/(?<![\d.,])(\d{1,3}) (?=\d{3}(?!\d))/g, '$1\u00a0').replace(/(\u00a0\d{3}) (?=\d{3}(?!\d))/g, '$1\u00a0')
    return lang === 'fr' ? whole.replace(/ (?=[:;?!»](?:\s|$|[.,)]))/g, '\u00a0').replace(/« /g, '«\u00a0') : whole
  })
}
