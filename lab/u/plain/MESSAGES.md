# Message sheets: what each tool is, in plain words

The single source for every page. Level 1 is for anyone; level 2 for people who will try the
tool; level 3 for experts, folded away. Facts come from src/tools.ts, the tool pages and the
together page.

Writing rules for level 1:
- One idea per sentence. The reader's situation first, then what the tool does.
- No technical word unless it is explained in the same sentence or in the glossary.
- Numbers come with their meaning ("106 times shorter", not "÷106 p99").
- Say what the tool does not do as plainly as what it does.
- Target: Flesch reading ease 60 or more, under 3% technical words.

## Omniscient (released)
- **Level 1.** Your program is slow and you don't know why. Omniscient watches it while it runs and
  shows where its time goes: working, or waiting for the disk, the network or another part of the
  program. It also tells you how it knows each number.
- **Situation.** A command, a build or a server that takes longer than it should, sometimes or always.
- **What you see.** Every request or task, with a bar showing what it was doing; zoom on one to see
  where its time went and the evidence for each part.
- **What it does not do.** It cannot always tell which program used the graphics card; that depends
  on the card's driver. It watches and measures; it changes nothing.
- **Proof.** Tested on 33 versions and setups of Linux before release; 27 bugs found and fixed.
  The same program finds 96 things it can measure on Fedora and 36 on an older Ubuntu, and says why
  for each one it cannot.
- **Level 3.** perf_event_open, eBPF, procfs, sysfs, netlink; no perf, bpftrace or bcc underneath;
  123 sources in 9 families; glibc 2.17+ and musl archives; Linux 4.15 to 7.2.

## ATFQ (released)
- **Level 1.** Your computer shows a number and you don't know if it is a problem. Ask ATFQ: it
  answers in plain words, with your computer's own figures, and points out the usual traps.
- **Situation.** "Free memory" near zero, swap in use, a load average, an error message.
- **What you see.** A short answer first, then your figures, then the traps.
- **What it does not do.** It only reads. It never changes your computer or runs your commands.
- **Proof.** Its memory summary must match what Linux itself reports, to the byte, on every test
  machine. Checked from the kernel: it writes no file.
- **Level 3.** Reads /proc, /sys, /etc; static binaries; five read-only MCP tools for AI agents.

## distroproof (released)
- **Level 1.** Your program works on your computer but might fail on another version of Linux.
  distroproof starts those versions for you, runs your program on each, and when one fails, tells
  you what is different.
- **Situation.** Before a release; a user reports "it doesn't work on my Ubuntu".
- **What you see.** Pass or fail for each version; for a failure, the likely cause.
- **What it does not do.** It needs a computer able to run virtual machines (QEMU, ideally KVM).
- **Proof.** It tested Omniscient on 33 setups before release and found 27 bugs. Between Ubuntu
  18.04 and 22.04 it finds 65 differences and names the one that broke the program.
- **Level 3.** Each target boots its own kernel; envprobe report; TOML matrix; signed releases.

## xpac (released)
- **Level 1.** Find out what is installed on your computer, and why. When you want to clean up or
  change something, xpac shows you the plan first and waits for your yes.
- **Situation.** A computer that has collected software for years from several sources.
- **What you see.** Every installed package, where it came from and what needs it.
- **What it does not do.** It never deletes your settings or personal files. It does not lock
  versions like a lockfile.
- **Proof.** Installed and tested on 16 versions of Linux. Checked from the kernel: reading the
  inventory writes no file.
- **Level 3.** APT, Pacman, RPM/DNF, Flatpak, Homebrew, apk, Portage; plans with expiry; --sudo only
  when asked.

## VMAnyware (lab)
- **Level 1.** Create the same test computer again and again on your own home server, with a preview
  before anything is created. Still in development.

## Aegis (lab)
- **Level 1.** When your computer is busy with a long job, the window you are typing in can stutter.
  Aegis is an experiment that gives the window priority. On one machine, during a big compile, the
  slowest responses became about 100 times shorter. It costs 3 to 4% of speed on a fully loaded
  server.

## Archi-Bench (lab)
- **Level 1.** Compare two ways of building the same web application, from the browser to the
  database, under the same conditions. A prototype.

## UI-UX-Bench (lab)
- **Level 1.** Give the same five design briefs to different AI design tools and compare what they
  produce. Exploratory.

## Glossary (used inline on the pages)
- **Linux distribution.** A version of Linux put together by a project: Ubuntu, Fedora, Debian…
- **Kernel.** The core of Linux, which runs programs and talks to the hardware.
- **Terminal.** The window where you type commands.
- **Package.** A piece of software installed through a store-like system such as APT or Flatpak.
- **Virtual machine.** A computer simulated inside your own, used for testing.
- **Millisecond, microsecond.** A thousandth and a millionth of a second.
