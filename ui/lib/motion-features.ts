/*
 * Local addition (not part of Fluid Functionalism): motion's animation and
 * gesture features, loaded by `lib/motion.tsx` in a chunk of their own.
 */

import { domAnimation, type FeatureBundle, isMotionValue } from 'motion/react'

type Renderer = NonNullable<FeatureBundle['renderer']>

/**
 * An element that rendered before the features arrived gets its visual
 * element only now, built from the values motion read on that first render,
 * and motion would put its MotionValues back to them. Read them afresh, so a
 * value moved in the meantime (an indicator that travelled) stays where it is.
 */
export function withCurrentValues(renderer: Renderer): Renderer {
  return (Component, options) => {
    const { props, visualState } = options
    const values = { ...props, ...(props.style as object) }
    for (const [key, value] of Object.entries(values)) {
      if (isMotionValue(value)) visualState.latestValues[key] = value.get()
    }
    return renderer(Component, options)
  }
}

const features: FeatureBundle = { ...domAnimation, renderer: withCurrentValues(domAnimation.renderer!) }

export default features
