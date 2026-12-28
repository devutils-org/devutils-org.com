// How the library's pages are made: said once, here, rather than at the foot of
// every page. What was asked, what the AI did, what was checked and what was not.

import { COMPONENTS, componentHref } from '../components/list.ts'
import type { Lang } from '../i18n.ts'
import { esc } from '../html.ts'
import { stackHtml } from '../stack/render.ts'
import { frame, heading, overview, overviewName, type Entry } from '../doc/frame.ts'

const html = String.raw

// the request the first map came from, as it was typed
export const PROMPT = `dans un but pedagogique,

https://devutils-org.com/library/#data ,

Je veux bien que tu checkes ce lien. J'ai mis dedans toute la computing stack. C'est une sorte de map de la couche physique jusqu'à l'intelligence artificielle. Maintenant, l'idée, c'est d'étudier la cybersécurité et sur quel stack elle peut intervenir. Donc, par couche, tu me mets si la cybersécurité peut intervenir ou pas, quels sont les différentes méthodes, les différentes failles disponibles, les différentes pratiques, est-ce que c'est du pentest, est-ce que c'est du reverse, et je veux que tu me génères un artefact ou un site web avec le knowledge graph un peu à la Obsidian. Inspire-toi de ce site. https://portfolio.devutils-org.com/ Il y a un knowledge graph dedans. Je veux à peu près les mêmes dispositions, les mêmes dimensions et tout. Le but est de découvrir la cybersécurité en long et en large avant de choisir une direction comme le reverse, le malware ou autre. Ça serait bien aussi pour chaque méthode de mettre ses dépendances. Par exemple, si on parle de man in the middle, la dépendance, ça serait le protocole ARP à connaître pour pratiquer ce type d'attaque. Il te faut plus d'infos ou ça va pour toi ?

le but est de savoir dans quel branche de secu je dois me spe apres le tronc commun de 42, n'hesite pas a utilise des workflows multi-agent pour aller plus vite, parralelise les taches inde`

export const PROMPT_EN = `for teaching purposes,

https://devutils-org.com/library/#data ,

Please check this link. I put the whole computing stack in it: a kind of map from the physical layer up to artificial intelligence. Now the idea is to study cybersecurity and which parts of the stack it can act on. So, layer by layer, tell me whether cybersecurity can act there or not, what the different methods are, the different flaws available, the different practices, whether it is pentesting, whether it is reverse engineering, and I want you to generate an artifact or a website with a somewhat Obsidian-like knowledge graph. Take inspiration from this site: https://portfolio.devutils-org.com/ There is a knowledge graph in it. I want roughly the same layout, the same dimensions and all. The goal is to discover cybersecurity far and wide before choosing a direction such as reverse engineering, malware or something else. It would also be good to give each method its dependencies. For example, for man in the middle, the dependency would be the ARP protocol, to know before practising that kind of attack. Do you need more information or is that fine?

the goal is to know which branch of security I should specialise in after the 42 common core; feel free to use multi-agent workflows to go faster, parallelise the independent tasks`

