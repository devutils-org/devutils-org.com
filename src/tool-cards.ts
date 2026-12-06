import { tools, repoUrl, inLang } from './tools.ts'
import { pages, route } from './pages.ts'
import { words, type Lang } from './i18n.ts'
import { esc, pad, icon } from './html.ts'
import { situations } from './situations.ts'

// The tool cards: the Tools catalog's, and the home page's. With `flip`, a card
// turns over to the situation the tool answers, in plain words (src/situations.ts).
export function toolCardsHtml(lang: Lang = 'en', { flip = false } = {}) {
  const col = lang === 'fr' ? 1 : 0
  const w = words[lang].card
  const local = tools.map(t => inLang(t, lang))
  // the first card spans two of three columns; so does the last when a row would otherwise end with a hole
  const wideLast = (local.length + 1) % 3 === 2
  return local
      .map((t, i) => {
        const page = pages.find((p) => p.key === t.id && p.lang === lang)
        const s = flip ? situations.find((x) => x.id === t.id) : undefined
        const back = s ? `<div class="face back" id="back-${t.id}" hidden>
        <div><span class="tool-glyph" aria-hidden="true">${t.glyph}</span><small>${esc(s.tag[col])}</small></div>
        <h3>${esc(s.question[col])}</h3>
        <p class="body">${esc(s.benefit[col])}</p>
        <span class="spacer"></span>
        <div class="tool-links">${page ? `<a href="${route(page)}">${esc(t.name)} ${icon('arrow-right')}</a>` : `<span class="soon">${w.soon}</span>`}<button class="turn" type="button">${w.turnBack}</button></div>
      </div>` : ''
        const landing = page
          ? `<a href="${route(page)}">${w.landing} ${icon('arrow-right')}</a>`
          : `<span class="soon">${w.soon}</span>`
        return `
    <article class="tool-card glass reveal${i === 0 ? ' featured' : ''}${wideLast && i === local.length - 1 ? ' wide' : ''}${back ? ' flip-card' : ''}" style="--tc:${t.color};--d:${(i % 3) * 0.08}s" data-i="${i}"${back ? ' data-side="front"' : ''}>
      ${back ? '<div class="face front">' : ''}
      <div>
        <span class="tool-glyph">${t.glyph}</span>
        <small>${pad(i)} / ${t.verb.toUpperCase()}</small>
        <span class="status">${t.status}</span>
      </div>
      <h3>${t.name}</h3>
      <p class="line">${esc(t.line)}</p>
      <p class="body">${esc(t.body)}</p>
      <span class="spacer"></span>
      ${t.command ? `<code class="cmd">${esc(t.command)}</code>` : ''}
      <p class="note">${t.statusNote}${t.license ? ` · ${t.license}` : ''}</p>
      <div class="tool-links">
${t.repoPrivate ? `<span class="repo-unavailable" aria-disabled="true" title="${words[lang].repoPrivate}">${w.repoPrivate}</span>` : `<a href="${repoUrl(t)}">${words[lang].repository} ${icon('arrow-up-right')}</a>`}
        ${landing}
      </div>
      ${back ? `<button class="turn" type="button" aria-expanded="false" aria-controls="back-${t.id}">${icon('arrow-right')} ${w.turn}</button></div>${back}` : ''}
    </article>`
      })
      .join('')
}
