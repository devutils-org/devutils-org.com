import '../lab.css'
import { opts } from '../shell.ts'
import { renderOmn } from '../omn-page.ts'
Object.assign(opts, { pages: { omn: '/lab/tools/omn/' } })
renderOmn()
