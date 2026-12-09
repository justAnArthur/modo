// lib/utils's `cn` (tables compiled at build time) against cn's runtime
// compile of the same config, over every ordered pair of the class tokens ui
// and the kits use, and every class string they write. About a minute.
import { join } from 'node:path'
import { createCn } from 'cn/config'
import { cnConfig } from '../lib/cn/config'
import { cn } from '../lib/utils'
import { usedClasses } from './cn-used-classes'

const runtime = createCn(cnConfig)
const { tokens, strings } = usedClasses(join(import.meta.dirname, '..'))
const differ: string[] = []
for (const a of tokens) for (const b of tokens) if (cn(a, b) !== runtime(a, b)) differ.push(`${a} + ${b}`)
for (const s of strings) if (cn(s) !== runtime(s)) differ.push(s)

if (differ.length) {
  console.error(`cn merges ${differ.length} inputs differently, e.g.:\n${differ.slice(0, 20).join('\n')}`)
  process.exit(1)
}
console.log(`cn: ${tokens.length ** 2} ordered class pairs and ${strings.length} class strings merge as before`)