export function makingHtml(lang: Lang) {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  const page = (path: string, en: string, fr: string) => `<a href="${lang === 'fr' ? '/fr' : ''}/library/${path}/">${t(en, fr)}</a>`
  const section = (id: string, name: string, lead: string, body: string): Entry => ({ id, name, body: heading(id, name, lead) + body })
  const rows = (xs: [string, string][]) => `<dl class="mk-rows">${xs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`

  const sections = [
    section('origin', t('Where it comes from', 'D’où ça vient'), t('Each group of pages answers a question the maker of this site had.', 'Chaque groupe de pages répond à une question que se posait l’auteur du site.'), rows([
    [t('Maps of the trades', 'Cartes des métiers'), t(`A student at 42 Paris wanted to see all of security before choosing a branch: that is the ${page('security', 'Security', 'Sécurité')} map. The same idea was then applied to ${page('systems', 'systems engineering', 'l’ingénierie système')}, ${page('system-design', 'system design', 'le system design')}, ${page('ux', 'UX', 'l’UX')}, ${page('ai', 'AI', 'l’IA')}, ${page('embedded', 'embedded', 'l’embarqué')} and ${page('infra', 'infrastructure', 'l’infrastructure')}. ${page('product-owner', 'Product Owner', '')} has its own form, since that job does not live on the layers of the stack; its figures link to their sources.`, `Un étudiant de 42 Paris voulait voir toute la sécurité avant de choisir une branche : c’est la carte ${page('security', 'Security', 'Sécurité')}. La même idée a ensuite été appliquée à ${page('systems', '', 'l’ingénierie système')}, ${page('system-design', '', 'au system design')}, ${page('ux', '', 'à l’UX')}, ${page('ai', '', 'à l’IA')}, ${page('embedded', '', 'à l’embarqué')} et ${page('infra', '', 'à l’infrastructure')}. ${page('product-owner', '', 'Product Owner')} a sa propre forme, car ce métier ne se joue pas sur les couches de la pile ; ses chiffres renvoient à leurs sources.`)],
    [t('Documentation', 'Documentation'), t(`${page('hardware', 'Hardware', '')} describes everything that works behind an ordinary request. ${page('architecture', 'Code architecture', '')} looks inside an application, and ${page('system-architecture', 'System architecture', '')} one scale above. ${page('testing', 'Testing', '')} started from Robert C. Martin’s argument that code written with AI calls for far more tests. ${page('performance', 'Performance', '')} follows real slowdowns, measured for the page, from complaint to proof.`, `${page('hardware', '', 'Matériel')} décrit tout ce qui travaille derrière une requête banale. ${page('architecture', '', 'Architecture du code')} regarde à l’intérieur d’une application, et ${page('system-architecture', '', 'Architecture système')} une échelle au-dessus. ${page('testing', '', 'Tests')} est parti d’une idée de Robert C. Martin : du code écrit avec l’IA demande bien plus de tests. ${page('performance', '', 'Performance')} suit de vrais ralentissements, mesurés pour la page, de la plainte à la preuve.`)],
    [t('Scientific foundations', 'Fondements scientifiques'), t(`Five pages go under the rest: ${page('mathematics', 'mathematics', '')}, ${page('theoretical-cs', 'theoretical computer science', '')}, ${page('algorithms', 'algorithms', '')}, ${page('research-methodology', 'research methodology', '')} and ${page('formal-methods', 'formal methods', '')}. Each statement says whether it is proved, assumed or observed, and each example says whether it was run, worked out by hand, simulated or invented. The programs that were run can be downloaded.`, `Cinq pages passent sous les autres : ${page('mathematics', '', 'mathématiques')}, ${page('theoretical-cs', '', 'informatique théorique')}, ${page('algorithms', '', 'algorithmes')}, ${page('research-methodology', '', 'méthodologie de recherche')} et ${page('formal-methods', '', 'méthodes formelles')}. Chaque énoncé dit s’il est prouvé, supposé ou observé, et chaque exemple s’il a été exécuté, calculé à la main, simulé ou inventé. Les programmes exécutés se téléchargent.`)],
    [t('Components', 'Composants'), `${t('The Hardware page says what each part does. These open it up, level by level:', 'La page Matériel dit ce que fait chaque pièce. Celles-ci l’ouvrent, niveau par niveau :')} ${COMPONENTS.map((c) => `<a href="${componentHref(c, lang)}">${c.name[lang]}</a>`).join(', ')}.`],
  ])),
    section('method', t('How', 'Comment'), t('The text and the drawings of these pages were made by Claude Opus 5.5, then 5.6 (Anthropic), in Claude Code.', 'Les textes et les dessins de ces pages ont été faits par Claude Opus 5.5, puis 5.6 (Anthropic), dans Claude Code.'), rows([
    [t('A shared list', 'Une liste commune'), t('The parts or notions of a page are listed first, each with its identifier, so that cards, steps, drawings and other pages can point to one another.', 'Les pièces ou les notions d’une page sont d’abord listées, chacune avec son identifiant, pour que fiches, étapes, dessins et autres pages puissent se renvoyer les uns aux autres.')],
    [t('Agents in parallel', 'Des agents en parallèle'), t('Several agents then write at the same time: a family of cards or a group of layers each, and one for the running story.', 'Plusieurs agents écrivent ensuite en même temps : chacun une famille de fiches ou un groupe de couches, et un pour le fil rouge.')],
    [t('Drawings', 'Les dessins'), t('The isometric figures are drawn in code, one per zoom level, with the anatomy skill (MIT).', 'Les figures isométriques sont dessinées par du code, une par niveau de zoom, avec le skill anatomy (MIT).')],
    [t('Automatic checks', 'Des vérifications automatiques'), t('Tests make sure every link, step and prerequisite leads to something that exists, and that French and English hold the same content.', 'Des tests s’assurent que chaque lien, chaque étape et chaque prérequis mène à quelque chose qui existe, et que le français et l’anglais ont le même contenu.')],
    [t('A source to credit', 'Une source à citer'), t(`On the ${page('ai', 'AI', '')} map, the path through machine learning and deep learning follows the two-part video “La carte de l’IA” by Machine Learnia (in French).`, `Sur la carte ${page('ai', '', 'IA')}, le parcours du machine learning et du deep learning suit les deux vidéos « La carte de l’IA » de Machine Learnia.`)],
  ])),
    section('limits', t('What was not checked', 'Ce qui n’a pas été vérifié'), t('The tests look at the structure, not at the facts.', 'Les tests portent sur la structure, pas sur les faits.'), rows([
    [t('Facts and figures', 'Les faits et les chiffres'), t('No specialist reviewed them line by line. Durations and sizes are often orders of magnitude. Before relying on one, check the maker’s datasheet, the standard or the tool’s documentation.', 'Aucun spécialiste ne les a relus ligne à ligne. Les durées et les tailles sont souvent des ordres de grandeur. Avant de t’y fier, vérifie la fiche technique du constructeur, la norme ou la documentation de l’outil.')],
    [t('What ages', 'Ce qui vieillit'), t('Products, certifications and the job market change fast; some cards will fall behind.', 'Les produits, les certifications et le marché de l’emploi changent vite ; certaines fiches prendront du retard.')],
    [t('Code examples', 'Les exemples de code'), t('They are short on purpose: they show an idea, not production code.', 'Ils sont courts exprès : ils montrent une idée, pas du code de production.')],
  ])),
    section('prompt', t('The first prompt', 'Le premier prompt'), t('The request behind the Security map, as it was typed. The other maps started from it.', 'La demande à l’origine de la carte Sécurité, telle qu’elle a été tapée. Les autres cartes en sont parties.'), html`<pre class="prompt" lang="fr" tabindex="0">${esc(PROMPT)}</pre>
    ${lang === 'en' ? html`<details class="prompt-tr"><summary>English translation</summary><pre class="prompt" tabindex="0">${esc(PROMPT_EN)}</pre></details>` : ''}`),
  ]

  const first = overview(overviewName(lang), t('How this library is made.', 'Comment cette bibliothèque est faite.'),
    t('Its maps, documentation and component pages are generated by AI, at the request of the maker of this site. Here is what was asked, how it was done, and what to double-check.', 'Ses cartes, ses documentations et ses pages de composants sont générées par IA, à la demande de l’auteur du site. Voici ce qui a été demandé, comment c’est fait, et ce qu’il vaut mieux vérifier.'), '')
  return stackHtml('making', lang, frame({ key: 'library-making-of', flow: true, sections: [{ entries: [first, ...sections] }] }, lang))
}
