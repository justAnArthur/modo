import { describe, expect, test } from 'bun:test'
import type { Page } from 'playwright-core'
import { domPage, TEST_TIMEOUT } from './dom-page'

// hidden="until-found" and `beforematch` are the browser's: this runs the
// Accordion in Chrome.
const withPage = domPage('accordion-page', page => page.getByRole('button', { name: 'Shipping' }).waitFor())

const PANEL = '[role=region][aria-labelledby]'
const panel = (page: Page) => page.locator(PANEL).filter({ hasText: 'lighthouse' })
const hiddenOf = (page: Page) => panel(page).getAttribute('hidden')
const expanded = (page: Page) => page.getByRole('button', { name: 'Shipping' }).getAttribute('aria-expanded')

/** Waits until the panel's `hidden` attribute is `value` (`null`: absent). */
const panelHidden = (page: Page, value: string | null) =>
  page.waitForFunction(
    ([selector, want]) => {
      const el = [...document.querySelectorAll(selector)].find(e => e.textContent?.includes('lighthouse'))
      return el?.getAttribute('hidden') === want
    },
    [PANEL, value] as const,
  )

for (const reset of [false, true]) {
  describe(`Accordion hiddenUntilFound${reset ? ' under a reduced-motion reset' : ''}`, () => {
    test(
      'a closed panel is in the DOM with hidden="until-found"',
      () =>
        withPage(reset, async page => {
          expect(await hiddenOf(page)).toBe('until-found')
          expect(await expanded(page)).toBe('false')
        }),
      TEST_TIMEOUT,
    )

    test(
      'beforematch opens it at once, and closing hides it again',
      () =>
        withPage(reset, async page => {
          await panel(page).evaluate(el => el.dispatchEvent(new Event('beforematch')))
          await page.waitForFunction(() => document.querySelector('[aria-expanded="true"]') !== null)
          expect(await expanded(page)).toBe('true')
          expect(await hiddenOf(page)).toBeNull()
          // Found text is laid out at once: no morph to wait for.
          const [height, natural] = await panel(page).evaluate(el => {
            const inner = el.firstElementChild as HTMLElement
            return [inner.getBoundingClientRect().height, inner.scrollHeight]
          })
          expect(height).toBeGreaterThan(0)
          expect(height).toBe(natural!)

          await page.getByRole('button', { name: 'Shipping' }).click()
          await panelHidden(page, 'until-found')
        }),
      TEST_TIMEOUT,
    )

    test(
      'opened and closed by its trigger, it ends hidden and out of the Tab order',
      () =>
        withPage(reset, async page => {
          const trigger = page.getByRole('button', { name: 'Shipping' })
          await trigger.click()
          await panelHidden(page, null)
          await trigger.click()
          await panelHidden(page, 'until-found')
          await trigger.focus()
          await page.keyboard.press('Tab')
          expect(await page.evaluate(() => document.activeElement?.textContent)).not.toBe('Returns policy')
        }),
      TEST_TIMEOUT,
    )
  })
}
