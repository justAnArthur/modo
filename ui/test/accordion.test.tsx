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

describe('Accordion native, server HTML', () => {
  const render = (props: { type?: 'single' | 'multiple'; disabled?: boolean }) =>
    renderToStaticMarkup(
      <Accordion native type={props.type ?? 'single'} defaultValue={props.type === 'multiple' ? ['a'] : 'a'}>
        <Accordion.Item value="a">
          <Accordion.Trigger>Open</Accordion.Trigger>
          <Accordion.Content>First panel</Accordion.Content>
        </Accordion.Item>
        <Accordion.Item value="b" disabled={props.disabled}>
          <Accordion.Trigger asChild>
            <button type="button" className="own">
              Own
            </button>
          </Accordion.Trigger>
          <Accordion.Content>Second panel</Accordion.Content>
        </Accordion.Item>
      </Accordion>,
    )

  test('serves <details> with the trigger as the <summary>, the open item open, one name in single mode', () => {
    const html = render({})
    const details = [...html.matchAll(/<details[^>]*>/g)].map(([tag]) => tag)
    expect(details).toHaveLength(2)
    expect(details[0]).toContain(' open=""')
    expect(details[1]).not.toContain(' open')
    const names = details.map(tag => tag.match(/name="([^"]+)"/)?.[1])
    expect(names[0]).toBeString()
    expect(names[1]).toBe(names[0])
    expect(html).toMatch(/<summary[^>]*class="[^"]*\bown\b[^"]*"[^>]*>Own<\/summary>/)
    expect(html).not.toContain('<button')
    expect(html).toContain('Second panel')
  })

  test('multiple mode leaves the items unnamed, so several open at once', () => {
    expect(render({ type: 'multiple' })).not.toContain(' name=')
  })

  test('a disabled item is no <details>: a row that says so, its closed panel hidden', () => {
    const html = render({ disabled: true })
    expect([...html.matchAll(/<details/g)]).toHaveLength(1)
    expect(html).toMatch(/<div[^>]*role="button"[^>]*aria-disabled="true"[^>]*aria-expanded="false"[^>]*>Own<\/div>/)
    expect(html).toMatch(/<div hidden="">.*Second panel/)
  })

  test('an Accordion.Group in a native panel keeps its own rows, not <details>', () => {
    const html = renderToStaticMarkup(
      <Accordion native defaultValue="a">
        <Accordion.Item value="a">
          <Accordion.Trigger>Outer</Accordion.Trigger>
          <Accordion.Content>
            <Accordion.Group>
              <Accordion.Item value="inner">
                <Accordion.Trigger>Inner</Accordion.Trigger>
                <Accordion.Content>Inner panel</Accordion.Content>
              </Accordion.Item>
            </Accordion.Group>
          </Accordion.Content>
        </Accordion.Item>
      </Accordion>,
    )
    expect([...html.matchAll(/<details/g)]).toHaveLength(1)
    expect(html).toMatch(/<button[^>]*>.*Inner/)
  })

  test('a component as the render / asChild trigger is refused, not served as a broken summary', () => {
    const Own = (props: { children: string }) => <button type="button">{props.children}</button>
    expect(() =>
      renderToStaticMarkup(
        <Accordion native>
          <Accordion.Item value="a">
            <Accordion.Trigger render={<Own>Own</Own>} />
            <Accordion.Content>Panel</Accordion.Content>
          </Accordion.Item>
        </Accordion>,
      ),
    ).toThrow(/must be a DOM element/)
  })

  test('without native, the server HTML is the accordion, no <details>', () => {
    expect(
      renderToStaticMarkup(
        <Accordion>
          <Accordion.Item value="a">
            <Accordion.Trigger>Open</Accordion.Trigger>
            <Accordion.Content>Panel</Accordion.Content>
          </Accordion.Item>
        </Accordion>,
      ),
    ).not.toContain('<details')
  })
})
