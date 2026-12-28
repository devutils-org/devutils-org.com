// The story from Aristotle to Linus Torvalds: the graph of the four lines that
// meet, the chapters, then what is known of who influenced whom.

import type { Lang } from '../i18n.ts'
import type { T } from '../stack/layers.ts'
import { esc } from '../html.ts'
import { expander } from '../glossary/expand.ts'
import { pageOf, route } from '../pages.ts'
import { stackHtml } from '../stack/render.ts'
import { frame, heading, link, overview, overviewName, refs, type Entry } from '../doc/frame.ts'
import { LANES, commits, chapters, links, myths, type Commit } from './content.ts'

const html = String.raw
const GAP = 18, WIDTH = GAP * LANES.length, DOT = 22, LEAD = 13
const at = (lane: number) => GAP / 2 + lane * GAP

// one row of the graph: the lines that pass, the curves that arrive, the dot
// a curve leaves its line in the row above; a line that stops there is cut short for it
function rail(c: Commit, before: Set<number>, after: Set<number>, next?: Commit) {
  const line = (lane: number, cls: string) => `<i class="${cls}" style="left:${at(lane)}px;--c:${LANES[lane].color}"></i>`
  const up = [...before].filter((l) => !c.ends?.includes(l)).map((l) => line(l, 'up'))
  const down = [...after].map((l) => line(l, next?.ends?.includes(l) ? 'down cut' : 'down'))
  const curves = (c.from ?? []).map((l) => `<path d="M${at(l)} ${-LEAD}C${at(l)} ${DOT * 0.35} ${at(c.lane)} ${-LEAD * 0.35} ${at(c.lane)} ${DOT}" stroke="${LANES[l].color}"/>`).join('')
  return `<span class="st-rail" aria-hidden="true">${up.join('')}${down.join('')}${curves ? `<svg width="${WIDTH}" height="${DOT}" viewBox="0 0 ${WIDTH} ${DOT}" fill="none" stroke-width="2">${curves}</svg>` : ''}<b style="left:${at(c.lane)}px"></b></span>`
}

function graph(lang: Lang, tx: (t: T) => string) {
  const active = new Set<number>()
  return commits.map((c, i) => {
    const before = new Set(active)
    active.add(c.lane)
    c.ends?.forEach((l) => active.delete(l))
    return html`<li class="${c.why ? 'st-merge' : ''}" style="--c:${LANES[c.lane].color}">${rail(c, before, active, commits[i + 1])}
      <span class="st-year">${tx(c.year)}</span>
      <span class="st-what"><a href="#${c.to}">${esc(tx(c.title))}</a>${c.why ? `<span>${esc(tx(c.why))}</span>` : ''}</span>
      <span class="st-lane">${tx(LANES[c.lane].name)}</span></li>`
  }).join('') + html`<li class="st-open"><span class="st-rail" aria-hidden="true">${[...active].map((l) => `<i style="left:${at(l)}px;--c:${LANES[l].color}"></i>`).join('')}</span><span class="st-year"></span><span class="st-what"><a href="#next">${lang === 'fr' ? 'Et après ?' : 'And then?'}</a></span></li>`
}

