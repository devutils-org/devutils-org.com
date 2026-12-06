// Facts: the atfq-poc README (github.com/moha-bekh/atfq-poc, "Design Direction"
// and "Logo Concept"), this repository's README, src/style.css, src/shapes.ts,
// src/tools.ts and public/mark.svg.

import { icon } from '../html.ts'
import type { Page } from './types.ts'

const arrow = icon('arrow-up-right')

export default {
  meta: {
    id: 'design',
    name: 'Design',
    line: 'The mark, and what it stands for.',
    color: '#c9d4ff',
    repoUrl: 'https://github.com/devutils-org/devutils-org.com',
    license: 'MIT / Apache-2.0',
  },
  nav: [['Origin', '#origin'], ['The mark', '#mark'], ['Values', '#values'], ['Shapes', '#shapes'], ['Colour', '#colour']],
  hero: {
    title: ['One question.', 'Cut in glass.'],
    copy: 'A Q turned into a graph node.<br />The devutils mark, rendered in glass.',
    primary: 'Use the mark',
  },
  sections: [
    {
      type: 'intro',
      id: 'origin',
      scene: 'origin',
      eyebrow: 'WHERE IT COMES FROM',
      title: ['Born as a question.', 'Kept as an instrument.'],
      text: 'The mark was first drawn for ATFQ, “Ask The F*cking Question”, a collaborative computer-science learning platform built around the questions to ask before the answers. The brand concept, the logo, the interface mood and the Figma prototype were made in-house. atfq the terminal companion inherited the name, and devutils inherited the mark.',
      columns: [
        ['Geometric clarity.', 'Only circles and tangent lines, so the mark scales from a 16-pixel favicon to the 3D hero without redrawing.'],
        ['Open-source minimalism.', 'Clean and technical, in the visual language of the developer tools it sits beside.'],
        ['Functional abstraction.', 'It still reads as a Q, and it also suggests a graph node, a technical diagram and an eye.'],
      ],
    },
    {
      type: 'logo',
      id: 'mark',
      scene: 'mark',
      eyebrow: 'THE MARK / ANATOMY',
      title: ['A Q, a node,', 'an eye.'],
      text: 'Four parts, each with one meaning. The tail of the Q is not a stroke: it is a second circle linked to the first, like an edge in a graph.',
      src: '/mark.svg',
      alt: 'The devutils mark: a ring with a satellite circle at its lower right, around a large disc',
      caption: 'public/mark.svg · 62 × 62 · ice to violet gradient',
      parts: [
        ['RING', 'The question.', 'The outer circle is the question at the centre of the mark: open, universal and accessible.'],
        ['SATELLITE', 'A node in a graph.', 'Instead of a classic tail, a small circle attaches to the ring. One good question connects many areas of computer science.'],
        ['DISC', 'An eye.', 'The large inner circle makes an eye shape: vision and focus, the ability to see through complexity.'],
        ['ORBIT', 'Movement.', 'The circles sit on an orbit, which suggests discovery: learning as a path you follow, not a pile you accumulate.'],
      ],
    },
    {
      type: 'receipts',
      id: 'values',
      scene: 'glass',
      eyebrow: 'WHAT IT STANDS FOR',
      title: ['Three promises,', 'one look.'],
      text: 'The look follows what the tools promise. Every choice on the site comes back to one of these three.',
      cards: [
        { label: 'THE QUESTION', title: 'Ask before you answer.', text: 'The mark is a question first. The tools start from what you want to know, in plain words, before any number.' },
        { label: 'THE EVIDENCE', title: 'Proof beside every number.', text: 'A figure comes with where it was measured and what it does not cover. Nothing on the site asks to be taken on trust.' },
        { label: 'THE RESTRAINT', title: 'Quiet, so the content speaks.', text: 'A near-black ground, one light and few effects. The glass is the one flourish, and the page reads the same without it.' },
      ],
    },
    {
      type: 'cards',
      id: 'shapes',
      scene: 'shapes',
      eyebrow: 'ONE SHAPE PER TOOL',
      title: ['Same glass.', 'Different instrument.'],
      text: 'On the site the mark is cut in glass and leans away from your pointer. Each tool gets its own glass shape, which shows what the tool does.',
      cards: [
        { glyph: '?', label: 'ATFQ · HOME', title: 'The mark', text: 'The original Q: a question you can push around.' },
        { glyph: '◎', label: 'OMNISCIENT', title: 'A lens', text: 'Rings that line up and come into focus.' },
        { glyph: '⧉', label: 'DISTROPROOF', title: 'A matrix', text: 'Nine cubes, one per target, and your program hopping between them.' },
        { glyph: '▥', label: 'XPAC', title: 'A plan', text: 'Scattered packages that stack into one tidy column.' },
        { glyph: '◰', label: 'VMANYWARE', title: 'A definition', text: 'One cube that buds copies of itself, then takes them back.' },
      ],
    },
    {
      type: 'palette',
      id: 'colour',
      scene: 'colour',
      eyebrow: 'COLOUR',
      title: ['Near-black ground.', 'Ice to violet light.'],
      text: 'One dark ground, and one light that runs from ice to violet: the mark’s gradient, which the tools’ colours are taken from.',
      groups: [
        {
          label: 'The palette',
          colors: [
            ['Ground', '#050507', 'The night the tools work in'],
            ['Ice', '#e6fbff', 'Where the light starts'],
            ['Haze', '#c9d4ff', 'The middle of the mark'],
            ['Lilac', '#c3a8ff', 'Where the light ends'],
          ],
        },
      ],
    },
    {
      type: 'start',
      scene: 'start',
      eyebrow: 'USE THE MARK',
      title: ['One file.', 'Every page.'],
      text: 'The mark lives in one file. Use it as it is: one colour ramp, no redrawing.',
      actions: `<a class="primary" href="/mark.svg" download>Download mark.svg <span>${icon('arrow-down')}</span></a>
        <a class="secondary" href="https://github.com/moha-bekh/atfq-poc">Where it started: ATFQ <span>${arrow}</span></a>`,
      small: 'Mark and site under MIT / Apache-2.0 · first drawn for ATFQ',
    },
  ],
} satisfies Page
