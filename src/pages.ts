// Every page of the site, in one place, in English and in French. The build
// takes its entries from here and writes each page's <head> (vite.config.ts,
// src/shell.ts); a tool page's whole HTML comes from here, its file being a
// placeholder. The content the build writes into each page is checked against
// this list (src/prerender.ts), and so are the social visuals
// (scripts/social-pages.ts). Plain data: Node reads it without Vite.
//
// Each page is written once below, in English, with its French title and
// descriptions beside it; the French page is the same page under /fr/, its
// content in the module of the same name ending in .fr.ts.

import type { Lang } from './i18n.ts'
import type { ShapeName } from './shapes.ts'

interface Words {
  title: string
  description: string
  // for link previews, when it is not the description
  ogDescription?: string
}

interface Page extends Words {
  // the same for a page and its translation: the tool's id, together, design…
  key: string
  // the HTML file, in English
  file: string
  // the glass shape the page shows (src/shapes.ts)
  shape: ShapeName
  // the stylesheets after src/style.css
  css: string[]
  // a tool page's content module (src/toolpage/render.ts renders it); the
  // home page, without one, writes its own body
  content?: string
  // public/og/<preview>.png, 1200 × 627, and the folder of its social visuals,
  // assets/devutils-linkedin-pages/pages/<preview>/; the org's when there is none
  preview?: string
  // the brand on its social visuals
  brand?: string
  // a library view (src/stack/render.ts), instead of a content module
  view?: 'map' | 'story' | 'history' | 'figures' | 'making' | 'security' | 'systems' | 'sysdesign' | 'ux' | 'product' | 'ai' | 'hardware' | 'embedded' | 'infra' | 'architecture' | 'testing' | 'performance' | 'roadmap' | 'mathematics' | 'theory' | 'algorithms' | 'research' | 'formal' | 'sysarch' | 'cpu' | 'ram' | 'ssd' | 'nic' | 'gpu' | 'motherboard' | 'display' | 'psu' | 'wifi' | 'keyboard' | 'npu' | 'audio' | 'mouse' | 'hdd' | 'cooling' | 'tpm' | 'camera' | 'usb' | 'battery' | 'touch' | 'gps' | 'baremetal' | 'uno' | 'nucleo' | 'basys'
  fr: Words
}

export interface SitePage extends Omit<Page, 'fr'> {
  // the build entry, and the page's content in src/prerender.ts
  name: string
  lang: Lang
}

const toolCss = ['/src/toolpage/components.css', '/src/toolpage/toolpage.css']

