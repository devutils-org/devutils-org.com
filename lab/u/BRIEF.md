# Five universes for devutils: the brief

Exploration only: each universe is a landing page under `/lab/u/<name>/`, built from the real
content (src/tools.ts, the tool pages, the together page). Nothing here reuses the current site's
structure or look, nor the two earlier variants (/lab/, /lab/aegis/).

## Product marketing context (product-marketing)

- **One line.** Small Linux tools that answer one question each and show how they got the answer.
- **Category.** Open-source Linux command-line tools: observability, explanation, portability
  testing, package reconciliation. Four released (Omniscient, ATFQ, distroproof, xpac), four in the
  lab (VMAnyware, Aegis, Archi-Bench, UI-UX-Bench).
- **Audience.** Developers and admins who run Linux and hit a concrete question: a slow program, a
  number they do not understand, software that must run on other distros, a machine that grew messy.
  Second audience: people judging the author's rigour (collaborators, maintainers, employers), who
  read the contributions.
- **Pain.** Tools give numbers without saying where they come from or when they are wrong; "works on
  my machine"; package managers that change things without a plan.
- **Differentiator.** Evidence beside every answer: how a number was obtained, what was lost, why a
  request is refused. The tools test each other (distroproof found 27 defects in Omniscient;
  Omniscient checks that the read-only tools write nothing). Limits are published.
- **Objections.** "Another monitoring tool?" (answer: it says what it cannot see), "Is it mature?"
  (answer: four released with test matrices, four labelled as lab work), "Will it touch my system?"
  (answer: read-only unless a plan is confirmed).
- **Proof points.** 27 defects found and fixed; 33 targets for Omniscient's releases; 16 images for
  xpac; 0 files written by the read-only tools, checked from the kernel; Aegis ÷106 interactive
  latency beside a kernel compile, 1st of 9 schedulers, at a 3 to 4% throughput cost.
- **Voice.** Plain, exact, a little dry. Says what a tool does in the user's words, gives the number
  and its condition, never a superlative it cannot back.

## Rules for all five (frontend-design, copywriting, impeccable, baseline-ui, web-design-guidelines)

- A concept from the subject's world, a structure that follows from it, one memorable element.
- Avoid the generated-page defaults: cream + serif + clay accent; near-black + one acid accent;
  identical rounded cards with the same soft shadow; ALL-CAPS mono labels above headings; "A · B · C"
  meta strings; arrows appended to buttons; 01/02/03 on content that is not a sequence; a
  fade-and-rise on every section.
- Copy: claims the sources support, no "it's not X, it's Y", no negation lists, no em dash in
  headlines.
- Floor: keyboard and focus, contrast AA, reduced motion, 390 px wide, no layout animation.

## The five

### 1. Bench — the tools as instruments on a test bench
- **Idea.** Each tool is an instrument with a front panel and a reading on its display: the
  multimeter of memory (ATFQ), the oscilloscope of a request (Omniscient), the comparator of distros
  (distroproof), the inventory scale of packages (xpac). Choosing one opens its spec sheet.
- **Palette.** Enclosure grey #d4d1c8, panel graphite #2c2e30, LCD #b9c4a3 with ink #1d2418,
  signal yellow #f2c230, probe blue #2f5f9e.
- **Type.** Barlow Condensed for panel engraving and readings, Barlow for text.
- **Memorable element.** The bench: four panels with real readings on their LCDs.

### 2. Shell — the landing page is a working prompt
- **Idea.** The first screen is a shell you can use: `help`, `ls`, `man atfq`, `atfq free`,
  `distroproof up`, `omn top`. Outputs are the real ones from the tool pages. Below, the manual.
- **Palette.** Paper-white terminal #ffffff, ink #111418, selection blue #0b57d0, prompt green
  #1b7f3b, rule grey #d6d9de.
- **Type.** IBM Plex Mono for the shell (it is the product), IBM Plex Serif for the manual pages.
- **Memorable element.** Typing a command and getting the real output.

