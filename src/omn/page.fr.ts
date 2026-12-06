// La page d'Omniscient en français : la même que page.ts, section pour section
// (src/site.test.ts le vérifie). Les commandes, les sorties du terminal et les
// noms des sources restent ceux du programme.

import { icon } from '../html.ts'
import { repoLink, toolOf } from '../toolpage/render.ts'
import { captures, familiesBody, wireFamilies } from './parts.ts'
import { chainResults } from '../toolpage/chain-results.ts'
import runs from '../toolpage/chain-runs.json' with { type: 'json' }
import type { Page } from '../toolpage/types.ts'

const omn = toolOf('omn', 'fr')
const chain = chainResults(runs, { lang: 'fr' })
const more = (path: string, label: string) => repoLink(omn, path, label, 'inline-link')

export default {
  id: 'omn',
  lang: 'fr',
  footer: 'directement depuis le noyau, ouvert à l’examen.',
  licensePath: '#license',
  nav: [['Pourquoi', '#overview'], ['Familles', '#families'], ['Preuves', '#evidence'], ['Vues', '#interface'], ['En pratique', '#in-practice'], ['Portabilité', '#portability'], ['Docs', { repo: '/tree/main/docs' }]],
  hero: {
    title: ['Chaque chiffre,', 'avec ses preuves.'],
    copy: 'Omniscient lit Linux directement depuis le noyau.<br />Chaque résultat dit d’où il vient et jusqu’où s’y fier.',
    primary: `Commencer à observer <span>${icon('arrow-right')}</span>`,
  },
  sections: [
    {
      type: 'intro',
      id: 'overview',
      scene: 'intro',
      mark: { opacity: 0.65 },
      eyebrow: 'POURQUOI OMNISCIENT',
      title: ['Un chiffre ne suffit pas.', 'Sachez d’où il vient.'],
      text: 'Les outils de supervision vous donnent une latence, une part de processeur, une courbe de mémoire. Ils disent rarement comment elle a été mesurée, ce qui s’est perdu en route, ou pourquoi deux outils ne sont pas d’accord. Omniscient met ces réponses à côté du chiffre.',
      columns: [
        ['Directement depuis le noyau.', 'perf_event_open, eBPF, procfs, sysfs et netlink, lus directement. Ni perf, ni bpftrace, ni bcc en dessous.'],
        ['Une preuve pour chaque résultat.', 'Chaque résultat nomme sa source et sa méthode, et dit ce qui a été perdu : <code>no loss: every read succeeded</code> fait partie de la sortie.'],
        ['Un non clair quand il le faut.', 'Lancez <code>omn list</code> pour voir ce que cette machine peut fournir. Quand une source ne peut pas répondre, Omniscient dit pourquoi au lieu de répondre à une autre question.'],
      ],
    },
    {
      type: 'html',
      id: 'families',
      scene: 'families',
      eyebrow: 'NEUF FAMILLES / UN SEUL MODÈLE',
      title: ['Du processeur au GPU,', 'une seule façon de demander.'],
      text: 'Processeur, mémoire, ordonnanceur, stockage, réseau, carte graphique, processus, énergie et environnements d’exécution partagent un même modèle. Ouvrez une famille pour voir la question à laquelle elle répond, ses sources, une vraie exécution et ses limites.',
      body: familiesBody('fr'),
      wire: wireFamilies,
    },
    {
      type: 'html',
      id: 'evidence',
      class: 'evidence',
      scene: 'evidence',
      eyebrow: 'CONÇU POUR LA PREUVE',
      title: ['Se fier à un chiffre', 'pour de bonnes raisons.'],
      text: 'Sachez ce qui a produit un résultat, ce qui a été perdu, et ce qui le relie au travail qui vous intéresse.',
      body: `<div class="bento">
      <article class="bento-big">
        <div class="evidence-scale"><span>IDENTITÉ</span><i></i><span>CLÉ</span><i></i><span>RÉVEIL</span><i></i><span>TEMPS</span></div>
        <h3>Des liens, avec leurs preuves.</h3>
        <p>Une identité transmise et deux événements proches dans le temps ne sont pas le même genre de preuve. Omniscient vous dit lequel justifie le lien.</p>
        ${more('/blob/main/REFERENCE.md#the-number-no-single-source-can-give', `Comprendre les preuves ${icon('arrow-up-right')}`)}
      </article>
      <article>
        <div class="mini-symbol">no loss:<br /><span>every read succeeded</span></div>
        <h3>Les pertes, affichées.</h3>
        <p>Les lectures échouées et les relevés en retard sont comptés et affichés avec le résultat : une exécution propre se voit.</p>
      </article>
      <article>
        <div class="mini-symbol">◴ <span>→</span> ◷</div>
        <h3>Enregistrer. Revoir.</h3>
        <p>Enregistrez une exécution et rejouez-la dans le terminal. Changez de vue, gardez le contexte.</p>
      </article>
      <article class="refusal">
        <code>scope: package<br /><span>target: process</span><br />↳ request refused</code>
        <h3>Des limites honnêtes.</h3>
        <p>Si une source ne peut pas répondre à une question, le validateur explique pourquoi — au lieu de répondre à une autre question.</p>
      </article>
    </div>`,
    },
    {
      type: 'terminal',
      id: 'interface',
      class: 'interface',
      scene: 'interface',
      mark: { opacity: 0.55 },
      eyebrow: 'UN ENREGISTREMENT / TROIS VUES',
      title: ['Enregistrez une fois.', 'Regardez sous tous les angles.'],
      text: 'Suivez une requête de son arrivée à la réponse, voyez les threads et les périphériques qui ont fait le travail, ou trouvez les piles d’appels les plus occupées : tout vient de la même exécution enregistrée.',
      pre: 'tui',
      size: '120 × 40',
      tabs: [
        { name: 'Requête', label: 'omn top / request', html: captures.request, caption: 'Une requête au premier plan — ce qu’elle coûte, de son arrivée à la réponse. Gardez son contexte dans les autres vues.' },
        { name: 'Fils', label: 'omn top / lanes', html: captures.lanes, caption: 'Le travail réparti sur les fils d’exécution — threads et périphériques côte à côte, dans la même exécution.' },
        { name: 'Flamme', label: 'omn top / flame', html: captures.flame, caption: 'Trouver la pile la plus occupée — quelles piles d’appels ont pris le temps, sur le processeur et en dehors.' },
      ],
      fine: 'Captures du jeu de test <code>many-requests</code> de la galerie des vues, dessinées en 120×40 et vérifiées par <code>tests/view_snapshots.rs</code>. Couleurs adaptées à la palette de cette page. Les écrans du programme restent en anglais.',
      after: `<div class="session-example">
      <div>
        <p class="eyebrow">DES ENQUÊTES REPRODUCTIBLES</p>
        <h3>La mesure, écrite comme du code.</h3>
        <p>Gardez une mesure dans un fichier de session et relancez-la plus tard, ou sur une autre machine. YAML, JSON et TOML décrivent les mêmes requêtes, et le programme lancé fait partie de la requête.</p>
        ${more('/tree/main/examples', `Parcourir les sessions ${icon('arrow-up-right')}`)}
      </div>
      <pre class="glass" tabindex="0" aria-label="Exemple de session"><code><i># omn -f examples/mem-rss-run.yml</i>
name: resident memory of a launched program
requests:
  - label: rss
    source: mem.rss
    target:
      launch: [python3, -c, "..."]
    mode: poll@100ms
    emit: [timeline, summary]
    keys: [task, cgroup]</code></pre>
    </div>`,
    },
    {
      type: 'flow',
      id: 'workflow',
      scene: 'workflow',
      mark: { opacity: 0.8 },
      eyebrow: 'UN SCÉNARIO PRÉVU / SUZANNE',
      title: ['Une requête.', 'Chaque couche en vue.'],
      text: 'Demandez à un moteur de dessiner Suzanne en 3D et d’enregistrer l’image. Suivez chaque passage de relais à travers la machine.',
      steps: [
        { glyph: '↙\uFE0E', label: 'RÉSEAU', title: 'Recevoir.', code: 'HTTP → render request', text: 'Marquer le début de la requête et transmettre son identité au travail qui en découle.' },
        { glyph: '⌘', label: 'PROCESSEUR', title: 'Préparer.', code: 'Suzanne → draw commands', text: 'Examiner l’exécution, les retards de l’ordonnanceur et les threads qui préparent Suzanne.' },
        { glyph: '◇', label: 'CARTE GRAPHIQUE', title: 'Dessiner.', code: 'geometry → frame', text: 'Examiner le rendu à travers ce que la carte et le moteur exposent.' },
        { glyph: '▱', label: 'DISQUE', title: 'Enregistrer.', code: 'frame → suzanne.png', text: 'Suivre suzanne.png jusqu’à write() ; l’écriture effective sur le disque est une mesure à part.' },
      ],
      fine: 'Scénario de capture prévu sous Linux · cette séquence est une illustration. Une seule machine ; l’attribution côté carte graphique dépend du moteur et du pilote. L’écriture d’un fichier et son enregistrement durable sur le disque sont deux choses distinctes.',
    },
    { type: 'practice' },
    {
      type: 'html',
      id: 'portability',
      scene: 'portability',
      mark: { opacity: 0.6 },
      eyebrow: 'TESTÉ AVEC DISTROPROOF / OCTOBRE 2026',
      title: ['17 images de distributions.', 'Chaque refus expliqué.'],
      text: 'Testé avec distroproof de Linux 4.15 à 7.2, avec glibc et musl, sur x86_64 et arm64, en machines virtuelles et en conteneurs sans root. Le même binaire a trouvé 36 sources utilisables sur Ubuntu 18.04 et 96 sur Fedora, avec une raison pour chaque refus.',
      body: `<div class="bento">
      <article class="bento-big">
        <h3>La disponibilité confrontée à la réalité.</h3>
        <p>La campagne a trouvé 27 défauts : 13 dans l’outil et 14 dans ses tests. Au départ, 158 exécutions de sources étaient annoncées utilisables mais refusées au démarrage. Après les corrections, plus aucune. Chaque raison de refus concordait avec la lecture indépendante d’envprobe sur la même machine, sur les 21 cibles.</p>
        <a class="inline-link" href="/fr/tools/distroproof/#case-study">Voir l’étude de cas de distroproof →</a>
      </article>
      <article>
        <h3>Des fonctionnalités, pas des numéros de version.</h3>
        <p>De vraies sondes repèrent la politique perf de Debian, les tables BPF comptées dans memlock sur 5.10, les restrictions du lockdown et l’absence de traceur de fonctions sur Alpine. Les rétroportages de RHEL sont détectés comme des fonctionnalités au lieu d’être écartés à cause de l’âge du noyau.</p>
      </article>
      <article>
        <h3>Deux archives publiées.</h3>
        <p>L’archive glibc vise glibc 2.17 et plus. Alpine a une archive musl native, avec un moteur statique et un petit module de préchargement musl. Les sources NVIDIA ne sont pas disponibles dans la version statique, car elles ont besoin de charger des bibliothèques dynamiques.</p>
      </article>
      <article class="refusal">
        <h3>Ce qui reste ouvert.</h3>
        <p>Les paires de référence face à perf, bpftrace, bcc et aux autres outils témoins des distributions tournent sur la chaîne devutils : ${chain.summary.toLowerCase()} dans les dernières exécutions. Une paire est ignorée, avec sa raison, quand une distribution n’a pas l’outil témoin ou que celui-ci ne se charge pas. Les images arm64 sont émulées sur une machine x86_64.</p>
        <a class="inline-link" href="/fr/together/#results">Voir les dernières exécutions de la chaîne →</a>
        ${more('/blob/main/docs/distroproof.md', 'Lire les constats et les preuves →')}
      </article>
    </div>`,
    },
    {
      type: 'start',
      scene: 'start',
      eyebrow: 'COMMENCER / OPEN SOURCE',
      title: ['Voir au-delà', 'de la surface.'],
      text: 'Téléchargez l’archive adaptée à votre bibliothèque C, lancez <code>omn list</code> pour voir ce que cette machine peut fournir, puis lancez <code>omn top</code> sur votre programme. Les sources eBPF demandent des droits et des réglages du noyau adaptés.',
      command: omn.command ?? undefined,
      actions: `${repoLink(omn, '/blob/main/docs/install.md', `Installer Omniscient <span>${icon('arrow-up-right')}</span>`, 'primary')}
        ${repoLink(omn, '/tree/main/docs', 'Lire la documentation', 'secondary')}`,
      small: 'Archives x86_64 : glibc 2.17+ ou musl · Rust 1.82+ pour compiler · la disponibilité est sondée source par source',
    },
  ],
} satisfies Page
