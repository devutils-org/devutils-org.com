import { tools, repoUrl, inLang } from './tools.ts'
import { pages, route } from './pages.ts'
import { words, type Lang } from './i18n.ts'
import { esc, pad, icon } from './html.ts'

// The tool cards of the home page: the first four, the ones to start with,
// are larger. A whole card leads to the tool's page; its repository keeps its
// own link.
export function toolCardsHtml(lang: Lang = 'en') {
  const w = words[lang].card
  const local = tools.map(t => inLang(t, lang))
  return local
      .map((t, i) => {
        const page = pages.find((p) => p.key === t.id && p.lang === lang)
        const name = page ? `<a class="card-link" href="${route(page)}">${t.name}</a>` : t.name
        return `
    <article class="tool-card glass reveal${i < 4 ? ' featured' : ''}" style="--tc:${t.color};--d:${(i % 4) * 0.06}s" data-i="${i}">
      <div>
        <span class="tool-glyph">${t.glyph}</span>
        <small>${pad(i)} / ${t.verb.toUpperCase()}</small>
        <span class="status">${t.status}</span>
      </div>
      <h3>${name}</h3>
      <p class="line">${esc(t.line)}</p>
      <p class="body">${esc(t.body)}</p>
      <span class="spacer"></span>
      <div class="tool-links">
${t.repoPrivate ? `<span class="repo-unavailable" aria-disabled="true" title="${words[lang].repoPrivate}">${w.repoPrivate}</span>` : `<a href="${repoUrl(t)}">${words[lang].repository} ${icon('arrow-up-right')}</a>`}
        ${page ? `<span class="card-go" aria-hidden="true">${icon('arrow-right')}</span>` : `<span class="soon">${w.soon}</span>`}
      </div>
    </article>`
      })
      .join('')
}
