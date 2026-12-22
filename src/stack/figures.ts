// The figures: who shaped each layer, and what they brought, in one line.
// Taken from the earlier library's figure pages (content/figures/*.md, with
// their sources) and condensed. The year is the one of the contribution
// named, not of birth; "c." marks an approximate one, negative is BCE.

import type { T } from './layers.ts'

export interface Figure {
  id: string
  name: string
  layer: string
  year: number
  circa?: boolean
  gave: T
}

type Row = readonly [id: string, name: string, layer: string, year: number, en: string, fr: string, circa?: 'c']

const rows: Row[] = [
  // foundations
  ['plato', 'Plato', 'foundations', -387, 'Founded the Academy in Athens, where philosophy and mathematics were studied together.', 'Fonde l’Académie d’Athènes, où philosophie et mathématiques s’étudient ensemble.', 'c'],
  ['aristotle', 'Aristotle', 'foundations', -350, 'Systematized deduction: the syllogism, the first formal logic.', 'Systématise la déduction : le syllogisme, première logique formelle.', 'c'],
  ['mozi', 'Mozi', 'foundations', -430, 'Started the Mohist tradition of explicit argument and standards of judgment in China.', 'Lance en Chine la tradition moïste de l’argumentation explicite et des critères de jugement.', 'c'],
  ['euclid', 'Euclid of Alexandria', 'foundations', -300, 'The Elements: axioms, then proofs, the model of systematic mathematics.', 'Les Éléments : des axiomes, puis des preuves, le modèle des mathématiques systématiques.', 'c'],
  ['chrysippus', 'Chrysippus of Soli', 'foundations', -250, 'Stoic logic of whole propositions joined by connectives, ancestor of propositional logic.', 'La logique stoïcienne des propositions reliées par des connecteurs, ancêtre de la logique propositionnelle.', 'c'],
  ['dignaga', 'Dignāga', 'foundations', 500, 'An account of inference and valid reasons in Indian Buddhist philosophy.', 'Une théorie de l’inférence et des raisons valides dans la philosophie bouddhiste indienne.', 'c'],
  ['boethius', 'Boethius', 'foundations', 510, 'His Latin translations carried ancient logic into the Middle Ages.', 'Ses traductions latines transmettent la logique antique au Moyen Âge.', 'c'],
  ['brahmagupta', 'Brahmagupta', 'foundations', 628, 'Rules for computing with zero and negative numbers.', 'Des règles de calcul avec le zéro et les nombres négatifs.'],
  ['al-khwarizmi', 'Muhammad ibn Musa al-Khwarizmi', 'foundations', 825, 'Spread Hindu-Arabic numerals and algebra; “algorithm” comes from his name.', 'Diffuse les chiffres indo-arabes et l’algèbre ; « algorithme » vient de son nom.', 'c'],
  ['avicenna', 'Ibn Sina (Avicenna)', 'foundations', 1020, 'Reworked the syllogism, including reasoning about necessity and possibility.', 'Retravaille le syllogisme, y compris le raisonnement sur le nécessaire et le possible.', 'c'],
  ['peter-abelard', 'Peter Abelard', 'foundations', 1120, 'Wrote on dialectic, logic and the meaning of words.', 'Écrit sur la dialectique, la logique et le sens des mots.', 'c'],
  ['ramon-llull', 'Ramon Llull', 'foundations', 1305, 'Combinatorial diagrams to generate arguments: an early dream of mechanical reasoning.', 'Des diagrammes combinatoires pour produire des arguments : un premier rêve de raisonnement mécanique.', 'c'],
  ['william-of-ockham', 'William of Ockham', 'foundations', 1323, 'Summa of Logic: terms, propositions and arguments.', 'La Somme de logique : termes, propositions et arguments.', 'c'],
  ['john-buridan', 'John Buridan', 'foundations', 1340, 'Developed medieval logic of terms and consequences.', 'Développe la logique médiévale des termes et des conséquences.', 'c'],
  ['gottfried-leibniz', 'Gottfried Wilhelm Leibniz', 'foundations', 1703, 'Published binary arithmetic, after building a calculating machine.', 'Publie l’arithmétique binaire, après avoir construit une machine à calculer.'],
  ['george-boole', 'George Boole', 'foundations', 1854, 'Turned logic into algebra: the basis of every digital circuit.', 'Fait de la logique une algèbre : la base de tout circuit numérique.'],
  ['georg-cantor', 'Georg Cantor', 'foundations', 1874, 'Set theory, and the discovery that some infinities are larger than others.', 'La théorie des ensembles, et la découverte que certains infinis sont plus grands que d’autres.'],
  ['gottlob-frege', 'Gottlob Frege', 'foundations', 1879, 'Begriffsschrift: the first fully formal logical language, with quantifiers.', 'La Begriffsschrift : le premier langage logique entièrement formel, avec quantificateurs.'],
  ['david-hilbert', 'David Hilbert', 'foundations', 1928, 'Asked whether mathematics could be decided mechanically: the question computing grew from.', 'Demande si les mathématiques peuvent être tranchées mécaniquement : la question d’où naît l’informatique.'],
  ['kurt-godel', 'Kurt Gödel', 'foundations', 1931, 'Incompleteness: some true statements cannot be proved inside a formal system.', 'L’incomplétude : certains énoncés vrais ne se prouvent pas dans un système formel.'],
  ['alan-turing', 'Alan Turing', 'foundations', 1936, 'The Turing machine, a model of all computation, and its limits.', 'La machine de Turing, modèle de tout calcul, et ses limites.'],
  ['alonzo-church', 'Alonzo Church', 'foundations', 1936, 'The lambda calculus, and proof that some problems have no algorithm.', 'Le lambda-calcul, et la preuve que certains problèmes n’ont pas d’algorithme.'],
  ['claude-shannon', 'Claude Shannon', 'foundations', 1948, 'Founded information theory, after showing that Boolean logic designs switching circuits.', 'Fonde la théorie de l’information, après avoir montré que la logique booléenne conçoit les circuits à relais.'],
  ['norbert-wiener', 'Norbert Wiener', 'foundations', 1948, 'Cybernetics: control and communication through feedback, in machines and living things.', 'La cybernétique : contrôle et communication par rétroaction, chez les machines et le vivant.'],
  ['richard-hamming', 'Richard Hamming', 'foundations', 1950, 'Error-correcting codes that fix flipped bits.', 'Des codes correcteurs qui réparent les bits inversés.'],
  ['edsger-dijkstra', 'Edsger W. Dijkstra', 'foundations', 1959, 'The shortest-path algorithm, then structured programming.', 'L’algorithme du plus court chemin, puis la programmation structurée.'],
  ['tony-hoare', 'C. A. R. Hoare', 'foundations', 1961, 'Quicksort, and a logic for proving programs correct.', 'Quicksort, et une logique pour prouver qu’un programme est correct.'],
  ['katherine-johnson', 'Katherine Johnson', 'foundations', 1961, 'Calculated the trajectories of the first American crewed spaceflights at NASA.', 'Calcule à la NASA les trajectoires des premiers vols habités américains.'],
  ['donald-knuth', 'Donald E. Knuth', 'foundations', 1968, 'The Art of Computer Programming made algorithms a precise science; he also created TeX.', 'The Art of Computer Programming fait des algorithmes une science précise ; il crée aussi TeX.'],

  // architecture (the machines, mechanical and electronic)
  ['blaise-pascal', 'Blaise Pascal', 'architecture', 1642, 'The Pascaline, a mechanical calculator that carries digits.', 'La Pascaline, une calculatrice mécanique qui gère les retenues.'],
  ['joseph-marie-jacquard', 'Joseph Marie Jacquard', 'architecture', 1804, 'A loom driven by punched cards: a program on cards.', 'Un métier à tisser commandé par cartes perforées : un programme sur cartes.'],
  ['charles-babbage', 'Charles Babbage', 'architecture', 1822, 'Designed calculating engines, then the programmable Analytical Engine.', 'Conçoit des machines à calculer, puis la machine analytique programmable.'],
  ['konrad-zuse', 'Konrad Zuse', 'architecture', 1941, 'The Z3, a working program-controlled computer, and the language Plankalkül.', 'La Z3, un ordinateur commandé par programme qui fonctionne, et le langage Plankalkül.'],
  ['john-atanasoff', 'John Vincent Atanasoff', 'architecture', 1942, 'The Atanasoff–Berry Computer: electronic, binary arithmetic.', 'L’ordinateur Atanasoff–Berry : un calcul électronique et binaire.'],
  ['clifford-berry', 'Clifford Berry', 'architecture', 1942, 'Built the Atanasoff–Berry Computer with Atanasoff.', 'Construit l’ordinateur Atanasoff–Berry avec Atanasoff.'],
  ['howard-aiken', 'Howard Aiken', 'architecture', 1944, 'The Harvard Mark I, built with IBM.', 'Le Harvard Mark I, construit avec IBM.'],
  ['presper-eckert', 'J. Presper Eckert', 'architecture', 1945, 'Co-designed ENIAC, the first general-purpose electronic computer.', 'Co-conçoit l’ENIAC, premier ordinateur électronique généraliste.'],
  ['john-mauchly', 'John Mauchly', 'architecture', 1945, 'Co-designed ENIAC with Eckert.', 'Co-conçoit l’ENIAC avec Eckert.'],
  ['john-von-neumann', 'John von Neumann', 'architecture', 1945, 'Described the stored-program computer that almost every machine still follows.', 'Décrit l’ordinateur à programme enregistré que presque toutes les machines suivent encore.'],
  ['sergei-lebedev', 'Sergei Lebedev', 'architecture', 1951, 'Led the MESM, one of the first electronic computers in continental Europe.', 'Dirige la MESM, l’un des premiers ordinateurs électroniques d’Europe continentale.'],
  ['fred-brooks', 'Frederick P. Brooks Jr.', 'architecture', 1964, 'Managed IBM System/360, one architecture across a family of machines; wrote The Mythical Man-Month.', 'Dirige l’IBM System/360, une architecture pour toute une gamme ; écrit The Mythical Man-Month.'],
  ['charles-thacker', 'Charles P. Thacker', 'architecture', 1973, 'Led the hardware of the Xerox Alto, the first networked personal workstation.', 'Dirige le matériel du Xerox Alto, première station personnelle en réseau.'],
  ['butler-lampson', 'Butler Lampson', 'architecture', 1973, 'Shaped the Alto’s system and software, and later work on security.', 'Façonne le système et le logiciel de l’Alto, puis des travaux sur la sécurité.'],
  ['steve-wozniak', 'Steve Wozniak', 'architecture', 1976, 'Designed the Apple I and Apple II.', 'Conçoit l’Apple I et l’Apple II.'],
  ['sophie-wilson', 'Sophie Wilson', 'architecture', 1985, 'Designed the ARM instruction set and wrote BBC BASIC.', 'Conçoit le jeu d’instructions ARM et écrit le BBC BASIC.'],
  ['steve-furber', 'Steve Furber', 'architecture', 1985, 'Designed the BBC Micro and the first ARM processor.', 'Conçoit le BBC Micro et le premier processeur ARM.'],

  // devices, fabrication, chip design
  ['john-bardeen', 'John Bardeen', 'devices', 1947, 'Co-invented the transistor at Bell Labs.', 'Co-invente le transistor aux Bell Labs.'],
  ['walter-brattain', 'Walter Brattain', 'devices', 1947, 'Built the first point-contact transistor with Bardeen.', 'Construit le premier transistor à pointes avec Bardeen.'],
  ['william-shockley', 'William Shockley', 'devices', 1948, 'Led the Bell Labs group and conceived the junction transistor.', 'Dirige le groupe des Bell Labs et conçoit le transistor à jonction.'],
  ['jack-kilby', 'Jack Kilby', 'fabrication', 1958, 'Demonstrated the integrated circuit: several components on one piece of semiconductor.', 'Démontre le circuit intégré : plusieurs composants sur un seul morceau de semi-conducteur.'],
  ['robert-noyce', 'Robert Noyce', 'fabrication', 1959, 'The planar integrated circuit with metal wiring on top: how chips are still made.', 'Le circuit intégré planaire, câblé en métal par-dessus : la façon dont on fait encore les puces.'],
  ['gordon-moore', 'Gordon Moore', 'fabrication', 1965, 'Predicted the doubling of components per chip: Moore’s law.', 'Prédit le doublement des composants par puce : la loi de Moore.'],
  ['federico-faggin', 'Federico Faggin', 'chip-design', 1971, 'Silicon-gate technology, and the design of the Intel 4004 microprocessor.', 'La technologie à grille de silicium, et la conception du microprocesseur Intel 4004.'],

  // memory
  ['an-wang', 'An Wang', 'memory', 1949, 'A pulse-transfer device that made magnetic-core memory practical.', 'Un dispositif à transfert d’impulsions qui rend la mémoire à tores pratique.'],
  ['jay-forrester', 'Jay W. Forrester', 'memory', 1953, 'Coincident-current core memory, in MIT’s Whirlwind.', 'La mémoire à tores à courants coïncidents, dans le Whirlwind du MIT.'],

  // operating systems
  ['ken-thompson', 'Ken Thompson', 'os', 1969, 'Created Unix with Dennis Ritchie.', 'Crée Unix avec Dennis Ritchie.'],
  ['douglas-mcilroy', 'M. Douglas McIlroy', 'os', 1973, 'Unix pipes: small tools composed through streams.', 'Les tubes Unix : de petits outils composés par des flux.'],
  ['gary-kildall', 'Gary Kildall', 'os', 1974, 'CP/M, the first widespread operating system for microcomputers.', 'CP/M, premier système répandu pour micro-ordinateurs.'],
  ['richard-stallman', 'Richard Stallman', 'os', 1983, 'Launched GNU and the free-software movement.', 'Lance GNU et le mouvement du logiciel libre.'],
  ['linus-torvalds', 'Linus Torvalds', 'os', 1991, 'Created the Linux kernel and its open development model.', 'Crée le noyau Linux et son modèle de développement ouvert.'],
  ['brendan-gregg', 'Brendan Gregg', 'os', 2011, 'Performance-analysis methods, flame graphs and BPF tracing tools.', 'Des méthodes d’analyse de performance, les flame graphs et des outils de traçage BPF.'],

  // languages
  ['ada-lovelace', 'Ada Lovelace', 'languages', 1843, 'Notes on the Analytical Engine, with a program for it and its wider possibilities.', 'Des notes sur la machine analytique, avec un programme et ses possibilités plus larges.'],
  ['betty-holberton', 'Betty Holberton', 'languages', 1945, 'One of the six ENIAC programmers.', 'L’une des six programmeuses de l’ENIAC.'],
  ['jean-bartik', 'Jean Jennings Bartik', 'languages', 1945, 'Programmed ENIAC and converted it to stored instructions.', 'Programme l’ENIAC et l’adapte aux instructions enregistrées.'],
  ['kay-mcnulty', 'Kathleen McNulty', 'languages', 1945, 'One of the six ENIAC programmers.', 'L’une des six programmeuses de l’ENIAC.'],
  ['marlyn-meltzer', 'Marlyn Meltzer', 'languages', 1945, 'One of the six ENIAC programmers.', 'L’une des six programmeuses de l’ENIAC.'],
  ['ruth-teitelbaum', 'Ruth Teitelbaum', 'languages', 1945, 'One of the six ENIAC programmers.', 'L’une des six programmeuses de l’ENIAC.'],
  ['frances-spence', 'Frances Spence', 'languages', 1945, 'One of the six ENIAC programmers.', 'L’une des six programmeuses de l’ENIAC.'],
  ['dorothy-vaughan', 'Dorothy Vaughan', 'languages', 1949, 'Led NACA’s West Area Computing unit, then became a FORTRAN expert.', 'Dirige l’unité West Area Computing de la NACA, puis devient experte en FORTRAN.'],
  ['grace-hopper', 'Grace Hopper', 'languages', 1952, 'Early compilers, and programming in English-like words (FLOW-MATIC, then COBOL).', 'Les premiers compilateurs, et la programmation en mots proches de l’anglais (FLOW-MATIC, puis COBOL).'],
  ['john-backus', 'John Backus', 'languages', 1957, 'Led FORTRAN, the first widely used high-level language, and a notation for grammars (BNF).', 'Dirige FORTRAN, premier langage de haut niveau répandu, et une notation des grammaires (BNF).'],
  ['john-mccarthy', 'John McCarthy', 'languages', 1958, 'Created Lisp and named artificial intelligence; proposed time-sharing.', 'Crée Lisp et nomme l’intelligence artificielle ; propose le temps partagé.'],
  ['peter-naur', 'Peter Naur', 'languages', 1960, 'Edited the ALGOL 60 report, a model for language definition.', 'Édite le rapport ALGOL 60, modèle de définition d’un langage.'],
  ['margaret-hamilton', 'Margaret Hamilton', 'languages', 1969, 'Led the Apollo flight software and helped name software engineering.', 'Dirige le logiciel de vol d’Apollo et contribue à nommer le génie logiciel.'],
  ['ole-johan-dahl', 'Ole-Johan Dahl', 'languages', 1967, 'Co-designed Simula, the first object-oriented language.', 'Co-conçoit Simula, premier langage orienté objet.'],
  ['kristen-nygaard', 'Kristen Nygaard', 'languages', 1967, 'Co-designed Simula with Dahl.', 'Co-conçoit Simula avec Dahl.'],
  ['niklaus-wirth', 'Niklaus Wirth', 'languages', 1970, 'Pascal, then Modula-2 and Oberon: small, clear languages.', 'Pascal, puis Modula-2 et Oberon : des langages petits et clairs.'],
  ['dennis-ritchie', 'Dennis Ritchie', 'languages', 1972, 'Created C, and co-created Unix.', 'Crée le C, et co-crée Unix.'],
  ['barbara-liskov', 'Barbara Liskov', 'languages', 1974, 'Data abstraction, and the language CLU.', 'L’abstraction des données, et le langage CLU.'],
  ['bjarne-stroustrup', 'Bjarne Stroustrup', 'languages', 1985, 'Created C++: C with classes from Simula.', 'Crée le C++ : du C avec les classes de Simula.'],
  ['guido-van-rossum', 'Guido van Rossum', 'languages', 1991, 'Created Python.', 'Crée Python.'],

  // networks
  ['jcr-licklider', 'J. C. R. Licklider', 'networks', 1960, 'Imagined interactive, networked computing, then funded it at ARPA.', 'Imagine l’informatique interactive en réseau, puis la finance à l’ARPA.'],
  ['robert-taylor', 'Robert W. Taylor', 'networks', 1966, 'Started the ARPANET project and backed interactive computing research.', 'Lance le projet ARPANET et soutient la recherche en informatique interactive.'],
  ['robert-metcalfe', 'Robert Metcalfe', 'networks', 1973, 'Invented Ethernet at Xerox PARC with David Boggs.', 'Invente Ethernet au Xerox PARC avec David Boggs.'],
  ['vint-cerf', 'Vint Cerf', 'networks', 1974, 'Co-designed TCP/IP with Robert Kahn.', 'Co-conçoit TCP/IP avec Robert Kahn.'],
  ['bob-kahn', 'Robert Kahn', 'networks', 1974, 'ARPANET design, then open internetworking and TCP/IP with Cerf.', 'La conception d’ARPANET, puis l’interconnexion ouverte et TCP/IP avec Cerf.'],

  // data
  ['herman-hollerith', 'Herman Hollerith', 'data', 1890, 'Punched-card tabulating machines for the US census.', 'Des tabulatrices à cartes perforées pour le recensement américain.'],
  ['charles-bachman', 'Charles W. Bachman', 'data', 1963, 'The Integrated Data Store, one of the first database systems.', 'L’Integrated Data Store, l’un des premiers systèmes de bases de données.'],
  ['edgar-codd', 'Edgar F. Codd', 'data', 1970, 'The relational model: data as tables, queried by value.', 'Le modèle relationnel : des données en tables, interrogées par leur valeur.'],

  // distributed
  ['leslie-lamport', 'Leslie Lamport', 'distributed', 1978, 'Logical clocks and Paxos: ordering and agreement across machines; also LaTeX.', 'Les horloges logiques et Paxos : ordre et accord entre machines ; aussi LaTeX.'],
  ['satoshi-nakamoto', 'Satoshi Nakamoto', 'distributed', 2008, 'The Bitcoin paper: agreement on a ledger without a central authority.', 'L’article Bitcoin : un registre partagé sans autorité centrale.'],

  // applications and interfaces
  ['vannevar-bush', 'Vannevar Bush', 'applications', 1945, 'The Memex: an imagined desk for linking and finding documents.', 'Le Memex : un bureau imaginaire pour relier et retrouver des documents.'],
  ['ivan-sutherland', 'Ivan Sutherland', 'applications', 1963, 'Sketchpad: drawing directly on a screen with a light pen.', 'Sketchpad : dessiner directement sur l’écran au crayon optique.'],
  ['ted-nelson', 'Ted Nelson', 'applications', 1965, 'Coined “hypertext” and imagined Xanadu.', 'Invente le mot « hypertexte » et imagine Xanadu.'],
  ['douglas-engelbart', 'Douglas Engelbart', 'applications', 1968, 'The mouse, hypertext and shared screens, shown in one demonstration.', 'La souris, l’hypertexte et l’écran partagé, montrés en une seule démonstration.'],
  ['alan-kay', 'Alan Kay', 'applications', 1972, 'Smalltalk, overlapping windows and the idea of the personal computer.', 'Smalltalk, les fenêtres superposées et l’idée d’ordinateur personnel.'],
  ['karen-sparck-jones', 'Karen Spärck Jones', 'applications', 1972, 'Inverse document frequency, still at the heart of search ranking.', 'La fréquence inverse de document, toujours au cœur du classement des recherches.'],
  ['bill-gates', 'Bill Gates', 'applications', 1975, 'Co-founded Microsoft and built it into a software company.', 'Co-fonde Microsoft et en fait une entreprise de logiciel.'],
  ['paul-allen', 'Paul Allen', 'applications', 1975, 'Co-founded Microsoft with Bill Gates.', 'Co-fonde Microsoft avec Bill Gates.'],
  ['dan-bricklin', 'Dan Bricklin', 'applications', 1979, 'VisiCalc, the first spreadsheet for personal computers.', 'VisiCalc, premier tableur pour ordinateur personnel.'],
  ['bob-frankston', 'Bob Frankston', 'applications', 1979, 'Programmed VisiCalc with Bricklin.', 'Programme VisiCalc avec Bricklin.'],
  ['steve-jobs', 'Steve Jobs', 'applications', 1984, 'Co-founded Apple and led the Macintosh, which brought the graphical interface to many.', 'Co-fonde Apple et mène le Macintosh, qui popularise l’interface graphique.'],
  ['tim-berners-lee', 'Tim Berners-Lee', 'applications', 1989, 'Invented the World Wide Web at CERN.', 'Invente le World Wide Web au CERN.'],
  ['marc-andreessen', 'Marc Andreessen', 'applications', 1993, 'Co-created the Mosaic browser.', 'Co-crée le navigateur Mosaic.'],
  ['eric-bina', 'Eric Bina', 'applications', 1993, 'Co-created Mosaic with Andreessen.', 'Co-crée Mosaic avec Andreessen.'],
  ['larry-page', 'Larry Page', 'applications', 1998, 'Ranked the Web by its links (PageRank) and co-founded Google.', 'Classe le Web par ses liens (PageRank) et co-fonde Google.'],
  ['sergey-brin', 'Sergey Brin', 'applications', 1998, 'Co-authored the Google search engine paper.', 'Co-signe l’article du moteur de recherche Google.'],
  ['mary-jackson', 'Mary W. Jackson', 'applications', 1958, 'Moved from human computing at NACA to become NASA’s first Black woman engineer.', 'Passe du calcul humain à la NACA à première ingénieure noire de la NASA.'],

  // ai
  ['geoffrey-hinton', 'Geoffrey Hinton', 'ai', 1986, 'Popularized backpropagation, then deep networks trained on GPUs.', 'Popularise la rétropropagation, puis les réseaux profonds entraînés sur GPU.'],
  ['yann-lecun', 'Yann LeCun', 'ai', 1989, 'Convolutional networks that read handwritten digits.', 'Des réseaux convolutifs qui lisent les chiffres manuscrits.'],
  ['yoshua-bengio', 'Yoshua Bengio', 'ai', 2003, 'Neural language models and deep-learning foundations.', 'Les modèles de langage neuronaux et les fondements de l’apprentissage profond.'],

  // security
  ['whitfield-diffie', 'Whitfield Diffie', 'security', 1976, 'Public-key cryptography, with Martin Hellman.', 'La cryptographie à clé publique, avec Martin Hellman.'],
  ['martin-hellman', 'Martin Hellman', 'security', 1976, 'Co-authored New Directions in Cryptography with Diffie.', 'Co-signe New Directions in Cryptography avec Diffie.'],
  ['ron-rivest', 'Ronald Rivest', 'security', 1977, 'RSA, with Shamir and Adleman.', 'RSA, avec Shamir et Adleman.'],
  ['adi-shamir', 'Adi Shamir', 'security', 1977, 'The S in RSA.', 'Le S de RSA.'],
  ['leonard-adleman', 'Leonard Adleman', 'security', 1977, 'The A in RSA.', 'Le A de RSA.'],
  ['shafi-goldwasser', 'Shafi Goldwasser', 'security', 1982, 'Security proofs based on complexity, and zero-knowledge proofs, with Micali.', 'Des preuves de sécurité fondées sur la complexité, et les preuves à divulgation nulle, avec Micali.'],
  ['silvio-micali', 'Silvio Micali', 'security', 1982, 'Complexity-based cryptography with Goldwasser.', 'La cryptographie fondée sur la complexité, avec Goldwasser.'],
  ['phil-zimmermann', 'Philip Zimmermann', 'security', 1991, 'PGP: strong email encryption for everyone.', 'PGP : un chiffrement fort des e-mails pour tous.'],
]

export const figures: Figure[] = rows.map(([id, name, layer, year, en, fr, circa]) => ({ id, name, layer, year, gave: [en, fr], ...(circa ? { circa: true } : {}) }))
export const figureOf = (id: string) => {
  const f = figures.find((x) => x.id === id)
  if (!f) throw new Error(`src/stack/figures.ts: no figure ${id}`)
  return f
}
export const yearLabel = (year: number, circa = false, lang: 'en' | 'fr' = 'en') =>
  `${circa ? (lang === 'fr' ? 'vers ' : 'c. ') : ''}${Math.abs(year)}${year < 0 ? (lang === 'fr' ? ' av. J.-C.' : ' BCE') : ''}`
