// Universe 2, Shell: the landing page is a prompt that replays the tools'
// recorded outputs, and the manual follows.
import './shell.css'
import { tools, demos, esc, page, repoUrl, switcher } from './common.ts'
import type { Tool } from '../../tools.ts'

const demo = (id: string) => demos.find((d) => d.tool.id === id)!
const ready = new Set(['omn', 'atfq', 'distroproof', 'xpac'])

const man = (t: Tool) => `<span class="h">NAME</span>
       ${esc(t.name)} - ${esc(t.line)}

<span class="h">SYNOPSIS</span>
       ${t.command ? esc(t.command) : '(no public command yet)'}

<span class="h">DESCRIPTION</span>
${wrap(t.body, 7, 64)}

<span class="h">STATUS</span>
       ${esc(t.status)}. ${esc(t.statusNote)}.

<span class="h">SEE ALSO</span>
       <a href="${page(t.id)}">${page(t.id)}</a>${t.repoPrivate ? '' : `, <a href="${repoUrl(t)}">${repoUrl(t).replace('https://', '')}</a>`}`

function wrap(text: string, indent: number, width: number) {
  const out: string[] = []
  let line = ''
  for (const w of text.split(/\s+/)) {
    if ((line + ' ' + w).trim().length > width) { out.push(line.trim()); line = w } else line += ' ' + w
  }
  if (line.trim()) out.push(line.trim())
  return out.map((l) => ' '.repeat(indent) + esc(l)).join('\n')
}

const commands: Record<string, () => string> = {
  help: () => `Commands replay outputs recorded from the tools themselves:

  <b>ls</b>                 the eight tools
  <b>man</b> <i>tool</i>           a tool's manual page, e.g. man atfq
  <b>atfq free</b>          explain free and available memory
  <b>omn top</b>            one request, from arrival to reply
  <b>distroproof up</b>     why a program fails on one distro
  <b>xpac</b>               read the inventory, then plan a change
  <b>open</b> <i>tool</i>          go to the tool's page
  <b>clear</b>              clear the screen`,
  ls: () => tools.map((t) => `${(ready.has(t.id) ? '<b>' + t.id + '</b>' : t.id).padEnd(ready.has(t.id) ? 19 : 12)} ${esc(t.status.padEnd(20))} ${esc(t.line)}`).join('\n') + '\n\n<i>bold: ready to install. The others are lab work.</i>',
  'atfq free': () => demo('atfq').html.replace(/^<span class="c">\$<\/span> atfq free\n/, '').replace(/\n<span class="c">\$<\/span> <span class="cursor"> <\/span>$/, ''),
  'omn top': () => `<div class="wide">${demo('omn').html}</div><i>A snapshot from Omniscient's view gallery. Scroll sideways.</i>`,
  'distroproof up': () => demo('distroproof').html,
  xpac: () => demo('xpac').html + `\n\n<i>xpac's README publishes the commands, not their output.</i>`,
}

function run(input: string): string | null {
  const cmd = input.trim().replace(/\s+/g, ' ')
  if (!cmd) return ''
  if (cmd === 'clear') return null
  if (commands[cmd]) return commands[cmd]()
  const [head, arg] = cmd.split(' ')
  if (head === 'man' || head === 'open') {
    const t = tools.find((x) => x.id === arg || x.name.toLowerCase() === (arg ?? '').toLowerCase())
    if (!arg) return `What manual page do you want? Try <b>man atfq</b>.`
    if (!t) return `No manual entry for ${esc(arg)}. Type <b>ls</b> to see the tools.`
    if (head === 'open') { location.href = page(t.id); return `Opening ${page(t.id)}` }
    return man(t)
  }
  if (head === 'atfq' || head === 'omn' || head === 'distroproof') return `This page replays one recorded command per tool. Try <b>${head === 'atfq' ? 'atfq free' : head === 'omn' ? 'omn top' : 'distroproof up'}</b>, or install it to run your own.`
  if (head === 'sudo') return `No. Nothing here needs root.`
  return `${esc(head)}: command not found. Type <b>help</b>.`
}

const chips = ['help', 'ls', 'atfq free', 'distroproof up', 'omn top', 'man xpac']

