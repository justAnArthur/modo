import { spawnSync } from 'node:child_process'
import { existsSync, globSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ts from 'typescript'

// After `bun run build`: the package's shape for 1.0.
// - "use client" marks exactly the client chunks, and the server-safe
//   subpaths reach no client chunk, so a Server Component can call them.
// - Each React context is created once in dist/: the barrel, the items and
//   the `./lib/*` subpaths share it.
// - Every `exports` entry ships its JS and its .d.ts, and loads in Node.

const ROOT = join(import.meta.dirname, '..')
const PACKAGE = '@justanarthur/modo-ui'
const DIRECTIVE = '"use client";\n'
const SERVER_SAFE = [
  './lib/utils',
  './lib/springs',
  './lib/size-scale',
  './lib/shape-classes',
  './lib/field-classes',
  './lib/surface-classes',
]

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

// preset.js and docs/vite.js run in the host's Node config, never in a React tree
const NODE_ONLY = ['dist/preset.js', 'dist/docs/vite.js']
const files = globSync('dist/**/*.js', { cwd: ROOT }).filter(file => !NODE_ONLY.includes(file))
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
const variants = globSync('components/**/variants.ts', { cwd: ROOT }).map(
  file => `./${file.replace(/\/variants\.ts$/, '/variants')}`,
)
for (const subpath of [...SERVER_SAFE, ...variants]) {
  const entry = target(subpath)
  const seen = new Set<string>()
  const queue = [entry]
  for (let file = queue.pop(); file; file = queue.pop()) {
    if (seen.has(file)) continue
    seen.add(file)
    const chunk = chunks.get(file)
    if (!chunk) {
      failures.push(`${subpath}: ${file} is missing`)
      continue
    }
    if (chunk.client) failures.push(`${subpath} reaches the client chunk ${file}`)
    queue.push(...chunk.bindings)
  }
}

// Bun renames a clashing binding to Name2, a clashing import to createContext2
const sources = globSync('{lib,primitives,components,blocks}/**/*.{ts,tsx}', { cwd: ROOT })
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

// A Button reads a SizeContext.Provider from `./lib/size-context` only when both share one instance.
// console.error muted: React warns about useLayoutEffect on the server.
const { SizeContext } = await import(`${PACKAGE}/lib/size-context`)
const { sizeMap } = await import(`${PACKAGE}/lib/size-scale`)
const { default: Button } = await import(`${PACKAGE}/components/actions/button`)
const { error } = console
console.error = () => {}
const plain = renderToStaticMarkup(createElement(Button, null, 'x'))
const compact = renderToStaticMarkup(
  createElement(
    SizeContext.Provider,
    { value: { size: 'compact', setSize: () => {}, classes: sizeMap.compact } },
    createElement(Button, null, 'x'),
  ),
)
console.error = error
if (plain === compact)
  failures.push(`${PACKAGE}/components/actions/button ignores the SizeContext of ${PACKAGE}/lib/size-context`)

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
    const [before, after = ''] = value.slice(2).split('*')
    const hit = value.includes('*')
      ? [...shipped].some(file => file.startsWith(before!) && file.endsWith(after))
      : shipped.has(before!)
    if (!hit) failures.push(`${subpath}: ${value} is not in the tarball`)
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

// Every lib module is a subpath of its own, so a host extending an item reaches the same instance.
for (const file of globSync('lib/*.{ts,tsx}', { cwd: ROOT })) {
  const subpath = `./${file.replace(/\.tsx?$/, '')}`
  if (pkg.exports[subpath]?.source !== `./${file}`) failures.push(`${file} has no ${subpath} export`)
}

const imports = specifiers.map(specifier => `await import(${JSON.stringify(specifier)})`).join('\n')
const node = spawnSync('node', ['--input-type=module', '-e', imports], { cwd: ROOT, encoding: 'utf8' })
if (node.status !== 0) failures.push(`an entry does not load in Node:\n${node.stderr}`)

// bunup's .d.ts bundler drops a function's expando statics (`X.Part = …` emits a
// `declare namespace X`), so compound parts go through `Object.assign`. Every capitalized
// static the JS carries must type-check from the .d.ts, as a consumer reaches it.
const statics: string[] = []
for (const [i, specifier] of specifiers.entries()) {
  for (const [name, value] of Object.entries(await import(specifier))) {
    if (typeof value !== 'function' && (typeof value !== 'object' || !value)) continue
    for (const part of Object.keys(value).filter(key => /^[A-Z]/.test(key))) statics.push(`m${i}.${name}.${part}`)
  }
}
const consumer = join(ROOT, '__check-dist-consumer__.ts')
const consumerSource = [
  ...specifiers.map((specifier, i) => `import * as m${i} from ${JSON.stringify(specifier)}`),
  ...statics,
].join('\n')
const tsOptions: ts.CompilerOptions = {
  noEmit: true,
  strict: true,
  skipLibCheck: true,
  target: ts.ScriptTarget.ES2022,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
}
const host = ts.createCompilerHost(tsOptions)
const { fileExists, readFile, getSourceFile } = host
host.fileExists = file => file === consumer || fileExists(file)
host.readFile = file => (file === consumer ? consumerSource : readFile(file))
host.getSourceFile = (file, version, ...rest) =>
  file === consumer ? ts.createSourceFile(file, consumerSource, version) : getSourceFile(file, version, ...rest)
for (const diagnostic of ts.getPreEmitDiagnostics(ts.createProgram([consumer], tsOptions, host))) {
  const line = diagnostic.file?.getLineAndCharacterOfPosition(diagnostic.start ?? 0).line ?? 0
  failures.push(
    `consumer types: ${consumerSource.split('\n')[line]}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, ' ')}`,
  )
}

// A modo host bundles and documents a re-exported item from its `source`: every file
// that source reaches (relative imports, `{@include}`d examples) must ship, and every
// package it imports must be one the host installs with ui (or ui itself: lib/motion.tsx
// loads motion's features through the package's own name).
const installed = new Set([pkg.name, ...Object.keys(pkg.dependencies), ...Object.keys(pkg.peerDependencies)])
const SPECIFIER =
  /^\s*(?:import|export)\s[^'";]*?from\s*['"]([^'"]+)['"]|^\s*import\s*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)|\{@include(?:Code)?\s+([^\s}]+)\s*\}/gm
// code to read in an examples.mdx, not code that runs
const FENCE = /^```[\s\S]*?^```/gm
const reached = new Set<string>()
const queue = [...sourceTargets]
for (let file = queue.pop(); file; file = queue.pop()) {
  if (reached.has(file)) continue
  reached.add(file)
  for (const [, ...groups] of read(file).replace(FENCE, '').matchAll(SPECIFIER)) {
    const spec = groups.find(Boolean)!
    if (!spec.startsWith('.')) {
      const name = spec
        .split('/')
        .slice(0, spec.startsWith('@') ? 2 : 1)
        .join('/')
      if (!installed.has(name)) failures.push(`${file} imports ${spec}, which is not a dependency`)
      continue
    }
    const base = join(dirname(file), spec)
    const hit = ['', '.ts', '.tsx', '.js', '/index.ts', '/index.tsx'].map(ext => base + ext).find(f => shipped.has(f))
    if (hit) queue.push(hit)
    else failures.push(`${file} imports ${spec}, which is not in the tarball`)
  }
}

// motion's features stay out of a page's first load. Items take the slim `m` through
// lib/motion.tsx, which loads the features by a dynamic import, and the value engine
// through lib/animate.ts, which starts it from that same chunk. Every import form is read, in every chunk:
// - motion's other entries (the root package, framer-motion, react-client) never;
// - from motion/react, no namespace, default or `export *`, and the full engine's
//   bindings only in the feature modules (domAnimation, domMax, animateSingleValue) and Sortable's
//   (Reorder, useDragControls);
// - nothing reached from an item, a lib module or a block by static imports takes
//   Sortable's bindings, the feature modules or the full engine;
// - lib/motion keeps the feature modules behind its dynamic import.
const MOTION_ENTRY = /^(motion|framer-motion|motion\/react-client|motion\/react-m|motion\/mini|motion\/dom)$/
const FEATURES = /(^@justanarthur\/modo-ui\/lib\/|\/)motion-features(-max)?(\.js)?$/
const FULL_ENGINE = new Set([
  'motion',
  'animate',
  'animateSingleValue',
  'domAnimation',
  'domMax',
  'useAnimate',
  'animateMini',
  'LazyMotion',
])
const SORTABLE = new Set(['Reorder', 'useDragControls', 'DragControls'])
const STATEMENT =
  /^\s*(import|export)\s*(?:type\s+)?([^'";]*?)\s*from\s*["']([^"']+)["']|^\s*import\s*["']([^"']+)["']|\bimport\(\s*["']([^"']+)["']\s*\)/gm

interface MotionUse {
  /** motion/react bindings, by their exported name; `*` for a namespace, default or star export. */
  names: string[]
  entries: string[]
  staticFeatures: string[]
  dynamicFeatures: string[]
  statics: string[]
}

function motionUse(file: string): MotionUse {
  const use: MotionUse = { names: [], entries: [], staticFeatures: [], dynamicFeatures: [], statics: [] }
  for (const [, , clause = '', from, bare, dynamic] of read(file).matchAll(STATEMENT)) {
    if (dynamic) {
      if (FEATURES.test(dynamic)) use.dynamicFeatures.push(dynamic)
      continue
    }
    const spec = (from ?? bare)!
    if (spec.startsWith('.')) use.statics.push(join(dirname(file), spec))
    if (FEATURES.test(spec)) use.staticFeatures.push(spec)
    if (MOTION_ENTRY.test(spec)) use.entries.push(spec)
    if (spec !== 'motion/react') continue
    const named = clause.match(/\{([^}]*)\}/)?.[1]
    if (
      clause.includes('*') ||
      clause
        .replace(/\{[^}]*\}/, '')
        .replace(/,/g, '')
        .trim()
    )
      use.names.push('*')
    for (const name of named?.split(',') ?? []) {
      const exported = name
        .trim()
        .replace(/^type\s+/, '')
        .split(/\s+as\s+/)[0]!
      if (exported) use.names.push(exported)
    }
  }
  return use
}

const motionFiles = globSync('dist/**/*.js', { cwd: ROOT })
const uses = new Map(motionFiles.map(file => [file, motionUse(file)]))
const isFeatureModule = (file: string) => /^dist\/lib\/motion-features(-max)?\.js$/.test(file)
let sortableChunk: string | undefined
for (const [file, use] of uses) {
  for (const spec of use.entries) failures.push(`${file} imports ${spec}; take motion through motion/react`)
  if (use.names.includes('*')) failures.push(`${file} takes all of motion/react (namespace, default or export *)`)
  for (const name of use.names) {
    if (FULL_ENGINE.has(name) && !(isFeatureModule(file) || (name === 'LazyMotion' && file.startsWith('dist/shared/'))))
      failures.push(`${file} imports motion's ${name}; use lib/motion and lib/animate`)
    if (SORTABLE.has(name)) {
      if (sortableChunk && sortableChunk !== file) failures.push(`${file} imports motion's ${name}, outside Sortable`)
      sortableChunk = file
    }
  }
  for (const spec of use.staticFeatures) failures.push(`${file} imports ${spec} statically; it loads lazily`)
}
// LazyMotion belongs to lib/motion alone.
const lazyMotion = [...uses].filter(([, use]) => use.names.includes('LazyMotion')).map(([file]) => file)
if (lazyMotion.length !== 1)
  failures.push(`LazyMotion is imported by ${lazyMotion.length} chunks, not lib/motion's one`)
const motionChunk = lazyMotion[0]
if (motionChunk && uses.get(motionChunk)!.dynamicFeatures.length !== 2)
  failures.push(`${motionChunk} (lib/motion) no longer loads both feature modules by a dynamic import`)

// What an item, a lib module or a block pulls in on first load.
const firstLoad = new Set<string>()
const entries = motionFiles.filter(
  file => /^dist\/(components|blocks|lib|primitives)\//.test(file) && !isFeatureModule(file) && !file.endsWith('.d.ts'),
)
for (const entry of entries) {
  if (entry.includes('/sortable/')) continue
  const queue = [entry]
  for (let file = queue.pop(); file; file = queue.pop()) {
    if (firstLoad.has(file)) continue
    firstLoad.add(file)
    queue.push(...(uses.get(file)?.statics ?? []))
  }
}
for (const file of firstLoad) {
  if (isFeatureModule(file) || file === sortableChunk)
    failures.push(`${file} is reached by static imports from an item; it must load only on demand`)
}

const client = [...chunks.values()].filter(chunk => chunk.client).length
console.log(
  `${chunks.size} chunks, ${client} with "use client"; server-safe: ${[...SERVER_SAFE, ...variants].join(', ')}`,
)
console.log(
  `${contexts.length} contexts, one declaration each; Button follows ./lib/size-context: ${plain !== compact}`,
)
console.log(`${specifiers.length} exports entries with JS and .d.ts, all loaded in Node`)
console.log(`${statics.length} compound statics typed in the .d.ts`)
console.log(`${sourceTargets.length} source targets shipped, reaching ${reached.size} shipped files`)
console.log(
  `motion: ${firstLoad.size} first-load chunks, none with its features or Sortable; lib/motion loads them dynamically: ${Boolean(motionChunk)}`,
)

// `cn` ships its compiled tables (lib/cn/tables.js) and cn's engine, never the config
// compiler: `cn` (root), `cn/config` and `cn/compiler` would each bring it into every page.
for (const file of globSync('dist/**/*.js', { cwd: ROOT })) {
  for (const [, spec] of readFileSync(join(ROOT, file), 'utf8').matchAll(
    /(?:from|import)\s*\(?\s*['"](cn(?:\/[\w-]+)?)['"]/g,
  )) {
    if (spec !== 'cn/engine') failures.push(`${file} imports ${spec}; lib/utils takes cn/engine with lib/cn/tables.js`)
  }
}
console.log('cn: only cn/engine is imported')

// Every `bin` ships, runs under node (its shebang) and prints its usage when given no paths.
for (const [name, file] of Object.entries<string>(pkg.bin ?? {})) {
  const path = join(ROOT, file)
  if (!existsSync(path)) {
    failures.push(`bin ${name}: ${file} is missing`)
    continue
  }
  if (!read(file.slice(2)).startsWith('#!/usr/bin/env node\n'))
    failures.push(`bin ${name}: ${file} has no node shebang`)
  const run = spawnSync('node', [path], { encoding: 'utf8' })
  if (!run.stderr.includes(`usage: ${name}`)) failures.push(`bin ${name}: running it printed no usage\n${run.stderr}`)
}
console.log(`${Object.keys(pkg.bin ?? {}).length} bin entries ship with a node shebang and run`)

// The prebuilt stylesheet ships every corner utility, whether a component draws it or not (scripts/build-css.ts).
const { utilities } = await import('../preset')
const styles = read('dist/styles.css')
const corners = Object.keys(utilities).filter(name => /^rounded-([trblse]-)?modo-/.test(name))
for (const name of corners)
  if (!new RegExp(`\\.${name}(?![\\w-])`).test(styles)) failures.push(`styles.css: no .${name}`)
console.log(`styles.css ships all ${corners.length} corner utilities`)

if (failures.length) {
  console.error(failures.join('\n'))
  process.exit(1)
}

function target(subpath: string) {
  const [pattern, value] = Object.entries<{ default: string } | string>(pkg.exports).find(([key]) => {
    const [before, after = ''] = key.split('*')
    return key.includes('*') ? subpath.startsWith(before!) && subpath.endsWith(after) : key === subpath
  })!
  const [before, after = ''] = pattern.split('*')
  const star = subpath.slice(before!.length, subpath.length - after.length)
  return (value as { default: string }).default.slice(2).replace('*', star)
}
