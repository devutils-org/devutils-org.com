// La page de xpac en français : la même que xpac.ts, section pour section
// (src/site.test.ts le vérifie). Les commandes restent celles du programme.

import type { Page } from './types.ts'

export default {
  id: 'xpac',
  lang: 'fr',
  nav: [['Inventaire', '#inventory'], ['Commandes', '#commands'], ['Plans', '#terminal'], ['État', '#status']],
  hero: {
    title: ['Chaque paquet.', 'Chaque raison.'],
    copy: 'Certains paquets, vous les avez demandés. D’autres sont venus avec.<br />xpac sait lesquels, et pourquoi, avant tout changement.',
    primary: 'Installer xpac',
  },
  sections: [
    {
      type: 'table',
      id: 'inventory',
      scene: 'inventory',
      title: ['Une machine se remplit.', 'Personne ne sait plus pourquoi.'],
      text: 'xpac lit chaque gestionnaire de paquets nativement et garde la raison de chaque paquet. Chacun garde son gestionnaire, son architecture et sa portée : <code>apt:curl:amd64</code>, ce n’est pas juste « curl ».',
      head: ['Gestionnaire', 'Lire', 'Dépendances', 'Appliquer', 'Nettoyer'],
      rows: [
        ['APT', 'oui', 'oui', 'oui', 'oui'],
        ['Pacman', 'oui', 'oui', 'oui', 'oui'],
        ['RPM / DNF', 'oui', 'oui', 'DNF5 et DNF4', '—'],
        ['Flatpak', 'utilisateur par défaut et système', '—', 'applications', '—'],
        ['Homebrew', 'formules et casks', 'formules', 'formules', '—'],
        ['apk', 'oui', '—', 'oui', '—'],
        ['Portage', 'oui', '—', 'oui', '—'],
      ],
      fine: 'L’application est expérimentale et toujours relue d’abord. Aucun gestionnaire n’en remplace un autre en douce.',
    },
    {
      type: 'table',
      id: 'commands',
      scene: 'commands',
      title: ['La plupart des commandes', 'ne font que lire.'],
      text: 'Aucune de ces commandes ne change un paquet. Le JSON va sur stdout avec <code>schema_version 1</code> ; les aperçus et les questions vont sur stderr.',
      head: ['Commande', 'Ce qu’elle répond'],
      rows: [
        ['xpac list --provider apt --json', 'Ce qui est installé, avec des identités qui gardent l’architecture et la portée.'],
        ['xpac search curl --provider dnf --installed', 'Quels paquets correspondent, ici parmi ceux qui sont installés.'],
        ['xpac why apt:curl:amd64', 'Pourquoi il est là : demandé, dépendance, ou raison inconnue.'],
        ['xpac deps apt:curl:amd64', 'De quoi il dépend, tel que l’écrit son propre gestionnaire, alternatives et contraintes comprises.'],
        ['xpac audit --provider apt', 'Quels caches et quels orphelins pourraient partir. Les nettoyer est une autre commande, relue, pour APT et Pacman.'],
        ['xpac export --provider apt -o system.toml', 'L’inventaire sous forme de manifeste TOML. Ce n’est pas un fichier de verrouillage.'],
        ['xpac tui --provider apt', 'La même chose, à parcourir dans deux panneaux. En lecture seule, sauf avec <code>--allow-apply</code>.'],
      ],
    },
    {
      type: 'terminal',
      id: 'terminal',
      scene: 'terminal',
      title: ['Rien ne change', 'sans plan.'],
      text: 'Décrivez une machine dans un fichier TOML, comparez, puis enregistrez un plan qui expire. Avant de s’exécuter, il doit encore correspondre à un plan natif tout frais, et un oui, tapé ou explicite, est exigé.',
      tabs: [
        {
          name: 'Aligner',
          label: 'xpac · plans',
          caption: 'Comparer, planifier avec une date d’expiration, simuler, puis appliquer.',
          text: `$ xpac diff -f examples/profiles.toml --profile dev
$ xpac plan -f system.toml
$ xpac plan apt:curl --save preview.json --expires-in 300
$ xpac apply --plan preview.json --dry-run
$ xpac install apt:hello --sudo --dry-run   # privileges only when asked`,
        },
        {
          name: 'Fichiers',
          label: 'system.toml · experimental',
          caption: 'Un fichier de configuration déclaré à côté de ses paquets, adopté une fois, puis écrit lors de l’application avec sa propre confirmation.',
          text: `[packages.apt]
install = ["tmux"]

[files."~/.tmux.conf"]
source = "dotfiles/tmux.conf"   # relative to the manifest
mode = "0644"

$ xpac file adopt ~/.tmux.conf --dry-run
$ xpac file adopt ~/.tmux.conf      # keeps a private backup
$ xpac apply -f system.toml
$ xpac file forget ~/.tmux.conf     # drops the receipt, keeps the file`,
        },
        {
          name: 'Démo',
          label: 'xpac demo',
          caption: 'Cinq paquets fictifs, sous Linux ou macOS, sans gestionnaire de paquets natif.',
          text: `$ xpac demo                     # the TUI on synthetic data
$ xpac demo --snapshot --json   # the same, non-interactive

# in the TUI: /curl, Enter, i, Esc, Tab to change provider, q to quit`,
        },
      ],
      fine: 'Seules les commandes sont montrées : le README ne publie pas leur sortie, et cette page ne l’invente pas. Les logiciels que vous n’avez pas déclarés sont gardés.',
    },
    {
      type: 'prose',
      id: 'status',
      scene: 'status',
      title: ['Une preuve de concept.', 'Pas encore pour votre machine.'],
      paragraphs: [
        'L’application d’un plan fonctionne pour APT, Pacman, DNF5 et DNF4, les applications Flatpak, les formules Homebrew, apk et Portage. Les transactions sur une vraie machine restent non testées.',
      ],
      facts: [
        ['Testé', 'APT, Pacman, DNF5 et DNF4 (Rocky 8 et 9) dans des environnements jetables ; Flatpak et Homebrew sous Linux de façon isolée ; les fichiers de configuration seulement dans des dossiers personnels temporaires.'],
        ['À venir', 'Les exécutions en CI configurées et la validation native sous macOS.'],
        ['Droits', 'L’inspection ne demande jamais de droits. <code>--sudo</code> ne couvre que la transaction APT ou Pacman relue, et xpac ne lit jamais un mot de passe sur stdin.'],
        ['Échecs', 'Aucun retour en arrière n’est promis. Un journal privé consigne ce qui était prévu et ce qui a été vérifié, pour voir où ça s’est arrêté.'],
        ['Vos fichiers', 'Un fichier de configuration existant n’est jamais écrasé avant que vous l’adoptiez, avec une sauvegarde privée. Les modifications locales sont signalées et refusées ; xpac ne les supprime jamais.'],
      ],
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Connaissez vos paquets', 'avant d’y toucher.'],
      text: 'Installez-le, puis commencez par la démo : pas besoin de gestionnaire de paquets natif.',
      installDoc: '/blob/main/docs/install.md',
      small: 'N’essayez de vraies transactions que dans des environnements jetables · MIT / Apache-2.0',
    },
  ],
} satisfies Page