document.body.innerHTML = `
<a class="skip" href="#prompt">Skip to the prompt</a>
<header class="manhead"><span>DEVUTILS(1)</span><span class="mid">devutils manual</span><span>DEVUTILS(1)</span></header>
<main>
  <section class="hero">
    <h1>Ask a question.<br />Read the real answer.</h1>
    <p>This prompt replays outputs recorded from the tools themselves. Type a command, or pick one below.</p>
  </section>
  <section class="term" aria-label="Terminal">
    <div class="screen" id="screen" tabindex="0" role="log" aria-live="polite" aria-label="Terminal output"></div>
    <form class="line" id="form" autocomplete="off">
      <label for="prompt" class="ps1"><span class="user">you@linux</span>:<span class="dir">~</span>$</label>
      <input id="prompt" name="prompt" spellcheck="false" autocapitalize="off" aria-describedby="hint" />
    </form>
    <div class="chips" id="hint" aria-label="Suggested commands">${chips.map((c) => `<button type="button" data-cmd="${c}">${c}</button>`).join('')}</div>
  </section>

  <section class="manual" aria-labelledby="m-title">
    <h2 id="m-title">The manual</h2>
    <p class="manual-lede">One page per tool. The first four are released and tested; the last four are lab work and say so.</p>
    <div class="pages">
      ${tools.map((t) => `
      <details${t.id === 'omn' ? ' open' : ''}>
        <summary><span class="name">${t.name}(1)</span><span class="what">${esc(t.line)}</span><span class="state${ready.has(t.id) ? ' ok' : ''}">${ready.has(t.id) ? 'released' : 'lab'}</span></summary>
        <pre tabindex="0">${man(t)}</pre>
      </details>`).join('')}
    </div>
  </section>

  <section class="together" aria-labelledby="t-title">
    <h2 id="t-title">Pipes, not dependencies</h2>
    <p>The tools never link to one another. One tool's output is another's input: a JSON report, a TOML matrix, an exit code. distroproof found 27 defects in Omniscient this way; Omniscient checks that ATFQ, xpac and envprobe write no file.</p>
    <pre class="pipe" tabindex="0" aria-label="The chain, step by step"><span class="cm"># one guest, four tools, one matrix: distroproof-devutils.toml</span>
devutils-build.sh   <span class="cm"># freeze xpac, atfq and the VMAnyware server for glibc 2.17 and musl</span>
distroproof up      <span class="cm"># boot one target at a time on its own kernel</span>
witnesses.sh        <span class="cm"># check the checksums, let xpac install the reference tools</span>
chain.py            <span class="cm"># atfq against procfs and over MCP, Omniscient on the others</span>
cross-tools.json    <span class="cm"># every check is pass or fail, with its error</span></pre>
    <p class="fine"><a href="/together/">Read how the chain works</a>.</p>
  </section>
</main>
<footer class="manfoot"><span>devutils</span><span class="mid"><a href="https://github.com/devutils-org">github.com/devutils-org</a></span><span>December 2026</span></footer>`

const screen = document.getElementById('screen')!
const input = document.getElementById('prompt') as HTMLInputElement
const history: string[] = []
let hi = 0

function exec(cmd: string) {
  const out = run(cmd)
  if (out === null) { screen.innerHTML = ''; return }
  const block = document.createElement('div')
  block.className = 'entry'
  block.innerHTML = `<div class="echo"><span class="user">you@linux</span>:<span class="dir">~</span>$ ${esc(cmd)}</div>${out ? `<pre>${out}</pre>` : ''}`
  screen.append(block)
  screen.scrollTop = screen.scrollHeight
  if (cmd.trim()) { history.push(cmd); hi = history.length }
}

document.getElementById('form')!.addEventListener('submit', (e) => { e.preventDefault(); exec(input.value); input.value = '' })
input.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' && hi > 0) { e.preventDefault(); input.value = history[--hi] }
  else if (e.key === 'ArrowDown') { e.preventDefault(); hi = Math.min(history.length, hi + 1); input.value = history[hi] ?? '' }
  else if (e.key === 'Tab') {
    const all = [...Object.keys(commands), 'clear', ...tools.map((t) => `man ${t.id}`), ...tools.map((t) => `open ${t.id}`)]
    const m = all.filter((c) => c.startsWith(input.value) && input.value)
    if (m.length === 1) { e.preventDefault(); input.value = m[0] }
  }
})
document.getElementById('hint')!.addEventListener('click', (e) => {
  const b = (e.target as Element).closest<HTMLButtonElement>('[data-cmd]')
  if (b) { exec(b.dataset.cmd!); input.focus({ preventScroll: true }) }
})
exec('atfq free')
screen.scrollTop = 0
switcher('shell')
