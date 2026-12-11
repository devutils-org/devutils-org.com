// La page d’Aegis en français : la même que aegis.ts, section pour section.

import { icon } from '../html.ts'
import type { Page } from './types.ts'
import { AEGIS } from './aegis.ts'

export default {
  id: 'aegis',
  lang: 'fr',
  nav: [['Le problème', '#problem'], ['Fonctionnement', '#how'], ['Résultats', '#results'], ['Machines', '#machines'], ['Limites', '#limits']],
  hero: {
    title: ['Votre fenêtre reste fluide.', 'Même à pleine charge.'],
    copy: 'Aegis est un ordonnanceur CPU Linux expérimental.<br />Il fait passer d’abord les tâches qui doivent répondre, sans ralentir le reste.',
    primary: 'Lire les mesures',
    site: [AEGIS, 'Ouvrir le site d’Aegis'],
  },
  sections: [
    {
      type: 'intro',
      id: 'problem',
      scene: 'problem',
      eyebrow: 'LE PROBLÈME / ÉQUITABLE N’EST PAS RÉACTIF',
      title: ['Lancez une compilation.', 'La frappe devient collante.'],
      text: 'À côté d’une compilation du noyau, une frappe sur cent attend plus de 4 ms. L’ordonnanceur de Linux, EEVDF, est équitable : chaque tâche a sa part, alors votre éditeur fait la queue derrière la compilation.',
      columns: [
        ['L’équité est aveugle.', 'Elle ne distingue pas un éditeur qui attend une touche d’une compilation qui veut tous les cœurs.'],
        ['La saccade.', 'Sous charge, l’éditeur attend son tour derrière le calcul : quelques millisecondes, assez pour la sentir.'],
        ['La solution manuelle.', 'Aujourd’hui, on marque le travail lourd à la main avec <code>nice</code>. Presque personne ne le fait.'],
      ],
    },
    {
      type: 'flow',
      id: 'how',
      scene: 'how',
      eyebrow: 'COMMENT AEGIS FAIT',
      title: ['Observer, classer,', 'puis agir.'],
      text: 'Un programme eBPF chargé via <code>sched_ext</code>, l’interface ajoutée par Linux 6.12 pour remplacer l’ordonnanceur sans recompiler ni redémarrer, piloté par un programme Rust.',
      steps: [
        { glyph: '◎', label: 'OBSERVER', title: 'Observer.', code: 'compteurs eBPF', text: 'Pour chaque tâche : durée des rafales CPU, fréquence des réveils, attentes d’E/S. Un coût trop faible pour être mesuré.' },
        { glyph: '▤', label: 'CLASSER', title: 'Classer.', code: 'règles entières', text: 'Interactive, calcul ou E/S. 93 à 99 % de classes justes face à la vérité terrain.' },
        { glyph: '▶', label: 'AGIR', title: 'Agir.', code: 'minuterie 250 µs', text: 'Au réveil, une tâche interactive passe devant le calcul et peut le préempter. Le calcul garde de longues tranches et son cache.' },
        { glyph: '◴', label: 'REPLI', title: 'Se replier.', code: 'sched_ext', text: 'Si Aegis se bloque ou plante, le noyau l’éjecte et revient seul à EEVDF.' },
      ],
    },
    {
      type: 'cards',
      id: 'results',
      scene: 'results',
      eyebrow: 'RÉSULTATS / RÉGLAGE ACTUEL',
      title: ['Ce qu’il gagne,', 'et ce qu’il coûte.'],
      text: 'Mesuré face à EEVDF, l’ordonnanceur par défaut de Linux, sur un Ryzen 9 3900X. Chaque chiffre renvoie à une campagne sur le site d’Aegis.',
      cards: [
        { glyph: '÷', label: 'LATENCE INTERACTIVE', title: '÷106', text: 'Une tâche interactive à côté d’une compilation du noyau : p99 de 4,3 ms à 40 µs.', status: 'gain', tone: 'ok' },
        { glyph: '÷', label: 'PIRE RÉVEIL', title: '÷131', text: 'Machine saturée, 48 tâches de calcul : p99,9 de 2 475 à 18,9 µs.', status: 'gain', tone: 'ok' },
        { glyph: '×', label: 'UN VRAI JEU', title: '×2,9 FPS', text: 'Cyberpunk 2077 à côté de 48 tâches de calcul : 25,7 images/s sous EEVDF, 75,1 sous Aegis.', status: 'gain', tone: 'ok' },
        { glyph: '◆', label: 'CLASSEMENT', title: '1er sur 9', text: 'Face à 8 ordonnanceurs, dont celui de Linux : score 2,23, EEVDF = 1.', status: 'gain', tone: 'ok' },
        { glyph: '−', label: 'DÉBIT', title: '−3 à −4 %', text: 'Débit client/serveur saturé, intervalle de confiance à 95 % : le coût du passage par sched_ext. Environ 1 % pour la version noyau, en machine virtuelle.', status: 'coût', tone: 'no' },
        { glyph: '+', label: 'MÉDIANE', title: '+0,5 à 3 µs', text: 'Quand tout va bien, Aegis répond un peu plus tard qu’EEVDF : le coût du passage par eBPF.', status: 'coût', tone: 'no' },
      ],
    },
    {
      type: 'table',
      id: 'machines',
      scene: 'machines',
      eyebrow: 'MACHINES / OÙ IL A ÉTÉ MESURÉ',
      title: ['Cinq vraies machines.', 'Apple M1 et 15 noyaux en VM.'],
      text: 'Les latences phares ont été mesurées sur un Ryzen 9 3900X, puis ont tenu sur un AMD EPYC à l’organisation de cœurs et de cache différente, sur deux PC Intel hybrides qui mélangent cœurs rapides et cœurs lents (i7-13700 et i7-12700, distributions et noyaux différents), et sur un Steam Deck qui embarque son propre ordonnanceur sched_ext. Apple M1 et 15 noyaux de distributions ont été essayés en machines virtuelles.',
      head: ['Machine', 'Comment', 'Ce qu’elle a montré'],
      rows: [
        ['AMD Ryzen 9 3900X · 12 cœurs, 24 threads', 'Machine réelle, Arch Linux', 'Toutes les campagnes de cette page : le classement, le jeu, les serveurs, l’énergie.'],
        ['AMD EPYC 8124P · Zen 4c, 16 cœurs, 32 threads', 'Machine réelle, Ubuntu 26.04, noyau 7.0', 'Pire réveil ÷155 (2 499 → 16,1 µs), interactif ÷67 (984 → 14,8 µs) ; client/serveur −1,6 % en machine entière, −6,8 % en partiel.'],
        ['Intel Core i7-13700 · hybride, 8 cœurs P + 8 E, 24 threads', 'Machine réelle, Ubuntu 26.04 sur clé USB, noyau 7.0', 'Prêté par 42 Paris. Interactif ÷162 (987 → 6,1 µs) en machine entière, ÷174 en partiel ; pire réveil 10–27 µs à chaque tour, EEVDF de 21 µs à 2,4 ms ; client/serveur −2,4 %.'],
        ['Intel Core i7-12700 · hybride, 8 cœurs P + 4 E, 20 threads', 'Machine réelle, Fedora 41 installé, noyau 6.17', 'À 42 Paris. Interactif ÷235 (2 520 → 10,7 µs) en machine entière, ÷247 en partiel ; pire réveil ÷131 (3 079 → 23,5 µs) ; client/serveur −3,4 %.'],
        ['Steam Deck · Zen 2, 4 cœurs, 8 threads', 'Machine réelle, SteamOS, noyau Valve 7.2', 'Machine entière, face à EEVDF et au scx_lavd fourni par SteamOS : interactif ÷118 (2 189 → 18,6 µs), pire réveil ÷83 ; Witcher 3 sous charge +18 % d’images/s avec --gpu-fg-gfx. Rien d’installé sur SteamOS.'],
        ['Apple M1 · ARM, compilé nativement, 4 vCPU', 'VM (Lima), Fedora 45', 'Même mesure : 2,3–2,4 ms → 30–181 µs. 2 passes, indicatif.'],
        ['15 noyaux de distributions · 2 à 16 vCPU', 'VM avec distroproof', 'Se charge, tourne et s’arrête proprement sur tous les noyaux qui ont sched_ext, de 6.12 à 7.3 ; trois régressions trouvées et corrigées.'],
      ],
      fine: 'Les latences en VM sont plus bruitées que sur machine réelle : elles comparent les ordonnanceurs sur une même machine, pas les machines entre elles. L’EPYC a tourné le 4 décembre 2026, l’i7-13700 le 10 décembre et l’i7-12700 le 11 décembre, 3 tours chacun, avec les mêmes binaires que les campagnes du 3900X ; le ping-pong saturé est la seule ligne où Aegis est loin derrière sur les trois (−93 %, −89 % et −85 % d’allers-retours/s), surtout le coût de sched_ext lui-même : lavd, rusty, flash et cosmos perdent autant sur les deux machines Intel.',
    },
    {
      type: 'receipts',
      id: 'limits',
      scene: 'limits',
      eyebrow: 'LIMITES',
      title: ['Une expérience,', 'avec ses conditions.'],
      text: 'Aegis est un travail de recherche. Le site liste ce qu’il ne fait pas mieux et toutes les conditions dont dépendent ses chiffres.',
      cards: [
        { label: 'MACHINES', title: 'Cinq machines réelles, Linux uniquement.', text: 'La plupart des campagnes ont tourné sur un Ryzen 9 3900X ; un EPYC, deux PC Intel hybrides (i7-13700, i7-12700) et un Steam Deck ont confirmé les latences. Apple M1 n’a été essayé qu’en VM. Aegis exige sched_ext (noyau 6.12 ou plus récent) et les droits root.' },
        { label: 'FAIBLE CHARGE', title: '9 % d’énergie en plus par requête.', text: 'Un petit serveur presque inactif consomme plus par requête. Une option réduit l’écart mais coûte un peu sous charge.' },
        { label: 'DANS LE NOYAU', title: 'Un patch, tout juste sur machine réelle.', text: 'La même politique existe aussi en patch de l’ordonnanceur Linux lui-même, sans sched_ext. Le noyau linux-aegis démarre la vraie machine depuis le 5 décembre ; ses mesures sont encore peu nombreuses.' },
        { label: 'BRUIT', title: 'Les petits écarts ne sont pas lus.', text: 'Les campagnes comptent 2 à 10 tours par scénario ; les différences dans le bruit sont signalées comme telles, pas comme des gains.' },
      ],
    },
    {
      type: 'start',
      scene: 'start',
      eyebrow: 'LE SITE D’AEGIS / FRANÇAIS ET ANGLAIS',
      title: ['Chaque campagne.', 'Chaque graphique.'],
      text: 'Le classement, les jeux, les serveurs, l’énergie, la version noyau et le projet phase par phase, avec la source de chaque chiffre.',
      small: 'Expérimental : pas pour des machines de production · dépôt source privé pour l’instant',
      actions: `<a class="primary" href="${AEGIS}">Ouvrir le site d’Aegis ${icon('arrow-up-right')}</a>
        <a class="secondary" href="/fr/#tools">Tous les outils</a>`,
    },
  ],
} satisfies Page
