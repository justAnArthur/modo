import { describe, expect, test } from 'bun:test'
import type { Locator, Page } from 'playwright-core'
import { domPage, TEST_TIMEOUT } from './dom-page'

const withPage = domPage('field-focus-page', page => page.getByLabel('Borderless').first().waitFor())

const CONTROLS = [
  'Borderless',
  'Bordered',
  'Invalid',
  'Read-only',
  'Textarea',
  'Number',
  'Select',
  'Invalid select',
  'Color',
  'Invalid color',
] as const
const PLACES = ['bg-modo-background', 'bg-modo-card']
const SCHEMES = ['light', 'dark']

const control = (page: Page, place: string, name: string) =>
  page.getByRole('region', { name: place }).getByLabel(name, { exact: true })

/** The shadows with a size an element has; a field's are its box's. */
const shadows = (el: Locator, of: 'self' | 'box') =>
  el.evaluate(
    (el, of) =>
      getComputedStyle(of === 'box' ? el.closest('.group\\/field')! : el)
        .boxShadow.split(/,(?![^(]*\))/)
        .map(shadow => shadow.trim())
        .filter(shadow => !shadow.endsWith('0px 0px 0px 0px')),
    of,
  )

/** Focuses an element as a keyboard user would (a key first, so a button matches `:focus-visible`) and lets its ring land. */
async function focus(page: Page, el: Locator) {
  await page.keyboard.press('Shift')
  await el.focus()
  await page.waitForTimeout(50)
}

/** The ring every other control draws, read off a focused Button. */
async function buttonRing(page: Page) {
  const button = page.getByRole('button', { name: 'Button' }).first()
  await focus(page, button)
  const ring = await shadows(button, 'self')
  await button.blur()
  return ring
}

// A fill alone is no signal: on a card the focused field's fill is the ground it sits on.
describe('a focused field', () => {
  for (const scheme of SCHEMES)
    for (const place of PLACES)
      test(
        `draws the focus ring, and only then, in ${scheme} on ${place}`,
        () =>
          withPage(true, async page => {
            await page.evaluate(value => {
              document.documentElement.style.colorScheme = value
            }, scheme)
            const ring = await buttonRing(page)
            expect(ring).toHaveLength(1)
            for (const name of CONTROLS) {
              const field = control(page, place, name)
              expect({ name, rest: await shadows(field, 'box') }).not.toEqual({ name, rest: ring })

              await field.hover()
              expect({ name, hover: await shadows(field, 'box') }).not.toEqual({ name, hover: ring })

              await focus(page, field)
              expect({ name, focused: await shadows(field, 'box') }).toEqual({ name, focused: ring })
              await field.blur()
            }
          }),
        TEST_TIMEOUT,
      )

  test(
    'leaves the ring to the action inside it that has focus',
    () =>
      withPage(true, async page => {
        const action = control(page, 'bg-modo-card', 'Clear')
        const ring = await buttonRing(page)
        await focus(page, action)
        expect(await shadows(action, 'self')).toEqual(ring)
        expect(await shadows(action, 'box')).not.toEqual(ring)
      }),
    TEST_TIMEOUT,
  )

  test(
    'EditableText keeps the ring from its text into its input',
    () =>
      withPage(true, async page => {
        const name = page.getByRole('region', { name: 'bg-modo-card' }).getByRole('button', { name: 'Name' }).first()
        const ring = await buttonRing(page)
        await focus(page, name)
        await page.keyboard.press('Enter')
        const input = page.getByRole('textbox', { name: 'Name' })
        await input.waitFor()
        await page.waitForTimeout(50)
        expect(await shadows(input, 'box')).toEqual(ring)
      }),
    TEST_TIMEOUT,
  )

  // The entry is put back on blur, so its error shows while it has focus or never.
  for (const picker of ['Date', 'Range', 'Time', 'Duration', 'Month'])
    test(
      `keeps an unreadable entry in ${picker}'s panel marked beside the ring`,
      () =>
        withPage(true, async page => {
          const ring = await buttonRing(page)
          const [invalid = ''] = await shadows(control(page, 'bg-modo-card', 'Invalid'), 'box')
          await control(page, 'Pickers', picker).click()
          const entry = page.getByRole('dialog').getByRole('textbox').first()
          await entry.click()
          await page.waitForTimeout(50)
          expect(await shadows(entry, 'box')).toEqual(ring)

          await entry.fill('zzz')
          await page.waitForTimeout(50)
          expect(await entry.getAttribute('aria-invalid')).toBe('true')
          // the invalid ring's hue at full strength, 1px inside the focus ring
          expect(await shadows(entry, 'box')).toEqual([`${invalid.replace(' / 0.5)', ')')} inset`, ...ring])
        }),
      TEST_TIMEOUT,
    )
})
