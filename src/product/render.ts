// The Product Owner page at build time: one request followed to its result, who
// decides what, the job in sourced figures, a developer's share of it, then one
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

  const infra = `<a href="${t('', '/fr')}/library/infra/">${t('infrastructure', 'l’infra')}</a>`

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

  const bridge = section('from-dev', t('What a developer already has', 'Ce qu’un dev a déjà'), t('Product is not a foreign country: you already practise part of it. Each strength also has its reflex to watch.', 'Le produit n’est pas une terre étrangère : tu en pratiques déjà une partie. Chaque force vient aussi avec un réflexe à surveiller.'), table(
    [t('In development', 'Côté dev'), t('In the product', 'Côté produit'), t('The reflex to watch', 'Le réflexe à surveiller')],
    [
      [t('Reproducing a bug', 'Reproduire un bug'), t(`Having the problem told and shown, before any solution: the ${card('user-interview', 'interview', '')}`, `Se faire raconter et montrer le problème, avant toute solution : l’${card('user-interview', '', 'entretien')}`), t('Offering the fix after two minutes', 'Proposer le correctif au bout de deux minutes')],
      [t('Seeing edge cases', 'Voir les cas limites'), t(`${card('acceptance-criteria', 'Acceptance criteria', '')} that leave nothing out`, `Des ${card('acceptance-criteria', '', 'critères d’acceptation')} sans trou`), t('Wanting to handle them all in the first version', 'Vouloir tous les traiter dès la première version')],
      [t('Splitting a pull request', 'Découper une pull request'), t(`${card('story-slicing', 'Slices', '')} that each serve someone`, `Des ${card('story-slicing', '', 'tranches')} qui servent chacune à quelqu’un`), t('Cutting by technical layer', 'Couper par couche technique')],
      [t('Reading logs and writing SQL', 'Lire des logs, écrire du SQL'), t(`Answering your own questions with ${card('product-analytics', 'usage data', '')}`, `Répondre soi-même à ses questions avec les ${card('product-analytics', '', 'données d’usage')}`), t('Believing the chart and skipping the phone call', 'Croire le graphique et sauter le coup de fil')],
      [t('Knowing what things cost', 'Savoir ce que les choses coûtent'), t('Suggesting the version ten times smaller', 'Proposer la version dix fois plus petite'), t(`${card('estimation', 'Estimating', '')} for the team`, `${card('estimation', '', 'Estimer')} à la place de l’équipe`)],
      [t('Finishing a ticket', 'Finir un ticket'), t(`Coming back a month later to see ${card('product-review', 'whether it helped', '')}`, `Revenir un mois après voir ${card('product-review', '', 'si ça a servi')}`), t('Counting what is delivered', 'Compter ce qui est livré')],
    ],
  ))

  const step = (title: string, text: string, say: string) => `<li><h3>${title}</h3><p>${text}</p><p class="po-out"><b>${t('What to say', 'Ce que tu peux dire')}</b> ${say}</p></li>`
  const start = section('start', t('Your share of product, from the next ticket', 'Ta part de produit, dès le prochain ticket'), t('No title and no permission needed: six moments in a developer’s ordinary work where product comes in.', 'Pas besoin du titre ni d’une autorisation : six moments du travail normal d’un dev où le produit entre en jeu.'), html`<ol class="po-steps">
    ${step(t('Before starting, ask who it is for', 'Avant de commencer, demander pour qui'), t(`Who has the problem, how often, and what do they do today? If the ticket does not say, it lacks a ${card('problem-statement', 'problem', '')}, only a solution is written there.`, `Qui a le problème, à quelle fréquence, et comment fait-il aujourd’hui ? Si le ticket ne le dit pas, il lui manque un ${card('problem-statement', '', 'problème')} : seule une solution y est écrite.`), t('“Who asked for this, and what were they trying to do?”', '« Qui a demandé ça, et qu’est-ce qu’il essayait de faire ? »'))}
    ${step(t('See one user for yourself', 'Voir un utilisateur de tes yeux'), t(`Half an hour in a ${card('user-interview', 'user interview', '')}, listening. You will code the rest of the subject differently.`, `Une demi-heure dans un ${card('user-interview', '', 'entretien utilisateur')}, à écouter. Tu coderas la suite du sujet autrement.`), t('“Can I sit in on the next call? I will only take notes.”', '« Je peux assister au prochain appel ? Je prends juste des notes. »'))}
    ${step(t('Offer something smaller', 'Proposer plus petit'), t(`You are the one who knows what costs a day and what costs a month. A first ${card('story-slicing', 'slice', '')} that serves someone is worth more than a complete version later.`, `C’est toi qui sais ce qui coûte un jour et ce qui coûte un mois. Une première ${card('story-slicing', '', 'tranche')} qui sert à quelqu’un vaut mieux qu’une version complète plus tard.`), t('“For a tenth of the effort, we could already cover this case. Is that enough to start?”', '« Pour dix fois moins d’effort, on couvre déjà ce cas. Ça suffit pour commencer ? »'))}
    ${step(t('Say what will not get done', 'Dire ce qui ne se fera pas'), t(`Accepting everything also decides, without saying so. ${card('saying-no', 'Saying no', '')} means showing what the new request pushes back.`, `Tout accepter, c’est aussi décider, sans le dire. ${card('saying-no', '', 'Dire non')}, c’est montrer ce que la nouvelle demande repousse.`), t('“If we take this one, that one slips by two weeks. Which do you prefer?”', '« Si on prend ça, l’autre glisse de deux semaines. Tu préfères lequel ? »'))}
    ${step(t('Ship with the measurement', 'Livrer avec la mesure'), t(`In the same pull request: the event or the query that will tell whether people use it. See ${card('product-analytics', 'usage data', '')}.`, `Dans la même pull request : l’événement ou la requête qui dira si les gens s’en servent. Voir les ${card('product-analytics', '', 'données d’usage')}.`), t('“In a month, which number will tell us it was a good idea?”', '« Dans un mois, quel chiffre nous dira que c’était une bonne idée ? »'))}
    ${step(t('Come back a month later', 'Revenir un mois après'), t(`Look at the number, call someone who does not use it, then ${card('product-review', 'keep, improve or remove', '')}.`, `Regarder le chiffre, appeler quelqu’un qui ne s’en sert pas, puis ${card('product-review', '', 'garder, améliorer ou retirer')}.`), t('“Three people out of twelve use it. Do we improve it or take it out?”', '« Trois personnes sur douze s’en servent. On améliore ou on retire ? »'))}
  </ol>
  <div class="po-limit"><h3>${t('And where it stops', 'Et là où ça s’arrête')}</h3>
    <p>${t(`Thinking about the product is part of a developer’s work. Holding the whole role on top of the code and the ${infra} is another matter: interviews, trade-offs and follow-up take real hours. If you are asked for all three, ask two things: how much time is set aside for it, and whether you truly get to decide. Without the second, you are a ${card('proxy-po', 'messenger', '')}.`, `Penser au produit fait partie du travail d’un dev. Tenir le rôle entier en plus du code et de ${infra}, c’est autre chose : les entretiens, les arbitrages et le suivi prennent de vraies heures. Si on te demande les trois, pose deux questions : combien de temps est prévu pour ça, et est-ce que tu décides vraiment ? Sans la deuxième, tu es un ${card('proxy-po', '', 'messager')}.`)}</p>
  </div>`)

  // the story and the cards come from one renderer; the page's own sections go between them
  const doc = docMain(productConfig, productData(lang), lang)
  const at = doc.indexOf('<section class="sec-chapter" id="catalog"')
  return stackHtml('product', lang, { title: w.title, lede: w.lede, main: doc.slice(0, at) + decides + bridge + start + numbersSection(lang) + doc.slice(at) })
}
