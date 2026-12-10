import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import Accordion from '../components/containers/accordion'

// React can't server-render `hidden="until-found"` (facebook/react#24740), and
// a plain `hidden` tells crawlers the text isn't part of the page. So a closed
// `hiddenUntilFound` panel is served unhidden, with its text, collapsed and
// inert; the browser test covers what hydration makes of it.
const panels = (html: string) =>
  [...html.matchAll(/<div[^>]*aria-labelledby[^>]*role="region"[^>]*>/g)].map(([tag]) => tag)

const page = (Root: typeof Accordion | typeof Accordion.Group, untilFound: boolean) =>
  renderToStaticMarkup(
    <Root type="single" defaultValue="a" hiddenUntilFound={untilFound}>
      <Accordion.Item value="a">
        <Accordion.Trigger>Open</Accordion.Trigger>
        <Accordion.Content>First panel</Accordion.Content>
      </Accordion.Item>
      <Accordion.Item value="b">
        <Accordion.Trigger>Closed</Accordion.Trigger>
        <Accordion.Content>
          Searchable text <a href="#b">with a link</a>
        </Accordion.Content>
      </Accordion.Item>
    </Root>,
  )

describe('Accordion server HTML', () => {
  for (const Root of [Accordion, Accordion.Group]) {
    test(`${Root.displayName} hiddenUntilFound: a closed panel is served unhidden, collapsed and inert, with its text`, () => {
      const html = page(Root, true)
      const [open, closed] = panels(html)
      expect(open).not.toContain('hidden')
      expect(open).not.toContain('inert')
      expect(closed).not.toMatch(/\shidden[\s=>]/)
      expect(closed).toContain('inert=""')
      expect(closed).toContain('content-visibility:hidden')
      expect(closed).toContain('height:0')
      expect(closed).toContain('overflow:hidden')
      const after = html.slice(html.indexOf(closed!))
      expect(after).toContain('Searchable text <a href="#b">with a link</a>')
    })

    test(`${Root.displayName} without hiddenUntilFound: a closed panel is hidden, with its text`, () => {
      const html = page(Root, false)
      const [open, closed] = panels(html)
      expect(open).not.toContain('hidden')
      expect(closed).toContain('hidden=""')
      expect(closed).not.toContain('inert')
      expect(html).toContain('Searchable text')
    })
  }
})
