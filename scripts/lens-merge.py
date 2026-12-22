"""Merge the agents' JSON files of a lens (src/<lens>/data.*.json) and check them:
unique ids, known layers, kinds and specialties, deps that exist, no cycle in the deps.

  python3 scripts/lens-merge.py systems <dir with g*.json and specs.json> src/systems/data.fr.json
"""
import json, sys, glob, os

LENSES = {
    "systems": {
        "kinds": ["mecanisme", "probleme", "technique", "pratique", "concept"],
        "sides": ["build", "run"],
        "disc": ["kernel", "embedded", "perf", "sre", "infra", "distributed", "storage", "networking", "virt",
                 "compilers", "hpc", "hardware", "ml-systems", "devtools", "syssec"],
        "rails": ["foundations"],
    },
    "sysdesign": {
        "kinds": ["brique", "probleme", "pattern", "pratique", "concept"],
        "sides": ["design", "tradeoffs"],
        "disc": ["backend", "databases", "scalability", "distributed", "events", "cloud", "platform", "reliability",
                 "frontend", "appsec", "data-eng", "ai-apps", "realtime", "architect"],
        "rails": ["foundations", "security"],
    },
    "ux": {
        "kinds": ["materiau", "probleme", "technique", "pratique", "concept"],
        "sides": ["create", "evaluate"],
        "disc": ["product-design", "ux-research", "ui-design", "interaction", "design-systems", "design-engineering",
                 "creative-coding", "realtime-3d", "dataviz", "accessibility", "content-design", "game-ux", "xr", "ai-ux"],
        "rails": ["foundations", "security"],
    },
    "embedded": {
        "kinds": ["composant", "probleme", "technique", "pratique", "concept"],
        "sides": ["build", "debug"],
        "disc": ["mcu-firmware", "rtos", "embedded-linux", "fpga", "asic-design", "asic-verif", "physical-design", "analog",
                 "pcb-hardware", "iot", "dsp", "robotics-control", "safety-critical", "embedded-security", "test-validation"],
        "rails": ["foundations", "security"],
        "hw": "src/hardware/data.fr.json",
    },
    "infra": {
        "kinds": ["outil", "probleme", "technique", "pratique", "concept"],
        "sides": ["build", "run"],
        "disc": ["sysadmin", "endpoint", "network-eng", "datacenter", "virt-storage", "cloud-eng", "devops", "release-eng",
                 "kubernetes", "platform", "sre", "observability", "devsecops", "dba-ops", "finops"],
        "rails": ["foundations", "security"],
    },
    "ai": {
        "kinds": ["modele", "probleme", "technique", "pratique", "concept"],
        "sides": ["build", "measure"],
        "disc": ["ml-engineer", "data-science", "ml-research", "computer-vision", "nlp-llm", "ai-engineer", "mlops",
                 "ml-infra", "rl-robotics", "recsys", "forecasting", "speech-audio", "ai-safety", "data-eng"],
        "rails": ["foundations", "security"],
    },
}
STACK = ["physics", "materials", "devices", "fabrication", "circuits", "logic", "chip-design", "architecture", "memory",
         "firmware", "os", "languages", "networks", "data", "distributed", "applications", "ai"]

lens, SRC, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
cfg = LENSES[lens]
LAYERS = STACK + cfg["rails"]
DISC, KINDS, CONCEPT = cfg["disc"], set(cfg["kinds"]), cfg["kinds"][-1]

warn = []
HW = {c["id"] for c in json.load(open(cfg["hw"]))["cards"]} if cfg.get("hw") else set()
layers, nodes, requests = {}, {}, []
for f in sorted(glob.glob(os.path.join(SRC, "g*.json"))):
    d = json.load(open(f))
    for l in d.get("layers", []):
        layers[l["id"]] = l
    for n in d.get("nodes", []):
        if n["id"] in nodes:
            warn.append(f"duplicate id {n['id']} in {os.path.basename(f)} (kept first)")
            continue
        nodes[n["id"]] = n
    requests += d.get("dep_requests", [])

for lid in LAYERS:
    if lid not in layers:
        warn.append(f"layer {lid} missing")
        layers[lid] = {"id": lid, "level": 0, "verdict": "", "disciplines": []}

for n in list(nodes.values()):
    if n.get("layer") not in LAYERS:
        warn.append(f"{n['id']}: unknown layer {n.get('layer')}")
        del nodes[n["id"]]
        continue
    if n.get("type") not in KINDS:
        warn.append(f"{n['id']}: unknown type {n.get('type')}")
        n["type"] = CONCEPT if n["id"].startswith("c-") else "pratique"
    bad = [x for x in n.get("disc", []) if x not in DISC]
    if bad:
        warn.append(f"{n['id']}: unknown disc {bad}")
    n["disc"] = [x for x in n.get("disc", []) if x in DISC]
    n["deps"] = list(dict.fromkeys(n.get("deps", [])))

