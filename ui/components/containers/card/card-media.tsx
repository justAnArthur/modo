/*!
 * Ported from Fluid Functionalism — github.com/mickadesign/fluid-functionalism
 * `registry/default/card.tsx` @ b3587bdbd83fc66c2a6aae3817ffb856cb09260b
 * MIT License © 2026 Micka Touillaud — fluidfunctionalism.com (notice: LICENSE.fluid-functionalism)
 * Local changes: see PORTING.md.
 */

'use client'

import { forwardRef, type ReactElement, type ReactNode, useContext } from 'react'
import { type IconComponent, type IconComponentProps, useIcon } from '../../../lib/icon-context'
import { useShape } from '../../../lib/shape-context'
import { useSize } from '../../../lib/size-context'
import { resolveSlotTemplate, slotElement } from '../../../lib/slot'
import { cn } from '../../../lib/utils'
import Button, { type ButtonProps } from '../../actions/button'
import { CardContext } from './card-group'

type CardLogo = string | [string, string]

interface CardMediaProps {
  /** A logo image URL, or a `[logoA, logoB]` pair drawn as a connected pair. Wins over `icon`. */
  logo?: CardLogo
  /** Alt text for the logo images. Defaults to `""` (decorative). */
  logoAlt?: string
  /** An icon, drawn in a tinted 32px tile. */
  icon?: IconComponent
  /** Logo edge in px. Defaults to `22`. */
  size?: number
  /** Classes for the media box. */
  className?: string
}

/** A leading icon tile or brand logo(s). Not in shadcn's anatomy, but most product cards need one. */
function CardMedia({ logo, logoAlt, icon: Icon, size = 22, className }: CardMediaProps) {
  const { orientation } = useContext(CardContext)
  const shape = useShape()
  const compact = useSize().variant === 'compact'
  // Stacked, mb-2 plus the header's gap-1 makes 12px under the media; inline, the card owns the inset.
  const wrap = cn(orientation === 'inline' ? '' : 'mb-2', className)

  if (logo) {
    const logos = Array.isArray(logo) ? logo : [logo]
    return (
      <span data-slot="card-media" className={cn('inline-flex items-center gap-1.5 shrink-0', wrap)}>
        {logos.map((src, i) => (
          <span key={src} className="inline-flex items-center gap-1.5">
            {i > 0 && <span aria-hidden className="w-2 h-px bg-modo-border" />}
            <img
              src={src}
              alt={logoAlt ?? ''}
              width={size}
              height={size}
              className={cn('object-contain', shape.bg)}
              style={{ width: size, height: size }}
            />
          </span>
        ))}
      </span>
    )
  }
  if (Icon) {
    // An overlay tint, not a surface, so it blends over the substrate or the hover highlight.
    return (
      <span
        data-slot="card-media"
        className={cn('inline-flex items-center justify-center shrink-0 size-8 bg-modo-hover', shape.bg, wrap)}
      >
        <Icon size={compact ? 16 : 18} strokeWidth={1.5} className="text-modo-muted-foreground" />
      </span>
    )
  }
  return null
}

interface CardImageProps {
  /** The image URL. */
  src: string
  /** Alt text. Defaults to `""` (decorative). */
  alt?: string
  /** Classes for the image. */
  className?: string
  render?: never
  asChild?: never
  children?: never
}

interface CardImageRenderProps {
  /**
   * The element that becomes the image, e.g. `<Image src={…} alt="…" width={…} height={…} />` from `next/image`: it gets
   * the image's classes and `data-slot`; its own props, `className` included, win. It brings its own `alt`. With
   * `next/image`'s `fill`, put a positioned box of yours around the card image.
   */
  render: ReactElement
  /** Classes for the image. */
  className?: string
  src?: never
  alt?: never
  asChild?: false
  children?: never
}

interface CardImageAsChildProps {
  /** Compose the image onto the single child element instead (Radix's `asChild`). */
  asChild: true
  /** The one element that becomes the image; it brings its own `alt`. */
  children: ReactElement
  /** Classes for the image. */
  className?: string
  src?: never
  alt?: never
  render?: never
}

/**
 * The prominent image: a 16:9 banner when stacked, a full-height leading image when inline. A plain `<img>` from
 * `src`, or any image element through `render` / `asChild` (an optimized `next/image`), which takes the same classes.
 */
