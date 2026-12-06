// Sections that can be withdrawn without deleting their sources.
//
// The library (content/, src/library/) is being reworked with its own art
// direction before it is published again. While LIBRARY_PUBLISHED is false the
// build emits no library pages, no search index and no links to them; the
// sources, tests and content checks stay. To publish it again: set it to true
// and restore the library entry points of index.html and fr/index.html (the
// "Library" route card and the secondary home action, see git history).
export const LIBRARY_PUBLISHED = false

// The new library (src/stack/): the computing stack as a map, its history in
// order and its figures, at /library/. Built and previewable, but kept out of
// search engines, the sitemap and the navigation until it is published; the
// earlier library above stays set aside, sources untouched.
export const STACK_PUBLISHED = false
