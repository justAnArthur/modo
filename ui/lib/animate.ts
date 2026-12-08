/*
 * Local addition (not part of Fluid Functionalism): motion's `animate` for
 * one number, on motion's own value engine (`animateValue`, the JS animation
 * `animate` runs for a value with no element), without the rest of the
 * `animate` entry (sequences, elements, WAAPI), so it stays out of the first
 * load. It keeps `animate`'s defaults: an `easeOut` tween unless the
 * transition says otherwise, durations in seconds, and a value that is
 * already there lands at once.
 */

'use client'

import {
  type AnimationPlaybackControlsWithThen,
  animateValue,
  type MotionValue,
  motionValue,
  time,
  type ValueAnimationTransition,
} from 'motion/react'

type Transition = ValueAnimationTransition<number> & { exit?: unknown }

/** Animates `value` (a MotionValue holding a number, or a number to start from) to `to`. Stop the returned controls to cancel. */
export function animate<V extends number | string>(
  value: MotionValue<V> | number,
  to: number,
  { duration, delay = 0, repeatDelay, onUpdate, onComplete, exit: _exit, ...transition }: Transition = {},
): AnimationPlaybackControlsWithThen {
  const target = (typeof value === 'number' ? motionValue(value) : value) as MotionValue<number>
  let controls!: AnimationPlaybackControlsWithThen
  target.start(done => {
    const from = target.get()
    const velocity = target.getVelocity()
    const options = {
      ease: 'easeOut' as const,
      velocity,
      ...transition,
      keyframes: [from, to],
      delay: delay * 1000,
      startTime: time.now(),
      motionValue: target,
      onUpdate: (v: number) => {
        target.set(v)
        onUpdate?.(v)
      },
      onComplete: () => {
        done()
        onComplete?.()
      },
      ...(duration !== undefined && { duration: duration * 1000 }),
      ...(repeatDelay !== undefined && { repeatDelay: repeatDelay * 1000 }),
    }
    // motion's `canAnimate`: a spring still runs on its velocity; anything
    // else already at its target lands on the next frame.
    const still = from === to && !(transition.type === 'spring' && velocity)
    if (still) {
      if (!delay) options.onUpdate(to)
      Object.assign(options, { type: 'keyframes', duration: 0 })
    }
    controls = animateValue(options)
    return controls
  })
  return controls
}
