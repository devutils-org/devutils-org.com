// Universe 6, Runbook: each tool is an on-call runbook, steps you can tick.
import './runbook.css'
import { esc, page, lab, switcher } from './common.ts'

type Step = { do: string; cmd?: string; see: string; ifnot?: string }
type Book = { id: string; tool: string; title: string; when: string; effect: 'read' | 'change'; steps: Step[]; done: string; escalate?: string }

const books: Book[] = [
  {
    id: 'slow', tool: 'omn', title: 'A program is slow', when: 'It drags, but you cannot tell whether it waits on the processor, the disk, the network or a lock.', effect: 'read',
    steps: [
      { do: 'See what this machine can measure.', cmd: 'omn list', see: 'Each source, usable or refused. A refusal comes with its reason, for example a missing capability.', ifnot: 'eBPF sources need capabilities and suitable kernel settings. The other sources still work.' },
      { do: 'Run the program under Omniscient.', cmd: 'omn top -- ./your-program', see: 'Where the time goes, per thread and per device, with how each number was obtained.' },
      { do: 'Read what was out of reach.', see: 'Each view says what it lost. A value it could not see is marked, never guessed.' },
    ],
    done: 'You can name where the time goes, and how far to trust that number.',
    escalate: 'If the program is interactive and only lags while the machine is saturated, the scheduler is in question.',
  },
  {
    id: 'mem', tool: 'atfq', title: 'A number looks wrong', when: 'Free memory near zero, swap in use, a load average: you cannot tell whether it is a problem.', effect: 'read',
    steps: [
      { do: 'Ask for the short answer.', cmd: 'atfq free --why', see: 'TL;DR first, then this machine’s numbers. On a laptop: 10.5 GiB available of 15.5 GiB, while “free” shows 1.1 GiB.' },
      { do: 'Read the pitfalls.', see: '“free” near zero is normal: Linux fills spare memory with cache. A little swap in use is not a problem by itself.' },
      { do: 'Go deeper if you need to.', cmd: 'atfq 17.1 --why', see: 'The questions behind the answer, one by one.' },
    ],
    done: 'You know which column to watch, and why.',
  },
  {
    id: 'distro', tool: 'distroproof', title: 'It works here, fails there', when: 'The same program behaves differently on another distribution, an older kernel or Alpine.', effect: 'read',
    steps: [
      { do: 'Probe one target on its own kernel.', cmd: 'distroproof run --target rocky-8 -- envprobe --json > rocky8.json', see: 'A JSON report of what can change how a program behaves there.', ifnot: 'The host needs QEMU, curl, and KVM to be fast. It falls back to TCG without /dev/kvm.' },
      { do: 'Run the whole matrix.', cmd: 'distroproof up', see: 'Each target passes or fails. A failure is compared to the closest passing target.' },
      { do: 'Read the likely cause.', see: 'Ubuntu 18.04 against 22.04: 65 significant differences, and the cause named, /sys/kernel/btf/vmlinux missing.' },
    ],
    done: 'You have the target that fails and the difference that explains it.',
  },
  {
    id: 'pkg', tool: 'xpac', title: 'The machine needs cleaning', when: 'Years of packages across providers, some you asked for, some nobody can explain.', effect: 'change',
    steps: [
      { do: 'List what is installed. This only reads.', cmd: 'xpac list --provider apt --json', see: 'Each package with an identity that keeps its provider, architecture and scope: apt:curl:amd64.' },
      { do: 'Ask why a package is there.', cmd: 'xpac why apt:curl:amd64', see: 'Its provenance and what depends on it.' },
      { do: 'Save a plan, with an expiry.', cmd: 'xpac plan apt:curl --save preview.json --expires-in 300', see: 'A preview you can read before anything changes.' },
      { do: 'Dry-run the plan.', cmd: 'xpac apply --plan preview.json --dry-run', see: 'What would happen, without doing it. A real apply needs an interactive yes or --yes, revalidates the plan, and uses privileges only with --sudo.' },
    ],
    done: 'You know what is installed and why, and nothing changed without a plan you read.',
  },
]

const stepHtml = (b: Book, s: Step, i: number) => `
  <li class="step">
    <label class="tick"><input type="checkbox" data-book="${b.id}" /><span class="box" aria-hidden="true"></span><span class="n">${i + 1}</span><span class="do">${s.do}</span></label>
    <div class="detail">
      ${s.cmd ? `<div class="cmd"><code tabindex="0">${esc(s.cmd)}</code><button type="button" data-copy="${esc(s.cmd)}" aria-label="Copy: ${esc(s.cmd)}">Copy</button></div>` : ''}
      <p class="see"><strong>You should see</strong> ${s.see}</p>
      ${s.ifnot ? `<p class="ifnot"><strong>If not</strong> ${s.ifnot}</p>` : ''}
    </div>
  </li>`

