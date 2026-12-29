// VMAnyware's landing page. Current progress from STATE.md and README;
// distinguish local validation from real infrastructure evidence.

import type { Page } from './types.ts'

export default {
  id: 'vmanyware',
  nav: [['Definition', '#definition'], ['Status', '#status']],
  hero: {
    title: ['Your homelab.', 'From your phone.'],
    copy: 'Stop rebuilding the same VMs by hand.<br />Describe an environment once, create it on your own Proxmox from your iPhone.',
    primary: 'Try it on your iPhone',
  },
  sections: [
    {
      type: 'terminal',
      id: 'definition',
      scene: 'definition',
      title: ['Define once.', 'Recreate anytime.'],
      text: 'You keep rebuilding the same environments on your Proxmox host. VMAnyware turns each one into a file you keep: delete the machine, keep its definition, recreate it when you need it again.',
      tabs: [
        {
          name: 'Environment',
          label: 'examples/kernel-lab.yaml',
          caption: 'A Linux development environment: image, resources, cloud-init, packages and lifecycle.',
          text: `apiVersion: vmanyware.dev/v1
kind: Environment
metadata:
  name: kernel-lab
  description: Linux development environment
spec:
  image: debian-13
  resources:
    cpu: 4
    memoryMiB: 8192
    diskGiB: 40
  provisioning:
    cloudInit: true
    sshAuthorizedKeys:
      - ssh-ed25519 AAAAC3Nz… vmanyware-example
    packages:
      - build-essential
      - git
  lifecycle:
    snapshotAfterProvisioning: false`,
        },
        {
          name: 'Develop',
          label: 'make',
          caption: 'Build the app for an iPhone from a Mac, and run the checks. No VMAnyware server is involved.',
          text: `$ make doctor           # local tool availability, no credentials or network
$ make install-client
$ make ios-iphone       # then Run in Xcode on your iPhone
$ make check-client     # frontend build and tests, client Rust tests`,
        },
      ],
      fine: 'Versioned YAML, validated strictly by the app, stored on the device apart from any VM.',
    },
    {
      type: 'table',
      id: 'status',
      scene: 'status',
      title: ['Tested on a real Proxmox.', 'From an iPhone.'],
      text: 'The app talks straight to your Proxmox VE over verified HTTPS, with an API token limited to what it needs: no VMAnyware server and no account. In December 2026 every step below passed on a home Proxmox from an iPhone 15, on a server prepared from nothing with the app’s own guide.',
      head: ['Step', 'What it does', 'On a real Proxmox'],
      rows: [
        ['Prepare', 'The in-app guide builds a Debian 13 template, a user, a token and its grants, checks the effective rights, and removes them all at the end.', 'Passed twice from zero; the removal step left nothing behind.'],
        ['Define', 'Strict YAML, kept on the device apart from any VM.', 'Passed.'],
        ['Create, recreate', 'A step-by-step wizard clones the template, sets its resources, runs Cloud-Init and packages and waits for the guest. A creation left unfinished stays flagged until you finish or delete it.', 'Passed, including a recreation from a kept definition.'],
        ['Connect', 'An SSH terminal, with the host key checked against the guest agent and a key of the device’s own.', 'Passed over Wi-Fi and over 4G through a VPN.'],
        ['Snapshot, restore', 'Disk snapshots and rollback, each reviewed first.', 'Passed: a changed file came back.'],
        ['Start, stop, delete', 'Graceful shutdown and deletion after a review. An operation whose outcome is uncertain is never replayed.', 'Passed.'],
        ['Install the app', 'iPhone: TestFlight beta, build 0.1.0 (5), for invited testers.', 'Android, macOS, Linux and Windows are not validated yet.'],
      ],
      fine: 'No vendor cloud or account: a least-privilege token, verified TLS certificates and SSH host keys. Reach the server over your LAN or a VPN. Limits: creation only from the guide’s Debian 13 template; the app is in English, partly translated into French.',
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Try it on your iPhone', 'with your own Proxmox.'],
      text: 'Build it from the repository with Xcode, then follow the setup guide inside the app: it prepares the template, the token and the certificate step by step.',
      installDoc: 'docs/iphone-first-test.md',
      small: 'Node.js 22.12+, Rust 1.99.1, Xcode and an iPhone · Proxmox VE reachable over your LAN or a VPN',
    },
  ],
} satisfies Page
