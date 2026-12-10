import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import Field from '../components/inputs/field'
import FileDropzone from '../components/inputs/file-dropzone'
import { Input } from '../components/inputs/input'
import Tabs from '../components/navigation/tabs'

// What the server sends is what an HTML validator reads: Base UI links some
// pairs only in effects, after hydration, so these render to a string.
const attr = (html: string, tag: string, name: string) =>
  html.match(new RegExp(`<${tag}\\b[^>]*\\b${name}="([^"]*)"`))?.[1]

describe('a control keeps the id it is given inside a Field', () => {
  test('Input: a label pointing at the id finds the input', () => {
    const html = renderToStaticMarkup(
      <Field>
        <label htmlFor="email-form-item">E-mail</label>
        <Input id="email-form-item" />
      </Field>,
    )
    expect(attr(html, 'input', 'id')).toBe('email-form-item')
  })

  test("Input: without one it keeps the Field's own, which its label targets", () => {
    const html = renderToStaticMarkup(
      <Field>
        <Field.Label>E-mail</Field.Label>
        <Input />
      </Field>,
    )
    const id = attr(html, 'input', 'id')
    expect(id).toBeTruthy()
    expect(attr(html, 'label', 'for')).toBe(id)
  })

  test('FileDropzone: the file input takes the id', () => {
    const html = renderToStaticMarkup(
      <Field>
        <FileDropzone id="files" />
      </Field>,
    )
    expect(attr(html, 'input', 'id')).toBe('files')
  })
})

describe('Tabs pair the active tab with its panel on the server', () => {
  test("the panel's aria-labelledby names the tab", () => {
    const html = renderToStaticMarkup(
      <Tabs defaultValue="cars" id="fleet">
        <Tabs.List>
          <Tabs.Item value="cars" label="Cars" />
          <Tabs.Item value="vans and trucks" label="Vans" />
        </Tabs.List>
        <Tabs.Panel value="cars">Cars</Tabs.Panel>
        <Tabs.Panel value="vans and trucks">Vans</Tabs.Panel>
      </Tabs>,
    )
    const tags = (role: string) =>
      [...html.matchAll(new RegExp(`<[a-z]+\\b[^>]*role="${role}"[^>]*>`, 'g'))].map(([t]) => t)
    const value = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1]
    expect(tags('tab').map(t => value(t, 'id'))).toEqual(['fleet-tab-cars', 'fleet-tab-vans%20and%20trucks'])
    // Only the active panel renders; it names the active tab.
    expect(tags('tabpanel').map(t => value(t, 'aria-labelledby'))).toEqual(['fleet-tab-cars'])
  })
})
