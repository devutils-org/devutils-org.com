// Variant B, the Aegis site's art direction.
import '../aegis.css'
import { opts } from '../shell.ts'
import { renderHome } from '../home.ts'
Object.assign(opts, { base: '/lab/aegis/', themeSwitch: true, pages: { aegis: '/lab/aegis/tools/aegis/' } })
renderHome()
