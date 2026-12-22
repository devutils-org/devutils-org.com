// Archi-Bench's landing page. Facts from the archi-bench README and
// docs/roadmap.md, and from the published pilot campaign
// (campaign-20261204T193546Z-84452) served at archi-bench.devutils-org.com.
// The repository is private: its links show as unavailable (src/tools.ts).

import { icon } from '../html.ts'
import type { Page } from './types.ts'

export const RESULTS = 'https://archi-bench.devutils-org.com/'

export default {
  id: 'archi-bench',
  nav: [['Stacks', '#stacks'], ['Rules', '#rules'], ['Status', '#status']],
  hero: {
    title: ['The whole stack.', 'Measured honestly.'],
    copy: 'Compare complete architectures, from the browser to the data,<br />under one scenario, one budget, one machine.',
    primary: 'See the results',
    site: [RESULTS, 'Open the results'],
  },
  sections: [
    {
      type: 'path',
      id: 'stacks',
      scene: 'stacks',
      title: ['Go or Rust? REST or gRPC?', 'One endpoint won’t tell you.'],
      text: 'A configuration is the whole path: browser, protocol, proxy, service, database, cache and broker. Every stack runs the same small shop, so the layer you swap is the only thing that changes.',
      rows: [
        ['Browser', ['native DOM', 'React']],
        ['Protocol', ['REST', 'gRPC', 'GraphQL']],
        ['Proxy', ['NGINX', 'Traefik']],
        ['Service', ['Go', 'Rust', 'Node / Fastify', 'Node / Express', 'Python']],
        ['Database', ['PostgreSQL', 'MongoDB']],
        ['Cache', ['Redis']],
        ['Broker', ['Kafka']],
      ],
      fine: 'Every language is measured over REST on PostgreSQL. Redis, MongoDB, gRPC, GraphQL, Kafka and the two proxies are variants of the Go service; the browser journeys are a first version.',
    },
    {
      type: 'prose',
      id: 'rules',
      scene: 'rules',
      title: ['A number has to', 'earn its place.'],
      paragraphs: [
        'Every run starts a fresh stack in containers, checks its data and its conformance, warms up, then measures at a fixed arrival rate with k6. It records latency per operation, technical errors, business rejections and dropped arrivals. Any step can stop the run, and its outputs stay on disk.',
      ],
      facts: [
        ['Same shop', 'Read a product, read its stock, reserve one unit. Stock is always read from the primary database, and a replayed reservation counts only once.'],
        ['Tested first', 'A path joins the matrix only once it passes the same conformance tests as the others.'],
        ['Budget set in advance', 'A throughput counts only if every repetition meets its budget, and a rate at least 25% higher was then delivered on the same stack.'],
        ['One change at a time', 'Change the language and the framework at once, and the report calls the comparison multivariable: no single cause is claimed.'],
      ],
    },
    {
      type: 'prose',
      id: 'status',
      scene: 'status',
      title: ['A prototype,', 'so far.'],
      paragraphs: [
        'The backend foundation is available; the end-to-end comparison is still being built. The first published campaign is a pilot: nine runs, all within budget, no technical error. It checks that the chain works. It does not rank the stacks.',
        'Reference figures come from Linux only. Studio, the launcher, starts containers on its own machine, so it listens on localhost and is never exposed: only the static results are public.',
      ],
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Read the campaigns.', 'Check the budgets.'],
      text: 'The results site shows each published campaign, its runs and whether they stayed within budget.',
      small: 'The repository is private for now',
      actions: `<a class="primary" href="${RESULTS}">Open the results ${icon('arrow-up-right')}</a>
        <a class="secondary" href="/#tools">All tools</a>`,
    },
  ],
} satisfies Page
