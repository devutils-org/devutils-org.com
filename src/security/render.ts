// The library's security view, as HTML: the graph's frame (drawn by
// src/security/client.ts), the stack seen from security, the specialties, the
// orientation questions, and how the page was made. Everything reads without
// JavaScript: the graph is the one part that needs it.

import type { Lang } from '../i18n.ts'
import { esc } from '../html.ts'
import { allLayers, layerOf, stack } from '../stack/layers.ts'
import { colorOf, stackHtml } from '../stack/render.ts'
import { securityData, type SecNode, type NodeType } from './data.ts'

const html = String.raw

export const TYPE_COLOR: Record<NodeType, string> = {
  attaque: '#ff8fab', faille: '#f2c46d', defense: '#5fe0b5', pratique: '#a9abff', concept: '#82e9ff',
}

export function securityWords(lang: Lang) {
  const fr = lang === 'fr'
  const t = (en: string, french: string) => (fr ? french : en)
  return {
    t,
    types: {
      attaque: [t('Attacks', 'Attaques'), t('Attack', 'Attaque')],
      faille: [t('Flaws', 'Failles'), t('Flaw', 'Faille')],
      defense: [t('Defences', 'Défenses'), t('Defence', 'Défense')],
      pratique: [t('Practices', 'Pratiques'), t('Practice', 'Pratique')],
      concept: [t('Prerequisites', 'Notions'), t('Prerequisite', 'Notion à connaître')],
    } as Record<NodeType, [string, string]>,
    level: ['', t('beginner', 'débutant'), t('intermediate', 'intermédiaire'), t('advanced', 'avancé')],
    weight: [t('almost absent', 'quasi absente'), t('marginal', 'marginale'), t('important', 'importante'), t('central', 'centrale')],
    nodes: t('nodes', 'nœuds'),
    needs: t('Needs', 'Prérequis'),
  }
}
type W = ReturnType<typeof securityWords>

const layerName = (id: string, lang: Lang) => layerOf(id).name[lang === 'fr' ? 1 : 0]
const layerNum = (id: string) => {
  const i = stack.findIndex((l) => l.id === id)
  return i < 0 ? '' : String(i + 1).padStart(2, '0')
}
// the security view lists the stack from the top, like the map's diagram, with cryptography last
export const securityOrder = () => [...stack].reverse().map((l) => l.id).concat('security')

