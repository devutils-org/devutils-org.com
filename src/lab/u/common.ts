// What the five universes (/lab/u/<name>/) share: the real outputs and data,
// and a small, neutral switcher between them for comparing (not part of any design).
export { tools, repoUrl } from '../../tools.ts'
export { demos, ready, lab, proof, crossings } from '../content.ts'
export { videoOf, player } from '../videos.ts'

export const universes = [
  ['bench', 'Bench'],
  ['shell', 'Shell'],
  ['field', 'Field guide'],
  ['proof', 'Proof'],
  ['transit', 'Transit'],
  ['runbook', 'Runbook'],
  ['label', 'Label'],
  ['data', 'Data story'],
  ['zine', 'Zine'],
  ['kit', 'Kit'],
  ['combo', 'Proof + Field + Data'],
  ['plain', 'Plain language'],
  ['clear', 'Plain + composition'],
  ['console', 'Console'],
  ['gazette', 'Gazette'],
  ['poster', 'Poster'],
  ['panel', 'Panel'],
  ['friendly', 'Friendly'],
  ['film', 'Film'],
  ['spec', 'Spec sheet'],
  ['collage', 'Collage'],
  ['index', 'Index'],
  ['scrap', 'Scrapbook'],
  ['base', 'Current site, new text'],
  ['base-tools', 'Current site, tools first'],
] as const

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c)

export function switcher(current: string) {
  const nav = document.createElement('nav')
  nav.setAttribute('aria-label', 'Design proposals')
  nav.style.cssText = 'position:fixed;left:12px;bottom:12px;max-width:calc(100% - 24px);flex-wrap:wrap;z-index:99;display:flex;gap:2px;padding:4px;background:#ffffffee;border:1px solid #0003;border-radius:8px;font:500 13px/1 system-ui,sans-serif;box-shadow:0 2px 10px #0002'
  nav.innerHTML = universes.map(([id, name], i) => `<a href="/lab/u/${id}/" title="${name}" aria-label="${i + 1}, ${name}" style="display:inline-flex;align-items:center;min-height:32px;padding:0 10px;border-radius:5px;color:#111;text-decoration:none;${id === current ? 'background:#111;color:#fff' : ''}"${id === current ? ' aria-current="page"' : ''}>${i + 1}<span class="sw-name" style="margin-left:6px">${name}</span></a>`).join('')
  document.body.append(nav)
  const mq = matchMedia('(max-width: 600px)')
  const fit = () => nav.querySelectorAll<HTMLElement>('.sw-name').forEach((s) => (s.style.display = mq.matches || !s.parentElement!.hasAttribute('aria-current') ? 'none' : ''))
  fit(); mq.addEventListener('change', fit)
}

export function copyButtons() {
  document.addEventListener('click', async (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-copy]')
    if (!b) return
    try { await navigator.clipboard.writeText(b.dataset.copy ?? '') } catch { return }
    const label = b.textContent
    b.textContent = 'Copied'
    setTimeout(() => (b.textContent = label), 1400)
  })
}

export const page = (id: string) => `/tools/${id}/`
