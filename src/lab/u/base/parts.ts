// The current site's design with the plain-words text: small helpers shared by
// the home page and Omniscient's page. The words and numbers come from the
// plain-words tests (clear/content.ts); the look is the real site's.
import './base.css'
import { esc } from '../clear/content.ts'
import { icon } from '../../../html.ts'

let cn = 0
/** the site's own copy box (initPage wires data-copy="#id") */
export const command = (c: string) => { const id = `c${cn++}`; return `<div class="command glass"><code id="${id}" tabindex="0">${esc(c)}</code><button data-copy="#${id}" type="button" aria-label="Copy the command">Copy</button></div>` }
export const arrow = (dir: 'right' | 'up-right' = 'right') => icon(dir === 'right' ? 'arrow-right' : 'arrow-up-right')

/** a number that opens to how it was measured, as one of the site's glass receipts */
export const proof = (c: { n: string; unit?: string; claim: string; how: string; more: string; fig?: string; tool?: [string, string] }, i: number, label: string) => `
  <article class="receipt glass reveal proof" style="--d:${(i % 2) * 0.08}s">
    <small>${String(i + 1).padStart(2, '0')} / ${label}</small>
    <p class="proof-n">${c.n}${c.unit ? `<span>${c.unit}</span>` : ''}</p>
    <h3>${c.claim}</h3>
    <details><summary>How do we know?</summary><div class="proof-body"><p>${c.how}</p><p>${c.more}</p>${c.fig ?? ''}${c.tool ? `<a class="inline-link" href="${c.tool[1]}">The ${c.tool[0]} page →</a>` : ''}</div></details>
  </article>`

/** glossary words open in place */
export function wireGlossary() {
  document.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button.g')
    if (!b) return
    const open = b.getAttribute('aria-expanded') !== 'true'
    b.setAttribute('aria-expanded', String(open))
    document.getElementById(b.getAttribute('aria-controls')!)!.hidden = !open
  })
}