const meter = (v: number, max = 3) => `<span class="sec-meter" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<i${i < v ? ' class="on"' : ''}></i>`).join('')}</span>`

// ----- the graph's frame: the controls are built by the script -----
function graphSection(lang: Lang, w: W) {
  const t = w.t
  return html`<section class="sec-chapter" id="graph" aria-labelledby="graph-title">
    <div class="sec-head">
      <h2 id="graph-title">${t('The graph', 'Le graphe')}</h2>
      <p>${t('Each large circle is a layer; each dot is an attack, a flaw, a defence, a practice or a prerequisite. A dashed line means “builds on”. Click a dot for its card and the whole chain of prerequisites to learn, in order.', 'Chaque grand cercle est une couche ; chaque point est une attaque, une faille, une défense, une pratique ou une notion à connaître. Un trait pointillé veut dire « s’appuie sur ». Un clic sur un point affiche sa fiche et toute la chaîne de prérequis à apprendre, dans l’ordre.')}</p>
    </div>
    <div class="km">
      <figure class="km-graph">
        <figcaption class="sr">${t('Graph of security techniques by layer; the list below holds the same data', 'Graphe des techniques de sécurité par couche ; la liste plus bas donne les mêmes données')}</figcaption>
        <div class="km-bar" id="km-bar"></div>
        <div id="km-svg"><p class="km-wait">${t('The map needs JavaScript. Every node is also listed by layer below.', 'La carte a besoin de JavaScript. Chaque nœud est aussi listé par couche plus bas.')} <a href="#layers">${t('Read the list', 'Lire la liste')}</a></p></div>
        <p class="km-help">${t('Hover: neighbours · click: card and prerequisites · drag: move · Ctrl + wheel or pinch: zoom · names appear as you zoom in', 'Survol : voisins · clic : fiche et prérequis · glisser : déplacer · Ctrl + molette ou pincer : zoom · les noms apparaissent en zoomant')}</p>
      </figure>
      <aside class="km-panel" id="km-panel" aria-live="polite"></aside>
    </div>
  </section>`
}

// ----- the stack seen from security, with every node: the no-script reading of the graph -----
function nodeItem(n: SecNode, byId: Map<string, SecNode>, w: W) {
  const deps = (n.deps ?? []).map((d) => byId.get(d)).filter((d): d is SecNode => !!d)
  return html`<li class="sec-node" id="n-${n.id}" style="--tc:${TYPE_COLOR[n.type]}">
    <h4><i aria-hidden="true"></i>${esc(n.label)} <small>${w.types[n.type][1]}${n.level ? ` · ${w.level[n.level]}` : ''}</small></h4>
    <p>${esc(n.desc)}</p>
    ${deps.length ? `<p class="sec-deps"><b>${w.needs}</b> ${deps.map((d) => `<a href="#n-${d.id}">${esc(d.label)}</a>`).join(', ')}</p>` : ''}
  </li>`
}

function layersSection(lang: Lang, w: W) {
  const t = w.t
  const d = securityData(lang)
  const byId = new Map(d.nodes.map((n) => [n.id, n]))
  const spec = new Map(d.specs.map((s) => [s.id, s.label]))
  const types = Object.keys(TYPE_COLOR) as NodeType[]
  const rows = securityOrder().map((id) => {
    const l = d.layers.find((x) => x.id === id)
    if (!l) return ''
    const nodes = d.nodes.filter((n) => n.layer === id)
    const mix = types.map((ty) => [ty, nodes.filter((n) => n.type === ty).length] as const).filter(([, c]) => c)
    return html`<li class="sec-layer" id="layer-${id}" style="--lc:${colorOf(id)}">
      <div class="sec-row">
        <span class="num">${layerNum(id) || '·'}</span>
        <h3>${layerName(id, lang)}</h3>
        <span class="sec-weight" title="${t('Weight of security', 'Place de la sécurité')}">${meter(l.level)}<span>${w.weight[l.level]}</span></span>
      </div>
      <p class="sec-verdict">${esc(l.verdict)}</p>
      <span class="sec-mix" aria-hidden="true">${mix.map(([ty, c]) => `<i style="flex-grow:${c};background:${TYPE_COLOR[ty]}"></i>`).join('')}</span>
      <dl class="sec-sides">
        <div><dt>${t('Attacker', 'Côté attaque')}</dt><dd>${esc(l.attack)}</dd></div>
        <div><dt>${t('Defender', 'Côté défense')}</dt><dd>${esc(l.defense)}</dd></div>
      </dl>
      ${l.disciplines.length ? `<p class="sec-tags">${l.disciplines.map((s) => `<a class="layer-tag" href="#spec-${s}">${esc(spec.get(s) ?? s)}</a>`).join('')}</p>` : ''}
      ${nodes.length ? html`<details class="sec-list">
        <summary>${mix.map(([ty, c]) => `${c} ${w.types[ty][0].toLowerCase()}`).join(' · ')}</summary>
        <ul>${nodes.map((n) => nodeItem(n, byId, w)).join('')}</ul>
      </details>` : ''}
    </li>`
  }).join('')
  return html`<section class="sec-chapter" id="layers" aria-labelledby="layers-title">
    <div class="sec-head">
      <h2 id="layers-title">${t('Where security acts', 'Où la sécurité intervient')}</h2>
      <p>${t('The weight of security on each layer, from 0 (almost nothing) to 3 (the heart of the trade), what an attacker and a defender do there, and the specialties that work on it. The coloured bar is the share of each kind of node.', 'La place de la sécurité sur chaque couche, de 0 (presque rien) à 3 (cœur du métier), ce qu’y font un attaquant et un défenseur, et les spécialités qui y travaillent. La barre de couleur donne la part de chaque type de nœud.')}</p>
    </div>
    <ul class="sec-legend">${types.map((ty) => `<li><i style="background:${TYPE_COLOR[ty]}"></i>${w.types[ty][0]}</li>`).join('')}</ul>
    <ol class="sec-layers">${rows}</ol>
  </section>`
}

// ----- specialties: every card in the page; the script shows one beside the list -----
function specsSection(lang: Lang, w: W) {
  const t = w.t
  const d = securityData(lang)
  const count = (id: string) => d.nodes.filter((n) => n.disc?.includes(id)).length
  const list = (items: string[], ordered = false) => `<${ordered ? 'ol' : 'ul'}>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`
  const cards = d.specs.map((s) => html`<article class="sp-card" id="spec-${s.id}" aria-labelledby="spec-${s.id}-t">
    <h3 id="spec-${s.id}-t">${esc(s.label)}</h3>
    <p class="pitch">${esc(s.pitch)}</p>
    <dl class="sp-meters">
      <div><dt>${t('Open to juniors', 'Accessible en junior')}</dt><dd>${meter(s.entry)} ${s.entry}/3</dd></div>
      <div><dt>${t('Job offers', 'Offres d’emploi')}</dt><dd>${meter(s.demand)} ${s.demand}/3</dd></div>
      <div><dt>${t('Low-level depth', 'Profondeur bas niveau')}</dt><dd>${meter(s.depth)} ${s.depth}/3</dd></div>
    </dl>
    <div class="sp-grid">
      <div class="wide"><h4>${t('Day to day', 'Au quotidien')}</h4><p>${esc(s.day)}</p></div>
      <div><h4>${t('Who it suits', 'Pour qui')}</h4><p>${esc(s.mindset)}</p></div>
      <div><h4>${t('Grounding to have', 'Bases à avoir')}</h4>${list(s.base)}</div>
      <div class="wide"><h4>${t('From the 42 common core', 'Depuis le tronc commun de 42')}</h4><p>${esc(s.from42)}</p></div>
      ${s.projects42.length ? `<div><h4>${t('Related 42 projects', 'Projets 42 en rapport')}</h4><p class="sec-tags">${s.projects42.map((p) => `<span class="layer-tag">${esc(p)}</span>`).join('')}</p></div>` : ''}
      <div><h4>${t('Layers it works on', 'Couches touchées')}</h4><p class="sec-tags">${s.layers.map((l) => `<a class="layer-tag" href="#layer-${l}" style="--lc:${colorOf(l)}"><i aria-hidden="true"></i>${layerName(l, lang)}</a>`).join('')}</p></div>
      <div class="wide"><h4>${t('First steps', 'Premières étapes')}</h4>${list(s.start, true)}</div>
      <div><h4>${t('Where to train', 'Où s’entraîner')}</h4>${list(s.platforms)}</div>
      <div><h4>${t('Certifications', 'Certifications')}</h4>${list(s.certs)}</div>
      <div><h4>${t('Jobs', 'Postes')}</h4>${list(s.jobs)}</div>
      <div><h4>${t('Market', 'Marché')}</h4><p>${esc(s.market)}</p></div>
      ${s.neighbors.length ? `<div class="wide"><h4>${t('Bridges', 'Passerelles')}</h4><p class="sec-tags">${s.neighbors.map((x) => `<a class="layer-tag" href="#spec-${x}">${esc(d.specs.find((y) => y.id === x)?.label ?? x)}</a>`).join('')}</p></div>` : ''}
    </div>
    <p><button type="button" class="sec-btn" data-spec-map="${s.id}" hidden>${t(`See its ${count(s.id)} techniques on the map`, `Voir ses ${count(s.id)} techniques sur la carte`)}</button></p>
  </article>`).join('')
  return html`<section class="sec-chapter" id="specialties" aria-labelledby="specialties-title">
    <div class="sec-head">
      <h2 id="specialties-title">${t('Specialties', 'Spécialités')}</h2>
      <p>${t('Fifteen branches, each with its day-to-day work, what the 42 common core already gives, the 42 projects that lead to it, first steps and the market. The number counts the techniques of the map that belong to it.', 'Quinze branches, chacune avec son quotidien, ce que le tronc commun de 42 apporte déjà, les projets 42 qui y mènent, les premières étapes et le marché. Le chiffre compte les techniques de la carte qui relèvent de la branche.')}</p>
    </div>
    <div class="sp">
      <nav class="sp-list" aria-label="${t('Specialties', 'Spécialités')}"><ul>${d.specs.map((s) => `<li><a href="#spec-${s.id}" data-spec="${s.id}"><span>${esc(s.label)}</span><small>${count(s.id)}</small></a></li>`).join('')}</ul></nav>
      <div class="sp-cards">${cards}</div>
    </div>
  </section>`
}

// ----- orientation: the questions are plain radio buttons; the script ranks the branches -----
function quizSection(lang: Lang, w: W) {
  const t = w.t
  const g = securityData(lang).guide
  return html`<section class="sec-chapter" id="orientation" aria-labelledby="orientation-title">
    <div class="sec-head">
      <h2 id="orientation-title">${t('Orientation', 'Orientation')}</h2>
      <p>${esc(g.intro)}</p>
    </div>
    <div class="qz">
      <form id="qz-form">${g.questions.map((q, i) => html`<fieldset>
        <legend>${i + 1}. ${esc(q.q)}</legend>
        <div class="opts">${q.answers.map((a, j) => `<label><input type="radio" name="q${i}" id="q${i}a${j}" value="${j}" />${esc(a.a)}</label>`).join('')}</div>
      </fieldset>`).join('')}</form>
      <aside class="qz-res" aria-live="polite">
        <h3>${t('Your branches', 'Tes branches')}</h3>
        <p id="qz-note">${t('Answer the questions: the ranking updates with every answer. It needs JavaScript.', 'Réponds aux questions : le classement se met à jour à chaque réponse. Il a besoin de JavaScript.')}</p>
        <ul class="bars" id="qz-bars"></ul>
        <p><button type="button" class="sec-btn" id="qz-reset" hidden>${t('Clear my answers', 'Effacer mes réponses')}</button></p>
      </aside>
    </div>
  </section>`
}

// ----- how the page was made: AI-generated, with the prompt that started it -----
export const PROMPT = `dans un but pedagogique,

