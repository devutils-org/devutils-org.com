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
      type: 'prose',
      id: 'author',
      scene: 'author',
      paragraphs: [
        'Je m’appelle Mohamed Bekheira. J’ai arrêté les études après le bac et je n’ai pas de parcours universitaire : je suis autodidacte, et aujourd’hui étudiant en ingénierie logicielle à 42 Paris, une école sans professeurs ni cours magistraux où l’on apprend en construisant, corrigé par ses pairs.',
        'La programmation est une passion avant d’être un métier. Ce qui me tient, c’est Linux, et ce qui se passe réellement entre le matériel et un programme : un temps de réponse dépend autant du cache et de l’ordonnanceur que du code qu’on a écrit, et ça oblige à étudier toute la pile.',
      ],
    },
    {
      type: 'prose',
      id: 'path',
      scene: 'path',
      title: ['Projet après projet,', 'en descendant la pile.'],
      paragraphs: [
        'Le chemin vers devutils passe par les projets de 42, presque tous en C.',
      ],
      facts: [
        ['Processus', 'minishell, un shell Unix (processus, signaux, tubes), et WebServ, un serveur HTTP asynchrone en C++ sur epoll.'],
        ['Binaires', 'libasm, l’assembleur x86-64 et l’ABI System V, et ft_nm, l’analyse de binaires ELF.'],
        ['Le système', 'ft_linux, une distribution compilée depuis les sources, et Kernel From Scratch, les premiers pas d’un noyau i386 démarré par GRUB.'],
        ['Infrastructure', 'Kubernetes, Terraform, Ansible et des réseaux simulés en BGP EVPN.'],
        ['À côté', 'miniRT, un lancer de rayons, et krpsim, une simulation d’ordonnancement.'],
      ],
    },
    {
      type: 'prose',
      id: 'why',
      scene: 'why',
      title: ['Rendre un système', 'compréhensible.'],
      paragraphs: [
        'devutils est un ensemble de petits outils Linux, en lecture seule par défaut, qui montrent leurs preuves à côté de chaque réponse. Chacun rend une partie du système compréhensible ou reproductible, et ils vérifient le travail les uns des autres.',
        'Un outil qui explique votre machine ne devrait pas la modifier : ceux qui le peuvent montrent d’abord leur plan. Et ils servent pour de vrai : Omniscient a été le témoin indépendant de l’ordonnanceur Aegis, et distroproof a vérifié qu’il tourne ailleurs que sur ma machine.',
      ],
    },
    {
      type: 'table',
      id: 'reading',
      scene: 'reading',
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
      type: 'prose',
      id: 'method',
      scene: 'method',
      title: ['Seul, de A à Z.', 'Mesuré, puis décidé.'],
      paragraphs: [
        'Chaque idée suit le même chemin : une hypothèse, un prototype, une mesure contrôlée, puis une décision écrite. Les idées rejetées restent documentées, parce qu’elles comptent autant que celles qui ont marché.',
        'J’utilise intensivement des agents de programmation IA, et je le dis : pour écrire et refondre du code, construire les bancs de mesure, chercher des références et rédiger. Les hypothèses, la lecture des mesures brutes, les décisions et les conclusions sont les miennes.',
        'Le code, les scripts de mesure et les données brutes sont ouverts, pour que chacun puisse refaire les mesures et juger sur pièces.',
      ],
    },
    {
      type: 'start',
      id: 'start',
      scene: 'start',
      title: ['Lisez le code.', 'Vérifiez les preuves.'],
      text: 'Les dépôts, les mesures et le travail en cours sont dans l’organisation devutils.',
      actions: `<a class="primary" href="https://github.com/devutils-org">devutils sur GitHub <span>${icon('arrow-up-right')}</span></a>
        <a class="secondary" href="/fr/design/">Le logo et ce qu’il défend <span>${icon('arrow-right')}</span></a>`,
      small: 'Le code original est sous MIT ou Apache-2.0 ; les sources tierces conservent leurs propres conditions.',
    },
  ],
} satisfies Page
