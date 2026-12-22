// The longer text of the history and of the figures: three short paragraphs each,
// in both languages, written from the source named with it. An event says what
// came before, what happened and what it changed; a person, their path, their work
// and what remains of it.

import events1 from './stories/events-1.json' with { type: 'json' }
import events2 from './stories/events-2.json' with { type: 'json' }
import events3 from './stories/events-3.json' with { type: 'json' }
import figures1 from './stories/figures-1.json' with { type: 'json' }
import figures2 from './stories/figures-2.json' with { type: 'json' }
import figures3 from './stories/figures-3.json' with { type: 'json' }

export type Three = [string, string, string]
export interface Story { en: Three; fr: Three }
// a person's own article; an event keeps its source in events.ts
export interface Life extends Story { source: string }

export const eventStories = { ...events1, ...events2, ...events3 } as unknown as Record<string, Story>
export const lives = { ...figures1, ...figures2, ...figures3 } as unknown as Record<string, Life>
