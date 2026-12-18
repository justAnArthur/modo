import { expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'
import { compileToTables } from 'cn/compiler'
import { createCn, defaultConfig, mergeConfigs } from 'cn/config'
import { cnConfig } from '../lib/cn/config'
import tables from '../lib/cn/tables'
import { cn } from '../lib/utils'
import { usedClasses } from '../scripts/cn-used-classes'

// lib/utils's `cn` runs cn's engine on tables compiled from lib/cn/config.ts
// at build time. cn's own `createCn(config)` runs the same engine on the same
// config compiled at runtime, so equal tables merge identically.
// `bun run check:cn` also compares them over every pair of classes in use.
const ROOT = join(import.meta.dir, '..')

test('lib/cn/tables.js is up to date with lib/cn/config.ts', () => {
  const check = spawnSync('bun', ['scripts/gen-cn-tables.ts', '--check'], { cwd: ROOT, encoding: 'utf8' })
  expect(check.stderr).toBe('')
  expect(check.status).toBe(0)
})

test('the shipped tables are the runtime compile of the config, with no custom validators or prefix', () => {
  const compiled = compileToTables(mergeConfigs(defaultConfig(), cnConfig))
  expect(tables).toEqual(compiled.tables)
  expect(compiled.validatorImpls).toEqual({})
  expect(compiled.prefix).toBeUndefined()
})

test('every class string ui and the kits write merges as before', () => {
  const runtime = createCn(cnConfig)
  const { strings } = usedClasses(ROOT)
  expect(strings.length).toBeGreaterThan(4000)
  expect(strings.filter(s => cn(s) !== runtime(s))).toEqual([])
  // modo's own groups: a role size and a color both stay; a later tier wins.
  expect(cn('text-modo-body', 'text-modo-muted-foreground')).toBe('text-modo-body text-modo-muted-foreground')
  expect(cn('duration-modo-fast', 'duration-modo-slow')).toBe('duration-modo-slow')
})

test("modo's shadows are sizes and its pill, focus-ring, item and container corners are corners", () => {
  // a shadow size and a shadow colour both stay; two sizes, the later wins
  expect(cn('shadow-modo-button-primary', 'shadow-black/10')).toBe('shadow-modo-button-primary shadow-black/10')
  expect(cn('shadow-modo-surface-1', 'shadow-modo-surface-3')).toBe('shadow-modo-surface-3')
  expect(cn('shadow-surface-2', 'shadow-lg')).toBe('shadow-lg')
  for (const corner of ['pill', 'focus-ring', 'pill-focus-ring', 'item', 'container'])
    expect(cn('rounded-modo-lg', `rounded-modo-${corner}`)).toBe(`rounded-modo-${corner}`)
  expect(cn('rounded-t-modo-lg', 'rounded-t-modo-item')).toBe('rounded-t-modo-item')
  expect(cn('rounded-modo-container', 'rounded-modo-3xl')).toBe('rounded-modo-3xl')
})

test('the shadow group lists every shadow the preset defines', async () => {
  const { theme } = await import('../preset')
  const config = await Bun.file(join(ROOT, 'lib/cn/config.ts')).text()
  for (const name of Object.keys(theme.shadow)) {
    expect(cn(`shadow-${name}`, 'shadow-black/10'), name).toBe(`shadow-${name} shadow-black/10`)
  }
  expect(config).toContain("'drop-shadow'")
})

test("modo's layers are z-indexes: a host's own z wins over the overlay's, and a page role is a font size", () => {
  expect(cn('z-modo-overlay', 'z-[100]')).toBe('z-[100]')
  expect(cn('z-modo-tooltip outline-none', 'z-[60]')).toBe('outline-none z-[60]')
  expect(cn('z-50', 'z-modo-overlay')).toBe('z-modo-overlay')
  expect(cn('text-modo-body', 'text-modo-hero')).toBe('text-modo-hero')
  expect(cn('font-modo-sans', 'font-modo-serif')).toBe('font-modo-serif')
})
