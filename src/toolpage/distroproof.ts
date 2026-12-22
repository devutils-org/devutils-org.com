// Facts: distroproof REFERENCE.md and omniscient/docs/distroproof.md (October 2026);
// the verdict example is translated into English for this site.

import type { Page } from './types.ts'

export default {
  id: 'distroproof',
  nav: [['Terminal', '#terminal'], ['How it works', '#how'], ['Case study', '#case-study'], ['envprobe', '#envprobe'], ['Targets', '#targets']],
  hero: {
    title: ['Works on my machine.', 'Proven on theirs.'],
    copy: 'Run your program on real Linux kernels, one throwaway VM per distro.<br />When it fails, distroproof names the difference.',
    primary: 'Build distroproof',
  },
  sections: [
    {
      type: 'terminal',
      id: 'terminal',
      scene: 'terminal',
      title: ['A failure,', 'with its cause.'],
      text: 'Your program passes on your machine. Elsewhere it meets musl, an old RHEL kernel, no BTF. Not “it broke on Ubuntu 18.04”, but which difference is the likely cause.',
      tabs: [
        {
          name: 'Verdict',
          label: 'distroproof up',
          caption: 'A failing target compared to the closest passing one. Example translated into English.',
          text: `[ubuntu-18.04] failed (exit code 1)
  compared with ubuntu-22.04: 65 significant differences
  likely cause: btf.vmlinux: present, 5286152 bytes → unavailable (/sys/kernel/btf/vmlinux missing)
  also: kernel.CONFIG_DEBUG_INFO_BTF: y → missing from config`,
        },
        {
          name: 'Diff',
          label: 'envprobe diff arch.json alpine.json',
          caption: 'An Arch host against an Alpine rootfs on the same kernel. Exit code 1 when they differ.',
          text: `[libc]
- interpreter  /lib/ld-linux-aarch64.so.1
+ interpreter  /lib/ld-musl-aarch64.so.1
- kind         glibc
+ kind         musl

[shell]
- sh         /usr/bin/bash
+ sh         /bin/busybox

[packages]
- managers  pacman
+ managers  apk`,
        },
        {
          name: 'Matrix',
          label: 'distroproof.toml',
          caption: 'Targets, their tweaks, and the command to run on each. Checked without a VM by distroproof check.',
          text: `[[target]]
name = "rhel8"
image = "rocky-8"

[[target]]
name = "ubuntu-paranoid"
image = "ubuntu-22.04"
sysctl = { "kernel.perf_event_paranoid" = 3 }

[[target]]
name = "fedora-lockdown"
image = "fedora-latest"
kernel_cmdline = "lockdown=confidentiality"

[run]
setup = "./scripts/install-deps.sh"   # as root, before the probe
command = "./target/release/mytool --selftest"
as_user = "test"
file_caps = { "target/release/mytool" = ["bpf", "perfmon"] }
collect = ["results/*.json"]`,
        },
      ],
      fine: 'Examples adapted from the distroproof reference, with the verdict translated into English. <code>file_caps</code> grants capabilities to the installed binary after setup; <code>collect</code> brings result files back per target. Setup and command receive <code>DP_TARGET</code> and <code>DP_IMAGE</code>. The TUI adds live logs, report diffs and a console.',
    },
    {
      type: 'steps',
      id: 'how',
      scene: 'how',
      title: ['One file.', 'Every target explained.'],
      text: 'List your targets once in <code>distroproof.toml</code>. <code>distroproof up</code> boots them in parallel and tells you what differs where it fails.',
      steps: [
        { title: 'Declare', code: 'distroproof.toml', text: 'List the targets: an image, plus sysctls, a kernel command line, PMU off or capabilities for the test user. Errors come with line and column, before any VM starts.' },
        { title: 'Boot', code: 'qemu -S · QMP', text: 'QEMU starts paused, cloud-init unpacks the agent and envprobe. After the first boot, the kernel is extracted and later runs boot directly, in 6 to 13 s.' },
        { title: 'Probe', code: 'envprobe', text: 'The agent applies the sysctls, creates the test user and runs envprobe just before your command, so every result carries its environment.' },
        { title: 'Run', code: 'your command', text: 'stdout and stderr are relayed line by line; full outputs, exit codes and the report go to an output disk, then the VM powers off.' },
        { title: 'Explain', code: 'distroproof up', text: 'Each failing target is compared to the closest passing one, and the suspect difference is named: missing BTF, paranoid at 3, musl…' },
      ],
      fine: 'Reports on request: <code>--json</code>, <code>--junit</code> for CI and <code>--markdown</code> for a pull-request comment.',
    },
    { type: 'practice' },
    {
      type: 'prose',
      id: 'envprobe',
      scene: 'envprobe',
      title: ['Everything that', 'can change it.'],
      paragraphs: [
        'Right before your command, <code>envprobe</code> records what can change how it behaves. Features are probed with real calls, never inferred from a version number, because RHEL kernels backport a lot.',
        'Each entry is <code>ok</code> with its value, <code>unavailable</code> with the reason, or <code>denied</code> when access was refused. The report is JSON, and <code>envprobe schema</code> prints its schema.',
        'It is a static binary that also runs on its own, read-only, in any x86_64 VM or container. <code>scripts/probe-rootfs.sh</code> even reads another distro’s userspace from its extracted rootfs, without a VM or root; the kernel stays the host’s.',
      ],
      facts: [
        ['Identity and machine', 'Distro, family, architecture, virtualisation, container; the hardware (CPU, cores, memory, GPUs, disks) and the toolchain (gcc, clang, rustc, go, python…).'],
        ['Kernel', 'Release, command line, config (<code>CONFIG_BPF*</code>, <code>KPROBES</code>, <code>DEBUG_INFO_BTF</code>, <code>FUNCTION_TRACER</code> and dynamic ftrace…), modules.'],
        ['Security & privileges', 'sysctls, LSM, SELinux, AppArmor, lockdown, Secure Boot, capabilities, seccomp, user namespaces and soft/hard <code>RLIMIT_MEMLOCK</code>.'],
        ['BPF & perf', 'Program types, map types and helpers probed with real <code>bpf()</code> calls; software and hardware <code>perf_event_open</code>, PMU; tracefs, kallsyms, BTF.'],
        ['Userspace', 'libc and its version, common libraries, FHS (merged-usr, multiarch), <code>/bin/sh</code>, coreutils, init, package manager, cgroups, XDG.'],
      ],
    },
    {
      type: 'table',
      id: 'targets',
      scene: 'targets',
      title: ['Twenty images.', 'Their own kernels.'],
      text: 'Official cloud images on their own kernels. Versions below were observed in the October 2026 case study; rolling and daily images change.',
      head: ['Image', 'Kernel observed', 'Note'],
      rows: [
        ['debian-10 · 11 · 12 · 13', '4.19 · 5.10 · 6.1 · 6.12', '4.19 without BTF; 13 boots in UEFI'],
        ['ubuntu-18.04 · 20.04 · 22.04 · 24.04', '4.15 · 5.4 · 5.15 · 6.8', '4.15 without BTF'],
        ['rocky-8 · 9', '4.18 · 5.14', 'RHEL kernels with backports; 9 boots in UEFI'],
        ['debian-sid', '7.2.11', 'daily image; UEFI'],
        ['fedora-previous · fedora-latest', '6.17 · 6.19 (Fedora 43 · 44)', 'releases resolved online'],
        ['arch', '7.2.9 in the case study', 'rolling'],
        ['gentoo', '6.18 dist-kernel', 'OpenRC; UEFI'],
        ['alpine', '6.18 virt', 'musl, busybox'],
        ['nixos', '6.12 (NixOS 25.05)', 'Hydra’s Proxmox image; no FHS paths'],
        ['aarch64: debian-13 · ubuntu-24.04 · fedora-latest', 'their own arm64 kernels', 'emulated on an x86_64 host'],
      ],
      fine: 'Host needs <code>qemu-system-x86_64</code>, <code>qemu-img</code>, <code>curl</code>, KVM (falls back to TCG without <code>/dev/kvm</code>) and OVMF for the UEFI-only images.',
    },
    {
      type: 'start',
      scene: 'start',
      title: ['Prove it holds', 'before they find out.'],
      text: 'Signed static binaries for x86_64 and aarch64. The install guide takes you to your first target.',
      installDoc: '#install',
      small: 'v0.1: probe, VM matrix, reports and TUI · signed x86_64 and aarch64 releases · MIT / Apache-2.0',
    },
  ],
} satisfies Page
