import { test } from 'node:test'
import assert from 'node:assert/strict'
import { linkToolMentions } from './mentions.ts'

test('the first mention of another tool links to its page, in the page’s language', () => {
  assert.equal(
    linkToolMentions('<p>Measured with Omniscient, then Omniscient again.</p>', { lang: 'en', self: 'aegis' }),
    '<p>Measured with <a class="tool-mention" href="/tools/omn/">Omniscient</a>, then Omniscient again.</p>')
  assert.equal(
    linkToolMentions('<p>Mesuré avec Omniscient.</p>', { lang: 'fr', self: 'aegis' }),
    '<p>Mesuré avec <a class="tool-mention" href="/fr/tools/omn/">Omniscient</a>.</p>')
})

test('a page does not link to itself, nor again to a tool it already links to', () => {
  assert.equal(linkToolMentions('<p>Aegis is fast.</p>', { lang: 'en', self: 'aegis' }), '<p>Aegis is fast.</p>')
  const linked = '<p><a href="/tools/omn/">the profiler</a> and Omniscient.</p>'
  assert.equal(linkToolMentions(linked, { lang: 'en', self: 'aegis' }), linked)
})

test('names in links, code, headings, buttons and attributes stay as they are', () => {
  const html = '<h2>Aegis</h2><code>xpac install</code><button>ATFQ</button><a href="/x">VMAnyware</a><img alt="Aegis"><span title="a > Aegis">x</span>'
  assert.equal(linkToolMentions(html, { lang: 'en', self: 'omn' }), html)
})

test('a name inside a longer word, a path or a domain is not a mention', () => {
  const html = '<p>distroproof-ci, distroproof.devutils-org.com, /usr/bin/xpac and Aegis-kernel.</p>'
  assert.equal(linkToolMentions(html, { lang: 'en', self: 'omn' }), html)
})

test('several tools in one sentence each get their first link, in reading order', () => {
  assert.equal(
    linkToolMentions('<li>xpac builds it, distroproof checks it, and xpac ships it.</li>', { lang: 'en', self: 'omn' }),
    '<li><a class="tool-mention" href="/tools/xpac/">xpac</a> builds it, <a class="tool-mention" href="/tools/distroproof/">distroproof</a> checks it, and xpac ships it.</li>')
})
