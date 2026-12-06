// Omniscient's real page, rendered by the site's own tool-page engine
// (src/toolpage/render.ts), with the plain-words text in place of the current one.
import { renderToolPage, toolPageHtml } from '../../../toolpage/render.ts'
import { captures } from '../../../omn/parts.ts'
import { switcher } from '../common.ts'
import { omnClaims, g, requestBars, notes, omn, hatchDefs, familiesChart, repo } from '../clear/content.ts'
import { arrow, proof, wireGlossary } from './parts.ts'
import type { Page } from '../../../toolpage/types.ts'

const page = {
  id: 'omn',
  footer: 'finds out why a program is slow.',
  licensePath: '#license',
  nav: [['Slow how?', '#why'], ['The screen', '#interface'], ['Trust', '#trust'], ['Limits', '#limits'], ['Try it', '#steps'], ['Docs', { repo: '/tree/main/docs' }]],
  hero: {
    title: ['Why is my', 'program slow?'],
    copy: 'Omniscient finds out.<br />It watches a program while it runs and shows where its time goes.',
    primary: `Try it <span>${arrow()}</span>`,
  },
  sections: [
    {
      type: 'intro',
      id: 'overview',
      scene: 'intro',
      mark: { opacity: 0.65 },
      eyebrow: 'ONE TOOL / ONE QUESTION',
      title: ['Finds out why', 'a program is slow.'],
      text: omn.lede,
      columns: [
        ['It watches. It changes nothing.', 'Omniscient only observes your program while it runs. Free, open source, for Linux.'],
        ['For each number, how it knows.', 'What links each number to the request. For example, the network connection the request came in on.'],
        ['It says what it can’t measure.', 'Each computer allows different measurements. Omniscient checks what yours allows, and for each thing it can’t measure, it says why.'],
      ],
    },
    {
      type: 'html',
      id: 'why',
      scene: 'why',
      eyebrow: 'SLOW, BUT SLOW HOW?',
      title: ['Same program.', 'Three reasons to be slow.'],
      text: `Three ${g('request', 'requests')} to the same test server. Times in ${g('ms', 'milliseconds')}.`,
      body: `${hatchDefs}<div class="why-panel glass">${requestBars('big')}<p class="punch">Each needs a different fix. Omniscient tells you which.</p></div>`,
    },
    {
      type: 'terminal',
      id: 'interface',
      class: 'interface',
      scene: 'interface',
      mark: { opacity: 0.55 },
      eyebrow: 'THE REAL SCREEN / EXPLAINED',
      title: ['What you see', 'in the terminal.'],
      text: `This is Omniscient in a ${g('terminal', 'terminal')}, with one request opened. The notes below explain each part.`,
      pre: 'tui',
      size: '120 × 40',
      tabs: [{ name: 'Request', label: 'omn top / request', html: captures.request, caption: 'One request, from the moment it arrived to the moment it left.' }],
      after: `<ol class="notes-grid">${notes.map(([, t, d]) => `<li class="glass reveal"><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>`,
    },
    {
      type: 'html',
      id: 'trust',
      scene: 'trust',
      eyebrow: 'TESTED / WITH DISTROPROOF',
      title: ['Why you', 'can trust it.'],
      text: 'Every number opens to show how it was measured.',
      body: `<div class="receipts">${omnClaims.map((c, i) => proof(c, i, 'TESTED')).join('')}</div>`,
    },
    {
      type: 'cards',
      id: 'limits',
      scene: 'limits',
      eyebrow: 'GOOD TO KNOW',
      title: ['What it', 'can’t do.'],
      text: 'Omniscient says so when it can’t answer, instead of answering a different question.',
      cards: omn.limits.map((l, i) => ({ glyph: '✗', label: 'LIMIT', title: ['The graphics card', 'Saving to disk', 'Windows and macOS'][i], text: `It can’t ${l.charAt(0).toLowerCase()}${l.slice(1)}`, status: 'Can’t', tone: 'no' as const })),
    },
    {
      type: 'cards',
      id: 'steps',
      scene: 'steps',
      eyebrow: 'TRY IT / THREE STEPS',
      title: ['Install it.', 'Watch your program.'],
      text: 'Three steps, from download to your first answer.',
      cards: omn.steps.map((s, i) => ({ glyph: String(i + 1), label: 'STEP', title: s.t, text: s.d, ...(s.c ? { cmd: s.c } : {}) })),
    },
    {
      type: 'html',
      id: 'experts',
      scene: 'experts',
      eyebrow: 'FOR EXPERTS',
      title: ['The technical', 'details.'],
      text: 'How Omniscient measures, for those who want to know.',
      body: `<ul class="tech-list glass">${omn.tech.map((t) => `<li>${t}</li>`).join('')}</ul><div class="glass loop-figs" style="display:block;padding:24px;border-radius:18px">${familiesChart()}</div><a class="inline-link" href="${repo}">Source code and reference ${arrow('up-right')}</a>`,
    },
    {
      type: 'start',
      scene: 'start',
      eyebrow: 'FREE / OPEN SOURCE / FOR LINUX',
      title: ['Ask your program', 'where its time goes.'],
      text: 'Put your own command in place of <code>./your-program</code>.',
      command: 'omn top -- ./your-program',
      actions: `<a class="primary" href="${repo}/blob/main/docs/install.md">Install Omniscient <span>${arrow('up-right')}</span></a><a class="secondary" href="/lab/u/base/">All the tools</a>`,
      small: 'For Linux only · free and open source',
    },
  ],
} satisfies Page

// fill the frame ourselves so the page keeps only the sections above
// (the engine would add the current "In practice" stories and readings)
for (const [id, markup] of Object.entries(toolPageHtml(page))) document.getElementById(id)!.innerHTML = markup
document.querySelectorAll('#in-practice, #related-reading').forEach((el) => el.remove())
document.querySelectorAll('[data-section-link][href="#in-practice"], .page-contents a[href="#in-practice"]').forEach((el) => el.remove())
wireGlossary()
switcher('base')
await renderToolPage(page)
