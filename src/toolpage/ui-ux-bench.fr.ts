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
      type: 'intro',
      id: 'briefs',
      scene: 'briefs',
      eyebrow: 'CINQ BRIEFS / UN MÊME CONTENU',
      title: ['Garder le contenu.', 'Changer l’outil.'],
      text: 'Chaque variante garde les mêmes contenus et fonctionnalités ; seuls le style, les composants et les effets changent. Marques, données et coordonnées sont fictives.',
      columns: [
        ['Conversion et données.', 'Trace, une landing page SaaS avec tarifs et formulaire de démo ; Northstar, un dashboard de ventes avec un tableau de commandes filtrable.'],
        ['Direction et commerce.', 'Atelier Format, le site éditorial d’un studio d’architecture ; Forme, un catalogue avec filtres et panier visible.'],
        ['Une application métier.', 'Orbit, une liste de tâches avec recherche, création, changement de statut et compteurs.'],
      ],
    },
    {
      type: 'cards',
      id: 'tools',
      scene: 'tools',
      eyebrow: 'QUATORZE OUTILS / CINQ FAMILLES',
      title: ['Des instructions', 'au mouvement.'],
      text: 'Chaque outil est essayé sur chaque brief pertinent, puis en combinaisons. Accès payants, licences et cas non pertinents sont consignés, pas comptés comme des échecs.',
      cards: [
        { glyph: '✎', label: 'SKILLS', title: 'Des instructions pour l’agent', text: 'Taste Skill, Impeccable, UI Skills et UI/UX Pro Max.' },
        { glyph: '▦', label: 'COMPOSANTS', title: 'Systèmes de composants', text: 'shadcn/ui et Fluid Functionalism.' },
        { glyph: '✦', label: 'EFFETS', title: 'Effets et composants', text: 'Magic UI, Aceternity UI, React Bits et Rare UI.' },
        { glyph: '▤', label: 'CATALOGUES', title: 'Catalogues de composants', text: 'Uiverse et 21st.dev, en consignant la provenance et la licence de chaque composant.' },
        { glyph: '▶', label: 'ANIMATION', title: 'Bibliothèques d’animation', text: 'GSAP et Motion, avec vérification de la réduction des animations.' },
        { glyph: '⇄', label: 'COMPARER', title: 'Côte à côte', text: 'Deux versions l’une à côté de l’autre, sur ordinateur ou mobile. Les avis restent dans votre navigateur et s’exportent en JSON.' },
      ],
    },
    {
      type: 'receipts',
      id: 'status',
      scene: 'status',
      eyebrow: 'OÙ EN EST LE PROJET',
      title: ['Exploratoire,', 'et il le dit.'],
      text: 'Une seule génération ne démontre pas une supériorité générale. Le protocole sépare la préférence subjective des mesures.',
      cards: [
        { label: 'TÉMOINS', title: 'Cinq pages de référence.', text: 'Chaque brief existe en HTML simple et en page React équivalente : le témoin auquel chaque variante est comparée.' },
        { label: 'PROTOTYPES', title: '70 variantes exploratoires.', text: 'Une par outil et par brief, plusieurs étant des adaptations partielles. Leur présence ne constitue pas un résultat comparatif.' },
        { label: 'CONTRÔLES NAVIGATEUR', title: '240 vues initiales.', text: 'Vues ordinateur et mobile contrôlées (débordement, boutons sans nom, erreurs JavaScript), avec des audits d’accessibilité Axe. Les parcours complets restent à évaluer.' },
        { label: 'PAS DE NOTE', title: 'Pas de classement sans preuve.', text: 'Aucune note générale n’est attribuée tant que les preuves sont insuffisantes.' },
      ],
    },
    {
      type: 'start',
      scene: 'start',
      eyebrow: 'LA GALERIE / EN FRANÇAIS',
      title: ['Parcourir les briefs.', 'Comparer les variantes.'],
      text: 'Chaque pattern, chaque outil et la vue de comparaison, dans le navigateur. Rien à installer.',
      small: 'Le dépôt est privé pour l’instant',
      actions: `<a class="primary" href="${GALLERY}">Ouvrir la galerie ${icon('arrow-up-right')}</a>
        <a class="secondary" href="/fr/#tools">Tous les outils</a>`,
    },
  ],
} satisfies Page
