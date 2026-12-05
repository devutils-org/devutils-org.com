// The explainer videos (devutils-videos, encoded for the web by
// scripts/videos.sh into public/video/<id>/). Vertical 9:16, captions burned
// in, narrated: never autoplay, load nothing until asked.

export interface Video { id: string; name: string; length: string; hook: string }

export const videos: Video[] = [
  { id: 'aegis', name: 'Aegis', length: '1:26', hook: 'A compile starts. Your editor stays smooth.' },
  { id: 'omn', name: 'Omniscient', length: '1:09', hook: 'A number isn’t enough.' },
  { id: 'atfq', name: 'ATFQ', length: '0:58', hook: '1.1 GiB free. Should you worry?' },
  { id: 'distroproof', name: 'distroproof', length: '1:09', hook: 'Same binary. Different machine.' },
  { id: 'xpac', name: 'xpac', length: '1:03', hook: 'Why is this installed?' },
  { id: 'vmanyware', name: 'VMAnyware', length: '1:03', hook: 'Your homelab. Rebuilt by hand.' },
  { id: 'archi-bench', name: 'Archi-Bench', length: '1:32', hook: 'Which stack is faster?' },
]
export const videoOf = (id: string) => videos.find((v) => v.id === id)

export const src = (id: string) => `/video/${id}/explainer.mp4`
export const poster = (id: string) => `/video/${id}/poster.webp`

export const player = (v: Video, cls = '') => `
  <video class="clip ${cls}" controls playsinline preload="none" poster="${poster(v.id)}" width="720" height="1280" aria-label="${v.name} explainer, ${v.length}, narrated with captions">
    <source src="${src(v.id)}" type="video/mp4" />
  </video>`

// The narration as text, from the captions file the video was cut on.
export async function transcript(id: string) {
  const res = await fetch(`/video/${id}/captions.vtt`)
  if (!res.ok) return ''
  const cues = (await res.text()).split(/\n\n+/).map((b) => b.split('\n').filter((l) => !/^\d+$/.test(l) && !l.includes('-->') && l !== 'WEBVTT').join(' ')).filter(Boolean)
  return cues.join(' ')
}
