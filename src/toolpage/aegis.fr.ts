// La page d’Aegis en français : la même que aegis.ts, section pour section.

import { icon } from '../html.ts'
import type { Page } from './types.ts'
import { AEGIS } from './aegis.ts'

export default {
  id: 'aegis',
  lang: 'fr',
  nav: [['Le problème', '#problem'], ['Fonctionnement', '#how'], ['Résultats', '#results'], ['Limites', '#limits']],
  hero: {
    title: ['L’interactif d’abord.', 'Même sous charge.'],
    copy: 'Un ordonnanceur CPU Linux expérimental.<br />sched_ext, eBPF et Rust, mesuré face à EEVDF.',
    primary: 'Lire les mesures',
  },
  sections: [
    {
      type: 'intro',
      id: 'problem',
      scene: 'problem',
      eyebrow: 'LE PROBLÈME / ÉQUITABLE N’EST PAS RÉACTIF',
      title: ['Quelques cœurs.', 'Des centaines de programmes.'],
      text: 'L’ordonnanceur décide, des milliers de fois par seconde, qui tourne où et combien de temps. EEVDF, celui de Linux, est équitable : chacun a sa part.',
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
      text: 'Mesuré sur une machine face à EEVDF, l’ordonnanceur par défaut de Linux. Chaque chiffre renvoie à une campagne sur le site d’Aegis.',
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
      type: 'receipts',
      id: 'limits',
      scene: 'limits',
      eyebrow: 'LIMITES',
      title: ['Une expérience,', 'sur une machine.'],
      text: 'Aegis est un travail de recherche. Le site liste ce qu’il ne fait pas mieux et toutes les conditions dont dépendent ses chiffres.',
      cards: [
        { label: 'UNE MACHINE', title: 'Ryzen 9 3900X, Linux uniquement.', text: 'Aegis exige sched_ext (noyau 6.12 ou plus récent) et les droits root. D’autres noyaux n’ont été essayés qu’en machines virtuelles.' },
        { label: 'FAIBLE CHARGE', title: '9 % d’énergie en plus par requête.', text: 'Un petit serveur presque inactif consomme plus par requête. Une option réduit l’écart mais coûte un peu sous charge.' },
        { label: 'DANS LE NOYAU', title: 'Un patch, testé en VM.', text: 'La même politique existe aussi en patch de l’ordonnanceur Linux lui-même, sans sched_ext. Elle n’a été mesurée qu’en machine virtuelle.' },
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
        <a class="secondary" href="/fr/tools/">Tous les outils</a>`,
    },
  ],
} satisfies Page
