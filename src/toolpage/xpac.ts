// xpac's landing page. Facts and commands from the xpac README and
// docs/manifest.md; it shows no command output, so neither does this page.

import type { Page } from './types.ts'

export default {
  id: 'xpac',
  nav: [['Inventory', '#inventory'], ['Commands', '#commands'], ['Plans', '#terminal'], ['Status', '#status']],
  hero: {
    title: ['Every package.', 'Every reason.'],
    copy: 'Some packages you asked for. Some came along.<br />xpac knows which, and why, before anything changes.',
    primary: 'Build xpac',
  },
  sections: [
    {
      type: 'table',
      id: 'inventory',
      scene: 'inventory',
      title: ['A machine fills up.', 'Nobody remembers why.'],
      text: 'xpac reads every package manager natively and keeps each package’s reason. Identities keep their provider, architecture and scope: <code>apt:curl:amd64</code> is not just “curl”.',
      head: ['Manager', 'Read', 'Dependencies', 'Apply', 'Clean up'],
      rows: [
        ['APT', 'yes', 'yes', 'yes', 'yes'],
        ['Pacman', 'yes', 'yes', 'yes', 'yes'],
        ['RPM / DNF', 'yes', 'yes', 'DNF5 and DNF4', '—'],
        ['Flatpak', 'default user and system', '—', 'applications', '—'],
        ['Homebrew', 'formulae and casks', 'formulae', 'formulae', '—'],
        ['apk', 'yes', '—', 'yes', '—'],
        ['Portage', 'yes', '—', 'yes', '—'],
      ],
      fine: 'Applying is experimental and always reviewed first. No manager silently stands in for another.',
    },
    {
      type: 'table',
      id: 'commands',
      scene: 'commands',
      title: ['Most commands', 'only read.'],
      text: 'None of these changes a package. JSON goes to stdout with <code>schema_version 1</code>; previews and questions go to stderr.',
      head: ['Command', 'What it answers'],
      rows: [
        ['xpac list --provider apt --json', 'What is installed, with identities that keep architecture and scope.'],
        ['xpac search curl --provider dnf --installed', 'Which packages match, here among the installed ones.'],
        ['xpac why apt:curl:amd64', 'Why it is there: asked for, a dependency, or unknown.'],
        ['xpac deps apt:curl:amd64', 'What it depends on, as its own manager writes it, alternatives and constraints kept.'],
        ['xpac audit --provider apt', 'Which caches and orphans could go. Cleaning them is a separate, reviewed command, for APT and Pacman.'],
        ['xpac export --provider apt -o system.toml', 'The inventory as a TOML manifest. It is not a lockfile.'],
        ['xpac tui --provider apt', 'The same, to browse in two panes. Read-only unless <code>--allow-apply</code> is given.'],
      ],
    },
    {
      type: 'terminal',
      id: 'terminal',
      scene: 'terminal',
      title: ['Nothing changes', 'without a plan.'],
      text: 'Describe a machine in a TOML file, compare, then save a plan that expires. It must still match a fresh native plan before it runs, and a yes, typed or explicit, is required.',
      tabs: [
        {
          name: 'Reconcile',
          label: 'xpac · plans',
          caption: 'Export, compare, plan with an expiry, then apply — dry-run first.',
          text: `$ xpac diff -f examples/profiles.toml --profile dev
$ xpac plan -f system.toml
$ xpac plan apt:curl --save preview.json --expires-in 300
$ xpac apply --plan preview.json --dry-run
$ xpac install apt:hello --sudo --dry-run   # privileges only when asked`,
        },
        {
          name: 'Files',
          label: 'system.toml · experimental',
          caption: 'A dotfile declared beside its packages, adopted once, then written on apply with its own confirmation.',
          text: `[packages.apt]
install = ["tmux"]

[files."~/.tmux.conf"]
source = "dotfiles/tmux.conf"   # relative to the manifest
mode = "0644"

$ xpac file adopt ~/.tmux.conf --dry-run
$ xpac file adopt ~/.tmux.conf      # keeps a private backup
$ xpac apply -f system.toml
$ xpac file forget ~/.tmux.conf     # drops the receipt, keeps the file`,
        },
        {
          name: 'Demo',
          label: 'xpac demo',
          caption: 'Five synthetic packages, on Linux or macOS, without a native package manager.',
          text: `$ xpac demo                     # the TUI on synthetic data
$ xpac demo --snapshot --json   # the same, non-interactive

# in the TUI: /curl, Enter, i, Esc, Tab to change provider, q to quit`,
        },
      ],
      fine: 'Only commands are shown: the README doesn’t publish their output, and this page doesn’t invent it. Software you didn’t declare is kept.',
    },
    {
      type: 'prose',
      id: 'status',
      scene: 'status',
      title: ['A proof of concept.', 'Not for your machine yet.'],
      paragraphs: [
        'Applying a plan works for APT, Pacman, DNF5 and DNF4, Flatpak apps, Homebrew formulae, apk and Portage. Transactions on a real host remain untested.',
      ],
      facts: [
        ['Tested', 'APT, Pacman, DNF5 and DNF4 (Rocky 8 and 9) in disposable roots; Flatpak and Homebrew on Linux in isolation; configuration files in temporary home directories only.'],
        ['Pending', 'The configured CI runs and native macOS validation.'],
        ['Privileges', 'Inspection never elevates. <code>--sudo</code> covers only the reviewed APT or Pacman transaction, and xpac never reads a password from stdin.'],
        ['Failures', 'No rollback is promised. A private journal records what was intended and what was verified, so you can see where it stopped.'],
        ['Your files', 'An existing configuration file is never overwritten until you adopt it, with a private backup. Local edits are reported and refused; xpac never deletes them.'],
      ],
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Know your packages', 'before you touch them.'],
      text: 'Install it, then start with the demo: no native package manager needed.',
      installDoc: '/blob/main/docs/install.md',
      small: 'Try real transactions only in disposable environments · MIT / Apache-2.0',
    },
  ],
} satisfies Page
