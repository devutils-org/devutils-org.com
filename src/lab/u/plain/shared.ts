// The plain-language test: header, footer, inline glossary, copy buttons.
import './plain.css'
import { switcher } from '../common.ts'
import { hatchDefs } from '../combo/charts.ts'

export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c)

// glossary: a word you can open to read its meaning, right where it is
const words: Record<string, string> = {
  distro: 'A version of Linux put together by a project, such as Ubuntu, Fedora or Debian.',
  kernel: 'The core of Linux, which runs programs and talks to the hardware.',
  terminal: 'The window where you type commands.',
  package: 'A piece of software installed through a store-like system such as APT or Flatpak.',
  vm: 'A computer simulated inside your own, used for testing.',
  ms: 'A millisecond is a thousandth of a second. A microsecond (µs) is a millionth.',
  request: 'One job a program is asked to do, such as answering one visit to a website.',
  cache: 'Copies of files kept in memory so they open faster. Linux gives this memory back as soon as a program needs it.',
}
let n = 0
export const g = (key: keyof typeof words, label: string) => {
  const id = `gl${n++}`
  return `<button type="button" class="g" aria-expanded="false" aria-controls="${id}">${label}</button><span class="gdef" id="${id}" hidden> (${words[key]})</span>`
}

export const header = () => `
<a class="skip" href="#main">Skip to content</a>
${hatchDefs}
<header class="top">
  <a class="mark" href="/lab/u/plain/">devutils</a>
  <nav aria-label="Main"><a href="/lab/u/plain/#questions">Find a tool</a><a href="/tools/">All tools</a><a href="/together/">How they are tested</a><a href="https://github.com/devutils-org">GitHub</a></nav>
</header>`

export const footer = () => `<footer class="foot"><p>devutils: free, open-source tools for Linux, made in the open.</p><a href="https://github.com/devutils-org">github.com/devutils-org</a></footer>`

export const cmd = (c: string, label?: string) => `<div class="cmd">${label ? `<span class="cmd-l">${label}</span>` : ''}<code tabindex="0">${esc(c)}</code><button type="button" data-copy="${esc(c)}" aria-label="Copy: ${esc(c)}">Copy</button></div>`

export function wire(onTab?: (i: number) => void) {
  document.addEventListener('click', async (e) => {
    const t = e.target as Element
    const gl = t.closest<HTMLButtonElement>('.g')
    if (gl) {
      const open = gl.getAttribute('aria-expanded') !== 'true'
      gl.setAttribute('aria-expanded', String(open))
      document.getElementById(gl.getAttribute('aria-controls')!)!.hidden = !open
      return
    }
    const cp = t.closest<HTMLButtonElement>('[data-copy]')
    if (cp) { try { await navigator.clipboard.writeText(cp.dataset.copy ?? ''); cp.textContent = 'Copied'; setTimeout(() => (cp.textContent = 'Copy'), 1400) } catch { /* no clipboard */ } }
  })
  const tabs = [...document.querySelectorAll<HTMLButtonElement>('[role=tab]')]
  const select = (i: number) => {
    tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1 })
    document.getElementById(tabs[i].getAttribute('aria-controls')!)!.setAttribute('aria-labelledby', tabs[i].id)
    onTab?.(i)
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i))
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (d) { const k = (i + d + tabs.length) % tabs.length; select(k); tabs[k].focus() }
    })
  })
  switcher('plain')
}
