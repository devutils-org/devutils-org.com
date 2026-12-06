// Universe 3, Field guide: what your Linux machine is doing, how to recognise
// it, and the instrument that identifies it.
import './field.css'
import { tools, esc, page, switcher } from './common.ts'

const S = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"'
const call = (x: number, y: number, n: number) => `<g class="callout"><circle cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${y + 5}" text-anchor="middle">${n}</text></g>`

// line drawings, one per entry; the numbered callouts match each entry's key
const plates: Record<string, string> = {
  omn: `<svg viewBox="0 0 420 300" role="img" aria-label="Drawing: one request on a timeline, mostly waiting">
    <line x1="30" y1="230" x2="390" y2="230" ${S}/>${[60, 120, 180, 240, 300, 360].map((x) => `<line x1="${x}" y1="224" x2="${x}" y2="236" ${S}/>`).join('')}
    <rect x="60" y="150" width="34" height="40" class="wash-a" ${S}/><rect x="94" y="150" width="190" height="40" class="hatch" ${S}/><rect x="284" y="150" width="46" height="40" class="wash-b" ${S}/>
    <path d="M60 120 C 120 80, 260 80, 330 120" ${S} stroke-dasharray="4 6"/>
    ${call(77, 112, 1)}${call(189, 74, 2)}${call(307, 112, 3)}</svg>`,
  atfq: `<svg viewBox="0 0 420 300" role="img" aria-label="Drawing: a memory gauge with free, cache and available marked">
    <path d="M70 230 A 140 140 0 0 1 350 230" ${S}/><path d="M70 230 A 140 140 0 0 1 98 146" class="arc-a" fill="none" stroke-width="22"/><path d="M98 146 A 140 140 0 0 1 300 128" class="arc-b" fill="none" stroke-width="22"/>
    <line x1="210" y1="230" x2="118" y2="132" ${S} stroke-width="3"/><circle cx="210" cy="230" r="9" class="wash-a" ${S}/>
    ${call(70, 120, 1)}${call(210, 70, 2)}${call(350, 120, 3)}</svg>`,
  distroproof: `<svg viewBox="0 0 420 300" role="img" aria-label="Drawing: two machines side by side, one missing a part">
    <rect x="40" y="70" width="150" height="170" rx="6" ${S}/><rect x="230" y="70" width="150" height="170" rx="6" ${S}/>
    ${[100, 140, 180].map((y) => `<rect x="60" y="${y}" width="110" height="24" class="wash-b" ${S}/><rect x="250" y="${y}" width="110" height="24" class="wash-b" ${S}/>`).join('')}
    <rect x="250" y="140" width="110" height="24" class="gap" ${S} stroke-dasharray="5 5"/>
    <path d="M170 152 L 250 152" ${S} stroke-dasharray="3 5"/>
    ${call(115, 48, 1)}${call(305, 48, 2)}${call(395, 152, 3)}</svg>`,
  xpac: `<svg viewBox="0 0 420 300" role="img" aria-label="Drawing: package boxes linked by dependency lines">
    <rect x="50" y="60" width="90" height="56" class="wash-a" ${S}/><rect x="170" y="150" width="90" height="56" class="wash-b" ${S}/><rect x="290" y="60" width="90" height="56" ${S} stroke-dasharray="6 5"/><rect x="60" y="200" width="80" height="50" class="wash-b" ${S}/>
    <path d="M95 116 C 95 150, 170 150, 190 150" ${S}/><path d="M100 200 C 120 180, 160 190, 175 200" ${S}/>
    ${call(95, 38, 1)}${call(215, 236, 2)}${call(335, 38, 3)}</svg>`,
  aegis: `<svg viewBox="0 0 420 300" role="img" aria-label="Drawing: an editor window beside many busy processor cores">
    <rect x="30" y="60" width="170" height="130" rx="6" ${S}/><line x1="30" y1="84" x2="200" y2="84" ${S}/><line x1="52" y1="112" x2="140" y2="112" ${S}/><line x1="52" y1="136" x2="110" y2="136" ${S}/><line x1="114" y1="128" x2="114" y2="144" ${S} stroke-width="3"/>
    ${Array.from({ length: 12 }, (_, i) => `<rect x="${236 + (i % 4) * 40}" y="${70 + Math.floor(i / 4) * 40}" width="30" height="30" class="${i === 5 ? 'wash-a' : 'hatch'}" ${S}/>`).join('')}
    ${call(114, 210, 1)}${call(311, 50, 2)}${call(371, 230, 3)}</svg>`,
}

