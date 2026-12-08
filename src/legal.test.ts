import { test } from 'node:test'
import assert from 'node:assert/strict'
import { legalLinks } from './legal.ts'
import { CONSENT_DEFAULTS, GTM_LOADER, SNIPPET, TAGS_JS, inject, missing } from '../scripts/analytics.ts'
import { withBookFooter } from './atfq-book/footer.ts'

const page = (footer: string) => `<!doctype html><html><head><meta charset="utf-8"></head><body><main></main><footer>${footer}</footer></body></html>`

test('the footer links lead to the privacy page and reopen the banner, in each language', () => {
  assert.match(legalLinks('en'), /<a href="\/privacy\/">Privacy &amp; cookies<\/a>/)
  assert.match(legalLinks('en'), /<a id="cookies" href="#cookies" data-consent-open>Cookie settings<\/a>/)
  assert.match(legalLinks('fr'), /href="\/fr\/privacy\/">Confidentialité<\/a>/)
  assert.match(legalLinks('fr'), /<a id="cookies" href="#cookies" data-consent-open>Gérer les cookies<\/a>/)
})

test('a page passes only with GTM, Cookie settings and the privacy link', () => {
  assert.deepEqual(missing(inject(page(legalLinks('fr')))), [])
  assert.deepEqual(missing(inject(page(''))), ['Cookie settings link', 'privacy page link'])
  assert.deepEqual(missing(page(legalLinks('en'))), ['GTM'])
  assert.deepEqual(missing('<meta http-equiv="refresh" content="0; url=/">'), [])
})

test('the book footer is added once, inside main', () => {
  const once = withBookFooter('<main><p>x</p></main>')
  assert.equal(withBookFooter(once), once)
  assert.deepEqual(missing(inject(`<head><meta charset="utf-8"></head>${once}`)), [])
})

test('du-tags.js for the other DevUtils sites runs the same consent defaults and GTM snippet as the pages', () => {
  for (const part of [CONSENT_DEFAULTS, GTM_LOADER]) {
    assert.ok(SNIPPET.includes(part))
    assert.ok(TAGS_JS.includes(part))
  }
  assert.ok(TAGS_JS.indexOf(CONSENT_DEFAULTS) < TAGS_JS.indexOf(GTM_LOADER))
  assert.match(TAGS_JS, /new URL\('\/consent\.js'/)
})
