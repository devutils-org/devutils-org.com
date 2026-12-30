// What the documentation pages share: where each one lives, the names of its
// cards, and a block of code. The articles are in src/doc/manual.ts.

import type { Lang } from '../i18n.ts'
import { esc } from '../html.ts'
import names from './names.json' with { type: 'json' }
import type { Code } from './types.ts'

const html = String.raw
const root = (lang: Lang) => (lang === 'fr' ? '/fr' : '')

// where each doc page lives, and the prefix of its card anchors
export const DOC_PAGES = { 'mathematics': 'math', 'theoretical-cs': 'tcs', 'algorithms': 'algo', 'research-methodology': 'res', 'formal-methods': 'fm', hardware: 'hw', architecture: 'card', testing: 'card', performance: 'perf', 'system-architecture': 'card', 'product-owner': 'po', 'hardware/cpu': 'cpu', 'hardware/ram': 'ram', 'hardware/ssd': 'ssd', 'hardware/nic': 'nic', 'hardware/gpu': 'gpu', 'hardware/motherboard': 'motherboard', 'hardware/display': 'display', 'hardware/psu': 'psu', 'hardware/wifi': 'wifi', 'hardware/keyboard': 'keyboard', 'hardware/npu': 'npu', 'hardware/audio': 'audio', 'hardware/mouse': 'mouse', 'hardware/hdd': 'hdd', 'hardware/cooling': 'cooling', 'hardware/tpm': 'tpm', 'hardware/camera': 'camera', 'hardware/usb': 'usb', 'hardware/battery': 'battery', 'hardware/touch': 'touch', 'hardware/gps': 'gps', 'bare-metal': 'bm', 'boards/arduino-uno': 'uno', 'boards/nucleo-f401re': 'nucleo', 'boards/basys-3': 'basys' } as const
export type DocPage = keyof typeof DOC_PAGES
export const docHref = (page: DocPage, id: string, lang: Lang) => `${root(lang)}/library/${page}/#${DOC_PAGES[page]}-${id}`
export const docName = (page: DocPage, id: string, lang: Lang) => ((names as Record<string, Record<Lang, unknown>>)[page][lang] as Record<string, string>)[id] ?? id

// what a statement is worth, where an example comes from, how hard an exercise is
export const KINDS = { definition: { en: 'Definition', fr: 'Définition' }, theorem: { en: 'Theorem', fr: 'Théorème' }, assumption: { en: 'Assumption', fr: 'Hypothèse' }, empirical: { en: 'Observed', fr: 'Observé' }, approximation: { en: 'Approximation', fr: 'Approximation' }, thesis: { en: 'Thesis, not a theorem', fr: 'Thèse, pas un théorème' }, open: { en: 'Open question', fr: 'Question ouverte' }, rule: { en: 'Rule', fr: 'Règle' } }
export const STATUS = { computed: { en: 'worked out by hand', fr: 'calculé à la main' }, run: { en: 'output of a program that was run', fr: 'sortie d’un programme exécuté' }, simulated: { en: 'simulated numbers', fr: 'chiffres simulés' }, illustrative: { en: 'invented numbers', fr: 'chiffres inventés' } }
export const LEVELS = [{ en: 'Apply', fr: 'Appliquer' }, { en: 'Combine', fr: 'Combiner' }, { en: 'Prove or build', fr: 'Prouver ou construire' }]

// text with `inline code` in backticks, as the agents wrote it
export const codeBlock = (c: Code, x: (s: string) => string) => html`<figure class="hw-code"><figcaption><span>${x(c.caption)}</span>${c.file ? ` <a href="/${c.file}" download>${c.file.split('/').pop()}</a>` : ''}</figcaption><pre><code class="language-ts">${esc(c.text)}</code></pre></figure>`
