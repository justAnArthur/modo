import { describe, expect, test } from 'bun:test'
import type { ImgHTMLAttributes } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Card from '../components/containers/card'

/** Stands in for `next/image`: a component that draws its own `<img>` from the props it gets. */
function Picture({ className, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  return <img data-picture="" alt="" className={className} {...props} />
}

const BANNER = 'object-cover rounded-modo-xs w-full aspect-[16/9]'

describe('Card.Image', () => {
  test('src draws a plain img, as before', () => {
    const html = renderToStaticMarkup(<Card.Image src="/a.jpg" alt="A" className="extra" />)
    expect(html).toBe(`<img src="/a.jpg" alt="A" data-slot="card-image" class="${BANNER} extra"/>`)
  })

  test('render: the element takes the classes and data-slot, its own props win', () => {
    const html = renderToStaticMarkup(
      <Card.Image className="extra" render={<Picture src="/b.jpg" alt="B" className="rounded-none" />} />,
    )
    expect(html).toBe(
      '<img data-picture="" alt="B" class="object-cover w-full aspect-[16/9] extra rounded-none" src="/b.jpg" data-slot="card-image"/>',
    )
  })

  test('asChild composes onto the single child', () => {
    const html = renderToStaticMarkup(
      <Card.Image asChild>
        <Picture src="/c.jpg" alt="C" />
      </Card.Image>,
    )
    expect(html).toBe(`<img data-picture="" alt="C" class="${BANNER}" src="/c.jpg" data-slot="card-image"/>`)
  })

  test('inline cards size the slotted image as a leading tile', () => {
    const html = renderToStaticMarkup(
      <Card.Group orientation="inline">
        <Card>
          <Card.Image render={<Picture src="/d.jpg" />} />
        </Card>
      </Card.Group>,
    )
    expect(html).toContain('class="object-cover rounded-modo-xs size-40 shrink-0"')
  })
})

