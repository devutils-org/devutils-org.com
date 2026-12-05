import '../aegis.css'
import { opts } from '../shell.ts'
import { renderTools } from '../tools.ts'
Object.assign(opts, { base: '/lab/aegis/', themeSwitch: true, pages: { aegis: '/lab/aegis/tools/aegis/' } })
renderTools()
