/*
 * Local addition (not part of Fluid Functionalism): motion's `animate` for
 * one value, built the way motion's own `animate` handles one: its
 * `animateSingleValue` in a `GroupAnimationWithThen`, `onComplete` once that
 * finishes. It leaves out the rest of `animate`'s entry (sequences, elements,
 * scopes), so it stays out of a page's first load.
 */

'use client'

import {
  type AnimationPlaybackControlsWithThen,
  animateSingleValue,
  GroupAnimationWithThen,
  type MotionValue,
  type ValueAnimationTransition,
} from 'motion/react'

/** motion's `animate(value, to, transition)` for a MotionValue, or a number to start from. */
export function animate<V extends number | string>(
  value: MotionValue<V> | V,
  to: V,
  { onComplete, ...transition }: ValueAnimationTransition<V> = {},
): AnimationPlaybackControlsWithThen {
  const animation = new GroupAnimationWithThen([animateSingleValue(value, to, transition)])
  if (onComplete) animation.finished.then(onComplete)
  return animation
}