# a prerequisite someone asked for and nobody wrote becomes a concept
for r in requests:
    rid = r.get("id")
    if rid and rid not in nodes and r.get("layer") in LAYERS and any(rid in n["deps"] for n in nodes.values()):
        nodes[rid] = {"id": rid, "label": r.get("label", rid), "layer": r["layer"], "type": CONCEPT,
                      "desc": r.get("why", ""), "disc": [], "deps": [], "level": 1}
        warn.append(f"added requested concept {rid} ({r.get('label')}) on {r['layer']}")

for n in nodes.values():
    miss = [d for d in n["deps"] if d not in nodes]
    if miss:
        warn.append(f"{n['id']}: dropped unknown deps {miss}")
    n["deps"] = [d for d in n["deps"] if d in nodes and d != n["id"]]
    n["counters"] = [c for c in n.get("counters", []) if c in nodes and c != n["id"]]
    if n.get("hw"):
        bad = [h for h in n["hw"] if h not in HW]
        if bad:
            warn.append(f"{n['id']}: dropped unknown hardware cards {bad}")
        n["hw"] = [h for h in n["hw"] if h in HW]

# break cycles: drop the edge back
state = {}
def visit(x):
    state[x] = 1
    for d in list(nodes[x]["deps"]):
        if state.get(d) == 1:
            nodes[x]["deps"].remove(d)
            warn.append(f"cycle broken: {x} -> {d}")
        elif not state.get(d):
            visit(d)
    state[x] = 2
sys.setrecursionlimit(10000)
for x in list(nodes):
    if not state.get(x):
        visit(x)

specs = json.load(open(os.path.join(SRC, "specs.json")))
spec_list = [s for s in specs["specs"] if s["id"] in DISC]
spec_list.sort(key=lambda s: DISC.index(s["id"]))
for s in spec_list:
    s["layers"] = [l for l in s.get("layers", []) if l in LAYERS]
    s["neighbors"] = [x for x in s.get("neighbors", []) if x in DISC and x != s["id"]]
if set(DISC) - {s["id"] for s in spec_list}:
    warn.append(f"missing specs {set(DISC) - {s['id'] for s in spec_list}}")
for q in specs.get("guide", {}).get("questions", []):
    for a in q["answers"]:
        a["points"] = {k: v for k, v in a.get("points", {}).items() if k in DISC}

out_layers = []
for lid in LAYERS:
    l = layers[lid]
    row = {"id": lid, "level": int(l.get("level", 0)), "verdict": l.get("verdict", "")}
    for side in cfg["sides"]:
        row[side] = l.get(side, "")
    row["disciplines"] = [d for d in l.get("disciplines", []) if d in DISC]
    out_layers.append(row)

keep = ["id", "label", "layer", "type", "desc", "disc", "deps", "counters", "tools", "hw", "train", "level", "examples"]
out_nodes = [{k: n[k] for k in keep if n.get(k) not in (None, "", [])} for n in nodes.values()]
data = {"layers": out_layers, "nodes": out_nodes, "specs": spec_list, "guide": specs.get("guide", {})}
# an optional journey whose steps name nodes
jp = os.path.join(SRC, "journey.json")
if os.path.exists(jp):
    j = json.load(open(jp))
    phases = {p["id"] for p in j["phases"]}
    for s in j["steps"]:
        bad = [c for c in s.get("cards", []) if c not in nodes]
        if bad:
            warn.append(f"journey {s['id']}: dropped unknown nodes {bad}")
        s["cards"] = [c for c in s.get("cards", []) if c in nodes]
        s["layers"] = [l for l in s.get("layers", []) if l in LAYERS]
        s.setdefault("tag", "")
        if s["phase"] not in phases:
            warn.append(f"journey {s['id']}: unknown phase {s['phase']}")
    data["journey"] = {k: j[k] for k in ["scenario", "phases", "steps", "takeaways"]}
json.dump(data, open(OUT, "w"), ensure_ascii=False, indent=1)

by_layer = {}
for n in out_nodes:
    by_layer.setdefault(n["layer"], [0, 0])
    by_layer[n["layer"]][n["type"] == CONCEPT] += 1
print(f"{len(out_nodes)} nodes, {sum(len(n.get('deps', [])) for n in out_nodes)} deps, {len(spec_list)} specs, {os.path.getsize(OUT)} bytes")
for lid in LAYERS:
    print(f"{lid:14} level {layers[lid].get('level')} nodes/concepts {by_layer.get(lid)}")
print("\n".join(warn) if warn else "no warnings")
