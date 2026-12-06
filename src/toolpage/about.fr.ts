// La page À propos en français : la même que about.ts, section pour section.

import { icon } from '../html.ts'
import type { Page } from './types.ts'

export default {
  lang: 'fr',
  meta: {
    id: 'about',
    name: 'À propos',
    line: 'Petits outils. Réponses honnêtes.',
    color: '#b7a0ff',
    license: 'MIT / Apache-2.0',
    repoUrl: 'https://github.com/devutils-org/devutils-org.com',
  },
  nav: [['L’auteur', '#author'], ['Le parcours', '#path'], ['devutils', '#why'], ['Lectures', '#reading'], ['Méthode', '#method']],
  hero: {
    title: ['Une seule personne.', 'Chaque étape au grand jour.'],
    copy: 'devutils est le travail d’une seule personne, de la première idée<br />aux preuves publiées. Voici d’où il vient.',
    primary: 'Retrouver le projet sur GitHub',
  },
  sections: [
    {
      type: 'intro',
      id: 'author',
      scene: 'author',
      eyebrow: 'L’AUTEUR',
      title: ['Autodidacte,', 'en construisant.'],
      text: 'Je m’appelle Mohamed Bekheira. J’ai arrêté les études après le bac et je n’ai pas de parcours universitaire : je suis autodidacte, et aujourd’hui étudiant en ingénierie logicielle à 42 Paris. La programmation est une passion avant d’être un métier.',
      columns: [
        ['Linux et les systèmes.', 'Les systèmes d’exploitation, la performance, et ce qui se passe réellement entre le matériel et un programme.'],
        ['42 Paris.', 'Une école sans professeurs ni cours magistraux : on apprend en construisant, projet après projet, corrigé par ses pairs.'],
        ['Le performance engineering.', 'Un temps de réponse dépend autant du cache et de l’ordonnanceur que du code qu’on a écrit. Il oblige à étudier toute la pile.'],
      ],
    },
    {
      type: 'receipts',
      id: 'path',
      scene: 'path',
      eyebrow: 'LE PARCOURS',
      title: ['Projet après projet,', 'en descendant la pile.'],
      text: 'Le chemin vers devutils passe par les projets de 42, presque tous en C.',
      cards: [
        { label: 'PROCESSUS', title: 'Un shell et un serveur.', text: 'Un shell Unix (minishell : processus, signaux, tubes) et un serveur HTTP asynchrone en C++ sur epoll (WebServ).' },
        { label: 'BINAIRES', title: 'Jusqu’au code machine.', text: 'L’assembleur x86-64 et l’ABI System V (libasm), et l’analyse de binaires ELF (ft_nm).' },
        { label: 'LE SYSTÈME', title: 'Une distribution, puis un noyau.', text: 'Une distribution Linux compilée depuis les sources (ft_linux), et les premiers pas d’un noyau i386 démarré par GRUB (Kernel From Scratch).' },
        { label: 'INFRASTRUCTURE', title: 'Beaucoup de machines à la fois.', text: 'Kubernetes, Terraform, Ansible et des réseaux simulés en BGP EVPN, à côté d’un lancer de rayons (miniRT) et d’une simulation d’ordonnancement (krpsim).' },
      ],
    },
    {
      type: 'intro',
      id: 'why',
      scene: 'why',
      eyebrow: 'DEVUTILS',
      title: ['Rendre un système', 'compréhensible.'],
      text: 'devutils est un ensemble de petits outils Linux, en lecture seule par défaut, qui montrent leurs preuves à côté de chaque réponse. Chacun rend une partie du système compréhensible ou reproductible, et ils vérifient le travail les uns des autres.',
      columns: [
        ['En lecture seule par défaut.', 'Un outil qui explique votre machine ne devrait pas la modifier. Ceux qui peuvent changer quelque chose montrent d’abord leur plan.'],
        ['La preuve à côté de la réponse.', 'D’où vient un chiffre, ce que coûte sa mesure et ce qu’il laisse de côté font partie de la réponse.'],
        ['Utilisés pour de vrai.', 'Omniscient a été le témoin indépendant de l’ordonnanceur Aegis, et distroproof a vérifié qu’il tourne ailleurs que sur ma machine.'],
      ],
    },
    {
      type: 'table',
      id: 'reading',
      scene: 'reading',
      eyebrow: 'LECTURES',
      title: ['Appris par la pratique,', 'des vidéos et des livres.'],
      text: 'Un livre a compté plus que les autres : Operating Systems: Three Easy Pieces. Plus récemment, Systems Performance m’a donné des idées et des pratiques de mesure qu’on retrouve dans la façon dont devutils mesure.',
      head: ['Livre', 'Auteur'],
      rows: [
        ['Operating Systems: Three Easy Pieces', 'Remzi et Andrea Arpaci-Dusseau'],
        ['Systems Performance: Enterprise and the Cloud', 'Brendan Gregg'],
        ['Computer Systems: A Programmer’s Perspective', 'Randal Bryant, David O’Hallaron'],
        ['Low-Level Programming', 'Igor Zhirkov'],
        ['A Philosophy of Software Design', 'John Ousterhout'],
        ['Code', 'Charles Petzold'],
      ],
    },
    {
      type: 'intro',
      id: 'method',
      scene: 'method',
      eyebrow: 'COMMENT LE TRAVAIL EST FAIT',
      title: ['Seul, de A à Z.', 'Mesuré, puis décidé.'],
      text: 'Chaque idée suit le même chemin : une hypothèse, un prototype, une mesure contrôlée, puis une décision écrite. Les idées rejetées restent documentées, parce qu’elles comptent autant que celles qui ont marché.',
      columns: [
        ['L’IA, utilisée ouvertement.', 'J’utilise intensivement des agents de programmation IA : pour écrire et refondre du code, construire les bancs de mesure, chercher des références et rédiger.'],
        ['Les décisions sont les miennes.', 'Les hypothèses, la lecture des mesures brutes, les décisions et les conclusions.'],
        ['Tout est ouvert.', 'Le code, les scripts de mesure et les données brutes, pour que chacun puisse refaire les mesures et juger sur pièces.'],
      ],
    },
    {
      type: 'start',
      id: 'start',
      scene: 'start',
      eyebrow: 'LE PROJET',
      title: ['Lisez le code.', 'Vérifiez les preuves.'],
      text: 'Les dépôts, les mesures et le travail en cours sont dans l’organisation devutils.',
      actions: `<a class="primary" href="https://github.com/devutils-org">devutils sur GitHub <span>${icon('arrow-up-right')}</span></a>
        <a class="secondary" href="/fr/design/">Le logo et ce qu’il défend <span>${icon('arrow-right')}</span></a>`,
      small: 'Le code original est sous MIT ou Apache-2.0 ; les sources tierces conservent leurs propres conditions.',
    },
  ],
} satisfies Page
