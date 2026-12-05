// The redesign prototype: navigation, footer, icons and the small behaviours
// both pages share (copy buttons, tabs, filters).

export const svg = {
  arrow: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  out: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  copy: '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5.5" y="5.5" width="7" height="7" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M10.5 3.5h-6a1 1 0 0 0-1 1v6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
  check: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  cube: '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M13 2 23 7.5 13 13 3 7.5Z" fill="#a99bff" stroke="#17162a" stroke-width="1.4" stroke-linejoin="round"/><path d="M3 7.5 13 13v11L3 18.5Z" fill="#7d6ef2" stroke="#17162a" stroke-width="1.4" stroke-linejoin="round"/><path d="M23 7.5 13 13v11l10-5.5Z" fill="#6c5cf0" stroke="#17162a" stroke-width="1.4" stroke-linejoin="round"/></svg>',
  github: '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 .2a8 8 0 0 0-2.5 15.6c.4 0 .5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.4.7 0-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.6 7.6 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.8-3.6 4 .3.3.6.8.6 1.5v2.2c0 .2.1.5.6.4A8 8 0 0 0 8 .2Z"/></svg>',
}

export const copyable = (cmd: string, label = 'Copy the command') => `
  <div class="cmd"><code tabindex="0"><span aria-hidden="true">$ </span>${cmd.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code>
    <button type="button" class="copy" data-copy="${cmd.replace(/"/g, '&quot;')}" aria-label="${label}">${svg.copy}</button></div>`

// where this variant of the prototype lives (/lab/, /lab/aegis/, …)
export const opts: { base: string; themeSwitch: boolean; pages: Record<string, string> } = { base: '/lab/', themeSwitch: false, pages: {} }
// a tool's page: the redesigned one where this variant has it
export const toolHref = (id: string) => opts.pages[id] ?? `/tools/${id}/`

const themeButton = () => opts.themeSwitch ? `<button type="button" class="theme-switch" data-theme-switch aria-label="Switch between light and dark"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="5.2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 2.8a5.2 5.2 0 0 1 0 10.4Z" fill="currentColor"/></svg></button>` : ''

export const nav = (current: 'home' | 'tools') => `
  <a class="skip" href="#main">Skip to content</a>
  <header class="bar">
    <a class="brand" href="${opts.base}" aria-label="devutils, home">${svg.cube}<span>devutils</span></a>
    <nav aria-label="Main navigation">
      <a href="${opts.base}tools/"${current === 'tools' ? ' aria-current="page"' : ''}>Tools</a>
      <a href="/together/">How they fit</a>
      <a href="/contributions/">Contributions</a>
      <a href="/about/">About</a>
    </nav>
    ${themeButton()}<a class="btn ghost small" href="https://github.com/devutils-org" aria-label="devutils on GitHub">${svg.github}<span>GitHub</span></a>
  </header>`

export const footer = () => `
  <footer class="foot">
    <div class="wrap foot-grid">
      <div><a class="brand" href="${opts.base}">${svg.cube}<span>devutils</span></a><p>Linux tools that show their work. Built and tested in the open.</p></div>
      <nav aria-label="Tools"><strong>Ready</strong><a href="${toolHref('omn')}">Omniscient</a><a href="${toolHref('atfq')}">ATFQ</a><a href="${toolHref('distroproof')}">distroproof</a><a href="${toolHref('xpac')}">xpac</a></nav>
      <nav aria-label="In the lab"><strong>In the lab</strong><a href="${toolHref('vmanyware')}">VMAnyware</a><a href="${toolHref('aegis')}">Aegis</a><a href="${toolHref('archi-bench')}">Archi-Bench</a><a href="${toolHref('ui-ux-bench')}">UI-UX-Bench</a></nav>
      <nav aria-label="Project"><strong>Project</strong><a href="/together/">How they fit</a><a href="/contributions/">Contributions</a><a href="/blog/">Blog</a><a href="/about/">About</a></nav>
    </div>
    <div class="wrap foot-end"><span>MIT / Apache-2.0 for the released tools</span><a href="https://github.com/devutils-org">github.com/devutils-org ${svg.out}</a></div>
  </footer>`

export function wire() {
  // light / dark, remembered; the system's choice until then
  document.querySelector('[data-theme-switch]')?.addEventListener('click', () => {
    const root = document.documentElement
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
    root.dataset.theme = dark ? 'light' : 'dark'
    try { localStorage.setItem('lab-theme', root.dataset.theme) } catch {}
  })
  // copy buttons
  document.addEventListener('click', async (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-copy]')
    if (!b) return
    try { await navigator.clipboard.writeText(b.dataset.copy ?? '') } catch { return }
    const was = b.innerHTML
    b.innerHTML = svg.check
    b.classList.add('done')
    setTimeout(() => { b.innerHTML = was; b.classList.remove('done') }, 1400)
  })
  // tabs: arrow keys move between them, as the ARIA pattern asks
  for (const list of document.querySelectorAll<HTMLElement>('[role="tablist"]')) {
    const tabs = [...list.querySelectorAll<HTMLButtonElement>('[role="tab"]')]
    const pick = (t: HTMLButtonElement, focus = false) => {
      for (const o of tabs) {
        const on = o === t
        o.setAttribute('aria-selected', String(on))
        o.tabIndex = on ? 0 : -1
        document.getElementById(o.getAttribute('aria-controls') ?? '')!.hidden = !on
      }
      if (focus) t.focus()
    }
    list.addEventListener('click', (e) => { const t = (e.target as Element).closest<HTMLButtonElement>('[role="tab"]'); if (t) pick(t) })
    list.addEventListener('keydown', (e) => {
      const i = tabs.indexOf(document.activeElement as HTMLButtonElement)
      if (i < 0) return
      const vertical = list.getAttribute('aria-orientation') === 'vertical'
      const next = (vertical ? ['ArrowDown', 'ArrowRight'] : ['ArrowRight']).includes(e.key) ? 1 : (vertical ? ['ArrowUp', 'ArrowLeft'] : ['ArrowLeft']).includes(e.key) ? -1 : 0
      if (e.key === 'Home') { e.preventDefault(); pick(tabs[0], true) }
      else if (e.key === 'End') { e.preventDefault(); pick(tabs[tabs.length - 1], true) }
      else if (next) { e.preventDefault(); pick(tabs[(i + next + tabs.length) % tabs.length], true) }
    })
  }
  // a short rise as sections enter, once
  const io = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }, { rootMargin: '0px 0px -10% 0px' })
  for (const el of document.querySelectorAll('.rise')) io.observe(el)
}
