# Writes the embedded journey into src/embedded/data.{fr,en}.json (run once; kept for the record).
# Written by Claude (Anthropic); orders of magnitude are typical, not measured.
import json, os

ROOT = os.path.join(os.path.dirname(__file__), "../../..")

PHASES = [
    ("la-mesure", "La mesure", "The measurement"),
    ("dans-le-mcu", "Dans le microcontrôleur", "Inside the microcontroller"),
    ("par-la-radio", "Par la radio", "Over the radio"),
    ("passerelle-et-cloud", "La passerelle et le cloud", "The gateway and the cloud"),
    ("la-mise-a-jour", "La mise à jour de la nuit", "The overnight update"),
]

# id, phase, cards, layers, roles, fr(title, tag, body), en(title, tag, body)
STEPS = [
    ("reveil-rtc", "la-mesure", ["devices-quartz", "c-timers", "c-low-power", "firmware-sleep-wakeup"], ["devices", "architecture", "firmware"], ["mcu-firmware", "iot"],
     ("Le quartz de 32 kHz réveille la puce", "toutes les 30 s · ≈ 2 µA en veille",
      "Le microcontrôleur dort presque tout le temps : cœur arrêté, la plupart des horloges coupées. Seul un compteur temps réel (RTC) tourne encore, cadencé par un petit quartz de 32 768 Hz qui consomme moins d'un microampère. Toutes les 30 secondes, ce compteur atteint sa valeur de comparaison et lève un événement qui réveille la puce."),
     ("The 32 kHz crystal wakes the chip", "every 30 s · ≈ 2 µA asleep",
      "The microcontroller sleeps almost all the time: core stopped, most clocks off. Only a real-time counter (RTC) still runs, clocked by a small 32,768 Hz crystal that draws less than a microampere. Every 30 seconds the counter reaches its compare value and raises an event that wakes the chip.")),
    ("alimentation", "la-mesure", ["circuits-buck-boost", "circuits-ldo", "circuits-decoupling"], ["circuits"], ["pcb-hardware", "iot"],
     ("La pile, le régulateur et les condensateurs", "≈ µs · appel de courant au réveil",
      "Une pile bouton au lithium de 3 V alimente toute la carte. Un petit convertisseur buck intégré à la puce abaisse la tension pour le cœur avec moins de pertes qu'un régulateur linéaire (LDO), qui reste utilisé en veille. Au réveil, le courant passe de quelques microampères à quelques milliampères en une fraction de microseconde : ce sont les condensateurs de découplage, placés au plus près des broches, qui fournissent ce pic le temps que le régulateur réagisse."),
     ("The battery, the regulator and the capacitors", "≈ µs · inrush when it wakes",
      "A 3 V lithium coin cell powers the whole board. A small buck converter built into the chip lowers the voltage for the core with less loss than a linear regulator (LDO), which is kept for sleep. When the chip wakes, the current jumps from a few microamperes to a few milliamperes in a fraction of a microsecond: the decoupling capacitors, placed as close as possible to the pins, supply that peak while the regulator catches up.")),
    ("lecture-i2c", "la-mesure", ["c-sensor", "c-i2c", "circuits-pull-up", "c-driver"], ["data", "networks", "circuits", "firmware"], ["mcu-firmware", "iot"],
     ("Le capteur répond sur le bus I2C", "≈ 1 ms de conversion · 400 kHz",
      "Le capteur de température et d'humidité est un petit boîtier placé au bord de la carte, loin du microcontrôleur qui chauffe. Le pilote lui envoie une commande de mesure sur le bus I2C : deux fils, SDA et SCL, tirés à la tension d'alimentation par deux résistances de pull-up, que chaque composant ne fait que tirer vers la masse. Après environ une milliseconde de conversion, le capteur renvoie six octets : température, humidité et deux sommes de contrôle."),
     ("The sensor answers on the I2C bus", "≈ 1 ms conversion · 400 kHz",
      "The temperature and humidity sensor is a tiny package at the edge of the board, away from the microcontroller, which warms up. The driver sends it a measure command on the I2C bus: two wires, SDA and SCL, pulled up to the supply by two pull-up resistors, which each part only ever pulls down to ground. After about a millisecond of conversion the sensor sends back six bytes: temperature, humidity and two checksums.")),
    ("tension-pile", "la-mesure", ["circuits-voltage-divider", "architecture-adc", "c-sampling", "data-oversampling"], ["circuits", "architecture", "data", "foundations"], ["mcu-firmware", "dsp"],
     ("L'ADC mesure ce qui reste dans la pile", "≈ 10 µs par échantillon · 12 bits",
      "Pour prévenir avant que la pile soit vide, le firmware mesure aussi sa tension. Un pont diviseur à grandes résistances la ramène dans la plage de l'ADC intégré, et n'est connecté que pendant la mesure pour ne pas vider la pile en continu. L'ADC prend huit échantillons de 12 bits et le firmware en fait la moyenne : ce suréchantillonnage réduit le bruit de mesure."),
     ("The ADC measures what is left in the battery", "≈ 10 µs per sample · 12 bits",
      "To warn before the battery runs out, the firmware also measures its voltage. A divider made of large resistors brings it into the range of the built-in ADC, and is only connected during the measurement so that it does not drain the battery all the time. The ADC takes eight 12-bit samples and the firmware averages them: this oversampling lowers the measurement noise.")),
    ("dma-et-interruption", "dans-le-mcu", ["c-dma", "c-interrupts", "architecture-nvic", "firmware-short-isr"], ["architecture", "firmware"], ["mcu-firmware", "rtos"],
     ("Le DMA range les octets, une interruption prévient", "≈ µs · quelques cycles pour entrer dans l'ISR",
      "Les octets du capteur ne passent pas par le cœur : le périphérique I2C les écrit lui-même en SRAM par DMA. Quand le transfert est fini, il lève une interruption ; le contrôleur d'interruptions (NVIC) compare sa priorité à ce qui tourne et fait sauter le cœur dans la routine correspondante en une douzaine de cycles. Cette routine reste courte : elle note que les données sont prêtes et rend la main."),
     ("DMA stores the bytes, an interrupt tells", "≈ µs · a few cycles to enter the ISR",
      "The sensor's bytes do not go through the core: the I2C peripheral writes them to SRAM by itself, by DMA. When the transfer ends it raises an interrupt; the interrupt controller (NVIC) compares its priority with what is running and makes the core jump to the matching routine in about a dozen cycles. That routine stays short: it notes that the data is ready and returns.")),
    ("tache-rtos", "dans-le-mcu", ["c-rtos", "c-rtos-sync", "firmware-zephyr", "c-priority-scheduling"], ["firmware", "os"], ["rtos", "mcu-firmware"],
     ("La tâche de mesure se réveille", "≈ µs · changement de contexte",
      "Le firmware tourne sur un RTOS, ici Zephyr. La routine d'interruption a déposé un message dans une file ; la tâche de mesure, bloquée sur cette file, devient prête. L'ordonnanceur à priorités la fait passer devant les tâches moins urgentes : il sauvegarde les registres de la tâche en cours, charge les siens et lui donne le cœur."),
     ("The measurement task wakes up", "≈ µs · context switch",
      "The firmware runs on an RTOS, here Zephyr. The interrupt routine put a message in a queue; the measurement task, blocked on that queue, becomes ready. The priority scheduler puts it ahead of less urgent tasks: it saves the registers of the running task, loads its own and gives it the core.")),
    ("calcul", "dans-le-mcu", ["c-fixed-point", "data-calibration", "foundations-moving-average", "networks-crc"], ["foundations", "data", "networks"], ["dsp", "mcu-firmware"],
     ("Des octets bruts à des degrés", "≈ quelques µs de calcul",
      "La tâche vérifie d'abord les sommes de contrôle (CRC) des six octets, puis applique la formule de la datasheet pour obtenir des degrés, en entiers et virgule fixe plutôt qu'en flottants pour aller vite et rester exacte. Elle ajoute la correction d'étalonnage mesurée en usine, puis une moyenne glissante sur les dernières mesures pour lisser le bruit."),
     ("From raw bytes to degrees", "≈ a few µs of computing",
      "The task first checks the checksums (CRC) of the six bytes, then applies the datasheet formula to get degrees, in integers and fixed point rather than floats, to be fast and exact. It adds the calibration offset measured at the factory, then a moving average over the last readings to smooth the noise.")),
    ("memoires", "dans-le-mcu", ["c-flash", "c-sram", "c-memory-map", "c-stack-heap"], ["memory"], ["mcu-firmware"],
     ("Le code en flash, les données en SRAM", "≈ ns par accès · 1 Mo de flash, 256 ko de SRAM",
      "Pendant tout ce temps, le cœur lit ses instructions directement dans la flash interne, et ses variables, sa pile et les files du RTOS vivent en SRAM. Le fichier de liaison (linker script) a fixé avant la compilation où va chaque section dans cette carte mémoire. Il n'y a ni disque ni mémoire virtuelle : chaque tâche a une pile de taille fixe, et un débordement écrase silencieusement sa voisine si rien ne le garde."),
     ("Code in flash, data in SRAM", "≈ ns per access · 1 MB flash, 256 kB SRAM",
      "All along, the core reads its instructions straight from the internal flash, and its variables, its stack and the RTOS queues live in SRAM. The linker script decided before compilation where each section goes in that memory map. There is no disk and no virtual memory: each task has a fixed-size stack, and an overflow silently overwrites its neighbour unless something guards it.")),
    ("stockage-local", "dans-le-mcu", ["distributed-store-forward", "memory-flash-wear", "memory-wear-leveling"], ["distributed", "memory"], ["iot", "mcu-firmware"],
     ("La mesure est gardée en flash", "≈ 40 µs par mot écrit · ≈ 10 000 effacements par page",
      "Si la passerelle ne répond pas, la mesure ne doit pas être perdue : le firmware l'ajoute à un petit journal en flash et l'enverra plus tard. Une page de flash ne supporte que quelques milliers à dizaines de milliers d'effacements ; le système de fichiers fait tourner les écritures sur plusieurs pages (wear leveling) pour qu'aucune ne s'use avant les autres."),
     ("The reading is kept in flash", "≈ 40 µs per word written · ≈ 10,000 erases per page",
      "If the gateway does not answer, the reading must not be lost: the firmware appends it to a small log in flash and will send it later. A flash page only bears a few thousand to tens of thousands of erases; the file system spreads the writes over several pages (wear leveling) so that none wears out before the others.")),
    ("encodage", "par-la-radio", ["data-compact-encoding", "c-ble", "architecture-nrf"], ["data", "networks", "architecture"], ["iot"],
     ("Un message de quelques octets", "≈ 10 octets utiles",
      "La tâche radio empaquette la température, l'humidité, la tension de la pile et un compteur dans une dizaine d'octets, sans texte ni JSON : chaque octet émis coûte de l'énergie. Le paquet est confié à la pile Bluetooth Low Energy du microcontrôleur, un nRF52 de Nordic, qui intègre la radio sur la même puce."),
     ("A message of a few bytes", "≈ 10 useful bytes",
      "The radio task packs the temperature, the humidity, the battery voltage and a counter into about ten bytes, with no text and no JSON: every byte sent costs energy. The packet goes to the Bluetooth Low Energy stack of the microcontroller, a Nordic nRF52, which has the radio on the same chip.")),
    ("emission", "par-la-radio", ["c-radio", "c-ble", "networks-radio-range"], ["networks"], ["iot"],
     ("La radio émet à 2,4 GHz", "≈ 0,3 ms par paquet · 0 dBm",
      "La radio module le paquet sur l'un des trois canaux d'annonce BLE, autour de 2,4 GHz, et l'émet à environ 1 mW (0 dBm) par l'antenne gravée en zigzag sur le bord de la carte. Le même paquet est répété sur les trois canaux, car le Wi-Fi et les micro-ondes de la maison occupent la même bande. Murs et corps humains atténuent le signal : la portée utile se compte en dizaines de mètres à l'intérieur."),
     ("The radio transmits at 2.4 GHz", "≈ 0.3 ms per packet · 0 dBm",
      "The radio modulates the packet on one of the three BLE advertising channels, around 2.4 GHz, and sends it at about 1 mW (0 dBm) through the zigzag antenna etched on the edge of the board. The same packet is repeated on the three channels, because the home's Wi-Fi and microwave share the band. Walls and bodies weaken the signal: the useful range is tens of metres indoors.")),
    ("budget-energie", "par-la-radio", ["applications-battery-life", "foundations-power-budget", "applications-duty-cycling", "c-oscilloscope"], ["applications", "foundations", "circuits"], ["iot", "pcb-hardware"],
     ("Le budget d'énergie se joue ici", "≈ 6 mA en pointe · ≈ 10 µA en moyenne",
      "Branché à la place de la pile, un analyseur de consommation montre la forme du courant : un plateau de quelques microampères, puis un pic de quelques milliampères pendant la mesure et l'émission, toutes les 30 secondes. C'est la moyenne qui compte : avec une dizaine de microampères, une pile de 1 000 mAh tient des années. Une seule erreur, comme une broche oubliée en entrée flottante, peut multiplier cette moyenne par dix."),
     ("The energy budget is decided here", "≈ 6 mA peak · ≈ 10 µA average",
      "Plugged in instead of the battery, a power analyser shows the shape of the current: a floor of a few microamperes, then a peak of a few milliamperes during the measurement and the transmission, every 30 seconds. The average is what counts: at about ten microamperes, a 1,000 mAh cell lasts years. One mistake, such as a pin left as a floating input, can multiply that average by ten.")),
    ("retour-au-sommeil", "par-la-radio", ["firmware-watchdog", "firmware-sleep-wakeup", "c-low-power"], ["firmware"], ["mcu-firmware", "safety-critical"],
     ("Le watchdog est nourri, la puce se rendort", "≈ 5 ms éveillée sur 30 s",
      "Avant de se rendormir, le firmware remet à zéro le watchdog, un compteur matériel qui redémarre la puce s'il n'est pas rafraîchi à temps : si une tâche se bloque un jour, l'objet repartira seul au lieu de rester muet. Puis le cœur exécute l'instruction d'attente, les horloges rapides s'arrêtent et seul le RTC continue de compter jusqu'au prochain réveil."),
     ("The watchdog is fed, the chip goes back to sleep", "≈ 5 ms awake out of 30 s",
      "Before going back to sleep, the firmware resets the watchdog, a hardware counter that restarts the chip if it is not refreshed in time: if a task ever hangs, the device will restart on its own instead of going silent. Then the core runs the wait instruction, the fast clocks stop and only the RTC keeps counting to the next wake-up.")),
    ("reception-passerelle", "passerelle-et-cloud", ["c-embedded-linux", "c-kernel-userspace", "c-device-tree"], ["os"], ["embedded-linux", "iot"],
     ("La passerelle reçoit le paquet", "≈ ms · du pilote au programme",
      "La passerelle est une petite carte sous Linux embarqué, avec un processeur ARM, de la RAM, une mémoire eMMC et une puce Bluetooth. Le device tree décrit au noyau comment cette puce est branchée ; son pilote reçoit le paquet et le remonte, à travers l'espace noyau, jusqu'au programme de la passerelle en espace utilisateur, qui reconnaît le thermostat à son adresse."),
     ("The gateway receives the packet", "≈ ms · from driver to program",
      "The gateway is a small board running embedded Linux, with an ARM processor, RAM, eMMC storage and a Bluetooth chip. The device tree tells the kernel how that chip is wired; its driver receives the packet and passes it, through kernel space, up to the gateway program in user space, which recognises the thermostat by its address.")),
    ("mqtt", "passerelle-et-cloud", ["c-mqtt", "c-tcp-ip", "distributed-iot-cloud"], ["networks", "distributed"], ["iot"],
     ("La passerelle publie en MQTT", "≈ dizaines de ms jusqu'au cloud",
      "La passerelle publie la mesure sur un sujet MQTT, par exemple maison/salon/temperature, à travers sa connexion TCP chiffrée en TLS vers un courtier MQTT dans le cloud. Le courtier la redistribue à tous ceux qui se sont abonnés à ce sujet : l'application mobile, l'historique, le chauffage."),
     ("The gateway publishes over MQTT", "≈ tens of ms to the cloud",
      "The gateway publishes the reading on an MQTT topic, for example home/living-room/temperature, over its TLS-encrypted TCP connection to an MQTT broker in the cloud. The broker passes it on to everyone subscribed to that topic: the mobile app, the history, the heating.")),
    ("jumeau-numerique", "passerelle-et-cloud", ["distributed-device-shadow", "data-timestamping", "distributed-clock-sync"], ["distributed", "data"], ["iot"],
     ("Le jumeau numérique est mis à jour", "≈ ms",
      "Côté cloud, chaque thermostat a un jumeau numérique : un document qui garde son dernier état connu, sa version de firmware et sa pile. La mesure y est rangée avec son horodatage ; comme l'horloge du thermostat dérive de quelques secondes par jour, c'est la passerelle, synchronisée par NTP, qui date les mesures."),
     ("The digital twin is updated", "≈ ms",
      "In the cloud, each thermostat has a digital twin: a document that keeps its last known state, its firmware version and its battery level. The reading is stored there with its timestamp; since the thermostat's clock drifts by a few seconds a day, the gateway, synchronised by NTP, dates the readings.")),
    ("connexion-intermittente", "passerelle-et-cloud", ["distributed-intermittent", "distributed-store-forward"], ["distributed"], ["iot"],
     ("Quand le lien tombe", "de quelques secondes à quelques heures",
      "Si la box internet redémarre, la passerelle garde les messages en file et les envoie au retour de la connexion ; si c'est la passerelle qui manque, le thermostat garde les siens dans son journal en flash. Le système est conçu pour que la connexion soit l'exception plutôt que la règle, et pour que chaque maillon tolère l'absence du suivant."),
     ("When the link drops", "from seconds to hours",
      "If the internet box restarts, the gateway keeps the messages in a queue and sends them when the connection is back; if the gateway is missing, the thermostat keeps its own in its flash log. The system is designed so that the connection is the exception rather than the rule, and each link tolerates the absence of the next.")),
    ("deploiement-progressif", "la-mise-a-jour", ["c-ota", "distributed-ota-rollout", "distributed-fleet-observability"], ["distributed"], ["iot", "embedded-security"],
     ("Une nouvelle version part vers 1 % de la flotte", "sur plusieurs jours",
      "La nuit, l'équipe publie une nouvelle version du firmware. Elle ne part pas vers tous les thermostats d'un coup : d'abord 1 % de la flotte, puis davantage si les tableaux de bord (redémarrages, autonomie, erreurs) restent bons. Une mise à jour ratée sur des milliers d'objets installés chez des gens coûte bien plus cher qu'un déploiement lent."),
     ("A new version goes to 1% of the fleet", "over several days",
      "At night the team releases a new firmware version. It does not go to every thermostat at once: first 1% of the fleet, then more if the dashboards (restarts, battery life, errors) stay good. A failed update on thousands of devices installed in people's homes costs far more than a slow rollout.")),
    ("telechargement", "la-mise-a-jour", ["firmware-ota-ab", "distributed-ab-partition", "memory-flash-wear"], ["firmware", "distributed", "memory"], ["mcu-firmware", "iot"],
     ("L'image arrive dans la partition B", "≈ minutes en BLE pour ≈ 300 ko",
      "La passerelle envoie l'image par morceaux en BLE. Le thermostat les écrit dans la deuxième moitié de sa flash, la partition B, pendant que la version actuelle continue de tourner depuis la partition A. Si la pile faiblit ou si la radio coupe, rien n'est perdu : l'ancienne version est intacte et le téléchargement reprendra."),
     ("The image lands in slot B", "≈ minutes over BLE for ≈ 300 kB",
      "The gateway sends the image in chunks over BLE. The thermostat writes them into the second half of its flash, slot B, while the current version keeps running from slot A. If the battery sags or the radio drops, nothing is lost: the old version is intact and the download will resume.")),
    ("signature", "la-mise-a-jour", ["security-signed-update", "c-secure-boot", "security-chain-of-trust", "c-root-of-trust"], ["security"], ["embedded-security"],
     ("Le bootloader vérifie la signature", "≈ dizaines de ms · ECDSA P-256",
      "Au redémarrage, le bootloader MCUboot, qui ne se met jamais à jour lui-même, calcule l'empreinte de l'image et vérifie sa signature avec la clé publique gravée dans sa propre zone protégée. Une image modifiée ou signée par quelqu'un d'autre est refusée. C'est la chaîne de confiance : chaque étape ne lance que du code vérifié par la précédente."),
     ("The bootloader checks the signature", "≈ tens of ms · ECDSA P-256",
      "On restart, the MCUboot bootloader, which never updates itself, hashes the image and checks its signature against the public key stored in its own protected area. A modified image, or one signed by someone else, is refused. This is the chain of trust: each stage only starts code checked by the one before.")),
    ("bascule-et-repli", "la-mise-a-jour", ["firmware-mcuboot", "c-bootloader", "distributed-bricking", "firmware-watchdog"], ["firmware", "distributed"], ["mcu-firmware", "embedded-security"],
     ("La bascule, avec un retour possible", "≈ secondes",
      "MCUboot échange les deux partitions et lance la nouvelle version à l'essai. Celle-ci doit confirmer d'elle-même qu'elle fonctionne, par exemple après avoir réussi une mesure et un envoi. Si elle plante et que le watchdog redémarre la puce avant cette confirmation, le bootloader remet l'ancienne version : le thermostat n'est jamais transformé en brique."),
     ("The switch, with a way back", "≈ seconds",
      "MCUboot swaps the two slots and starts the new version on trial. The new version has to confirm by itself that it works, for example after a successful measurement and send. If it crashes and the watchdog restarts the chip before that confirmation, the bootloader puts the old version back: the thermostat is never turned into a brick.")),
]