const written: Page[] = [
  {
    key: 'blog', file: 'blog/index.html', shape: 'mark', css: [...toolCss, '/src/blog/blog.css'],
    title: 'Blog — Notes from building · devutils',
    description: 'Development stories, imperfect projects and lessons learned. Starting with two approaches to parsing in a 42 Minishell project.',
    content: '/src/blog/index.ts',
    fr: { title: 'Blog — Carnet de développement · devutils', description: 'Retours d’expérience, projets imparfaits et leçons apprises. Premier récit : deux stratégies de parsing pour mon Minishell à 42.' },
  },
  {
    key: 'blog-minishell', file: 'blog/minishell/index.html', shape: 'mark', css: [...toolCss, '/src/blog/blog.css'],
    title: 'Minishell at 42: two imperfect parsers — devutils',
    description: 'Learning to reason through parsing at 42, before the AI era: two Minishell strategies, their assumptions, their limits and what they taught me.',
    content: '/src/blog/minishell.ts',
    fr: { title: 'Minishell à 42 : deux parsers imparfaits — devutils', description: 'Apprendre à raisonner sur le parsing à mes débuts à 42, avant l’ère de l’IA : deux stratégies Minishell, leurs hypothèses, leurs limites et ma progression.' },
  },
  {
    key: 'about', file: 'about/index.html', shape: 'mark', css: toolCss,
    title: 'About — Who makes devutils, and how',
    description: 'devutils is the work of one self-taught developer at 42 Paris: the path down the stack, why the tools exist, the books behind them and how the work is measured and decided.',
    content: '/src/toolpage/about.ts',
    fr: { title: 'À propos — Qui fait devutils, et comment', description: 'devutils, le travail d’un développeur autodidacte à 42 Paris : son parcours, pourquoi les outils existent, ses lectures et sa méthode de travail.' },
  },
  {
    key: 'main',
    file: 'index.html',
    title: 'devutils — Linux tools and computing library',
    description: 'Understand what your Linux computer is doing: explore slowdowns, make sense of its numbers and prepare software changes.',
    ogDescription: 'Small Linux tools that show their work.',
    shape: 'mark',
    css: [],
    preview: 'main',
    brand: 'devutils',
    fr: {
      title: 'devutils — Outils Linux et bibliothèque informatique',
      description: 'Comprendre ce que fait votre ordinateur Linux : explorer les ralentissements, donner du sens aux chiffres et préparer les changements logiciels.',
      ogDescription: 'De petits outils Linux qui montrent leur travail.',
    },
  },
  {
    key: 'omn',
    file: 'tools/omn/index.html',
    title: 'Omniscient — Linux CPU, GPU and memory observability',
    description: 'Observe Linux workloads across CPU, GPU, memory, network and disk, with the evidence beside every number.',
    ogDescription: 'Linux observability, direct from the kernel, with the evidence beside every number.',
    shape: 'omn',
    css: ['/src/toolpage/components.css', '/src/omn/omn.css'],
    content: '/src/omn/page.ts',
    preview: 'omniscient',
    brand: 'Omniscient',
    fr: {
      title: 'Omniscient — Observer CPU, GPU et mémoire sous Linux',
      description: 'Observer ce que font les programmes sous Linux, du processeur au disque, avec la preuve à côté de chaque chiffre.',
      ogDescription: 'L’observation de Linux, directement depuis le noyau, avec la preuve à côté de chaque chiffre.',
    },
  },
  {
    key: 'atfq',
    file: 'tools/atfq/index.html',
    title: 'ATFQ — Understand your Linux system from the terminal',
    description: 'A Linux companion for the terminal: short answers first, your machine’s real state second, the deep why only if you want it. Read-only.',
    shape: 'mark',
    css: toolCss,
    content: '/src/toolpage/atfq.ts',
    preview: 'atfq',
    brand: 'ATFQ',
    fr: {
      title: 'ATFQ — Comprendre son système Linux depuis le terminal',
      description: 'Un compagnon Linux pour le terminal : la réponse courte d’abord, l’état réel de votre machine ensuite, le pourquoi détaillé seulement si vous le voulez. En lecture seule.',
    },
  },
  {
    key: 'distroproof',
    file: 'tools/distroproof/index.html',
    title: 'distroproof — Test software across Linux distributions',
    description: 'Test your program on 20 distro images with their own kernels. Compare failures using environment facts, as demonstrated by the Omniscient case study.',
    shape: 'distroproof',
    css: toolCss,
    content: '/src/toolpage/distroproof.ts',
    preview: 'distroproof',
    brand: 'distroproof',
    fr: {
      title: 'distroproof — Tester sur plusieurs distributions Linux',
      description: 'Testez un programme sur 20 images de distributions Linux avec leurs noyaux. Comparez les échecs et leur environnement dans l’étude de cas Omniscient.',
    },
  },
  {
    key: 'xpac',
    file: 'tools/xpac/index.html',
    title: 'xpac — Linux package inventory and dependency planning',
    description: 'Native package inventory, provenance, conservative plans and declarative TOML reconciliation across APT, Pacman, RPM/DNF, Flatpak, Homebrew, apk and Portage.',
    shape: 'xpac',
    css: toolCss,
    content: '/src/toolpage/xpac.ts',
    preview: 'xpac',
    brand: 'xpac',
    fr: {
      title: 'xpac — Inventaire des paquets Linux et de leurs dépendances',
      description: 'L’inventaire des paquets installés, leur provenance, des plans prudents et une mise en conformité déclarative en TOML, pour APT, Pacman, RPM/DNF, Flatpak, Homebrew, apk et Portage.',
    },
  },
  {
    key: 'vmanyware',
    file: 'tools/vmanyware/index.html',
    title: 'VMAnyware — Proxmox Linux environments for your homelab',
    description: 'Define a Linux environment once, create it on your own Proxmox and reach it over SSH from your iPhone. iPhone beta, tested end to end on a real Proxmox.',
    shape: 'vmanyware',
    css: toolCss,
    content: '/src/toolpage/vmanyware.ts',
    preview: 'vmanyware',
    brand: 'VMAnyware',
    fr: {
      title: 'VMAnyware — Environnements Linux sur Proxmox pour votre homelab',
      description: 'Décrivez un environnement Linux une fois, créez-le sur votre propre Proxmox et connectez-vous en SSH depuis votre iPhone. Bêta iPhone, testée de bout en bout sur un vrai Proxmox.',
    },
  },
  {
    key: 'archi-bench',
    file: 'tools/archi-bench/index.html',
    title: 'Archi-Bench — Compare software stacks from browser to data',
    description: 'Run the same workload against Go, Rust, Node and Python stacks on PostgreSQL, Redis, MongoDB, gRPC or Kafka, and compare latency and errors against a budget.',
    shape: 'mark',
    css: toolCss,
    content: '/src/toolpage/archi-bench.ts',
    fr: {
      title: 'Archi-Bench — Comparer des piles logicielles, du front aux données',
      description: 'Soumettre la même charge à des piles Go, Rust, Node et Python sur PostgreSQL, Redis, MongoDB, gRPC ou Kafka, et comparer latence et erreurs face à un budget.',
    },
  },
  {
    key: 'ui-ux-bench',
    file: 'tools/ui-ux-bench/index.html',
    title: 'UI-UX-Bench — Compare AI design tools on the same briefs',
    description: 'Skills, component, effect and animation libraries applied to five identical briefs, compared side by side with browser checks and documented limits.',
    shape: 'mark',
    css: toolCss,
    content: '/src/toolpage/ui-ux-bench.ts',
    fr: {
      title: 'UI-UX-Bench — Comparer des outils de design IA',
      description: 'Skills, bibliothèques de composants, d’effets et d’animation appliqués à cinq briefs identiques, comparés côte à côte avec contrôles navigateur et limites documentées.',
    },
  },
  {
    key: 'aegis',
    file: 'tools/aegis/index.html',
    title: 'Aegis — An experimental Linux CPU scheduler · devutils',
    description: 'Aegis, an experimental Linux CPU scheduler built on sched_ext, eBPF and Rust, measured against EEVDF. Its measurements live on its own site.',
    shape: 'mark',
    css: toolCss,
    content: '/src/toolpage/aegis.ts',
    fr: {
      title: 'Aegis — Un ordonnanceur CPU Linux expérimental · devutils',
      description: 'Aegis, un ordonnanceur CPU Linux expérimental fondé sur sched_ext, eBPF et Rust, mesuré face à EEVDF. Ses mesures sont publiées sur son propre site.',
    },
  },
  {
    key: 'together',
    file: 'together/index.html',
    title: 'Together — How the devutils tools check each other',
    description: 'How five Linux tools check each other: cross-distribution tests, package plans, workload measurements and comparisons with procfs, with results and limits.',
    shape: 'mark',
    css: toolCss,
    content: '/src/toolpage/together.ts',
    fr: {
      title: 'Ensemble — Comment les outils devutils se vérifient entre eux',
      description: 'Comment cinq outils Linux se vérifient entre eux : tests multi-distributions, paquets, mesures et comparaisons avec procfs, avec résultats et limites.',
    },
  },
  {
    key: 'contributions',
    file: 'contributions/index.html',
    title: 'Open-source contributions — devutils',
    description: 'Projects investigated with devutils: reproducible analysis, diagnostic fixes, measured optimizations and the status of upstream contributions.',
    shape: 'mark',
    css: [...toolCss, '/src/contributions/contributions.css'],
    content: '/src/contributions/index.ts',
    fr: {
      title: 'Contributions open source — devutils',
      description: 'Les projets analysés avec devutils : analyses reproductibles, correctifs de diagnostic, optimisations mesurées et statut des contributions en amont.',
    },
  },
  {
    key: 'contributions-rug',
    file: 'contributions/rug/index.html',
    title: 'RUG — Analysis, fixes and optimizations · devutils',
    description: 'The RUG contribution record: a C++98 parser audit, one diagnostic fix and two independently measured optimization proposals, with reports and raw evidence.',
    shape: 'mark',
    css: [...toolCss, '/src/contributions/contributions.css'],
    content: '/src/contributions/rug.ts',
    fr: {
      title: 'RUG — Analyse, correctifs et optimisations · devutils',
      description: 'Le dossier RUG : audit d’un parseur C++98, un correctif de diagnostic et deux propositions d’optimisation mesurées séparément, avec rapports et données brutes.',
    },
  },
  {
    key: 'contributions-zml',
    file: 'contributions/zml/index.html',
    title: 'ZML — CPU optimizations, fixes and tests · devutils',
    description: 'ZML contributions: two CPU optimizations that decode Qwen3.5-0.8B 4.8× faster with identical tokens, plus export fixes, tests and docs.',
    shape: 'mark',
    css: [...toolCss, '/src/contributions/contributions.css'],
    content: '/src/contributions/zml.ts',
    fr: {
      title: 'ZML — Optimisations CPU, correctifs et tests · devutils',
      description: 'Contributions ZML : deux optimisations CPU, décodage de Qwen3.5-0.8B 4,8 fois plus rapide à tokens identiques, correctifs d’export, tests et doc.',
    },
  },
  {
    key: 'contributions-kyber',
    file: 'contributions/kyber/index.html',
    title: 'Kyber — Capture, reliability and documentation · devutils',
    description: 'Kyber contributions: virtual X capture back to 60 fps with 4× lower latency, reliability fixes, config warnings and a corrected Linux guide.',
    shape: 'mark',
    css: [...toolCss, '/src/contributions/contributions.css'],
    content: '/src/contributions/kyber.ts',
    fr: {
      title: 'Kyber — Capture, fiabilité et documentation · devutils',
      description: 'Contributions Kyber : capture X virtuelle à 60 i/s, latence divisée par 4, correctifs de fiabilité, avertissements de config et guide Linux corrigé.',
    },
  },
  {
    key: 'design',
    file: 'design/index.html',
    title: 'Design — The devutils mark and what it stands for',
    description: 'The devutils mark, a Q turned into a graph node: where it comes from, what each part means, what the brand stands for, its tool shapes and its colours.',
    shape: 'mark',
    css: toolCss,
    content: '/src/toolpage/design.ts',
    fr: {
      title: 'Design — Le logo devutils et ce qu’il défend',
      description: 'Le logo devutils, un Q devenu nœud de graphe : son origine, le sens de chaque partie, ce que défend la marque, les formes des outils et ses couleurs.',
    },
  },
  {
    key: 'privacy', file: 'privacy/index.html', shape: 'mark', css: [...toolCss, '/src/blog/blog.css'],
    title: 'Privacy and cookies — What devutils measures',
    description: 'What devutils-org.com measures and why: Google Analytics 4 only after you agree, no ads, no resale, the cookies, their duration and how to withdraw.',
    content: '/src/privacy/index.ts',
    fr: { title: 'Confidentialité et cookies — Ce que mesure devutils', description: 'Ce que mesure devutils-org.com et pourquoi : Google Analytics 4 seulement avec votre accord, sans publicité ni revente, les cookies, leur durée, le retrait.' },
  },
  {
    key: 'library', file: 'library/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/doc/manual.css'], view: 'map',
    title: 'Library — The computing stack, on one map · devutils',
    description: 'The computing stack from physics to AI on one map: what each layer does, what it relies on, what it gives the layer above, and who shaped it.',
    fr: { title: 'Bibliothèque — La pile informatique, sur une carte · devutils', description: 'La pile informatique de la physique à l’IA sur une seule carte : ce que fait chaque couche, ce sur quoi elle repose, ce qu’elle donne, et qui l’a façonnée.' },
  },
  {
    key: 'library-story', file: 'library/from-aristotle-to-linus-torvalds/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/doc/manual.css', '/src/story/story.css'], view: 'story',
    title: 'From Aristotle to Linus Torvalds — The story · devutils',
    description: 'How logic, mathematics, electricity and engineering met to give the computer, then Unix and Linux: 23 centuries in one sourced, readable story.',
    fr: { title: 'D’Aristote à Linus Torvalds — Le récit · devutils', description: 'Comment la logique, les maths, l’électricité et l’ingénierie se sont rejointes pour donner l’ordinateur, puis Unix et Linux : 23 siècles en un récit sourcé.' },
  },
  {
    key: 'library-history', file: 'library/history/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/doc/manual.css'], view: 'history',
    title: 'History — How the computing stack was built · devutils',
    description: 'How the computing stack was built, in order: from the first formal logic to language models, each event with its layer, its people and a source.',
    fr: { title: 'Histoire — Comment s’est construite la pile informatique', description: 'Comment la pile informatique s’est construite, dans l’ordre : de la première logique formelle aux modèles de langage, avec couche, personnes et source.' },
  },
  {
    key: 'library-figures', file: 'library/figures/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/doc/manual.css'], view: 'figures',
    title: 'Figures — The people behind the computing stack · devutils',
    description: 'The people behind each layer of the computing stack, grouped by the layer they shaped, each with what they brought, in one line.',
    fr: { title: 'Figures — Les personnes derrière la pile informatique · devutils', description: 'Les personnes derrière chaque couche de la pile informatique, rangées par couche, chacune avec ce qu’elle a apporté, en une ligne.' },
  },
  {
    key: 'library-making-of', file: 'library/making-of/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/manual.css'], view: 'making',
    title: 'How it is made — The library, its AI and its limits · devutils',
    description: 'How the maps, documentation and component pages of this library are generated by AI: what was asked, the method, the checks, the limits and the first prompt.',
    fr: { title: 'Comment c’est fait — Son IA, sa méthode, ses limites · devutils', description: 'Comment les cartes, documentations et composants de cette bibliothèque sont générés par IA : la demande, la méthode, les vérifications, les limites, le prompt.' },
  },
  {
    key: 'library-hardware', file: 'library/hardware/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'hardware',
    title: 'Hardware — From the chip to the request · devutils',
    description: 'What a CPU, RAM, a disk or a network card really is, how they are wired, and all the hardware behind one ordinary web request.',
    fr: { title: 'Matériel — De la puce à la requête · devutils', description: 'Ce que sont vraiment un CPU, la RAM, un disque ou une carte réseau, comment ils sont reliés, et tout le matériel derrière une requête banale.' },
  },
  {
    key: 'library-hardware-cpu', file: 'library/hardware/cpu/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'cpu',
    title: 'Anatomy of a CPU — From the socket to the transistor · devutils',
    description: 'What is inside a processor, level by level: package, chip, core, pipeline and transistors, followed through one instruction, with a drawing at each level.',
    fr: { title: 'Anatomie d’un CPU — Du socket au transistor · devutils', description: 'Ce qu’il y a dans un processeur, niveau par niveau : boîtier, puce, cœur, pipeline et transistors, suivi à travers une instruction, avec un dessin à chaque niveau.' },
  },
  {
    key: 'library-hardware-ram', file: 'library/hardware/ram/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'ram',
    title: 'Anatomy of RAM — From the module to the cell · devutils',
    description: 'What is inside a DDR5 memory module, level by level: module, bus, chip, array and cell, followed through one read, with a drawing at each level.',
    fr: { title: 'Anatomie de la RAM — De la barrette à la cellule · devutils', description: 'Ce qu’il y a dans une barrette DDR5, niveau par niveau : module, bus, puce, matrice et cellule, suivi à travers une lecture, avec un dessin à chaque niveau.' },
  },
  {
    key: 'library-hardware-ssd', file: 'library/hardware/ssd/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'ssd',
    title: 'Anatomy of an SSD — From the connector to the cell · devutils',
    description: 'What is inside an NVMe SSD, level by level: M.2 card, controller, dies, blocks and cells, followed through one write, with a drawing at each level.',
    fr: { title: 'Anatomie d’un SSD — Du connecteur à la cellule · devutils', description: 'Ce qu’il y a dans un SSD NVMe, niveau par niveau : carte M.2, contrôleur, puces, blocs et cellules, suivi à travers une écriture, avec un dessin à chaque niveau.' },
  },
  {
    key: 'library-hardware-nic', file: 'library/hardware/nic/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'nic',
    title: 'Anatomy of a network card — From fibre to socket · devutils',
    description: 'What is inside a network card, level by level: port, optics, controller, ring in memory and kernel, followed through one packet, with a drawing at each level.',
    fr: { title: 'Anatomie d’une carte réseau — De la fibre au socket · devutils', description: 'Ce qu’il y a dans une carte réseau, niveau par niveau : port, optique, contrôleur, mémoire et noyau, suivi à travers un paquet, avec un dessin par niveau.' },
  },
  {
    key: 'library-hardware-gpu', file: 'library/hardware/gpu/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'gpu',
    title: 'Anatomy of a GPU — From the card to the transistor · devutils',
    description: 'What is inside a graphics card, level by level: card, chip, pixels, compute block and transistors, followed through one draw call, with a drawing at each level.',
    fr: { title: 'Anatomie d’un GPU — De la carte au transistor · devutils', description: 'Ce qu’il y a dans une carte graphique, niveau par niveau : carte, puce, pixels, bloc de calcul et transistors, suivi à travers un appel de dessin et dessiné.' },
  },
  {
    key: 'library-hardware-motherboard', file: 'library/hardware/motherboard/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'motherboard',
    title: 'Anatomy of a motherboard — From button to signal · devutils',
    description: 'What a motherboard does, level by level: connectors, power, first code, copper and signal, followed through one start-up, with a drawing at each level.',
    fr: { title: 'Anatomie d’une carte mère — Du bouton au signal · devutils', description: 'Ce que fait une carte mère, niveau par niveau : connecteurs, courant, premier code, cuivre et signal, suivi à travers un démarrage, avec un dessin par niveau.' },
  },
  {
    key: 'library-hardware-display', file: 'library/hardware/display/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'display',
    title: 'Anatomy of a display — From the cable to the light · devutils',
    description: 'What is inside a computer display, level by level, followed through one pixel from the video cable to the light it gives off, with a drawing at each level.',
    fr: { title: 'Anatomie d’un écran — Du câble à la lumière · devutils', description: 'Ce qu’il y a dans un écran, niveau par niveau, suivi à travers un pixel, du câble vidéo jusqu’à la lumière qu’il émet, avec un dessin à chaque niveau.' },
  },
  {
    key: 'library-hardware-psu', file: 'library/hardware/psu/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'psu',
    title: 'Anatomy of a power supply — From mains to 12 V · devutils',
    description: 'What is inside a PC power supply, level by level, followed through one mains cycle from the wall socket to a steady 12 V, with a drawing at each level.',
    fr: { title: 'Anatomie d’une alimentation — Du secteur au 12 V · devutils', description: 'Ce qu’il y a dans une alimentation de PC, niveau par niveau, suivi à travers une période du secteur, de la prise au 12 V stable, avec un dessin à chaque niveau.' },
  },
  {
    key: 'library-hardware-wifi', file: 'library/hardware/wifi/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'wifi',
    title: 'Anatomy of a Wi-Fi chip — From antenna to memory · devutils',
    description: 'What is inside a Wi-Fi card, level by level, followed through one frame from the wave on the antenna to the memory, with a drawing at each level.',
    fr: { title: 'Anatomie d’une puce Wi-Fi — De l’antenne à la mémoire · devutils', description: 'Ce qu’il y a dans une carte Wi-Fi, niveau par niveau, suivi à travers une trame, de l’onde sur l’antenne à la mémoire, avec un dessin à chaque niveau.' },
  },
  {
    key: 'library-hardware-keyboard', file: 'library/hardware/keyboard/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'keyboard',
    title: 'Anatomy of a keyboard — From finger to character · devutils',
    description: 'What is inside a mechanical keyboard, level by level, followed through one key press from the finger to the character the system receives, with a drawing at each level.',
    fr: { title: 'Anatomie d’un clavier — Du doigt au caractère · devutils', description: 'Ce qu’il y a dans un clavier mécanique, niveau par niveau, suivi à travers un appui, du doigt au caractère reçu par le système, avec un dessin à chaque niveau.' },
  },
  {
    key: 'library-hardware-npu', file: 'library/hardware/npu/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'npu',
    title: 'Anatomy of an AI accelerator — Card to multiplier · devutils',
    description: 'What is inside an AI accelerator, level by level, followed through one matrix multiplication from the card to a single multiplier, with a drawing at each level.',
    fr: { title: 'Anatomie d’un accélérateur IA — Carte et calcul · devutils', description: 'Ce qu’il y a dans un accélérateur IA, niveau par niveau, suivi à travers une multiplication de matrices, de la carte au multiplieur, avec un dessin à chaque niveau.' },
  },
  {
    key: 'library-hardware-audio', file: 'library/hardware/audio/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'audio',
    title: 'Anatomy of a sound card — From file to air · devutils',
    description: 'What is inside a sound card, level by level, followed through one note from the audio file to the air moved by the headphones, with a drawing at each level. Generated by AI.',
    fr: { title: 'Anatomie d’une carte son — Du fichier à l’air · devutils', description: 'Ce qu’il y a dans une carte son, niveau par niveau, suivi à travers une note, du fichier audio à l’air que pousse le casque, avec un dessin à chaque niveau. Généré par IA.' },
  },
  {
    key: 'library-hardware-mouse', file: 'library/hardware/mouse/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'mouse',
    title: 'Anatomy of a mouse — From the desk to the pointer · devutils',
    description: 'What is inside an optical mouse, level by level, followed through one small movement from the desk to the pointer on the screen, with a drawing at each level. Generated by AI.',
    fr: { title: 'Anatomie d’une souris — Du bureau au pointeur · devutils', description: 'Ce qu’il y a dans une souris optique, niveau par niveau, suivi à travers un petit geste, du bureau au pointeur à l’écran, avec un dessin à chaque niveau. Généré par IA.' },
  },
  {
    key: 'library-hardware-hdd', file: 'library/hardware/hdd/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'hdd',
    title: 'Anatomy of a hard drive — From request to grain · devutils',
    description: 'What is inside a hard drive, level by level, followed through one read from the request to the magnetic grains on the platter, with a drawing at each level. Generated by AI.',
    fr: { title: 'Anatomie d’un disque dur — De la demande au grain · devutils', description: 'Ce qu’il y a dans un disque dur, niveau par niveau, suivi à travers une lecture, de la demande aux grains magnétiques du plateau, avec un dessin à chaque niveau. Généré par IA.' },
  },
  {
    key: 'library-hardware-cooling', file: 'library/hardware/cooling/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'cooling',
    title: 'Anatomy of a cooler — From transistor to air · devutils',
    description: 'What is inside a processor cooler, level by level, followed through one joule of heat from the transistor to the air in the room, with a drawing at each level. Generated by AI.',
    fr: { title: 'Anatomie du refroidissement — De la puce à l’air · devutils', description: 'Ce qu’il y a dans un refroidisseur, niveau par niveau, suivi à travers un joule de chaleur, du transistor à l’air de la pièce, avec un dessin à chaque niveau. Généré par IA.' },
  },
  {
    key: 'library-hardware-tpm', file: 'library/hardware/tpm/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'tpm',
    title: 'Anatomy of a security chip — How a TPM keeps a key · devutils',
    description: 'What is inside a TPM security chip, level by level, followed through one disk key from power-on to the unlocked drive, with a drawing at each level. Generated by AI.',
    fr: { title: 'Anatomie d’une puce de sécurité — Le TPM et sa clé · devutils', description: 'Ce qu’il y a dans une puce de sécurité TPM, niveau par niveau, suivi à travers une clé de disque, du démarrage au disque ouvert, avec un dessin à chaque niveau. Généré par IA.' },
  },
  {
    key: 'library-hardware-camera', file: 'library/hardware/camera/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'camera',
    title: 'Anatomy of a camera — From the photon to the picture · devutils',
    description: 'What is inside a camera module, level by level, followed through a few photons from the lens to one pixel of the finished picture, with a drawing at each level. Generated by AI.',
    fr: { title: 'Anatomie d’une caméra — Du photon à l’image · devutils', description: 'Ce qu’il y a dans un module caméra, niveau par niveau, suivi à travers quelques photons, de l’objectif à un pixel de l’image finie, avec un dessin à chaque niveau. Généré par IA.' },
  },
  {
    key: 'library-hardware-usb', file: 'library/hardware/usb/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'usb',
    title: 'Anatomy of USB-C — From the plug to the first byte · devutils',
    description: 'What happens inside a USB-C port, level by level, followed through one external drive from the plug to the first byte copied, with a drawing at each level. Generated by AI.',
    fr: { title: 'Anatomie de l’USB-C — De la prise au premier octet · devutils', description: 'Ce qui se passe dans un port USB-C, niveau par niveau, suivi à travers un disque externe, du branchement au premier octet copié, avec un dessin à chaque niveau. Généré par IA.' },
  },
  {
    key: 'library-hardware-battery', file: 'library/hardware/battery/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'battery',
    title: 'Anatomy of a battery — One lithium ion, there and back · devutils',
    description: 'What is inside a laptop battery, level by level, followed through one lithium ion from the charger to the running laptop, with a drawing at each level. Generated by AI.',
    fr: { title: 'Anatomie d’une batterie — L’aller-retour d’un ion · devutils', description: 'Ce qu’il y a dans une batterie de portable, niveau par niveau, suivi à travers un ion lithium, du chargeur au portable qui tourne, avec un dessin à chaque niveau. Généré par IA.' },
  },
  {
    key: 'library-hardware-touch', file: 'library/hardware/touch/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'touch',
    title: 'Anatomy of a touchscreen — From finger to button · devutils',
    description: 'What is inside a phone touchscreen, level by level, followed through one touch from the fingertip to the button that reacts, with a drawing at each level. Generated by AI.',
    fr: { title: 'Anatomie d’un écran tactile — Du doigt au bouton · devutils', description: 'Ce qu’il y a dans l’écran tactile d’un téléphone, niveau par niveau, suivi à travers un appui, du bout du doigt au bouton qui réagit, avec un dessin à chaque niveau. Généré par IA.' },
  },
  {
    key: 'library-hardware-gps', file: 'library/hardware/gps/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'gps',
    title: 'Anatomy of a GPS receiver — From satellite to map · devutils',
    description: 'What is inside a GPS receiver, level by level, followed through one signal from the satellite to the dot on the map of a phone, with a drawing at each level. Generated by AI.',
    fr: { title: 'Anatomie d’un récepteur GPS — Du satellite à la carte · devutils', description: 'Ce qu’il y a dans un récepteur GPS, niveau par niveau, suivi à travers un signal, du satellite au point sur la carte d’un téléphone, avec un dessin à chaque niveau. Généré par IA.' },
  },
  {
    key: 'library-bare-metal', file: 'library/bare-metal/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css', '/src/product/product.css', '/src/foundations/foundations.css', '/src/boards/boards.css'], view: 'baremetal',
    title: 'Bare-metal basics — From zero to a program on a chip · devutils',
    description: 'Voltage, binary, C, linker script, registers, interrupts and logic circuits, explained from zero to program a board without any library, with exercises.',
    fr: { title: 'Bases du bare-metal — De zéro à un programme sur puce', description: 'Tension, binaire, C, linker script, registres, interruptions et circuits logiques, expliqués de zéro pour programmer une carte sans bibliothèque, avec exercices.' },
  },
  {
    key: 'library-boards-arduino-uno', file: 'library/boards/arduino-uno/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css', '/src/product/product.css', '/src/foundations/foundations.css', '/src/boards/boards.css'], view: 'uno',
    title: 'Arduino Uno R3 — Anatomy and bare-metal roadmap · devutils',
    description: 'The Arduino Uno R3 drawn from the inside, then a roadmap from zero to bare-metal C on its ATmega328P: LED, startup code, timers, UART, ADC and PWM.',
    fr: { title: 'Arduino Uno R3 — Anatomie et roadmap bare-metal · devutils', description: 'L’Arduino Uno R3 dessinée de l’intérieur, puis une roadmap de zéro au C bare-metal sur son ATmega328P : LED, startup, timers, UART, ADC et PWM.' },
  },
  {
    key: 'library-boards-nucleo-f401re', file: 'library/boards/nucleo-f401re/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css', '/src/product/product.css', '/src/foundations/foundations.css', '/src/boards/boards.css'], view: 'nucleo',
    title: 'NUCLEO-F401RE — Anatomy and bare-metal roadmap · devutils',
    description: 'The NUCLEO-F401RE drawn from the inside, then a roadmap from zero to bare-metal C on its Cortex-M4: startup, clocks, GPIO, timers, interrupts, UART.',
    fr: { title: 'NUCLEO-F401RE — Anatomie et roadmap bare-metal · devutils', description: 'La NUCLEO-F401RE dessinée de l’intérieur, puis une roadmap de zéro au C bare-metal sur son Cortex-M4 : startup, horloges, GPIO, timers, interruptions, UART.' },
  },
  {
    key: 'library-boards-basys-3', file: 'library/boards/basys-3/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css', '/src/product/product.css', '/src/foundations/foundations.css', '/src/boards/boards.css'], view: 'basys',
    title: 'Basys 3 — Anatomy and FPGA roadmap from zero · devutils',
    description: 'The Basys 3 FPGA board drawn from the inside, then a roadmap from zero to your own Verilog circuits: a wire, logic, clock, state machine, display, UART.',
    fr: { title: 'Basys 3 — Anatomie et roadmap FPGA de zéro · devutils', description: 'La carte FPGA Basys 3 dessinée de l’intérieur, puis une roadmap de zéro à ses propres circuits Verilog : fil, logique, horloge, machine à états, afficheur, UART.' },
  },
  {
    key: 'library-security', file: 'library/security/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'security',
    title: 'Security — Cybersecurity across the computing stack · devutils',
    description: 'Where security acts on each layer, from physics to AI: attacks, flaws, defences, what to learn first, and the specialties. A knowledge graph to explore.',
    fr: { title: 'Sécurité — La cybersécurité sur toute la pile · devutils', description: 'Où la sécurité intervient sur chaque couche, de la physique à l’IA : attaques, failles, défenses, prérequis et spécialités. Un graphe à explorer.' },
  },
  {
    key: 'library-systems', file: 'library/systems/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'systems',
    title: 'Systems engineering — Across the computing stack · devutils',
    description: 'What a systems engineer builds, measures and fixes on each layer, from physics to AI: mechanisms, problems, techniques, what to learn first, and the specialties.',
    fr: { title: 'Ingénierie système — Sur toute la pile informatique · devutils', description: 'Ce qu’un ingénieur système construit, mesure et répare sur chaque couche, de la physique à l’IA : mécanismes, problèmes, techniques, prérequis et spécialités.' },
  },
  {
    key: 'library-system-design', file: 'library/system-design/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'sysdesign',
    title: 'System design — Software architecture across the stack · devutils',
    description: 'Software architecture for full-stack developers, layer by layer: building blocks, databases compared, scaling, trade-offs.',
    fr: { title: 'System design — L’architecture logicielle sur la pile · devutils', description: 'L’architecture logicielle pour développeurs full stack, couche par couche : briques, bases de données comparées, scalabilité, compromis.' },
  },
  {
    key: 'library-ux', file: 'library/ux/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'ux',
    title: 'UX & design — Design across the computing stack · devutils',
    description: 'UX and design in computing, layer by layer: product, interface, motion, design systems, creative coding, 3D, dataviz and accessibility, for front-end profiles.',
    fr: { title: 'UX & design — Le design sur toute la pile · devutils', description: 'L’UX et le design en informatique, couche par couche : produit, interface, motion, design systems, creative coding, 3D, dataviz, accessibilité.' },
  },
  {
    key: 'library-product-owner', file: 'library/product-owner/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css', '/src/product/product.css'], view: 'product',
    title: 'Product Owner, seen from development · devutils',
    description: 'What a Product Owner does, followed through one request from the first message to the measured result, with sourced figures and what it means for developers. Generated by AI.',
    fr: { title: 'Product Owner, vu depuis le dev · devutils', description: 'Ce que fait un Product Owner, suivi à travers une demande, du premier message au résultat mesuré, avec des chiffres sourcés et ce que ça change pour les devs. Généré par IA.' },
  },
  {
    key: 'library-ai', file: 'library/ai/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'ai',
    title: 'AI — Machine learning across the computing stack · devutils',
    description: 'AI layer by layer: the maths, classical machine learning, deep learning, LLMs and the hardware they run on, with prerequisites and directions.',
    fr: { title: 'IA — Le machine learning sur toute la pile · devutils', description: 'L’IA couche par couche : les maths, le ML classique, le deep learning, les LLM et le matériel, avec prérequis et directions.' },
  },
  {
    key: 'library-infra', file: 'library/infra/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'infra',
    title: 'Infra & DevOps — Running software across the stack · devutils',
    description: 'Infrastructure trades layer by layer: sysadmin, network, cloud, DevOps, CI/CD, Kubernetes, SRE, DevSecOps, and the path of a commit to production.',
    fr: { title: 'Infra & DevOps — Faire tourner le logiciel · devutils', description: 'Les métiers de l’infra couche par couche : sysadmin, réseau, cloud, DevOps, CI/CD, Kubernetes, SRE, DevSecOps, et le trajet d’un commit.' },
  },
  {
    key: 'library-architecture', file: 'library/architecture/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'architecture',
    title: 'Code architecture — Principles, patterns and styles · devutils',
    description: 'How to structure code inside an application: SOLID, design patterns, layered, hexagonal and clean architecture, DDD, refactoring, with examples.',
    fr: { title: 'Architecture du code — Principes et styles · devutils', description: 'Structurer le code d’une application : SOLID, design patterns, architecture hexagonale et clean, DDD, refactoring, avec des exemples.' },
  },
  {
    key: 'library-system-architecture', file: 'library/system-architecture/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'sysarch',
    title: 'System architecture — From one server to millions · devutils',
    description: 'How a system grows from one server to millions of users: load balancers, caches, replicas, queues, sharding, reliability patterns, case studies.',
    fr: { title: 'Architecture système — D’un serveur à des millions · devutils', description: 'Comment un système grandit d’un serveur à des millions d’utilisateurs : répartiteurs, caches, réplicas, files, sharding, fiabilité, études de cas.' },
  },
  {
    key: 'library-testing', file: 'library/testing/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'testing',
    title: 'Testing — Far beyond unit and end-to-end tests · devutils',
    description: 'Every kind of software test: scopes, property-based and mutation testing, fuzzing, performance, accessibility, TDD, and testing in the age of AI.',
    fr: { title: 'Tests — Bien au-delà de l’unitaire et de l’E2E · devutils', description: 'Tous les tests logiciels : portées, property-based, mutation testing, fuzzing, performance, accessibilité, TDD, et les tests à l’ère de l’IA.' },
  },
  {
    key: 'library-performance', file: 'library/performance/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css', '/src/product/product.css', '/src/performance/performance.css'], view: 'performance',
    title: 'Performance engineering — Why is it slow? · devutils',
    description: 'Three real performance investigations from complaint to proof, then the methods, Linux tools and traps: USE, percentiles, queues, flame graphs, load tests.',
    fr: { title: 'Performance — Trouver pourquoi c’est lent · devutils', description: 'Trois vraies enquêtes de performance, de la plainte à la preuve, puis les méthodes, outils Linux et pièges : USE, percentiles, files, flame graphs, tests de charge.' },
  },
  {
    key: 'library-roadmap', file: 'library/where-to-start/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/doc/doc.css', '/src/doc/manual.css', '/src/product/product.css', '/src/roadmap/roadmap.css'], view: 'roadmap',
    title: 'Where to start — A roadmap for the scientific pages · devutils',
    description: 'Mathematics, algorithms, theory, research and formal methods in the right order: six stages, what to read in each, and when to move on to the next.',
    fr: { title: 'Par où commencer — La roadmap des sciences · devutils', description: 'Mathématiques, algorithmes, théorie, recherche et méthodes formelles dans le bon ordre : six étapes, les fiches à lire, et quand passer à la suivante.' },
  },
  {
    key: 'library-mathematics', file: 'library/mathematics/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css', '/src/product/product.css', '/src/foundations/foundations.css'], view: 'mathematics',
    title: 'Mathematics for computer science · devutils',
    description: 'Proofs, sets, graphs, linear algebra, probability, statistics and queues, each explained from a problem in computing, with exercises and answers.',
    fr: { title: 'Mathématiques pour l’informatique · devutils', description: 'Preuves, ensembles, graphes, algèbre linéaire, probabilités, statistiques et files d’attente, expliqués depuis un problème d’informatique, avec exercices.' },
  },
  {
    key: 'library-theoretical-cs', file: 'library/theoretical-cs/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css', '/src/product/product.css', '/src/foundations/foundations.css'], view: 'theory',
    title: 'Theoretical computer science — What can be computed · devutils',
    description: 'Automata, grammars, Turing machines, the halting problem, P and NP, logic and types: what a machine can compute, with proofs and exercises.',
    fr: { title: 'Informatique théorique — Ce qui se calcule · devutils', description: 'Automates, grammaires, machines de Turing, problème de l’arrêt, P et NP, logique et types : ce qu’une machine peut calculer, avec preuves et exercices.' },
  },
  {
    key: 'library-algorithms', file: 'library/algorithms/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css', '/src/product/product.css', '/src/foundations/foundations.css'], view: 'algorithms',
    title: 'Algorithms and data structures — Proved and measured · devutils',
    description: 'Heaps, hash tables, graphs, lock-free queues, scheduling: each with its invariant, its proof, its cost, Rust or C that was run, and exercises.',
    fr: { title: 'Algorithmes et structures de données · devutils', description: 'Tas, tables de hachage, graphes, files sans verrou, ordonnancement : invariant, preuve, coût, code Rust ou C exécuté, et exercices corrigés.' },
  },
  {
    key: 'library-research-methodology', file: 'library/research-methodology/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css', '/src/product/product.css', '/src/foundations/foundations.css'], view: 'research',
    title: 'Research methodology for computer systems · devutils',
    description: 'From a hypothesis to a paper: experiment design, measurement, statistics, fair benchmarks, reproducibility, with templates and a small lab to rerun.',
    fr: { title: 'Méthodologie de recherche en informatique · devutils', description: 'D’une hypothèse à un article : plan d’expérience, mesure, statistiques, bancs d’essai équitables, reproductibilité, avec modèles et mini-lab à refaire.' },
  },
  {
    key: 'library-formal-methods', file: 'library/formal-methods/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css', '/src/product/product.css', '/src/foundations/foundations.css'], view: 'formal',
    title: 'Formal methods — Checking what must be true · devutils',
    description: 'Invariants, TLA+, model checking, SAT and SMT, Lean: a bounded queue taken from bug to proof, and what each technique really guarantees.',
    fr: { title: 'Méthodes formelles — Vérifier ce qui doit être vrai · devutils', description: 'Invariants, TLA+, model checking, SAT et SMT, Lean : une file bornée menée du bug à la preuve, et ce que garantit vraiment chaque technique.' },
  },
  {
    key: 'library-embedded', file: 'library/embedded/index.html', shape: 'mark', css: ['/src/toolpage/components.css', '/src/stack/stack.css', '/src/lens/lens.css', '/src/doc/doc.css', '/src/doc/manual.css'], view: 'embedded',
    title: 'Embedded — Low-level work across the stack · devutils',
    description: 'Embedded and low level, layer by layer: microcontrollers, real time, embedded Linux, FPGA, ASIC, electronics, IoT, with prerequisites and trades.',
    fr: { title: 'Embarqué — Le bas niveau sur toute la pile · devutils', description: 'L’embarqué couche par couche : microcontrôleurs, temps réel, Linux embarqué, FPGA, ASIC, électronique, IoT, avec prérequis et métiers.' },
  },
]

export const pages: SitePage[] = [
  ...written.map(({ fr, ...page }): SitePage => ({ ...page, name: page.key, lang: 'en' })),
  ...written.map(({ fr, brand, ...page }): SitePage => ({
    ...page,
    ...fr,
    ogDescription: fr.ogDescription,
    name: `${page.key}-fr`,
    lang: 'fr',
    file: `fr/${page.file}`,
    content: page.content?.replace(/\.ts$/, '.fr.ts'),
  })),
]

// the address a page is served at: fr/tools/atfq/index.html → /fr/tools/atfq/
export const route = (page: SitePage) => `/${page.file.replace(/index\.html$/, '')}`

// the page of that key in that language
export function pageOf(key: string, lang: Lang = 'en'): SitePage {
  const found = pages.find((p) => p.key === key && p.lang === lang)
  if (!found) throw new Error(`no page ${key} (${lang}) in src/pages.ts`)
  return found
}

// the same page in the other language
export const translation = (page: SitePage) => pageOf(page.key, page.lang === 'en' ? 'fr' : 'en')
