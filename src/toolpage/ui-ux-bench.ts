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
      type: 'intro',
      id: 'briefs',
      scene: 'briefs',
      eyebrow: 'FIVE BRIEFS / ONE CONTENT',
      title: ['Keep the content.', 'Change the tool.'],
      text: 'Every variant keeps the same content and features; only style, components and effects change. Brands, data and contacts are fictional.',
      columns: [
        ['Conversion and data.', 'Trace, a SaaS landing page with pricing and a demo form; Northstar, a sales dashboard with a filterable order table.'],
        ['Direction and commerce.', 'Atelier Format, an architecture studio’s editorial site; Forme, a catalogue with filters and a visible cart.'],
        ['A business app.', 'Orbit, a task list with search, creation, status changes and counters.'],
      ],
    },
    {
      type: 'cards',
      id: 'tools',
      scene: 'tools',
      eyebrow: 'FOURTEEN TOOLS / FIVE FAMILIES',
      title: ['From instructions', 'to motion.'],
      text: 'Each tool is tried on each brief where it is relevant, then in combinations. Paid access, licences and irrelevant cases are recorded, not counted as failures.',
      cards: [
        { glyph: '✎', label: 'SKILLS', title: 'Instructions for the agent', text: 'Taste Skill, Impeccable, UI Skills and UI/UX Pro Max.' },
        { glyph: '▦', label: 'COMPONENTS', title: 'Component systems', text: 'shadcn/ui and Fluid Functionalism.' },
        { glyph: '✦', label: 'EFFECTS', title: 'Effects and components', text: 'Magic UI, Aceternity UI, React Bits and Rare UI.' },
        { glyph: '▤', label: 'CATALOGUES', title: 'Component catalogues', text: 'Uiverse and 21st.dev, recording each component’s source and licence.' },
        { glyph: '▶', label: 'ANIMATION', title: 'Animation libraries', text: 'GSAP and Motion, with reduced-motion behaviour checked.' },
        { glyph: '⇄', label: 'COMPARE', title: 'Side by side', text: 'Two versions next to each other, desktop or mobile. Reviews stay in your browser and export as JSON.' },
      ],
    },
    {
      type: 'receipts',
      id: 'status',
      scene: 'status',
      eyebrow: 'WHERE IT STANDS',
      title: ['Exploratory,', 'and says so.'],
      text: 'A single generation does not prove a general superiority. The protocol keeps subjective preference apart from measurements.',
      cards: [
        { label: 'BASELINES', title: 'Five reference pages.', text: 'Each brief exists as a plain HTML and an equivalent React page, the baseline every variant is compared with.' },
        { label: 'PROTOTYPES', title: '70 exploratory variants.', text: 'One per tool and brief, several of them partial adaptations. Their presence is not a comparative result.' },
        { label: 'BROWSER CHECKS', title: '240 initial views.', text: 'Desktop and mobile views checked for overflow, unnamed buttons and script errors, with Axe accessibility audits. Full workflows remain to be evaluated.' },
        { label: 'NO SCORE', title: 'No ranking without evidence.', text: 'No overall grade is given while the evidence is insufficient.' },
      ],
    },
    {
      type: 'start',
      scene: 'start',
      eyebrow: 'THE GALLERY / IN FRENCH',
      title: ['Browse the briefs.', 'Compare the variants.'],
      text: 'Every pattern, every tool and the comparison view, in the browser. Nothing to install.',
      small: 'The repository is private for now',
      actions: `<a class="primary" href="${GALLERY}">Open the gallery ${icon('arrow-up-right')}</a>
        <a class="secondary" href="/#tools">All tools</a>`,
    },
  ],
} satisfies Page
