import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { createGenerator } from 'unocss'
import { shapeMap } from '../lib/shape-classes'
import { DERIVED_RADII, legacyUtilities, RADIUS_SCALE } from '../preset'
import config from '../uno.config'

const uno = await createGenerator(config)
const radiusCss = readFileSync(new URL('../tokens/radius.css', import.meta.url), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
)
const tokens: Record<string, string> = Object.fromEntries(
  [...radiusCss.matchAll(/(--modo-ui-radius[\w-]*):\s*([^;]+);/g)].map(([, name, value]) => [name, value!.trim()]),
)

/** `var(--x, fallback)` replaced by `vars[--x]` (else the fallback), outermost first, parentheses balanced. */
function resolve(text: string, vars: Record<string, string>): string {
  const start = text.indexOf('var(')
  if (start === -1) return text
  let depth = 0
  let end = start + 3
  for (; end < text.length; end++) {
    if (text[end] === '(') depth++
    else if (text[end] === ')' && --depth === 0) break
  }
  const inner = text.slice(start + 4, end)
  const comma = inner.indexOf(',')
  const name = (comma === -1 ? inner : inner.slice(0, comma)).trim()
  const value = vars[name] ?? (comma === -1 ? undefined : inner.slice(comma + 1).trim())
  if (value === undefined) throw new Error(`${name} has no value`)
  return resolve(`${text.slice(0, start)}(${value})${text.slice(end + 1)}`, vars)
}

/** A CSS length expression in px: `var()` resolved from `vars`, rem at `root` px, calc() as arithmetic. */
function evaluate(expression: string, vars: Record<string, string>, root = 16): number {
  const arithmetic = resolve(expression, vars)
    .replaceAll('calc', '')
    .replace(/([\d.]+)rem/g, (_, n: string) => String(Number(n) * root))
    .replace(/([\d.]+)px/g, '$1')
  if (!/^[\d.\s()*+/-]+$/.test(arithmetic)) throw new Error(`not arithmetic: ${arithmetic}`)
  return Math.round(Function(`return ${arithmetic}`)() * 1000) / 1000
}

async function px(className: string, vars: Record<string, string> = tokens, root = 16) {
  const { css } = await uno.generate(className, { preflights: false })
  const value = css.match(/border-[\w-]*radius:([^;}]+)/)?.[1]
  if (!value) throw new Error(`${className} has no radius`)
  return evaluate(value, { '--modo-ui-space-2': '8px', ...vars }, root)
}

describe('shapeMap', () => {
  for (const shape of Object.values(shapeMap)) {
    test(`${shape.variant}: the numeric radii match the classes`, async () => {
      expect(await px(shape.bg)).toBe(shape.bgRadius)
      expect(await px(shape.mergedBg)).toBe(shape.mergedRadius)
      expect(await px(shape.focusRing)).toBe(shape.bgRadius + 2)
    })
  }
})

