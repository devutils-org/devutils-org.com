// La page d’Archi-Bench en français : la même que archi-bench.ts, section pour
// section. Les commandes restent celles du programme.

import { icon } from '../html.ts'
import type { Page } from './types.ts'
import { RESULTS } from './archi-bench.ts'

export default {
  id: 'archi-bench',
  lang: 'fr',
  nav: [['Piles', '#stacks'], ['Règles', '#rules'], ['État', '#status']],
  hero: {
    title: ['Toute la pile.', 'Mesurée honnêtement.'],
    copy: 'Comparez des architectures complètes, du navigateur aux données,<br />sous un scénario, un budget, une machine.',
    primary: 'Voir les résultats',
    site: [RESULTS, 'Ouvrir les résultats'],
  },
  sections: [
    {
      type: 'path',
      id: 'stacks',
      scene: 'stacks',
      title: ['Go ou Rust ? REST ou gRPC ?', 'Un seul endpoint ne le dira pas.'],
      text: 'Une configuration, c’est tout le chemin : navigateur, protocole, proxy, service, base de données, cache et broker. Chaque pile fait tourner la même petite boutique : la couche que vous changez est la seule chose qui varie.',
      rows: [
        ['Navigateur', ['DOM natif', 'React']],
        ['Protocole', ['REST', 'gRPC', 'GraphQL']],
        ['Proxy', ['NGINX', 'Traefik']],
        ['Service', ['Go', 'Rust', 'Node / Fastify', 'Node / Express', 'Python']],
        ['Base de données', ['PostgreSQL', 'MongoDB']],
        ['Cache', ['Redis']],
        ['Broker', ['Kafka']],
      ],
      fine: 'Chaque langage est mesuré en REST sur PostgreSQL. Redis, MongoDB, gRPC, GraphQL, Kafka et les deux proxys sont des variantes du service Go ; les parcours navigateur sont une première version.',
    },
    {
      type: 'prose',
      id: 'rules',
      scene: 'rules',
      title: ['Un chiffre doit', 'mériter sa place.'],
      paragraphs: [
        'Chaque exécution démarre une pile neuve en conteneurs, vérifie ses données et sa conformité, chauffe, puis mesure à un débit d’arrivée fixe avec k6. Elle relève la latence par opération, les erreurs techniques, les refus métier et les arrivées abandonnées. Chaque étape peut l’arrêter, et ses sorties restent sur disque.',
      ],
      facts: [
        ['Même boutique', 'Lire un produit, lire son stock, réserver une unité. Le stock est toujours lu dans la base principale, et une réservation rejouée ne compte qu’une fois.'],
        ['Testé d’abord', 'Un chemin n’entre dans la matrice qu’après avoir passé les mêmes tests de conformité que les autres.'],
        ['Budget fixé à l’avance', 'Un débit ne compte que si chaque répétition tient son budget, puis qu’un rythme au moins 25 % plus élevé a été tenu sur la même pile.'],
        ['Un changement à la fois', 'Changez à la fois le langage et le framework, et le rapport qualifie la comparaison de multivariable : aucune cause unique n’est revendiquée.'],
      ],
    },
    {
      type: 'prose',
      id: 'status',
      scene: 'status',
      title: ['Un prototype,', 'pour l’instant.'],
      paragraphs: [
        'Le socle backend est disponible ; la comparaison de bout en bout reste à construire. La première campagne publiée est un pilote : neuf exécutions, toutes dans le budget, aucune erreur technique. Elle vérifie que la chaîne fonctionne. Elle ne classe pas les piles.',
        'Les chiffres de référence viennent uniquement de Linux. Studio, le lanceur, démarre des conteneurs sur sa propre machine : il n’écoute qu’en local et n’est jamais exposé. Seuls les résultats statiques sont publics.',
      ],
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Lire les campagnes.', 'Vérifier les budgets.'],
      text: 'Le site de résultats présente chaque campagne publiée, ses exécutions et leur respect du budget.',
      small: 'Le dépôt est privé pour l’instant',
      actions: `<a class="primary" href="${RESULTS}">Ouvrir les résultats ${icon('arrow-up-right')}</a>
        <a class="secondary" href="/fr/#tools">Tous les outils</a>`,
    },
  ],
} satisfies Page
