/*
 * Local addition (not part of Fluid Functionalism): motion's animation and
 * gesture features, loaded by `lib/motion.tsx` in a chunk of their own.
 */

import { domAnimation, type FeatureBundle } from 'motion/react'
import { withCurrentValues } from './motion-current-values'

const features: FeatureBundle = { ...domAnimation, renderer: withCurrentValues(domAnimation.renderer!) }

export default features
