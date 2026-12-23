// What was measured for the performance page, on one machine: AMD Ryzen 9 3900X,
// NVMe SSD, Linux 7.3, Node.js 26, SQLite 3.54, 23 December 2026.

// the shop's orders route at a steady average rate, random arrivals, 12 s a step:
// [requests per second, p50, p99] in milliseconds
export const BEFORE: [number, number, number][] = [[10, 10.4, 18.7], [30, 10.4, 28.3], [50, 10.9, 43.5], [70, 14.2, 66.3], [80, 16.8, 81], [90, 20.3, 123.3], [100, 26.7, 204.4]]

// one operation, in nanoseconds: a chain of dependent reads for the caches and the
// memory, a median or a mean over many repetitions for the rest
export const LADDER: { ns: number; en: string; fr: string }[] = [
  { ns: 0.98, en: 'Reading from the first cache', fr: 'Lire dans le premier cache' },
  { ns: 5.1, en: 'Taking a free lock and giving it back', fr: 'Prendre un verrou libre et le rendre' },
  { ns: 9.25, en: 'Reading from the third cache', fr: 'Lire dans le troisième cache' },
  { ns: 74.8, en: 'Reading from RAM', fr: 'Lire dans la RAM' },
  { ns: 142.5, en: 'Asking the kernel something', fr: 'Demander quelque chose au noyau' },
  { ns: 608, en: 'Reading 4 KiB of a file already in memory', fr: 'Lire 4 Kio d’un fichier déjà en mémoire' },
  { ns: 7581, en: 'A question and its answer between two processes', fr: 'Une question et sa réponse entre deux processus' },
  { ns: 20810, en: 'Starting a thread and waiting for it to end', fr: 'Lancer un thread et attendre sa fin' },
  { ns: 49720, en: 'Reading 4 KiB from the SSD', fr: 'Lire 4 Kio sur le SSD' },
  { ns: 457737, en: 'Writing 4 KiB so that a power cut does not lose it', fr: 'Écrire 4 Kio sans risque de les perdre à une coupure' },
]
// computed: 5,840 km there and back in fibre, at 200,000 km/s
export const PARIS_NEW_YORK = 58.4e6
