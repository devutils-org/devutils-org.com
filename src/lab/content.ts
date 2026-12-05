// The redesign prototype (/lab/ and /lab/tools/): what the two pages say.
// Facts come from src/tools.ts, the tool pages and the together page; only
// the order, the grouping and the headlines are new.

import { tools, repoUrl, type Tool } from '../tools.ts'
import { cli as atfqCli } from '../toolpage/atfq.ts'
import { ansiToHtml } from '../omn/ansi.ts'
import request from '../omn/captures/request.ansi?raw'
import { projects } from '../contributions/projects.ts'
import { toolHref } from './shell.ts'

export const byId = (id: string) => tools.find((t) => t.id === id) as Tool
export { repoUrl, projects }

export const page = (t: Tool) => toolHref(t.id)

// The four you can install today, the four still in the lab.
export const ready = ['omn', 'atfq', 'distroproof', 'xpac'].map(byId)
export const lab = ['vmanyware', 'aegis', 'archi-bench', 'ui-ux-bench'].map(byId)

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c] ?? c)

export interface Demo {
  tool: Tool
  situation: string
  question: string
  answer: string
  label: string
  caption: string
  html: string
  wide?: boolean
}

// One real terminal per question, as the tool pages show them.
export const demos: Demo[] = [
  {
    tool: byId('atfq'),
    situation: 'An unfamiliar number',
    question: 'Should I worry about this?',
    answer: 'The short answer first, your machine’s real numbers second, the pitfalls after. It reads, it never changes anything.',
    label: 'atfq free',
    caption: 'Real output on a laptop. The deep dive is one flag away.',
    html: atfqCli,
  },
  {
    tool: byId('omn'),
    situation: 'A program slows down',
    question: 'Where is the time going?',
    answer: 'Follow one request from arrival to reply, across threads and devices. Every number says how it was obtained and how far to trust it.',
    label: 'omn top / request',
    caption: 'A snapshot from Omniscient’s view gallery. Scroll sideways: it is a full terminal.',
    html: ansiToHtml(request),
    wide: true,
  },
  {
    tool: byId('distroproof'),
    situation: 'Software to share',
    question: 'Will it work elsewhere?',
    answer: 'Boot each target distro on its own kernel, run your program, and get the likely cause of a failure instead of “it broke on Ubuntu”.',
    label: 'distroproof up',
    caption: 'A failing target compared to the closest passing one.',
    html: esc(`[ubuntu-18.04] failed (exit code 1)
  compared with ubuntu-22.04: 65 significant differences
  likely cause: btf.vmlinux: present, 5286152 bytes → unavailable (/sys/kernel/btf/vmlinux missing)
  also: kernel.CONFIG_DEBUG_INFO_BTF: y → missing from config`).replace(/^(\[ubuntu-18\.04\] failed.*)$/m, '<span class="y">$1</span>').replace(/(likely cause:)/, '<span class="b">$1</span>'),
  },
  {
    tool: byId('xpac'),
    situation: 'A machine that has grown messy',
    question: 'What is installed, and why?',
    answer: 'Inventory, provenance and dependencies without root. Changes come as a plan you read, with an expiry, and a dry run first.',
    label: 'xpac · read, then plan',
    caption: 'The commands as the README gives them. JSON on stdout, previews on stderr.',
    html: esc(`$ xpac list --provider apt --json
$ xpac why apt:curl:amd64
$ xpac diff -f examples/profiles.toml --profile dev
$ xpac plan apt:curl --save preview.json --expires-in 300
$ xpac apply --plan preview.json --dry-run`).replace(/^\$/gm, '<span class="c">$</span>'),
  },
]

// Numbers the together page and the tool pages already publish.
export const proof = [
  { n: '27', text: 'defects found in Omniscient by distroproof, 13 in the tool and 14 in its tests' },
  { n: '33', text: 'targets Omniscient’s releases ran on: distro images, variants, arm64 and containers' },
  { n: '16', text: 'distro images xpac’s releases are installed on, root and lockdown included' },
  { n: '0', text: 'files written by the read-only tools, checked from the kernel by Omniscient' },
]

export const crossings = [
  { from: 'distroproof → Omniscient', title: 'A kernel tool proven on 33 targets.', text: '17 distro images on their own kernels, 5 variants, 3 arm64 images and 8 rootless containers. 27 defects found and fixed.' },
  { from: 'Omniscient → atfq, xpac, envprobe', title: 'The read-only promises, held to the kernel.', text: 'Omniscient follows every process each tool starts. None created, renamed, removed or synced a file.' },
  { from: 'atfq ↔ procfs', title: 'An explanation held to the machine.', text: 'In every guest, atfq’s memory summary must match /proc/meminfo byte for byte.' },
]

export const promises = [
  { title: 'Read-only unless you say so', text: 'xpac shows a plan before it runs. VMAnyware previews before it creates. atfq and envprobe only read.' },
  { title: 'A refusal names its reason', text: 'An unavailable source, a missing probe, a denied value: each says why, so you or another tool can check it.' },
  { title: 'Structured output', text: 'Every tool in the chain has a --json output, so its answer can feed a script, a CI job or another tool.' },
  { title: 'Agents included', text: 'atfq and Omniscient serve read-only tools over MCP. An agent can ask what a number means, and what was measured.' },
]

export const contributions = [
  { slug: 'zml', name: 'ZML', kind: 'AI inference in Zig', figure: '4.8×', text: 'faster decoding of Qwen3.5-0.8B on CPU, with the same tokens.' },
  { slug: 'kyber', name: 'Kyber', kind: 'Remote desktop streaming', figure: '4×', text: 'lower latency, measured, across twelve pull requests for review.' },
  { slug: 'rug', name: 'RUG', kind: 'C++98 parser generator', figure: `${projects[0].proposals}`, text: 'proposals sent upstream: an audit, a diagnostic fix and two measured optimizations.' },
]

// What each tool does to the machine it runs on, from its own page.
export const touches: Record<string, string> = {
  omn: 'Observes only',
  atfq: 'Reads only',
  distroproof: 'Inside throwaway VMs',
  xpac: 'After a plan and a yes',
  vmanyware: 'After a preview',
  aegis: 'Loads a CPU scheduler',
  'archi-bench': 'Runs its own stacks',
  'ui-ux-bench': 'Nothing on your machine',
}
