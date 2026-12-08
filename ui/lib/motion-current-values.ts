/*
 * Local addition (not part of Fluid Functionalism): the renderer wrapper both
 * of `lib/motion.tsx`'s lazily loaded feature bundles use.
 */

import {
  type FeatureBundle,
  isMotionValue,
  scrapeHTMLMotionValuesFromProps,
  scrapeSVGMotionValuesFromProps,
} from 'motion/react'

type Renderer = NonNullable<FeatureBundle['renderer']>

const svgTags = new Map<string, boolean>()

/** motion's own test (`isSVGComponent`): a tag with a capital, or one HTML doesn't know. */
function isSVGTag(tag: unknown) {
  if (typeof tag !== 'string' || tag.includes('-')) return false
  if (!svgTags.has(tag)) {
    svgTags.set(tag, /[A-Z]/u.test(tag) || document.createElement(tag) instanceof HTMLUnknownElement)
  }
  return svgTags.get(tag)
}

/**
 * An element that rendered before the features arrived gets its visual
 * element only now, built from the values motion read on that first render,
 * and the visual element's constructor puts its bound MotionValues back to
 * them: an indicator that travelled in the meantime would jump back. Read
 * them afresh, under the keys motion itself uses (`attrX` for an SVG
 * attribute). Not filed upstream yet: motion assumes features arrive before
 * a value moves.
 */
export function withCurrentValues(renderer: Renderer): Renderer {
  return (Component, options) => {
    const { props, visualState, isSVG = isSVGTag(Component) } = options
    const scrape = isSVG ? scrapeSVGMotionValuesFromProps : scrapeHTMLMotionValuesFromProps
    const values = scrape(props, {}, undefined) as Record<string, unknown>
    for (const [key, value] of Object.entries(values)) {
      if (isMotionValue(value)) visualState.latestValues[key] = value.get()
    }
    return renderer(Component, options)
  }
}
