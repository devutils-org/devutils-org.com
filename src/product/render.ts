// The Product Owner page at build time: one request followed to its result, who
// decides what, the job in sourced figures, a way in for developers, then one
// card per notion through the doc page renderer.

import en from './data.en.json' with { type: 'json' }
import fr from './data.fr.json' with { type: 'json' }
import type { Lang } from '../i18n.ts'
import type { DocData } from '../doc/types.ts'
import { docMain } from '../doc/render.ts'
import { stackHtml } from '../stack/render.ts'
import { productConfig, productWords } from './config.ts'
import { numbersSection } from './numbers.ts'

const html = String.raw
export const productData = (lang: Lang) => (lang === 'fr' ? fr : en) as unknown as DocData

export function productHtml(lang: Lang) {
  const w = productWords(lang)
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  const section = (id: string, title: string, intro: string, body: string) => html`<section class="sec-chapter" id="${id}" aria-labelledby="${id}-title">
    <div class="sec-head"><h2 id="${id}-title">${title}</h2><p>${intro}</p></div>
    ${body}
  </section>`
  const table = (head: string[], rows: string[][]) => html`<div class="po-table"><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([first, ...rest]) => `<tr><th scope="row">${first}</th>${rest.map((c, i) => `<td data-label="${head[i + 1]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
  const card = (id: string, en: string, fr: string) => `<a href="#po-${id}">${t(en, fr)}</a>`

  const decides = section('decides', t('Who decides what', 'Qui décide quoi'), t('The title matters less than this table. When the first two rows belong to someone else, it is another job.', 'Le titre compte moins que ce tableau. Quand les deux premières lignes reviennent à quelqu’un d’autre, c’est un autre métier.'), table(
    [t('The decision', 'La décision'), t('Who settles it', 'Qui tranche'), t('Who weighs on it', 'Qui pèse dessus')],
    [
      [t('Which problem comes first', 'Quel problème passe d’abord'), t('The Product Owner', 'Le Product Owner'), t('Users, the team, sales, support', 'Les utilisateurs, l’équipe, la vente, le support')],
      [t('What will not be done', 'Ce qu’on ne fera pas'), t('The Product Owner', 'Le Product Owner'), t('Management, stakeholders', 'La direction, les parties prenantes')],
      [t('The strategy, the market, the price', 'La stratégie, le marché, le prix'), t('Management, or a Product Manager', 'La direction, ou un Product Manager'), t('The Product Owner brings what the ground says', 'Le Product Owner, qui apporte le terrain')],
      [t('What the screen looks like', 'À quoi ressemble l’écran'), t('The designer', 'Le designer'), t('Users who try it, the developers', 'Les utilisateurs qui l’essaient, les développeurs')],
      [t('How it is built', 'Comment c’est construit'), t('The developers', 'Les développeurs'), t('The tech lead, the Product Owner on urgency', 'Le tech lead, le Product Owner sur l’urgence')],
      [t('How much work is taken on', 'Combien de travail on prend'), t('The developers', 'Les développeurs'), t('The Product Owner proposes the goal', 'Le Product Owner propose l’objectif')],
      [t('How the team works together', 'La façon de travailler ensemble'), t('The whole team', 'Toute l’équipe'), t('The Scrum Master, when there is one', 'Le Scrum Master, quand il y en a un')],
      [t('The date and budget of a project', 'La date et le budget d’un projet'), t('A project manager or management', 'Un chef de projet ou la direction'), t('The Product Owner, on what can be cut', 'Le Product Owner, sur ce qu’on peut couper')],
    ],
  ))

  const bridge = section('from-dev', t('What a developer already has', 'Ce qu’un dev a déjà'), t('More carries over than you would think. Each strength also has its reflex to unlearn.', 'Plus de choses se transfèrent qu’on ne croit. Chaque force vient aussi avec un réflexe à désapprendre.'), table(
    [t('In development', 'Côté dev'), t('In the product', 'Côté produit'), t('The reflex to unlearn', 'Le réflexe à désapprendre')],
    [
      [t('Reproducing a bug', 'Reproduire un bug'), t(`Having the problem told and shown, before any solution: the ${card('user-interview', 'interview', '')}`, `Se faire raconter et montrer le problème, avant toute solution : l’${card('user-interview', '', 'entretien')}`), t('Offering the fix after two minutes', 'Proposer le correctif au bout de deux minutes')],
      [t('Seeing edge cases', 'Voir les cas limites'), t(`${card('acceptance-criteria', 'Acceptance criteria', '')} that leave nothing out`, `Des ${card('acceptance-criteria', '', 'critères d’acceptation')} sans trou`), t('Wanting to handle them all in the first version', 'Vouloir tous les traiter dès la première version')],
      [t('Splitting a pull request', 'Découper une pull request'), t(`${card('story-slicing', 'Slices', '')} that each serve someone`, `Des ${card('story-slicing', '', 'tranches')} qui servent chacune à quelqu’un`), t('Cutting by technical layer', 'Couper par couche technique')],
      [t('Reading logs and writing SQL', 'Lire des logs, écrire du SQL'), t(`Answering your own questions with ${card('product-analytics', 'usage data', '')}`, `Répondre soi-même à ses questions avec les ${card('product-analytics', '', 'données d’usage')}`), t('Believing the chart and skipping the phone call', 'Croire le graphique et sauter le coup de fil')],
      [t('Knowing what things cost', 'Savoir ce que les choses coûtent'), t('Suggesting the version ten times smaller', 'Proposer la version dix fois plus petite'), t(`${card('estimation', 'Estimating', '')} for the team`, `${card('estimation', '', 'Estimer')} à la place de l’équipe`)],
      [t('Finishing a ticket', 'Finir un ticket'), t(`Coming back a month later to see ${card('product-review', 'whether it helped', '')}`, `Revenir un mois après voir ${card('product-review', '', 'si ça a servi')}`), t('Counting what is delivered', 'Compter ce qui est livré')],
    ],
  ))

  const step = (title: string, text: string, out: string) => `<li><h3>${title}</h3><p>${text}</p><p class="po-out"><b>${t('What you have in hand', 'Ce qu’il en reste')}</b> ${out}</p></li>`
  const start = section('start', t('Adding the string to your bow', 'Ajouter la corde à son arc'), t('No certificate needed to begin: one project with a few real users is enough. A school project, an internal tool, an open-source library. Count six weeks, a few hours each.', 'Pas besoin de certificat pour commencer : un projet avec quelques vrais utilisateurs suffit. Un projet d’école, un outil interne, une bibliothèque open source. Compte six semaines, quelques heures chacune.'), html`<ol class="po-steps">
    ${step(t('Watch five people', 'Regarder cinq personnes'), t('Ask each to show you the last time they used it, or what they use instead. Thirty minutes, no pitch.', 'Demande à chacune de te montrer la dernière fois qu’elle s’en est servie, ou ce qu’elle utilise à la place. Trente minutes, sans rien vendre.'), t('five pages of notes, in their words', 'cinq pages de notes, avec leurs mots'))}
    ${step(t('Write one problem', 'Écrire un problème'), t(`Pick the one that came up most. Who, when, what it costs, how you will know it is solved. The ${card('problem-statement', 'model', '')} fits in five lines.`, `Choisis celui qui est revenu le plus. Qui, quand, ce que ça coûte, à quoi on verra que c’est réglé. Le ${card('problem-statement', '', 'modèle')} tient en cinq lignes.`), t('a statement that one of the five has read and corrected', 'un énoncé relu et corrigé par l’une des cinq'))}
    ${step(t('Compare three answers, refuse two', 'Comparer trois réponses, en refuser deux'), t(`One of the three must need no code. Then write the ${card('saying-no', 'refusals', '')}: that is the exercise that teaches the most.`, `L’une des trois doit se passer de code. Écris ensuite les ${card('saying-no', '', 'refus')} : c’est l’exercice qui apprend le plus.`), t('one page with the choice and its reasons', 'une page avec le choix et ses raisons'))}
    ${step(t('Ship the smallest slice', 'Livrer la plus petite tranche'), t('With its measurement, in the same pull request. If you can, have someone else code it from your page: the gaps will show at once.', 'Avec sa mesure, dans la même pull request. Si tu peux, fais-la coder par quelqu’un d’autre à partir de ta page : les trous se verront tout de suite.'), t('something in use, and a number that moves', 'quelque chose d’utilisé, et un chiffre qui bouge'))}
    ${step(t('Come back four weeks later', 'Revenir quatre semaines plus tard'), t('Compare with what you had written. Call those who do not use it. Keep, improve or remove.', 'Compare avec ce que tu avais écrit. Appelle ceux qui ne s’en servent pas. Garder, améliorer ou retirer.'), t('a one-page review, honest even if it failed', 'un bilan d’une page, honnête même si ça a raté'))}
    ${step(t('Tell it, then ask for more', 'Le raconter, puis demander plus'), t('Those five documents make a case study, worth more in an interview than a list of methods. In a company, offer to take one small area for a quarter.', 'Ces cinq documents forment une étude de cas, qui vaut plus en entretien qu’une liste de méthodes. En entreprise, propose de prendre un petit périmètre pendant un trimestre.'), t('something to show, and a first idea of whether you like it', 'de quoi montrer, et une première idée de si ça te plaît'))}
  </ol>
  <div class="po-certs"><h3>${t('And certificates?', 'Et les certificats ?')}</h3>
    <p>${t('They teach the vocabulary and help get past a CV filter. They do not show that you can choose. The Scrum Guide is free, in French too, and is the basis of the first one.', 'Ils apprennent le vocabulaire et aident à passer un tri de CV. Ils ne montrent pas qu’on sait choisir. Le Guide Scrum est gratuit, en français aussi, et sert de base au premier.')} <a href="${t('https://scrumguides.org/scrum-guide.html', 'https://scrumguides.org/docs/scrumguide/v2020/2020-Scrum-Guide-French.pdf')}" target="_blank" rel="noopener noreferrer">${t('Read the Scrum Guide', 'Lire le Guide Scrum')}</a></p>
    ${table([t('Certificate', 'Certificat'), t('Price', 'Prix'), t('Exam', 'Examen'), t('How long it lasts', 'Durée')], [
      ['<a href="https://www.scrum.org/assessments/professional-scrum-product-owner-i-certification" target="_blank" rel="noopener noreferrer">PSPO I</a>', t('$200 per attempt, no course required', '200 $ par essai, sans cours obligatoire'), t('80 questions, 60 minutes, 85% to pass, in English', '80 questions, 60 minutes, 85 % pour réussir, en anglais'), t('For life', 'À vie')],
      ['<a href="https://www.scrumalliance.org/get-certified/product-owner-track/certified-scrum-product-owner" target="_blank" rel="noopener noreferrer">CSPO</a>', t('The price of a course, set by the trainer', 'Le prix d’un cours, fixé par le formateur'), t('None announced', 'Aucun annoncé'), t('2 years, then $100', '2 ans, puis 100 $')],
      ['<a href="https://scaledagile.com/training/safe-product-owner-product-manager/" target="_blank" rel="noopener noreferrer">SAFe POPM</a>', t('Included in the course', 'Compris dans le cours'), t('45 questions, 90 minutes, 82% to pass', '45 questions, 90 minutes, 82 % pour réussir'), t('Renewed every year', 'À renouveler chaque année')],
    ])}
  </div>`)

  // the story and the cards come from one renderer; the page's own sections go between them
  const doc = docMain(productConfig, productData(lang), lang)
  const at = doc.indexOf('<section class="sec-chapter" id="catalog"')
  return stackHtml('product', lang, { title: w.title, lede: w.lede, main: doc.slice(0, at) + decides + numbersSection(lang) + bridge + start + doc.slice(at) })
}
