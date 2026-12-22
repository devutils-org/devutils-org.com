// La page d’UI-UX-Bench en français : la même que ui-ux-bench.ts, section pour section.

import { icon } from '../html.ts'
import type { Page } from './types.ts'
import { GALLERY } from './ui-ux-bench.ts'

export default {
  id: 'ui-ux-bench',
  lang: 'fr',
  nav: [['Briefs', '#briefs'], ['Outils', '#tools'], ['État', '#status']],
  hero: {
    title: ['Le même brief.', 'Des outils différents.'],
    copy: 'Les outils de design IA promettent beaucoup.<br />Cinq briefs identiques montrent ce que chacun apporte vraiment.',
    primary: 'Ouvrir la galerie',
    site: [GALLERY, 'Ouvrir la galerie'],
  },
  sections: [
    {
      type: 'table',
      id: 'briefs',
      scene: 'briefs',
      title: ['Garder le contenu.', 'Changer l’outil.'],
      text: 'Chaque variante garde les mêmes contenus et fonctionnalités ; seuls le style, les composants et les effets changent. Marques, données et coordonnées sont fictives.',
      head: ['Brief', 'Genre', 'Ce qu’il doit contenir'],
      rows: [
        ['Trace', 'landing page SaaS', 'tarifs, formulaire de démo'],
        ['Northstar', 'dashboard de ventes', 'tableau de commandes filtrable'],
        ['Atelier Format', 'site d’un studio d’architecture', 'une direction éditoriale'],
        ['Forme', 'catalogue', 'filtres, panier visible'],
        ['Orbit', 'liste de tâches', 'recherche, création, changement de statut, compteurs'],
      ],
    },
    {
      type: 'prose',
      id: 'tools',
      scene: 'tools',
      title: ['Quatorze outils,', 'essayés sur chaque brief.'],
      paragraphs: [
        'Chacun est essayé là où il est pertinent, puis en combinaisons. Accès payants, licences et cas non pertinents sont consignés, pas comptés comme des échecs.',
      ],
      facts: [
        ['Instructions pour l’agent', 'Taste Skill, Impeccable, UI Skills, UI/UX Pro Max'],
        ['Systèmes de composants', 'shadcn/ui, Fluid Functionalism'],
        ['Effets', 'Magic UI, Aceternity UI, React Bits, Rare UI'],
        ['Catalogues', 'Uiverse et 21st.dev, avec la provenance et la licence de chaque composant'],
        ['Animation', 'GSAP et Motion, avec vérification de la réduction des animations'],
      ],
    },
    {
      type: 'prose',
      id: 'status',
      scene: 'status',
      title: ['Pas encore de classement,', 'et pourquoi.'],
      paragraphs: [
        'Chaque brief existe en page HTML simple et en page React équivalente : c’est à elles que les 70 variantes sont comparées. Plusieurs variantes sont des adaptations partielles, et une seule génération ne prouve rien sur un outil en général.',
        '240 vues ordinateur et mobile ont été contrôlées : débordement, boutons sans nom, erreurs JavaScript et accessibilité avec Axe. Les parcours complets restent à évaluer, alors aucune note générale n’est donnée.',
      ],
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Parcourir les briefs.', 'Comparer les variantes.'],
      text: 'Mettez deux versions côte à côte, sur ordinateur ou mobile. Vos avis restent dans votre navigateur et s’exportent en JSON.',
      small: 'Le dépôt est privé pour l’instant',
      actions: `<a class="primary" href="${GALLERY}">Ouvrir la galerie ${icon('arrow-up-right')}</a>
        <a class="secondary" href="/fr/#tools">Tous les outils</a>`,
    },
  ],
} satisfies Page