const bookHtml = (b: Book) => `
  <article class="book" id="${b.id}" aria-labelledby="${b.id}-t">
    <header class="book-head">
      <span class="effect ${b.effect}">${b.effect === 'read' ? 'Read-only' : 'Changes the system, after a plan'}</span>
      <h2 id="${b.id}-t">${b.title}</h2>
      <p class="when"><strong>Use when</strong> ${b.when}</p>
      <div class="progress" aria-hidden="true"><span style="width:0"></span></div>
      <p class="count" aria-live="polite" data-count="${b.id}">0 of ${b.steps.length} steps done</p>
    </header>
    <ol class="steps">${b.steps.map((s, i) => stepHtml(b, s, i)).join('')}</ol>
    <p class="exit"><strong>Done when</strong> ${b.done}</p>
    ${b.escalate ? `<p class="escalate"><strong>Escalate</strong> ${b.escalate} <a href="${page('aegis')}">See Aegis, an experimental scheduler</a>.</p>` : ''}
    <p class="tool-link">Runbook by <a href="${page(b.tool)}">${b.tool === 'omn' ? 'Omniscient' : b.tool === 'atfq' ? 'ATFQ' : b.tool}</a>. Read the full page for installation and limits.</p>
  </article>`

document.body.innerHTML = `
<a class="skip" href="#main">Skip to content</a>
<div class="layout">
  <aside class="side">
    <a class="brand" href="/lab/u/runbook/">devutils</a>
    <p class="side-lede">Runbooks for a Linux machine</p>
    <nav aria-label="Runbooks"><ul>${books.map((b) => `<li><a href="#${b.id}"><span class="dot ${b.effect}" aria-hidden="true"></span>${b.title}</a></li>`).join('')}</ul></nav>
    <nav class="side-site" aria-label="Main"><a href="/tools/">All tools</a><a href="/together/">How they fit</a><a href="/contributions/">Contributions</a><a href="https://github.com/devutils-org">GitHub</a></nav>
  </aside>
  <main id="main">
    <section class="hero">
      <h1>Something is off on a Linux machine. Pick the runbook.</h1>
      <p>Four runbooks, one per tool. Each step gives the command, what you should see, and what to do if you do not. Three of them only read; the fourth changes nothing without a plan you read first.</p>
      <ul class="pick">${books.map((b) => `<li><a href="#${b.id}"><span class="p-t">${b.title}</span><span class="p-w">${b.steps.length} steps</span></a></li>`).join('')}</ul>
    </section>
    ${books.map(bookHtml).join('')}
    <section class="later" aria-labelledby="later-t">
      <h2 id="later-t">Runbooks not written yet</h2>
      <p>Four more tools are in the lab. Their pages say what is measured and what is left to prove, so there is no runbook to follow yet.</p>
      <ul>${lab.map((t) => `<li><a href="${page(t.id)}">${t.name}</a> <span>${t.line}</span></li>`).join('')}</ul>
    </section>
    <footer class="foot"><span>devutils, open-source tools for Linux</span><a href="https://github.com/devutils-org">github.com/devutils-org</a></footer>
  </main>
</div>`

const update = (id: string) => {
  const boxes = [...document.querySelectorAll<HTMLInputElement>(`input[data-book="${id}"]`)]
  const n = boxes.filter((b) => b.checked).length
  const art = document.getElementById(id)!
  art.querySelector<HTMLElement>('.progress span')!.style.width = `${(n / boxes.length) * 100}%`
  art.querySelector('.count')!.textContent = n === boxes.length ? `All ${n} steps done` : `${n} of ${boxes.length} steps done`
  art.classList.toggle('complete', n === boxes.length)
}
document.addEventListener('change', (e) => { const t = e.target as HTMLInputElement; if (t.dataset.book) update(t.dataset.book) })
document.addEventListener('click', async (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('[data-copy]')
  if (!b) return
  try { await navigator.clipboard.writeText(b.dataset.copy ?? ''); b.textContent = 'Copied'; setTimeout(() => (b.textContent = 'Copy'), 1400) } catch { /* no clipboard */ }
})
switcher('runbook')
