// The map: the computing stack from physics to AI, each layer in one line,
// with what it takes from the layer below, what it gives the one above, and
// its main ideas, each in one line. A map, not a course: the lines say what
// a thing is and why it matters, and stop there. English, then French.

export type T = readonly [en: string, fr: string]

export interface Layer {
  id: string
  name: T
  line: T
  // what it relies on below, and what it hands to the layer above
  takes: T
  gives: T
  concepts: readonly (readonly [term: T, line: T])[]
}

// bottom to top: each layer is built on the one before it
export const stack: Layer[] = [
  {
    id: 'physics',
    name: ['Physics', 'Physique'],
    line: ['How charge, fields and energy behave in matter.', 'Comment la charge, les champs et l’énergie se comportent dans la matière.'],
    takes: ['Nature itself.', 'La nature elle-même.'],
    gives: ['The laws every device obeys.', 'Les lois auxquelles obéit tout composant.'],
    concepts: [
      [['Charge, voltage, current', 'Charge, tension, courant'], ['What moves in a circuit, what pushes it, and how much flows.', 'Ce qui circule dans un circuit, ce qui le pousse, et combien passe.']],
      [['Electric and magnetic fields', 'Champs électriques et magnétiques'], ['How charges act on each other at a distance, and how changing fields induce currents.', 'Comment les charges agissent à distance, et comment un champ qui varie induit un courant.']],
      [['Quantum states', 'États quantiques'], ['Electrons occupy discrete energy levels: the reason materials conduct or insulate.', 'Les électrons occupent des niveaux d’énergie discrets : la raison pour laquelle un matériau conduit ou isole.']],
      [['Energy bands', 'Bandes d’énergie'], ['In a solid, levels merge into bands; the gap between them makes a semiconductor.', 'Dans un solide, les niveaux fusionnent en bandes ; l’écart entre elles fait un semi-conducteur.']],
      [['Heat and energy', 'Chaleur et énergie'], ['Every operation dissipates energy as heat, which sets limits on speed and density.', 'Chaque opération dissipe de l’énergie en chaleur, ce qui borne la vitesse et la densité.']],
    ],
  },
  {
    id: 'materials',
    name: ['Materials', 'Matériaux'],
    line: ['The substances chips are made of, and how their properties are tuned.', 'Les matières dont sont faites les puces, et comment on règle leurs propriétés.'],
    takes: ['Atoms, bonds and bands.', 'Les atomes, les liaisons et les bandes.'],
    gives: ['Pure, controllable semiconductor.', 'Un semi-conducteur pur et contrôlable.'],
    concepts: [
      [['Silicon', 'Silicium'], ['An abundant semiconductor that grows a stable insulating oxide: the base of nearly every chip.', 'Un semi-conducteur abondant qui forme un oxyde isolant stable : la base de presque toutes les puces.']],
      [['Crystal structure', 'Structure cristalline'], ['Atoms in a regular lattice; defects in it change how charge moves.', 'Des atomes en réseau régulier ; ses défauts changent la façon dont la charge circule.']],
      [['Doping', 'Dopage'], ['A few foreign atoms add free electrons (n-type) or holes (p-type).', 'Quelques atomes étrangers ajoutent des électrons libres (type n) ou des trous (type p).']],
      [['Oxides and insulators', 'Oxydes et isolants'], ['Thin insulating layers separate and control conducting regions.', 'De fines couches isolantes séparent et commandent les zones conductrices.']],
      [['Metals and interconnect', 'Métaux et interconnexions'], ['Copper and aluminium wires join billions of devices.', 'Des fils de cuivre et d’aluminium relient des milliards de composants.']],
    ],
  },
  {
    id: 'devices',
    name: ['Semiconductor devices', 'Composants semi-conducteurs'],
    line: ['Switches and amplifiers made from doped silicon.', 'Des interrupteurs et des amplificateurs faits de silicium dopé.'],
    takes: ['Doped, layered material.', 'Une matière dopée, en couches.'],
    gives: ['A switch controlled by a voltage.', 'Un interrupteur commandé par une tension.'],
    concepts: [
      [['p–n junction', 'Jonction p–n'], ['Where p and n regions meet, current flows one way: the diode.', 'Là où se touchent les zones p et n, le courant ne passe que dans un sens : la diode.']],
      [['Transistor', 'Transistor'], ['A small signal controls a large one; used as an amplifier or as a switch.', 'Un petit signal en commande un grand ; amplificateur ou interrupteur.']],
      [['MOSFET', 'MOSFET'], ['A gate voltage opens or closes a channel under an oxide: the transistor in every chip.', 'Une tension de grille ouvre ou ferme un canal sous un oxyde : le transistor de toutes les puces.']],
      [['CMOS', 'CMOS'], ['Paired n- and p-type transistors draw power mainly when they switch.', 'Des transistors n et p appariés ne consomment surtout qu’en basculant.']],
      [['Scaling and leakage', 'Miniaturisation et fuites'], ['Smaller transistors are faster and denser, until leakage current and heat push back.', 'Des transistors plus petits sont plus rapides et plus denses, jusqu’à ce que les fuites et la chaleur résistent.']],
    ],
  },
  {
    id: 'fabrication',
    name: ['Fabrication', 'Fabrication'],
    line: ['How billions of devices are printed onto a wafer, tested and packaged.', 'Comment des milliards de composants sont imprimés sur une plaquette, testés et mis en boîtier.'],
    takes: ['Device designs and pure silicon.', 'Des dessins de composants et du silicium pur.'],
    gives: ['Working chips, by the million.', 'Des puces qui marchent, par millions.'],
    concepts: [
      [['Wafers', 'Plaquettes'], ['Thin discs cut from a single silicon crystal, carrying hundreds of chips.', 'De fins disques taillés dans un monocristal de silicium, qui portent des centaines de puces.']],
      [['Photolithography', 'Photolithographie'], ['Light through a mask draws each layer’s pattern; its wavelength sets how small features go.', 'La lumière à travers un masque dessine chaque couche ; sa longueur d’onde fixe la finesse des motifs.']],
      [['Deposition and etching', 'Dépôt et gravure'], ['Add a layer of material, then remove it where the pattern says.', 'Ajouter une couche de matière, puis l’enlever là où le motif le dit.']],
      [['Implantation', 'Implantation'], ['Fire dopant ions into the silicon to form the device regions.', 'Projeter des ions dopants dans le silicium pour former les zones des composants.']],
      [['Yield, test and packaging', 'Rendement, test et boîtier'], ['Not every chip works: each is tested, then sealed with pins to reach the board.', 'Toutes les puces ne marchent pas : chacune est testée, puis scellée avec des broches pour rejoindre la carte.']],
    ],
  },
  {
    id: 'circuits',
    name: ['Circuits and boards', 'Circuits et cartes'],
    line: ['Components wired together on a board, with power and clean signals.', 'Des composants câblés sur une carte, avec une alimentation et des signaux propres.'],
    takes: ['Packaged chips and components.', 'Des puces en boîtier et des composants.'],
    gives: ['Reliable voltages that mean 0 or 1.', 'Des tensions fiables qui veulent dire 0 ou 1.'],
    concepts: [
      [['Circuit analysis', 'Analyse de circuits'], ['Ohm’s and Kirchhoff’s laws predict voltages and currents in a network.', 'Les lois d’Ohm et de Kirchhoff prédisent tensions et courants dans un réseau.']],
      [['Power and decoupling', 'Alimentation et découplage'], ['Regulators and capacitors keep the supply steady when chips draw sudden current.', 'Régulateurs et condensateurs gardent l’alimentation stable quand les puces tirent un courant brusque.']],
      [['Signal integrity', 'Intégrité du signal'], ['At high speed, wires behave like transmission lines: reflections and noise blur the bits.', 'À haute vitesse, un fil se comporte en ligne de transmission : réflexions et bruit brouillent les bits.']],
      [['Printed circuit boards', 'Circuits imprimés'], ['Copper layers on a board route signals and give each one a return path.', 'Des couches de cuivre routent les signaux et donnent à chacun un chemin de retour.']],
      [['Analog to digital', 'De l’analogique au numérique'], ['Converters turn continuous voltages into numbers, and back.', 'Des convertisseurs changent les tensions continues en nombres, et inversement.']],
    ],
  },
  {
    id: 'logic',
    name: ['Digital logic', 'Logique numérique'],
    line: ['Ones and zeros combined into decisions, arithmetic and memory.', 'Des uns et des zéros combinés en décisions, en calculs et en mémoire.'],
    takes: ['Switches that hold 0 or 1.', 'Des interrupteurs qui tiennent 0 ou 1.'],
    gives: ['Adders, registers and state machines.', 'Des additionneurs, des registres et des automates.'],
    concepts: [
      [['Boolean algebra', 'Algèbre de Boole'], ['AND, OR and NOT as an algebra: any yes/no function can be written with them.', 'ET, OU et NON comme une algèbre : toute fonction oui/non s’écrit avec eux.']],
      [['Logic gates', 'Portes logiques'], ['A few transistors that compute one Boolean operation.', 'Quelques transistors qui calculent une opération booléenne.']],
      [['Combinational logic', 'Logique combinatoire'], ['Outputs depend only on current inputs: adders, multiplexers, decoders.', 'Les sorties ne dépendent que des entrées : additionneurs, multiplexeurs, décodeurs.']],
      [['Sequential logic', 'Logique séquentielle'], ['Flip-flops and a clock add memory, so outputs depend on the past too.', 'Bascules et horloge ajoutent la mémoire : les sorties dépendent aussi du passé.']],
      [['Finite-state machines', 'Machines à états finis'], ['A set of states and rules for moving between them: the shape of every controller.', 'Des états et des règles pour passer de l’un à l’autre : la forme de tout contrôleur.']],
      [['Arithmetic logic unit', 'Unité arithmétique et logique'], ['The block that adds, subtracts and compares inside a processor.', 'Le bloc qui additionne, soustrait et compare dans un processeur.']],
    ],
  },
  {
    id: 'chip-design',
    name: ['Chip design', 'Conception de puces'],
    line: ['Describing hardware as code, then turning it into a layout.', 'Décrire le matériel comme du code, puis en faire un dessin de puce.'],
    takes: ['Gates and flip-flops.', 'Des portes et des bascules.'],
    gives: ['A processor, verified and ready to make.', 'Un processeur vérifié, prêt à fabriquer.'],
    concepts: [
      [['Hardware description', 'Description matérielle'], ['Verilog and VHDL describe circuits at the register-transfer level.', 'Verilog et VHDL décrivent les circuits au niveau des transferts entre registres.']],
      [['Synthesis', 'Synthèse'], ['Tools turn that description into a netlist of real gates.', 'Des outils changent cette description en une liste de vraies portes.']],
      [['Timing analysis', 'Analyse temporelle'], ['Checks that every signal arrives within one clock period.', 'Vérifie que chaque signal arrive en une période d’horloge.']],
      [['Verification', 'Vérification'], ['Simulation and formal proof catch bugs before a costly fabrication run.', 'Simulation et preuve formelle trouvent les bogues avant une fabrication coûteuse.']],
      [['Physical design', 'Conception physique'], ['Placing and wiring the gates on silicon.', 'Placer et relier les portes sur le silicium.']],
      [['FPGA and ASIC', 'FPGA et ASIC'], ['Reprogrammable chips for flexibility, custom chips for speed and efficiency.', 'Des puces reprogrammables pour la souplesse, des puces sur mesure pour la vitesse et l’efficacité.']],
    ],
  },
  {
    id: 'architecture',
    name: ['Computer architecture', 'Architecture des ordinateurs'],
    line: ['How a processor runs instructions, fast, and in parallel.', 'Comment un processeur exécute des instructions, vite et en parallèle.'],
    takes: ['Logic blocks on a chip.', 'Des blocs logiques sur une puce.'],
    gives: ['An instruction set software can target.', 'Un jeu d’instructions que le logiciel peut viser.'],
    concepts: [
      [['Stored program', 'Programme enregistré'], ['Instructions live in memory like data, so a machine can run any program.', 'Les instructions sont en mémoire comme les données : une machine peut lancer n’importe quel programme.']],
      [['Instruction set (ISA)', 'Jeu d’instructions (ISA)'], ['The contract between hardware and software: x86, ARM, RISC-V.', 'Le contrat entre matériel et logiciel : x86, ARM, RISC-V.']],
      [['Pipelining', 'Pipeline'], ['Overlap the steps of many instructions, like an assembly line.', 'Chevaucher les étapes de plusieurs instructions, comme une chaîne de montage.']],
      [['Caches', 'Caches'], ['Small fast memories near the core hide the slowness of main memory.', 'De petites mémoires rapides près du cœur masquent la lenteur de la mémoire principale.']],
      [['Out-of-order and speculation', 'Exécution dans le désordre et spéculation'], ['Run instructions as soon as their inputs are ready, guessing branches ahead.', 'Exécuter les instructions dès que leurs entrées sont prêtes, en devinant les branchements.']],
      [['Multicore and GPUs', 'Multicœur et GPU'], ['Many cores, or thousands of simple ones, working at once.', 'Plusieurs cœurs, ou des milliers de cœurs simples, qui travaillent en même temps.']],
    ],
  },
  {
    id: 'memory',
    name: ['Memory and storage', 'Mémoire et stockage'],
    line: ['Where bits are kept: fast and volatile, or slow and lasting.', 'Là où l’on garde les bits : vite et volatil, ou lent et durable.'],
    takes: ['Cells built from devices.', 'Des cellules faites de composants.'],
    gives: ['Addressable bytes, kept or lost on power-off.', 'Des octets adressables, gardés ou perdus à l’extinction.'],
    concepts: [
      [['Memory hierarchy', 'Hiérarchie mémoire'], ['Registers, caches, RAM, disk: each level larger and slower than the last.', 'Registres, caches, RAM, disque : chaque niveau plus grand et plus lent que le précédent.']],
      [['DRAM', 'DRAM'], ['A capacitor per bit, refreshed constantly: the computer’s main memory.', 'Un condensateur par bit, rafraîchi sans cesse : la mémoire principale.']],
      [['SRAM', 'SRAM'], ['Six transistors per bit, fast and costly: the stuff of caches.', 'Six transistors par bit, rapide et coûteuse : la matière des caches.']],
      [['Flash', 'Mémoire flash'], ['Charge trapped in a gate keeps data without power: SSDs and phones.', 'Une charge piégée dans une grille garde les données sans courant : SSD et téléphones.']],
      [['Disks', 'Disques'], ['Magnetic platters, cheap and large, read by a moving head.', 'Des plateaux magnétiques, bon marché et grands, lus par une tête mobile.']],
    ],
  },
  {
    id: 'firmware',
    name: ['Firmware and boot', 'Firmware et démarrage'],
    line: ['The first code a machine runs, and the code inside small devices.', 'Le premier code qu’exécute une machine, et le code des petits appareils.'],
    takes: ['A processor, memory and devices.', 'Un processeur, de la mémoire et des périphériques.'],
    gives: ['Initialized hardware, and a kernel started.', 'Un matériel initialisé, et un noyau lancé.'],
    concepts: [
      [['Boot sequence', 'Séquence de démarrage'], ['From reset, firmware (BIOS or UEFI) tests the hardware and loads a bootloader.', 'Après le reset, le firmware (BIOS ou UEFI) teste le matériel et charge un chargeur d’amorçage.']],
      [['Microcontrollers', 'Microcontrôleurs'], ['A processor, memory and inputs/outputs on one cheap chip, inside most devices.', 'Un processeur, de la mémoire et des entrées-sorties sur une puce bon marché, dans la plupart des appareils.']],
      [['Memory-mapped I/O', 'E/S mappées en mémoire'], ['Devices appear as addresses: writing to one starts a motor or sends a byte.', 'Les périphériques apparaissent comme des adresses : y écrire lance un moteur ou envoie un octet.']],
      [['Interrupts', 'Interruptions'], ['A device stops the processor to say “something happened”.', 'Un périphérique arrête le processeur pour dire « il s’est passé quelque chose ».']],
      [['DMA', 'DMA'], ['Devices copy data to memory on their own, freeing the processor.', 'Les périphériques copient les données en mémoire eux-mêmes, et libèrent le processeur.']],
      [['Real-time', 'Temps réel'], ['Software that must answer before a deadline, every time.', 'Du logiciel qui doit répondre avant une échéance, à chaque fois.']],
    ],
  },
  {
    id: 'os',
    name: ['Operating systems', 'Systèmes d’exploitation'],
    line: ['The kernel that shares one machine between many programs, safely.', 'Le noyau qui partage une machine entre de nombreux programmes, en sécurité.'],
    takes: ['Raw hardware, after boot.', 'Le matériel brut, après le démarrage.'],
    gives: ['Processes, files and system calls.', 'Des processus, des fichiers et des appels système.'],
    concepts: [
      [['Kernel and system calls', 'Noyau et appels système'], ['The privileged core; programs ask it for anything that touches hardware.', 'Le cœur privilégié ; les programmes lui demandent tout ce qui touche au matériel.']],
      [['Processes and threads', 'Processus et threads'], ['Each program runs as if alone, with its own memory and flow of control.', 'Chaque programme tourne comme s’il était seul, avec sa mémoire et son fil d’exécution.']],
      [['Scheduling', 'Ordonnancement'], ['Deciding which task runs on which core, and for how long.', 'Décider quelle tâche tourne sur quel cœur, et combien de temps.']],
      [['Virtual memory', 'Mémoire virtuelle'], ['Each process sees its own address space; pages map it onto physical RAM.', 'Chaque processus voit son propre espace d’adresses ; des pages le relient à la RAM physique.']],
      [['File systems', 'Systèmes de fichiers'], ['Named files and folders on top of raw blocks of storage.', 'Des fichiers et dossiers nommés au-dessus de blocs bruts de stockage.']],
      [['Drivers', 'Pilotes'], ['Code that speaks one device’s language for the rest of the kernel.', 'Du code qui parle la langue d’un périphérique pour le reste du noyau.']],
      [['Virtualization', 'Virtualisation'], ['Run whole operating systems as guests on one machine.', 'Faire tourner des systèmes entiers comme invités sur une seule machine.']],
    ],
  },
  {
    id: 'languages',
    name: ['Languages and compilers', 'Langages et compilateurs'],
    line: ['Ways to write programs people can read, turned into instructions machines run.', 'Des façons d’écrire des programmes lisibles, changées en instructions que la machine exécute.'],
    takes: ['An instruction set and an OS.', 'Un jeu d’instructions et un système.'],
    gives: ['Programs, libraries and abstractions.', 'Des programmes, des bibliothèques et des abstractions.'],
    concepts: [
      [['Machine code and assembly', 'Code machine et assembleur'], ['Instructions as numbers, and their readable names.', 'Les instructions sous forme de nombres, et leurs noms lisibles.']],
      [['Compilers', 'Compilateurs'], ['Translate a whole program into machine code ahead of time, optimizing it.', 'Traduire tout un programme en code machine à l’avance, en l’optimisant.']],
      [['Interpreters and VMs', 'Interpréteurs et machines virtuelles'], ['Run a program step by step, or compile it while it runs.', 'Exécuter un programme pas à pas, ou le compiler pendant qu’il tourne.']],
      [['Types', 'Types'], ['Rules that say what a value can be, catching mistakes before they run.', 'Des règles qui disent ce qu’une valeur peut être, et attrapent les erreurs avant l’exécution.']],
      [['Memory management', 'Gestion de la mémoire'], ['By hand, by a garbage collector, or by ownership rules as in Rust.', 'À la main, par un ramasse-miettes, ou par des règles de possession comme en Rust.']],
      [['Paradigms', 'Paradigmes'], ['Procedural, object-oriented, functional: ways to organize a program.', 'Procédural, objet, fonctionnel : des façons d’organiser un programme.']],
    ],
  },
  {
    id: 'networks',
    name: ['Networks', 'Réseaux'],
    line: ['How machines exchange data, from one cable to the whole Internet.', 'Comment les machines échangent des données, d’un câble à tout Internet.'],
    takes: ['Links that carry bits.', 'Des liens qui transportent des bits.'],
    gives: ['Reliable streams between any two programs.', 'Des flux fiables entre deux programmes quelconques.'],
    concepts: [
      [['Layers', 'Couches'], ['Each protocol solves one problem and relies on the one beneath.', 'Chaque protocole règle un problème et s’appuie sur celui du dessous.']],
      [['Packet switching', 'Commutation de paquets'], ['Data cut into packets that travel independently and share the links.', 'Des données découpées en paquets qui voyagent seuls et partagent les liens.']],
      [['Ethernet and Wi-Fi', 'Ethernet et Wi-Fi'], ['How machines on the same local network take turns to send.', 'Comment les machines d’un même réseau local se partagent la parole.']],
      [['IP and routing', 'IP et routage'], ['Addresses for every machine, and routers that pass packets toward them.', 'Une adresse par machine, et des routeurs qui leur font suivre les paquets.']],
      [['TCP and UDP', 'TCP et UDP'], ['An ordered, reliable stream, or fast datagrams without guarantees.', 'Un flux ordonné et fiable, ou des datagrammes rapides sans garantie.']],
      [['DNS', 'DNS'], ['Turns names like devutils-org.com into addresses.', 'Change les noms comme devutils-org.com en adresses.']],
    ],
  },
  {
    id: 'data',
    name: ['Data', 'Données'],
    line: ['How information is encoded, stored, queried and kept consistent.', 'Comment l’information est codée, rangée, interrogée et gardée cohérente.'],
    takes: ['Files, memory and programs.', 'Des fichiers, de la mémoire et des programmes.'],
    gives: ['Data you can ask questions of and trust.', 'Des données qu’on peut interroger et croire.'],
    concepts: [
      [['Encoding', 'Codage'], ['Numbers, text (ASCII, Unicode) and images as bits.', 'Les nombres, le texte (ASCII, Unicode) et les images sous forme de bits.']],
      [['Relational model', 'Modèle relationnel'], ['Data as tables of values, queried by what it contains rather than where it is.', 'Des données en tables de valeurs, interrogées par ce qu’elles contiennent plutôt que par leur place.']],
      [['SQL', 'SQL'], ['A language to ask a database for exactly the rows you want.', 'Un langage pour demander à une base exactement les lignes voulues.']],
      [['Transactions', 'Transactions'], ['Groups of changes that happen entirely or not at all.', 'Des groupes de changements qui ont lieu entièrement ou pas du tout.']],
      [['Indexes', 'Index'], ['Sorted structures that find one record among billions quickly.', 'Des structures triées qui retrouvent vite un enregistrement parmi des milliards.']],
      [['Compression', 'Compression'], ['Fewer bits for the same information, with or without loss.', 'Moins de bits pour la même information, avec ou sans perte.']],
    ],
  },
  {
    id: 'distributed',
    name: ['Distributed systems', 'Systèmes distribués'],
    line: ['Many machines acting as one, despite delays and failures.', 'De nombreuses machines qui agissent comme une seule, malgré les délais et les pannes.'],
    takes: ['Machines joined by a network.', 'Des machines reliées par un réseau.'],
    gives: ['Services that stay up and scale.', 'Des services qui tiennent et passent à l’échelle.'],
    concepts: [
      [['Time and order', 'Temps et ordre'], ['Without a shared clock, machines agree on what happened before what.', 'Sans horloge commune, les machines s’accordent sur ce qui s’est passé avant quoi.']],
      [['Replication', 'Réplication'], ['Copies of the data on several machines, so one failure loses nothing.', 'Des copies des données sur plusieurs machines : une panne ne fait rien perdre.']],
      [['Consensus', 'Consensus'], ['Paxos and Raft let machines agree on one value even when some fail.', 'Paxos et Raft font s’accorder des machines sur une valeur même si certaines tombent.']],
      [['Containers', 'Conteneurs'], ['A program packed with its dependencies, isolated by the kernel.', 'Un programme emballé avec ses dépendances, isolé par le noyau.']],
      [['Cloud', 'Cloud'], ['Rented machines, storage and services, started in seconds.', 'Des machines, du stockage et des services loués, lancés en quelques secondes.']],
    ],
  },
  {
    id: 'applications',
    name: ['Applications and interfaces', 'Applications et interfaces'],
    line: ['What people actually use: windows, the Web, search, everyday software.', 'Ce que les gens utilisent vraiment : fenêtres, Web, recherche, logiciels du quotidien.'],
    takes: ['An OS, a network and data.', 'Un système, un réseau et des données.'],
    gives: ['Tools in people’s hands.', 'Des outils entre les mains des gens.'],
    concepts: [
      [['Graphical interfaces', 'Interfaces graphiques'], ['Windows, icons, a pointer: acting on what you see.', 'Fenêtres, icônes, pointeur : agir sur ce qu’on voit.']],
      [['Hypertext', 'Hypertexte'], ['Documents that link to other documents.', 'Des documents qui pointent vers d’autres documents.']],
      [['The Web', 'Le Web'], ['URLs, HTTP and HTML: hypertext across the Internet.', 'URL, HTTP et HTML : l’hypertexte à travers Internet.']],
      [['Search', 'Recherche'], ['Index the documents, then rank them for a query.', 'Indexer les documents, puis les classer pour une requête.']],
      [['Personal software', 'Logiciels personnels'], ['Spreadsheets, editors and browsers that made computers useful to everyone.', 'Tableurs, éditeurs et navigateurs qui ont rendu l’ordinateur utile à tous.']],
    ],
  },
  {
    id: 'ai',
    name: ['Machine learning and AI', 'Apprentissage automatique et IA'],
    line: ['Programs that learn their behaviour from data instead of rules.', 'Des programmes qui apprennent leur comportement des données plutôt que de règles.'],
    takes: ['Data, and massively parallel hardware.', 'Des données, et un matériel massivement parallèle.'],
    gives: ['Models that classify, predict and generate.', 'Des modèles qui classent, prédisent et génèrent.'],
    concepts: [
      [['Neural networks', 'Réseaux de neurones'], ['Layers of weighted sums and simple functions, adjusted to fit examples.', 'Des couches de sommes pondérées et de fonctions simples, ajustées sur des exemples.']],
      [['Training', 'Entraînement'], ['Backpropagation and gradient descent nudge millions of weights toward fewer errors.', 'La rétropropagation et la descente de gradient poussent des millions de poids vers moins d’erreurs.']],
      [['Deep learning', 'Apprentissage profond'], ['Many layers, lots of data and GPUs: the shift visible from 2012.', 'Beaucoup de couches, de données et de GPU : le tournant visible dès 2012.']],
      [['Transformers', 'Transformers'], ['Attention lets every token weigh every other: the architecture of large language models.', 'L’attention fait peser chaque élément sur tous les autres : l’architecture des grands modèles de langage.']],
      [['Inference', 'Inférence'], ['Running a trained model, often on specialized hardware.', 'Faire tourner un modèle entraîné, souvent sur du matériel spécialisé.']],
    ],
  },
]

