// Adds Google Tag Manager, with Consent Mode v2 (everything denied until the visitor accepts),
// to every HTML page of dist/, whatever produced it (Vite shells, prerender, library, lab).
// The banner itself is public/consent.js. Redirect stubs (meta refresh) are left alone.
// Then it checks every page: GTM, the "Cookie settings" link and the privacy page link
// (src/legal.ts) must all be there, or the build fails.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export const GTM_ID = 'GTM-K4PSN427'

export const SNIPPET = `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}` +
  `gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});` +
  `try{var c=JSON.parse(localStorage.getItem('du-consent')||'null');if(c&&c.c==='granted'&&Date.now()-c.t<15724800000)gtag('consent','update',{analytics_storage:'granted'})}catch(e){}</script>` +
  `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f)})(window,document,'script','dataLayer','${GTM_ID}');</script>` +
  `<script src="/consent.js" defer></script>`

export function inject(html: string): string {
  if (html.includes(GTM_ID) || isRedirect(html)) return html
  const charset = html.match(/<meta\s+charset=[^>]*>/i)
  if (charset) return html.replace(charset[0], charset[0] + SNIPPET)
  const head = html.match(/<head[^>]*>/i)
  if (!head) return html
  return html.replace(head[0], head[0] + SNIPPET)
}

export const isRedirect = (html: string) => /http-equiv="refresh"/i.test(html)

// what a page lacks of the consent set-up; empty when it has it all
export function missing(html: string): string[] {
  if (isRedirect(html)) return []
  const lacks: string[] = []
  if (!html.includes(GTM_ID)) lacks.push('GTM')
  if (!/<a\b[^>]*\bdata-consent-open\b[^>]*>/.test(html)) lacks.push('Cookie settings link')
  if (!/<a\b[^>]*\bhref="\/(?:fr\/)?privacy\/"/.test(html)) lacks.push('privacy page link')
  return lacks
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : [])
}

if (import.meta.main ?? process.argv[1]?.endsWith('analytics.ts')) {
  let n = 0
  for (const file of walk('dist')) {
    const html = readFileSync(file, 'utf8')
    const out = inject(html)
    if (out !== html) { writeFileSync(file, out); n++ }
  }
  console.log(`analytics: GTM ${GTM_ID} added to ${n} pages`)
  const files = walk('dist')
  const failures = files.flatMap((file) => { const lacks = missing(readFileSync(file, 'utf8')); return lacks.length ? [`${file}: no ${lacks.join(', no ')}`] : [] })
  if (failures.length) {
    console.error(`analytics: ${failures.length} pages lack the consent set-up\n${failures.join('\n')}`)
    process.exit(1)
  }
  const checked = files.filter((file) => !isRedirect(readFileSync(file, 'utf8'))).length
  console.log(`analytics: ${checked} of ${checked} pages have GTM, Cookie settings and the privacy link`)
}
