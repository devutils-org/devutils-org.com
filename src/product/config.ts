// The Product Owner page: the job seen from development. Its families and every
// sentence around the cards; the cards and the running story are in data.*.json,
// the figures of the job in numbers.ts.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'role', color: '#a9abff', name: ['The role', 'Le rôle'], line: ['Who answers for what.', 'Qui répond de quoi.'] },
  { id: 'understand', color: '#82e9ff', name: ['Understand', 'Comprendre'], line: ['Find the problem behind the request.', 'Trouver le problème derrière la demande.'] },
  { id: 'choose', color: '#f2c46d', name: ['Choose', 'Choisir'], line: ['Decide what comes first, and what never will.', 'Décider ce qui passe d’abord, et ce qui ne passera pas.'] },
  { id: 'prepare', color: '#d0a8ff', name: ['Prepare', 'Préparer'], line: ['Give the team what it needs to do well.', 'Donner à l’équipe de quoi bien faire.'] },
  { id: 'ship', color: '#5fe0b5', name: ['Ship and measure', 'Livrer et mesurer'], line: ['Put it in people’s hands, then check that it helped.', 'Mettre entre les mains des gens, puis vérifier que ça a servi.'] },
  { id: 'traps', color: '#ff8fab', name: ['Traps and changes', 'Pièges et évolutions'], line: ['What empties the job of its meaning, and what is changing it.', 'Ce qui vide le métier de son sens, et ce qui le transforme.'] },
]

export function productWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Product Owner, seen from development.', 'Product Owner, vu depuis le dev.'),
    lede: t('Someone decides what a team builds, in which order, and what it will never build. Here is what that job consists of, what the figures say about it, and how to add it to your skills when you already write code.', 'Quelqu’un décide de ce qu’une équipe construit, dans quel ordre, et de ce qu’elle ne construira jamais. Voici en quoi ce métier consiste, ce qu’en disent les chiffres, et comment l’ajouter à son arc quand on code déjà.'),
    journeyTitle: t('One request, up to the measured result', 'Une demande, jusqu’au résultat mesuré'),
    catalogTitle: t('The tools of the job', 'Les outils du métier'),
    catalogIntro: t('One card per notion: what it is, what it changes for someone who comes from development, its limits, and often an example to copy.', 'Une fiche par notion : ce que c’est, ce que ça change pour quelqu’un qui vient du dev, ses limites, et souvent un exemple à reprendre.'),
    focus: t('Coming from development', 'Quand on vient du dev'),
    avoid: t('Limits', 'Limites'),
    code: t('Example', 'Exemple'),
    inside: t('In practice', 'Concrètement'),
    numbers: t('Landmarks', 'Repères'),
    links: t('Linked to', 'Lié à'),
    xref: t('On other pages', 'Sur d’autres pages'),
    layers: t('Layers of the stack', 'Couches de la pile'),
    examples: t('In real life', 'En vrai'),
    myth: t('Common belief', 'Idée reçue'),
    further: t('To go further', 'Pour aller plus loin'),
    chips: t('Notions at work', 'Notions en jeu'),
    takeaways: t('What to remember', 'Ce qu’il faut retenir'),
  }
}

export const productConfig: DocConfig = { page: 'product-owner', prefix: 'po', families: FAMILIES, words: productWords }