// beside the stack: ideas every layer uses
export const rails: Layer[] = [
  {
    id: 'foundations',
    name: ['Foundations', 'Fondations'],
    line: ['Mathematics, logic and information: the ideas under every layer.', 'Mathématiques, logique et information : les idées sous chaque couche.'],
    takes: ['Reasoning.', 'Le raisonnement.'],
    gives: ['What can be computed, and how well.', 'Ce qu’on peut calculer, et à quel prix.'],
    concepts: [
      [['Logic', 'Logique'], ['Rules for valid reasoning, from syllogisms to formal languages.', 'Les règles du raisonnement valide, des syllogismes aux langages formels.']],
      [['Number systems', 'Systèmes de numération'], ['Positional notation, zero and binary: numbers a machine can hold.', 'Notation positionnelle, zéro et binaire : des nombres qu’une machine peut tenir.']],
      [['Computability', 'Calculabilité'], ['What any procedure can or cannot compute: Turing machines, lambda calculus.', 'Ce qu’une procédure peut ou ne peut pas calculer : machines de Turing, lambda-calcul.']],
      [['Algorithms and complexity', 'Algorithmes et complexité'], ['Step-by-step methods, and how their cost grows with the input.', 'Des méthodes pas à pas, et la croissance de leur coût avec l’entrée.']],
      [['Information theory', 'Théorie de l’information'], ['Measuring information in bits, and sending it reliably through noise.', 'Mesurer l’information en bits, et la transmettre fiablement malgré le bruit.']],
    ],
  },
  {
    id: 'security',
    name: ['Security', 'Sécurité'],
    line: ['Keeping secrets, proving identity and isolating what must not mix, at every layer.', 'Garder des secrets, prouver une identité et isoler ce qui ne doit pas se mêler, à chaque couche.'],
    takes: ['Every layer’s weaknesses.', 'Les faiblesses de chaque couche.'],
    gives: ['Confidentiality, integrity, trust.', 'Confidentialité, intégrité, confiance.'],
    concepts: [
      [['Symmetric encryption', 'Chiffrement symétrique'], ['One shared key to lock and unlock.', 'Une clé partagée pour fermer et ouvrir.']],
      [['Public-key cryptography', 'Cryptographie à clé publique'], ['A public key to lock, a private one to open: secure contact between strangers.', 'Une clé publique pour fermer, une privée pour ouvrir : un contact sûr entre inconnus.']],
      [['Hashes and signatures', 'Empreintes et signatures'], ['Prove that data was not changed, and who produced it.', 'Prouver qu’une donnée n’a pas changé, et qui l’a produite.']],
      [['Isolation', 'Isolation'], ['Privilege levels, memory protection and sandboxes keep programs apart.', 'Niveaux de privilège, protection mémoire et bacs à sable séparent les programmes.']],
    ],
  },
]

export const allLayers = [...stack, ...rails]
export const layerOf = (id: string) => {
  const layer = allLayers.find((l) => l.id === id)
  if (!layer) throw new Error(`src/stack/layers.ts: no layer ${id}`)
  return layer
}
