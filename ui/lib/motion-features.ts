/*
 * Local addition (not part of Fluid Functionalism): motion's animation and
 * gesture features, loaded by `lib/motion.tsx` in a chunk of their own, and
 * the value engine `lib/animate.ts` starts its animations on.
 */

import {
  type AnimationPlaybackControlsWithThen,
  animateSingleValue,
  domAnimation,
  type FeatureBundle,
  GroupAnimationWithThen,
  type MotionValue,
  type ValueAnimationTransition,
} from 'motion/react'
import { withCurrentValues } from './motion-current-values'

const features: FeatureBundle = { ...domAnimation, renderer: withCurrentValues(domAnimation.renderer!) }

export default features

/** One value's animation, as motion's own `animate` builds it: `animateSingleValue` in a `GroupAnimationWithThen`. */
export function animateValue<V extends number | string>(
  value: MotionValue<V> | V,
  to: V,
  transition: ValueAnimationTransition<V>,
): AnimationPlaybackControlsWithThen {
  return new GroupAnimationWithThen([animateSingleValue(value, to, transition)])
}
