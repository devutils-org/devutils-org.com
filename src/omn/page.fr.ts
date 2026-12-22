// La page d'Omniscient en français : la même que page.ts, section pour section
// (src/site.test.ts le vérifie). Les commandes, les sorties du terminal et les
// noms des sources restent ceux du programme.

import { icon } from '../html.ts'
import { repoLink, toolOf } from '../toolpage/render.ts'
import { captures, example, familiesBody, wireFamilies } from './parts.ts'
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
  nav: [['Preuves', '#evidence'], ['Familles', '#families'], ['Vues', '#interface'], ['En pratique', '#in-practice'], ['Portabilité', '#portability'], ['Docs', { repo: '/tree/main/docs' }]],
  hero: {
    title: ['Chaque chiffre,', 'avec ses preuves.'],
    copy: 'Omniscient lit Linux directement depuis le noyau.<br />Chaque résultat dit d’où il vient et jusqu’où s’y fier.',
    primary: `Commencer à observer <span>${icon('arrow-right')}</span>`,
  },
  sections: [
    {
      type: 'terminal',
      id: 'evidence',
      scene: 'evidence',
      title: ['Un chiffre ne suffit pas.', 'Sachez d’où il vient.'],
      text: 'Les outils de supervision vous donnent une latence ou une courbe de mémoire, rarement comment elle a été mesurée ni ce qui s’est perdu en route. Omniscient affiche ces réponses avec le chiffre.',
      tabs: [
        { name: 'Mesuré', label: 'omn cpu.ipc', text: example('cpu'), caption: 'La source qui a répondu, la durée observée, la raison de l’arrêt, et l’absence de lecture perdue.' },
        { name: 'Dégradé', label: 'omn io.bytes', text: example('io'), caption: 'Cette source voit moins que ce qu’on pourrait attendre, et le dit : tout le système, par périphérique.' },
        { name: 'Refusé', label: 'omn gpu.job', text: example('gpu'), caption: 'La machine ne peut pas servir cette demande. Vous obtenez la raison, jamais un autre chiffre à la place.' },
      ],
      after: `<p class="after-terminal">Une identité transmise et deux événements proches dans le temps ne sont pas le même genre de preuve. Omniscient dit laquelle justifie un lien. ${more('/blob/main/REFERENCE.md#the-number-no-single-source-can-give', `Comprendre les preuves ${icon('arrow-up-right')}`)}</p>`,
    },
    {
      type: 'html',
      id: 'families',
      scene: 'families',
      title: ['Du processeur au GPU,', 'une seule façon de demander.'],
      text: 'Neuf familles, lues directement dans perf_event_open, eBPF, procfs, sysfs et netlink : ni perf, ni bpftrace, ni bcc en dessous. Ouvrez-en une pour voir sa question, ses sources, une vraie exécution et ses limites ; <code>omn list</code> montre ce que votre machine peut fournir.',
      body: familiesBody('fr'),
      wire: wireFamilies,
    },
    {
      type: 'terminal',
      id: 'interface',
      class: 'interface',
      scene: 'interface',
      mark: { opacity: 0.55 },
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
    { type: 'practice' },
    {
      type: 'prose',
      id: 'portability',
      scene: 'portability',
      title: ['17 images de distributions.', 'Chaque refus expliqué.'],
      paragraphs: [
        'En octobre 2026, distroproof a fait tourner Omniscient de Linux 4.15 à 7.2, avec glibc et musl, sur x86_64 et arm64, en machines virtuelles et en conteneurs sans root. Le même binaire a trouvé 36 sources utilisables sur Ubuntu 18.04 et 96 sur Fedora, avec une raison pour chaque refus.',
        `La campagne a trouvé 27 défauts : 13 dans l’outil et 14 dans ses tests. Au départ, 158 exécutions de sources étaient annoncées utilisables mais refusées au démarrage ; après les corrections, plus aucune. <a class="inline-link" href="/fr/tools/distroproof/#case-study">Voir l’étude de cas de distroproof →</a>`,
      ],
      facts: [
        ['Détection', 'De vraies sondes, pas des numéros de version. Elles repèrent la politique perf de Debian, les tables BPF comptées dans memlock sur 5.10, les restrictions du lockdown et l’absence de traceur de fonctions sur Alpine, et voient les rétroportages de RHEL.'],
        ['Archives', 'Une pour glibc 2.17 et plus, une native musl pour Alpine. Les sources NVIDIA manquent à la version statique : elles ont besoin de charger des bibliothèques dynamiques.'],
        ['Face aux autres outils', `Les paires face à perf, bpftrace et bcc empaquetés tournent sur la chaîne devutils : ${chain.summary.toLowerCase()} dans les dernières exécutions. <a class="inline-link" href="/fr/together/#results">Voir les dernières exécutions de la chaîne →</a>`],
        ['Émulé', `Les images arm64 tournent sur une machine x86_64. ${more('/blob/main/docs/distroproof.md', 'Lire les constats et les preuves →')}`],
      ],
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Voir au-delà', 'de la surface.'],
      actions: `${repoLink(omn, '/blob/main/docs/install.md', `Installer Omniscient <span>${icon('arrow-up-right')}</span>`, 'primary')}
        ${repoLink(omn, '/tree/main/docs', 'Lire la documentation', 'secondary')}`,
      small: 'Archives x86_64 : glibc 2.17+ ou musl · Rust 1.82+ pour compiler · la disponibilité est sondée source par source',
    },
  ],
} satisfies Page
