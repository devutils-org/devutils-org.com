// The scientific foundations pages in the browser: the doc page script, drawings whose
// states follow one another, and a button to copy each program.

import type { Lang } from '../i18n.ts'
import { initDoc } from '../doc/client.ts'

export async function initFoundation(lang: Lang, fill: () => Promise<Record<string, string>>) {
  await initDoc(fill)
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)

  for (const fig of document.querySelectorAll<HTMLElement>('.fx-frames')) {
    const list = fig.querySelector('ol')!, items = [...list.children] as HTMLElement[]
    const bar = document.createElement('div')
    bar.className = 'fx-move'
    bar.innerHTML = `<button type="button" data-way="-1">← ${t('Before', 'Avant')}</button><button type="button" data-way="1">${t('Next', 'Suite')} →</button>`
    const [back, next] = bar.querySelectorAll('button')
    let at = 0
    const show = () => {
      items.forEach((li, i) => { li.hidden = i !== at })
      back.setAttribute('aria-disabled', String(at === 0))
      next.setAttribute('aria-disabled', String(at === items.length - 1))
    }
    bar.addEventListener('click', (e) => {
      const b = (e.target as Element).closest('button')
      if (b) { at = Math.min(items.length - 1, Math.max(0, at + Number(b.dataset.way))); show() }
    })
    fig.classList.add('one')
    list.removeAttribute('tabindex')
    list.setAttribute('aria-live', 'polite')
    list.after(bar)
    show()
  }

  for (const code of document.querySelectorAll<HTMLElement>('.hw-code')) {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'fx-copy'
    b.textContent = t('Copy', 'Copier')
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(code.querySelector('code')!.textContent!); b.textContent = t('Copied', 'Copié') } catch { b.textContent = t('Copy failed', 'Échec') }
      setTimeout(() => (b.textContent = t('Copy', 'Copier')), 1600)
    })
    code.querySelector('figcaption')!.append(b)
  }
}
