import { describe, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { isMain, LEGACY_VARS, migrate } from '../codemod/v4'
import { DERIVED_RADII, legacyTheme, legacyUtilities, theme, utilities } from '../preset'

const ROOT = join(import.meta.dirname, '..')
/** The components' sources: a variable an element sets on itself (`[--modo-ui-btn-bg:…]`, `style={{ '--modo-ui-x': … }}`). */
const sources = ['{primitives,components,blocks,lib}/**/*.{ts,tsx}']
  .flatMap(pattern => globSync(pattern, { cwd: ROOT }))
  .filter(file => !file.endsWith('.test.ts'))
  .map(file => readFileSync(join(ROOT, file), 'utf8'))
  .join('\n')
const shipped = ['tokens/*.css', 'base.css', '{primitives,components,blocks}/**/*.css']
  .flatMap(pattern => globSync(pattern, { cwd: ROOT }))
  .map(file => readFileSync(join(ROOT, file), 'utf8'))
  .join('\n')

describe('codemod v4', () => {
  test('every class and keyframes name the shipped stylesheets draw globally is modo-*', () => {
    const css = shipped.replace(/\/\*[\s\S]*?\*\//g, '')
    const keyframes = [...css.matchAll(/@keyframes\s+([\w-]+)/g)].map(([, name]) => name!)
    // Top-level selectors only: a class inside :where(.dark) / .light is the theme's scope, not a helper.
    const classes = [...css.matchAll(/(?:^|[}\s,])\.([a-z][\w-]*)(?=[^{};]*\{)/g)]
      .map(([, name]) => name!)
      .filter(name => !['light', 'dark'].includes(name))
    expect(keyframes.filter(name => !name.startsWith('modo-'))).toEqual([])
    expect([...new Set(classes.filter(name => !name.startsWith('modo-')))]).toEqual([])
  })

  test("moves a theme switcher's .transitioning only where it is a class", () => {
    expect(migrate("root.classList.add('transitioning'); html.transitioning * { }")).toBe(
      "root.classList.add('modo-transitioning'); html.modo-transitioning * { }",
    )
    expect(migrate('// while transitioning, colours tween')).toBe('// while transitioning, colours tween')
  })

  test('moves the helper classes to modo-*, and leaves paths and variables alone', () => {
    expect(migrate('<div className="scroll-fade overflow-auto scrollbar-hide">')).toBe(
      '<div className="modo-scroll-fade overflow-auto modo-scrollbar-hide">',
    )
    expect(migrate('.scroll-fade-x { } [--scroll-fade-size:8px]')).toBe(
      '.modo-scroll-fade-x { } [--modo-ui-scroll-fade-size:8px]',
    )
    expect(migrate("import './scroll-fade'")).toBe("import './scroll-fade'")
    expect(migrate('modo-scroll-fade')).toBe('modo-scroll-fade')
  })

  test('LEGACY_VARS is every global variable the package declares', () => {
    // declarations, not the prose around them (tokens/radius.css lists the corners it leaves unset)
    const css = shipped.replace(/\/\*[\s\S]*?\*\//g, '')
    const declared = new Set([
      ...[...css.matchAll(/(--modo-ui-[\w-]+)\s*:/g)].map(([, name]) => name!.slice('--modo-ui-'.length)),
      // a scroll timeline's name, and the derived corners, which are read but left unset
      ...[...css.matchAll(/scroll-timeline-name:\s*--modo-ui-([\w-]+)/g)].map(([, name]) => name!),
      ...Object.keys(DERIVED_RADII).map(name => `radius-${name}`),
      'scroll-divider-inset', // a knob the sidebar reads, unset by default
      ...[...sources.matchAll(/[[{,'"\s](--modo-ui-[\w-]+)['"]?\s*:/g)].map(([, name]) =>
        name!.slice('--modo-ui-'.length),
      ),
    ])
    // Born under their modo-ui names (5.3), with no 3.x name for the codemod to move: a host's own `--tone` or
    // `--text-hero` is the host's.
    const since5 = /^(layer-|tone(-|$)|text-(lead|headline|hero)$|leading-(lead|headline|hero)$|tracking-|font-serif$)/
    expect([...declared].filter(name => !since5.test(name)).sort()).toEqual([...LEGACY_VARS].sort())
  })

  test("every variable the components set or read is --modo-ui-* (or Base UI's, or Tailwind's)", () => {
    const code = sources.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
    const names = [...new Set([...code.matchAll(/(?<![\w-])--([a-zA-Z][\w-]*)/g)].map(([, name]) => name!))]
    // Base UI sets these on its parts; `git` is a diff's `--git` header line
    const baseUi =
      /^(anchor|available|popup|positioner)-(width|height)$|^(drawer|toast)-[\w-]+$|^scroll-area-[\w-]*$|^git$/
    expect(names.filter(name => !/^(modo-ui|tw)-/.test(name) && !baseUi.test(name))).toEqual([])
  })

  test("every custom property and timeline the shipped stylesheets name is --modo-ui-* (or Tailwind's --tw-*)", () => {
    const css = shipped.replace(/\/\*[\s\S]*?\*\//g, '')
    const names = [...new Set([...css.matchAll(/(?<![\w-])(--[a-zA-Z][\w-]*)/g)].map(([, name]) => name!))]
    // Base UI's ScrollArea sets --scroll-area-overflow-* on its viewport
    expect(names.filter(name => !/^--(modo-ui|tw|scroll-area-overflow)-/.test(name))).toEqual([])
  })

  test('no shipped stylesheet declares a name outside --modo-ui-* on the root', () => {
    const rootBlocks = [
      ...shipped
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .matchAll(/(?:^|})\s*((?::root|\.light|\.dark|:where\(:root)[^{]*)\{([^}]*)\}/g),
    ]
    const foreign = rootBlocks
      .flatMap(([, , body]) => [...body!.matchAll(/(--[\w-]+)\s*:/g)].map(([, name]) => name!))
      .filter(name => !name.startsWith('--modo-ui-'))
    expect(foreign).toEqual([])
  })

  test('renames classes and variables, and only whole names', () => {
    expect(migrate('bg-accent hover:bg-accent/12 text-muted-foreground text-title-compact dark:shadow-surface-3')).toBe(
      'bg-modo-accent hover:bg-modo-accent/12 text-modo-muted-foreground text-modo-title-compact dark:shadow-modo-surface-3',
    )
    expect(
      migrate('weight-medium duration-fast-exit delay-slow rounded-pill-shell font-mono ring-offset-background'),
    ).toBe(
      'weight-modo-medium duration-modo-fast-exit delay-modo-slow rounded-modo-pill-shell font-mono ring-offset-modo-background',
    )
    expect(migrate('color: var(--muted-foreground); --primary: red; font-family: var(--font-sans)')).toBe(
      'color: var(--modo-ui-muted-foreground); --modo-ui-primary: red; font-family: var(--modo-ui-font-sans)',
    )
    expect(migrate('bg-accentuate my-bg-accent --my-accent text-titles bg-red-500 text-trim')).toBe(
      'bg-accentuate my-bg-accent --my-accent text-titles bg-red-500 text-trim',
    )
  })

  test("leaves an app's own names: its @theme declarations, font-sans / font-mono, a colour's name as a key", () => {
    expect(
      migrate(
        '@theme inline {\n  --font-sans: var(--font-geist);\n  --color-brand: var(--primary);\n}\n.x { color: var(--primary) }',
      ),
    ).toBe(
      '@theme inline {\n  --font-sans: var(--font-geist);\n  --color-brand: var(--modo-ui-primary);\n}\n.x { color: var(--modo-ui-primary) }',
    )
    expect(migrate("font-sans font-mono { 'accent-foreground': 1, 'accent-hover': 2 } accent-primary")).toBe(
      "font-sans font-mono { 'accent-foreground': 1, 'accent-hover': 2 } accent-modo-primary",
    )
  })

  test('is idempotent', () => {
    const once = migrate('bg-accent text-title var(--surface-2) shadow-thumb')
    expect(migrate(once)).toBe(once)
  })

  test('every 3.x utility it renames exists in 4.0 under its new name', () => {
    const legacy = Object.keys(legacyUtilities)
    expect(legacy.map(migrate)).toEqual(legacy.map(name => name.replace(/^(\w+)-/, '$1-modo-')))
    for (const name of legacy.map(migrate)) expect(utilities[name]).toBeDefined()
    // every color but tone (5.3), which 3.x never had
    expect(Object.keys(legacyTheme.colors).sort()).toEqual(
      Object.keys(theme.colors.modo)
        .filter(key => key !== 'tone')
        .sort(),
    )
  })
})

// A 3.x theme switcher that adds `.transitioning` keeps its cross-fade through compat.css, every selector of it.
test('compat.css draws the cross-fade under .transitioning too', () => {
  const compat = readFileSync(join(ROOT, 'dist/compat.css'), 'utf8')
  for (const part of ['*', '*::before', '*::after']) expect(compat).toContain(`html.transitioning ${part}`)
})

// Bun and pnpm link the package into node_modules, npm links the bin into node_modules/.bin: the documented
// `node node_modules/@justanarthur/modo-ui/dist/codemod/v4.js` and `npx modo-ui-codemod-v4` run it through a symlink.
describe('codemod v4 run through a symlink', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'))

  function project() {
    const dir = mkdtempSync(join(tmpdir(), 'modo-ui-codemod-'))
    mkdirSync(join(dir, 'node_modules/@justanarthur'), { recursive: true })
    mkdirSync(join(dir, 'node_modules/.bin'))
    symlinkSync(ROOT, join(dir, 'node_modules/@justanarthur/modo-ui'), 'dir')
    symlinkSync(
      join('..', '@justanarthur/modo-ui', pkg.bin['modo-ui-codemod-v4']),
      join(dir, 'node_modules/.bin/modo-ui-codemod-v4'),
    )
    mkdirSync(join(dir, 'src'))
    writeFileSync(join(dir, 'src/app.tsx'), '<div className="bg-accent text-title" />\n')
    return dir
  }

  test('isMain compares real paths', () => {
    const dir = project()
    try {
      const real = join(ROOT, 'codemod/v4.ts')
      const linked = join(dir, 'node_modules/@justanarthur/modo-ui/codemod/v4.ts')
      expect(isMain(linked, pathToFileURL(real).href)).toBe(true)
      expect(isMain(real, pathToFileURL(real).href)).toBe(true)
      expect(isMain(join(ROOT, 'preset.ts'), pathToFileURL(real).href)).toBe(false)
      expect(isMain(undefined, pathToFileURL(real).href)).toBe(false)
      expect(isMain(join(ROOT, 'codemod/v4'), pathToFileURL(real).href)).toBe(true)
      expect(isMain(join(ROOT, 'codemod/v3'), pathToFileURL(real).href)).toBe(false)
      expect(isMain(join(dir, 'missing'), pathToFileURL(real).href)).toBe(false)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test('an extensionless script that imports it runs, and the codemod stays quiet', () => {
    const dir = project()
    try {
      writeFileSync(
        join(dir, 'migrate-one'),
        "import('@justanarthur/modo-ui/codemod/v4').then(({ migrate }) => console.log(migrate('bg-accent')))\n",
      )
      const run = spawnSync('node', ['migrate-one'], { cwd: dir, encoding: 'utf8' })
      expect(run.stderr).toBe('')
      expect(run.stdout).toBe('bg-modo-accent\n')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  const runs: [string, string[]][] = [
    ['node, the documented dist path', ['node', 'node_modules/@justanarthur/modo-ui/dist/codemod/v4.js']],
    ['node, the bin npx and bunx run', ['node', 'node_modules/.bin/modo-ui-codemod-v4']],
    ['node, the dist path without .js', ['node', 'node_modules/@justanarthur/modo-ui/dist/codemod/v4']],
    ['bun, the source', ['bun', 'node_modules/@justanarthur/modo-ui/codemod/v4.ts']],
  ]
  for (const [name, [runtime, script]] of runs) {
    test(`migrates the files under ${name}`, () => {
      const dir = project()
      try {
        const run = spawnSync(runtime!, [script!, 'src'], { cwd: dir, encoding: 'utf8' })
        expect(run.stderr).toBe('')
        expect(run.stdout).toContain('1 file(s) changed')
        expect(readFileSync(join(dir, 'src/app.tsx'), 'utf8')).toBe(
          '<div className="bg-modo-accent text-modo-title" />\n',
        )
      } finally {
        rmSync(dir, { recursive: true, force: true })
      }
    })
  }
})
