/*
 * Local addition (not part of Fluid Functionalism): motion's features plus
 * layout and drag, loaded by `lib/motion.tsx` only for an element that asks
 * for them (`layout`, `layoutId`, `drag`).
 */

import { domMax, type FeatureBundle } from 'motion/react'
import { withCurrentValues } from './motion-features'

const features: FeatureBundle = { ...domMax, renderer: withCurrentValues(domMax.renderer!) }

export default features
