// The book's chrome in the devutils art direction, applied to the exported
// pages at build time (scripts/prerender.ts): drawn icons in place of the
// generator's text glyphs, a search field in the bar, and an "On this page"
// list beside each page that has sections. The generator's content is left
// as it is; only its frame changes.

const svg = (path: string) =>
  `<svg class="i" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${path}</svg>`

const icons = {
  menu: svg('<path d="M4 6h16M4 12h16M4 18h10"/>'),
  search: svg('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
  out: svg('<path d="M7 17 17 7M7 7h10v10"/>'),
}

const slug = (text: string) =>
  text.replace(/<[^>]+>/g, '').toLowerCase().replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'

export function bookChrome(html: string) {
  html = html
    .replace('title="Contents (t)">☰</button>', `title="Contents (t)" aria-label="Contents">${icons.menu}</button>`)
    .replace(
      'title="Search (/ or s)">⌕</button>',
      `title="Search (/ or s)" aria-label="Search the book">${icons.search}<span class="search-label">Search</span><kbd>/</kbd></button>`,
    )
    .replace('title="Source">git</a>', `title="ATFQ on GitHub">GitHub ${icons.out}</a>`)

  // "On this page": the page's own sections, with ids to land on
  const main = html.indexOf('<main id="content" class="content">')
  const end = html.indexOf('</main>', main)
  if (main < 0 || end < 0) return html
  const used = new Set<string>()
  const sections: [string, string][] = []
  const body = html.slice(main, end).replace(/<h2>(.*?)<\/h2>/g, (_, inner: string) => {
    const label = inner.replace(/<small>.*?<\/small>/, '').replace(/<[^>]+>/g, '').trim()
    let id = slug(label)
    for (let n = 2; used.has(id); n++) id = `${slug(label)}-${n}`
    used.add(id)
    sections.push([id, label])
    return `<h2 id="${id}">${inner}</h2>`
  })
  const aside = sections.length < 2 ? '' :
    `<aside class="onpage" aria-labelledby="onpage-title"><p id="onpage-title">On this page</p><ol>${
      sections.map(([id, label]) => `<li><a href="#${id}">${label}</a></li>`).join('')}</ol></aside>`
  return `${html.slice(0, main)}<div class="read">${body}</main>${aside}</div>${html.slice(end + '</main>'.length)}`
}

// Kept self-contained: the build appends this function to the book's script.
// Marks the section being read in "On this page".
export function initBookOnPage() {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('.onpage a')]
  if (!links.length || !('IntersectionObserver' in window)) return
  const byId = new Map(links.map((a) => [decodeURIComponent(a.hash.slice(1)), a]))
  const heads = [...byId.keys()].map((id) => document.getElementById(id)).filter((h): h is HTMLElement => !!h)
  const mark = () => {
    const line = innerHeight * 0.3
    let current = heads[0]
    for (const h of heads) if (h.getBoundingClientRect().top <= line) current = h
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = heads[heads.length - 1]
    links.forEach((a) => a.removeAttribute('aria-current'))
    byId.get(current.id)?.setAttribute('aria-current', 'location')
  }
  const io = new IntersectionObserver(mark, { rootMargin: '0px 0px -60% 0px' })
  heads.forEach((h) => io.observe(h))
  addEventListener('scroll', mark, { passive: true })
  mark()
}
