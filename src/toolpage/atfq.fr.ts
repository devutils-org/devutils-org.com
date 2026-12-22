// La page d'ATFQ en français : la même que atfq.ts, section pour section
// (src/site.test.ts le vérifie). Les captures du terminal sont celles du
// programme, en anglais, et le livre n'existe qu'en anglais : les liens y
// mènent en le disant.

import { icon } from '../html.ts'
import { cli, tui, mcp } from './atfq.ts'
import type { Page } from './types.ts'

export default {
  id: 'atfq',
  lang: 'fr',
  nav: [['Livre (EN)', '/tools/atfq/book/'], ['Terminal', '#terminal'], ['Touches', '#keys'], ['Installer', '#start']],
  hero: {
    title: ['Posez la question.', 'Votre machine répond.'],
    copy: 'Un compagnon Linux dans votre terminal.<br />Des réponses courtes, à côté des chiffres de votre machine.',
    primary: 'Installer ATFQ',
    site: ['/tools/atfq/book/', 'Lire le livre (en anglais)'],
  },
  sections: [
    {
      type: 'terminal',
      id: 'terminal',
      scene: 'terminal',
      title: ['Seulement 1 Go libre.', 'Faut-il s’inquiéter ?'],
      text: 'En général, non : le chiffre à lire est la mémoire disponible, et l’essentiel du reste est du cache que le noyau rend. ATFQ le dit dans votre terminal, à côté de ce que votre machine indique.',
      tabs: [
        { name: 'CLI', label: 'alice@laptop ~ · atfq free', caption: 'La réponse courte, les chiffres de votre machine, les pièges — et l’explication détaillée à une option près.', html: cli },
        { name: 'TUI', label: 'alice@laptop ~ · atfq tui', caption: 'Le sommaire à gauche, la page à droite, avec les touches de vim et la souris.', html: tui },
        { name: 'MCP', label: 'alice@laptop ~ · atfq mcp', caption: 'Cinq outils en lecture seule sur stdio pour les agents IA ; chacun porte readOnlyHint: true.', html: mcp },
      ],
      fine: 'Les 122 fiches suivent toutes cet ordre : la réponse courte, les chiffres de votre machine, puis le « pourquoi », replié tant que vous ne le demandez pas. Leur contenu est en anglais. <a href="/tools/atfq/book/17.1.html">Lire celle-ci dans le livre</a>.',
    },
    {
      type: 'split',
      scene: 'safe',
      left: {
        eyebrow: '$ ATFQ PROBE',
        title: 'Il regarde.<br />Il ne touche jamais.',
        text: '<code>atfq</code> montre des commandes et lit l’état du système. Il n’exécute jamais vos commandes et ne modifie jamais le système : vous pouvez l’utiliser sur un serveur de production.',
        facts: [
          ['Lit', '<code>/proc</code>, <code>/sys</code>, <code>/etc</code>', 'Plus les noms des clés dans <code>~/.ssh</code>, jamais une clé privée.'],
          ['Lance', '<code>systemctl</code>, et rien d’autre', 'Avec des arguments fixes et un délai de 500 ms.'],
          ['Réseau', 'Jamais', 'Le contenu est intégré au programme.'],
          ['Root', 'Inutile', 'Une sonde qui ne peut pas répondre affiche « needs root ».'],
        ],
      },
      right: {
        eyebrow: '$ ATFQ "EXEC FORMAT ERROR"',
        title: 'Collez l’erreur,<br />obtenez la fiche.',
        text: 'Les fautes de frappe sont pardonnées, et les messages d’erreur servent de recherche.',
        queries: [
          ['"exec format error"', '23.2 ELF et « command not found »'],
          ['memroy', 'Pas de correspondance exacte : affiche Memory'],
          ['degraded', 'les services systemd en échec'],
          ['5.1', 'une fiche, par numéro de chapitre'],
          ['ask disk --redact', 'une question à coller dans une IA, sans le nom de votre machine'],
        ],
      },
    },
    {
      type: 'keys',
      id: 'keys',
      scene: 'keys',
      title: ['Vos doigts connaissent', 'déjà les touches.'],
      text: 'Le sommaire à gauche, la page à droite. Les touches de vim, avec les répétitions, et la souris si vous préférez.',
      keys: [
        [['j', 'k'], 'se déplacer, défiler (<kbd>5j</kbd> pour cinq)'],
        [['h', 'l'], 'changer de panneau'],
        [['gg', 'G'], 'début, fin'],
        [['^d', '^u'], 'une demi-page'],
        [['Tab'], 'lien ou question suivante'],
        [['⏎'], 'ouvrir, déplier'],
        [['^o', '⌫'], 'retour'],
        [['/'], 'chercher dans toutes les fiches'],
        [['?'], 'la question pour une IA sur cette page'],
        [['r'], 'relancer les sondes'],
      ],
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Posez la question', 'à votre machine.'],
      text: 'Linux uniquement. Les binaires prêts à l’emploi sont statiques : aucune libc particulière n’est requise, Alpine compris. Chaque archive est signée et publie sa somme SHA-256.',
      actions: `<a class="primary" href="https://github.com/devutils-org/atfq#install">Installer ATFQ <span>${icon('arrow-up-right')}</span></a>\n        <a class="secondary" href="/tools/atfq/book/" hreflang="en">Lire le livre (en anglais) <span>${icon('arrow-right')}</span></a>`,
      small: 'atfq signifie « Ask The F*cking Question » · MIT OR Apache-2.0, code et contenu',
    },
  ],
} satisfies Page
