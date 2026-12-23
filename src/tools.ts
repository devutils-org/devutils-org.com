// Single source of truth for the tools: the home page, the 3D scene and each
// tool's landing page read from here (where that page is: src/pages.ts).
// Statuses are copied from each repo's README and current-state documents;
// keep validation limits explicit.

import type { Lang } from './i18n.ts'

export interface Tool {
  id: string
  name: string
  glyph: string
  verb: string
  color: string
  line: string
  body: string
  step: string
  flowDetail: string
  status: string
  statusNote: string
  license: string
  command: string | null
  repo: string
  repoPrivate?: boolean
  // full repository URL, when the repository is not under the devutils-org account
  repoHref?: string
  // the same words in French
  fr: Translated
}

// what a tool says about itself, which the French site says in French
type Translated = Pick<Tool, 'verb' | 'line' | 'body' | 'step' | 'flowDetail' | 'status' | 'statusNote'>

export const ORG = 'devutils-org'
export const ORG_URL = `https://github.com/${ORG}`

export const tools: Tool[] = [
  // in the order the site shows them: the four to start with, then the others
  {
    id: 'omn',
    name: 'Omniscient',
    glyph: '◎',
    verb: 'Observe',
    color: '#9cf5ff',
    line: 'Every number, with its receipts.',
    body:
      'Reads Linux straight from the kernel, from CPU and memory to GPU, network and disk. ' +
      'Each result says where it came from, what was lost and how far to trust it.',
    step: 'Measure a program or a whole machine across CPU, GPU, memory, network and disk — with the evidence beside every number.',
    flowDetail: 'Follow a workload live or replay a recording. See where time goes, what was captured and which measurements are out of reach.',
    status: 'v0.1',
    statusNote: '9 families · tested on 17 distro images + 5 variants, arm64 and containers',
    license: 'MIT / Apache-2.0',
    command: 'omn top -- ./your-program',
    repo: 'omniscient',
    fr: {
      verb: 'Observer',
      line: 'Chaque chiffre, avec ses preuves.',
      body:
        'Lit Linux directement depuis le noyau, du processeur et de la mémoire à la carte graphique, au réseau et au disque. ' +
        'Chaque résultat dit d’où il vient, ce qui a été perdu et jusqu’où s’y fier.',
      step: 'Mesurer un programme ou une machine entière, du processeur à la carte graphique, la mémoire, le réseau et le disque — avec la preuve à côté de chaque chiffre.',
      flowDetail: 'Suivre un programme en direct ou rejouer un enregistrement. Voir où passe le temps, ce qui a été capté et quelles mesures sont hors de portée.',
      status: 'v0.1',
      statusNote: '9 familles · testé sur 17 images de distributions + 5 variantes, arm64 et conteneurs',
    },
  },
  {
    id: 'distroproof',
    name: 'distroproof',
    glyph: '⧉',
    verb: 'Verify',
    color: '#96b9ff',
    line: 'Works on my machine. Proven on theirs.',
    body:
      'Runs your program on the real kernel of each distro, in throwaway VMs. ' +
      'When a target fails, it names the difference that likely caused it: missing BTF, a stricter perf policy, musl.',
    step: 'Run the same binary on the real kernel of every target distro, and investigate failures with a report of the environment beside each result.',
    flowDetail: 'Compare kernels, libraries and permissions across a VM matrix. Read the environment differences alongside the test results instead of debugging a bare failure.',
    status: 'v0.1',
    statusNote: '20 distro images · Omniscient case study: 27 defects found',
    license: 'MIT / Apache-2.0',
    command: 'distroproof run --target rocky-8 -- envprobe --json',
    repo: 'distroproof',
    fr: {
      verb: 'Vérifier',
      line: 'Ça marche chez moi. Prouvé chez eux.',
      body:
        'Lance votre programme sur le vrai noyau de chaque distribution, dans des machines virtuelles jetables. ' +
        'Quand une cible échoue, il nomme la différence qui en est probablement la cause : BTF absent, politique perf plus stricte, musl.',
      step: 'Lancer le même binaire sur le vrai noyau de chaque distribution visée, et comprendre les échecs grâce à un rapport sur l’environnement à côté de chaque résultat.',
      flowDetail: 'Comparer noyaux, bibliothèques et permissions sur une matrice de machines virtuelles. Lire les différences d’environnement à côté des résultats, au lieu de déboguer un échec sans contexte.',
      status: 'v0.1',
      statusNote: '20 images de distributions · étude de cas Omniscient : 27 défauts trouvés',
    },
  },
  {
    id: 'aegis',
    name: 'Aegis',
    glyph: '◴',
    verb: 'Schedule',
    color: '#d08cff',
    line: 'Your window stays smooth, even at full load.',
    body:
      'An experimental Linux CPU scheduler: it recognizes the tasks that must respond and lets them go first. ' +
      'Measured against EEVDF on five machines, with its gains and its costs.',
    step: 'Keep the machine responsive under load: interactive tasks go ahead of computation, and the kernel falls back to EEVDF if Aegis stops.',
    flowDetail: 'Observe each task with eBPF counters, classify it as interactive, CPU-bound or I/O, then act on wakeup. One machine, Linux 6.12 or later, root required.',
    status: 'Experimental',
    statusNote: 'p99 ÷98 beside a kernel compile · 1st of 9 schedulers',
    license: '',
    command: null,
    repo: 'AEGIS',
    repoHref: 'https://github.com/moha-bekh/AEGIS',
    fr: {
      verb: 'Ordonnancer',
      line: 'Votre fenêtre reste fluide, même à pleine charge.',
      body:
        'Un ordonnanceur CPU Linux expérimental : il reconnaît les tâches qui doivent répondre et les fait passer d’abord. ' +
        'Mesuré face à EEVDF sur cinq machines, avec ses gains et ses coûts.',
      step: 'Garder la machine réactive sous charge : les tâches interactives passent devant le calcul, et le noyau revient à EEVDF si Aegis s’arrête.',
      flowDetail: 'Observer chaque tâche avec des compteurs eBPF, la classer interactive, calcul ou E/S, puis agir au réveil. Une machine, Linux 6.12 ou plus récent, droits root nécessaires.',
      status: 'Expérimental',
      statusNote: 'p99 ÷98 à côté d’une compilation du noyau · 1er sur 9 ordonnanceurs',
    },
  },
  {
    id: 'archi-bench',
    name: 'Archi-Bench',
    glyph: '◫',
    verb: 'Compare',
    color: '#e391e6',
    line: 'The whole stack, measured honestly.',
    body:
      'Go, Rust, Node and Python services on PostgreSQL, Go variants with Redis, MongoDB, gRPC, GraphQL, Kafka, NGINX and Traefik, ' +
      'driven by k6 under the same scenario and budget. Only the static results are public.',
    step: 'Run the same scenario against different stacks, and compare latency, errors and dropped arrivals against a budget.',
    flowDetail: 'A run builds the stack in containers, warms up, measures, and checks the campaign against its budget before publishing static results. Reference figures are measured on Linux.',
    status: 'Prototype',
    statusNote: 'pilot campaign published · 9/9 runs within budget',
    license: '',
    command: './bench/run go-rest-postgres --scenario read-heavy',
    repo: 'archi-bench',
    repoPrivate: true,
    fr: {
      verb: 'Comparer',
      line: 'Toute la pile, mesurée honnêtement.',
      body:
        'Des services Go, Rust, Node et Python sur PostgreSQL, des variantes Go avec Redis, MongoDB, gRPC, GraphQL, Kafka, NGINX et Traefik, ' +
        'soumis par k6 au même scénario et au même budget. Seuls les résultats statiques sont publics.',
      step: 'Lancer le même scénario sur des piles différentes, et comparer latence, erreurs et arrivées abandonnées face à un budget.',
      flowDetail: 'Une exécution construit la pile en conteneurs, chauffe, mesure, puis vérifie la campagne face à son budget avant de publier des résultats statiques. Les chiffres de référence sont mesurés sous Linux.',
      status: 'Prototype',
      statusNote: 'campagne pilote publiée · 9 exécutions sur 9 dans le budget',
    },
  },
  {
    id: 'atfq',
    name: 'ATFQ',
    glyph: '?',
    verb: 'Explain',
    color: '#8fdcff',
    line: 'Ask the question. Your machine answers.',
    body:
      'A Linux question in plain words, answered with your machine’s own numbers: 122 cards and 50 live probes in one offline binary. ' +
      'It only reads: never runs your commands, never changes the system, never touches the network.',
    step: 'Ask what a number means — free vs available, a zombie, a swap storm — and read it against your machine’s live state.',
    flowDetail: 'Get a short answer first, then explore the deeper explanation. The embedded Linux companion works offline and never changes your system.',
    status: 'v0.1',
    statusNote: 'x86_64 + aarch64 binaries',
    license: 'MIT / Apache-2.0',
    command: 'atfq free --why',
    repo: 'atfq',
    fr: {
      verb: 'Expliquer',
      line: 'Posez la question. Votre machine répond.',
      body:
        'Une question Linux en mots simples, une réponse avec les chiffres de votre machine : 122 fiches et 50 sondes en direct dans un seul programme hors ligne. ' +
        'Il ne fait que lire : il n’exécute jamais vos commandes, ne modifie jamais le système et ne touche jamais au réseau.',
      step: 'Demander ce que veut dire un chiffre — mémoire libre ou disponible, un processus zombie, une tempête de swap — et le lire face à l’état de votre machine.',
      flowDetail: 'Une réponse courte d’abord, puis l’explication approfondie. Le compagnon Linux intégré fonctionne hors ligne et ne modifie jamais votre système.',
      status: 'v0.1',
      statusNote: 'binaires x86_64 + aarch64',
    },
  },
  {
    id: 'vmanyware',
    name: 'VMAnyware',
    glyph: '◰',
    verb: 'Provision',
    color: '#c38aff',
    line: 'Your homelab, from anywhere.',
    body:
      'Turns an environment into a versioned file: delete the VM, keep its definition, recreate it when you need it again. ' +
      'Self-hosted on your own Proxmox, with a native app for desktop and phone. No vendor cloud, no mandatory account.',
    step: 'Describe an environment once, provision it on your own Proxmox host, and reach it over SSH from desktop or phone.',
    flowDetail: 'Native/generated-provider checks cover provisioning, lifecycle, SSH and recovery. Declared packages/final snapshots and recorded stage views pass joined Linux native journeys with explicit review. Current Android runtime and real homelab acceptance remain open.',
    status: 'Dev',
    statusNote: 'native/API workflows tested · real homelab acceptance pending',
    license: 'MIT / Apache-2.0',
    command: null,
    repo: 'VMAnyware',
    fr: {
      verb: 'Déployer',
      line: 'Votre homelab, de partout.',
      body:
        'Fait d’un environnement un fichier versionné : supprimez la VM, gardez sa définition, recréez-la quand vous en avez besoin. ' +
        'Hébergé sur votre propre Proxmox, avec une application native pour ordinateur et téléphone. Ni cloud imposé, ni compte obligatoire.',
      step: 'Décrire un environnement une fois, le créer sur votre propre serveur Proxmox, et s’y connecter en SSH depuis l’ordinateur ou le téléphone.',
      flowDetail: 'Les parcours natifs et les tests avec fournisseur simulé couvrent création, cycle de vie, SSH et reprise. Paquets, snapshot final et lecture des étapes passent les parcours Linux natifs avec revue explicite. L’APK actuel et le homelab réel restent à valider.',
      status: 'Dév',
      statusNote: 'parcours natifs/API testés · validation réelle en attente',
    },
  },
  {
    id: 'xpac',
    name: 'xpac',
    glyph: '▥',
    verb: 'Reconcile',
    color: '#aea0ff',
    line: 'Every package. Every reason.',
    body:
      'One inventory across seven package managers, with the reason each package is there. ' +
      'Describe the machine you want in TOML: nothing changes without a plan you can read, and a plan the system has moved past never runs.',
    step: 'Know why each package is there, then converge the machine to a TOML profile through a plan you read before it runs.',
    flowDetail: 'Inspect inventory and dependencies across seven package providers. Save or dry-run the plan, then explicitly confirm changes before execution.',
    status: 'v0.1',
    statusNote: 'seven native executors · signed release binaries',
    license: 'MIT / Apache-2.0',
    command: 'xpac plan -f system.toml',
    repo: 'xpac',
    fr: {
      verb: 'Mettre en ordre',
      line: 'Chaque paquet. Chaque raison.',
      body:
        'Un seul inventaire pour sept gestionnaires de paquets, avec la raison de chaque paquet. ' +
        'Décrivez la machine voulue en TOML : rien ne change sans un plan que vous pouvez lire, et un plan dépassé par le système ne s’exécute jamais.',
      step: 'Savoir pourquoi chaque paquet est là, puis amener la machine à un profil TOML par un plan que vous lisez avant qu’il s’exécute.',
      flowDetail: 'Inspecter l’inventaire et les dépendances de sept gestionnaires de paquets. Enregistrer ou simuler le plan, puis confirmer explicitement les changements avant leur exécution.',
      status: 'v0.1',
      statusNote: 'sept exécuteurs natifs · binaires de release signés',
    },
  },
  {
    id: 'ui-ux-bench',
    name: 'UI-UX-Bench',
    glyph: '◩',
    verb: 'Judge',
    color: '#f59fc0',
    line: 'Same brief. Different AI design tools.',
    body:
      'Fourteen AI design tools on five identical briefs: a SaaS landing page, a dashboard, an editorial site, a shop and a business app. ' +
      'Side by side in one gallery, with browser checks and no score without evidence.',
    step: 'Apply each design tool to the same brief, then compare the results side by side on desktop and mobile.',
    flowDetail: 'Five reference pages in HTML and React, exploratory variants per tool and pattern, browser checks of the initial views and accessibility audits. Subjective preference is kept apart from measurements.',
    status: 'Exploration',
    statusNote: '14 tools · 5 briefs · 70 exploratory prototypes',
    license: '',
    command: null,
    repo: 'ui-ux-bench',
    repoPrivate: true,
    fr: {
      verb: 'Juger',
      line: 'Le même brief. Des outils de design IA différents.',
      body:
        'Quatorze outils de design IA sur cinq briefs identiques : une landing page SaaS, un dashboard, un site éditorial, une boutique et une application métier. ' +
        'Côte à côte dans une galerie, avec des contrôles navigateur et aucune note sans preuve.',
      step: 'Appliquer chaque outil de design au même brief, puis comparer les résultats côte à côte sur ordinateur et mobile.',
      flowDetail: 'Cinq pages témoins en HTML et React, des variantes exploratoires par outil et par pattern, des contrôles navigateur des vues initiales et des audits d’accessibilité. La préférence subjective reste séparée des mesures.',
      status: 'Exploration',
      statusNote: '14 outils · 5 briefs · 70 prototypes exploratoires',
    },
  },
]

export const repoUrl = (t: Tool) => t.repoHref ?? `${ORG_URL}/${t.repo}`

// the tool as a page in that language describes it
export const inLang = (t: Tool, lang: Lang): Tool => (lang === 'fr' ? { ...t, ...t.fr } : t)
