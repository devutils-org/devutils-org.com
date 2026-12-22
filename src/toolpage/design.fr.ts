// La page Design en français : la même que design.ts, section pour section
// (src/site.test.ts le vérifie). Les noms de couleurs gardent leur valeur ;
// les noms d'éléments et de fichiers restent ceux du code.

import { icon } from '../html.ts'
import type { Page } from './types.ts'

const arrow = icon('arrow-up-right')

export default {
  lang: 'fr',
  meta: {
    id: 'design',
    name: 'Design',
    line: 'Le logo, et ce qu’il défend.',
    color: '#c9d4ff',
    repoUrl: 'https://github.com/devutils-org/devutils-org.com',
    license: 'MIT / Apache-2.0',
  },
  nav: [['Le logo', '#mark'], ['Origine', '#origin'], ['Couleurs', '#colour']],
  hero: {
    title: ['Une question.', 'Taillée dans le verre.'],
    copy: 'Un Q devenu nœud de graphe.<br />Le logo devutils, rendu en verre.',
    primary: 'Utiliser le logo',
  },
  sections: [
    {
      type: 'logo',
      id: 'mark',
      scene: 'mark',
      title: ['Un Q, un nœud,', 'un œil.'],
      text: 'Quatre parties, chacune avec un sens. La queue du Q n’est pas un trait : c’est un second cercle relié au premier, comme une arête dans un graphe.',
      src: '/mark.svg',
      alt: 'Le logo devutils : un anneau avec un cercle satellite en bas à droite, autour d’un grand disque',
      caption: 'public/mark.svg · 62 × 62 · dégradé de glace à violet',
      parts: [
        ['ANNEAU', 'La question.', 'Le cercle extérieur est la question au centre du logo : ouverte, universelle et accessible.'],
        ['SATELLITE', 'Un nœud dans un graphe.', 'Au lieu d’une queue classique, un petit cercle s’accroche à l’anneau. Une bonne question relie de nombreux domaines de l’informatique.'],
        ['DISQUE', 'Un œil.', 'Le grand cercle intérieur dessine un œil : la vision et la concentration, la capacité à voir à travers la complexité.'],
        ['ORBITE', 'Le mouvement.', 'Les cercles sont posés sur une orbite, qui évoque la découverte : apprendre comme un chemin qu’on suit, pas comme une pile qu’on accumule.'],
      ],
    },
    {
      type: 'prose',
      id: 'origin',
      scene: 'origin',
      title: ['Né d’une question.', 'Gardé comme un instrument.'],
      paragraphs: [
        'Le logo a d’abord été dessiné pour ATFQ, « Ask The F*cking Question », une plateforme collaborative d’apprentissage de l’informatique construite autour des questions à se poser avant les réponses.',
        'Le concept de marque, le logo, l’ambiance de l’interface et le prototype Figma ont été faits en interne. atfq, le compagnon du terminal, a hérité du nom, et devutils du logo.',
        'Uniquement des cercles et des lignes tangentes : il passe d’une icône de 16 pixels à la 3D de l’accueil sans être redessiné, dans le langage net des outils de développement qu’il côtoie.',
      ],
    },
    {
      type: 'palette',
      id: 'colour',
      scene: 'colour',
      title: ['Un fond presque noir.', 'Une lumière de glace à violet.'],
      text: 'Un seul fond sombre, et une seule lumière qui va de la glace au violet : le dégradé du logo, d’où viennent les couleurs des outils.',
      groups: [
        {
          label: 'La palette',
          colors: [
            ['Fond', '#050507', 'La nuit où travaillent les outils'],
            ['Glace', '#e6fbff', 'Là où la lumière commence'],
            ['Brume', '#c9d4ff', 'Le milieu du logo'],
            ['Lilas', '#c3a8ff', 'Là où la lumière finit'],
          ],
        },
      ],
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Un seul fichier.', 'Toutes les pages.'],
      text: 'Le logo tient dans un seul fichier. Utilisez-le tel quel : un seul dégradé, sans le redessiner.',
      actions: `<a class="primary" href="/mark.svg" download>Télécharger mark.svg <span>${icon('arrow-down')}</span></a>
        <a class="secondary" href="https://github.com/moha-bekh/atfq-poc">Ses débuts : ATFQ <span>${arrow}</span></a>`,
      small: 'Logo et site sous MIT / Apache-2.0 · dessiné à l’origine pour ATFQ',
    },
  ],
} satisfies Page
