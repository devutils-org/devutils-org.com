// Variant A, the explainer videos' art direction.
import '../lab.css'
import { opts } from '../shell.ts'
import { renderHome } from '../home.ts'
Object.assign(opts, { pages: { omn: '/lab/tools/omn/' } })
renderHome()