https://devutils-org.com/library/#data ,

Je veux bien que tu checkes ce lien. J'ai mis dedans toute la computing stack. C'est une sorte de map de la couche physique jusqu'à l'intelligence artificielle. Maintenant, l'idée, c'est d'étudier la cybersécurité et sur quel stack elle peut intervenir. Donc, par couche, tu me mets si la cybersécurité peut intervenir ou pas, quels sont les différentes méthodes, les différentes failles disponibles, les différentes pratiques, est-ce que c'est du pentest, est-ce que c'est du reverse, et je veux que tu me génères un artefact ou un site web avec le knowledge graph un peu à la Obsidian. Inspire-toi de ce site. https://portfolio.devutils-org.com/ Il y a un knowledge graph dedans. Je veux à peu près les mêmes dispositions, les mêmes dimensions et tout. Le but est de découvrir la cybersécurité en long et en large avant de choisir une direction comme le reverse, le malware ou autre. Ça serait bien aussi pour chaque méthode de mettre ses dépendances. Par exemple, si on parle de man in the middle, la dépendance, ça serait le protocole ARP à connaître pour pratiquer ce type d'attaque. Il te faut plus d'infos ou ça va pour toi ?

le but est de savoir dans quel branche de secu je dois me spe apres le tronc commun de 42, n'hesite pas a utilise des workflows multi-agent pour aller plus vite, parralelise les taches inde`

