import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { createGenerator } from 'unocss'
import { shapeMap } from '../lib/shape-classes'
import { RADIUS_SCALE } from '../preset'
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

/** A CSS length expression in px: `var()` resolved from `vars`, rem at 16px, calc() as arithmetic. */
function evaluate(expression: string, vars: Record<string, string>): number {
  const arithmetic = resolve(expression, vars)
    .replaceAll('calc', '')
    .replace(/([\d.]+)rem/g, (_, n: string) => String(Number(n) * 16))
    .replace(/([\d.]+)px/g, '$1')
  if (!/^[\d.\s()*+/-]+$/.test(arithmetic)) throw new Error(`not arithmetic: ${arithmetic}`)
  return Math.round(Function(`return ${arithmetic}`)() * 1000) / 1000
}

async function px(className: string, vars: Record<string, string> = tokens) {
  const { css } = await uno.generate(className, { preflights: false })
  const value = css.match(/border-[\w-]*radius:([^;}]+)/)?.[1]
  if (!value) throw new Error(`${className} has no radius`)
  return evaluate(value, { '--modo-ui-space-2': '8px', ...vars })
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
    for (const name of ['box', 'glyph', 'focus-ring', 'shell', 'lg', 'button', 'control']) {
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
    const steps = { xs: 2, sm: 4, md: 6, lg: 8, xl: 12, '2xl': 16, '3xl': 24, button: 8, control: 8 }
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
})
