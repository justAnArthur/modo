import { describe, expect, test } from 'bun:test'
import { domPage, TEST_TIMEOUT } from './dom-page'

// The accessible name and description are the browser's to compute.
const withPage = domPage('checkbox-page', page => page.getByRole('switch', { name: 'Sync' }).waitFor())

describe('Checkbox and Switch labels', () => {
  test(
    'a text label names the checkbox, once',
    () =>
      withPage(true, async page => {
        await expect(page.getByRole('checkbox', { name: 'Accept the terms', exact: true }).count()).resolves.toBe(1)
        await expect(page.getByRole('checkbox', { name: 'Apples', exact: true }).count()).resolves.toBe(1)
      }),
    TEST_TIMEOUT,
  )

  test(
    'a node label names it and a description describes it',
    () =>
      withPage(true, async page => {
        const box = page.getByRole('checkbox', { name: 'Read records', exact: true })
        expect(await box.getAttribute('aria-describedby')).toBeTruthy()
        const described = await box.evaluate(
          el => document.getElementById(el.getAttribute('aria-describedby')!)?.textContent,
        )
        expect(described).toBe('See records and reports')
        await box.click()
        expect(await box.getAttribute('aria-checked')).toBe('true')
        await expect(page.getByRole('switch', { name: 'Sync', exact: true }).count()).resolves.toBe(1)
      }),
    TEST_TIMEOUT,
  )

  test(
    'the box sits centred on the label line, the description under the label',
    () =>
      withPage(true, async page => {
        const row = page.getByRole('checkbox', { name: 'Read records' })
        const [box, label, description] = await Promise.all([
          row.locator('[aria-hidden]').first().boundingBox(),
          page.getByText('Read', { exact: false }).first().boundingBox(),
          page.getByText('See records and reports').boundingBox(),
        ])
        const mid = (b: { y: number; height: number }) => b.y + b.height / 2
        expect(Math.abs(mid(box!) - mid(label!))).toBeLessThan(2)
        expect(description!.y).toBeGreaterThan(label!.y + label!.height)
        expect(Math.abs(description!.x - label!.x)).toBeLessThan(1)
      }),
    TEST_TIMEOUT,
  )
})
