// The roadmap of the Arduino Uno R3: its steps, in order. It follows the course
// of the arduino-uno repository, with a first step that needs no program, and the
// toolchain split in two. No step gives its solution.

import type { Roadmap } from '../boards/roadmap.ts'
import type { T } from '../doc/types.ts'

const DS = 'https://ww1.microchip.com/downloads/en/DeviceDoc/ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061B.pdf'
const ISA = 'https://ww1.microchip.com/downloads/en/DeviceDoc/AVR-InstructionSet-Manual-DS40002198.pdf'
const SCH = 'https://docs.arduino.cc/resources/schematics/A000066-schematics.pdf'
const PINOUT = 'https://docs.arduino.cc/resources/pinouts/A000066-full-pinout.pdf'
const BOARD = 'https://docs.arduino.cc/resources/datasheets/A000066-datasheet.pdf'
const LIBC = 'https://avrdudes.github.io/avr-libc/avr-libc-user-manual/'
const AVRDUDE = 'https://avrdudes.github.io/avrdude/8.3/avrdude_4.html'

const chip = (en: string, fr: string): { t: T; u: string } => ({ t: [`ATmega328P data sheet: ${en}`, `Datasheet de l’ATmega328P : ${fr}`], u: DS })
const doc = (en: string, fr: string, u: string): { t: T; u: string } => ({ t: [en, fr], u })

