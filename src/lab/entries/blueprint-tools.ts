import '../lab.css'
import { opts } from '../shell.ts'
import { renderTools } from '../tools.ts'
Object.assign(opts, { pages: { omn: '/lab/tools/omn/' } })
renderTools()