export function storyHtml(lang: Lang) {
  const tx = (t: T) => t[lang === 'fr' ? 1 : 0]
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  const page = (key: string) => route(pageOf(key, lang))
  const target = (to: string) => to.startsWith('ev:') ? `${page('library-history')}#${to.slice(3)}` : to.startsWith('fig:') ? `${page('library-figures')}#${to.slice(4)}` : to.startsWith('page:') ? page(to.slice(5)) : to
  const em = (s: string) => s.replace(/\*([^*]+)\*/g, '<em>$1</em>')
  // the text of a paragraph: links first, then the acronyms of what is left
  const writer = () => {
    const x = expander(lang, 'history')
    return (text: string) => em(text.split(/(\[[^\]]+\]\([^)\s]+\))/).map((part) => {
      const m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part)
      return m ? `<a href="${esc(target(m[2]))}">${esc(m[1])}</a>` : x(part)
    }).join(''))
  }

  const first = overview(overviewName(lang), t('From Aristotle to Linus Torvalds.', 'D’Aristote à Linus Torvalds.'),
    t('Twenty-three centuries separate the first study of reasoning from the Linux kernel. Hardly anyone along the way was aiming for the computer. Here is how philosophy, mathematics, physics and engineering came to meet in one.', 'Vingt-trois siècles séparent la première étude du raisonnement du noyau Linux. Presque personne, en chemin, ne visait l’ordinateur. Voici comment la philosophie, les mathématiques, la physique et l’ingénierie ont fini par s’y rencontrer.'), html`
    <h2 id="graph">${t('Four lines that end up meeting', 'Quatre lignes qui finissent par se rejoindre')}</h2>
    <p>${t('Read it like <code>git log --graph --reverse</code>, oldest first. A line is a subject, not a family tree: the people on it often never read one another.', 'À lire comme un <code>git log --graph --reverse</code>, du plus ancien au plus récent. Une ligne est un sujet, pas un arbre généalogique : souvent, les personnes qui s’y suivent ne se sont pas lues.')}</p>
    <ul class="st-key" aria-hidden="true">${LANES.map((l) => `<li style="--c:${l.color}">${tx(l.name)}</li>`).join('')}</ul>
    <ol class="st-log">${graph(lang, tx)}</ol>`)

  const told: Entry[] = chapters.map((c) => {
    const w = writer()
    return { id: c.id, name: tx(c.title), body: html`${heading(c.id, esc(tx(c.title)))}<p class="dm-when">${tx(c.years)}</p>
      ${c.text.map((p) => `<p>${w(tx(p))}</p>`).join('')}
      <p class="st-gives">${esc(tx(c.gives))}</p>
      ${refs('Sources', c.sources.map(([name, url]) => link(esc(url), name)), lang)}` }
  })

  const after: Entry[] = [
    { id: 'today', name: t('All of it, in one command', 'Tout cela, dans une commande'), body: heading('today', t('All of it, in one command', 'Tout cela, dans une commande')) + html`
      <pre><code>echo $((8 + 4 + 1)) &gt; ${t('thirteen', 'treize')}.txt</code></pre>
      <p>${t('The shell, a program written in C, reads a formal language and applies its rules. The processor adds in binary, with transistors arranged as Boole’s operations. The program and its data share one memory. To write the file, the shell asks the kernel, which keeps every program in its own space and shares out the processor.', 'Le shell, un programme écrit en C, lit un langage formel et en applique les règles. Le processeur additionne en binaire, avec des transistors disposés selon les opérations de Boole. Le programme et ses données partagent une même mémoire. Pour écrire le fichier, le shell s’adresse au noyau, qui garde chaque programme dans son espace et répartit le processeur.')}</p>
      <p>${t(`How to share it out is still an open question, and the one Aegis works on. To see these layers one by one, open <a href="${page('library')}">the computing stack</a>.`, `Comment bien le répartir reste une question ouverte, celle sur laquelle travaille Aegis. Pour voir ces couches une à une, ouvrir <a href="${page('library')}">la pile informatique</a>.`)}</p>` },
    { id: 'influence', name: t('Who really influenced whom', 'Qui a vraiment influencé qui'), body: heading('influence', t('Who really influenced whom', 'Qui a vraiment influencé qui'), t('Two ideas can look alike without one coming from the other.', 'Deux idées peuvent se ressembler sans que l’une vienne de l’autre.')) + html`<dl class="st-rows">${links.map((l) => { const w = writer(); return `<div><dt>${esc(tx(l.from))} <small class="${l.known ? 'yes' : 'no'}">${l.known ? t('documented', 'attesté') : t('not shown', 'non établi')}</small></dt><dd>${w(tx(l.text))}</dd></div>` }).join('')}</dl>` },
    { id: 'shortcuts', name: t('Often said, not quite true', 'Souvent dit, pas tout à fait vrai'), body: heading('shortcuts', t('Often said, not quite true', 'Souvent dit, pas tout à fait vrai')) + html`<dl class="st-rows">${myths.map((m) => { const w = writer(); return `<div><dt>${esc(tx(m.said))}</dt><dd>${w(tx(m.text))}</dd></div>` }).join('')}</dl>
      <p class="st-end">${t(`This story follows logic, computability, hardware and Unix. It leaves out much of the rest: other traditions of mathematics, databases, graphics, the Web, most of AI. <a href="${page('library-history')}">The history, event by event</a>, covers more of it, and <a href="${page('library-figures')}">the figures</a> say who did what.`, `Ce récit suit la logique, la calculabilité, le matériel et Unix. Il laisse de côté une grande partie du reste : d’autres traditions mathématiques, les bases de données, le graphisme, le Web, l’essentiel de l’IA. <a href="${page('library-history')}">L’histoire, événement par événement</a>, en couvre davantage, et <a href="${page('library-figures')}">les figures</a> disent qui a fait quoi.`)}</p>` },
  ]

  return stackHtml('story', lang, frame({
    key: 'library-story', flow: true,
    sections: [
      { entries: [first] },
      { name: t('The chapters', 'Les chapitres'), open: true, entries: told },
      { name: t('To go over it again', 'Pour y revenir'), open: true, entries: after },
    ],
  }, lang))
}
