import { describe, expect, test } from 'bun:test'
import { globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { LEGACY_VARS, migrate } from '../codemod/v4'
import { DERIVED_RADII, legacyTheme, legacyUtilities, theme, utilities } from '../preset'

const ROOT = join(import.meta.dirname, '..')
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
      .filter(name => !['light', 'dark', 'transitioning'].includes(name))
    expect(keyframes.filter(name => !name.startsWith('modo-'))).toEqual([])
    expect([...new Set(classes.filter(name => !name.startsWith('modo-')))]).toEqual([])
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
    const declared = new Set([
      ...[...shipped.matchAll(/(--modo-ui-[\w-]+)\s*:/g)].map(([, name]) => name!.slice('--modo-ui-'.length)),
      // a scroll timeline's name, and the derived corners, which are read but left unset
      ...[...shipped.matchAll(/scroll-timeline-name:\s*--modo-ui-([\w-]+)/g)].map(([, name]) => name!),
      ...Object.keys(DERIVED_RADII).map(name => `radius-${name}`),
      'scroll-divider-inset', // a knob the sidebar reads, unset by default
    ])
    expect([...declared].sort()).toEqual([...LEGACY_VARS].sort())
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
    expect(Object.keys(legacyTheme.colors).sort()).toEqual(Object.keys(theme.colors.modo).sort())
  })
})