const PROMPT_EN = `for teaching purposes,

https://devutils-org.com/library/#data ,

Please check this link. I put the whole computing stack in it: a kind of map from the physical layer up to artificial intelligence. Now the idea is to study cybersecurity and which parts of the stack it can act on. So, layer by layer, tell me whether cybersecurity can act there or not, what the different methods are, the different flaws available, the different practices, whether it is pentesting, whether it is reverse engineering, and I want you to generate an artifact or a website with a somewhat Obsidian-like knowledge graph. Take inspiration from this site: https://portfolio.devutils-org.com/ There is a knowledge graph in it. I want roughly the same layout, the same dimensions and all. The goal is to discover cybersecurity far and wide before choosing a direction such as reverse engineering, malware or something else. It would also be good to give each method its dependencies. For example, for man in the middle, the dependency would be the ARP protocol, to know before practising that kind of attack. Do you need more information or is that fine?

the goal is to know which branch of security I should specialise in after the 42 common core; feel free to use multi-agent workflows to go faster, parallelise the independent tasks`

function madeSection(lang: Lang, w: W) {
  const t = w.t
  const d = securityData(lang)
  return html`<section class="sec-chapter sec-made" id="how-made" aria-labelledby="how-made-title">
    <div class="sec-head">
      <h2 id="how-made-title">${t('How this page was made', 'Comment cette page a été faite')}</h2>
      <p>${t('This page was generated by AI. Its text, its links between notions and its specialty cards were written by Claude (Anthropic), not by a security professional. It is a map for finding your way, not a reference.', 'Cette page a été générée par IA. Ses textes, ses liens entre notions et ses fiches de spécialités ont été écrits par Claude (Anthropic), pas par un professionnel de la sécurité. C’est une carte pour s’orienter, pas une référence.')}</p>
    </div>
    <div class="made-grid">
      <div>
        <h3>${t('Why', 'Pourquoi')}</h3>
        <p>${t('A student at 42 Paris, at the end of the common core, wanted to see cybersecurity as a whole before choosing a branch: on which layer of the stack each attack, flaw and defence lives, what each one requires you to know first, and what each specialty looks like day to day. The prompt below is the request as it was typed, unedited.', 'Un étudiant de 42 Paris, au bout du tronc commun, voulait voir la cybersécurité dans son ensemble avant de choisir une branche : sur quelle couche de la pile vit chaque attaque, chaque faille et chaque défense, ce qu’il faut connaître avant de la pratiquer, et à quoi ressemble chaque spécialité au quotidien. Le prompt ci-dessous est la demande telle qu’elle a été tapée, sans retouche.')}</p>
        <h3>${t('How', 'Comment')}</h3>
        <ol>
          <li>${t('Claude Opus 5.5, in Claude Code, read this library’s layers and the portfolio’s knowledge graph.', 'Claude Opus 5.5, dans Claude Code, a lu les couches de cette bibliothèque et le graphe de connaissances du portfolio.')}</li>
          <li>${t('Eight agents wrote in parallel: seven took a group of layers each, one the specialties and the questions. They shared one list of prerequisite ids so that links cross layers.', 'Huit agents ont écrit en parallèle : sept avaient chacun un groupe de couches, un les spécialités et les questions. Ils partageaient une même liste d’identifiants de prérequis, pour que les liens traversent les couches.')}</li>
          <li>${t(`A script merged the ${d.nodes.length} nodes and checked them: unique ids, prerequisites that exist, no cycle in the prerequisites, known specialties.`, `Un script a fusionné les ${d.nodes.length} nœuds et les a vérifiés : identifiants uniques, prérequis existants, aucun cycle dans les prérequis, spécialités connues.`)}</li>
          <li>${t('Eight more agents translated the French into English, keeping every id.', 'Huit autres agents ont traduit le français en anglais, en gardant chaque identifiant.')}</li>
        </ol>
        <h3>${t('Limits', 'Limites')}</h3>
        <p>${t('Those checks are about structure, not facts. Tools, real cases, certifications, 42 project names and the job market were not reviewed line by line by a person: check a technique in its own documentation before relying on it. Only practise these techniques on your own machines, on platforms made for it (Root-Me, Hack The Box, TryHackMe, pwn.college…) or within a scope you are authorised in writing to test.', 'Ces vérifications portent sur la structure, pas sur les faits. Outils, cas réels, certifications, noms de projets 42 et marché de l’emploi n’ont pas été relus ligne à ligne par une personne : vérifie une technique dans sa documentation avant de t’y fier. Ne pratique ces techniques que sur tes machines, sur des plateformes prévues pour (Root-Me, Hack The Box, TryHackMe, pwn.college…) ou dans un périmètre autorisé par écrit.')}</p>
      </div>
      <div>
        <h3>${t('The prompt', 'Le prompt')}</h3>
        <pre class="prompt" lang="fr">${esc(PROMPT)}</pre>
        ${lang === 'en' ? html`<details class="prompt-tr"><summary>English translation</summary><pre class="prompt">${esc(PROMPT_EN)}</pre></details>` : ''}
      </div>
    </div>
  </section>`
}

