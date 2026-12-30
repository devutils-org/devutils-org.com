// The roadmap of the Basys 3: its steps, in order. Steps 2, 4 to 12 follow the course of
// the fpga repository; the tour, the tools and the flash memory are added around it.

import type { Roadmap } from '../boards/roadmap.ts'

const RM = { t: ['Basys 3 reference manual', 'Manuel de référence de la Basys 3'], u: 'https://digilent.com/reference/programmable-logic/basys-3/reference-manual' } as const
const SCH = 'https://digilent.com/reference/_media/reference/programmable-logic/basys-3/basys-3-sch-public-rev-d.pdf'
const XDC = 'https://github.com/moha-bekh/fpga/blob/main/constraints/Basys-3-Master.xdc'
const amd = (s: string) => `https://docs.amd.com/r/en-US/${s}`
const pdf = (s: string) => `https://docs.amd.com/v/u/en-US/${s}`

export const roadmap: Roadmap = {
  repo: 'https://github.com/moha-bekh/fpga',
  intro: [
    'Thirteen steps, from a board still in its box to a dialogue with another board. An FPGA runs no program: what is loaded is a configuration, the bitstream, which wires a circuit inside the chip. “Bare metal” therefore means writing the circuit, the constraints and every build command oneself, with no Vivado project and no ready-made block. Take the steps in order: each one uses the previous one. The page gives the goal, the clues and the way to check; the Verilog is for the reader to write.',
    'Treize étapes, de la carte encore dans sa boîte au dialogue avec une autre carte. Un FPGA n’exécute pas de programme : ce qu’on charge est une configuration, le bitstream, qui branche un circuit dans la puce. « Bare metal » veut donc dire écrire soi-même le circuit, les contraintes et chaque commande du build, sans projet Vivado ni bloc tout fait. Les étapes se suivent dans l’ordre : chacune se sert de la précédente. La page donne le but, les indices et la façon de vérifier ; le Verilog reste à écrire.',
  ],
  needs: [
    ['A Basys 3 board. The revision is printed on it; the resistor values given here come from the revision D schematic.', 'Une carte Basys 3. La révision est écrite dessus ; les valeurs de résistances données ici viennent du schéma de la révision D.'],
    ['A USB to micro-USB cable that carries data. A cable sold for charging may have only the two power wires.', 'Un câble USB vers micro-USB qui transporte les données. Un câble vendu pour la charge peut n’avoir que les deux fils du courant.'],
    ['For the last UART step: three male-to-female wires (a male tip fits a Pmod hole) and a Nucleo board, which also works at 3.3 V.', 'Pour la dernière étape d’UART : trois fils mâle-femelle (le côté mâle entre dans un trou Pmod) et une carte Nucleo, elle aussi en 3,3 V.'],
    ['A multimeter is optional. It helps to see the 3.3 V and the levels, if the probes do not slip between two pins.', 'Un multimètre est facultatif. Il aide à voir les 3,3 V et les niveaux, à condition que les pointes ne glissent pas entre deux broches.'],
  ],
  tools: [
    ['Simulation works everywhere. macOS: `brew install icarus-verilog surfer`. Debian or Ubuntu: `sudo apt install iverilog gtkwave`. Surfer and GTKWave do the same job, drawing signals over time; GTKWave is no longer in Homebrew.', 'La simulation marche partout. macOS : `brew install icarus-verilog surfer`. Debian ou Ubuntu : `sudo apt install iverilog gtkwave`. Surfer et GTKWave font le même travail, dessiner les signaux dans le temps ; GTKWave n’est plus dans Homebrew.'],
    ['Loading works everywhere too. macOS: `brew install openfpgaloader picocom`. Debian or Ubuntu: `sudo apt install openfpgaloader picocom`. Linux also needs a udev rule to open the board without being root: see the install page of openFPGALoader.', 'Le chargement aussi. macOS : `brew install openfpgaloader picocom`. Debian ou Ubuntu : `sudo apt install openfpgaloader picocom`. Linux demande en plus une règle udev pour ouvrir la carte sans être root : voir la page d’installation d’openFPGALoader.'],
    ['Vivado, AMD’s official tool, does not exist on macOS. It runs on Windows and Linux only, on x86-64 processors. The course uses version 2025.2. Since 2026.1 the licences come in tiers; AMD’s documentation says that the lowest one, Basic, covers every Artix-7 and works on Linux and Windows. Check the terms before installing.', 'Vivado, l’outil officiel d’AMD, n’existe pas sur macOS. Il tourne seulement sous Windows et Linux, sur un processeur x86-64. Le cours utilise la version 2025.2. Depuis 2026.1, les licences sont rangées en niveaux ; la documentation d’AMD dit que le plus bas, Basic, couvre tous les Artix-7 et fonctionne sous Linux comme sous Windows. Vérifier les conditions avant d’installer.'],
    ['On a Mac, two ways. Simulate and load on the Mac, and run Vivado on a PC, reached over `ssh` for instance: the `.bit` file is copied back. Or use the open tools described next. An Apple Silicon Mac does not have the processor Vivado needs, and a virtual machine that imitates one is outside what AMD supports.', 'Sur un Mac, deux chemins. Simuler et charger sur le Mac, et lancer Vivado sur un PC, joint par `ssh` par exemple : on recopie ensuite le fichier `.bit`. Ou prendre les outils libres décrits à la ligne suivante. Un Mac Apple Silicon n’a pas le processeur que Vivado demande, et une machine virtuelle qui l’imite sort de ce qu’AMD prend en charge.'],
    ['The open flow, seen in December 2026: Yosys does the synthesis, `nextpnr-xilinx` places and routes, two small tools write the bitstream. The openXC7 project publishes them ready to use for Linux x86-64, Apple Silicon Macs and Windows, and names the Basys 3 among the boards that work. Its description of the chip was rebuilt by observation: AMD does not guarantee it, and Vivado stays the reference for timing. The older `openXC7/nextpnr-xilinx` repository is archived; the work goes on in `openXC7/nextpnr`.', 'La chaîne libre, vue en décembre 2026 : Yosys fait la synthèse, `nextpnr-xilinx` place et route, deux petits outils écrivent le bitstream. Le projet openXC7 les publie prêts à l’emploi pour Linux x86-64, les Mac Apple Silicon et Windows, et cite la Basys 3 parmi les cartes qui marchent. Sa description de la puce a été reconstituée par observation : AMD ne la garantit pas, et Vivado reste la référence pour le timing. L’ancien dépôt `openXC7/nextpnr-xilinx` est archivé ; le travail continue dans `openXC7/nextpnr`.'],
  ],
  steps: [
    {
      id: 'tour', name: ['Tour of the board', 'Le tour de la carte'],
      goal: ['The board is powered, every large part has a name, and LD20 is lit.', 'La carte est sous tension, chaque grosse pièce a un nom, et LD20 est allumée.'],
      why: ['Nothing to write yet. Knowing where the current comes in and what must not be touched avoids the only mistakes that cannot be undone. This step is added to the course.', 'Rien à écrire pour l’instant. Savoir par où entre le courant et ce qu’il ne faut pas toucher évite les seules erreurs qu’on ne peut pas effacer. Cette étape est ajoutée au cours.'],
      learn: ['bare-metal:voltage-current', 'bare-metal:logic-levels'],
      parts: ['power-input', 'regulators', 'fpga-chip', 'mode-jumper', 'prog-done', 'pmod'],
      todo: [
        ['Lay the board on a bare table, away from metal, with the switches towards the reader. Read the revision printed on it.', 'Poser la carte sur une table nue, loin de tout métal, les switchs vers soi. Lire la révision écrite dessus.'],
        ['Find `J4`, `JP2`, `SW16`, `JP1`, the PROG button, the FPGA and the four Pmod connectors.', 'Trouver `J4`, `JP2`, `SW16`, `JP1`, le bouton PROG, le FPGA et les quatre connecteurs Pmod.'],
        ['Check that the cap on `JP2` is on USB and the one on `JP1` on QSPI, with the switch `SW16` on OFF. Plug in the cable, then switch on.', 'Vérifier que le capuchon de `JP2` est sur USB et celui de `JP1` sur QSPI, l’interrupteur `SW16` sur OFF. Brancher le câble, puis allumer.'],
        ['If the board is new, raise the switches one by one and watch the LEDs above them. Then press PROG and watch LD19.', 'Si la carte est neuve, lever les switchs un par un et regarder les LED au-dessus. Appuyer ensuite sur PROG et observer LD19.'],
      ],
      check: [
        ['LD20, in the top left corner, stays lit.', 'LD20, dans le coin en haut à gauche, reste allumée.'],
        ['On a new board, the factory demonstration runs: LD19 is lit, the display counts, each LED follows its switch.', 'Sur une carte neuve, la démonstration d’usine tourne : LD19 est allumée, l’afficheur compte, chaque LED suit son switch.'],
        ['During the press on PROG, LD19 goes out, then lights up again.', 'Pendant l’appui sur PROG, LD19 s’éteint, puis se rallume.'],
      ],
      traps: [
        ['The large USB socket is not for the computer. The right one is the small one, marked PROG.', 'La grande prise USB n’est pas pour l’ordinateur. La bonne est la petite, marquée PROG.'],
        ['With `JP2` on EXT and nothing on `J6`, the board stays dark even with the cable in.', 'Avec `JP2` sur EXT et rien sur `J6`, la carte reste éteinte même câble branché.'],
        ['LD19 dark on a second-hand board is not a fault: the flash memory may be empty, or `JP1` on JTAG.', 'LD19 éteinte sur une carte d’occasion n’est pas une panne : la mémoire flash peut être vide, ou `JP1` sur JTAG.'],
      ],
      docs: [
        { t: ['Basys 3 reference manual: figure 1, then chapters 1 (power) and 10 (self-test)', 'Manuel de la Basys 3 : figure 1, puis chapitres 1 (alimentation) et 10 (auto-test)'], u: RM.u },
      ],
    },
    {
      id: 'pin-led', name: ['Pin, voltage and LED', 'Broche, tension et LED'],
      goal: ['On paper: the path of the current from pin `U16` to GND when LD0 is lit, with its value.', 'Sur le papier : le chemin du courant de la broche `U16` à GND quand LD0 est allumée, avec sa valeur.'],
      why: ['A line of Verilog will put a 1 on a pin. One must know beforehand what that 1 does on the board. It is the first step of the course, with no Verilog.', 'Une ligne de Verilog mettra un 1 sur une broche. Il faut savoir avant ce que ce 1 provoque sur la carte. C’est la première étape du cours, sans Verilog.'],
      learn: ['bare-metal:resistance-ohm', 'bare-metal:led-resistor', 'bare-metal:breadboard-wiring', 'bare-metal:multimeter', 'embedded:c-schematic'],
      parts: ['leds', 'switches', 'io-bank'],
      todo: [
        ['In the manual, find LD0 and SW0 and the names of their pins. Check them on the board: they are printed beside each part.', 'Dans le manuel, trouver LD0 et SW0 et le nom de leurs broches. Vérifier sur la carte : ils sont imprimés à côté de chaque pièce.'],
        ['In the schematic, follow the line `LED0` as far as GND and name each part it goes through.', 'Dans le schéma, suivre la ligne `LED0` jusqu’à GND et nommer chaque pièce traversée.'],
        ['Deduce which level lights the LED, then compute the current, assuming about 2 V across the LED.', 'En déduire le niveau qui allume la LED, puis calculer le courant, en supposant environ 2 V aux bornes de la LED.'],
        ['Do the same for `SW0`: which voltage reaches the pin, up and down, and what the 10 kΩ resistor is for.', 'Faire de même pour `SW0` : quelle tension arrive à la broche, levé et baissé, et à quoi sert la résistance de 10 kΩ.'],
      ],
      check: [
        ['The three sources agree on the pins: manual, board and constraints file.', 'Les trois sources donnent les mêmes broches : manuel, carte et fichier de contraintes.'],
        ['The computed current is a few milliamps, below the 12 mA of a pin’s default setting.', 'Le courant calculé vaut quelques milliampères, sous les 12 mA du réglage d’origine d’une broche.'],
      ],
      traps: [
        ['Mixing up the number of the LED and the name of the pin: LD0 is on `U16`, and `U0` does not exist.', 'Confondre le numéro de la LED et le nom de la broche : LD0 est sur `U16`, et `U0` n’existe pas.'],
        ['Taking the display for sixteen more LEDs: it works the other way round, with 0s.', 'Prendre l’afficheur pour des LED de plus : il fonctionne à l’envers, avec des 0.'],
      ],
      docs: [
        { t: ['Basys 3 reference manual: chapter 8, “Basic I/O”, figure 16', 'Manuel de la Basys 3 : chapitre 8, « Basic I/O », figure 16'], u: RM.u },
        { t: ['Revision D schematic: sheet 1 for the switches, sheet 2 for the LEDs', 'Schéma de la révision D : feuille 1 pour les switchs, feuille 2 pour les LED'], u: SCH },
        { t: ['DS181: table 8, line `LVCMOS33`, for the voltages read as 0 and as 1', 'DS181 : tableau 8, ligne `LVCMOS33`, pour les tensions lues comme 0 et comme 1'], u: pdf('ds181_Artix_7_Data_Sheet') },
      ],
    },
    {
      id: 'setup', name: ['The tools, and a first hello', 'Les outils, et un premier bonjour'],
      goal: ['From the terminal, the computer reads the number engraved in the FPGA.', 'Depuis le terminal, l’ordinateur lit le numéro gravé dans le FPGA.'],
      why: ['Checking the cable, the rights and the loader now avoids looking for a Verilog mistake that does not exist. This step is added to the course.', 'Vérifier maintenant le câble, les droits et l’outil de chargement évite de chercher plus tard une erreur de Verilog qui n’existe pas. Cette étape est ajoutée au cours.'],
      learn: ['bare-metal:terminal-tools', 'bare-metal:bits-hex', 'bare-metal:circuit-not-program', 'embedded:chip-design-vendor-tools', 'embedded:chip-design-open-fpga'],
      parts: ['usb-bridge', 'bitstream', 'config-memory'],
      todo: [
        ['Install the simulator, the signal viewer and the loader. Ask each one for its version.', 'Installer le simulateur, le visualiseur de signaux et l’outil de chargement. Demander à chacun sa version.'],
        ['Choose the way to build: Vivado on Windows or Linux, or the open flow. Check that its command answers in a terminal: `vivado -version` or `nextpnr-xilinx --version`.', 'Choisir la façon de fabriquer : Vivado sous Windows ou Linux, ou la chaîne libre. Vérifier que sa commande répond dans un terminal : `vivado -version` ou `nextpnr-xilinx --version`.'],
        ['Board on, run `openFPGALoader -b basys3 --detect` and note the `idcode`.', 'Carte allumée, lancer `openFPGALoader -b basys3 --detect` et noter l’`idcode`.'],
        ['Look for this number in the configuration guide and work out which hexadecimal digits belong to the model.', 'Chercher ce numéro dans le guide de configuration et trouver quels chiffres hexadécimaux désignent le modèle.'],
      ],
      check: [
        ['The number ends with `362d093`. The first digit is the version of the chip and may differ.', 'Le numéro finit par `362d093`. Le premier chiffre est la version de la puce et peut changer.'],
        ['With the board switched off, the same command fails: it was really the chip that answered.', 'Carte éteinte, la même commande échoue : c’était bien la puce qui répondait.'],
      ],
      traps: [
        ['Nothing is found: first change the cable, then check `SW16`. On Linux, also check the udev rule.', 'Rien n’est trouvé : changer d’abord de câble, puis vérifier `SW16`. Sous Linux, vérifier aussi la règle udev.'],
        ['Vivado left open on the board keeps the USB link for itself.', 'Un Vivado resté ouvert sur la carte garde la liaison USB pour lui.'],
        ['The option `-f` of openFPGALoader writes to the flash memory. It has no place before the last step.', 'L’option `-f` d’openFPGALoader écrit dans la mémoire flash. Elle n’a rien à faire ici avant la dernière étape.'],
      ],
      docs: [
        { t: ['openFPGALoader: “First steps”, “Installing” and “Troubleshooting”', 'openFPGALoader : « First steps », « Installing » et « Troubleshooting »'], u: 'https://trabucayre.github.io/openFPGALoader/guide/first-steps.html' },
        { t: ['UG470: table 1-1, column “JTAG/Device IDCODE”', 'UG470 : tableau 1-1, colonne « JTAG/Device IDCODE »'], u: pdf('ug470_7Series_Config') },
        { t: ['UG973: “Supported Operating Systems” and “Device Availability by Subscription Tier”', 'UG973 : « Supported Operating Systems » et « Device Availability by Subscription Tier »'], u: amd('ug973-vivado-release-notes-install-license') },
        { t: ['openXC7: installing the ready-made package', 'openXC7 : installer le paquet prêt à l’emploi'], u: 'https://github.com/openXC7/distribution' },
      ],
    },
    {
      id: 'wire', name: ['First circuit: a wire', 'Premier circuit : un fil'],
      goal: ['LD0 follows SW0, with a circuit written, built and loaded without opening the Vivado window.', 'LD0 suit SW0, avec un circuit écrit, fabriqué et chargé sans ouvrir la fenêtre de Vivado.'],
      why: ['The smallest possible circuit leaves all the attention for the path: synthesis, placement, routing, bitstream, loading. This path will not change again.', 'Le plus petit circuit possible laisse toute l’attention au chemin : synthèse, placement, routage, bitstream, chargement. Ce chemin ne changera plus.'],
      learn: ['bare-metal:truth-table-gates', 'bare-metal:lut', 'bare-metal:verilog-minimum', 'bare-metal:constraints', 'bare-metal:synthesis-bitstream'],
      parts: ['bitstream', 'config-memory', 'io-buffer', 'io-bank', 'routing', 'prog-done'],
      todo: [
        ['Write a module with one input and one output, joined by a wire. Before going on, say which hardware it will produce.', 'Écrire un module avec une entrée et une sortie, reliées par un fil. Avant de continuer, dire quel matériel il va produire.'],
        ['From the constraints file of the repository, copy only the lines of the two ports used, uncomment them and give them the names of the module. Keep the lines about the configuration voltage.', 'Dans le fichier de contraintes du dépôt, copier seulement les lignes des deux ports utilisés, les décommenter et leur donner les noms du module. Garder les lignes sur la tension de configuration.'],
        ['Write a Tcl script with one command per stage. The names to look up: `read_verilog`, `read_xdc`, `synth_design`, `opt_design`, `place_design`, `route_design`, `write_bitstream`. Run it with `vivado -mode batch -source`.', 'Écrire un script Tcl avec une commande par étape. Les noms à chercher : `read_verilog`, `read_xdc`, `synth_design`, `opt_design`, `place_design`, `route_design`, `write_bitstream`. Le lancer avec `vivado -mode batch -source`.'],
        ['After synthesis, ask for a utilisation report. Compare it with the prediction: how many LUTs, how many buffers.', 'Après la synthèse, demander un rapport d’utilisation. Le comparer à la prédiction : combien de LUT, combien de tampons.'],
        ['Load into volatile memory, without the `-f` option.', 'Charger en mémoire volatile, sans l’option `-f`.'],
      ],
      check: [
        ['LD19 lights up, then LD0 follows SW0 and the other LEDs no longer follow their switches.', 'LD19 s’allume, puis LD0 suit SW0 et les autres LED ne suivent plus leurs switchs.'],
        ['The utilisation report shows no LUT and no flip-flop: a wire is not a computation.', 'Le rapport d’utilisation ne montre ni LUT ni bascule : un fil n’est pas un calcul.'],
        ['After a power cut, the circuit is gone. This is expected.', 'Après une coupure de courant, le circuit a disparu. C’est normal.'],
      ],
      traps: [
        ['A port without a pin or without `IOSTANDARD` stops `write_bitstream`. Fix the constraint, do not lower the severity of the error.', 'Un port sans broche ou sans `IOSTANDARD` arrête `write_bitstream`. Corriger la contrainte, ne pas abaisser la gravité de l’erreur.'],
        ['Verilog and XDC names must match to the letter. A mismatch is often only a warning in the middle of the log.', 'Les noms du Verilog et du XDC doivent être identiques à la lettre près. Un écart n’est souvent qu’un avertissement au milieu du journal.'],
        ['The full part name is `xc7a35tcpg236-1`. Another package compiles, then refuses the pins.', 'Le nom complet de la puce est `xc7a35tcpg236-1`. Un autre boîtier compile, puis refuse les broches.'],
        ['Making `V17` an output by mistake sets it against the switch. The 10 kΩ resistor saves the pin here; not every pin has one.', 'Mettre `V17` en sortie par erreur l’oppose au switch. Ici la résistance de 10 kΩ sauve la broche ; toutes n’en ont pas.'],
      ],
      docs: [
        { t: ['Constraints file of the board, in the repository', 'Fichier de contraintes de la carte, dans le dépôt'], u: XDC },
        { t: ['UG892: “Using Non-Project Mode”', 'UG892 : « Using Non-Project Mode »'], u: amd('ug892-vivado-design-flows-overview') },
        { t: ['UG835: one page per Tcl command', 'UG835 : une page par commande Tcl'], u: amd('ug835-vivado-tcl-commands') },
        { t: ['UG903: “I/O Constraints”', 'UG903 : « I/O Constraints »'], u: amd('ug903-vivado-using-constraints') },
      ],
    },
    {
      id: 'logic', name: ['Combining switches, and simulating', 'Combiner des switchs, et simuler'],
      goal: ['The same truth table three times: on paper, in simulation, on the board.', 'La même table de vérité trois fois : sur le papier, en simulation, sur la carte.'],
      why: ['Building takes minutes, simulating takes less than a second. And only simulation shows the signals inside the circuit.', 'Fabriquer prend des minutes, simuler moins d’une seconde. Et seule la simulation montre les signaux à l’intérieur du circuit.'],
      learn: ['bare-metal:testbench', 'embedded:logic-waveforms', 'embedded:logic-latch-inference'],
      parts: ['lut6', 'slice', 'switches'],
      todo: [
        ['Choose a rule for three or four switches, such as “an odd number of switches is up”. Write its whole truth table first.', 'Choisir une règle sur trois ou quatre switchs, comme « un nombre impair de switchs est levé ». Écrire d’abord toute sa table de vérité.'],
        ['Write the module, then a testbench that goes through all the cases and compares each answer with the expected one.', 'Écrire le module, puis un testbench qui parcourt tous les cas et compare chaque réponse à celle attendue.'],
        ['Predict the waveform, run `iverilog` then `vvp`, and open the signals in the viewer.', 'Prédire le chronogramme, lancer `iverilog` puis `vvp`, et ouvrir les signaux dans le visualiseur.'],
        ['Build, load, and go through the table again with the real switches.', 'Fabriquer, charger, et refaire la table avec les vrais switchs.'],
      ],
      check: [
        ['The testbench says by itself whether all is right, with no waveform to read.', 'Le testbench dit seul si tout est juste, sans chronogramme à lire.'],
        ['A mistake introduced on purpose is caught.', 'Une erreur glissée exprès est attrapée.'],
        ['Up to six inputs, the report shows a single LUT.', 'Jusqu’à six entrées, le rapport montre une seule LUT.'],
      ],
      traps: [
        ['An `if` with no `else`, or an incomplete `case`, makes a latch. Search the synthesis log for the word “latch”.', 'Un `if` sans `else`, ou un `case` incomplet, fabrique un latch. Chercher le mot « latch » dans le journal de synthèse.'],
        ['An `x` in simulation is an unknown value, often a signal that nothing drives. On the board it will be a 0 or a 1, with no warning.', 'Un `x` en simulation est une valeur inconnue, souvent un signal que rien ne commande. Sur la carte ce sera un 0 ou un 1, sans prévenir.'],
        ['Delays written with `#` exist only in simulation.', 'Les délais écrits avec `#` n’existent qu’en simulation.'],
      ],
      docs: [
        { t: ['Icarus Verilog: “Getting Started With Icarus Verilog”', 'Icarus Verilog : « Getting Started With Icarus Verilog »'], u: 'https://steveicarus.github.io/iverilog/usage/getting_started.html' },
        { t: ['UG474: “Look-Up Table (LUT)”', 'UG474 : « Look-Up Table (LUT) »'], u: amd('ug474_7Series_CLB') },
        { t: ['UG901: combinational logic and latches, in the coding examples', 'UG901 : logique combinatoire et latchs, dans les exemples de code'], u: amd('ug901-vivado-synthesis') },
      ],
    },
    {
      id: 'counter', name: ['Clock and counter', 'Horloge et compteur'],
      goal: ['LD0 blinks at a chosen pace, and the timing report shows a positive margin.', 'LD0 clignote à une cadence choisie, et le rapport de timing montre une marge positive.'],
      why: ['Until now the circuit had no memory. With the flip-flop, time enters the circuit, and with it a new question: does the answer arrive soon enough?', 'Jusqu’ici, le circuit n’avait pas de mémoire. Avec la bascule, le temps entre dans le circuit, et avec lui une question nouvelle : la réponse arrive-t-elle assez tôt ?'],
      learn: ['bare-metal:clock-frequency', 'bare-metal:flip-flop', 'bare-metal:counter-divider', 'bare-metal:timing-slack', 'embedded:logic-blocking-nonblocking'],
      parts: ['oscillator', 'flip-flops', 'clock-buffer', 'carry-chain'],
      todo: [
        ['Compute the period of 100 MHz, then the number of periods in one blink. Deduce the width of the counter.', 'Calculer la période de 100 MHz, puis le nombre de périodes dans un clignotement. En déduire la largeur du compteur.'],
        ['Make the limit a parameter of the module, so that the simulation uses a tiny one.', 'Faire de la limite un paramètre du module, pour que la simulation en utilise une toute petite.'],
        ['Add the two clock lines of the constraints file: the pin, and the period.', 'Ajouter les deux lignes d’horloge du fichier de contraintes : la broche, et la période.'],
        ['After routing, ask for the timing summary. Find the worst path and say which bits it joins.', 'Après le routage, demander le résumé de timing. Trouver le pire chemin et dire quels bits il relie.'],
      ],
      check: [
        ['Over thirty seconds, the number of blinks matches the computation.', 'Sur trente secondes, le nombre de clignotements correspond au calcul.'],
        ['The report says that all constraints are met, and its worst margin (WNS) is positive.', 'Le rapport dit que toutes les contraintes sont tenues, et sa pire marge (WNS) est positive.'],
        ['The number of flip-flops equals the width of the counter plus the bits kept elsewhere.', 'Le nombre de bascules est égal à la largeur du compteur plus les bits gardés ailleurs.'],
      ],
      traps: [
        ['With no `create_clock`, the report has nothing to check and seems perfect. Look at the list of unconstrained paths.', 'Sans `create_clock`, le rapport n’a rien à vérifier et semble parfait. Regarder la liste des chemins sans contrainte.'],
        ['A counter one bit too narrow never reaches its limit: the LED stays still.', 'Un compteur trop étroit d’un bit n’atteint jamais sa limite : la LED ne bouge pas.'],
        ['Counting from 0 to N makes N + 1 periods, not N.', 'Compter de 0 à N fait N + 1 périodes, pas N.'],
        ['Using a bit of the counter as the clock of another block: prefer a one-beat signal that says “now”.', 'Utiliser un bit du compteur comme horloge d’un autre bloc : préférer un signal d’un seul battement qui dit « maintenant ».'],
      ],
      docs: [
        { t: ['UG903: “Primary Clocks”', 'UG903 : « Primary Clocks »'], u: amd('ug903-vivado-using-constraints') },
        { t: ['UG906: “Report Timing Summary”', 'UG906 : « Report Timing Summary »'], u: amd('ug906-vivado-design-analysis') },
        { t: ['UG472: “Global Clock Buffers”', 'UG472 : « Global Clock Buffers »'], u: pdf('ug472_7Series_Clocking') },
      ],
    },
    {
      id: 'build', name: ['One’s own build program', 'Son propre programme de build'],
      goal: ['A single command, written in C, simulates, builds and loads, and stops at the first error.', 'Une seule commande, écrite en C, simule, fabrique et charge, et s’arrête à la première erreur.'],
      why: ['Five commands retyped at each try end up in the wrong order. Writing the tool shows what each file depends on. It is also the only C of this path: it runs on the computer, never in the FPGA.', 'Cinq commandes retapées à chaque essai finissent dans le mauvais ordre. Écrire l’outil montre de quoi dépend chaque fichier. C’est aussi le seul C de ce parcours : il tourne sur l’ordinateur, jamais dans le FPGA.'],
      learn: ['bare-metal:c-minimum', 'bare-metal:microcontroller', 'bare-metal:cross-compilation', 'bare-metal:build-program'],
      parts: ['bitstream', 'usb-bridge'],
      todo: [
        ['Draw the files as boxes and the commands as arrows, from the Verilog to the board.', 'Dessiner les fichiers en cases et les commandes en flèches, du Verilog à la carte.'],
        ['Write a program that starts one command and returns its result, then chain them.', 'Écrire un programme qui lance une commande et rend son résultat, puis les enchaîner.'],
        ['Compare the dates of the files, so as not to rebuild what has not changed.', 'Comparer les dates des fichiers, pour ne pas refaire ce qui n’a pas changé.'],
        ['Refuse to load if the simulation failed or if the timing margin is negative.', 'Refuser de charger si la simulation a échoué ou si la marge de timing est négative.'],
      ],
      check: [
        ['A Verilog mistake stops everything before Vivado starts.', 'Une erreur de Verilog arrête tout avant le lancement de Vivado.'],
        ['Run twice in a row, the second time rebuilds nothing.', 'Lancé deux fois de suite, le second passage ne refait rien.'],
        ['Only `build/` receives generated files, and git ignores it.', 'Seul `build/` reçoit des fichiers générés, et git l’ignore.'],
      ],
      traps: [
        ['By default `vvp` ends with success even if the testbench printed “error”: the testbench must end with `$fatal` for the failure to be seen.', 'Par défaut, `vvp` se termine en succès même si le testbench a affiché « erreur » : il doit finir par `$fatal` pour que l’échec se voie.'],
        ['`write_bitstream` does not stop on a negative margin: the script must read it and decide.', '`write_bitstream` ne s’arrête pas sur une marge négative : le script doit la lire et décider.'],
        ['The constraints file is a source like any other: changing it must rebuild.', 'Le fichier de contraintes est une source comme une autre : le modifier doit relancer la fabrication.'],
      ],
      docs: [
        { t: ['UG894: Tcl scripts and error handling', 'UG894 : scripts Tcl et gestion des erreurs'], u: amd('ug894-vivado-tcl-scripting') },
        { t: ['UG835: `get_timing_paths` and `get_property`', 'UG835 : `get_timing_paths` et `get_property`'], u: amd('ug835-vivado-tcl-commands') },
        { t: ['openFPGALoader: loading a Xilinx chip', 'openFPGALoader : charger une puce Xilinx'], u: 'https://trabucayre.github.io/openFPGALoader/vendors/xilinx.html' },
      ],
    },
    {
      id: 'button', name: ['Button, synchronising and bounce', 'Bouton, synchronisation et rebond'],
      goal: ['One press adds exactly one to a number shown in binary on the LEDs.', 'Un appui ajoute exactement un à un nombre affiché en binaire sur les LED.'],
      why: ['The finger does not know the clock. This is the first signal that may change at the worst moment, and the first one that lies: a single press gives several edges.', 'Le doigt ne connaît pas l’horloge. C’est le premier signal qui peut changer au pire moment, et le premier qui ment : un seul appui donne plusieurs fronts.'],
      learn: ['bare-metal:pull-up', 'bare-metal:metastability', 'bare-metal:contact-bounce', 'embedded:logic-two-ff-sync'],
      parts: ['buttons', 'flip-flops', 'leds'],
      todo: [
        ['In the schematic, find the level of the centre button at rest and when pressed.', 'Dans le schéma, trouver le niveau du bouton central au repos et appuyé.'],
        ['First count the raw edges, with no filter, and press ten times. Note the number obtained.', 'Compter d’abord les fronts bruts, sans filtre, et appuyer dix fois. Noter le nombre obtenu.'],
        ['Add the synchroniser, then detect a single beat at the moment of the press.', 'Ajouter le synchroniseur, puis détecter un seul battement au moment de l’appui.'],
        ['Accept a change only if the level has stayed the same for a few milliseconds. Compute how many beats that makes.', 'N’accepter un changement que si le niveau est resté le même quelques millisecondes. Calculer combien de battements cela fait.'],
        ['In the testbench, imitate a bouncing button.', 'Dans le testbench, imiter un bouton qui rebondit.'],
      ],
      check: [
        ['Ten presses, slow or fast, add ten.', 'Dix appuis, lents ou rapides, ajoutent dix.'],
        ['Holding the button down adds only one.', 'Garder le doigt appuyé n’ajoute qu’un.'],
        ['The testbench with bounces passes.', 'Le testbench avec rebonds passe.'],
      ],
      traps: [
        ['Synchronising does not remove bounces, and filtering does not synchronise. Both are needed, in this order.', 'Synchroniser n’enlève pas les rebonds, et filtrer ne synchronise pas. Il faut les deux, dans cet ordre.'],
        ['Reading the raw button in two places: each may see a different value. Only the synchronised signal goes further.', 'Lire le bouton brut à deux endroits : chacun peut voir une valeur différente. Seul le signal synchronisé va plus loin.'],
        ['Simulation never shows metastability. A circuit without a synchroniser passes the tests and fails from time to time on the board.', 'La simulation ne montre jamais la métastabilité. Un circuit sans synchroniseur passe les tests et échoue de temps en temps sur la carte.'],
      ],
      docs: [
        { t: ['Revision D schematic: sheet 1, buttons BTNL to BTNC', 'Schéma de la révision D : feuille 1, boutons BTNL à BTNC'], u: SCH },
        { t: ['UG949: clock domain crossing and synchronisers', 'UG949 : passage entre horloges et synchroniseurs'], u: amd('ug949-vivado-design-methodology') },
        { t: ['UG901: the `ASYNC_REG` attribute', 'UG901 : l’attribut `ASYNC_REG`'], u: amd('ug901-vivado-synthesis') },
      ],
    },
    {
      id: 'display', name: ['The display, one digit at a time', 'L’afficheur, un chiffre à la fois'],
      goal: ['Four different digits appear, steady and equally bright.', 'Quatre chiffres différents apparaissent, stables et de même luminosité.'],
      why: ['Twelve pins drive thirty-two LEDs, because they go too fast for the eye. The counter of step 6 becomes a conductor.', 'Douze broches commandent trente-deux LED, parce qu’elles vont trop vite pour l’œil. Le compteur de l’étape 6 devient chef d’orchestre.'],
      learn: ['bare-metal:display-multiplexing', 'embedded:circuits-transistor-switch'],
      parts: ['seven-segment', 'carry-chain', 'lut6'],
      todo: [
        ['In the schematic, find why the anode pins are active at 0 although the anode itself needs 3.3 V.', 'Dans le schéma, trouver pourquoi les broches d’anode sont actives à 0 alors que l’anode, elle, a besoin de 3,3 V.'],
        ['Light a single digit, always the same, and make the segment table: which bars for each number.', 'Allumer un seul chiffre, toujours le même, et faire la table des segments : quelles barres pour chaque nombre.'],
        ['Choose a time per digit within the range given by the manual, then go round the four.', 'Choisir un temps par chiffre dans la plage donnée par le manuel, puis faire le tour des quatre.'],
        ['Slow the round down until it flickers, then find the limit for one’s own eye.', 'Ralentir le tour jusqu’à voir clignoter, puis trouver la limite de son propre œil.'],
      ],
      check: [
        ['In simulation, exactly one anode is at 0 at any moment.', 'En simulation, une seule anode est à 0 à chaque instant.'],
        ['The display shows the value set by the switches, with the units on the right.', 'L’afficheur montre la valeur donnée par les switchs, les unités à droite.'],
      ],
      traps: [
        ['Everything is inverted: a 1 on a segment turns it off. An “8” seen as a blank is the sign of it.', 'Tout est inversé : un 1 sur un segment l’éteint. Un « 8 » qui apparaît vide en est le signe.'],
        ['Changing the anode and the segments at different beats leaves a ghost of one digit on the next.', 'Changer l’anode et les segments à des battements différents laisse un fantôme d’un chiffre sur le suivant.'],
        ['Leaving the dot `DP` without a value: it is a segment like the others.', 'Laisser le point `DP` sans valeur : c’est un segment comme les autres.'],
      ],
      docs: [
        { t: ['Basys 3 reference manual: chapter 8.1, figures 18 and 19', 'Manuel de la Basys 3 : chapitre 8.1, figures 18 et 19'], u: RM.u },
        { t: ['Revision D schematic: sheet 2, transistors Q1 and Q2', 'Schéma de la révision D : feuille 2, transistors Q1 et Q2'], u: SCH },
      ],
    },
    {
      id: 'fsm', name: ['A state machine', 'Une machine à états'],
      goal: ['A small device with three or four behaviours, such as a stopwatch: stopped, running, paused.', 'Un petit appareil à trois ou quatre comportements, comme un chronomètre : arrêté, en marche, en pause.'],
      why: ['Everything so far did the same thing all the time. A state machine lets a circuit do things in order, as the UART will require.', 'Tout ce qui précède faisait la même chose en permanence. Une machine à états permet à un circuit de faire des choses dans l’ordre, ce que l’UART va demander.'],
      learn: ['bare-metal:state-machine', 'embedded:logic-fsm-encoding', 'embedded:logic-reset-strategy'],
      parts: ['flip-flops', 'lut6', 'seven-segment', 'buttons'],
      todo: [
        ['Draw one bubble per state and one arrow per event. Say what the display shows in each.', 'Dessiner une bulle par état et une flèche par événement. Dire ce que montre l’afficheur dans chacun.'],
        ['Separate the state, held in flip-flops, from the choice of the next one, which is only logic.', 'Séparer l’état, gardé dans des bascules, du choix du suivant, qui n’est que de la logique.'],
        ['Plan a starting state and what brings the machine back to it.', 'Prévoir un état de départ et ce qui y ramène la machine.'],
        ['In the testbench, go through every arrow of the drawing at least once.', 'Dans le testbench, parcourir chaque flèche du dessin au moins une fois.'],
      ],
      check: [
        ['Every arrow has been seen in simulation, then with a finger on the board.', 'Chaque flèche a été vue en simulation, puis au doigt sur la carte.'],
        ['The synthesis log says it recognised a state machine and lists its codes.', 'Le journal de synthèse dit avoir reconnu une machine à états et liste ses codes.'],
      ],
      traps: [
        ['Forgetting the case where nothing happens: the state must be told to stay the same.', 'Oublier le cas où rien ne se passe : il faut dire à l’état de rester le même.'],
        ['Expecting PROG to restart the machine: it empties the whole chip.', 'Compter sur PROG pour redémarrer la machine : il vide toute la puce.'],
        ['Using the press as it comes: the machine crosses several states in one press. Use the one-beat signal of step 8.', 'Utiliser l’appui tel quel : la machine traverse plusieurs états en un seul appui. Prendre le signal d’un battement de l’étape 8.'],
      ],
      docs: [
        { t: ['UG901: “FSM Components”', 'UG901 : « FSM Components »'], u: amd('ug901-vivado-synthesis') },
        { t: ['UG474: starting value of the flip-flops, under “Storage Elements”', 'UG474 : valeur de départ des bascules, sous « Storage Elements »'], u: amd('ug474_7Series_CLB') },
      ],
    },
    {
      id: 'uart-send', name: ['UART: sending a byte', 'UART : émettre un octet'],
      goal: ['A letter sent by the board appears in the computer’s terminal.', 'Une lettre envoyée par la carte apparaît dans le terminal de l’ordinateur.'],
      why: ['It is the first circuit that must respect someone else’s rules, and it gives a way to print values from inside the FPGA.', 'C’est le premier circuit qui doit respecter les règles de quelqu’un d’autre, et il donne un moyen d’afficher des valeurs depuis l’intérieur du FPGA.'],
      learn: ['bare-metal:serial-uart', 'embedded:networks-protocol-decoding'],
      parts: ['usb-bridge', 'oscillator', 'flip-flops'],
      todo: [
        ['Choose which of the two serial pins is an output of the FPGA. Justify it with the schematic, not with the name.', 'Choisir laquelle des deux broches série est une sortie du FPGA. Le justifier avec le schéma, pas avec le nom.'],
        ['Compute the number of beats per bit at 115,200 baud, then the error made by rounding.', 'Calculer le nombre de battements par bit à 115 200 bauds, puis l’erreur due à l’arrondi.'],
        ['Draw the ten bits of the letter `A` on the line, then have the simulation draw them.', 'Dessiner les dix bits de la lettre `A` sur la ligne, puis les faire dessiner par la simulation.'],
        ['Find the serial port: `/dev/cu.usbserial-…` on macOS, `/dev/ttyUSB…` on Linux. Open it with `picocom -b 115200`, then send one letter per press.', 'Trouver le port série : `/dev/cu.usbserial-…` sur macOS, `/dev/ttyUSB…` sous Linux. L’ouvrir avec `picocom -b 115200`, puis envoyer une lettre par appui.'],
      ],
      check: [
        ['One press shows one letter, always the right one.', 'Un appui affiche une lettre, toujours la bonne.'],
        ['The rounding error computed is well under 1%.', 'L’erreur d’arrondi calculée est bien inférieure à 1 %.'],
        ['A thousand letters in a row arrive without a single wrong one.', 'Mille lettres d’affilée arrivent sans une seule fausse.'],
      ],
      traps: [
        ['The FPGA talks on `A18`. The name `RsTx` helps in the constraints file, but the manual names the signals from the computer’s side.', 'Le FPGA parle sur `A18`. Le nom `RsTx` aide dans le fichier de contraintes, mais le manuel nomme les signaux du côté de l’ordinateur.'],
        ['The line rests at 1. If it starts at 0, the computer reads a false first letter.', 'La ligne est à 1 au repos. Si elle démarre à 0, l’ordinateur lit une première lettre fausse.'],
        ['Bits leave with the lowest first. In reverse order, `A` becomes another character.', 'Les bits partent en commençant par le plus faible. Dans l’autre sens, `A` devient un autre caractère.'],
        ['The bridge has two channels: if two ports appear, one belongs to JTAG.', 'Le pont a deux canaux : si deux ports apparaissent, l’un est celui du JTAG.'],
      ],
      docs: [
        { t: ['Basys 3 reference manual: chapter 5, “USB-UART Bridge”, figure 6', 'Manuel de la Basys 3 : chapitre 5, « USB-UART Bridge », figure 6'], u: RM.u },
        { t: ['Revision D schematic: sheet 6, bank 16, `UART_TXD_IN` and `UART_RXD_OUT`', 'Schéma de la révision D : feuille 6, banque 16, `UART_TXD_IN` et `UART_RXD_OUT`'], u: SCH },
      ],
    },
    {
      id: 'uart-receive', name: ['UART: receiving, then talking to the Nucleo', 'UART : recevoir, puis parler à la Nucleo'],
      goal: ['A key typed on the computer shows its code on the display, then the Basys 3 and the Nucleo answer each other.', 'Une touche tapée sur l’ordinateur affiche son code sur l’afficheur, puis la Basys 3 et la Nucleo se répondent.'],
      why: ['Receiving gathers everything: a signal from elsewhere, a synchroniser, a state machine, a counter. Two home-made boards that understand each other end the course.', 'Recevoir réunit tout : un signal venu d’ailleurs, un synchroniseur, une machine à états, un compteur. Deux cartes faites maison qui se comprennent terminent le cours.'],
      learn: ['bare-metal:mixing-voltages', 'embedded:c-uart', 'embedded:c-ground-return'],
      parts: ['usb-bridge', 'pmod', 'io-bank', 'seven-segment'],
      todo: [
        ['Synchronise the input, detect the start bit, then read each bit in its middle. Compute the wait before the first one.', 'Synchroniser l’entrée, détecter le bit de départ, puis lire chaque bit en son milieu. Calculer l’attente avant le premier.'],
        ['Link the sender of step 11 to the receiver in the testbench: what goes out must come in.', 'Relier l’émetteur de l’étape 11 au récepteur dans le testbench : ce qui sort doit rentrer.'],
        ['Send back to the computer each byte received, and show it in hexadecimal on the display.', 'Renvoyer à l’ordinateur chaque octet reçu, et l’afficher en hexadécimal sur l’afficheur.'],
        ['Boards off, join three wires: ground to ground, output to input, input to output. Choose two signals of a Pmod and check the chosen pins of the Nucleo in its manual. Leave the 3.3 V of each board separate.', 'Cartes éteintes, relier trois fils : masse à masse, sortie vers entrée, entrée vers sortie. Choisir deux signaux d’un Pmod et vérifier dans son manuel les broches de la Nucleo. Laisser le 3,3 V de chaque carte séparé.'],
      ],
      check: [
        ['Text pasted in the terminal comes back whole.', 'Un texte collé dans le terminal revient entier.'],
        ['Each key shows the code given by an ASCII table.', 'Chaque touche affiche le code donné par une table ASCII.'],
        ['A press on one board changes something on the other, both ways.', 'Un appui sur une carte change quelque chose sur l’autre, dans les deux sens.'],
      ],
      traps: [
        ['Never 5 V on a Pmod. The Nucleo suits; an Arduino Uno sends 5 V and needs a level adapter.', 'Jamais de 5 V sur un Pmod. La Nucleo convient ; un Arduino Uno envoie du 5 V et demande un adaptateur de niveau.'],
        ['Two outputs joined together fight. If in doubt, load both circuits first, then plug the wires in.', 'Deux sorties reliées se battent. En cas de doute, charger d’abord les deux circuits, puis brancher les fils.'],
        ['Without the ground wire, the levels have no common reference: the link works, then does not.', 'Sans le fil de masse, les niveaux n’ont pas de référence commune : la liaison marche, puis ne marche plus.'],
        ['Reading at the edge of a bit instead of the middle gives errors that come and go.', 'Lire au bord d’un bit plutôt qu’en son milieu donne des erreurs qui vont et viennent.'],
      ],
      docs: [
        { t: ['Basys 3 reference manual: chapter 9, “Pmod Ports”, table 6', 'Manuel de la Basys 3 : chapitre 9, « Pmod Ports », tableau 6'], u: RM.u },
        { t: ['DS181: tables 1 and 2, line “I/O input voltage”', 'DS181 : tableaux 1 et 2, ligne « I/O input voltage »'], u: pdf('ds181_Artix_7_Data_Sheet') },
      ],
    },
    {
      id: 'flash', name: ['Keeping a circuit in flash memory', 'Garder un circuit en mémoire flash'],
      goal: ['After being unplugged and plugged in again, with no computer, the board starts on its own circuit.', 'Débranchée puis rebranchée, sans ordinateur, la carte démarre sur son propre circuit.'],
      why: ['It is the only step that writes something lasting. It comes last, by choice, with a circuit proven at every earlier step. It is added to the course.', 'C’est la seule étape qui écrit quelque chose de durable. Elle vient en dernier, volontairement, avec un circuit éprouvé à chaque étape précédente. Elle est ajoutée au cours.'],
      learn: ['bare-metal:memory-flash-ram', 'embedded:memory-qspi-flash', 'embedded:memory-flash-wear'],
      parts: ['spi-flash', 'mode-jumper', 'config-memory', 'prog-done'],
      todo: [
        ['Decide whether to lose the factory demonstration. If it matters, find its file on the Digilent site first, or save the flash with openFPGALoader’s dump option.', 'Décider si l’on accepte de perdre la démonstration d’usine. Si elle compte, retrouver d’abord son fichier sur le site de Digilent, ou sauvegarder la flash avec l’option de lecture d’openFPGALoader.'],
        ['Read the last three lines of the constraints file, about compression, speed and the four-wire bus. Say what each one changes.', 'Lire les trois dernières lignes du fichier de contraintes, sur la compression, la vitesse et le bus à quatre fils. Dire ce que chacune change.'],
        ['Load the circuit once more into volatile memory and check it. Only then write it to flash with the `-f` option.', 'Charger une dernière fois le circuit en mémoire volatile et le vérifier. Seulement ensuite, l’écrire en flash avec l’option `-f`.'],
        ['Put `JP1` on QSPI, switch off, unplug, plug back in.', 'Mettre `JP1` sur QSPI, éteindre, débrancher, rebrancher.'],
      ],
      check: [
        ['LD19 lights up by itself in under a second and the circuit runs.', 'LD19 s’allume toute seule en moins d’une seconde et le circuit fonctionne.'],
        ['With `JP1` on JTAG, the chip stays empty at power-up: it was the flash that spoke.', 'Avec `JP1` sur JTAG, la puce reste vide à l’allumage : c’était bien la flash qui parlait.'],
      ],
      traps: [
        ['Cutting the power during the write leaves an incomplete file. Nothing is broken: load over JTAG and start again.', 'Couper le courant pendant l’écriture laisse un fichier incomplet. Rien n’est cassé : charger par JTAG et recommencer.'],
        ['Writing to flash at each try wears it out for nothing. Everyday work stays in volatile memory.', 'Écrire en flash à chaque essai l’use pour rien. Le travail de tous les jours reste en mémoire volatile.'],
        ['Two brands of flash exist depending on the board: read the reference on the chip before touching the speed.', 'Deux marques de flash existent selon les cartes : lire la référence sur la puce avant de toucher à la vitesse.'],
      ],
      docs: [
        { t: ['Basys 3 reference manual: chapters 2 and 3', 'Manuel de la Basys 3 : chapitres 2 et 3'], u: RM.u },
        { t: ['UG470: “Master SPI Configuration Mode”', 'UG470 : « Master SPI Configuration Mode »'], u: pdf('ug470_7Series_Config') },
        { t: ['openFPGALoader: “SPI flash”, for Xilinx chips', 'openFPGALoader : « SPI flash », pour les puces Xilinx'], u: 'https://trabucayre.github.io/openFPGALoader/vendors/xilinx.html' },
      ],
    },
  ],
  after: [
    ['Draw a picture on a VGA screen: two counters, two synchronisation signals and one colour. It is the natural continuation of the display.', 'Dessiner une image sur un écran VGA : deux compteurs, deux signaux de synchronisation et une couleur. C’est la suite naturelle de l’afficheur.'],
    ['Keep text or an image in the block memories, then multiply with a DSP block.', 'Garder un texte ou une image dans les blocs mémoire, puis multiplier avec un bloc de calcul.'],
    ['Build a tiny processor, with four or five instructions. All its parts are already known: a state machine, a memory and an adder.', 'Construire un tout petit processeur, à quatre ou cinq instructions. Toutes ses pièces sont déjà connues : une machine à états, une mémoire et un additionneur.'],
    ['On the Nucleo F401RE, write in C what was drawn here in hardware: the same UART, but as a program. The Arduino Uno shows the same ideas on a chip simple enough to be known whole.', 'Sur la Nucleo F401RE, écrire en C ce qui a été dessiné ici en matériel : la même UART, mais sous forme de programme. L’Arduino Uno montre les mêmes idées sur une puce assez simple pour être connue en entier.'],
  ],
}
