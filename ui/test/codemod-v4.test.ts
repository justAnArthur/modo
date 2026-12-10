import { describe, expect, test } from 'bun:test'
import { globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { LEGACY_VARS, migrate } from '../codemod/v4'
import { legacyTheme, legacyUtilities, theme, utilities } from '../preset'

const ROOT = join(import.meta.dirname, '..')
const shipped = ['tokens/*.css', 'base.css', '{primitives,components,blocks}/**/*.css']
  .flatMap(pattern => globSync(pattern, { cwd: ROOT }))
  .map(file => readFileSync(join(ROOT, file), 'utf8'))
  .join('\n')

describe('codemod v4', () => {
  test('LEGACY_VARS is every global variable the package declares', () => {
    const declared = new Set(
      [...shipped.matchAll(/(--modo-ui-[\w-]+)\s*:/g)].map(([, name]) => name!.slice('--modo-ui-'.length)),
    )
    expect([...declared].sort()).toEqual([...LEGACY_VARS].sort())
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
    expect(Object.keys(legacyTheme.colors).sort()).toEqual(Object.keys(theme.colors.modo).sort())
  })
})