export function securityMain(lang: Lang) {
  const w = securityWords(lang)
  const d = securityData(lang)
  const t = w.t
  const nonC = d.nodes.filter((n) => n.type !== 'concept').length
  const figs = [
    [allLayers.filter((l) => d.layers.some((x) => x.id === l.id)).length, t('layers, cryptography included', 'couches, crypto comprise')],
    [d.layers.filter((l) => l.level >= 2).length, t('where security is important or central', 'où la sécurité est importante ou centrale')],
    [nonC, t('attacks, flaws, defences and practices', 'attaques, failles, défenses et pratiques')],
    [d.nodes.length - nonC, t('prerequisites', 'notions prérequises')],
    [d.specs.length, t('specialties', 'spécialités')],
  ] as const
  return html`<p class="ai-note"><b>${t('Generated by AI', 'Généré par IA')}</b> ${t('Written by Claude from one prompt, to explore security before choosing a branch.', 'Écrit par Claude à partir d’un seul prompt, pour explorer la sécurité avant de choisir une branche.')} <a href="#how-made">${t('The prompt and the method', 'Le prompt et la méthode')}</a></p>
    <ul class="sec-figs">${figs.map(([n, l]) => `<li><b>${n}</b><span>${l}</span></li>`).join('')}</ul>
    ${graphSection(lang, w)}
    ${layersSection(lang, w)}
    ${specsSection(lang, w)}
    ${quizSection(lang, w)}
    ${madeSection(lang, w)}`
}

export const securityHtml = (lang: Lang) => stackHtml('security', lang, securityMain(lang))
