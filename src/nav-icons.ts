// The menus' drawings: paths on a 24 × 24 grid, stroked like the components'
// (src/components/list.ts), one per page key of src/pages.ts.
export const NAV_ICONS: Record<string, string> = {
  library: 'M12 3l9 4.5-9 4.5-9-4.5zM3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5',
  'library-history': 'M12 21a9 9 0 1 0-9-9M3 7v5h5M12 7.5V12l3 2',
  'library-figures': 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8',
  'library-making-of': 'M4 20l1-4L16 5l3 3L8 19zM13.5 7.5l3 3M13 20h7',
  'library-hardware': 'M3 4h18v6H3zM3 14h18v6H3zM6.5 7h.01M6.5 17h.01M11 7h7M11 17h7',
  'library-architecture': 'M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14',
  'library-system-architecture': 'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4',
  'library-testing': 'M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7.5 15h9',
  'library-performance': 'M4.5 18a9 9 0 1 1 15 0M12 14l4-5M12 14a1.2 1.2 0 1 0 .01 0',
  'library-security': 'M12 3l8 3v5.5c0 4.5-3.3 8-8 9.5-4.7-1.5-8-5-8-9.5V6zM8.5 12l2.5 2.5 4.5-5',
  'library-embedded': 'M4 6h16v12H4zM9 10h6v4H9zM7 6V3.5M12 6V3.5M17 6V3.5M7 20.5V18M12 20.5V18M17 20.5V18',
  'library-systems': 'M3 4.5h18v15H3zM6.5 9l3 3-3 3M12 15h5',
  'library-infra': 'M7 18.5a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 10.6a4 4 0 0 1-.5 7.9z',
  'library-system-design': 'M5 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM19 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM5 21.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM7.3 6l9.4 5M7.3 18l9.4-5',
  'library-ux': 'M3 4h18v16H3zM3 8.5h18M9 8.5V20',
  'library-product-owner': 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 12h.01',
  'library-ai': 'M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2zM19 3v4M17 5h4',
  tools: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  together: 'M4 8h15M15.5 4.5L19 8l-3.5 3.5M20 16H5M8.5 12.5L5 16l3.5 3.5',
  book: 'M12 6.5C10 5 7 4.5 3 4.5v14c4 0 7 .5 9 2 2-1.5 5-2 9-2v-14c-4 0-7 .5-9 2zM12 6.5v14',
  about: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 7.8v.01',
  me: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5a7.5 7.5 0 0 1 15 0',
  design: 'M12 21a9 9 0 1 1 9-9c0 2-1.5 3-3 3h-2.5a2 2 0 0 0-1.5 3.3c.8 1.2 0 2.7-2 2.7zM7.5 12.5v.01M9.5 8v.01M14.5 8v.01',
}
export const navIcon = (path: string) => `<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="${path}" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/></svg>`
