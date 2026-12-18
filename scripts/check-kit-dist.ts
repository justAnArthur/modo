import { spawnSync } from 'node:child_process'
import { globSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'

// After `bun run build`, run from a kit's folder (its `check:dist`): ui's check (ui/scripts/check-dist.ts) for
// every kit, one script for all of them:
// - "use client" marks exactly the client chunks.
// - Each React context is created once in dist/: the barrel, the items and
//   the `./lib/*` subpaths share it. modo-ui stays an import, so its own
//   contexts are the host's copy.
// - Every `exports` entry ships its JS and its .d.ts, and loads in Node.
// - The item sources a modo host documents from ship with what they reach.

const ROOT = process.cwd()
const PACKAGE: string = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).name
const DIRECTIVE = '"use client";\n'
const read = (file: string) => readFileSync(join(ROOT, file), 'utf8')
const failures: string[] = []

interface Chunk {
  client: boolean
  // relative chunks it takes bindings from (side-effect imports only order evaluation)
  bindings: string[]
  // code of its own, beyond imports and re-exports
  own: string
}

const IMPORT = /^import\s*(\{[^}]*\}|\*\s*as\s+\w+|\w+)?\s*(?:from\s*)?"([^"]+)";?$/gm
const EXPORT = /^export\s*\{[^}]*\}(?:\s*from\s*"[^"]+")?;?$/gm
const COMMENT = /^\s*\/\/.*$/gm

const files = globSync('dist/**/*.js', { cwd: ROOT })
const chunks = new Map<string, Chunk>(
  files.map(file => {
    const code = read(file)
    const bindings = [...code.matchAll(IMPORT)]
      .filter(([, names, from]) => names && from!.startsWith('.'))
      .map(([, , from]) => relative(ROOT, join(ROOT, dirname(file), from!)))
    const own = code.replace(IMPORT, '').replace(EXPORT, '').replace(COMMENT, '').trim()
    return [file, { client: code.startsWith(DIRECTIVE), bindings, own }]
  }),
)

for (const [file, { client, bindings, own }] of chunks) {
  if (client || !own) continue
  if (/\b(?:use[A-Z]\w*|createContext)\d*\(/.test(own))
    failures.push(`${file} calls a hook or creates a context without "use client"`)
  for (const dep of bindings)
    if (chunks.get(dep)?.client) failures.push(`${file} has no "use client" but takes a binding from the client ${dep}`)
}

const pkg = JSON.parse(read('package.json'))

// Bun renames a clashing binding to Name2, a clashing import to createContext2
const sources = globSync('{lib,components,blocks}/**/*.{ts,tsx}', { cwd: ROOT })
const contexts = sources.flatMap(file =>
  [...read(file).matchAll(/\b(?:const|let) (\w+) = createContext[<(]/g)].map(([, name]) => ({ file, name: name! })),
)
const emitted = [...chunks.keys()].map(file => ({ file, code: read(file) }))
for (const { file, name } of contexts) {
  const declared = emitted.filter(({ code }) =>
    new RegExp(`\\b(?:var|const|let) ${name}\\d* = createContext\\d*\\(`).test(code),
  )
  if (declared.length !== 1)
    failures.push(`${name} (${file}) is created ${declared.length} times: ${declared.map(c => c.file).join(', ')}`)
}

// What `npm publish` ships. A `*` entry expands over the shipped files; bunup
// drops a .d.ts silently (a declaration cycle), so each JS needs its own.
const packed = spawnSync('npm', ['pack', '--dry-run', '--json'], { cwd: ROOT, encoding: 'utf8' })
const shipped = new Set<string>(JSON.parse(packed.stdout)[0].files.map((file: { path: string }) => file.path))
const specifiers: string[] = []
const sourceTargets: string[] = []
for (const [subpath, value] of Object.entries<string | { types: string; source?: string; default: string }>(
  pkg.exports,
)) {
  if (typeof value === 'string') {
    if (!shipped.has(value.slice(2))) failures.push(`${subpath}: ${value} is not in the tarball`)
    continue
  }
  const [before, after = ''] = value.default.slice(2).split('*')
  const stars = subpath.includes('*')
    ? [...shipped]
        .filter(file => file.startsWith(before!) && file.endsWith(after))
        .map(file => file.slice(before!.length, file.length - after.length))
    : ['']
  if (!stars.length) failures.push(`${subpath} matches nothing in the tarball`)
  for (const star of stars) {
    const js = value.default.slice(2).replace('*', star)
    const types = value.types.slice(2).replace('*', star)
    if (!shipped.has(js)) failures.push(`${subpath}: ${js} is not in the tarball`)
    if (!shipped.has(types)) failures.push(`${subpath}: ${types} is not in the tarball`)
    const source = value.source?.slice(2).replace('*', star)
    if (source && !shipped.has(source)) failures.push(`${subpath}: its source ${source} is not in the tarball`)
    if (source) sourceTargets.push(source)
    specifiers.push(`${PACKAGE}${subpath.slice(1).replace('*', star)}`)
  }
}

const imports = specifiers.map(specifier => `await import(${JSON.stringify(specifier)})`).join('\n')
const node = spawnSync('node', ['--input-type=module', '-e', imports], { cwd: ROOT, encoding: 'utf8' })
if (node.status !== 0) failures.push(`an entry does not load in Node:\n${node.stderr}`)

// A modo host bundles and documents a re-exported item from its `source`: every file
// that source reaches (relative imports, `{@include}`d examples) must ship, and every
// package it imports must be one the host installs with ui.
const installed = new Set([...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)])
// What a source imports, read by Bun's own parser (a specifier inside a string or a comment is not an import), and
// the files its TSDoc `{@include}`s. An examples.mdx runs only its ESM lines: the imports at the top level, outside
// code fences.
const tsx = new Bun.Transpiler({ loader: 'tsx' })
const ts = new Bun.Transpiler({ loader: 'ts' })
const INCLUDE = /\{@include(?:Code)?\s+([^\s}]+)\s*\}/g
const FENCE = /^```[\s\S]*?^```/gm
/** An MDX file's ESM: each top-level paragraph that starts with `import` or `export`, as MDX reads it (up to a blank line). */
const esmOf = (mdx: string) =>
  mdx
    .replace(FENCE, '')
    .split(/\n\s*\n/)
    .filter(block => /^(?:import|export)\s/.test(block))
    .join('\n')

