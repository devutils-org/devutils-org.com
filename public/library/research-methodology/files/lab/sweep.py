#!/usr/bin/env python3
"""The same comparison at five loads: python3 sweep.py. Exploratory, done after the main campaign."""
import json, math, os, random, statistics, subprocess, sys, tempfile
from datetime import datetime

HERE = os.path.dirname(os.path.abspath(__file__))
CPUS, ROUNDS, SECONDS = os.cpu_count(), 6, .7
if os.getloadavg()[0] >= 3: sys.exit("the machine is busy, try again later")
exe = os.path.join(tempfile.mkdtemp(), "probe")
subprocess.run(["cc", "-O2", "-Wall", "-pthread", os.path.join(HERE, "probe.c"), "-o", exe], check=True)
rng, runs = random.Random(20261226), []
todo = [(p, h) for p in ("other", "nice19") for h in (0, CPUS // 2, CPUS, 2 * CPUS, 4 * CPUS)]
for r in range(ROUNDS):
    rng.shuffle(todo)
    for policy, hogs in todo:
        d = json.loads(subprocess.run([exe, policy, str(hogs), str(SECONDS)], check=True, capture_output=True, text=True).stdout)
        s = sorted(d["late_ns"])
        runs.append({"round": r, "policy": policy, "hogs": hogs, "samples": len(s), "p99_us": s[math.ceil(.99 * len(s)) - 1] / 1e3, "over_1ms": sum(x > 1e6 for x in s), "rounds_per_s": d["rounds_per_s"]})
json.dump({"date": datetime.now().astimezone().isoformat(timespec="seconds"), "cpus": CPUS, "runs": runs}, open(os.path.join(HERE, "data", "sweep.json"), "w"), indent=1)
for h in sorted({x["hogs"] for x in runs}):
    print(h, *(f"{p}: p99 {statistics.median(x['p99_us'] for x in runs if (x['policy'], x['hogs']) == (p, h)):.1f} us, over 1 ms {sum(x['over_1ms'] for x in runs if (x['policy'], x['hogs']) == (p, h))}/{sum(x['samples'] for x in runs if (x['policy'], x['hogs']) == (p, h))}" for p in ("other", "nice19")), sep="  ")
