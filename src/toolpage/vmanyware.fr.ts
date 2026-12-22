// La page de VMAnyware en français : la même que vmanyware.ts, section pour
// section (src/site.test.ts le vérifie). Les fichiers d'exemple et les
// commandes restent ceux du dépôt.

import type { Page } from './types.ts'

export default {
  id: 'vmanyware',
  lang: 'fr',
  nav: [['Définition', '#definition'], ['État', '#status']],
  hero: {
    title: ['Votre homelab.', 'De partout.'],
    copy: 'Arrêtez de reconstruire les mêmes VM à la main.<br />Décrivez un environnement une fois, recréez-le depuis l’ordinateur ou le téléphone.',
    primary: 'L’essayer en local',
  },
  sections: [
    {
      type: 'terminal',
      id: 'definition',
      scene: 'definition',
      title: ['Décrire une fois.', 'Recréer à volonté.'],
      text: 'Vous reconstruisez sans cesse les mêmes environnements sur votre serveur Proxmox. VMAnyware fait de chacun un fichier que vous gardez : supprimez l’instance, gardez sa définition, recréez-la quand vous en avez de nouveau besoin.',
      tabs: [
        {
          name: 'Environnement',
          label: 'examples/kernel-lab.yaml',
          caption: 'Un environnement de développement Linux : image, ressources, cloud-init, paquets et cycle de vie.',
          text: `apiVersion: vmanyware.dev/v1
kind: Environment
metadata:
  name: kernel-lab
  description: Linux development environment
spec:
  image: debian-13
  resources:
    cpu: 4
    memoryMiB: 8192
    diskGiB: 40
  provisioning:
    cloudInit: true
    sshAuthorizedKeys:
      - ssh-ed25519 AAAAC3Nz… vmanyware-example
    packages:
      - build-essential
      - git
  lifecycle:
    snapshotAfterProvisioning: false`,
        },
        {
          name: 'Modèles',
          label: 'examples/templates.yaml',
          caption: 'Le catalogue explicite images → modèles que lit l’aperçu de création. Des valeurs d’exemple, non vérifiées sur un vrai homelab.',
          text: `apiVersion: vmanyware.dev/v1
kind: TemplateCatalog
images:
  - image: debian-13
    node: pve-test
    templateVmid: 9000
    templateVersion: debian-13-cloud-20261016
    storage: local-lvm
    bridge: vmbr0
    diskDevice: scsi0
    sourceDiskGiB: 8
    guestUser: debian`,
        },
        {
          name: 'Développer',
          label: 'make',
          caption: 'La démo locale : l’API dans un terminal, la fenêtre native dans un autre.',
          text: `$ make doctor           # local tool availability, no credentials or network
$ make install-client
$ make server           # local Axum API on 127.0.0.1:8080
$ make dev              # native Tauri window
$ make check            # frontend build/tests, Rust fmt/clippy/tests`,
        },
      ],
      fine: 'Du YAML versionné, validé strictement par le serveur de contrôle, rangé indépendamment de toute machine virtuelle.',
    },
    {
      type: 'table',
      id: 'status',
      scene: 'status',
      title: ['Construit et testé ici.', 'Pas encore sur un vrai Proxmox.'],
      text: 'L’application parle à un serveur de contrôle que vous hébergez, qui pilote votre Proxmox VE. Tout ce qui suit passe face à un fournisseur simulé ou à un serveur SSH local. Le parcours complet sur une vraie machine Proxmox reste à valider.',
      head: ['Étape', 'Ce qu’elle fait', 'Reste à valider'],
      rows: [
        ['Décrire', 'Du YAML strict, rangé à part de toute machine virtuelle, avec inspection des définitions enregistrées.', '—'],
        ['Créer, recréer', 'Cloner un modèle, régler ses ressources, lancer Cloud-Init, suivre la tâche jusqu’à ce que la machine soit prête.', 'De vrais modèles et de vraies machines.'],
        ['Installer', 'Des paquets et un instantané final, relus d’abord, avec reprise après une réponse perdue.', 'L’installation dans une vraie machine.'],
        ['Se connecter', 'Un terminal SSH, avec la clé de l’hôte confirmée et la clé de l’application chiffrée.', 'Une vraie machine, Android Keystore et les coffres des autres systèmes.'],
        ['Arrêter, restaurer, supprimer', 'La définition survit à la machine. Après un redémarrage, une opération incertaine n’est jamais rejouée.', 'La restauration de l’état d’une vraie machine.'],
        ['Installer l’application', 'Les archives du serveur Linux et les APK Android de debug (ARM64, x86_64) se compilent.', 'L’exécution de l’APK actuel, un déploiement réel, iOS et Windows.'],
      ],
      fine: 'Sans cloud ni compte chez un fournisseur : identifiants aux droits minimaux, certificats TLS et clés d’hôte SSH vérifiés, aucune API d’administration Proxmox exposée. Les applications se connectent par votre réseau local ou votre VPN.',
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Essayez la démo locale', 'sans Proxmox.'],
      text: 'Lancez l’API et la fenêtre native côte à côte, puis vérifiez le service local.',
      installDoc: '#install',
      small: 'Node.js 22.12+, Rust 1.99.1 et les prérequis de Tauri · iOS demande Xcode, Android son SDK/NDK',
    },
  ],
} satisfies Page