const entries = [
  {
    id: 'omn', plate: 'I', name: 'The slowing program', also: 'a request that takes too long, a build that drags',
    recognise: 'It feels slow, but the processor is not always busy. Time goes somewhere you cannot see: waiting on the disk, the network, a lock, another thread.',
    key: ['arrival', 'the long wait, where the time goes', 'reply'],
    tool: 'Omniscient', command: 'omn top -- ./your-program',
    see: 'One request followed from arrival to reply, across threads and devices, with how each number was obtained.',
    cannot: 'GPU attribution depends on the engine and the driver, and a file write is a different measurement from the disk finishing it.',
  },
  {
    id: 'atfq', plate: 'II', name: 'The puzzling number', also: 'free memory near zero, a load average, swap in use',
    recognise: 'A tool reports a number and you cannot tell whether it is a problem. Usually the number is right and the name is misleading.',
    key: ['free: memory nobody uses, not even as cache', 'cache, given back when needed', 'available: what your programs can still get'],
    tool: 'ATFQ', command: 'atfq free --why',
    see: 'The short answer, then this machine’s own numbers: 10.5 GiB available of 15.5 GiB, while “free” shows 1.1 GiB.',
    cannot: 'It describes this machine, read from /proc and /sys, and never runs your commands. Linux only.',
  },
  {
    id: 'distroproof', plate: 'III', name: 'The program that fails elsewhere', also: 'works on my machine, breaks on an older Ubuntu',
    recognise: 'Same binary, different result. Between two distributions, dozens of things differ: the C library, the kernel’s features, its policies.',
    key: ['the target that fails', 'the closest target that passes', 'the one difference that explains it'],
    tool: 'distroproof', command: 'distroproof run --target rocky-8 -- envprobe --json',
    see: 'On Ubuntu 18.04 against 22.04: 65 significant differences, and the likely cause named, /sys/kernel/btf/vmlinux missing.',
    cannot: 'It boots real virtual machines, so the host needs QEMU, and KVM to be fast.',
  },
  {
    id: 'xpac', plate: 'IV', name: 'The cluttered machine', also: 'packages nobody remembers installing',
    recognise: 'Years of installs across APT, Flatpak, Homebrew and others. Some you asked for, some came as dependencies, some nobody can explain.',
    key: ['what you asked for', 'what came with it', 'what nobody can account for'],
    tool: 'xpac', command: 'xpac plan -f system.toml',
    see: 'Each package with its provider and why it is there, then a plan you read, with an expiry, before anything changes.',
    cannot: 'Dependencies come from each provider’s own metadata, without one graph across providers. An export lists versions, it does not lock them.',
  },
  {
    id: 'aegis', plate: 'V', name: 'The stuttering window', also: 'typing lags while a compile runs', lab: true,
    recognise: 'Every core is busy with a long job and the window you are using hesitates. Linux shares the processor fairly, so your editor waits its turn.',
    key: ['the editor, waiting to wake up', 'the compile, holding every core', 'the core the editor gets back'],
    tool: 'Aegis', command: '',
    see: 'Beside a kernel compile, the editor’s p99 wake-up latency drops from 4.3 ms to 40 µs, 106 times shorter.',
    cannot: 'An experiment, measured on one machine against EEVDF. It runs through sched_ext and gives up 3 to 4% of throughput on a saturated client/server load.',
  },
]

document.body.innerHTML = `
<a class="skip" href="#main">Skip to content</a>
<header class="mast">
  <a class="brand" href="/lab/u/field/">devutils</a>
  <nav aria-label="Main"><a href="/tools/">All tools</a><a href="/together/">How they fit</a><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav>
</header>
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#e4e8dc"/><line x1="0" y1="0" x2="0" y2="7" stroke="#1f2a24" stroke-width="1.2" opacity=".45"/></pattern></defs></svg>
<main id="main">
  <section class="cover">
    <h1>A field guide to your Linux machine</h1>
    <p class="sub">Five things you can observe on a computer, how to recognise each one, and the tool that identifies it.</p>
    <ol class="toc">${entries.map((e) => `<li><a href="#${e.id}"><span class="pl">Plate ${e.plate}</span><span class="nm">${e.name}</span><span class="dots" aria-hidden="true"></span><span class="tl">${e.tool}</span></a></li>`).join('')}</ol>
  </section>

  <section class="howto" aria-labelledby="howto-title">
    <h2 id="howto-title">How to read an entry</h2>
    <dl>
      <div><dt>Recognise it</dt><dd>What you notice on the machine, before any tool.</dd></div>
      <div><dt>Identify it with</dt><dd>The tool that answers, and the command to start with.</dd></div>
      <div><dt>What it cannot tell you</dt><dd>The limit the tool publishes. Every entry has one.</dd></div>
    </dl>
  </section>

  ${entries.map((e, i) => `
  <article class="entry${i % 2 ? ' flip' : ''}" id="${e.id}" aria-labelledby="${e.id}-name">
    <figure class="plate">
      ${plates[e.id]}
      <figcaption><span>Plate ${e.plate}</span><ol>${e.key.map((k) => `<li>${k}</li>`).join('')}</ol></figcaption>
    </figure>
    <div class="text">
      <h2 id="${e.id}-name">${e.name}</h2>
      <p class="also">Also seen as: ${e.also}</p>
      <h3>Recognise it</h3><p>${e.recognise}</p>
      <h3>Identify it with ${e.tool}${e.lab ? ' <span class="lab">experimental</span>' : ''}</h3><p>${e.see}</p>
      ${e.command ? `<p class="cmd"><code tabindex="0">${esc(e.command)}</code><button type="button" data-copy="${esc(e.command)}">Copy</button></p>` : ''}
      <h3>What it cannot tell you</h3><p>${e.cannot}</p>
      <p class="more"><a href="${page(e.id)}">The ${e.tool} page</a></p>
    </div>
  </article>`).join('')}

  <section class="index" aria-labelledby="index-title">
    <h2 id="index-title">Index of instruments</h2>
    <p>Eight tools. The first four are released; the others are being built and say what is left to prove.</p>
    <dl>${tools.map((t, i) => `<div${i > 3 ? ' class="wip"' : ''}><dt><a href="${page(t.id)}">${t.name}</a></dt><dd>${t.line} <em>${t.status}</em></dd></div>`).join('')}</dl>
  </section>
</main>
<footer class="colophon"><p>Set in Alegreya and Alegreya Sans. Drawings made for this guide. Every figure comes from the tools’ own published runs.</p><a href="https://github.com/devutils-org">github.com/devutils-org</a></footer>`

document.addEventListener('click', async (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('[data-copy]')
  if (!b) return
  try { await navigator.clipboard.writeText(b.dataset.copy ?? ''); b.textContent = 'Copied'; setTimeout(() => (b.textContent = 'Copy'), 1400) } catch { /* no clipboard */ }
})
switcher('field')
