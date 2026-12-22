import { cases } from './cases.ts'
import { esc as escape } from '../html.ts'
import { initTabs } from '../tabs.ts'
import { words, type Lang } from '../i18n.ts'

// what each tool's stories have in common; a tool with one story uses its title
const headings: Record<string, Record<Lang, [string, string]>> = {
  omn: { en: ['Called as a witness', 'on real projects.'], fr: ['Appelé comme témoin', 'sur de vrais projets.'] },
  distroproof: { en: ['What only broke', 'somewhere else.'], fr: ['Ce qui ne cassait', 'qu’ailleurs.'] },
  xpac: { en: ['What real packages', 'taught it.'], fr: ['Ce que de vrais paquets', 'lui ont appris.'] },
  atfq: { en: ['Two machines,', 'two explanations.'], fr: ['Deux machines,', 'deux explications.'] },
}

export function renderPractice(toolId: string, lang: Lang = 'en') {
  const stories = (cases[toolId] ?? []).map((story) => (lang === 'fr' ? { ...story, ...story.fr } : story))
  if (!stories.length) return ''
  const w = words[lang].practice
  const one = stories.length === 1
  const title = headings[toolId]?.[lang]
  return `<section class="section practice" id="in-practice" data-scene="practice" aria-labelledby="practice-title">
    ${toolId === 'distroproof' ? '<span id="case-study" aria-hidden="true"></span>' : ''}
    <div class="section-heading"><h2 id="practice-title">${one || !title ? escape(stories[0]!.title) : `${title[0]}<br />${title[1]}`}</h2></div>
    ${one ? '' : `<div class="capture-tabs glass" role="tablist" aria-label="${w.targets}">
      ${stories.map((story, i) => `<button type="button" role="tab" id="practice-tab-${i}" aria-controls="practice-panel-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${escape(story.target)}</button>`).join('')}
    </div>`}
    ${stories.map((story, i) => `<div class="practice-story glass" ${one ? '' : `role="tabpanel" tabindex="0" id="practice-panel-${i}" aria-labelledby="practice-tab-${i}"`} ${i ? 'hidden' : ''}>
      ${one ? '' : `<h3>${escape(story.title)}</h3>`}
      <dl>${[[w.problem, story.problem], [w.finding, story.finding], [w.result, story.outcome]].map(([label, text]) => `<div><dt>${label}</dt><dd>${escape(text ?? '')}</dd></div>`).join('')}</dl>
      <footer class="practice-evidence"><p>${escape(story.limit)}</p><small>${escape(story.kind)} · ${escape(story.evidence)}</small>${story.link ? `<a class="inline-link" href="${escape(story.link[0])}">${escape(story.link[1])} →</a>` : ''}</footer>
    </div>`).join('')}
  </section>`
}

export function initPractice(root: ParentNode = document) {
  root.querySelectorAll('.practice').forEach((section) => {
    const panels = [...section.querySelectorAll<HTMLElement>('[role="tabpanel"]')]
    // a story chosen by its tab shows at once, without waiting to fade in
    if (!panels.length) return
    initTabs([...section.querySelectorAll<HTMLElement>('[role="tab"]')], (index) => panels.forEach((panel, i) => {
      panel.hidden = i !== index
      if (i === index) panel.classList.add('in')
    }))
  })
}
