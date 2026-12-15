import { describe, expect, test } from 'bun:test'
import type { Locator, Page } from 'playwright-core'
import { domPage, TEST_TIMEOUT } from './dom-page'

const withPage = domPage('field-focus-page', page => page.getByLabel('Borderless').first().waitFor())

const CONTROLS = [
  'Borderless',
  'Bordered',
  'Read-only',
  'Textarea',
  'Number',
  'Select',
  'Color',
  'Combobox',
  'Sidebar',
  'Date',
  'Editable date',
]
const INVALID = [
  'Invalid input',
  'Invalid read-only',
  'Invalid textarea',
  'Invalid number',
  'Invalid in a group',
  'Invalid name',
  'Invalid select',
  'Invalid combobox',
  'Invalid chips',
  'Invalid color',
  'Invalid sidebar',
  'Invalid date',
  'Invalid editable date',
]
const PLACES = ['bg-modo-background', 'bg-modo-card']
const SCHEMES = ['light', 'dark']

const control = (page: Page, place: string, name: string) =>
  page.getByRole('region', { name: place }).getByLabel(name, { exact: true }).first()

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

/** Sets the scheme and lets the colours' transitions land. */
async function setScheme(page: Page, scheme: string) {
  await page.evaluate(value => {
    document.documentElement.style.colorScheme = value
  }, scheme)
  await page.waitForTimeout(50)
}

/** An invalid field's ring at rest, at full strength and 1px wider inward: what it draws while focused. */
const invalidRing = (rest: string[]) => {
  const [line = ''] = rest.map(shadow => shadow.replace(' / 0.5)', ')'))
  return [`${line} inset`, line]
}

/** The field's box and the 4px around it, as pixels. */
const shoot = async (page: Page, field: Locator) => {
  const clip = await field.evaluate(el => {
    const { x, y, width, height } = el.closest('.group\\/field')!.getBoundingClientRect()
    return { x: x - 4, y: y - 4, width: width + 8, height: height + 8 }
  })
  return (await page.screenshot({ clip, caret: 'hide' })).toString('base64')
}

/** How many pixels changed by 3:1 (WCAG's luminance contrast) between two shots of one field. */
const changed = (page: Page, before: string, after: string) =>
  page.evaluate(
    async shots => {
      const [a, b] = await Promise.all(
        shots.map(async shot => {
          const image = new Image()
          image.src = `data:image/png;base64,${shot}`
          await image.decode()
          const canvas = new OffscreenCanvas(image.width, image.height)
          const context = canvas.getContext('2d')!
          context.drawImage(image, 0, 0)
          return context.getImageData(0, 0, image.width, image.height).data
        }),
      )
      const luminance = (data: Uint8ClampedArray, i: number) =>
        [0.2126, 0.7152, 0.0722].reduce((sum, weight, channel) => {
          const c = data[i + channel]! / 255
          return sum + weight * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
        }, 0.05)
      let count = 0
      for (let i = 0; i < a!.length; i += 4) {
        const [one, two] = [luminance(a!, i), luminance(b!, i)]
        if (Math.max(one, two) / Math.min(one, two) >= 3) count++
      }
      return count
    },
    [before, after],
  )

// A fill alone is no signal: on a card the focused field's fill is the ground it sits on.
describe('a focused field', () => {
  for (const scheme of SCHEMES)
    for (const place of PLACES)
      test(
        `draws the focus ring, and only then, in ${scheme} on ${place}`,
        () =>
          withPage(true, async page => {
            await setScheme(page, scheme)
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
})

describe('a focused invalid field', () => {
  for (const scheme of SCHEMES)
    for (const place of PLACES)
      test(
        `stays red, thicker and at full strength, in ${scheme} on ${place}`,
        () =>
          withPage(true, async page => {
            await setScheme(page, scheme)
            for (const name of INVALID) {
              const field = control(page, place, name)
              // the whole box: one cut off by the viewport loses a side
              await field.evaluate(el => el.closest('.group\\/field')!.scrollIntoView({ block: 'center' }))
              const rest = await shadows(field, 'box')
              const before = await shoot(page, field)
              expect({ name, rest }).toEqual({ name, rest: [expect.stringMatching(/ \/ 0\.5\) 0px 0px 0px 1px$/)] })

              await focus(page, field)
              expect({ name, focused: await shadows(field, 'box') }).toEqual({ name, focused: invalidRing(rest) })

              // a new line all around, whose every pixel moved by 3:1: the straight runs, its corners left out
              const { width, height } = (await field.evaluate(el => {
                const { width, height } = el.closest('.group\\/field')!.getBoundingClientRect()
                return { width, height }
              }))!
              const pixels = await changed(page, before, await shoot(page, field))
              expect({ name, around: pixels >= 2 * (width - 16 + height - 16) }).toEqual({ name, around: true })
              await field.blur()
            }
          }),
        TEST_TIMEOUT * 2,
      )

  test(
    'stays red whatever order the engine writes the rules in',
    () =>
      withPage(true, async page => {
        // UnoCSS and Tailwind sort variants apart: write the field's ring rules again, backwards
        const count = await page.evaluate(() => {
          const rules = [...document.styleSheets].flatMap(sheet =>
            [...sheet.cssRules].flatMap(rule =>
              rule instanceof CSSLayerBlockRule && rule.name === 'default' ? [...rule.cssRules] : [],
            ),
          )
          const rings = rules.map(rule => rule.cssText).filter(text => /!ring-modo/.test(text))
          const style = document.createElement('style')
          style.textContent = `@layer default { ${rings.reverse().join('\n')} }`
          document.head.append(style)
          return rings.length
        })
        expect(count).toBeGreaterThan(2)
        for (const name of INVALID) {
          const field = control(page, 'bg-modo-card', name)
          const rest = await shadows(field, 'box')
          await focus(page, field)
          expect({ name, focused: await shadows(field, 'box') }).toEqual({ name, focused: invalidRing(rest) })
          await field.blur()
        }
      }),
    TEST_TIMEOUT,
  )

  test(
    'leaves its ring at rest while an action inside it has focus',
    () =>
      withPage(true, async page => {
        const action = control(page, 'bg-modo-card', 'Clear invalid')
        const rest = await shadows(action, 'box')
        await focus(page, action)
        expect(await shadows(action, 'box')).toEqual(rest)
      }),
    TEST_TIMEOUT,
  )

  // The entry is put back on blur, so its error shows while it has focus or never.
  for (const picker of ['Date', 'Range', 'Time', 'Duration', 'Month'])
    test(
      `is the same for an unreadable entry in ${picker}'s panel`,
      () =>
        withPage(true, async page => {
          const ring = await buttonRing(page)
          const error = invalidRing(await shadows(control(page, 'bg-modo-card', 'Invalid input'), 'box'))
          await control(page, 'Pickers', picker).click()
          const entry = page.getByRole('dialog').getByRole('textbox').first()
          await entry.click()
          await page.waitForTimeout(50)
          expect(await shadows(entry, 'box')).toEqual(ring)

          await entry.fill('zzz')
          await page.waitForTimeout(50)
          expect(await entry.getAttribute('aria-invalid')).toBe('true')
          expect(await shadows(entry, 'box')).toEqual(error)
        }),
      TEST_TIMEOUT,
    )
})
