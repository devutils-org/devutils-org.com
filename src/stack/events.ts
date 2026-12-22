// The history: what happened, in order, at which layer, and who did it.
// One line per event; the source is the encyclopedia article that dates it.
// Negative years are BCE.

import type { T } from './layers.ts'

export interface Event {
  id: string
  year: number
  circa?: boolean
  layer: string
  title: T
  line: T
  figures: string[]
  source: string
}

type Row = readonly [id: string, year: number, layer: string, title: T, line: T, figures: string[], wiki: string, circa?: 'c']

const rows: Row[] = [
  ['syllogism', -350, 'foundations', ['Aristotle’s syllogistic', 'La syllogistique d’Aristote'], ['The first formal account of valid deduction.', 'La première théorie formelle de la déduction valide.'], ['aristotle'], 'Syllogism', 'c'],
  ['elements', -300, 'foundations', ['Euclid’s Elements', 'Les Éléments d’Euclide'], ['Axioms, definitions, then proofs: a method that lasts.', 'Axiomes, définitions, puis preuves : une méthode qui dure.'], ['euclid'], 'Euclid%27s_Elements', 'c'],
  ['zero', 628, 'foundations', ['Zero becomes a number', 'Le zéro devient un nombre'], ['Brahmagupta gives rules for arithmetic with zero and negatives.', 'Brahmagupta donne les règles du calcul avec zéro et les négatifs.'], ['brahmagupta'], 'Brahmasphutasiddhanta'],
  ['algebra', 825, 'foundations', ['Al-Khwarizmi’s arithmetic and algebra', 'L’arithmétique et l’algèbre d’al-Khwarizmi'], ['Hindu-Arabic numerals and step-by-step methods reach a wide readership.', 'Les chiffres indo-arabes et des méthodes pas à pas touchent un large lectorat.'], ['al-khwarizmi'], 'Muhammad_ibn_Musa_al-Khwarizmi', 'c'],
  ['pascaline', 1642, 'architecture', ['The Pascaline', 'La Pascaline'], ['A mechanical calculator that adds and carries.', 'Une calculatrice mécanique qui additionne avec retenue.'], ['blaise-pascal'], 'Pascal%27s_calculator'],
  ['binary', 1703, 'foundations', ['Binary arithmetic published', 'L’arithmétique binaire publiée'], ['Leibniz shows how to compute with only 0 and 1.', 'Leibniz montre comment calculer avec seulement 0 et 1.'], ['gottfried-leibniz'], 'Binary_number'],
  ['jacquard', 1804, 'architecture', ['Jacquard’s punched-card loom', 'Le métier Jacquard à cartes perforées'], ['A chain of cards controls a pattern: instructions stored outside the machine.', 'Une chaîne de cartes commande un motif : des instructions hors de la machine.'], ['joseph-marie-jacquard'], 'Jacquard_machine'],
  ['difference-engine', 1822, 'architecture', ['Babbage’s Difference Engine', 'La machine à différences de Babbage'], ['A machine to compute and print mathematical tables.', 'Une machine pour calculer et imprimer des tables mathématiques.'], ['charles-babbage'], 'Difference_engine'],
  ['lovelace-notes', 1843, 'languages', ['Lovelace’s notes', 'Les notes de Lovelace'], ['A program for the Analytical Engine, and the idea that it could handle more than numbers.', 'Un programme pour la machine analytique, et l’idée qu’elle traiterait plus que des nombres.'], ['ada-lovelace', 'charles-babbage'], 'Analytical_engine'],
  ['laws-of-thought', 1854, 'foundations', ['Boole’s Laws of Thought', 'Les Lois de la pensée de Boole'], ['Logic written as algebra.', 'La logique écrite comme une algèbre.'], ['george-boole'], 'The_Laws_of_Thought'],
  ['begriffsschrift', 1879, 'foundations', ['Frege’s Begriffsschrift', 'La Begriffsschrift de Frege'], ['A formal language for logic, with quantifiers.', 'Un langage formel pour la logique, avec quantificateurs.'], ['gottlob-frege'], 'Begriffsschrift'],
  ['tabulator', 1890, 'data', ['Punched cards count a census', 'Des cartes perforées comptent un recensement'], ['Hollerith’s tabulators process the US census.', 'Les tabulatrices de Hollerith traitent le recensement américain.'], ['herman-hollerith'], 'Tabulating_machine'],
  ['incompleteness', 1931, 'foundations', ['Gödel’s incompleteness', 'L’incomplétude de Gödel'], ['A consistent formal system rich enough for arithmetic cannot prove all its truths.', 'Un système formel cohérent et assez riche pour l’arithmétique ne prouve pas toutes ses vérités.'], ['kurt-godel', 'david-hilbert'], 'G%C3%B6del%27s_incompleteness_theorems'],
  ['computable-numbers', 1936, 'foundations', ['Turing machines and the lambda calculus', 'Machines de Turing et lambda-calcul'], ['Two models of computation, and problems no algorithm can solve.', 'Deux modèles du calcul, et des problèmes qu’aucun algorithme ne résout.'], ['alan-turing', 'alonzo-church'], 'Turing_machine'],
  ['switching-circuits', 1937, 'logic', ['Logic designs circuits', 'La logique conçoit les circuits'], ['Shannon shows Boolean algebra can design relay switching circuits.', 'Shannon montre que l’algèbre de Boole conçoit les circuits à relais.'], ['claude-shannon', 'george-boole'], 'A_Symbolic_Analysis_of_Relay_and_Switching_Circuits'],
  ['z3', 1941, 'architecture', ['Zuse’s Z3', 'La Z3 de Zuse'], ['A working, program-controlled electromechanical computer.', 'Un ordinateur électromécanique commandé par programme, qui fonctionne.'], ['konrad-zuse'], 'Z3_(computer)'],
  ['abc', 1942, 'architecture', ['The Atanasoff–Berry Computer', 'L’ordinateur Atanasoff–Berry'], ['Electronic, binary arithmetic for solving equations.', 'Un calcul électronique et binaire pour résoudre des équations.'], ['john-atanasoff', 'clifford-berry'], 'Atanasoff%E2%80%93Berry_computer'],
  ['mark-i', 1944, 'architecture', ['Harvard Mark I', 'Le Harvard Mark I'], ['A large electromechanical calculator, built with IBM.', 'Un grand calculateur électromécanique, construit avec IBM.'], ['howard-aiken', 'grace-hopper'], 'Harvard_Mark_I'],
  ['eniac', 1945, 'architecture', ['ENIAC', 'L’ENIAC'], ['The first general-purpose electronic computer, programmed by six women.', 'Le premier ordinateur électronique généraliste, programmé par six femmes.'], ['presper-eckert', 'john-mauchly', 'betty-holberton', 'jean-bartik', 'kay-mcnulty', 'marlyn-meltzer', 'ruth-teitelbaum', 'frances-spence'], 'ENIAC'],
  ['edvac-report', 1945, 'architecture', ['The stored-program design', 'L’architecture à programme enregistré'], ['Von Neumann’s report on the EDVAC puts program and data in the same memory.', 'Le rapport de von Neumann sur l’EDVAC met programme et données dans la même mémoire.'], ['john-von-neumann'], 'First_Draft_of_a_Report_on_the_EDVAC'],
  ['memex', 1945, 'applications', ['As We May Think', 'As We May Think'], ['Bush imagines the Memex, a linked personal library.', 'Bush imagine le Memex, une bibliothèque personnelle reliée.'], ['vannevar-bush'], 'As_We_May_Think'],
  ['transistor', 1947, 'devices', ['The transistor', 'Le transistor'], ['A point-contact transistor works at Bell Labs.', 'Un transistor à pointes fonctionne aux Bell Labs.'], ['john-bardeen', 'walter-brattain', 'william-shockley'], 'Transistor'],
  ['baby', 1948, 'architecture', ['The Manchester Baby runs a stored program', 'Le Manchester Baby exécute un programme enregistré'], ['The first program held in electronic memory runs, on 21 June.', 'Le premier programme tenu en mémoire électronique tourne, le 21 juin.'], [], 'Manchester_Baby'],
  ['information-theory', 1948, 'foundations', ['A Mathematical Theory of Communication', 'Une théorie mathématique de la communication'], ['Information measured in bits, and the limits of a noisy channel.', 'L’information mesurée en bits, et les limites d’un canal bruité.'], ['claude-shannon'], 'A_Mathematical_Theory_of_Communication'],
  ['cybernetics', 1948, 'foundations', ['Cybernetics', 'La cybernétique'], ['Wiener’s book on control and communication through feedback.', 'Le livre de Wiener sur le contrôle et la communication par rétroaction.'], ['norbert-wiener'], 'Cybernetics:_Or_Control_and_Communication_in_the_Animal_and_the_Machine'],
  ['hamming-code', 1950, 'foundations', ['Error-correcting codes', 'Les codes correcteurs'], ['Hamming codes find and fix a flipped bit.', 'Les codes de Hamming trouvent et réparent un bit inversé.'], ['richard-hamming'], 'Hamming_code'],
  ['mesm', 1951, 'architecture', ['MESM', 'La MESM'], ['Lebedev’s team in Kyiv runs one of continental Europe’s first electronic computers.', 'L’équipe de Lebedev à Kyiv fait tourner l’un des premiers ordinateurs électroniques d’Europe continentale.'], ['sergei-lebedev'], 'MESM'],
  ['a0', 1952, 'languages', ['A-0, an early compiler', 'A-0, un des premiers compilateurs'], ['Hopper’s system turns symbolic code into machine instructions.', 'Le système de Hopper change du code symbolique en instructions machine.'], ['grace-hopper'], 'A-0_System'],
  ['core-memory', 1953, 'memory', ['Magnetic-core memory', 'La mémoire à tores magnétiques'], ['Whirlwind gets fast, reliable core memory; it rules for two decades.', 'Le Whirlwind reçoit une mémoire à tores rapide et fiable ; elle domine deux décennies.'], ['jay-forrester', 'an-wang'], 'Magnetic-core_memory'],
  ['ramac', 1956, 'memory', ['The first hard disk', 'Le premier disque dur'], ['IBM announces the 350 disk storage unit, part of the RAMAC.', 'IBM annonce l’unité de disques 350, qui fait partie du RAMAC.'], [], 'IBM_350'],
  ['fortran', 1957, 'languages', ['FORTRAN', 'FORTRAN'], ['The first widely used high-level language, with an optimizing compiler.', 'Le premier langage de haut niveau répandu, avec un compilateur optimisant.'], ['john-backus'], 'Fortran'],
  ['integrated-circuit', 1958, 'fabrication', ['The integrated circuit', 'Le circuit intégré'], ['Kilby puts several components on one piece of germanium.', 'Kilby place plusieurs composants sur un seul morceau de germanium.'], ['jack-kilby'], 'Invention_of_the_integrated_circuit'],
  ['lisp', 1958, 'languages', ['Lisp', 'Lisp'], ['Code as lists, recursion and garbage collection.', 'Le code sous forme de listes, la récursion et le ramasse-miettes.'], ['john-mccarthy'], 'Lisp_(programming_language)'],
  ['planar', 1959, 'fabrication', ['The planar process', 'Le procédé planaire'], ['Flat, oxide-protected devices wired on top: how chips are made since.', 'Des composants plats protégés par l’oxyde, câblés par-dessus : la façon de faire les puces depuis.'], ['robert-noyce'], 'Planar_process'],
  ['mosfet', 1959, 'devices', ['The MOSFET', 'Le MOSFET'], ['Atalla and Kahng propose the metal-oxide-semiconductor transistor at Bell Labs, and show it working in 1960.', 'Atalla et Kahng proposent le transistor métal-oxyde-semi-conducteur aux Bell Labs, et le montrent en marche en 1960.'], [], 'MOSFET'],
  ['algol', 1960, 'languages', ['ALGOL 60', 'ALGOL 60'], ['Block structure, and a language defined by a formal grammar.', 'La structure en blocs, et un langage défini par une grammaire formelle.'], ['peter-naur', 'john-backus'], 'ALGOL_60'],
  ['ctss', 1961, 'os', ['Time-sharing', 'Le temps partagé'], ['CTSS at MIT lets many users share one computer interactively.', 'CTSS au MIT laisse plusieurs personnes partager un ordinateur de façon interactive.'], ['john-mccarthy'], 'Compatible_Time-Sharing_System'],
  ['cmos', 1963, 'devices', ['CMOS', 'Le CMOS'], ['Paired transistors that use power mainly when switching.', 'Des transistors appariés qui ne consomment surtout qu’en basculant.'], [], 'CMOS'],
  ['ascii', 1963, 'data', ['ASCII', 'ASCII'], ['A shared code for letters, digits and control characters.', 'Un code commun pour les lettres, les chiffres et les caractères de contrôle.'], [], 'ASCII'],
  ['sketchpad', 1963, 'applications', ['Sketchpad', 'Sketchpad'], ['Drawing and editing shapes directly on a screen.', 'Dessiner et modifier des formes directement à l’écran.'], ['ivan-sutherland'], 'Sketchpad'],
  ['ids', 1963, 'data', ['Integrated Data Store', 'Integrated Data Store'], ['One of the first database management systems.', 'L’un des premiers systèmes de gestion de bases de données.'], ['charles-bachman'], 'Integrated_Data_Store'],
  ['system-360', 1964, 'architecture', ['IBM System/360', 'L’IBM System/360'], ['One instruction set for a whole family of machines.', 'Un jeu d’instructions pour toute une gamme de machines.'], ['fred-brooks'], 'IBM_System/360'],
  ['moores-law', 1965, 'fabrication', ['Moore’s law', 'La loi de Moore'], ['Components per chip double at a steady rate.', 'Le nombre de composants par puce double à rythme régulier.'], ['gordon-moore'], 'Moore%27s_law'],
  ['simula', 1967, 'languages', ['Simula 67', 'Simula 67'], ['Classes and objects enter programming.', 'Les classes et les objets entrent dans la programmation.'], ['ole-johan-dahl', 'kristen-nygaard'], 'Simula'],
  ['mother-of-all-demos', 1968, 'applications', ['The Mother of All Demos', 'La « mère de toutes les démos »'], ['Mouse, hypertext, video conferencing and shared editing, shown live.', 'Souris, hypertexte, visioconférence et édition partagée, montrés en direct.'], ['douglas-engelbart'], 'The_Mother_of_All_Demos'],
  ['arpanet', 1969, 'networks', ['ARPANET’s first link', 'Le premier lien d’ARPANET'], ['A packet-switched network joins UCLA and the Stanford Research Institute.', 'Un réseau à commutation de paquets relie UCLA et le Stanford Research Institute.'], ['robert-taylor', 'jcr-licklider', 'bob-kahn'], 'ARPANET'],
  ['unix', 1969, 'os', ['Unix', 'Unix'], ['A small system built from simple tools, at Bell Labs.', 'Un petit système fait d’outils simples, aux Bell Labs.'], ['ken-thompson', 'dennis-ritchie'], 'Unix'],
  ['apollo', 1969, 'languages', ['Apollo flight software', 'Le logiciel de vol d’Apollo'], ['Priority scheduling keeps the lunar landing on course despite overload alarms.', 'L’ordonnancement par priorité garde l’alunissage sur sa trajectoire malgré les alarmes de surcharge.'], ['margaret-hamilton'], 'Apollo_Guidance_Computer'],
  ['relational', 1970, 'data', ['The relational model', 'Le modèle relationnel'], ['Codd proposes tables and queries by value.', 'Codd propose des tables et des requêtes par valeur.'], ['edgar-codd'], 'Relational_model'],
  ['dram', 1970, 'memory', ['Commercial DRAM', 'La DRAM commerciale'], ['The Intel 1103 starts the replacement of core memory.', 'L’Intel 1103 commence à remplacer la mémoire à tores.'], [], 'Intel_1103'],
  ['intel-4004', 1971, 'chip-design', ['The microprocessor', 'Le microprocesseur'], ['The Intel 4004 puts a whole processor on one chip.', 'L’Intel 4004 met tout un processeur sur une seule puce.'], ['federico-faggin'], 'Intel_4004'],
  ['c', 1972, 'languages', ['The C language', 'Le langage C'], ['Close to the machine, portable, and used to rewrite Unix.', 'Proche de la machine, portable, et utilisé pour réécrire Unix.'], ['dennis-ritchie'], 'C_(programming_language)'],
  ['smalltalk', 1972, 'applications', ['Smalltalk', 'Smalltalk'], ['Objects all the way down, with a graphical environment.', 'Des objets partout, dans un environnement graphique.'], ['alan-kay'], 'Smalltalk'],
  ['alto', 1973, 'applications', ['The Xerox Alto', 'Le Xerox Alto'], ['A personal workstation with a bitmap screen, mouse, windows and network.', 'Une station personnelle avec écran bitmap, souris, fenêtres et réseau.'], ['charles-thacker', 'butler-lampson', 'alan-kay'], 'Xerox_Alto'],
  ['ethernet', 1973, 'networks', ['Ethernet', 'Ethernet'], ['Machines on one cable take turns to send, detecting collisions.', 'Les machines d’un même câble se relaient pour émettre, en détectant les collisions.'], ['robert-metcalfe'], 'Ethernet'],
  ['pipes', 1973, 'os', ['Unix pipes', 'Les tubes Unix'], ['The output of one program becomes the input of the next.', 'La sortie d’un programme devient l’entrée du suivant.'], ['douglas-mcilroy'], 'Pipeline_(Unix)'],
  ['tcp', 1974, 'networks', ['TCP/IP proposed', 'TCP/IP proposé'], ['Cerf and Kahn describe a protocol to join different networks.', 'Cerf et Kahn décrivent un protocole pour relier des réseaux différents.'], ['vint-cerf', 'bob-kahn'], 'Transmission_Control_Protocol'],
  ['cpm', 1974, 'os', ['CP/M', 'CP/M'], ['A disk operating system for microcomputers.', 'Un système d’exploitation sur disque pour micro-ordinateurs.'], ['gary-kildall'], 'CP/M'],
  ['dennard', 1974, 'devices', ['Dennard scaling', 'La loi d’échelle de Dennard'], ['Shrink a transistor and its power density stays constant, for a while.', 'Réduire un transistor garde sa densité de puissance constante, pour un temps.'], [], 'Dennard_scaling'],
  ['microsoft', 1975, 'applications', ['Microsoft founded', 'Microsoft est fondée'], ['A BASIC for the Altair starts a software company.', 'Un BASIC pour l’Altair lance une entreprise de logiciel.'], ['bill-gates', 'paul-allen'], 'Microsoft'],
  ['diffie-hellman', 1976, 'security', ['Public-key exchange', 'L’échange à clé publique'], ['Two strangers agree on a secret over a public channel.', 'Deux inconnus s’accordent sur un secret par un canal public.'], ['whitfield-diffie', 'martin-hellman'], 'Diffie%E2%80%93Hellman_key_exchange'],
  ['rsa', 1977, 'security', ['RSA', 'RSA'], ['Public-key encryption and signatures based on factoring.', 'Le chiffrement et la signature à clé publique, fondés sur la factorisation.'], ['ron-rivest', 'adi-shamir', 'leonard-adleman'], 'RSA_(cryptosystem)'],
  ['apple-ii', 1977, 'architecture', ['Apple II', 'L’Apple II'], ['A ready-made personal computer for homes and schools.', 'Un ordinateur personnel prêt à l’emploi pour la maison et l’école.'], ['steve-wozniak', 'steve-jobs'], 'Apple_II'],
  ['lamport-clocks', 1978, 'distributed', ['Logical clocks', 'Les horloges logiques'], ['Lamport orders events across machines without a shared clock.', 'Lamport ordonne les événements entre machines sans horloge commune.'], ['leslie-lamport'], 'Lamport_timestamp'],
  ['x86', 1978, 'architecture', ['The 8086 and x86', 'Le 8086 et le x86'], ['The start of the instruction set most PCs still run.', 'Le début du jeu d’instructions qu’exécutent encore la plupart des PC.'], [], 'Intel_8086'],
  ['visicalc', 1979, 'applications', ['VisiCalc', 'VisiCalc'], ['The first spreadsheet for personal computers, and a reason to buy one.', 'Le premier tableur pour ordinateur personnel, et une raison d’en acheter un.'], ['dan-bricklin', 'bob-frankston'], 'VisiCalc'],
  ['risc', 1981, 'architecture', ['RISC', 'RISC'], ['Berkeley’s RISC-I: fewer, simpler instructions, run faster.', 'Le RISC-I de Berkeley : moins d’instructions, plus simples, exécutées plus vite.'], [], 'Berkeley_RISC'],
  ['tcp-switch', 1983, 'networks', ['ARPANET switches to TCP/IP', 'ARPANET passe à TCP/IP'], ['On 1 January the network adopts the protocols the Internet still uses.', 'Le 1er janvier, le réseau adopte les protocoles qu’Internet utilise encore.'], ['vint-cerf', 'bob-kahn'], 'Flag_day_(computing)'],
  ['dns', 1983, 'networks', ['DNS', 'Le DNS'], ['A distributed directory of names for Internet hosts.', 'Un annuaire distribué des noms des machines d’Internet.'], [], 'Domain_Name_System'],
  ['gnu', 1983, 'os', ['GNU announced', 'GNU est annoncé'], ['Stallman sets out to build a free Unix-like system.', 'Stallman entreprend un système libre de type Unix.'], ['richard-stallman'], 'GNU_Project'],
  ['macintosh', 1984, 'applications', ['Macintosh', 'Le Macintosh'], ['A mass-market computer driven by windows and a mouse.', 'Un ordinateur grand public piloté par fenêtres et souris.'], ['steve-jobs'], 'Macintosh_128K'],
  ['verilog', 1984, 'chip-design', ['Verilog', 'Verilog'], ['A language to describe and simulate digital hardware.', 'Un langage pour décrire et simuler le matériel numérique.'], [], 'Verilog'],
  ['arm', 1985, 'architecture', ['The first ARM processor', 'Le premier processeur ARM'], ['A simple RISC chip from Acorn; its descendants run most phones.', 'Une puce RISC simple d’Acorn ; ses descendants équipent la plupart des téléphones.'], ['sophie-wilson', 'steve-furber'], 'ARM_architecture_family'],
  ['fpga', 1985, 'chip-design', ['The FPGA', 'Le FPGA'], ['Xilinx ships a chip whose logic can be reprogrammed.', 'Xilinx livre une puce dont la logique se reprogramme.'], [], 'Field-programmable_gate_array'],
  ['cpp', 1985, 'languages', ['C++', 'C++'], ['C with classes and abstraction, released commercially.', 'Du C avec classes et abstraction, sorti commercialement.'], ['bjarne-stroustrup'], 'C%2B%2B'],
  ['backprop', 1986, 'ai', ['Backpropagation', 'La rétropropagation'], ['A paper shows how to train multi-layer networks from their errors.', 'Un article montre comment entraîner des réseaux à plusieurs couches à partir de leurs erreurs.'], ['geoffrey-hinton'], 'Backpropagation'],
  ['sql-standard', 1986, 'data', ['SQL becomes a standard', 'SQL devient une norme'], ['One query language across relational databases.', 'Un même langage de requête pour les bases relationnelles.'], ['edgar-codd'], 'SQL'],
  ['nand-flash', 1987, 'memory', ['NAND flash', 'La flash NAND'], ['Dense, cheap memory that keeps data without power.', 'Une mémoire dense et bon marché qui garde les données sans courant.'], [], 'Flash_memory'],
  ['www', 1989, 'applications', ['The World Wide Web', 'Le World Wide Web'], ['Berners-Lee proposes hypertext over the Internet at CERN.', 'Berners-Lee propose au CERN l’hypertexte sur Internet.'], ['tim-berners-lee'], 'World_Wide_Web'],
  ['lenet', 1989, 'ai', ['Convolutional networks read digits', 'Des réseaux convolutifs lisent les chiffres'], ['LeCun trains a network to recognize handwritten zip codes.', 'LeCun entraîne un réseau à reconnaître des codes postaux manuscrits.'], ['yann-lecun'], 'LeNet'],
  ['linux', 1991, 'os', ['Linux', 'Linux'], ['Torvalds posts the source of his kernel and invites contributions.', 'Torvalds publie le code de son noyau et invite aux contributions.'], ['linus-torvalds'], 'Linux_kernel'],
  ['python', 1991, 'languages', ['Python', 'Python'], ['A readable language for scripts and large programs alike.', 'Un langage lisible, pour les scripts comme pour les grands programmes.'], ['guido-van-rossum'], 'Python_(programming_language)'],
  ['pgp', 1991, 'security', ['PGP', 'PGP'], ['Strong encryption for email, freely available.', 'Un chiffrement fort des e-mails, librement disponible.'], ['phil-zimmermann'], 'Pretty_Good_Privacy'],
  ['mosaic', 1993, 'applications', ['Mosaic', 'Mosaic'], ['A browser that shows images inline makes the Web popular.', 'Un navigateur qui affiche les images dans la page popularise le Web.'], ['marc-andreessen', 'eric-bina'], 'Mosaic_(web_browser)'],
  ['pagerank', 1998, 'applications', ['Google’s search paper', 'L’article du moteur Google'], ['Pages ranked by the links that point to them.', 'Des pages classées selon les liens qui pointent vers elles.'], ['larry-page', 'sergey-brin'], 'PageRank'],
  ['paxos', 1998, 'distributed', ['Paxos published', 'Paxos publié'], ['A protocol for agreement among machines that may fail.', 'Un protocole d’accord entre des machines qui peuvent tomber.'], ['leslie-lamport'], 'Paxos_(computer_science)'],
  ['gpu', 1999, 'architecture', ['The GPU', 'Le GPU'], ['NVIDIA’s GeForce 256 is sold as a graphics processing unit.', 'La GeForce 256 de NVIDIA est vendue comme processeur graphique.'], [], 'GeForce_256'],
  ['mapreduce', 2004, 'distributed', ['MapReduce', 'MapReduce'], ['Google describes computing over thousands of machines with two simple steps.', 'Google décrit le calcul sur des milliers de machines en deux étapes simples.'], [], 'MapReduce'],
  ['aws', 2006, 'distributed', ['Cloud computing', 'Le cloud'], ['Amazon rents storage (S3) and machines (EC2), paid by use.', 'Amazon loue du stockage (S3) et des machines (EC2), payés à l’usage.'], [], 'Amazon_Web_Services'],
  ['cuda', 2007, 'architecture', ['CUDA', 'CUDA'], ['GPUs become programmable for general computation.', 'Les GPU deviennent programmables pour le calcul général.'], [], 'CUDA'],
  ['bitcoin', 2008, 'distributed', ['Bitcoin', 'Bitcoin'], ['Proof-of-work agreement on a shared ledger without a central party.', 'Un accord par preuve de travail sur un registre partagé, sans tiers central.'], ['satoshi-nakamoto'], 'Bitcoin'],
  ['alexnet', 2012, 'ai', ['AlexNet', 'AlexNet'], ['A deep network trained on GPUs wins ImageNet by a wide margin.', 'Un réseau profond entraîné sur GPU gagne ImageNet avec une large avance.'], ['geoffrey-hinton'], 'AlexNet'],
  ['docker', 2013, 'distributed', ['Docker', 'Docker'], ['Containers become easy to build, ship and run.', 'Les conteneurs deviennent faciles à construire, distribuer et lancer.'], [], 'Docker_(software)'],
  ['ebpf', 2014, 'os', ['eBPF', 'eBPF'], ['Safe programs inside the Linux kernel, for tracing and networking.', 'Des programmes sûrs dans le noyau Linux, pour le traçage et le réseau.'], ['brendan-gregg'], 'EBPF'],
  ['transformer', 2017, 'ai', ['The Transformer', 'Le Transformer'], ['“Attention Is All You Need”: the architecture behind large language models.', '« Attention Is All You Need » : l’architecture des grands modèles de langage.'], [], 'Transformer_(deep_learning_architecture)'],
  ['chatgpt', 2022, 'ai', ['ChatGPT', 'ChatGPT'], ['A conversational language model reaches the general public.', 'Un modèle de langage conversationnel atteint le grand public.'], [], 'ChatGPT'],
]

export const events: Event[] = rows
  .map(([id, year, layer, title, line, figures, wiki, circa]) => ({ id, year, layer, title, line, figures, source: `https://en.wikipedia.org/wiki/${wiki}`, ...(circa ? { circa: true } : {}) }))
  .sort((a, b) => a.year - b.year)

// the periods the timeline is read in
export const periods: { from: number; to: number; name: T }[] = [
  { from: -Infinity, to: 1799, name: ['Before machines', 'Avant les machines'] },
  { from: 1800, to: 1929, name: ['Mechanical calculation', 'Le calcul mécanique'] },
  { from: 1930, to: 1949, name: ['Theory and the first computers', 'La théorie et les premiers ordinateurs'] },
  { from: 1950, to: 1969, name: ['Transistors, chips and languages', 'Transistors, puces et langages'] },
  { from: 1970, to: 1989, name: ['Microprocessors and personal computing', 'Microprocesseurs et informatique personnelle'] },
  { from: 1990, to: 2009, name: ['The Internet and the Web', 'Internet et le Web'] },
  { from: 2010, to: Infinity, name: ['Learning machines', 'Les machines qui apprennent'] },
]