export const roadmap: Roadmap = {
  repo: 'https://github.com/moha-bekh/arduino-uno',
  intro: [
    'This path starts from zero: no electronics, no binary, no C. It ends with a program written entirely by hand, down to the first instruction. Follow the steps in order and one at a time: each uses the previous one. What there is to know is read just before it is needed, not all at the start. A step is finished when the result can be seen on the board and explained.',
    'Ce chemin part de zéro : ni électronique, ni binaire, ni C. Il finit par un programme entièrement écrit à la main, jusqu’à la première instruction. Suivre les étapes dans l’ordre et une par une : chacune se sert de la précédente. Ce qu’il faut savoir se lit juste avant de s’en servir, pas tout au début. Une étape est finie quand le résultat se voit sur la carte et qu’on sait l’expliquer.',
  ],
  needs: [
    ['An Arduino Uno R3 with its long chip on a socket. A copy works too, but its USB bridge and its LED circuit may differ from the official schematic.', 'Une Arduino Uno R3 avec sa longue puce sur support. Une copie marche aussi, mais son pont USB et le circuit de sa LED peuvent différer du schéma officiel.'],
    ['A USB cable with a square type B plug, and with data wires: not a cable that only charges.', 'Un câble USB à fiche carrée de type B, avec les fils de données : pas un câble qui ne fait que charger.'],
    ['From step 10: a breadboard, some male jumper wires and a push button.', 'À partir de l’étape 10 : une plaque d’essai, quelques fils mâles et un bouton poussoir.'],
    ['For the last two steps: an LED, a 330 Ω resistor, resistors of 1 kΩ and 2 kΩ, a potentiometer of 10 kΩ.', 'Pour les deux dernières étapes : une LED, une résistance de 330 Ω, des résistances de 1 kΩ et 2 kΩ, un potentiomètre de 10 kΩ.'],
    ['Optional, but very useful: a multimeter.', 'Facultatif, mais très utile : un multimètre.'],
  ],
  tools: [
    ['macOS: `xcode-select --install`, then `brew tap osx-cross/avr` and `brew install avr-gcc`. This brings the compiler, `avr-binutils` and avr-libc.', 'macOS : `xcode-select --install`, puis `brew tap osx-cross/avr` et `brew install avr-gcc`. Cela apporte le compilateur, `avr-binutils` et avr-libc.'],
    ['macOS: `brew install avrdude picocom`, to flash and to read the serial port.', 'macOS : `brew install avrdude picocom`, pour flasher et lire le port série.'],
    ['Linux (Debian, Ubuntu): `sudo apt install gcc-avr binutils-avr avr-libc avrdude picocom gcc`.', 'Linux (Debian, Ubuntu) : `sudo apt install gcc-avr binutils-avr avr-libc avrdude picocom gcc`.'],
    ['Linux: if the port refuses to open, add the user to the group that owns it (`ls -l /dev/ttyACM0` shows it, often `dialout`), then log in again.', 'Linux : si le port refuse de s’ouvrir, ajouter l’utilisateur au groupe qui le possède (`ls -l /dev/ttyACM0` le montre, souvent `dialout`), puis rouvrir la session.'],
    ['Any text editor. The Arduino IDE is not needed.', 'Un éditeur de texte, n’importe lequel. L’IDE Arduino ne sert à rien ici.'],
  ],
  steps: [
    {
      id: 'tour',
      name: ['Get to know the board', 'Faire connaissance avec la carte'],
      goal: ['Name ten parts of the board without help, and know which port it has on the computer.', 'Nommer dix pièces de la carte sans aide, et savoir quel port elle a sur l’ordinateur.'],
      why: ['No program yet. This step comes first because every later fault will have to be located: is it the cable, the board, the chip or the code? One must know what is on the table.', 'Pas encore de programme. Cette étape vient d’abord parce qu’il faudra plus tard situer chaque panne : le câble, la carte, la puce ou le code ? Il faut savoir ce qu’on a sur la table.'],
      learn: ['bare-metal:voltage-current', 'bare-metal:bits-hex', 'bare-metal:microcontroller', 'bare-metal:terminal-tools'],
      parts: ['usb-socket', 'atmega328p', 'usb-bridge', 'resonator', 'headers', 'reset-button', 'polyfuse', 'power-switch'],
      todo: [
        ['Board unplugged, find the two microcontrollers, the two clocks, the round socket, the fuse `F1` and the reset button. Read the marking of the long chip.', 'Carte débranchée, trouver les deux microcontrôleurs, les deux horloges, la prise ronde, le fusible `F1` et le bouton reset. Lire le marquage de la longue puce.'],
        ['In the terminal, list the ports before plugging in: `ls /dev/cu.*` on macOS, `ls /dev/ttyACM*` on Linux.', 'Dans le terminal, lister les ports avant de brancher : `ls /dev/cu.*` sur macOS, `ls /dev/ttyACM*` sur Linux.'],
        ['Plug in the board, list again: the new line is the Uno. Write its name down.', 'Brancher la carte, lister à nouveau : la ligne nouvelle est l’Uno. Noter son nom.'],
        ['Press reset and watch the LED L. Explain where the blinks come from.', 'Appuyer sur reset et regarder la LED L. Expliquer d’où viennent les clignotements.'],
        ['Draw the board from memory, with the name of each part.', 'Dessiner la carte de mémoire, avec le nom de chaque pièce.'],
      ],
      check: [
        ['The green light ON is lit, and stays lit while reset is pressed.', 'Le voyant vert ON est allumé, et le reste quand on appuie sur reset.'],
        ['A port appears when the cable is plugged in and disappears when it is removed.', 'Un port apparaît quand on branche le câble et disparaît quand on le retire.'],
      ],
      traps: [
        ['Green light but no port: the cable has no data wires.', 'Voyant vert mais pas de port : le câble n’a pas de fils de données.'],
        ['The large shiny can is not the clock of the main chip. It is that of the USB bridge.', 'La grosse capsule brillante n’est pas l’horloge de la puce principale. C’est celle du pont USB.'],
        ['Do not lay the powered board on metal: the solder joints underneath would touch.', 'Ne pas poser la carte alimentée sur du métal : les soudures du dessous se toucheraient.'],
        ['The Nucleo and the Basys 3 also create ports. Plug in one board at a time to tell them apart.', 'La Nucleo et la Basys 3 créent aussi des ports. Brancher une carte à la fois pour les distinguer.'],
      ],
      docs: [
        doc('Arduino, UNO R3 manual: “Board Topology” and “Ratings”', 'Arduino, manuel de l’UNO R3 : « Board Topology » et « Ratings »', BOARD),
        doc('Arduino, full pinout of the UNO R3', 'Arduino, brochage complet de l’UNO R3', PINOUT),
      ],
    },
    {
      id: 'led',
      name: ['Pin, voltage and LED, on paper', 'Broche, tension et LED, sur le papier'],
      goal: ['Say, schematic in hand, which level lights the LED L and how many milliamps cross it.', 'Dire, schéma en main, quel niveau allume la LED L et combien de milliampères la traversent.'],
      why: ['Before commanding a pin, one must know what is at the end of the wire. It is also the calculation that prevents a pin from being destroyed, and it will come back at each wiring.', 'Avant de commander une broche, il faut savoir ce qu’il y a au bout du fil. C’est aussi le calcul qui évite de détruire une broche, et il reviendra à chaque câblage.'],
      learn: ['bare-metal:resistance-ohm', 'bare-metal:led-resistor', 'bare-metal:logic-levels', 'embedded:c-schematic', 'bare-metal:reading-datasheet', 'bare-metal:breadboard-wiring', 'bare-metal:multimeter'],
      parts: ['headers', 'port-b', 'output-driver', 'led-buffer', 'led-l'],
      todo: [
        ['In the pinout, find the port and the bit behind pin 13.', 'Dans le brochage, trouver le port et le bit derrière la broche 13.'],
        ['In the schematic, follow the net `SCK` from the chip to the LED `L`. Name each part met on the way.', 'Dans le schéma, suivre le réseau `SCK` depuis la puce jusqu’à la LED `L`. Nommer chaque pièce rencontrée.'],
        ['Calculate the current in the LED, assuming that it keeps 2 V. Compare with the limit of a pin.', 'Calculer le courant dans la LED, en supposant qu’elle garde 2 V. Le comparer à la limite d’une broche.'],
        ['Do the same calculation for an external LED with 330 Ω, then for a forgotten resistor.', 'Refaire le calcul pour une LED externe avec 330 Ω, puis pour une résistance oubliée.'],
        ['With a multimeter, measure 5V and 3.3V against GND. Write down what is expected on pin 13 for each level; the measurement will come at step 5.', 'Avec un multimètre, mesurer 5V et 3.3V par rapport à GND. Noter ce qu’on attend sur la broche 13 pour chaque niveau ; la mesure viendra à l’étape 5.'],
      ],
      check: [
        ['The path is written in one line, with no missing part, from the leg of the chip to ground.', 'Le chemin tient sur une ligne, sans pièce oubliée, de la patte de la puce à la masse.'],
        ['The calculated current is well below 20 mA, and the units are written.', 'Le courant calculé est bien sous 20 mA, et les unités sont écrites.'],
      ],
      traps: [
        ['The LED L is not joined to PB5 by a simple resistor: on the schematic Rev3e there is an amplifier in between.', 'La LED L n’est pas reliée à PB5 par une simple résistance : sur le schéma Rev3e, il y a un amplificateur entre les deux.'],
        ['40 mA is the limit of destruction. The advised value is 20 mA.', '40 mA est la limite de destruction. La valeur conseillée est 20 mA.'],
        ['Multimeter left on current (A) and placed between 5V and GND: it is a short circuit. Stay on DC volts.', 'Multimètre resté sur le courant (A) et posé entre 5V et GND : c’est un court-circuit. Rester sur les volts continus.'],
        ['The data sheet covers several chips. Always read the 328P row.', 'La datasheet couvre plusieurs puces. Toujours lire la ligne du 328P.'],
      ],
      docs: [
        doc('Arduino, UNO-TH Rev3e schematic: follow the nets SCK and L13', 'Arduino, schéma UNO-TH Rev3e : suivre les réseaux SCK et L13', SCH),
        doc('Arduino, full pinout of the UNO R3', 'Arduino, brochage complet de l’UNO R3', PINOUT),
        chip('“Absolute Maximum Ratings”, then the line “Output High Voltage” and its notes', '« Absolute Maximum Ratings », puis la ligne « Output High Voltage » et ses notes'),
      ],
    },
    {
      id: 'toolchain',
      name: ['A first file for the chip', 'Un premier fichier pour la puce'],
      goal: ['Turn a few lines of C into AVR instructions, and read them on the screen.', 'Transformer quelques lignes de C en instructions AVR, et les lire à l’écran.'],
      why: ['Nothing is sent to the board yet. The tools are checked alone first: later, if the board stays dark, the compiler can be ruled out.', 'Rien n’est encore envoyé à la carte. On vérifie d’abord les outils seuls : plus tard, si la carte reste éteinte, on pourra écarter le compilateur.'],
      learn: ['bare-metal:c-minimum', 'bare-metal:cross-compilation', 'bare-metal:memory-flash-ram', 'bare-metal:elf-sections', 'bare-metal:disassembly'],
      parts: ['avr-core', 'flash', 'sram'],
      todo: [
        ['Check each tool: `avr-gcc --version`, `avr-objdump --version`, `avrdude --version`.', 'Vérifier chaque outil : `avr-gcc --version`, `avr-objdump --version`, `avrdude --version`.'],
        ['Write a function that adds two numbers of 8 bits. Compile it alone, without linking (`-c`), naming the chip with `-mmcu=atmega328p`.', 'Écrire une fonction qui additionne deux nombres de 8 bits. La compiler seule, sans édition de liens (`-c`), en nommant la puce avec `-mmcu=atmega328p`.'],
        ['Disassemble it with `avr-objdump -d`. Find the addition.', 'La désassembler avec `avr-objdump -d`. Trouver l’addition.'],
        ['Change the numbers to 16 bits, then compare: how many instructions more, and why?', 'Passer les nombres à 16 bits, puis comparer : combien d’instructions en plus, et pourquoi ?'],
        ['Ask the board to introduce itself, without writing anything: `avrdude -c arduino -p m328p -P <port>`.', 'Demander à la carte de se présenter, sans rien écrire : `avrdude -c arduino -p m328p -P <port>`.'],
      ],
      check: [
        ['The disassembly shows AVR registers, `r24` for example, and not those of the computer.', 'Le désassemblage montre des registres AVR, `r24` par exemple, et pas ceux de l’ordinateur.'],
        ['`avrdude` finds the chip without a signature error. With `-v`, it shows `1E 95 0F`.', '`avrdude` trouve la puce sans erreur de signature. Avec `-v`, il montre `1E 95 0F`.'],
      ],
      traps: [
        ['Using `gcc` instead of `avr-gcc`: the file is valid, but for the computer.', 'Utiliser `gcc` au lieu de `avr-gcc` : le fichier est valide, mais pour l’ordinateur.'],
        ['`-mmcu` forgotten: the compiler targets another chip by default.', '`-mmcu` oublié : le compilateur vise une autre puce par défaut.'],
        ['On this chip an `int` has 16 bits, not 32. Prefer `uint8_t` and `uint16_t`, which say their size.', 'Sur cette puce, un `int` fait 16 bits, pas 32. Préférer `uint8_t` et `uint16_t`, qui disent leur taille.'],
        ['“not in sync”: wrong port, port already open in a terminal, or something wired on pins 0 and 1.', '« not in sync » : mauvais port, port déjà ouvert dans un terminal, ou quelque chose de câblé sur les broches 0 et 1.'],
      ],
      docs: [
        doc('GCC, “AVR Options”: the option -mmcu', 'GCC, « AVR Options » : l’option -mmcu', 'https://gcc.gnu.org/onlinedocs/gcc/AVR-Options.html'),
        doc('Microchip, AVR instruction set: ADD and ADC', 'Microchip, jeu d’instructions AVR : ADD et ADC', ISA),
        doc('avrdude, “Command Line Options”: -c, -p, -P, -v', 'avrdude, « Command Line Options » : -c, -p, -P, -v', AVRDUDE),
      ],
    },
    {
      id: 'startup',
      name: ['Linker script and startup', 'Linker script et démarrage'],
      goal: ['Flash a program that contains only one’s own lines, and prove with the disassembly that the right instruction is at address 0.', 'Flasher un programme qui ne contient que ses propres lignes, et prouver par le désassemblage que la bonne instruction est à l’adresse 0.'],
      why: ['A program does not begin at `main`. Someone must say where each piece goes in memory, and prepare the ground. It is the heart of bare metal, and nothing that follows works without it.', 'Un programme ne commence pas à `main`. Quelqu’un doit dire où va chaque morceau en mémoire, et préparer le terrain. C’est le cœur du bare metal, et rien de la suite ne marche sans cela.'],
      learn: ['bare-metal:linker-script', 'bare-metal:stack', 'bare-metal:startup-code', 'bare-metal:flashing'],
      parts: ['vectors', 'flash', 'sram', 'bootloader', 'avr-core', 'auto-reset', 'fuses'],
      todo: [
        ['Note the start and the size of the flash and of the SRAM of the 328P. Convert the words of the data sheet into bytes, and take away the room of the bootloader.', 'Noter le début et la taille de la flash et de la SRAM du 328P. Convertir les mots de la datasheet en octets, et retirer la place du bootloader.'],
        ['Write a linker script that puts the vectors first, then the code.', 'Écrire un linker script qui place les vecteurs d’abord, puis le code.'],
        ['Write the startup: what must be in place number 1, what the compiler expects to find in `r1`, where the stack must begin. End with a `main` that loops for ever.', 'Écrire le démarrage : ce qu’il faut à la place numéro 1, ce que le compilateur s’attend à trouver dans `r1`, où doit commencer la pile. Finir par un `main` qui tourne en rond.'],
        ['Link with `-nostartfiles`, so that the startup of avr-libc does not slip in. Check the addresses with `avr-objdump` before any flashing.', 'Lier avec `-nostartfiles`, pour que le démarrage d’avr-libc ne se glisse pas dedans. Vérifier les adresses avec `avr-objdump` avant tout flash.'],
        ['Convert to HEX with `avr-objcopy`, then flash through the bootloader.', 'Convertir en HEX avec `avr-objcopy`, puis flasher par le bootloader.'],
      ],
      check: [
        ['The disassembly begins at 0 with a jump, and its target is the startup.', 'Le désassemblage commence à 0 par un saut, et sa cible est le démarrage.'],
        ['`avrdude` writes, reads back and announces that all the bytes are identical.', '`avrdude` écrit, relit et annonce que tous les octets sont identiques.'],
        ['After the three blinks of the bootloader, nobody commands the LED L any more: its state proves nothing yet.', 'Après les trois clignotements du bootloader, la LED L n’est plus commandée par personne : son état ne prouve encore rien.'],
      ],
      traps: [
        ['Copying the vector table of the STM32: there, addresses; here, instructions. The first place is not the top of the stack.', 'Recopier la table des vecteurs du STM32 : là-bas des adresses, ici des instructions. La première place n’est pas le haut de la pile.'],
        ['Addresses of the data sheet taken as they are: they are in words. `0x3F00` there is `0x7E00` for the tools.', 'Prendre telles quelles les adresses de la datasheet : elles sont en mots. `0x3F00` là-bas est `0x7E00` pour les outils.'],
        ['Flash and SRAM both start at a small address. The GNU tools tell them apart by adding `0x800000` to those of the SRAM.', 'Flash et SRAM commencent toutes les deux à une petite adresse. Les outils GNU les distinguent en ajoutant `0x800000` à celles de la SRAM.'],
        ['Stay with `-c arduino`. No command that names `fuse` or `lock`: the course never needs one, and an error there can only be repaired with an external programmer.', 'Rester avec `-c arduino`. Aucune commande qui nomme `fuse` ou `lock` : le cours n’en a jamais besoin, et une erreur là ne se répare qu’avec un programmateur externe.'],
      ],
      docs: [
        chip('chapters 8 (memories), 12 (vectors) and table 27-13 (bootloader)', 'chapitres 8 (mémoires), 12 (vecteurs) et tableau 27-13 (bootloader)'),
        doc('GNU ld manual: “Linker Scripts”', 'Manuel de GNU ld : « Linker Scripts »', 'https://sourceware.org/binutils/docs/ld/'),
        doc('avr-libc, “Memory Sections”: what the usual startup does', 'avr-libc, « Memory Sections » : ce que fait le démarrage habituel', `${LIBC}mem_sections.html`),
        doc('avrdude, “Command Line Options”: -U', 'avrdude, « Command Line Options » : -U', AVRDUDE),
      ],
    },
    {
      id: 'gpio',
      name: ['Light the LED, then turn it off', 'Allumer la LED, puis l’éteindre'],
      goal: ['The LED L stays lit after a reset; with one bit changed, it stays off.', 'La LED L reste allumée après un reset ; avec un seul bit changé, elle reste éteinte.'],
      why: ['It is the first effect on the outside world, and the smallest possible: two bits. Everything that follows (timer, serial link, ADC) is commanded in the same way, by writing at an address.', 'C’est le premier effet sur le monde extérieur, et le plus petit possible : deux bits. Tout ce qui suit (timer, liaison série, ADC) se commande de la même façon, en écrivant à une adresse.'],
      learn: ['bare-metal:masks-shifts', 'bare-metal:pointers-addresses', 'bare-metal:volatile', 'bare-metal:memory-mapped-registers', 'bare-metal:gpio'],
      parts: ['data-bus', 'port-b', 'output-driver', 'led-buffer', 'led-l'],
      todo: [
        ['In the chapter on ports, find the three registers of port B, their two addresses, and the position of bit 5.', 'Dans le chapitre des ports, trouver les trois registres du port B, leurs deux adresses, et la position du bit 5.'],
        ['Calculate the mask of bit 5 on paper, in binary then in hexadecimal.', 'Calculer le masque du bit 5 sur le papier, en binaire puis en hexadécimal.'],
        ['Declare the two registers needed by their address, without `<avr/io.h>`. Write the direction, then the level.', 'Déclarer les deux registres utiles par leur adresse, sans `<avr/io.h>`. Écrire le sens, puis le niveau.'],
        ['In the disassembly, find each write. Say which address it uses, and why it is not the one in the C code.', 'Dans le désassemblage, retrouver chaque écriture. Dire quelle adresse elle utilise, et pourquoi ce n’est pas celle du code C.'],
        ['Measure pin 13 against GND in both cases and compare with the prediction of step 2.', 'Mesurer la broche 13 par rapport à GND dans les deux cas et comparer à la prédiction de l’étape 2.'],
      ],
      check: [
        ['More than two seconds after the reset, the LED is lit steadily, or off, as decided.', 'Plus de deux secondes après le reset, la LED est allumée sans trembler, ou éteinte, comme on l’a décidé.'],
        ['With optimisation (`-Os`), the disassembly shows one instruction per bit, on an I/O address.', 'Avec l’optimisation (`-Os`), le désassemblage montre une instruction par bit, sur une adresse d’entrée-sortie.'],
      ],
      traps: [
        ['A pointer needs the data address, the one in brackets. The other one falls in the registers of the core.', 'Un pointeur veut l’adresse de données, celle entre parenthèses. L’autre tombe dans les registres du cœur.'],
        ['Level written but direction forgotten: only the pull-up is connected. The LED L may even light, because the amplifier takes almost nothing.', 'Niveau écrit mais sens oublié : on ne branche que le pull-up. La LED L peut même s’allumer, car l’amplificateur ne prend presque rien.'],
        ['Without `volatile`, the compiler may remove a write whose use it does not see.', 'Sans `volatile`, le compilateur peut supprimer une écriture dont il ne voit pas l’utilité.'],
        ['If `main` ends, the core continues into what follows in memory. Finish with an endless loop.', 'Si `main` se termine, le cœur continue dans ce qui suit en mémoire. Finir par une boucle sans fin.'],
      ],
      docs: [
        chip('chapter 14, “I/O-Ports”, then chapter 36, “Register Summary”', 'chapitre 14, « I/O-Ports », puis chapitre 36, « Register Summary »'),
        doc('Microchip, AVR instruction set: SBI, CBI, OUT and STS', 'Microchip, jeu d’instructions AVR : SBI, CBI, OUT et STS', ISA),
        doc('GCC, “When is a Volatile Object Accessed?”', 'GCC, « When is a Volatile Object Accessed? »', 'https://gcc.gnu.org/onlinedocs/gcc/Volatiles.html'),
      ],
    },
    {
      id: 'delay',
      name: ['Clock and delay', 'Horloge et délai'],
      goal: ['The LED L blinks at a rhythm calculated beforehand, by counting cycles.', 'La LED L clignote à un rythme calculé d’avance, en comptant des cycles.'],
      why: ['A blink links two things: the clock of the chip and the time of the wall. Waiting by counting is a poor method, but it teaches what an instruction costs. The timer will come afterwards.', 'Un clignotement relie deux choses : l’horloge de la puce et le temps de la montre. Attendre en comptant est une mauvaise méthode, mais elle apprend ce que coûte une instruction. Le timer viendra après.'],
      learn: ['bare-metal:clock-frequency', 'bare-metal:busy-wait-delay'],
      parts: ['resonator', 'clock', 'avr-core', 'led-l'],
      todo: [
        ['Calculate the duration of a cycle, then the number of cycles in half a second.', 'Calculer la durée d’un cycle, puis le nombre de cycles dans une demi-seconde.'],
        ['Write an empty loop that counts, compile it with `-Os` and look for it in the disassembly. Explain what happened to it.', 'Écrire une boucle vide qui compte, la compiler avec `-Os` et la chercher dans le désassemblage. Expliquer ce qui lui est arrivé.'],
        ['Make the loop survive, then add up the cycles of one turn with the table of the instruction set.', 'Faire survivre la boucle, puis additionner les cycles d’un tour avec le tableau du jeu d’instructions.'],
        ['Deduce the number of turns, and choose a type large enough to hold it.', 'En déduire le nombre de tours, et choisir un type assez grand pour le contenir.'],
        ['Time 20 blinks with a watch and compare with the calculation.', 'Chronométrer 20 clignotements avec une montre et comparer au calcul.'],
      ],
      check: [
        ['The measured period is close to the calculated one, and the difference can be explained.', 'La période mesurée est proche de celle calculée, et l’écart s’explique.'],
        ['Doubling the number of turns halves the frequency of the blink.', 'Doubler le nombre de tours divise par deux la fréquence du clignotement.'],
      ],
      traps: [
        ['A counter of 16 bits stops at 65,535, and one of 8 bits at 255. Beyond, it starts again from zero: the loop never ends, or ends too early.', 'Un compteur de 16 bits s’arrête à 65 535, et un de 8 bits à 255. Au-delà, il repart de zéro : la boucle ne finit jamais, ou finit trop tôt.'],
        ['One blink is one lit phase and one dark phase: two waits per period.', 'Un clignotement, c’est une phase allumée et une phase éteinte : deux attentes par période.'],
        ['Changing the optimisation level changes the duration: a counted delay is only true for one binary.', 'Changer le niveau d’optimisation change la durée : un délai compté n’est vrai que pour un binaire donné.'],
        ['LED that seems half lit: it blinks too fast for the eye. The wait has been removed or is too short.', 'LED qui semble allumée à moitié : elle clignote trop vite pour l’œil. L’attente a été supprimée, ou elle est trop courte.'],
      ],
      docs: [
        chip('chapter 9, “System Clock and Clock Options”, and chapter 37, column “Clocks”', 'chapitre 9, « System Clock and Clock Options », et chapitre 37, colonne « Clocks »'),
        doc('Microchip, AVR instruction set: cycles of DEC, SBIW, BRNE', 'Microchip, jeu d’instructions AVR : cycles de DEC, SBIW, BRNE', ISA),
      ],
    },
    {
      id: 'build',
      name: ['One’s own build program', 'Son propre programme de build'],
      goal: ['A single command compiles, links, converts and flashes, and stops at the first error.', 'Une seule commande compile, lie, convertit et flashe, et s’arrête à la première erreur.'],
      why: ['Four commands typed by hand at each try is slow, and one is always forgotten. Writing this tool in C, for the computer, is also a rest from the registers and a good exercise in the language.', 'Quatre commandes tapées à la main à chaque essai, c’est lent, et on en oublie toujours une. Écrire cet outil en C, pour l’ordinateur, repose aussi des registres et fait travailler le langage.'],
      learn: ['bare-metal:build-program'],
      parts: ['usb-bridge', 'bootloader'],
      todo: [
        ['Write down the exact commands of the previous steps, in order, with their input and output files.', 'Noter les commandes exactes des étapes précédentes, dans l’ordre, avec leurs fichiers d’entrée et de sortie.'],
        ['Write a C program for the computer that launches them one by one and displays each before running it.', 'Écrire un programme C pour l’ordinateur qui les lance une par une et affiche chacune avant de l’exécuter.'],
        ['Stop if a command returns something other than 0.', 'S’arrêter si une commande renvoie autre chose que 0.'],
        ['Separate building from flashing, and receive the port as an argument.', 'Séparer la construction du flash, et recevoir le port en argument.'],
        ['Compare with `nobuild.c` in the STM32 repository.', 'Comparer avec `nobuild.c` dans le dépôt STM32.'],
      ],
      check: [
        ['An error of syntax added on purpose stops everything before the flash.', 'Une erreur de syntaxe ajoutée exprès arrête tout avant le flash.'],
        ['After a change of the blink, one command is enough to see it on the board.', 'Après une modification du clignotement, une commande suffit pour la voir sur la carte.'],
      ],
      traps: [
        ['This program is compiled with `gcc`, not `avr-gcc`: it runs on the computer.', 'Ce programme se compile avec `gcc`, pas `avr-gcc` : il tourne sur l’ordinateur.'],
        ['The name of the port written in the code: it changes with the USB socket and with the computer.', 'Le nom du port écrit en dur dans le code : il change avec la prise USB et l’ordinateur.'],
        ['Several boards plugged in: check which one the port belongs to before flashing.', 'Plusieurs cartes branchées : vérifier à laquelle appartient le port avant de flasher.'],
      ],
      docs: [
        doc('avrdude, “Command Line Options”', 'avrdude, « Command Line Options »', AVRDUDE),
        doc('GNU binutils manual: objcopy and objdump', 'Manuel des GNU binutils : objcopy et objdump', 'https://sourceware.org/binutils/docs/binutils/'),
      ],
    },
    {
      id: 'globals',
      name: ['Global variables', 'Variables globales'],
      goal: ['A global variable with a starting value sets the rhythm of the blink, and holds the right value at the first turn.', 'Une variable globale avec une valeur de départ règle le rythme du clignotement, et contient la bonne valeur dès le premier tour.'],
      why: ['Until now everything lived in the registers of the core. Interrupts, which come next, talk to the main program through global variables: they must first exist correctly.', 'Jusqu’ici, tout vivait dans les registres du cœur. Les interruptions, qui viennent juste après, parlent au programme principal par des variables globales : il faut d’abord qu’elles existent correctement.'],
      learn: ['bare-metal:elf-sections', 'bare-metal:linker-script', 'bare-metal:startup-code', 'bare-metal:memory-flash-ram'],
      parts: ['sram', 'flash', 'data-bus'],
      todo: [
        ['Before correcting anything, use a global with a starting value and observe what it is worth.', 'Avant de rien corriger, utiliser une globale avec une valeur de départ et observer ce qu’elle vaut.'],
        ['In the linker script, give `.data` two addresses: where it is stored in flash, where it lives in SRAM. Export the limits as symbols.', 'Dans le linker script, donner deux adresses à `.data` : où elle est rangée en flash, où elle vit en SRAM. Exporter les limites sous forme de symboles.'],
        ['In the startup, copy `.data`, then fill `.bss` with zeros. On paper first: from where, to where, how many bytes?', 'Dans le démarrage, copier `.data`, puis remplir `.bss` de zéros. D’abord sur le papier : d’où, vers où, combien d’octets ?'],
        ['Declare a long constant text and look at the size of the sections. Explain why the SRAM grows.', 'Déclarer un long texte constant et regarder la taille des sections. Expliquer pourquoi la SRAM grossit.'],
        ['Leave this text in flash and read it with `lpm`.', 'Laisser ce texte en flash et le lire avec `lpm`.'],
      ],
      check: [
        ['The blink has the right rhythm from the first turn, after a reset as after a power cut.', 'Le clignotement a le bon rythme dès le premier tour, après un reset comme après une coupure.'],
        ['`avr-objdump -h` shows two different addresses for `.data`.', '`avr-objdump -h` montre deux adresses différentes pour `.data`.'],
        ['`avr-size` shows that the text no longer counts in the SRAM.', '`avr-size` montre que le texte ne compte plus dans la SRAM.'],
      ],
      traps: [
        ['A reset does not erase the SRAM: a forgotten copy can seem to work. Unplug the board to test for real.', 'Un reset n’efface pas la SRAM : une copie oubliée peut sembler marcher. Débrancher la carte pour tester vraiment.'],
        ['An ordinary pointer to the flash reads the SRAM at the same address, without any error.', 'Un pointeur ordinaire vers la flash lit la SRAM à la même adresse, sans aucune erreur.'],
        ['“undefined reference to `__do_copy_data`”: the compiler asks for the usual routine. It is a sign that `.data` or `.bss` exists; decide who does the copy.', '« undefined reference to `__do_copy_data` » : le compilateur réclame la routine habituelle. C’est le signe que `.data` ou `.bss` existe ; décider qui fait la copie.'],
        ['Copy written in C and itself using a global: it uses what it has not prepared yet.', 'Copie écrite en C qui utilise elle-même une globale : elle se sert de ce qu’elle n’a pas encore préparé.'],
      ],
      docs: [
        doc('avr-libc, “Memory Sections”: .data, .bss and .init4', 'avr-libc, « Memory Sections » : .data, .bss et .init4', `${LIBC}mem_sections.html`),
        doc('avr-libc, “Data in Program Space”', 'avr-libc, « Data in Program Space »', `${LIBC}pgmspace.html`),
        doc('GNU ld manual: “Output Section LMA”', 'Manuel de GNU ld : « Output Section LMA »', 'https://sourceware.org/binutils/docs/ld/'),
      ],
    },
    {
      id: 'timer',
      name: ['Timer and interrupt', 'Timer et interruption'],
      goal: ['The LED L blinks at an exact rhythm while the main program does nothing, or something else.', 'La LED L clignote à un rythme exact pendant que le programme principal ne fait rien, ou fait autre chose.'],
      why: ['The counting loop held the whole core. The timer counts alone and calls when it is time. It is the way every real program keeps time, and the button of the next step needs it.', 'La boucle de comptage occupait tout le cœur. Le timer compte seul et appelle quand c’est l’heure. C’est ainsi que tous les vrais programmes tiennent le temps, et le bouton de l’étape suivante en a besoin.'],
      learn: ['bare-metal:hardware-timer', 'bare-metal:interrupts'],
      parts: ['timers', 'clock', 'vectors', 'data-bus', 'avr-core'],
      todo: [
        ['Choose an interval. For each prescaler, calculate the value to reach, and discard those that exceed 65,535 or do not fall right.', 'Choisir un intervalle. Pour chaque prescaler, calculer la valeur à atteindre, et écarter celles qui dépassent 65 535 ou ne tombent pas juste.'],
        ['Set timer 1 in the mode that returns to zero on comparison. First watch its flag in a loop, without an interrupt.', 'Régler le timer 1 dans le mode qui revient à zéro à la comparaison. D’abord surveiller son drapeau dans une boucle, sans interruption.'],
        ['Find the place of its interrupt in the table, and put there a jump to one’s own function.', 'Trouver la place de son interruption dans la table, et y mettre un saut vers sa propre fonction.'],
        ['Open the two permissions: that of the timer, then the general one.', 'Ouvrir les deux autorisations : celle du timer, puis la générale.'],
        ['In the disassembly, look at what the function saves on entry and with which instruction it ends.', 'Dans le désassemblage, regarder ce que la fonction sauvegarde en entrant et par quelle instruction elle finit.'],
      ],
      check: [
        ['30 blinks timed with a watch fall within 1 % of the calculation.', '30 clignotements chronométrés à la montre tombent à moins de 1 % du calcul.'],
        ['A long calculation added to the main program no longer changes the rhythm.', 'Un long calcul ajouté au programme principal ne change plus le rythme.'],
      ],
      traps: [
        ['Off by one: the counter goes through 0, so the interval is the value plus 1.', 'Décalage d’un : le compteur passe par 0, donc l’intervalle vaut la valeur plus 1.'],
        ['A flag watched by hand is cleared by writing 1 in it. The interrupt clears it by itself.', 'Un drapeau surveillé à la main s’efface en y écrivant 1. L’interruption, elle, l’efface toute seule.'],
        ['An interrupt function compiled as an ordinary function: it ends with `ret` instead of `reti` and does not save `SREG`. The attribute `signal` exists for that.', 'Une fonction d’interruption compilée comme une fonction ordinaire : elle finit par `ret` au lieu de `reti` et ne sauvegarde pas `SREG`. L’attribut `signal` existe pour cela.'],
        ['A variable of 16 bits shared with the interrupt is read in two steps: it may change in the middle. And it must be `volatile`.', 'Une variable de 16 bits partagée avec l’interruption se lit en deux fois : elle peut changer au milieu. Et elle doit être `volatile`.'],
      ],
      docs: [
        chip('chapter 16, “Clear Timer on Compare Match (CTC) Mode” and “Register Description”', 'chapitre 16, « Clear Timer on Compare Match (CTC) Mode » et « Register Description »'),
        chip('table 12-6 (vectors) and “Reset and Interrupt Handling” in chapter 7', 'tableau 12-6 (vecteurs) et « Reset and Interrupt Handling » au chapitre 7'),
        doc('GCC, “AVR Function Attributes”: signal and interrupt', 'GCC, « AVR Function Attributes » : signal et interrupt', 'https://gcc.gnu.org/onlinedocs/gcc/AVR-Function-Attributes.html'),
      ],
    },
    {
      id: 'button',
      name: ['A button and its bounces', 'Un bouton et ses rebonds'],
      goal: ['Each press on a button changes the state of the LED L, once and only once.', 'Chaque appui sur un bouton change l’état de la LED L, une fois et une seule.'],
      why: ['Until now the program only spoke. Here it listens, and discovers that the real world is not clean: a contact opens and closes several times before settling. It is also the first wiring.', 'Jusqu’ici, le programme ne faisait que parler. Ici il écoute, et découvre que le monde réel n’est pas propre : un contact s’ouvre et se ferme plusieurs fois avant de se stabiliser. C’est aussi le premier câblage.'],
      learn: ['bare-metal:breadboard-wiring', 'bare-metal:pull-up', 'bare-metal:contact-bounce'],
      parts: ['headers', 'port-b', 'output-driver', 'timers', 'reset-button'],
      todo: [
        ['Board unplugged, wire the button between a free pin, from 2 to 12, and GND. Find its port and its bit.', 'Carte débranchée, câbler le bouton entre une broche libre, de 2 à 12, et GND. Trouver son port et son bit.'],
        ['Calculate the current in the pull-up when the button is pressed, for 20 and for 50 kΩ.', 'Calculer le courant dans le pull-up quand on appuie, pour 20 et pour 50 kΩ.'],
        ['Set the pin as an input with its pull-up, and copy its level onto the LED L. Predict first what it does when the button is released.', 'Mettre la broche en entrée avec son pull-up, et recopier son niveau sur la LED L. Prédire d’abord ce qu’elle fait bouton relâché.'],
        ['Count the presses without any filter and note how many are too many.', 'Compter les appuis sans aucun filtre et noter combien sont en trop.'],
        ['Filter: accept a new level only if it has stayed the same for a few milliseconds, measured by the timer.', 'Filtrer : n’accepter un nouveau niveau que s’il est resté le même quelques millisecondes, mesurées par le timer.'],
      ],
      check: [
        ['20 presses give 20 changes, slow or fast.', '20 appuis donnent 20 changements, lents ou rapides.'],
        ['Holding the button down changes nothing more.', 'Garder le bouton enfoncé ne change rien de plus.'],
      ],
      traps: [
        ['Released reads 1, pressed reads 0: the logic is reversed because the button goes to GND.', 'Relâché se lit 1, appuyé se lit 0 : la logique est inversée parce que le bouton va vers GND.'],
        ['Pull-up forgotten: the pin floats and reads anything, a hand nearby is enough to change it.', 'Pull-up oublié : la broche flotte et lit n’importe quoi, une main qui approche suffit à la changer.'],
        ['Pin set as an output at 5 V and button pressed: short circuit to GND, beyond the limit of the pin.', 'Broche réglée en sortie à 5 V et bouton appuyé : court-circuit vers GND, au-delà de la limite de la broche.'],
        ['The four legs of a small button are joined two by two. Placed the wrong way, it is always pressed.', 'Les quatre pattes d’un petit bouton sont reliées deux à deux. Posé dans le mauvais sens, il est toujours appuyé.'],
      ],
      docs: [
        chip('chapter 14, “Configuring the Pin” and “Reading the Pin Value”, table 14-1', 'chapitre 14, « Configuring the Pin » et « Reading the Pin Value », tableau 14-1'),
        chip('table 30-1, line “I/O Pin Pull-up Resistor”', 'tableau 30-1, ligne « I/O Pin Pull-up Resistor »'),
        doc('Arduino, full pinout of the UNO R3', 'Arduino, brochage complet de l’UNO R3', PINOUT),
      ],
    },
    {
      id: 'uart',
      name: ['Talk with the computer', 'Parler avec l’ordinateur'],
      goal: ['A text sent by the board is read in the terminal, and a key pressed on the computer changes the LED L.', 'Un texte envoyé par la carte se lit dans le terminal, et une touche de l’ordinateur change la LED L.'],
      why: ['A LED says yes or no. A serial link says what the program thinks: values, errors, states. From here on, debugging becomes much easier.', 'Une LED dit oui ou non. Une liaison série dit ce que pense le programme : des valeurs, des erreurs, des états. À partir d’ici, chercher une panne devient bien plus facile.'],
      learn: ['bare-metal:serial-uart', 'bare-metal:mixing-voltages'],
      parts: ['usart', 'usb-bridge', 'clock', 'vectors', 'auto-reset'],
      todo: [
        ['Choose a speed. Calculate the divider, round it, calculate the speed really obtained, then the error in percent.', 'Choisir une vitesse. Calculer le diviseur, l’arrondir, calculer la vitesse réellement obtenue, puis l’erreur en pourcentage.'],
        ['Send one and the same byte, in a loop, after having waited for the block to be ready.', 'Envoyer un seul et même octet, en boucle, après avoir attendu que le bloc soit prêt.'],
        ['Read it with `picocom -b <speed> <port>`. To leave: Ctrl-A then Ctrl-X.', 'Le lire avec `picocom -b <vitesse> <port>`. Pour sortir : Ctrl-A puis Ctrl-X.'],
        ['Send a text, then a number written in decimal. Receive a byte and act on the LED.', 'Envoyer un texte, puis un nombre écrit en décimal. Recevoir un octet et agir sur la LED.'],
        ['Then towards the Nucleo or the Basys 3: draw the wiring, calculate the divider that brings 5 V down to 3.3 V, join the grounds, and only then plug in.', 'Ensuite vers la Nucleo ou la Basys 3 : dessiner le câblage, calculer le pont diviseur qui ramène 5 V à 3,3 V, relier les masses, et seulement alors brancher.'],
      ],
      check: [
        ['The text is readable from the first letter to the last, several minutes in a row.', 'Le texte est lisible de la première lettre à la dernière, plusieurs minutes de suite.'],
        ['The calculated error is within the limits of the data sheet, or its excess is explained.', 'L’erreur calculée est dans les limites de la datasheet, ou son dépassement est expliqué.'],
        ['A typed key has its effect at once.', 'Une touche tapée a son effet tout de suite.'],
      ],
      traps: [
        ['Opening the terminal restarts the board: the first bytes may be lost, and the bootloader blinks. It is normal.', 'Ouvrir le terminal redémarre la carte : les premiers octets peuvent se perdre, et le bootloader clignote. C’est normal.'],
        ['Terminal left open while flashing: the port is already taken.', 'Terminal resté ouvert pendant le flash : le port est déjà pris.'],
        ['A 5 V output of the Uno wired directly to a 3.3 V input can destroy it. Pins 0 and 1 are moreover already joined to the USB bridge.', 'Une sortie 5 V de l’Uno câblée directement sur une entrée 3,3 V peut la détruire. Les broches 0 et 1 sont en plus déjà reliées au pont USB.'],
        ['Digit sent as a number: the terminal shows the character whose code it is, not the digit.', 'Chiffre envoyé comme un nombre : le terminal affiche le caractère qui porte ce code, pas le chiffre.'],
      ],
      docs: [
        chip('chapter 20, “USART0”: table 20-1 (formula), tables 20-2 and 20-3 (error), table 20-7 (16 MHz)', 'chapitre 20, « USART0 » : tableau 20-1 (formule), tableaux 20-2 et 20-3 (erreur), tableau 20-7 (16 MHz)'),
        doc('picocom, manual', 'picocom, manuel', 'https://github.com/npat-efault/picocom'),
        doc('Arduino, UNO-TH Rev3e schematic: nets M8RXD and M8TXD', 'Arduino, schéma UNO-TH Rev3e : réseaux M8RXD et M8TXD', SCH),
      ],
    },
    {
      id: 'analog',
      name: ['Measure and dose', 'Mesurer et doser'],
      goal: ['Turning a knob makes an external LED brighter or dimmer, with no visible flicker.', 'Tourner un bouton rend une LED externe plus ou moins lumineuse, sans clignotement visible.'],
      why: ['It is the summary of the whole path: read the outside world, calculate, act on it, with everything written by hand. The serial link helps to see the values.', 'C’est le résumé de tout le chemin : lire le monde extérieur, calculer, agir dessus, avec tout écrit à la main. La liaison série aide à voir les valeurs.'],
      learn: ['bare-metal:adc', 'bare-metal:pwm'],
      parts: ['adc', 'timers', 'headers', 'output-driver', 'usart'],
      todo: [
        ['Wire the potentiometer: ends to 5V and GND, middle to A0. Predict the number for 0, 2.5 and 5 V.', 'Câbler le potentiomètre : extrémités sur 5V et GND, milieu sur A0. Prédire le nombre pour 0, 2,5 et 5 V.'],
        ['Choose the reference and the prescaler that puts the clock of the converter between 50 and 200 kHz. Start a measurement, wait for its end, send it to the terminal.', 'Choisir la référence et le prescaler qui met l’horloge du convertisseur entre 50 et 200 kHz. Lancer une mesure, attendre la fin, l’envoyer au terminal.'],
        ['Wire the external LED with its 330 Ω resistor on a pin marked `~`. Calculate its current first.', 'Câbler la LED externe avec sa résistance de 330 Ω sur une broche marquée `~`. Calculer d’abord son courant.'],
        ['Set an 8-bit timer in PWM on this pin, with a fixed value: a quarter, half, three quarters.', 'Régler un timer 8 bits en PWM sur cette broche, avec une valeur fixe : un quart, la moitié, trois quarts.'],
        ['Join the two: 10 bits measured, 8 bits commanded. Decide what to do with the two extra bits.', 'Relier les deux : 10 bits mesurés, 8 bits commandés. Décider quoi faire des deux bits en trop.'],
      ],
      check: [
        ['The number goes from about 0 to about 1,023 from one end to the other, without a jump.', 'Le nombre va d’environ 0 à environ 1 023 d’un bout à l’autre, sans saut.'],
        ['The brightness follows the knob, and the LED does not flicker.', 'La luminosité suit le bouton, et la LED ne clignote pas.'],
      ],
      traps: [
        ['Pin 13 has no PWM: hence the external LED. The six possible pins are marked `~`.', 'La broche 13 n’a pas de PWM : d’où la LED externe. Les six broches possibles sont marquées `~`.'],
        ['The PWM of the timer stays inside as long as the pin is not set as an output.', 'La PWM du timer reste à l’intérieur tant que la broche n’est pas réglée en sortie.'],
        ['Never more than 5 V on A0, and no external voltage on AREF with an internal reference selected.', 'Jamais plus de 5 V sur A0, et pas de tension externe sur AREF avec une référence interne choisie.'],
        ['Reading the high byte of the result first can mix two measurements. The data sheet imposes the order: `ADCL`, then `ADCH`.', 'Lire d’abord l’octet haut du résultat peut mélanger deux mesures. La datasheet impose l’ordre : `ADCL`, puis `ADCH`.'],
      ],
      docs: [
        chip('chapter 24, “Analog-to-Digital Converter”: prescaler, result, registers', 'chapitre 24, « Analog-to-Digital Converter » : prescaler, résultat, registres'),
        chip('chapter 15, “Fast PWM Mode”, and chapter 18 for timer 2', 'chapitre 15, « Fast PWM Mode », et chapitre 18 pour le timer 2'),
      ],
    },
  ],
  after: [
    ['Start again on the Nucleo-F401RE: same path, but 32 bits, 3.3 V, vectors that hold addresses and clocks to switch on.', 'Recommencer sur la Nucleo-F401RE : même chemin, mais 32 bits, 3,3 V, des vecteurs qui contiennent des adresses et des horloges à activer.'],
    ['Then the Basys 3: no more program, but a circuit that one describes. Its UART can answer the Uno, through a divider.', 'Puis la Basys 3 : plus de programme, mais un circuit que l’on décrit. Son UART peut répondre à l’Uno, à travers un pont diviseur.'],
    ['On the Uno itself: settings kept in EEPROM, an I²C sensor, sleep between two events, a watchdog.', 'Sur l’Uno elle-même : des réglages gardés en EEPROM, un capteur I²C, le sommeil entre deux événements, un watchdog.'],
    ['Reread `<avr/io.h>`, the startup of avr-libc and the Arduino core: everything they do has now been written once by hand.', 'Relire `<avr/io.h>`, le démarrage d’avr-libc et le core Arduino : tout ce qu’ils font a maintenant été écrit une fois à la main.'],
  ],
}
