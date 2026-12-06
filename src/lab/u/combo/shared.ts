// Shared frame for the combined direction: header with the skin switch, footer,
// claims that open to their evidence, tabs, copy buttons.
import './combo.css'
import { switcher } from '../common.ts'
import { hatchDefs } from './charts.ts'

export type Claim = { n: string; unit?: string; claim: string; how: string; condition: string; tool?: [string, string]; fig?: string; lab?: boolean }
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c)
export const page = (id: string, base = '') => base && id === 'omn' ? `${base}omn/` : `/tools/${id}/`

const skins = [['swiss', 'Swiss'], ['field', 'Field']] as const
const stored = () => { try { return localStorage.getItem('combo-skin') } catch { return null } }
export function initSkin() {
  const q = new URLSearchParams(location.search).get('skin')
  const s = q === 'field' || q === 'swiss' ? q : stored() === 'field' ? 'field' : 'swiss'
  document.documentElement.dataset.skin = s
}
initSkin()

export const header = (here: string) => `
<a class="skip" href="#main">Skip to content</a>
${hatchDefs}
<header class="top">
  <a class="mark" href="/lab/u/combo/">devutils</a>
  <nav aria-label="Main">${[['/lab/u/combo/', 'Home'], ['/tools/', 'Tools'], ['/together/', 'How they fit'], ['/contributions/', 'Contributions'], ['https://github.com/devutils-org', 'GitHub']].map(([h, t]) => `<a href="${h}"${h === here ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
  <div class="skin" role="group" aria-label="Art direction">${skins.map(([id, name]) => `<button type="button" data-skin="${id}" aria-pressed="false">${name}</button>`).join('')}</div>
</header>`

export const footer = () => `<footer class="foot"><span>devutils, open-source tools for Linux. MIT / Apache-2.0.</span><a href="https://github.com/devutils-org">github.com/devutils-org</a></footer>`

export const claimCard = (c: Claim, i: number) => `
  <li class="claim${c.lab ? ' is-lab' : ''}">
    <button type="button" aria-expanded="false" aria-controls="r${i}" id="b${i}">
      <span class="n">${c.n}${c.unit ? `<small>${c.unit}</small>` : ''}</span>
      <span class="c">${c.claim}</span>
      <span class="ask">How is this known?</span>
    </button>
    <div class="receipt" id="r${i}" role="region" aria-labelledby="b${i}" hidden>
      ${c.fig ?? ''}
      <dl>
        <div><dt>How</dt><dd>${c.how}</dd></div>
        <div><dt>Condition</dt><dd>${c.condition}</dd></div>
        ${c.tool ? `<div><dt>Tool</dt><dd><a href="${c.tool[1]}">${c.tool[0]}</a>${c.lab ? ', lab work' : ''}</dd></div>` : ''}
      </dl>
    </div>
  </li>`

export function wire(current: string, onTab?: (i: number) => void) {
  const setSkin = (s: string) => {
    document.documentElement.dataset.skin = s
    try { localStorage.setItem('combo-skin', s) } catch { /* private mode */ }
    document.querySelectorAll('button[data-skin]').forEach((b) => b.setAttribute('aria-pressed', String((b as HTMLElement).dataset.skin === s)))
  }
  setSkin(document.documentElement.dataset.skin ?? 'swiss')
  document.addEventListener('click', async (e) => {
    const t = e.target as Element
    const sk = t.closest<HTMLElement>('button[data-skin]')
    if (sk) { setSkin(sk.dataset.skin!); return }
    const cl = t.closest<HTMLButtonElement>('.claim > button')
    if (cl) {
      const open = cl.getAttribute('aria-expanded') !== 'true'
      cl.setAttribute('aria-expanded', String(open))
      cl.querySelector('.ask')!.textContent = open ? 'Close the evidence' : 'How is this known?'
      document.getElementById(cl.getAttribute('aria-controls')!)!.hidden = !open
      return
    }
    const cp = t.closest<HTMLButtonElement>('[data-copy]')
    if (cp) { try { await navigator.clipboard.writeText(cp.dataset.copy ?? ''); cp.textContent = 'Copied'; setTimeout(() => (cp.textContent = 'Copy'), 1400) } catch { /* no clipboard */ } }
  })
  const tabs = [...document.querySelectorAll<HTMLButtonElement>('[role=tab]')]
  const select = (i: number) => {
    tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1 })
    const panel = document.getElementById(tabs[i].getAttribute('aria-controls')!)!
    panel.setAttribute('aria-labelledby', tabs[i].id)
    onTab?.(i)
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i))
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (d) { const n = (i + d + tabs.length) % tabs.length; select(n); tabs[n].focus() }
    })
  })
  switcher(current)
}
