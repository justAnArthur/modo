import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { createGenerator } from 'unocss'
import config from '../uno.config'

// The components go dark under a `.dark` ancestor through `modo-dark:`, a variant of their own:
// tailwind.css never redefines the host's `dark:`.
test('modo-dark: is a .dark ancestor, and tailwind.css leaves the host its dark:', async () => {
  const uno = await createGenerator(config)
  const { css } = await uno.generate('modo-dark:bg-modo-accent', { preflights: false })
  expect(css).toContain(':is(.dark *)')
  const script = readFileSync(new URL('../scripts/build-css.ts', import.meta.url), 'utf8')
  expect(script).toContain("'@custom-variant modo-dark (&:is(.dark *));'")
  // only tailwind-compat.css (3.x) declares `dark`
  expect(script.match(/@custom-variant dark /g)).toHaveLength(1)
  expect(script.indexOf('@custom-variant dark ')).toBeGreaterThan(script.indexOf('const tailwindCompat'))
})
