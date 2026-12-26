#!/usr/bin/env python3
"""Run the experiment described in protocol.md. Python 3.9+ and a C compiler, nothing else.

  python3 run.py [rounds] [out.jsonl.gz]

Each round runs the four configurations once, in an order drawn from a fixed seed.
"""
import gzip, json, os, platform, random, subprocess, sys, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__))
SEED, SECONDS, CPUS = 20261226, 1.2, os.cpu_count()
CONFIGS = {
    "other": ("other", 2 * CPUS),        # baseline
    "batch": ("batch", 2 * CPUS),        # candidate 1
    "nice19": ("nice19", 2 * CPUS),      # candidate 2
    "batch-half": ("batch", CPUS),       # an unfair candidate, half the load: see README.md
}

def sh(*cmd):
    try: return subprocess.run(cmd, capture_output=True, text=True).stdout.strip()
    except OSError: return ""

def read(path):
    try: return open(path).read().strip()
    except OSError: return ""

def main():
    rounds = int(sys.argv[1]) if len(sys.argv) > 1 else 14
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "data", "runs.jsonl.gz")
    if os.getloadavg()[0] >= 3:
        sys.exit(f"the machine is busy (load {os.getloadavg()[0]:.1f}, the protocol asks for less than 3): try again later")
    exe = os.path.join(tempfile.mkdtemp(), "probe")
    subprocess.run(["cc", "-O2", "-Wall", "-pthread", os.path.join(HERE, "probe.c"), "-o", exe], check=True)
    cpu = next((l.split(":", 1)[1].strip() for l in read("/proc/cpuinfo").splitlines() if l.startswith("model name")), "")
    sysfs = "/sys/devices/system/cpu/cpu0/cpufreq/"
    provenance = {
        "date": time.strftime("%Y-%m-%dT%H:%M:%S%z"), "cpu": cpu, "cpus": CPUS, "kernel": platform.release(),
        "cmdline_isolation": [w for w in read("/proc/cmdline").split() if w.startswith(("isolcpus", "nohz_full", "mitigations", "preempt"))],
        "sched_ext": read("/sys/kernel/sched_ext/state"), "cpufreq_driver": read(sysfs + "scaling_driver"), "governor": read(sysfs + "scaling_governor"),
        "energy_preference": read(sysfs + "energy_performance_preference"),
        "compiler": sh("cc", "--version").splitlines()[0], "flags": "-O2 -pthread", "python": platform.python_version(),
        "probe_sha256": sh("sha256sum", os.path.join(HERE, "probe.c")).split()[0],
        "seed": SEED, "rounds": rounds, "seconds_per_run": SECONDS, "configs": CONFIGS, "load_before": os.getloadavg(),
    }
    rng = random.Random(SEED)
    with gzip.GzipFile(out, "wb", mtime=0) as f:
        for r in range(rounds):
            order = list(CONFIGS)
            rng.shuffle(order)
            for place, name in enumerate(order):
                policy, hogs = CONFIGS[name]
                line = json.loads(subprocess.run([exe, policy, str(hogs), str(SECONDS)], check=True, capture_output=True, text=True).stdout)
                f.write((json.dumps({"round": r, "place": place, "config": name, **line}, separators=(",", ":")) + "\n").encode())
            print(f"round {r + 1}/{rounds}: {' '.join(order)}", flush=True)
    provenance["load_after"] = os.getloadavg()
    json.dump(provenance, open(os.path.join(os.path.dirname(out), "provenance.json"), "w"), indent=2)

main()
