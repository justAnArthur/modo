// lib/utils's `cn` (tables compiled at build time) against cn's runtime
// compile of the same config, over every ordered pair of the class tokens ui
// and the kits use, and every class string they write. About a minute.
//
// cn is pinned, as the tables are in its engine's format. So that the pin
// can't fall behind what an unpinned install would resolve, the newest cn of
// the pinned line (0.3.x) is fetched from npm too: if it is newer than the pin,
// its runtime compile must merge every input the same, or this fails until
// the pin moves (`bun run gen:cn` after).
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { CnFunction } from 'cn'
import { type ConfigExtension, createCn } from 'cn/config'
import { cnConfig } from '../lib/cn/config'
import { cn } from '../lib/utils'
import { usedClasses } from './cn-used-classes'

const ROOT = join(import.meta.dirname, '..')
const { tokens, strings } = usedClasses(ROOT)

function compare(name: string, reference: CnFunction) {
  const differ: string[] = []
  for (const a of tokens) for (const b of tokens) if (cn(a, b) !== reference(a, b)) differ.push(`${a} + ${b}`)
  for (const s of strings) if (cn(s) !== reference(s)) differ.push(s)
  if (differ.length) {
    console.error(
      `cn merges ${differ.length} inputs differently from ${name}, e.g.:\n${differ.slice(0, 20).join('\n')}`,
    )
    process.exit(1)
  }
  console.log(`cn: ${tokens.length ** 2} ordered class pairs and ${strings.length} class strings merge as ${name} does`)
}

const pinned: string = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).dependencies.cn
compare(`cn ${pinned}'s runtime compile`, createCn(cnConfig))

const line = pinned.split('.').slice(0, 2).join('.')
const published: string | string[] = JSON.parse(
  execFileSync('npm', ['view', `cn@${line}`, 'version', '--json', '--workspaces=false'], { encoding: 'utf8' }),
)
const newest = [published].flat().at(-1)!
if (newest === pinned) {
  console.log(`cn: ${pinned} is the newest ${line}.x`)
} else {
  const dir = mkdtempSync(join(tmpdir(), 'modo-cn-'))
  try {
    execFileSync('npm', ['install', '--prefix', dir, '--no-save', '--ignore-scripts', `cn@${newest}`], {
      stdio: 'ignore',
    })
    const config: { createCn: (input: ConfigExtension) => CnFunction } = await import(
      join(dir, 'node_modules/cn/dist/config.js')
    )
    compare(`cn ${newest} (newer than the pinned ${pinned})`, config.createCn(cnConfig))
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