SCENARIO = (
    "Un thermostat connecté, alimenté par une pile bouton, est fixé au mur d'un salon. Toutes les 30 secondes, il se réveille, mesure la température et l'humidité, envoie une dizaine d'octets en Bluetooth Low Energy à une passerelle, puis se rendort. La passerelle publie la mesure dans le cloud. Une nuit, une nouvelle version de son firmware arrive par la radio. On suit le matériel et le logiciel qui travaillent à chaque étape.",
    "A connected thermostat powered by a coin cell hangs on a living-room wall. Every 30 seconds it wakes up, measures the temperature and the humidity, sends about ten bytes over Bluetooth Low Energy to a gateway, and goes back to sleep. The gateway publishes the reading to the cloud. One night, a new version of its firmware arrives over the radio. We follow the hardware and software at work at each step.",
)
TAKEAWAYS = [
    ("Un objet sur pile passe plus de 99,9 % de son temps à dormir : son autonomie se joue sur le courant de veille et sur la durée de chaque réveil, pas sur la vitesse du processeur.",
     "A battery device spends more than 99.9% of its time asleep: its battery life depends on the sleep current and the length of each wake-up, not on processor speed."),
    ("Le cœur fait peu de choses lui-même : périphériques, DMA et interruptions déplacent les données, et le firmware ne fait que les orchestrer.",
     "The core does little by itself: peripherals, DMA and interrupts move the data, and the firmware only orchestrates them."),
    ("Chaque maillon (capteur, radio, passerelle, cloud) doit tolérer l'absence du suivant : on garde les données en attendant plutôt que de les perdre.",
     "Every link (sensor, radio, gateway, cloud) must tolerate the absence of the next: keep the data and wait rather than lose it."),
    ("Une mise à jour à distance doit être signée, progressive et réversible, car on ne peut pas aller rebrancher un câble de débogage chez des milliers de clients.",
     "A remote update must be signed, gradual and reversible, because nobody can plug a debug cable into thousands of customers' devices."),
]

for lang, k in (("fr", 0), ("en", 1)):
    path = os.path.join(ROOT, f"src/embedded/data.{lang}.json")
    data = json.load(open(path))
    ids = {n["id"] for n in data["nodes"]}
    layers = {l["id"] for l in data["layers"]}
    specs = {s["id"] for s in data["specs"]}
    steps = []
    for sid, phase, cards, lay, roles, fr, en in STEPS:
        bad = [c for c in cards if c not in ids] + [l for l in lay if l not in layers] + [r for r in roles if r not in specs]
        assert not bad, (sid, bad)
        title, tag, body = (fr, en)[k]
        steps.append({"id": sid, "phase": phase, "title": title, "tag": tag, "body": body, "cards": cards, "layers": lay, "roles": roles})
    data["journey"] = {
        "scenario": SCENARIO[k],
        "phases": [{"id": i, "name": (f, e)[k]} for i, f, e in PHASES],
        "steps": steps,
        "takeaways": [t[k] for t in TAKEAWAYS],
    }
    with open(path, "w") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(lang, len(steps), "steps")