describe('the corner scale', () => {
  test('derives where it is used: no token on :root reads the knob', async () => {
    // a value computed on :root would not follow a section's own --modo-ui-radius
    expect(
      Object.entries(tokens).filter(
        ([name, value]) => name !== '--modo-ui-radius' && value.includes('--modo-ui-radius'),
      ),
    ).toEqual([])
    for (const name of ['box', 'glyph', 'focus-ring', 'shell', 'lg', 'button', 'control', 'item', 'container']) {
      const { css } = await uno.generate(`rounded-modo-${name}`, { preflights: false })
      expect(css, name).toContain('var(--modo-ui-radius)')
    }
  })

  test('derived corners keep their 3.x defaults, and each token sets one apart', async () => {
    const defaults = {
      box: 5,
      glyph: 3,
      'focus-ring': 10,
      shell: 20,
      pill: 20,
      'pill-focus-ring': 22,
      'pill-shell': 32,
    }
    for (const [name, value] of Object.entries(defaults)) expect(await px(`rounded-modo-${name}`), name).toBe(value)
    expect(await px('rounded-modo-box', { ...tokens, '--modo-ui-radius-box': '7px' })).toBe(7)
  })

  test("is wind4's steps at the default --modo-ui-radius", async () => {
    const steps = {
      xs: 2,
      sm: 4,
      md: 6,
      lg: 8,
      xl: 12,
      '2xl': 16,
      '3xl': 24,
      button: 8,
      control: 8,
      item: 8,
      container: 12,
    }
    for (const [step, value] of Object.entries(steps)) expect(await px(`rounded-modo-${step}`), step).toBe(value)
    expect(await px('rounded-t-modo-lg')).toBe(8)
    expect(Object.keys(RADIUS_SCALE)).toEqual(['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl'])
  })

  test('follows --modo-ui-radius, and the button and control corners their own tokens', async () => {
    const vars = { ...tokens, '--modo-ui-radius': '20px' }
    expect(await px('rounded-modo-lg', vars)).toBe(16)
    expect(await px('rounded-modo-button', vars)).toBe(16)
    expect(await px('rounded-modo-focus-ring', vars)).toBe(18)
    expect(await px('rounded-modo-box', vars)).toBe(10)
    expect(await px('rounded-modo-button', { ...vars, '--modo-ui-radius-button': '999px' })).toBe(999)
    expect(await px('rounded-modo-control', { ...vars, '--modo-ui-radius-control': '4px' })).toBe(4)
  })

  test('takes a step apart through its own token, and the button and control follow the lg step', async () => {
    const steps = { ...tokens, '--modo-ui-radius-sm': '8px', '--modo-ui-radius-lg': '24px' }
    expect(await px('rounded-modo-sm', steps)).toBe(8)
    expect(await px('rounded-modo-lg', steps)).toBe(24)
    expect(await px('rounded-t-modo-lg', steps)).toBe(24)
    expect(await px('rounded-modo-md', steps)).toBe(6)
    expect(await px('rounded-modo-button', steps)).toBe(24)
    expect(await px('rounded-modo-control', steps)).toBe(24)
    expect(await px('rounded-modo-button', { ...steps, '--modo-ui-radius-button': '999px' })).toBe(999)
    // the focus ring stays 2px outside the lg item, and a section's knob still reaches the steps left unset
    expect(await px('rounded-modo-focus-ring', steps)).toBe(26)
    for (const side of ['r', 'b', 'l', 's', 'e']) expect(await px(`rounded-${side}-modo-lg`, steps), side).toBe(24)
    const section = { ...steps, '--modo-ui-radius': '20px' }
    expect(await px('rounded-modo-md', section)).toBe(12)
    expect(await px('rounded-modo-lg', section)).toBe(24)
  })

  test("the base focus ring and the shape context's input radius follow the control, then the lg step", () => {
    const chain = 'var(--modo-ui-radius-control, var(--modo-ui-radius-lg, calc(var(--modo-ui-radius) * 0.8)))'
    const base = readFileSync(new URL('../base.css', import.meta.url), 'utf8')
    const context = readFileSync(new URL('../lib/shape-context.tsx', import.meta.url), 'utf8')
    const bare = (text: string) => text.replace(/\s+/g, '')
    expect(bare(base)).toContain(bare(`var(--modo-ui-shape-input-radius, ${chain})`))
    expect(bare(context)).toContain(bare(`'${chain}'`))
  })

  describe('the item and container corners', () => {
    test("default to the knob's lg and xl steps, so the rounded shape draws what it did", async () => {
      expect(await px('rounded-modo-item')).toBe(8)
      expect(await px('rounded-modo-container')).toBe(12)
      expect(await px('rounded-modo-item', { ...tokens, '--modo-ui-radius': '20px' })).toBe(16)
      expect(await px('rounded-modo-container', { ...tokens, '--modo-ui-radius': '20px' })).toBe(24)
      const { rounded } = shapeMap
      expect([rounded.item, rounded.bg, rounded.mergedBg, rounded.container]).toEqual([
        'rounded-modo-item',
        'rounded-modo-item',
        'rounded-modo-item',
        'rounded-modo-container',
      ])
    })

    test('--modo-ui-radius-item and --modo-ui-radius-container set them apart from the knob', async () => {
      // camasys-web's 3.x look: 24px rows inside 12px surfaces, which no single knob gives
      const host = { ...tokens, '--modo-ui-radius-item': '24px', '--modo-ui-radius-container': '0.75rem' }
      for (const name of [shapeMap.rounded.item, shapeMap.rounded.bg, shapeMap.rounded.mergedBg, 'rounded-t-modo-item'])
        expect(await px(name, host), name).toBe(24)
      for (const name of [shapeMap.rounded.container, 'rounded-b-modo-container'])
        expect(await px(name, host), name).toBe(12)
      // the other corners keep following the knob
      for (const [name, value] of Object.entries({ lg: 8, xl: 12, button: 8, control: 8, box: 5 }))
        expect(await px(`rounded-modo-${name}`, host), name).toBe(value)
    })

    test('the focus ring stays 2px outside the item, the shell a spacing step around the container', async () => {
      const host = { ...tokens, '--modo-ui-radius-item': '24px', '--modo-ui-radius-container': '18px' }
      expect(await px(shapeMap.rounded.focusRing, host)).toBe(26)
      expect(await px('rounded-modo-shell', host)).toBe(26)
      // their own tokens still win
      expect(await px('rounded-modo-focus-ring', { ...host, '--modo-ui-radius-focus-ring': '4px' })).toBe(4)
      expect(await px('rounded-modo-shell', { ...host, '--modo-ui-radius-shell': '6px' })).toBe(6)
    })

    test('the pill shape keeps its own corners', async () => {
      const host = { ...tokens, '--modo-ui-radius-item': '24px', '--modo-ui-radius-container': '18px' }
      expect(await px(shapeMap.pill.item, host)).toBe(20)
      expect(await px(shapeMap.pill.focusRing, host)).toBe(22)
      expect(await px(shapeMap.pill.container, host)).toBe(24)
    })

    test('follow the lg and xl step tokens while their own are unset', async () => {
      const steps = { ...tokens, '--modo-ui-radius-lg': '24px', '--modo-ui-radius-xl': '18px' }
      expect(await px('rounded-modo-item', steps)).toBe(24)
      expect(await px('rounded-modo-container', steps)).toBe(18)
      expect(await px('rounded-modo-shell', steps)).toBe(26)
      expect(await px('rounded-modo-item', { ...steps, '--modo-ui-radius-item': '6px' })).toBe(6)
      expect(await px('rounded-modo-container', { ...steps, '--modo-ui-radius-container': '4px' })).toBe(4)
    })

    test("DERIVED_RADII still takes 4.1's one argument, and gives the utilities' own defaults", async () => {
      const v = (name: string) => `--modo-ui-${name}`
      for (const [name, derive] of Object.entries(DERIVED_RADII)) {
        const { css } = await uno.generate(`rounded-modo-${name}`, { preflights: false })
        expect(css, name).toContain(`border-radius:var(--modo-ui-radius-${name}, ${derive!(v)});`)
      }
      expect(evaluate(DERIVED_RADII['focus-ring']!(v), tokens)).toBe(10)
      expect(evaluate(DERIVED_RADII.shell!(v), { ...tokens, '--modo-ui-space-2': '8px' })).toBe(20)
    })

    test('are modo-ui names only: the 3.x utilities never read them', () => {
      expect(JSON.stringify(legacyUtilities)).not.toMatch(/radius-(item|container)/)
      expect(legacyUtilities['rounded-focus-ring']).toEqual({
        'border-radius': 'var(--radius-focus-ring, calc(var(--radius-lg, calc(var(--radius) * 0.8)) + 2px))',
      })
      expect(legacyUtilities['rounded-shell']).toEqual({
        'border-radius': 'var(--radius-shell, calc(var(--radius) * 1.2 + var(--space-2)))',
      })
    })
  })

  describe('does not depend on the root font size', () => {
    const corners = [
      ...Object.keys(RADIUS_SCALE),
      'button',
      'control',
      'item',
      'container',
      't-modo-lg',
      'box',
      'glyph',
      'focus-ring',
      'shell',
      'pill',
      'pill-focus-ring',
      'pill-shell',
    ].map(name => (name.includes('-modo-') ? `rounded-${name}` : `rounded-modo-${name}`))
    /** base.css's own corners (kbd, the field, mark), as `border-radius` values. */
    const baseCss = readFileSync(new URL('../base.css', import.meta.url), 'utf8')
    const baseRadii = [...baseCss.matchAll(/border-radius:\s*([^;]+);/g)].map(([, value]) => value!.trim())

    test('the knob is a px length, not rem or em', () => {
      expect(tokens['--modo-ui-radius']).toMatch(/^\d+(\.\d+)?px$/)
    })

    test("at a 16px root every default is 4.0's (0.625rem), pixel for pixel", async () => {
      const v4 = { ...tokens, '--modo-ui-radius': '0.625rem' }
      for (const name of corners) expect(await px(name), name).toBe(await px(name, v4))
      for (const value of baseRadii) {
        expect(evaluate(value, tokens), value).toBe(evaluate(value, { ...tokens, ...v4 }))
      }
      for (const shape of Object.values(shapeMap)) {
        expect(await px(shape.bg), shape.variant).toBe(await px(shape.bg, v4))
      }
    })

    test("at a 13px root (Payload's admin) the defaults are 3.x's px corners", async () => {
      // 3.x's tokens/radius.css (--radius-box: 5px …) and the steps its shape-context's numeric radii assume
      const v3 = {
        box: 5,
        glyph: 3,
        'focus-ring': 10,
        shell: 20,
        pill: 20,
        'pill-focus-ring': 22,
        'pill-shell': 32,
        xs: 2,
        sm: 4,
        md: 6,
        lg: 8,
        xl: 12,
        '2xl': 16,
        '3xl': 24,
        button: 8,
        control: 8,
        item: 8,
        container: 12,
      }
      for (const [name, value] of Object.entries(v3))
        expect(await px(`rounded-modo-${name}`, tokens, 13), name).toBe(value)
      for (const shape of Object.values(shapeMap)) {
        expect(await px(shape.bg, tokens, 13), shape.variant).toBe(shape.bgRadius)
        expect(await px(shape.focusRing, tokens, 13), shape.variant).toBe(shape.bgRadius + 2)
      }
    })

    test('a host that sets --modo-ui-radius still sets every corner, in its own unit', async () => {
      const host = { ...tokens, '--modo-ui-radius': '1rem' }
      expect(await px('rounded-modo-lg', host, 13)).toBe(10.4)
      expect(await px('rounded-modo-box', host, 13)).toBe(6.5)
      expect(await px('rounded-modo-focus-ring', host, 13)).toBe(12.4)
      expect(await px('rounded-modo-shell', host, 13)).toBe(23.6)
    })
  })
})
