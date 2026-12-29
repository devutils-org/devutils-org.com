// La page de VMAnyware en français : la même que vmanyware.ts, section pour
// section (src/site.test.ts le vérifie). Les fichiers d'exemple et les
// commandes restent ceux du dépôt.

import type { Page } from './types.ts'

export default {
  id: 'vmanyware',
  lang: 'fr',
  nav: [['Définition', '#definition'], ['État', '#status']],
  hero: {
    title: ['Votre homelab.', 'Depuis votre téléphone.'],
    copy: 'Arrêtez de reconstruire les mêmes VM à la main.<br />Décrivez un environnement une fois, créez-le sur votre propre Proxmox depuis votre iPhone.',
    primary: 'L’essayer sur iPhone',
  },
  sections: [
    {
      type: 'terminal',
      id: 'definition',
      scene: 'definition',
      title: ['Décrire une fois.', 'Recréer à volonté.'],
      text: 'Vous reconstruisez sans cesse les mêmes environnements sur votre serveur Proxmox. VMAnyware fait de chacun un fichier que vous gardez : supprimez la machine, gardez sa définition, recréez-la quand vous en avez de nouveau besoin.',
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
          name: 'Développer',
          label: 'make',
          caption: 'Compiler l’application pour un iPhone depuis un Mac, et lancer les vérifications. Aucun serveur VMAnyware n’intervient.',
          text: `$ make doctor           # local tool availability, no credentials or network
$ make install-client
$ make ios-iphone       # then Run in Xcode on your iPhone
$ make check-client     # frontend build and tests, client Rust tests`,
        },
      ],
      fine: 'Du YAML versionné, validé strictement par l’application, rangé sur l’appareil à part de toute machine virtuelle.',
    },
    {
      type: 'table',
      id: 'status',
      scene: 'status',
      title: ['Testé sur un vrai Proxmox.', 'Depuis un iPhone.'],
      text: 'L’application parle directement à votre Proxmox VE en HTTPS vérifié, avec un jeton d’API limité à ce dont elle a besoin : ni serveur VMAnyware, ni compte. En décembre 2026, chaque étape ci-dessous a passé sur un Proxmox personnel depuis un iPhone 15, sur un serveur préparé de zéro avec le guide de l’application.',
      head: ['Étape', 'Ce qu’elle fait', 'Sur un vrai Proxmox'],
      rows: [
        ['Préparer', 'Le guide intégré crée un modèle Debian 13, un utilisateur, un jeton et ses droits, vérifie les droits effectifs, puis retire le tout à la fin.', 'Réussi deux fois en partant de zéro ; l’étape de retrait n’a rien laissé.'],
        ['Décrire', 'Du YAML strict, gardé sur l’appareil à part de toute machine virtuelle.', 'Réussi.'],
        ['Créer, recréer', 'Un assistant pas à pas clone le modèle, règle ses ressources, lance Cloud-Init et les paquets, puis attend la machine. Une création restée inachevée reste signalée jusqu’à ce que vous la terminiez ou la supprimiez.', 'Réussi, y compris une recréation depuis une définition gardée.'],
        ['Se connecter', 'Un terminal SSH, avec la clé de l’hôte vérifiée auprès de l’agent invité et une clé propre à l’appareil.', 'Réussi en Wi-Fi et en 4G via un VPN.'],
        ['Instantané, restauration', 'Instantanés du disque et retour en arrière, chacun relu d’abord.', 'Réussi : un fichier modifié est revenu.'],
        ['Démarrer, arrêter, supprimer', 'Arrêt propre et suppression après relecture. Une opération au résultat incertain n’est jamais rejouée.', 'Réussi.'],
        ['Installer l’application', 'iPhone : bêta TestFlight, build 0.1.0 (5), pour des testeurs invités.', 'Android, macOS, Linux et Windows ne sont pas encore validés.'],
      ],
      fine: 'Sans cloud ni compte chez un fournisseur : un jeton aux droits minimaux, des certificats TLS et des clés d’hôte SSH vérifiés. Joignez le serveur par votre réseau local ou un VPN. Limites : création uniquement depuis le modèle Debian 13 du guide ; l’application est en anglais, en partie traduite en français.',
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Essayez-le sur iPhone', 'avec votre propre Proxmox.'],
      text: 'Compilez-le depuis le dépôt avec Xcode, puis suivez le guide de configuration dans l’application : il prépare le modèle, le jeton et le certificat pas à pas.',
      installDoc: 'docs/iphone-first-test.md',
      small: 'Node.js 22.12+, Rust 1.99.1, Xcode et un iPhone · Proxmox VE joignable par votre réseau local ou un VPN',
    },
  ],
} satisfies Page
