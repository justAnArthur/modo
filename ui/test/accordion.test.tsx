import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import Accordion from '../components/containers/accordion'

// The `until-found` value and `beforematch` are the browser's: Base UI sets
// them on the client. On the server a closed panel must already be in the
// DOM, hidden, with its text, so find in page has something to reach.
const panels = (html: string) =>
  [...html.matchAll(/<div[^>]*aria-labelledby[^>]*role="region"[^>]*>/g)].map(([tag]) => tag)

describe('Accordion hiddenUntilFound', () => {
  for (const Root of [Accordion, Accordion.Group]) {
    test(`${Root.displayName}: a closed panel stays in the DOM, hidden, with its text`, () => {
      const html = renderToStaticMarkup(
        <Root type="single" defaultValue="a" hiddenUntilFound>
          <Accordion.Item value="a">
            <Accordion.Trigger>Open</Accordion.Trigger>
            <Accordion.Content>First panel</Accordion.Content>
          </Accordion.Item>
          <Accordion.Item value="b">
            <Accordion.Trigger>Closed</Accordion.Trigger>
            <Accordion.Content>Searchable text</Accordion.Content>
          </Accordion.Item>
        </Root>,
      )
      const [open, closed] = panels(html)
      expect(open).not.toContain('hidden')
      expect(closed).toContain('hidden')
      expect(html).toContain('Searchable text')
    })
  }
})
