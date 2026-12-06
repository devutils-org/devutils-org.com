// La page d’Archi-Bench en français : la même que archi-bench.ts, section pour
// section. Les commandes restent celles du programme.

import { icon } from '../html.ts'
import type { Page } from './types.ts'
import { RESULTS } from './archi-bench.ts'

export default {
  id: 'archi-bench',
  lang: 'fr',
  nav: [['Piles', '#stacks'], ['Méthode', '#method'], ['Règles', '#rules'], ['État', '#status']],
  hero: {
    title: ['Toute la pile.', 'Mesurée honnêtement.'],
    copy: 'Comparez des architectures complètes, du navigateur aux données,<br />sous un scénario, un budget, une machine.',
    primary: 'Voir les résultats',
    site: [RESULTS, 'Ouvrir les résultats'],
  },
  sections: [
    {
      type: 'intro',
      id: 'stacks',
      scene: 'stacks',
      eyebrow: 'POURQUOI / UN ENDPOINT N’EST PAS UNE PILE',
      title: ['Go ou Rust ? REST ou gRPC ?', 'Un seul endpoint ne le dira pas.'],
      text: 'Une configuration, c’est tout le chemin : navigateur, protocole, proxy, service, base de données, cache et broker. Chaque pile fait tourner la même petite boutique : la couche que vous changez est la seule chose qui varie.',
      columns: [
        ['Les langages.', 'Des services REST en Go, Rust, Node/Fastify, Node/Express et Python, chacun sur PostgreSQL.'],
        ['Données et protocoles.', 'Des variantes Go avec Redis, MongoDB, gRPC, GraphQL et Kafka, et derrière NGINX ou Traefik.'],
        ['Le navigateur aussi.', 'De premiers parcours navigateur en DOM natif et en React : le front fait partie de la pile mesurée.'],
      ],
    },
    {
      type: 'flow',
      id: 'method',
      scene: 'method',
      eyebrow: 'DU SCÉNARIO AU RÉSULTAT',
      title: ['Mesuré de la même façon,', 'à chaque fois.'],
      text: 'Une exécution suit une séquence fixe. Chaque étape peut l’arrêter, et ses sorties restent sur disque à côté du résumé.',
      steps: [
        { glyph: '▤', label: 'SCÉNARIO', title: 'Choisir.', code: '--scenario read-heavy', text: 'Une pile prédéfinie et un scénario : lecture, écriture, épuisement du stock ou calcul, à un débit d’arrivée fixe.' },
        { glyph: '▶', label: 'DÉMARRAGE', title: 'Démarrer.', code: 'docker compose', text: 'Le service et ses dépendances démarrent en conteneurs ; k6 tourne lui aussi dans un conteneur.' },
        { glyph: '◷', label: 'CHAUFFE', title: 'Chauffer.', code: '--warmup 1s', text: 'Une période de chauffe précède la fenêtre mesurée et reste hors des chiffres.' },
        { glyph: '⧗', label: 'MESURE', title: 'Mesurer.', code: '--duration 3s', text: 'Latence par opération (médiane, p95, p99), erreurs techniques, refus métier et arrivées abandonnées.' },
        { glyph: '✓', label: 'PUBLICATION', title: 'Publier.', code: 'bench/publish-site', text: 'Une campagne est vérifiée face à son budget, puis publiée en données statiques : le site de résultats n’a pas d’API.' },
      ],
    },
    {
      type: 'cards',
      id: 'rules',
      scene: 'rules',
      eyebrow: 'LES RÈGLES / PAS DE VICTOIRE FACILE',
      title: ['Un chiffre doit', 'mériter sa place.'],
      text: 'Un benchmark se gagne facilement par accident. Quatre règles empêchent un chiffre de dire plus que ce qu’il a mesuré.',
      cards: [
        { glyph: '▤', label: 'UN CONTRAT', title: 'Même boutique, mêmes règles.', text: 'Lire un produit, lire son stock, réserver une unité. Le stock est toujours lu dans la base principale, et une réservation rejouée ne compte qu’une fois.' },
        { glyph: '✓', label: 'CONFORMITÉ', title: 'Testé avant d’être mesuré.', text: 'Un chemin n’entre dans la matrice qu’après avoir passé les mêmes tests de conformité. Chaque exécution démarre une pile neuve et vérifie données et conformité avant toute charge.' },
        { glyph: '⧗', label: 'BUDGET', title: 'Pas de budget, pas de débit.', text: 'Un débit ne compte que si chaque répétition tient un budget fixé à l’avance, puis qu’un rythme au moins 25 % plus élevé a été tenu sur la même pile.' },
        { glyph: '≠', label: 'UNE VARIABLE', title: 'Deux changements, signalés.', text: 'Changez à la fois le langage et le framework, et le rapport qualifie la comparaison de multivariable : aucune cause unique n’est revendiquée.' },
      ],
    },
    {
      type: 'receipts',
      id: 'status',
      scene: 'status',
      eyebrow: 'OÙ EN EST LE PROJET',
      title: ['Un prototype,', 'avec ses limites écrites.'],
      text: 'Archi-Bench est en construction. Le socle backend est disponible ; la comparaison de bout en bout reste à construire.',
      cards: [
        { label: 'CAMPAGNE PILOTE', title: '9 exécutions sur 9 dans le budget.', text: 'La première campagne publiée depuis ce serveur : neuf exécutions, zéro erreur technique. Un pilote vérifie la chaîne ; ce n’est pas un classement des piles.' },
        { label: 'LINUX UNIQUEMENT', title: 'Chiffres de référence sous Linux.', text: 'Des exécutions courtes sur Mac vérifient l’installation. Les mesures de référence se font sous Linux.' },
        { label: 'STUDIO PRIVÉ', title: 'Le lanceur reste privé.', text: 'Studio démarre des conteneurs sur la machine où il tourne : il n’écoute qu’en local et n’est jamais exposé. Seuls les résultats statiques sont publics.' },
      ],
    },
    {
      type: 'start',
      scene: 'start',
      eyebrow: 'RÉSULTATS PUBLIÉS',
      title: ['Lire les campagnes.', 'Vérifier les budgets.'],
      text: 'Le site de résultats présente chaque campagne publiée, ses exécutions et leur respect du budget.',
      small: 'Le dépôt est privé pour l’instant',
      actions: `<a class="primary" href="${RESULTS}">Ouvrir les résultats ${icon('arrow-up-right')}</a>
        <a class="secondary" href="/fr/#tools">Tous les outils</a>`,
    },
  ],
} satisfies Page
