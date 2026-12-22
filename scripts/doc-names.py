"""Write src/doc/names.json: the name of every card of the documentation pages
(Hardware, Code architecture, Tests), in both languages, so that other pages
can link to a card by name without loading the whole page's data.

  python3 scripts/doc-names.py
"""
import json, os

out = {}
for page in ["hardware", "architecture", "testing"]:
    out[page] = {}
    for lang in ["en", "fr"]:
        p = f"src/{page}/data.{lang}.json"
        cards = json.load(open(p))["cards"] if os.path.exists(p) else []
        out[page][lang] = {c["id"]: c["name"] for c in cards}
json.dump(out, open("src/doc/names.json", "w"), ensure_ascii=False, indent=1)
print({p: len(v["en"]) for p, v in out.items()})
