import { mkdir, writeFile } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { loadEntries } from '../src/library/load.ts'
import { libraryPages } from '../src/library/render.ts'
import { searchFiles } from '../src/library/search-index.ts'
import { close } from 'pagefind'
import { LIBRARY_PUBLISHED } from '../src/features.ts'
if (!LIBRARY_PUBLISHED) { console.log('Pagefind: library not published, no search index'); await close(); process.exit(0) }
const start = performance.now()
try {
  const files = await searchFiles(libraryPages(loadEntries()))
  for (const file of files) {
    const output = resolve('dist/pagefind',file.path)
    await mkdir(dirname(output),{recursive:true}); await writeFile(output,file.content)
  }
  console.log(`Pagefind: ${files.length} files, ${files.reduce((n,f)=>n+f.content.byteLength,0)} bytes, ${Math.round(performance.now()-start)} ms`)
} finally { await close() }