function importsOf(file: string): string[] {
  const code = read(file)
  if (file.endsWith('.mdx')) {
    return tsx.scanImports(esmOf(code)).map(({ path }) => path)
  }
  if (!/\.[cm]?[jt]sx?$/.test(file)) return []
  return [
    ...(file.endsWith('x') ? tsx : ts).scanImports(code).map(({ path }) => path),
    ...[...code.matchAll(INCLUDE)].map(([, path]) => path!),
  ]
}
const reached = new Set<string>()
const queue = [...sourceTargets]
for (let file = queue.pop(); file; file = queue.pop()) {
  if (reached.has(file)) continue
  reached.add(file)
  for (const spec of importsOf(file)) {
    if (!spec.startsWith('.')) {
      const name = spec
        .split('/')
        .slice(0, spec.startsWith('@') ? 2 : 1)
        .join('/')
      if (!installed.has(name)) failures.push(`${file} imports ${spec}, which is not a dependency`)
      continue
    }
    const base = join(dirname(file), spec)
    const hit = ['', '.ts', '.tsx', '/index.ts', '/index.tsx'].map(ext => base + ext).find(f => shipped.has(f))
    if (hit) queue.push(hit)
    else failures.push(`${file} imports ${spec}, which is not in the tarball`)
  }
}

// An optional peer stays behind the component that needs it, so a host without the peer can import every other
// entry: every entry that reaches a static import of it, through its own file or a shared chunk, lives in one
// component's folder (never dist/ itself, the root entry's). A dynamic import() of it must catch its failure right
// there (`import("peer").catch(`), so it loads only when used and a missing peer is handled.
const optional = Object.keys(pkg.peerDependenciesMeta ?? {}).filter(name => pkg.peerDependenciesMeta[name].optional)
const js = new Bun.Transpiler({ loader: 'js' })
const graph = new Map(
  files.map(file => {
    const scanned = js.scanImports(read(file))
    const local = scanned
      .filter(({ path }) => path.startsWith('.'))
      .map(({ path }) => relative(ROOT, join(ROOT, dirname(file), path)))
    const bare = scanned.filter(({ path, kind }) => !path.startsWith('.') && kind !== 'dynamic-import')
    const lazy = scanned.filter(({ path, kind }) => !path.startsWith('.') && kind === 'dynamic-import')
    return [file, { local, bare: bare.map(({ path }) => path), lazy: lazy.map(({ path }) => path) }]
  }),
)
const entries = specifiers.map(specifier => {
  const sub = `.${specifier.slice(PACKAGE.length)}`
  const direct = pkg.exports[sub]
  if (direct) return { specifier, file: direct.default.slice(2) as string }
  const [pattern, value] = Object.entries<{ default: string }>(pkg.exports).find(
    ([key]) => key.includes('*') && sub.startsWith(key.split('*')[0]!) && sub.endsWith(key.split('*')[1]!),
  )!
  const star = sub.slice(pattern.split('*')[0]!.length, sub.length - pattern.split('*')[1]!.length)
  return { specifier, file: value.default.slice(2).replace('*', star) }
})
const reach = (start: string) => {
  const seen = new Set<string>()
  for (const queue = [start]; queue.length; ) {
    const file = queue.pop()!
    if (seen.has(file)) continue
    seen.add(file)
    queue.push(...(graph.get(file)?.local ?? []))
  }
  return seen
}
const peerOf = (spec: string, name: string) => spec === name || spec.startsWith(`${name}/`)
const literal = (text: string) => text.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
let behind = 0
for (const peer of optional) {
  for (const [file, { lazy }] of graph)
    for (const spec of lazy.filter(spec => peerOf(spec, peer)))
      if (!new RegExp(`import\\(\\s*["']${literal(spec)}["']\\s*\\)\\s*\\.catch\\(`).test(read(file)))
        failures.push(`${file} imports the optional peer ${spec} dynamically without catching its failure`)
  const importers = [...graph].filter(([, { bare }]) => bare.some(spec => peerOf(spec, peer))).map(([file]) => file)
  if (!importers.length) continue
  const reaching = entries.filter(entry => importers.some(file => reach(entry.file).has(file)))
  const folders = new Set(reaching.map(entry => dirname(entry.file)))
  if (folders.size !== 1 || folders.has('dist'))
    failures.push(`${peer}, an optional peer, is reached from ${reaching.map(entry => entry.specifier).join(', ')}`)
  else behind++
}

const client = [...chunks.values()].filter(chunk => chunk.client).length
console.log(`${chunks.size} chunks, ${client} with "use client"`)
console.log(`${contexts.length} contexts, one declaration each`)
console.log(`${specifiers.length} exports entries with JS and .d.ts, all loaded in Node`)
console.log(`${sourceTargets.length} source targets shipped, reaching ${reached.size} shipped files`)
console.log(`${optional.length} optional peers, ${behind} imported statically, each only behind one component`)

if (failures.length) {
  console.error(failures.join('\n'))
  process.exit(1)
}
