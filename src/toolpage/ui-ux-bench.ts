// UI-UX-Bench's landing page. Facts from the ui-ux-bench README,
// docs/protocole.md (state of 4 December 2026) and data.js. The gallery is
// served at ui-ux-bench.devutils-org.com; the repository is private.

import { icon } from '../html.ts'
import type { Page } from './types.ts'

export const GALLERY = 'https://ui-ux-bench.devutils-org.com/'

export default {
  id: 'ui-ux-bench',
  nav: [['Briefs', '#briefs'], ['Tools', '#tools'], ['Status', '#status']],
  hero: {
    title: ['Same brief.', 'Different tools.'],
    copy: 'AI design tools promise a lot.<br />Five identical briefs show what each one really adds.',
    primary: 'Open the gallery',
    site: [GALLERY, 'Open the gallery'],
  },
  sections: [
    {
      type: 'table',
      id: 'briefs',
      scene: 'briefs',
      title: ['Keep the content.', 'Change the tool.'],
      text: 'Every variant keeps the same content and features; only style, components and effects change. Brands, data and contacts are fictional.',
      head: ['Brief', 'Kind', 'What it must have'],
      rows: [
        ['Trace', 'SaaS landing page', 'pricing, a demo form'],
        ['Northstar', 'sales dashboard', 'a filterable order table'],
        ['Atelier Format', 'architecture studio’s site', 'an editorial direction'],
        ['Forme', 'catalogue', 'filters, a visible cart'],
        ['Orbit', 'task list', 'search, creation, status changes, counters'],
      ],
    },
    {
      type: 'prose',
      id: 'tools',
      scene: 'tools',
      title: ['Fourteen tools,', 'tried on each brief.'],
      paragraphs: [
        'Each one is tried where it is relevant, then in combinations. Paid access, licences and irrelevant cases are recorded, not counted as failures.',
      ],
      facts: [
        ['Agent instructions', 'Taste Skill, Impeccable, UI Skills, UI/UX Pro Max'],
        ['Component systems', 'shadcn/ui, Fluid Functionalism'],
        ['Effects', 'Magic UI, Aceternity UI, React Bits, Rare UI'],
        ['Catalogues', 'Uiverse and 21st.dev, with each component’s source and licence'],
        ['Animation', 'GSAP and Motion, with reduced motion checked'],
      ],
    },
    {
      type: 'prose',
      id: 'status',
      scene: 'status',
      title: ['No ranking yet,', 'and why.'],
      paragraphs: [
        'Each brief exists as a plain HTML page and an equivalent React page: that is what the 70 variants are compared with. Several variants are partial adaptations, and one generation proves nothing about a tool in general.',
        '240 desktop and mobile views have been checked for overflow, unnamed buttons, script errors and accessibility with Axe. Full workflows remain to be evaluated, so no overall grade is given.',
      ],
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Browse the briefs.', 'Compare the variants.'],
      text: 'Put two versions side by side, on desktop or mobile. Your reviews stay in your browser and export as JSON.',
      small: 'The repository is private for now',
      actions: `<a class="primary" href="${GALLERY}">Open the gallery ${icon('arrow-up-right')}</a>
        <a class="secondary" href="/#tools">All tools</a>`,
    },
  ],
} satisfies Page
