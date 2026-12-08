/*
 * Local addition (not part of Fluid Functionalism): motion's `animate` for
 * one value, built the way motion's own `animate` handles one: its
 * `animateSingleValue` in a `GroupAnimationWithThen`, `onComplete` once that
 * finishes. The engine comes with motion's features (`lib/motion-features`),
 * which the browser fetches as soon as `lib/motion` runs, so it stays out of
 * a page's first load. An animation started before that chunk is in waits
 * for it, holding its value where it is, and then starts as if started then.
 */

'use client'

import {
  type AnimationPlaybackControls,
  type AnimationPlaybackControlsWithThen,
  GroupAnimationWithThen,
  type MotionValue,
  type TimelineWithFallback,
  type ValueAnimationTransition,
} from 'motion/react'
import { animationFeatures } from './motion'

type Start = () => AnimationPlaybackControlsWithThen

/** An animation whose engine is still on its way: it takes the calls it gets meanwhile and replays them on the real one. */
class PendingAnimation implements AnimationPlaybackControls {
  private animation?: AnimationPlaybackControlsWithThen
  // Stopped or cancelled before it started: it never will, and, like a stopped animation, never finishes.
  private halted = false
  private paused = false
  private completed = false
  private pendingSpeed = 1
  private pendingTime?: number
  private timelines: { timeline: TimelineWithFallback; detach?: VoidFunction }[] = []
  readonly finished: Promise<void>

  constructor(started: Promise<Start>) {
    this.finished = started.then(start => {
      if (this.halted) return new Promise<void>(() => {})
      const animation = start()
      this.animation = animation
      if (this.pendingSpeed !== 1) animation.speed = this.pendingSpeed
      if (this.pendingTime !== undefined) animation.time = this.pendingTime
      for (const entry of this.timelines) entry.detach = animation.attachTimeline(entry.timeline)
      if (this.completed) animation.complete()
      else if (this.paused) animation.pause()
      return animation.finished
    })
  }

  get time() {
    return this.animation?.time ?? this.pendingTime ?? 0
  }
  set time(time) {
    if (this.animation) this.animation.time = time
    else this.pendingTime = time
  }
  get speed() {
    return this.animation?.speed ?? this.pendingSpeed
  }
  set speed(speed) {
    if (this.animation) this.animation.speed = speed
    else this.pendingSpeed = speed
  }
  get startTime() {
    return this.animation?.startTime ?? null
  }
  get state(): AnimationPlaybackControls['state'] {
    if (this.animation) return this.animation.state
    if (this.halted) return 'idle'
    return this.paused ? 'paused' : 'running'
  }
  get duration() {
    return this.animation?.duration ?? 0
  }
  get iterationDuration() {
    return this.animation?.iterationDuration ?? 0
  }

  // Bound, as motion's group binds it, for the `return animation.stop` pattern.
  stop = () => {
    if (this.animation) this.animation.stop()
    else this.halted = true
  }
  cancel() {
    if (this.animation) this.animation.cancel()
    else this.halted = true
  }
  play() {
    if (this.animation) this.animation.play()
    else this.paused = false
  }
  pause() {
    if (this.animation) this.animation.pause()
    else this.paused = true
  }
  complete() {
    if (this.animation) this.animation.complete()
    else this.completed = true
  }
  attachTimeline(timeline: TimelineWithFallback) {
    if (this.animation) return this.animation.attachTimeline(timeline)
    const entry: { timeline: TimelineWithFallback; detach?: VoidFunction } = { timeline }
    this.timelines.push(entry)
    return () => {
      entry.detach?.()
      this.timelines = this.timelines.filter(other => other !== entry)
      this.stop()
    }
  }
}

/** motion's `animate(value, to, transition)` for a MotionValue, or a number to start from. */
export function animate<V extends number | string>(
  value: MotionValue<V> | V,
  to: V,
  { onComplete, ...transition }: ValueAnimationTransition<V> = {},
): AnimationPlaybackControlsWithThen {
  const start = (engine: NonNullable<typeof animationFeatures.loaded>) => () =>
    engine.animateValue(value, to, transition)
  const loaded = animationFeatures.loaded
  const animation = loaded
    ? start(loaded)()
    : new GroupAnimationWithThen([new PendingAnimation(animationFeatures.load().then(start))])
  if (onComplete) animation.finished.then(onComplete)
  return animation
}
