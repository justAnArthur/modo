import { describe, expect, test } from 'bun:test'
import type { Page } from 'playwright-core'
import { renderToString } from 'react-dom/server'
import { domPage, TEST_TIMEOUT } from './dom-page'
import { NativeAccordions } from './fixtures/accordion-native-tree'

// A `native` Accordion's server HTML, in Chrome: as served, before any script
// runs, and once the fixture has hydrated it.
const NAME = 'accordion-native-page'
const withPage = domPage(NAME, page => page.locator('#faq').waitFor(), renderToString(<NativeAccordions />))

const frames = (page: Page) =>
  page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))))

// Two frames on, at rest: in the first one motion's promoted layer can shade a corner pixel one step apart.
const hydrate = async (page: Page) => {
  // The pointer off the accordions first: a row remounted under it would draw a hover fill.
  await page.mouse.move(0, 0)
  await page.addScriptTag({ type: 'module', url: `/${NAME}.js` })
  await page.getByRole('button', { name: 'Shipping' }).waitFor()
  await frames(page)
}

const errors = (page: Page) => page.evaluate(() => (window as unknown as { hydrationErrors: string[] }).hydrationErrors)

// Neither the pointer nor the focus on the accordions: a hover fill or a focus ring is not the look being compared.
const shot = async (page: Page) => {
  await page.mouse.move(0, 0)
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
  return page.locator('#root').screenshot({ animations: 'disabled' })
}

// PNG bytes differ between captures of the same pixels: the page decodes both and compares those.
const samePixels = (page: Page, a: Buffer, b: Buffer) =>
  page.evaluate(
    async ([a, b]) => {
      const pixels = async (base64: string) => {
        const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${base64}`)).blob())
        const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
        const context = canvas.getContext('2d')!
        context.drawImage(bitmap, 0, 0)
        return context.getImageData(0, 0, bitmap.width, bitmap.height).data
      }
      const [x, y] = await Promise.all([pixels(a), pixels(b)])
      return x.length === y.length && x.every((value, i) => value === y[i])
    },
    [a.toString('base64'), b.toString('base64')],
  )

describe('Accordion native', () => {
  test(
    'as served, the items are <details> that open and close without JavaScript, one at a time in single mode',
    () =>
      withPage(
        true,
        async page => {
          expect(await page.locator('#faq > details').count()).toBe(3)
          expect(await page.locator('#faq > details > summary').count()).toBe(3)
          expect(await page.getByText('Packed by the lighthouse team.').isVisible()).toBe(false)
          expect(await page.locator('#faq').textContent()).toContain('Packed by the lighthouse team.')

          await page.locator('summary', { hasText: 'Shipping' }).click()
          expect(await page.getByText('Packed by the lighthouse team.').isVisible()).toBe(true)
          expect(await page.getByText('Two working days.').isVisible()).toBe(false)

          // The keyboard: Tab reaches the summary, Enter toggles it.
          await page.locator('summary', { hasText: 'Returns' }).focus()
          await page.keyboard.press('Enter')
          expect(await page.getByText('Thirty days, unused.').isVisible()).toBe(true)

          // The asChild trigger serves as the summary, with its own props.
          const own = page.locator('#languages summary')
          expect(await own.getAttribute('aria-label')).toBe('Language: English')
          expect(await own.getAttribute('type')).toBeNull()
          await own.click()
          expect(await page.getByRole('link', { name: 'Slovak' }).isVisible()).toBe(true)
        },
        { script: false },
      ),
    TEST_TIMEOUT,
  )

  test(
    'hydrated, it becomes the accordion without a mismatch, open as the visitor left it',
    () =>
      withPage(
        true,
        async page => {
          await page.locator('summary', { hasText: 'Shipping' }).click()
          await page.locator('#languages summary').click()
          await hydrate(page)
          expect(await errors(page)).toEqual([])
          expect(await page.locator('#faq details').count()).toBe(0)
          expect(await page.getByRole('button', { name: 'Shipping' }).getAttribute('aria-expanded')).toBe('true')
          expect(await page.getByRole('button', { name: 'Delivery' }).getAttribute('aria-expanded')).toBe('false')
          expect(await page.getByRole('button', { name: 'Language: English' }).getAttribute('aria-expanded')).toBe(
            'true',
          )

          await page.getByRole('button', { name: 'Returns' }).click()
          await page.waitForFunction(() =>
            [...document.querySelectorAll('button[aria-expanded="true"]')].some(b =>
              b.textContent?.includes('Returns'),
            ),
          )
          expect(await page.getByRole('button', { name: 'Shipping' }).getAttribute('aria-expanded')).toBe('false')
        },
        { script: false },
      ),
    TEST_TIMEOUT,
  )

  test(
    'hydrating untouched items reports no change',
    () =>
      withPage(
        true,
        async page => {
          await hydrate(page)
          expect(await page.evaluate(() => (globalThis as { valueChanges?: number }).valueChanges ?? 0)).toBe(0)
          expect(await page.getByRole('button', { name: 'Two' }).getAttribute('aria-expanded')).toBe('true')
        },
        { script: false },
      ),
    TEST_TIMEOUT,
  )

  test(
    'a trigger focused before hydration keeps the focus, as the button it becomes',
    () =>
      withPage(
        true,
        async page => {
          await page.locator('summary', { hasText: 'Shipping' }).focus()
          await hydrate(page)
          // The label is drawn twice (WeightLabel's width holder), so the button is found by its role and name.
          expect(
            await page.getByRole('button', { name: 'Shipping' }).evaluate(el => el === document.activeElement),
          ).toBe(true)
        },
        { script: false },
      ),
    TEST_TIMEOUT,
  )

  test(
    'a link focused in an open panel keeps the focus through hydration',
    () =>
      withPage(
        true,
        async page => {
          await page.locator('summary', { hasText: 'Shipping' }).click()
          await page.getByRole('link', { name: 'Returns policy' }).focus()
          await hydrate(page)
          expect(await page.evaluate(() => document.activeElement?.textContent)).toBe('Returns policy')
        },
        { script: false },
      ),
    TEST_TIMEOUT,
  )

  test(
    'served and hydrated, the accordions look the same, closed and open',
    () =>
      withPage(
        true,
        async page => {
          const served = await shot(page)
          await page.locator('summary', { hasText: 'Shipping' }).click()
          await page.locator('#languages summary').click()
          const servedOpen = await shot(page)

          await page.locator('summary', { hasText: 'Shipping' }).click()
          await page.locator('summary', { hasText: 'Delivery' }).click()
          await page.locator('#languages summary').click()
          expect(await samePixels(page, await shot(page), served)).toBe(true)

          await hydrate(page)
          expect(await samePixels(page, await shot(page), served)).toBe(true)

          await page.getByRole('button', { name: 'Shipping' }).click()
          await page.getByRole('button', { name: 'Language: English' }).click()
          await page.waitForFunction(
            () => document.querySelectorAll(':is(#faq, #languages) button[aria-expanded="true"]').length === 2,
          )
          await frames(page)
          expect(await samePixels(page, await shot(page), servedOpen)).toBe(true)
        },
        { script: false },
      ),
    TEST_TIMEOUT,
  )
})
