/*
 * Local addition (not part of Fluid Functionalism): the `motion` every item
 * renders. It is motion's own `m` under a `LazyMotion`, so a page's first
 * load carries only the slim component; the animation features arrive in a
 * chunk of their own once the first animated element mounts. Same engine,
 * same springs: `motion.div` here takes exactly the props of motion's.
 */

'use client'

import { type FeatureBundle, LazyMotion, m } from 'motion/react'
import { type ComponentType, forwardRef, type RefAttributes } from 'react'

interface Features {
  /** The bundle once it has arrived: later elements then load it in sync. */
  bundle?: FeatureBundle
  /** Resolves once the bundle is in; a failed fetch is retried, with a growing pause, until it is. */
  load: () => Promise<FeatureBundle>
}

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

function lazyFeatures(load: () => Promise<{ default: FeatureBundle }>): Features {
  let pending: Promise<FeatureBundle> | undefined
  const attempt = async (pause: number): Promise<FeatureBundle> => {
    try {
      return (await load()).default
    } catch {
      await wait(pause)
      return attempt(Math.min(pause * 2, 30_000))
    }
  }
  const features: Features = {
    load: () => {
      pending ??= attempt(1000).then(bundle => {
        features.bundle = bundle
        return bundle
      })
      return pending
    },
  }
  return features
}

// By the package's own name, not a relative path: the build keeps the
// import as written, so a host's bundler splits the features off, and no
// chunk-preload runtime is woven through the package's chunks.
const animation = lazyFeatures(() => import('@justanarthur/modo-ui/lib/motion-features'))
const max = lazyFeatures(() => import('@justanarthur/modo-ui/lib/motion-features-max'))

// In the browser the common bundle is fetched as soon as this module runs,
// alongside hydration rather than after it, so it is rarely still on its way
// when the first animation starts. Layout and drag load when an element
// first asks for them.
if (typeof window !== 'undefined') animation.load()

interface FeatureProps {
  layout?: unknown
  layoutId?: unknown
  drag?: unknown
}

// motion's mark for its components, read by `isMotionComponent`.
const MOTION_COMPONENT = Symbol.for('motionComponentSymbol')

const elements = new Map<string, unknown>()

function lazyElement(tag: string) {
  const Element = (m as unknown as Record<string, unknown>)[tag] as ComponentType<FeatureProps & RefAttributes<unknown>>
  const Lazy = forwardRef<unknown, FeatureProps>(function Lazy(props, ref) {
    const features = props.layout || props.layoutId || props.drag ? max : animation
    if (!features.bundle && typeof window !== 'undefined') features.load()
    return (
      <LazyMotion features={features.bundle ?? features.load}>
        <Element ref={ref} {...props} />
      </LazyMotion>
    )
  })
  Lazy.displayName = `motion.${tag}`
  return Object.assign(Lazy, { [MOTION_COMPONENT]: (Element as unknown as Record<symbol, unknown>)[MOTION_COMPONENT] })
}

/**
 * motion's `motion.<tag>`, with its features loaded lazily. Anything but a
 * tag (`create`, symbols) is `m`'s own: `motion.create` returns `m.create`'s
 * component, which animates only under a `LazyMotion` of the caller's.
 */
export const motion: typeof m = new Proxy({} as typeof m, {
  get(_, key) {
    if (typeof key !== 'string' || key === 'create') return Reflect.get(m, key)
    if (!elements.has(key)) elements.set(key, lazyElement(key))
    return elements.get(key)
  },
})
