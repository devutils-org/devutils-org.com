// The about page: who makes devutils, the path that led there, how the work
// is done. Facts from the author's own "About" on the Aegis site
// (AEGIS/docs/site/src/about-en.html); keep the two in step.

import { icon } from '../html.ts'
import type { Page } from './types.ts'

export default {
  meta: {
    id: 'about',
    name: 'About',
    line: 'Small tools. Honest answers.',
    color: '#b7a0ff',
    license: 'MIT / Apache-2.0',
    repoUrl: 'https://github.com/devutils-org/devutils-org.com',
  },
  nav: [['The author', '#author'], ['The path', '#path'], ['devutils', '#why'], ['Reading', '#reading'], ['Method', '#method']],
  hero: {
    title: ['One person.', 'Every step in the open.'],
    copy: 'devutils is the work of one person, from the first idea<br />to the published evidence. This is where it comes from.',
    primary: 'Find the project on GitHub',
  },
  sections: [
    {
      type: 'intro',
      id: 'author',
      scene: 'author',
      eyebrow: 'THE AUTHOR',
      title: ['Self-taught,', 'by building.'],
      text: 'I am Mohamed Bekheira. I left school after the baccalauréat and have no university background: I am self-taught, and now a software engineering student at 42 Paris. Programming is a passion before it is a job.',
      columns: [
        ['Linux and systems.', 'Operating systems, performance, and what really happens between the hardware and a program.'],
        ['42 Paris.', 'A school without teachers or lectures: you learn by building, project after project, reviewed by your peers.'],
        ['Performance engineering.', 'A response time depends as much on the cache and the scheduler as on the code you wrote. That forces you to study the whole stack.'],
      ],
    },
    {
      type: 'receipts',
      id: 'path',
      scene: 'path',
      eyebrow: 'THE PATH',
      title: ['Project after project,', 'down the stack.'],
      text: 'The road to devutils runs through the projects of 42, almost all in C.',
      cards: [
        { label: 'PROCESSES', title: 'A shell and a server.', text: 'A Unix shell (minishell: processes, signals, pipes) and an asynchronous HTTP server in C++ on epoll (WebServ).' },
        { label: 'BINARIES', title: 'Down to the machine code.', text: 'x86-64 assembly and the System V ABI (libasm), and ELF binary analysis (ft_nm).' },
        { label: 'THE SYSTEM', title: 'A distribution, then a kernel.', text: 'A Linux distribution built from source (ft_linux), and the first steps of an i386 kernel booted by GRUB (Kernel From Scratch).' },
        { label: 'INFRASTRUCTURE', title: 'Many machines at once.', text: 'Kubernetes, Terraform, Ansible and simulated BGP EVPN networks, beside a ray tracer (miniRT) and a scheduling simulation (krpsim).' },
      ],
    },
    {
      type: 'intro',
      id: 'why',
      scene: 'why',
      eyebrow: 'DEVUTILS',
      title: ['Make a system', 'understandable.'],
      text: 'devutils is a set of small Linux tools, read-only by default, that show their evidence beside every answer. Each one makes a part of the system understandable or reproducible, and they check each other’s work.',
      columns: [
        ['Read-only by default.', 'A tool that explains your machine should not change it. The ones that can change something show their plan first.'],
        ['Evidence beside the answer.', 'Where a number comes from, what it costs to measure and what it leaves out are part of the answer.'],
        ['Used for real.', 'Omniscient was the independent witness of the Aegis scheduler, and distroproof checked that it runs somewhere other than my machine.'],
      ],
    },
    {
      type: 'table',
      id: 'reading',
      scene: 'reading',
      eyebrow: 'READING',
      title: ['Learned by practice,', 'videos and books.'],
      text: 'One book mattered more than the others: Operating Systems: Three Easy Pieces. More recently, Systems Performance gave me ideas and measurement practices that show in how devutils measures.',
      head: ['Book', 'Author'],
      rows: [
        ['Operating Systems: Three Easy Pieces', 'Remzi and Andrea Arpaci-Dusseau'],
        ['Systems Performance: Enterprise and the Cloud', 'Brendan Gregg'],
        ['Computer Systems: A Programmer’s Perspective', 'Randal Bryant, David O’Hallaron'],
        ['Low-Level Programming', 'Igor Zhirkov'],
        ['A Philosophy of Software Design', 'John Ousterhout'],
        ['Code', 'Charles Petzold'],
      ],
    },
    {
      type: 'intro',
      id: 'method',
      scene: 'method',
      eyebrow: 'HOW THE WORK IS DONE',
      title: ['Alone, end to end.', 'Measured, then decided.'],
      text: 'Every idea takes the same path: a hypothesis, a prototype, a controlled measurement, then a decision written down. Rejected ideas stay documented, because they count as much as the ones that worked.',
      columns: [
        ['AI, used openly.', 'I use AI coding agents extensively: to write and refactor code, build measurement harnesses, search references and draft text.'],
        ['The decisions are mine.', 'The hypotheses, the reading of the raw measurements, the decisions and the conclusions.'],
        ['Everything is open.', 'The code, the measurement scripts and the raw data, so anyone can redo the measurements and judge on the evidence.'],
      ],
    },
    {
      type: 'start',
      id: 'start',
      scene: 'start',
      eyebrow: 'THE PROJECT',
      title: ['Read the code.', 'Check the evidence.'],
      text: 'The repositories, the measurements and the work in progress live in the devutils organization.',
      actions: `<a class="primary" href="https://github.com/devutils-org">devutils on GitHub <span>${icon('arrow-up-right')}</span></a>
        <a class="secondary" href="/design/">The mark and what it stands for <span>${icon('arrow-right')}</span></a>`,
      small: 'Original code is MIT or Apache-2.0; third-party sources keep their own terms.',
    },
  ],
} satisfies Page
