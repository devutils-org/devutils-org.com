// Facts: omniscient/docs/distroproof.md, omniscient/distroproof-devutils.toml,
// omniscient/scripts/distroproof/devutils/ (chain.py, setup.sh, packages.json),
// omniscient/.distroproof/collect/chain-*/ (the latest run on each target,
// copied into chain-runs.json by scripts/chain-runs.ts),
// xpac/docs/distroproof.md, xpac/REFERENCE.md, atfq/docs/DECISIONS.md.
// The paths above are in github.com/devutils-org/omniscient.

import { icon } from '../html.ts'
import { chainResults } from './chain-results.ts'
import runs from './chain-runs.json' with { type: 'json' }
import type { Page } from './types.ts'

const arrow = icon('arrow-up-right')

const { summary, run, ...results } = chainResults(runs, {
  order: ['chain-debian-12', 'chain-debian-13', 'chain-ubuntu-24.04', 'chain-ubuntu-22.04', 'chain-ubuntu-20.04', 'chain-ubuntu-18.04', 'chain-fedora-latest', 'chain-rocky-9', 'chain-rocky-8', 'chain-arch', 'chain-alpine', 'chain-gentoo'],
  newest: 'atfq and envprobe must describe the machine the same way',
})

export default {
  meta: {
    id: 'together',
    name: 'Together',
    line: 'How the tools check each other.',
    color: '#9cc8ff',
    repoUrl: 'https://github.com/devutils-org',
    license: 'MIT / Apache-2.0',
  },
  nav: [['Crossings', '#crossings'], ['This site', '#site'], ['The chain', '#chain'], ['Results', '#results']],
  hero: {
    title: ['Five tools.', 'Checking each other.'],
    copy: 'Five independent Linux tools.<br />Shared checks, traceable evidence.',
    primary: 'Run the chain',
  },
  sections: [
    {
      type: 'receipts',
      id: 'crossings',
      scene: 'crossings',
      title: ['No tool depends on another.', 'They meet through files.'],
      text: 'None of the five links against another. They cross where one tool’s output is another’s input: a JSON report, a TOML matrix, an exit code, an MCP answer. Each crossing is a test that can fail.',
      cards: [
        {
          label: 'DISTROPROOF → OMNISCIENT',
          title: 'A kernel tool proven on 33 targets.',
          text: 'Omniscient’s installed releases ran on 17 distro images on their own kernels, 5 variants, 3 arm64 images and 8 rootless containers. distroproof found 27 defects: 13 in the tool, 14 in its tests. 158 source runs that Omniscient called usable were refused by the kernel at start in the first run, and none after the fixes. The latest run passed all 25 targets (33 cells), and every refusal reason matched envprobe’s reading of the same guest.',
          pre: '$ distroproof up --no-tui --jobs 4 --json target/matrix/distroproof.json\n$ cargo test --test portability   # the judges, over every cell',
        },
        {
          label: 'OMNISCIENT → DISTROPROOF',
          title: 'The tested tool improved the tester.',
          text: 'The campaign went both ways. distroproof gained 3 images (Gentoo, Debian sid, Fedora 43), 2 boot fixes and 3 <code>[run]</code> options, including <code>file_caps</code> and <code>collect</code>. envprobe gained 2 facts, the memlock limits and the function tracer configuration, because two Omniscient failures needed them to be explained.',
          pre: '[run]\nfile_caps = { "/opt/omn/bin/omn" = ["bpf", "perfmon", "net_raw"] }\ncollect = ["cross-tools.json", "witnesses.json"]',
        },
        {
          label: 'DISTROPROOF → XPAC',
          title: 'A package manager tested on 16 images.',
          text: 'xpac follows Omniscient’s installed-release matrix. Its GNU and musl releases are installed on 16 distro images, plus root and lockdown variants. Each guest sends back a <code>cell.json</code> for the host to check. Real installs and removals run only in new disposable overlays.',
          pre: '$ distroproof up --no-tui --jobs 4 --json dist/matrix/inspection.json\n$ python3 scripts/distroproof/check.py dist/matrix/inspection.json',
        },
        {
          label: 'XPAC → OMNISCIENT',
          title: 'xpac installs the reference tools.',
          text: 'Omniscient checks its numbers against perf, bpftrace, bcc, strace, sysstat and valgrind. In each chain guest, xpac installs these reference tools through the distro’s own package manager: APT, DNF, Pacman, apk or Portage. Each installation is recorded in <code>xpac-history.json</code>.',
        },
        {
          label: 'OMNISCIENT → VMANYWARE',
          title: 'A real server, measured live.',
          text: 'The chain starts VMAnyware’s server, saves a definition, gets a 403 back for a write from a browser origin, and checks that a second server refuses the locked database. Omniscient attaches to the running server and records <code>mem.rss</code> every 100 ms, without new rights.',
          pre: '$ omn mem.rss --pid $SERVER -m poll@100ms -e timeline,summary -d 1s --format json',
        },
        {
          label: 'ATFQ ↔\uFE0E PROCFS · MCP',
          title: 'An explanation held to the machine.',
          text: 'In each guest, <code>atfq probe mem.summary</code> must match <code>/proc/meminfo</code> byte for byte. The chain also starts <code>atfq mcp</code> and checks that its five tools are there and still declare <code>readOnlyHint</code>.',
          pre: '$ atfq probe mem.summary --json\n$ atfq mcp   # lookup, search, toc, run_probe, list_probes',
        },
        {
          label: 'OMNISCIENT → ATFQ, XPAC, ENVPROBE',
          title: 'The read-only promises, held to the kernel.',
          text: 'Omniscient runs each tool and follows every process it starts, from the kernel. atfq’s nine hubs, xpac’s inventory and plan against Pacman, and <code>envprobe --json</code> each created, renamed, removed and synced no file. None opened a TCP connection, and none started a program other than its own. atfq opened no IPv4 or IPv6 socket at all: only netlink, to read the interfaces. All eleven checks passed on 21 October 2026.',
          pre: '$ python3 scripts/devutils/promises.py\natfq      PASS  no file changed        1464 opens, 8084 reads\natfq      PASS  no IPv4/IPv6 socket    netlink only\nxpac      PASS  only its own programs  xpac, pacman, pacman-conf\nenvprobe  PASS  no TCP connection      19 ms of cpu',
        },
        {
          label: 'OMNISCIENT → THIS SITE',
          title: 'The front end, measured before and after.',
          text: 'The same 28-second visit of the Design page, three times on the version before the front-end work and three times on the version after, while Omniscient counted the browser’s cpu time and the graphics card’s energy. It refused to trace the cpu time on this machine and said why (tracefs needs <code>CAP_SYS_ADMIN</code>), so the run counts it instead. The results are just below.',
          pre: '$ omn -f bench/site.yml --format json --program-stderr visit.err > visit.json',
        },
      ],
    },
    {
      type: 'table',
      id: 'site',
      scene: 'site',
      title: ['Without GPU acceleration,', 'from 10 to 60 frames.'],
      text: 'The version before the front-end work (<code>2e965bc</code>) against the one after (<code>3e96fca</code>), on the same machine. Without graphics acceleration, the old 3D ran in software and dragged the page down. On a fast graphics card, the two versions cannot be told apart. The version after still glides the mark from section to section as the page scrolls; the move to TypeScript (<code>628cf1f</code>) left it on the hero, and it glides again as of 21 October 2026.',
      head: ['Measure', 'Before', 'After', 'Measured by'],
      rows: [
        ['no GPU · frames', '9–10 a second, a frame every 100 ms', '60 a second, a frame every 16.7 ms', 'the page’s own frame clock, 3 visits each'],
        ['no GPU · cpu time', '262–268 s for a 28 s visit', '64–164 s', 'omn <code>cpu.oncpu_time</code>, count: the browser and all its processes'],
        ['RTX 2080 Ti · frames', '60 a second', '60 a second', 'the page’s own frame clock'],
        ['RTX 2080 Ti · energy', '33–34 W at 1080p, 40–42 W at 2560×1440 ×2', '33–34 W, 43–44 W', 'omn <code>gpu.power</code>: within the noise, single runs reached 60 W either way'],
        ['load · Lighthouse', 'performance 66–70, 1.6–6.2 s blocked', '98–100, 0–40 ms blocked', 'Lighthouse, mobile profile'],
        ['load · layout shift', '0.096 on the tool pages', '0', 'Lighthouse'],
      ],
      fine: 'Measured on 20 October 2026. Chromium driven by Playwright, headless, 1920×1080 unless stated; visits alternated between the two versions. The energy is the whole card’s, and the card changes its clock speed from one run to the next, so the energy cannot separate the two versions there. The smoother scrolling felt in Firefox was not measured here. Reproduce with <code>bench/browse.ts</code> and <code>bench/site.yml</code> in the site’s repository.',
    },
    {
      type: 'steps',
      id: 'chain',
      scene: 'chain',
      title: ['One matrix file.', 'Every tool installed as a user would.'],
      text: 'The chain is one distroproof matrix, <code>distroproof-devutils.toml</code>, kept in Omniscient’s repository. Each guest gets frozen builds of the tools and runs them as an ordinary user.',
      steps: [
        { title: 'Freeze', code: 'devutils-build.sh', text: 'xpac, atfq and the VMAnyware server are built for glibc 2.17 and musl, next to Omniscient’s release. Each file in the payload gets a checksum.' },
        { title: 'Boot', code: 'distroproof up', text: 'One target at a time on its own kernel. Running three guests at once pushed the cache and scheduler measurements outside their bands.' },
        { title: 'Provision', code: 'witnesses.sh', text: 'The guest checks the payload checksums, installs the archives, then lets xpac install the reference tools through the native provider.' },
        { title: 'Cross', code: 'chain.py', text: 'xpac’s providers, atfq against procfs and over MCP, VMAnyware’s server observed by Omniscient, then Omniscient’s reference pairs.' },
        { title: 'Judge', code: 'cross-tools.json', text: 'Every check is pass or fail with its error. The report, the xpac history and the reference log come back to the host.' },
      ],
    },
    {
      type: 'table',
      id: 'results',
      scene: 'results',
      ...results,
      fine: `A pair is held when Omniscient and the reference tool agree within the declared tolerance, and skipped, with its reason, when the guest cannot serve it. The gap, the same on every target, is known: memleak counts memory mapped with <code>mmap</code>, and Omniscient’s heap measure does not. Two problems lie outside the tools: Gentoo’s bcc and bpftrace were built against another LLVM and do not load, and on Debian 13 bcc does not compile its programs. Gentoo skips ${run('chain-gentoo').pairs.skipped} pairs, all of bpftrace’s among them.`,
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Four tools,', 'one command.'],
      text: 'The chain lives in <a href="https://github.com/devutils-org/omniscient">Omniscient’s repository</a>. These are the commands it runs.',
      installLabel: 'FROM AN OMNISCIENT CHECKOUT, WITH XPAC, ATFQ AND VMANYWARE BESIDE IT',
      install: `sh scripts/distroproof/reference-build.sh
sh scripts/distroproof/devutils-build.sh
distroproof up -f distroproof-devutils.toml --no-tui --pin-cache --jobs 4 \\
  --json target/matrix/devutils.json`,
      actions: `<a class="primary" href="/tools/distroproof/">Start with distroproof <span>${arrow}</span></a>
        <a class="secondary" href="/">All devutils tools</a>`,
      small: `${summary} · MIT / Apache-2.0`,
    },
  ],
} satisfies Page
