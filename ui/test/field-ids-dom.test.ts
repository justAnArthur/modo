import { describe, expect, test } from 'bun:test'
import { domPage, TEST_TIMEOUT } from './dom-page'

const withPage = domPage('field-ids-page', page => page.locator('#email').waitFor())

// On the client Base UI registers the given id, so its own Field.Label moves to it.
describe('a Field.Label follows a control given an id', () => {
  test(
    'Input and FileDropzone',
    () =>
      withPage(false, async page => {
        // The label's `for`, not only Base UI's aria-labelledby: a click on it must reach the control.
        const labelFor = (text: string) => page.locator('label', { hasText: text }).getAttribute('for')
        await expect(labelFor('E-mail')).resolves.toBe('email')
        await expect(labelFor('Files')).resolves.toBe('files')
      }),
    TEST_TIMEOUT,
  )
})
