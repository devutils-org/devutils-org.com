// VMAnyware's landing page. Current progress from STATE.md and README;
// distinguish local validation from real infrastructure evidence.

import type { Page } from './types.ts'

export default {
  id: 'vmanyware',
  nav: [['Definition', '#definition'], ['Status', '#status']],
  hero: {
    title: ['Your homelab.', 'From anywhere.'],
    copy: 'Stop rebuilding the same VMs by hand.<br />Describe an environment once, recreate it from desktop or phone.',
    primary: 'Run it locally',
  },
  sections: [
    {
      type: 'terminal',
      id: 'definition',
      scene: 'definition',
      title: ['Define once.', 'Recreate anytime.'],
      text: 'You keep rebuilding the same environments on your Proxmox host. VMAnyware turns each one into a file you keep: delete the instance, keep its definition, recreate it when you need it again.',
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
          name: 'Templates',
          label: 'examples/templates.yaml',
          caption: 'The explicit image-to-template catalog the provisioning preview reads. Example values, not verified against a real homelab.',
          text: `apiVersion: vmanyware.dev/v1
kind: TemplateCatalog
images:
  - image: debian-13
    node: pve-test
    templateVmid: 9000
    templateVersion: debian-13-cloud-20261016
    storage: local-lvm
    bridge: vmbr0
    diskDevice: scsi0
    sourceDiskGiB: 8
    guestUser: debian`,
        },
        {
          name: 'Develop',
          label: 'make',
          caption: 'The local demo: the API in one terminal, the native window in another.',
          text: `$ make doctor           # local tool availability, no credentials or network
$ make install-client
$ make server           # local Axum API on 127.0.0.1:8080
$ make dev              # native Tauri window
$ make check            # frontend build/tests, Rust fmt/clippy/tests`,
        },
      ],
      fine: 'Versioned YAML, validated strictly by the control plane, stored independently of any VM.',
    },
    {
      type: 'table',
      id: 'status',
      scene: 'status',
      title: ['Built and tested here.', 'Not yet on a real Proxmox.'],
      text: 'The app talks to a control plane you host, which drives your Proxmox VE. Everything below passes against a simulated provider or a local SSH server. The full journey on a real Proxmox machine is what remains to be accepted.',
      head: ['Step', 'What it does', 'Still to validate'],
      rows: [
        ['Define', 'Strict YAML, stored apart from any VM, with inspection of saved definitions.', '—'],
        ['Create, recreate', 'Clone a template, set its resources, run Cloud-Init, follow the job until the VM is ready.', 'Real templates and guests.'],
        ['Install', 'Packages and a final snapshot, reviewed first, with recovery after a lost reply.', 'Installation in a real guest.'],
        ['Connect', 'An SSH terminal, with the host key confirmed and the app’s own key encrypted.', 'A real guest, Android Keystore and the other systems’ key stores.'],
        ['Stop, restore, delete', 'The definition survives the VM. After a restart, an uncertain operation is never replayed.', 'Restoring a real guest’s state.'],
        ['Install the app', 'Linux server archives and debug Android APKs (ARM64, x86_64) build.', 'Running the current APK, a production deployment, iOS and Windows.'],
      ],
      fine: 'No vendor cloud or account: least-privilege credentials, verified TLS certificates and SSH host keys, no Proxmox admin API exposed. Clients connect over your LAN or VPN.',
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Try the local demo', 'without Proxmox.'],
      text: 'Run the API and the native window side by side, then check the local service.',
      installDoc: '#install',
      small: 'Node.js 22.12+, Rust 1.99.1 and the Tauri prerequisites · iOS needs Xcode, Android its SDK/NDK',
    },
  ],
} satisfies Page
