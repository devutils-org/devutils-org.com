import '../aegis.css'
import { opts } from '../shell.ts'
import { renderAegis } from '../aegis-page.ts'
Object.assign(opts, { base: '/lab/aegis/', themeSwitch: true, pages: { aegis: '/lab/aegis/tools/aegis/' } })
renderAegis()
