// La page d’Aegis en français : la même que aegis.ts, section pour section.

import { icon } from '../html.ts'
import type { Page } from './types.ts'
import { AEGIS } from './aegis.ts'

export default {
  id: 'aegis',
  lang: 'fr',
  nav: [['Le problème', '#problem'], ['Fonctionnement', '#how'], ['Machines', '#machines'], ['Coûts', '#limits']],
  hero: {
    title: ['Votre fenêtre reste fluide.', 'Même à pleine charge.'],
    copy: 'Aegis est un ordonnanceur CPU Linux expérimental.<br />Il fait passer d’abord les tâches qui doivent répondre, sans ralentir le reste.',
    primary: 'Lire les mesures',
    site: [AEGIS, 'Ouvrir le site d’Aegis'],
  },
  sections: [
    {
      type: 'bars',
      id: 'problem',
      scene: 'problem',
      title: ['Lancez une compilation.', 'La frappe devient collante.'],
      text: 'À côté d’une compilation du noyau, une frappe sur cent attend plus de 4 ms. L’ordonnanceur de Linux, EEVDF, est équitable : chaque tâche a sa part, alors votre éditeur fait la queue derrière la compilation.',
      pairs: [
        { title: 'Une frappe à côté d’une compilation du noyau', note: 'attente maximale de 99 frappes sur 100, plus bas est mieux', gain: '÷98', bars: [['EEVDF', '4,1 ms', 4091], ['Aegis', '42 µs', 41.6]] },
        { title: 'Pire réveil sur une machine saturée', note: '48 tâches de calcul, p99,9, plus bas est mieux', gain: '÷134', bars: [['EEVDF', '2 011 µs', 2011], ['Aegis', '15,0 µs', 15.0]] },
        { title: 'Cyberpunk 2077 à côté de 48 tâches de calcul', note: 'images par seconde, plus haut est mieux', gain: '×2,9', bars: [['EEVDF', '25,7', 25.7], ['Aegis', '75,1', 75.1]] },
      ],
      fine: 'Barres à l’échelle. Ryzen 9 3900X, face à EEVDF. Sur l’ensemble de la campagne, Aegis est premier de neuf ordonnanceurs : score 2,23, quand EEVDF vaut 1.',
    },
    {
      type: 'prose',
      id: 'how',
      scene: 'how',
      title: ['Il repère qui attend,', 'puis le laisse passer.'],
      paragraphs: [
        'Aegis est un programme eBPF chargé via <code>sched_ext</code>, l’interface ajoutée par Linux 6.12 pour remplacer l’ordonnanceur sans recompiler ni redémarrer. Un programme Rust le pilote.',
        'Pour chaque tâche, il suit la durée des rafales CPU, la fréquence des réveils et les attentes d’E/S. Cela suffit à distinguer une tâche interactive d’un calcul ou d’une E/S : 95 % des classes sont justes face à la vérité terrain.',
        'Quand une tâche interactive se réveille, elle passe devant le calcul et peut le préempter. Le calcul garde de longues tranches, et son cache.',
        'Si Aegis se bloque ou plante, le noyau l’éjecte et revient seul à EEVDF.',
      ],
    },
    {
      type: 'table',
      id: 'machines',
      scene: 'machines',
      title: ['Le résultat tient', 'sur d’autres machines.'],
      text: 'Par combien l’attente est divisée face à EEVDF, et ce que le débit client/serveur saturé cède en échange.',
      head: ['Machine', 'Système', 'Interactif', 'Pire réveil', 'Client/serveur'],
      rows: [
        ['AMD Ryzen 9 3900X', 'Arch Linux', '÷98 à côté d’une compilation', '÷134', '−2,5 à −4 %'],
        ['AMD EPYC 8124P', 'Ubuntu 26.04, noyau 7.0', '÷67', '÷155', '−1,6 %, −6,8 % en mode partiel'],
        ['Intel Core i7-13700', 'Ubuntu 26.04, noyau 7.0', '÷162', '10–27 µs, contre 21 µs à 2,4 ms', '−2,4 %'],
        ['Intel Core i7-12700', 'Fedora 41, noyau 6.17', '÷235', '÷131', '−3,4 %'],
        ['Steam Deck', 'SteamOS, noyau Valve 7.2', '÷118', '÷83', '—'],
        ['Apple M1', 'Fedora 45, en VM', '2,3–2,4 ms → 30–181 µs', '—', '—'],
      ],
      fine: 'Machines réelles, sauf le M1, mesuré en 2 passes et seulement indicatif. L’EPYC et les deux Intel ont fait 3 tours chacun en décembre 2026, avec les mêmes binaires que le 3900X ; les deux Intel sont des machines de 42 Paris. En VM, Aegis se charge, tourne et s’arrête aussi proprement sur chaque noyau de distribution testé qui a sched_ext (6 versions, de 6.12 à 7.2, plus Fedora en arm64).',
    },
    {
      type: 'prose',
      id: 'limits',
      scene: 'limits',
      title: ['Ce qu’il coûte,', 'et ce qu’il exige.'],
      paragraphs: [
        'Aegis est un travail de recherche. La plupart des campagnes ont tourné sur un Ryzen 9 3900X, avec 2 à 10 tours par scénario ; les différences dans le bruit sont signalées comme telles, pas comme des gains.',
      ],
      facts: [
        ['Débit', '−3 à −4 % sur un client/serveur saturé, intervalle de confiance à 95 % : le coût du passage par sched_ext. La version noyau perd 1,7 à 3,2 % sur la vraie machine (5 tours).'],
        ['Ping-pong saturé', '85 à 93 % d’allers-retours en moins sur l’EPYC et les deux Intel. C’est le seul test où Aegis est loin derrière, surtout à cause de sched_ext lui-même : lavd, rusty, flash et cosmos perdent autant sur les machines Intel.'],
        ['Réponse médiane', '0,5 à 3 µs de plus qu’EEVDF quand tout va bien.'],
        ['Faible charge', 'Un petit serveur presque inactif consommait 9 % d’énergie en plus par requête ; depuis le 19 novembre, le défaut est au niveau d’EEVDF (une campagne).'],
        ['Exige', 'Linux 6.12 ou plus récent avec sched_ext, et les droits root. Un patch de l’ordonnanceur du noyau se passe de sched_ext ; il démarre la vraie machine depuis le 5 décembre et a passé des suites de 5 tours face au Linux standard et à BORE. BORE reste devant sur les jeux et le bureau chargé.'],
      ],
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Chaque campagne.', 'Chaque graphique.'],
      text: 'Le classement, les jeux, les serveurs, l’énergie, la version noyau et le projet phase par phase, avec la source de chaque chiffre.',
      small: 'Expérimental : pas pour des machines de production · code, scripts et article sur GitHub',
      actions: `<a class="primary" href="${AEGIS}">Ouvrir le site d’Aegis ${icon('arrow-up-right')}</a>
        <a class="secondary" href="https://hal.science/hal-05921149">Lire l’article (HAL) ${icon('arrow-up-right')}</a>
        <a class="secondary" href="https://doi.org/10.5281/zenodo.25564604">Données brutes (Zenodo) ${icon('arrow-up-right')}</a>
        <a class="secondary" href="/fr/#tools">Tous les outils</a>`,
    },
  ],
} satisfies Page
