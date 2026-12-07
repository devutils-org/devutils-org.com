// The footer every page of the atfq book carries: the site's privacy page and
// the "Cookie settings" link (src/legal.ts), like every other page of the site.
// scripts/prerender.ts adds it to dist/ on every build.

import { legalLinks } from '../legal.ts'

export const BOOK_FOOTER = `<footer class="book-footer"><a href="/tools/atfq/">ATFQ</a>${legalLinks('en')}</footer>`

export function withBookFooter(html: string): string {
  if (html.includes('class="book-footer"')) return html
  if (!html.includes('</main>')) throw new Error('the book page has no </main>; update src/atfq-book/footer.ts')
  return html.replace('</main>', `${BOOK_FOOTER}\n</main>`)
}