### 3. Field guide — how to identify what your machine is doing
- **Idea.** A naturalist's field guide: each entry is a symptom you can observe (a program slows
  down, a number you do not understand, software that fails elsewhere, a machine that grew messy),
  with how to recognise it, the instrument that identifies it and what it cannot tell you.
- **Palette.** Sage paper #eef1e8, deep green ink #1f2a24, ochre #a86b12, slate blue #3f5b78,
  plate white #fbfcf8.
- **Type.** Alegreya for entries, Alegreya Sans for captions and keys.
- **Memorable element.** Plates: drawn specimens with numbered callouts.

### 4. Proof — every claim on the page carries its receipt
- **Idea.** A Swiss poster of claims, in huge type, and each one opens to how it is known: the
  campaign, the command, the condition. The positioning ("check it") becomes the interaction.
- **Palette.** White #ffffff, black #000000, signal red #d40000, grey #6b6b6b.
- **Type.** Archivo, using its width axis: condensed for the numbers, normal for text.
- **Memorable element.** A claim that turns over to show its evidence.

### 5. Transit — a map of the machine
- **Idea.** The machine drawn as a transit map: lines for CPU, memory, disk, network, packages and
  distros; stations for the places a question starts; the tools are the interchanges. Choose a
  station to see which tool answers there.
- **Palette.** White #ffffff, ink #1a1a1a, lines red #d22b2b, blue #1d5fbf, green #1a8a4a, amber
  #e8a400, violet #6e3fa3, grey #8a8f96.
- **Type.** Red Hat Display for the map and titles, Red Hat Text for text.
- **Memorable element.** The interactive map.

## Five more

### 6. Runbook — the page is a set of on-call runbooks
- **Idea.** Visitors arrive with a problem now. Each tool is a runbook: numbered steps (a real
  sequence), the command, what you should see, what to do if you do not. Steps can be ticked.
- **Palette.** Paper #f7f8fa, slate #1e2630, pager amber #ffb000, done green #1f7a45, rule #d5d9e0.
- **Type.** Atkinson Hyperlegible (made for reading under strain), JetBrains Mono for commands.
- **Memorable element.** A checklist you can work through, with progress.

### 7. Label — read the label before you install
- **Idea.** Each released tool is a packaged product with a facts panel, like a food label: what it
  reads, what it writes, what it needs, where it was tested, its limits. The transparency the tools
  practise, made literal. Lab tools sit on a lower shelf as unlabelled samples.
- **Palette.** Kraft #c9a77a, ink #111, label white #fff, one spot colour per tool: #0057b8, #d6001c,
  #00875a, #e06c00.
- **Type.** Libre Franklin, from hairline to black.
- **Memorable element.** The facts panel.

### 8. Data story — the numbers, drawn
- **Idea.** A data-journalism long read: each section is one chart of real data (33 targets and 27
  defects, 36 against 96 sources, free against available memory, the Aegis ranking), with a short
  reading of what it means.
- **Palette.** White, ink #16181d, blue #2257d6, orange #d9531e, greys #9aa0a6 / #e6e8eb.
- **Type.** Source Serif 4 for prose, Hanken Grotesk for charts and headings.
- **Memorable element.** The charts carry the argument.

### 9. Zine — made in the open, printed in two colours
- **Idea.** A risograph zine: two inks overprinting (fluorescent pink, blue), halftone dots, a little
  misregistration, typewritten notes. The voice of tools made by one person, in public.
- **Palette.** Paper #f1f1ec, riso pink #ff48b0, riso blue #0078bf, overprint by multiply.
- **Type.** Bricolage Grotesque, Courier Prime.
- **Memorable element.** The overprint.

### 10. Kit — tell it your question, get your kit
- **Idea.** A configurator: pick what you want to know and your machine, and the page assembles the
  tools and the exact, verified install commands. Conversion-first.
- **Palette.** Mist #eef3f1, ink #0f1a17, teal #0f6e66, highlight #ffd84d, white.
- **Type.** Onest, JetBrains Mono.
- **Memorable element.** The install script that writes itself as you choose.
