import { describe, expect, test } from 'bun:test'
import type { Page } from 'playwright-core'
import { domPage, TEST_TIMEOUT } from './dom-page'

// The hover fill only mounts under the pointer, so this hovers in Chrome.
const withPage = domPage('accordion-highlight-page', page => page.getByRole('button', { name: 'item-none' }).waitFor())

const root = (page: Page, id: string) => page.getByTestId(id)
const count = (page: Page, id: string, selector: string) => root(page, id).locator(selector).count()

/** Hovers the root's trigger and gives the fill time to mount. */
const hover = async (page: Page, id: string) => {
  await page.getByRole('button', { name: id, exact: true }).hover()
  await page.waitForTimeout(300)
}

describe('Accordion highlight', () => {
  test(
    'by default an open item holds its tint and a hovered row its fill',
    () =>
      withPage(false, async page => {
        expect(await count(page, 'default', '.bg-modo-accent')).toBeGreaterThan(0)
        await hover(page, 'default')
        expect(await count(page, 'default', '.bg-modo-hover')).toBe(1)
      }),
    TEST_TIMEOUT,
  )

  for (const id of ['none', 'item-none']) {
    test(
      `${id}: no open tint and no hover fill`,
      () =>
        withPage(false, async page => {
          expect(await count(page, id, '.bg-modo-accent')).toBe(0)
          await hover(page, id)
          expect(await count(page, id, '.bg-modo-hover')).toBe(0)
          expect(await count(page, id, '.bg-modo-accent')).toBe(0)
        }),
      TEST_TIMEOUT,
    )
  }

  test(
    'none still opens and closes its panel, with its ARIA',
    () =>
      withPage(false, async page => {
        const trigger = page.getByRole('button', { name: 'none', exact: true })
        const panel = root(page, 'none').locator('[role=region][aria-labelledby]')
        expect(await trigger.getAttribute('aria-expanded')).toBe('true')

        await trigger.click()
        await page.waitForFunction(() =>
          document.querySelector('[data-testid=none] [role=region]')?.hasAttribute('hidden'),
        )
        expect(await trigger.getAttribute('aria-expanded')).toBe('false')

        await page.keyboard.press('Enter')
        await page.waitForFunction(() => {
          const inner = document.querySelector('[data-testid=none] [role=region]')?.firstElementChild
          return inner instanceof HTMLElement && inner.style.height === '' && inner.offsetHeight > 0
        })
        expect(await trigger.getAttribute('aria-expanded')).toBe('true')
        expect(await panel.textContent()).toContain('none links')
      }),
    TEST_TIMEOUT,
  )
})
