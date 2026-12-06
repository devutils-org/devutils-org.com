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
  nav: [['Origine', '#origin'], ['Le logo', '#mark'], ['Valeurs', '#values'], ['Formes', '#shapes'], ['Couleurs', '#colour']],
  hero: {
    title: ['Une question.', 'Taillée dans le verre.'],
    copy: 'Un Q devenu nœud de graphe.<br />Le logo devutils, rendu en verre.',
    primary: 'Utiliser le logo',
  },
  sections: [
    {
      type: 'intro',
      id: 'origin',
      scene: 'origin',
      eyebrow: 'D’OÙ IL VIENT',
      title: ['Né d’une question.', 'Gardé comme un instrument.'],
      text: 'Le logo a d’abord été dessiné pour ATFQ, « Ask The F*cking Question », une plateforme collaborative d’apprentissage de l’informatique construite autour des questions à se poser avant les réponses. Le concept de marque, le logo, l’ambiance de l’interface et le prototype Figma ont été faits en interne. atfq, le compagnon du terminal, a hérité du nom, et devutils du logo.',
      columns: [
        ['Une clarté géométrique.', 'Uniquement des cercles et des lignes tangentes : le logo passe d’une icône de 16 pixels à la 3D de l’accueil sans être redessiné.'],
        ['Un minimalisme open source.', 'Net et technique, dans le langage visuel des outils de développement qu’il côtoie.'],
        ['Une abstraction utile.', 'Il se lit toujours comme un Q, et évoque aussi un nœud de graphe, un schéma technique et un œil.'],
      ],
    },
    {
      type: 'logo',
      id: 'mark',
      scene: 'mark',
      eyebrow: 'LE LOGO / ANATOMIE',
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
      type: 'receipts',
      id: 'values',
      scene: 'glass',
      eyebrow: 'CE QU’IL DÉFEND',
      title: ['Trois promesses,', 'une seule allure.'],
      text: 'L’allure suit ce que promettent les outils. Chaque choix du site revient à l’une de ces trois promesses.',
      cards: [
        { label: 'LA QUESTION', title: 'Demander avant de répondre.', text: 'Le logo est d’abord une question. Les outils partent de ce que vous voulez savoir, en mots simples, avant le moindre chiffre.' },
        { label: 'LA PREUVE', title: 'La preuve à côté de chaque chiffre.', text: 'Un chiffre vient avec l’endroit où il a été mesuré et ce qu’il ne couvre pas. Rien sur le site ne demande à être cru sur parole.' },
        { label: 'LA RETENUE', title: 'Discret, pour laisser parler le contenu.', text: 'Un fond presque noir, une seule lumière et peu d’effets. Le verre est la seule fantaisie, et la page se lit pareil sans lui.' },
      ],
    },
    {
      type: 'cards',
      id: 'shapes',
      scene: 'shapes',
      eyebrow: 'UNE FORME PAR OUTIL',
      title: ['Le même verre.', 'Un autre instrument.'],
      text: 'Sur le site, le logo est taillé dans le verre et s’écarte de votre curseur. Chaque outil a sa propre forme de verre, qui montre ce qu’il fait.',
      cards: [
        { glyph: '?', label: 'ATFQ · ACCUEIL', title: 'Le logo', text: 'Le Q d’origine : une question qu’on peut bousculer.' },
        { glyph: '◎', label: 'OMNISCIENT', title: 'Une lentille', text: 'Des anneaux qui s’alignent et font la mise au point.' },
        { glyph: '⧉', label: 'DISTROPROOF', title: 'Une matrice', text: 'Neuf cubes, un par cible, et votre programme qui saute de l’un à l’autre.' },
        { glyph: '▥', label: 'XPAC', title: 'Un plan', text: 'Des paquets épars qui s’empilent en une colonne nette.' },
        { glyph: '◰', label: 'VMANYWARE', title: 'Une définition', text: 'Un cube qui fait naître des copies de lui-même, puis les reprend.' },
      ],
    },
    {
      type: 'palette',
      id: 'colour',
      scene: 'colour',
      eyebrow: 'COULEURS',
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
      eyebrow: 'UTILISER LE LOGO',
      title: ['Un seul fichier.', 'Toutes les pages.'],
      text: 'Le logo tient dans un seul fichier. Utilisez-le tel quel : un seul dégradé, sans le redessiner.',
      actions: `<a class="primary" href="/mark.svg" download>Télécharger mark.svg <span>${icon('arrow-down')}</span></a>
        <a class="secondary" href="https://github.com/moha-bekh/atfq-poc">Ses débuts : ATFQ <span>${arrow}</span></a>`,
      small: 'Logo et site sous MIT / Apache-2.0 · dessiné à l’origine pour ATFQ',
    },
  ],
} satisfies Page
