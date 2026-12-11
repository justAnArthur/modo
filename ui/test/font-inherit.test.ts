import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { createGenerator } from 'unocss'
import { cn } from '../lib/utils'
import config from '../uno.config'

const FIELDS = [
  'components/inputs/combobox/fields.tsx',
  'components/inputs/date-time/date-picker/masked-date-input.tsx',
  'components/inputs/input/index.tsx',
  'components/inputs/number-input/index.tsx',
  'components/inputs/textarea/index.tsx',
  'components/overlays/dropdown/dropdown-search.tsx',
]

describe("a field's font family", () => {
  test('[font-family:inherit] survives a weight step beside it in cn', () => {
    for (const weight of ['weight-modo-normal', 'font-medium'])
      expect(cn('outline-none [font-family:inherit]', 'text-modo-body', weight)).toContain('[font-family:inherit]')
  })

  test('it sets font-family, nothing else', async () => {
    const { css } = await (await createGenerator(config)).generate('[font-family:inherit]', { preflights: false })
    expect(css).toContain('font-family:inherit')
    expect(css).not.toContain('font-weight')
  })

  // font-[inherit] reads as a weight to tailwind-merge, so a weight-modo-* beside it dropped the reset
  test.each(FIELDS)('%s writes the unambiguous form', file => {
    const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
    expect(source).not.toContain('font-[inherit]')
    expect(source).toContain('[font-family:inherit]')
  })
})
