// The security chip anatomy page's words: titles, families and the small labels beside the names.

import type { Lang } from '../i18n.ts'
import type { DocConfig, DocWords, Family } from '../doc/types.ts'

export const FAMILIES: Family[] = [
  { id: 'board', color: '#f2c46d', name: ['On the motherboard', 'Sur la carte mère'], line: ['A small chip, a few tracks, one shared reset.', 'Une petite puce, quelques pistes, une remise à zéro commune.'] },
  { id: 'chain', color: '#a9abff', name: ['The chain of measurements', 'La chaîne de mesures'], line: ['Every program is noted before it runs.', 'Chaque programme est noté avant d’être lancé.'] },
  { id: 'chip', color: '#82e9ff', name: ['Inside the chip', 'Dans la puce'], line: ['A tiny computer with its own engines and memories.', 'Un ordinateur minuscule, avec ses moteurs et ses mémoires.'] },
  { id: 'silicon', color: '#ff8fab', name: ['Physical protections', 'Les protections physiques'], line: ['Mesh, sensors, noise and trapped electrons.', 'Grillage, capteurs, bruit et électrons piégés.'] },
  { id: 'keys', color: '#5fe0b5', name: ['Keys and conditions', 'Les clés et leurs conditions'], line: ['What closes the envelope, and what opens it.', 'Ce qui ferme l’enveloppe, et ce qui l’ouvre.'] },
  { id: 'disk', color: '#d0a8ff', name: ['The encrypted drive', 'Le disque chiffré'], line: ['One data key behind several locks.', 'Une clé de données derrière plusieurs serrures.'] },
  { id: 'cousins', color: '#c9d1e8', name: ['Other security chips', 'Les autres puces de sécurité'], line: ['In the processor, the phone, the wallet.', 'Dans le processeur, le téléphone, le portefeuille.'] },
]

// the small label beside a part's name in the list
export const LABELS: Record<string, string> = {
  'discrete-tpm': '5 × 5 mm', 'spi-bus': '33 MHz', 'firmware-flash': 'NOR', 'platform-reset': '0 → 1', measurement: 'SHA-256', 'hash-function': '32',
  pcr: '× 24', extend: '‖', 'secure-boot': 'PCR 7', 'boot-loader': 'PCR 4', 'kernel-image': 'PCR 4', 'command-interface': 'SPI', 'tpm-processor': '32 bits',
  'internal-ram': 'RAM', 'hash-engine': 'SHA · AES', 'public-key-engine': 'RSA · P-256', 'nv-memory': '51 KB', 'random-generator': '0 / 1', 'flash-cell': '≈ 9 nm',
  'environment-sensors': 'V · °C · Hz', certification: 'EAL 4+', 'storage-root-key': '0x81000001', policy: 'PCR 4 + 7', 'encrypted-session': 'AES', 'startup-pin': '****',
  'encrypted-volume': 'LUKS2', 'volume-key': '512 bits', 'recovery-key': '48', 'firmware-tpm': 'PTT · fTPM', 'bank-card': '13.56 MHz', 'hardware-security-key': 'FIDO2',
}

export const tpmConfig: DocConfig = { page: 'hardware/tpm', prefix: 'tpm', families: FAMILIES, labels: LABELS, words: (lang) => tpmWords(lang) }

export function tpmWords(lang: Lang): DocWords {
  const t = (en: string, fr: string) => (lang === 'fr' ? fr : en)
  return {
    title: t('Anatomy of a security chip, from the power button to the unlocked drive.', 'Anatomie d’une puce de sécurité, du bouton au disque déverrouillé.'),
    lede: t('What a TPM does in a PC, level by level: the small chip on the motherboard, the programs it notes one by one, the computer hidden inside it, the traps built into its silicon, then the moment it lets a key go. Followed through the key of an encrypted drive, with a drawing at each level.', 'Ce que fait un TPM dans un PC, niveau par niveau : la petite puce sur la carte mère, les programmes qu’elle note un par un, l’ordinateur caché à l’intérieur, les pièges de son silicium, puis l’instant où elle laisse sortir une clé. Suivi à travers la clé d’un disque chiffré, avec un dessin à chaque niveau.'),
    journeyTitle: t('One disk key, from the power button to the open drive', 'Une clé de disque, du bouton au disque ouvert'),
    focus: t('For this disk key', 'Pour cette clé de disque'),
  }
}
