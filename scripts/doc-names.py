"""Write src/doc/names.json: the name of every card of the documentation pages
(Hardware, Code architecture, Tests), in both languages, so that other pages
can link to a card by name without loading the whole page's data.

  python3 scripts/doc-names.py
"""
import json, os

out = {}
DIRS = {"mathematics": "mathematics", "theoretical-cs": "theory", "algorithms": "algorithms", "research-methodology": "research", "formal-methods": "formal", "system-architecture": "sysarch", "product-owner": "product", "hardware/cpu": "cpu", "hardware/ram": "ram", "hardware/ssd": "ssd", "hardware/nic": "nic", "hardware/gpu": "gpu", "hardware/motherboard": "motherboard", "hardware/display": "display", "hardware/psu": "psu", "hardware/wifi": "wifi", "hardware/keyboard": "keyboard", "hardware/npu": "npu", "hardware/audio": "audio", "hardware/mouse": "mouse", "hardware/hdd": "hdd", "hardware/cooling": "cooling", "hardware/tpm": "tpm", "hardware/camera": "camera", "hardware/usb": "usb", "hardware/battery": "battery", "hardware/touch": "touch", "hardware/gps": "gps", "bare-metal": "baremetal", "boards/arduino-uno": "uno", "boards/nucleo-f401re": "nucleo", "boards/basys-3": "basys"}
for page in ["hardware", "architecture", "testing", "performance", "mathematics", "theoretical-cs", "algorithms", "research-methodology", "formal-methods", "system-architecture", "product-owner", "hardware/cpu", "hardware/ram", "hardware/ssd", "hardware/nic", "hardware/gpu", "hardware/motherboard", "hardware/display", "hardware/psu", "hardware/wifi", "hardware/keyboard", "hardware/npu", "hardware/audio", "hardware/mouse", "hardware/hdd", "hardware/cooling", "hardware/tpm", "hardware/camera", "hardware/usb", "hardware/battery", "hardware/touch", "hardware/gps", "bare-metal", "boards/arduino-uno", "boards/nucleo-f401re", "boards/basys-3"]:
    out[page] = {}
    for lang in ["en", "fr"]:
        p = f"src/{DIRS.get(page, page)}/data.{lang}.json"
        cards = json.load(open(p))["cards"] if os.path.exists(p) else []
        out[page][lang] = {c["id"]: c["name"] for c in cards}
json.dump(out, open("src/doc/names.json", "w"), ensure_ascii=False, indent=1)
print({p: len(v["en"]) for p, v in out.items()})
