// Archi-Bench's landing page. Facts from the archi-bench README and
// docs/roadmap.md, and from the published pilot campaign
// (campaign-20261204T193546Z-84452) served at archi-bench.devutils-org.com.
// The repository is private: its links show as unavailable (src/tools.ts).

import { icon } from '../html.ts'
import type { Page } from './types.ts'

export const RESULTS = 'https://archi-bench.devutils-org.com/'

export default {
  id: 'archi-bench',
  nav: [['Stacks', '#stacks'], ['Method', '#method'], ['Rules', '#rules'], ['Status', '#status']],
  hero: {
    title: ['The whole stack.', 'Measured honestly.'],
    copy: 'Compare complete architectures, from the browser to the data,<br />under one scenario, one budget, one machine.',
    primary: 'See the results',
    site: [RESULTS, 'Open the results'],
  },
  sections: [
    {
      type: 'intro',
      id: 'stacks',
      scene: 'stacks',
      eyebrow: 'WHY / ONE ENDPOINT IS NOT A STACK',
      title: ['Go or Rust? REST or gRPC?', 'One endpoint won’t tell you.'],
      text: 'A configuration is the whole path: browser, protocol, proxy, service, database, cache and broker. Every stack runs the same small shop, so the layer you swap is the only thing that changes.',
      columns: [
        ['Languages.', 'REST services in Go, Rust, Node/Fastify, Node/Express and Python, each on PostgreSQL.'],
        ['Data and protocols.', 'Go variants with Redis, MongoDB, gRPC, GraphQL and Kafka, and behind NGINX or Traefik.'],
        ['The browser too.', 'Initial browser journeys in native DOM and React, so the front end is part of the stack being measured.'],
      ],
    },
    {
      type: 'flow',
      id: 'method',
      scene: 'method',
      eyebrow: 'FROM A SCENARIO TO A RESULT',
      title: ['Measured the same way,', 'every time.'],
      text: 'A run is a fixed sequence. Each step can stop it, and its outputs stay on disk next to the summary.',
      steps: [
        { glyph: '▤', label: 'SCENARIO', title: 'Choose.', code: '--scenario read-heavy', text: 'A stack preset and a scenario: read-heavy, write-heavy, stock exhaustion or compute, at a fixed arrival rate.' },
        { glyph: '▶', label: 'BUILD', title: 'Start.', code: 'docker compose', text: 'The service and its dependencies start in containers; k6 runs in a container as well.' },
        { glyph: '◷', label: 'WARM UP', title: 'Warm up.', code: '--warmup 1s', text: 'A warmup period runs before the measured window and is kept out of the figures.' },
        { glyph: '⧗', label: 'MEASURE', title: 'Measure.', code: '--duration 3s', text: 'Per-operation latency (median, p95, p99), technical errors, business rejections and dropped arrivals.' },
        { glyph: '✓', label: 'PUBLISH', title: 'Publish.', code: 'bench/publish-site', text: 'A campaign is checked against its budget, then published as static data: the results site has no API.' },
      ],
    },
    {
      type: 'cards',
      id: 'rules',
      scene: 'rules',
      eyebrow: 'THE RULES / NO EASY WINS',
      title: ['A number has to', 'earn its place.'],
      text: 'A benchmark is easy to win by accident. Four rules keep a figure from saying more than it measured.',
      cards: [
        { glyph: '▤', label: 'ONE CONTRACT', title: 'Same shop, same rules.', text: 'Read a product, read its stock, reserve one unit. Stock is always read from the primary database, and a replayed reservation counts only once.' },
        { glyph: '✓', label: 'CONFORMANCE', title: 'Tested before measured.', text: 'A path joins the matrix only once it passes the same conformance tests. Each run starts a fresh stack and checks fixtures and conformance before any load.' },
        { glyph: '⧗', label: 'BUDGET', title: 'No budget, no throughput.', text: 'A throughput counts only if every repetition meets a budget fixed in advance, and a rate at least 25% higher was then delivered on the same stack.' },
        { glyph: '≠', label: 'ONE VARIABLE', title: 'Two changes, flagged.', text: 'Change the language and the framework at once, and the report labels the comparison multivariable: no single cause is claimed.' },
      ],
    },
    {
      type: 'receipts',
      id: 'status',
      scene: 'status',
      eyebrow: 'WHERE IT STANDS',
      title: ['A prototype,', 'with its limits stated.'],
      text: 'Archi-Bench is under construction. The backend foundation is available; the end-to-end comparison is still being built.',
      cards: [
        { label: 'PILOT CAMPAIGN', title: '9 of 9 runs within budget.', text: 'The first campaign published from this server: nine runs, zero technical errors. A pilot checks the chain; it is not a ranking of stacks.' },
        { label: 'LINUX ONLY', title: 'Reference figures on Linux.', text: 'Short runs on a Mac verify the setup. Reference measurements must be run on Linux.' },
        { label: 'PRIVATE STUDIO', title: 'The launcher stays private.', text: 'Studio starts containers on the machine it runs on, so it listens on localhost only and is never exposed. Only the static results are public.' },
      ],
    },
    {
      type: 'start',
      scene: 'start',
      eyebrow: 'PUBLISHED RESULTS',
      title: ['Read the campaigns.', 'Check the budgets.'],
      text: 'The results site shows each published campaign, its runs and whether they stayed within budget.',
      small: 'The repository is private for now',
      actions: `<a class="primary" href="${RESULTS}">Open the results ${icon('arrow-up-right')}</a>
        <a class="secondary" href="/#tools">All tools</a>`,
    },
  ],
} satisfies Page