function CardImage(props: CardImageProps | CardImageRenderProps | CardImageAsChildProps) {
  const { src, alt, className, render, asChild, children } = props
  const { orientation } = useContext(CardContext)
  const classes = cn(
    'object-cover rounded-modo-xs',
    orientation === 'inline' ? 'size-40 shrink-0' : 'w-full aspect-[16/9]',
    className,
  )
  if (render === undefined && !asChild)
    return <img src={src} alt={alt ?? ''} data-slot="card-image" className={classes} />
  const { template } = resolveSlotTemplate(render, asChild, children)
  if (!template) throw new Error('Card.Image: `render` or `asChild` needs one image element to become the image.')
  return slotElement(template, 'img', { 'data-slot': 'card-image', className: classes }, undefined)
}

// The Card finds its image child by this name too, which survives the module
// duplication HMR can cause (where `type ===` fails).
CardImage.displayName = 'CardImage'

interface CardFeatureProps {
  /** A leading icon. */
  icon?: IconComponent
  /** The feature's name. */
  title: string
  /** One line under the title. */
  description?: string
}

/** An icon + title + description row, for feature lists inside Card.Content. */
function CardFeature({ icon: Icon, title, description }: CardFeatureProps) {
  const sizeClasses = useSize()
  const compact = sizeClasses.variant === 'compact'
  return (
    <div data-slot="card-feature" className={cn('flex items-start', sizeClasses.gap)}>
      {Icon && (
        <Icon size={sizeClasses.icon} strokeWidth={1.5} className="mt-0.5 shrink-0 text-modo-muted-foreground" />
      )}
      <div className="flex flex-col gap-0.5 min-w-0">
        <span className={cn('text-modo-foreground text-trim weight-modo-medium', sizeClasses.text)}>{title}</span>
        {description && (
          <span
            className={cn(
              'leading-relaxed text-modo-muted-foreground',
              compact ? 'text-modo-caption-compact' : 'text-modo-caption',
            )}
          >
            {description}
          </span>
        )}
      </div>
    </div>
  )
}

function ExternalGlyph({ className, ...props }: IconComponentProps) {
  const ArrowRight = useIcon('arrow-right')
  return <ArrowRight {...props} className={cn('-rotate-45', className)} />
}

interface CardButtonProps
  extends Omit<ButtonProps, 'size' | 'leadingIcon' | 'trailingIcon' | 'render' | 'asChild' | 'children'> {
  /** The label. */
  children: ReactNode
  /** Renders a link to this URL instead of a button. */
  href?: string
  /** Visual style, Button's. Defaults to `"ghost"`. */
  variant?: ButtonProps['variant']
  /** An icon beside the label. */
  icon?: IconComponent
  /** Which side of the label the icon sits on. With `external` the arrow takes the end, so the icon leads. Defaults to `"start"`. */
  iconPosition?: 'start' | 'end'
  /** Opens `href` in a new tab and ends the label with an outward arrow. Defaults to `false`. */
  external?: boolean
}

/**
 * A compact Button for the footer, raised above the stretched overlay. A
 * disabled link renders as a disabled button, since an anchor can't be disabled.
 */
const CardButton = forwardRef<HTMLButtonElement, CardButtonProps>(
  (
    {
      children,
      href,
      variant = 'ghost',
      icon,
      iconPosition = 'start',
      external = false,
      disabled,
      className,
      ...props
    },
    ref,
  ) => {
    const position = external ? 'start' : iconPosition
    const link = href && !disabled
    return (
      <Button
        ref={ref}
        size="compact"
        variant={variant}
        disabled={disabled}
        leadingIcon={position === 'start' ? icon : undefined}
        trailingIcon={external ? ExternalGlyph : position === 'end' ? icon : undefined}
        render={
          link ? (
            // biome-ignore lint/a11y/useAnchorContent: Button renders the label into it.
            <a
              href={href}
              target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
            />
          ) : undefined
        }
        className={cn('z-30', className)}
        {...props}
      >
        {children}
      </Button>
    )
  },
)

CardButton.displayName = 'CardButton'

export type {
  CardButtonProps,
  CardFeatureProps,
  CardImageAsChildProps,
  CardImageProps,
  CardImageRenderProps,
  CardLogo,
  CardMediaProps,
}
export { CardButton, CardFeature, CardImage, CardMedia }
