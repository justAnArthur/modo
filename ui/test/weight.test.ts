import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { createGenerator } from 'unocss'
import { cn } from '../lib/utils'
import config from '../uno.config'

const uno = await createGenerator(config)
const typography = readFileSync(new URL('../tokens/typography.css', import.meta.url), 'utf8')
const STEPS = { normal: 14, medium: 15, semibold: 18, bold: 25 } as const

describe('weight-modo-*', () => {
  for (const [step, opsz] of Object.entries(STEPS)) {
    test(`${step}: the weight as font-weight, Inter's optical size as font-variation-settings`, async () => {
      const { css } = await uno.generate(`weight-modo-${step}`, { preflights: false })
      expect(css).toContain(`font-weight:var(--modo-ui-font-weight-${step})`)
      expect(css).toContain(`font-variation-settings:var(--modo-ui-weight-${step})`)
      // no wght in the variation settings: it would beat a later font-* and do nothing on a static font
      expect(typography).toMatch(new RegExp(`--modo-ui-weight-${step}: "opsz" ${opsz};`))
    })
  }

  test('a later font-* or weight-modo-* replaces it in cn', () => {
    expect(cn('weight-modo-medium', 'font-semibold')).toBe('font-semibold')
    expect(cn('font-semibold', 'weight-modo-medium')).toBe('weight-modo-medium')
    expect(cn('weight-modo-normal', 'weight-modo-semibold')).toBe('weight-modo-semibold')
  })

  test('a weight transition tweens both properties', async () => {
    const { css } = await uno.generate('transition-[color,font-weight,font-variation-settings]', { preflights: false })
    expect(css).toContain('transition-property:color,font-weight,font-variation-settings')
  })
})
