// A kit's prepublishOnly: its dist check loads every entry in Node, which reaches
// the dist of each workspace package it imports (modo-ui, and notch for music).
// The tag's publish job builds only the kit, so build those first, dependencies
// before the packages that need them, then run the check. Any failure throws.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(import.meta.dir, '..')
const kit = process.cwd()

interface Manifest {
  name: string
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
}

const manifestAt = (dir: string): Manifest => JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
const namesIn = ({ dependencies, devDependencies, peerDependencies }: Manifest) =>
  new Set([dependencies, devDependencies, peerDependencies].flatMap(deps => Object.keys(deps ?? {})))

// the workspace packages a kit can import: ui and the kits
const workspace = new Map(
  ['ui', ...readdirSync(join(root, 'kits')).map(name => join('kits', name))].map(dir => [
    manifestAt(join(root, dir)).name,
    join(root, dir),
  ]),
)

function run(cwd: string, ...cmd: string[]) {
  const { exitCode } = Bun.spawnSync(cmd, { cwd, stdout: 'inherit', stderr: 'inherit' })
  if (exitCode !== 0) throw new Error(`${cmd.join(' ')} in ${cwd} exited with ${exitCode}`)
}

const built = new Set<string>()
function buildDependencies(dir: string) {
  for (const name of namesIn(manifestAt(dir))) {
    const at = workspace.get(name)
    if (at === undefined || at === kit || built.has(at)) continue
    built.add(at)
    buildDependencies(at)
    run(at, 'bun', 'run', 'build')
  }
}

buildDependencies(kit)
run(kit, 'bun', join(root, 'scripts', 'check-kit-dist.ts'))
