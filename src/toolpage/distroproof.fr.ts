// La page de distroproof en français : la même que distroproof.ts, section
// pour section (src/site.test.ts le vérifie). Les sorties du terminal et les
// fichiers de configuration restent ceux du programme, en anglais.

import type { Page } from './types.ts'

export default {
  id: 'distroproof',
  lang: 'fr',
  nav: [['Terminal', '#terminal'], ['Fonctionnement', '#how'], ['Étude de cas', '#case-study'], ['envprobe', '#envprobe'], ['Cibles', '#targets']],
  hero: {
    title: ['Ça marche chez moi.', 'Prouvé chez eux.'],
    copy: 'Lancez votre programme sur de vrais noyaux Linux, une machine virtuelle jetable par distribution.<br />Quand il échoue, distroproof nomme la différence.',
    primary: 'Installer distroproof',
  },
  sections: [
    {
      type: 'terminal',
      id: 'terminal',
      scene: 'terminal',
      title: ['Un échec,', 'avec sa cause.'],
      text: 'Votre programme passe sur votre machine. Ailleurs, il rencontre musl, un vieux noyau RHEL, pas de BTF. Pas « ça a cassé sur Ubuntu 18.04 », mais quelle différence en est la cause probable.',
      tabs: [
        {
          name: 'Verdict',
          label: 'distroproof up',
          caption: 'Une cible en échec comparée à la plus proche qui réussit. Sortie du programme, en anglais.',
          text: `[ubuntu-18.04] failed (exit code 1)
  compared with ubuntu-22.04: 65 significant differences
  likely cause: btf.vmlinux: present, 5286152 bytes → unavailable (/sys/kernel/btf/vmlinux missing)
  also: kernel.CONFIG_DEBUG_INFO_BTF: y → missing from config`,
        },
        {
          name: 'Différences',
          label: 'envprobe diff arch.json alpine.json',
          caption: 'Une machine Arch face au système de fichiers d’une Alpine, sur le même noyau. Code de sortie 1 quand ils diffèrent.',
          text: `[libc]
- interpreter  /lib/ld-linux-aarch64.so.1
+ interpreter  /lib/ld-musl-aarch64.so.1
- kind         glibc
+ kind         musl

[shell]
- sh         /usr/bin/bash
+ sh         /bin/busybox

[packages]
- managers  pacman
+ managers  apk`,
        },
        {
          name: 'Matrice',
          label: 'distroproof.toml',
          caption: 'Les cibles, leurs réglages, et la commande à lancer sur chacune. Vérifié sans machine virtuelle par distroproof check.',
          text: `[[target]]
name = "rhel8"
image = "rocky-8"

[[target]]
name = "ubuntu-paranoid"
image = "ubuntu-22.04"
sysctl = { "kernel.perf_event_paranoid" = 3 }

[[target]]
name = "fedora-lockdown"
image = "fedora-latest"
kernel_cmdline = "lockdown=confidentiality"

[run]
setup = "./scripts/install-deps.sh"   # as root, before the probe
command = "./target/release/mytool --selftest"
as_user = "test"
file_caps = { "target/release/mytool" = ["bpf", "perfmon"] }
collect = ["results/*.json"]`,
        },
      ],
      fine: 'Exemples tirés de la référence de distroproof. <code>file_caps</code> donne des capacités au binaire installé après la préparation ; <code>collect</code> rapporte des fichiers de résultats pour chaque cible. La préparation et la commande reçoivent <code>DP_TARGET</code> et <code>DP_IMAGE</code>. L’interface du terminal ajoute les journaux en direct, les différences entre rapports et une console.',
    },
    {
      type: 'steps',
      id: 'how',
      scene: 'how',
      title: ['Un fichier.', 'Chaque cible expliquée.'],
      text: 'Listez vos cibles une fois dans <code>distroproof.toml</code>. <code>distroproof up</code> les démarre en parallèle et vous dit ce qui diffère là où ça échoue.',
      steps: [
        { title: 'Déclarer', code: 'distroproof.toml', text: 'Listez les cibles : une image, plus des sysctls, une ligne de commande du noyau, la PMU désactivée ou des capacités pour l’utilisateur de test. Les erreurs sont signalées avec ligne et colonne, avant le démarrage de la moindre machine.' },
        { title: 'Démarrer', code: 'qemu -S · QMP', text: 'QEMU démarre en pause, cloud-init installe l’agent et envprobe. Après le premier démarrage, le noyau est extrait et les exécutions suivantes démarrent directement, en 6 à 13 s.' },
        { title: 'Sonder', code: 'envprobe', text: 'L’agent applique les sysctls, crée l’utilisateur de test et lance envprobe juste avant votre commande : chaque résultat est accompagné de son environnement.' },
        { title: 'Exécuter', code: 'your command', text: 'stdout et stderr sont relayés ligne par ligne ; les sorties complètes, les codes de sortie et le rapport vont sur un disque de sortie, puis la machine s’éteint.' },
        { title: 'Expliquer', code: 'distroproof up', text: 'Chaque cible en échec est comparée à la plus proche qui réussit, et la différence suspecte est nommée : BTF absent, paranoid à 3, musl…' },
      ],
      fine: 'Rapports sur demande : <code>--json</code>, <code>--junit</code> pour la CI et <code>--markdown</code> pour un commentaire de pull request.',
    },
    { type: 'practice' },
    {
      type: 'prose',
      id: 'envprobe',
      scene: 'envprobe',
      title: ['Tout ce qui peut', 'le faire changer.'],
      paragraphs: [
        'Juste avant votre commande, <code>envprobe</code> relève ce qui peut changer son comportement. Les fonctionnalités sont testées par de vrais appels, jamais déduites d’un numéro de version, car les noyaux RHEL reçoivent beaucoup de rétroportages.',
        'Chaque entrée est <code>ok</code> avec sa valeur, <code>unavailable</code> avec la raison, ou <code>denied</code> quand l’accès a été refusé. Le rapport est en JSON, et <code>envprobe schema</code> affiche son schéma.',
        'C’est un binaire statique qui tourne aussi seul, en lecture seule, dans n’importe quelle machine virtuelle ou conteneur x86_64. <code>scripts/probe-rootfs.sh</code> lit même l’espace utilisateur d’une autre distribution à partir de son système de fichiers extrait, sans machine virtuelle ni root ; le noyau reste celui de l’hôte.',
      ],
      facts: [
        ['Identité et machine', 'Distribution, famille, architecture, virtualisation, conteneur ; le matériel (processeur, cœurs, mémoire, cartes graphiques, disques) et les outils de compilation (gcc, clang, rustc, go, python…).'],
        ['Noyau', 'Version, ligne de commande, configuration (<code>CONFIG_BPF*</code>, <code>KPROBES</code>, <code>DEBUG_INFO_BTF</code>, <code>FUNCTION_TRACER</code> et ftrace dynamique…), modules.'],
        ['Sécurité et droits', 'sysctls, LSM, SELinux, AppArmor, lockdown, Secure Boot, capacités, seccomp, espaces de noms utilisateur et <code>RLIMIT_MEMLOCK</code> souple et stricte.'],
        ['BPF et perf', 'Types de programmes, types de tables et helpers testés avec de vrais appels <code>bpf()</code> ; <code>perf_event_open</code> logiciel et matériel, PMU ; tracefs, kallsyms, BTF.'],
        ['Espace utilisateur', 'La libc et sa version, les bibliothèques courantes, l’arborescence FHS (merged-usr, multiarch), <code>/bin/sh</code>, coreutils, init, gestionnaire de paquets, cgroups, XDG.'],
      ],
    },
    {
      type: 'table',
      id: 'targets',
      scene: 'targets',
      title: ['Vingt images.', 'Leurs propres noyaux.'],
      text: 'Les images cloud officielles, sur leurs propres noyaux. Les versions ci-dessous ont été observées lors de l’étude de cas d’octobre 2026 ; les images en continu et quotidiennes changent.',
      head: ['Image', 'Noyau observé', 'Remarque'],
      rows: [
        ['debian-10 · 11 · 12 · 13', '4.19 · 5.10 · 6.1 · 6.12', '4.19 sans BTF ; 13 démarre en UEFI'],
        ['ubuntu-18.04 · 20.04 · 22.04 · 24.04', '4.15 · 5.4 · 5.15 · 6.8', '4.15 sans BTF'],
        ['rocky-8 · 9', '4.18 · 5.14', 'noyaux RHEL avec rétroportages ; 9 démarre en UEFI'],
        ['debian-sid', '7.2.11', 'image quotidienne ; UEFI'],
        ['fedora-previous · fedora-latest', '6.17 · 6.19 (Fedora 43 · 44)', 'versions résolues en ligne'],
        ['arch', '7.2.9 lors de l’étude de cas', 'en continu'],
        ['gentoo', '6.18 dist-kernel', 'OpenRC ; UEFI'],
        ['alpine', '6.18 virt', 'musl, busybox'],
        ['nixos', '6.12 (NixOS 25.05)', 'l’image Proxmox de Hydra ; pas de chemins FHS'],
        ['aarch64 : debian-13 · ubuntu-24.04 · fedora-latest', 'leurs propres noyaux arm64', 'émulés sur une machine x86_64'],
      ],
      fine: 'La machine hôte a besoin de <code>qemu-system-x86_64</code>, <code>qemu-img</code>, <code>curl</code>, de KVM (sinon TCG, sans <code>/dev/kvm</code>) et d’OVMF pour les images uniquement UEFI.',
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Prouvez que ça tient', 'avant qu’ils ne le découvrent.'],
      text: 'Des binaires statiques signés pour x86_64 et aarch64. Le guide d’installation vous mène jusqu’à votre première cible.',
      installDoc: '#install',
      small: 'v0.1 : sonde, matrice de machines virtuelles, rapports et interface terminal · versions x86_64 et aarch64 signées · MIT / Apache-2.0',
    },
  ],
} satisfies Page
