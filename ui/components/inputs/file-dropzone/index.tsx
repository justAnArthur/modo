/*
 * Local addition (not part of Fluid Functionalism): a drag-and-drop zone that
 * hands picked files over and keeps none (no upload logic), and the row a
 * picked or uploaded file shows in (`file-row.tsx`). The zone is a label
 * around a visually hidden file input, joined to Base UI's Field like Input.
 */

'use client'

import { Field } from '@base-ui/react/field'
import {
  type ChangeEvent,
  type CSSProperties,
  type DragEvent,
  type ForwardRefExoticComponent,
  forwardRef,
  type ReactNode,
  type RefAttributes,
  useRef,
  useState,
} from 'react'
import { useFieldState } from '../../../lib/field-box'
import { type IconComponent, useIcon } from '../../../lib/icon-context'
import { motion } from '../../../lib/motion'
import { useReduceMotion } from '../../../lib/reduced-motion'
import { useShape } from '../../../lib/shape-context'
import { type SizeVariant, useSize } from '../../../lib/size-context'
import { spring } from '../../../lib/springs'
import { cn } from '../../../lib/utils'
import { FileRow } from './file-row'
import { type DragVerdict, dragVerdict, type FileRejection, type FileRejectionReason, sortFiles } from './variants'

interface FileDropzoneProps {
  /** Called with the files that pass `accept`, `maxSize` and the count, after a pick or a drop. */
  onFilesChange?: (files: File[]) => void
  /** Called with the files turned away and why (`type`, `size`, `count`), after a pick or a drop. */
  onFilesRejected?: (rejections: FileRejection[]) => void
  /** File types the zone takes, as the file input reads them: `.pdf,image/*`. Defaults to any. */
  accept?: string
  /** Takes several files at once. Defaults to `false`. */
  multiple?: boolean
  /** Most files one pick or drop may add; the rest are rejected as `count`. Pass what is left when you keep a list. */
  maxFiles?: number
  /** Largest file in bytes; bigger ones are rejected as `size`. */
  maxSize?: number
  /** The main line. Defaults to `"Drop a file here or click to browse"` (`"files"` with `multiple`). */
  label?: ReactNode
  /** The line under it: the types and sizes the zone takes, e.g. "PDF or PNG, up to 10 MB". */
  description?: ReactNode
  /** The main line while files the zone takes are dragged over it. Defaults to `"Drop to add"`. */
  activeLabel?: ReactNode
  /** The main line while some of the dragged files will be taken and the rest turned away. Defaults to `"Some files will be skipped"`. */
  partialLabel?: ReactNode
  /** The main line while none of the dragged files can be taken; the drop is refused. Defaults to `"These files can't be added"`. */
  rejectLabel?: ReactNode
  /** Why a file was turned away, as assistive tech announces it after a pick or a drop. Defaults to English: `"notes.txt: this file type isn't accepted"`. */
  rejectionMessage?: (rejection: FileRejection) => string
  /** Glyph above the labels. Defaults to the `upload` icon. */
  icon?: IconComponent
  /** Content in place of the glyph and labels. */
  children?: ReactNode
  /** Id of the file input, for a `Label`'s `htmlFor`. Inside a Field it is wired for you. */
  id?: string
  /** Tells assistive tech a file is required (`aria-required`). The zone keeps no files, so native validation never blocks a submit: check your own list. Defaults to the enclosing Field's, else `false`. */
  required?: boolean
  /** Turns the zone destructive. Defaults to the enclosing Field's, else `false`. */
  invalid?: boolean
  /** Ids of the elements describing the file input (help text, an error), set on the input. */
  'aria-describedby'?: string
  /** Dims the zone and turns files away. Defaults to the enclosing Field's, else `false`. */
  disabled?: boolean
  /** Shows the zone without taking files: no browse, no drop, no hover. Defaults to the enclosing Field's, else `false`. */
  readOnly?: boolean
  /** Pins the zone to one step of the size ladder: compact tightens the padding and steps the text down. Defaults to the surrounding SizeProvider. */
  size?: SizeVariant
  /** Classes for the zone. */
  className?: string
  /** Inline styles for the zone (its `<label>` root): layout only, such as a width from a parent's measurement. */
  style?: CSSProperties
}

type DragState = 'idle' | DragVerdict

// Literal table: UnoCSS only generates the classes it can read whole.
const PAD = { default: 'px-6 py-8', compact: 'px-4 py-5' }

const REASONS: Record<FileRejectionReason, string> = {
  type: "this file type isn't accepted",
  size: 'the file is too large',
  count: 'too many files',
}

const defaultRejectionMessage = ({ file, reason }: FileRejection) => `${file.name}: ${REASONS[reason]}`

type FileDropzoneComponent = ForwardRefExoticComponent<FileDropzoneProps & RefAttributes<HTMLInputElement>> & {
  Row: typeof FileRow
}

/**
 * A zone to drop files on, or click to pick them.
 *
 * Drag files over it and it lights up; the line changes to say whether it
 * will take them, reading their types while they are still in the air: all
 * of them, some (the rest will be skipped), or none, when it turns
 * destructive and refuses the drop. `data-dragging` (`accept`, `partial`,
 * `reject`) marks the state for your own styles. Dropped or picked files are
 * sorted against `accept`, `maxSize` and `maxFiles`: the ones that pass go to
 * `onFilesChange`, the rest to `onFilesRejected` with a reason, and the
 * reasons are announced to assistive tech (`rejectionMessage`).
 *
 * The zone keeps no files: its input is cleared after every pick, so the
 * same file can be picked again, nothing submits with a native form and
 * `required` is only announced. The list, the upload and its errors stay
 * yours; show each file in a `FileDropzone.Row`. The zone is a label around
 * a hidden file input, so Tab reaches it, a click, Enter or Space opens the
 * picker, and inside a Field it is labelled and takes the field's invalid,
 * disabled, read-only and required state (its own props win). The ref reaches the input: `ref.current.click()`
 * reopens the picker, e.g. to replace a file. Every line is a prop, for
 * translation.
 *
 * Statics:
 * - `FileDropzone.Row` (also `FileRow`) — one file: its glyph or
 *   `thumbnail`, name, size, and a remove button with `onRemove`: `file` (or
 *   `name` / `fileSize` / `type`), `status` (`idle`, `uploading`, `done`,
 *   `error`), `progress` (0–100), `error`, `description`, `actions`,
 *   `removeLabel`, `locale`.
 *
 * Also exported from this item: `formatFileSize(bytes, locale)`, `sortFiles`,
 * `acceptsFile` and `dragVerdict`, plain functions a server can call too
 * (`components/inputs/file-dropzone/variants`).
 *
 * @example {@include ./examples.mdx}
 */
const FileDropzone = forwardRef<HTMLInputElement, FileDropzoneProps>(
  (
    {
      onFilesChange,
      onFilesRejected,
      accept,
      multiple = false,
      maxFiles,
      maxSize,
      label,
      description,
      activeLabel = 'Drop to add',
      partialLabel = 'Some files will be skipped',
      rejectLabel = "These files can't be added",
      rejectionMessage = defaultRejectionMessage,
      icon,
      children,
      id,
      required,
      invalid,
      disabled,
      readOnly,
      size: sizeProp,
      className,
      style,
      'aria-describedby': ariaDescribedBy,
    },
    ref,
  ) => {
    const field = useFieldState({ invalid, disabled, readOnly, required })
    const size = useSize(sizeProp)
    const shape = useShape()
    const reduced = useReduceMotion()
    const Upload = useIcon('upload')
    const Glyph = icon ?? Upload

    const closed = field.disabled || field.readOnly

    const [drag, setDrag] = useState<DragState>('idle')
    const [announcement, setAnnouncement] = useState({ text: '', key: 0 })
    // dragenter / dragleave fire for every child crossed; count them so the
    // zone only goes idle when the pointer really leaves.
    const depth = useRef(0)

    const hand = (files: File[]) => {
      if (!files.length) return
      const { accepted, rejected } = sortFiles(files, { accept, maxSize, maxFiles, multiple })
      setAnnouncement(last => ({ text: rejected.map(rejectionMessage).join('. '), key: last.key + 1 }))
      if (accepted.length) onFilesChange?.(accepted)
      if (rejected.length) onFilesRejected?.(rejected)
    }

    const onDragEnter = (e: DragEvent<HTMLLabelElement>) => {
      if (closed || !e.dataTransfer.types.includes('Files')) return
      e.preventDefault()
      depth.current++
      const types = [...e.dataTransfer.items].filter(item => item.kind === 'file').map(item => item.type)
      // Only a drag where nothing can pass is refused; a mixed one drops, and sortFiles splits it.
      setDrag(dragVerdict(types, accept, multiple ? (maxFiles ?? Number.POSITIVE_INFINITY) : 1))
    }

    const onDragOver = (e: DragEvent<HTMLLabelElement>) => {
      if (closed || drag === 'idle') return
      e.preventDefault()
      e.dataTransfer.dropEffect = drag === 'reject' ? 'none' : 'copy'
    }

    const onDragLeave = () => {
      if (drag === 'idle') return
      depth.current = Math.max(depth.current - 1, 0)
      if (depth.current === 0) setDrag('idle')
    }

    const onDrop = (e: DragEvent<HTMLLabelElement>) => {
      if (closed) return
      e.preventDefault()
      depth.current = 0
      setDrag('idle')
      hand([...e.dataTransfer.files])
    }

    const onChange = (e: ChangeEvent<HTMLInputElement>) => {
      hand([...(e.target.files ?? [])])
      // Cleared, so picking the same file again still reports it.
      e.target.value = ''
    }

    const idleLabel = label ?? (multiple ? 'Drop files here or click to browse' : 'Drop a file here or click to browse')
    const line = { idle: idleLabel, accept: activeLabel, partial: partialLabel, reject: rejectLabel }[drag]
    const lifted = (drag === 'accept' || drag === 'partial') && !reduced

    return (
      <>
        {/* biome-ignore lint/a11y/noLabelWithoutControl: the file input inside is the control (Field.Control renders it). */}
        <label
          style={style}
          onDragEnter={onDragEnter}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          data-dragging={drag === 'idle' ? undefined : drag}
          data-invalid={field.invalid || undefined}
          data-disabled={field.disabled || undefined}
          data-readonly={field.readOnly || undefined}
          className={cn(
            'group/zone relative flex cursor-pointer flex-col items-center justify-center text-center',
            'border border-dashed border-modo-border transition-[background-color,border-color,opacity] duration-modo-fast',
            'hover:bg-modo-muted/50 has-[:focus-visible]:ring-1 has-[:focus-visible]:ring-modo-focus-ring',
            'data-[dragging=accept]:border-solid data-[dragging=accept]:!bg-modo-muted',
            'data-[dragging=partial]:border-solid data-[dragging=partial]:!bg-modo-muted',
            'data-[invalid]:border-modo-destructive/50 data-[invalid]:hover:bg-modo-destructive-light/60',
            'data-[dragging=reject]:border-solid data-[dragging=reject]:!border-modo-destructive/50 data-[dragging=reject]:!bg-modo-destructive-light/60',
            'data-[readonly]:cursor-default data-[readonly]:hover:!bg-transparent',
            'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
            size.gap,
            PAD[size.variant],
            shape.container,
            className,
          )}
        >
          {/* On its own a plain file input; inside a Field.Root it joins the field's label and error. */}
          <Field.Control
            ref={ref}
            id={id}
            disabled={closed}
            // Not native `required`: the input is cleared after every pick, so it would always be missing.
            aria-required={field.required || undefined}
            aria-invalid={field.invalid || undefined}
            // Only when given: an undefined one would override the Field's own.
            {...(ariaDescribedBy && { 'aria-describedby': ariaDescribedBy })}
            // A given id also rides on the render element: as a prop alone, Base UI renders its own until an
            // effect registers it. Only when given: an undefined one would override the Field's own.
            render={
              <input
                {...(id !== undefined && { id })}
                type="file"
                accept={accept}
                multiple={multiple}
                onChange={onChange}
                className="sr-only"
              />
            }
          />
          {children ?? (
            <>
              <motion.span
                className={cn(
                  'flex text-modo-muted-foreground transition-[color] duration-modo-fast group-hover/zone:text-modo-foreground group-data-[dragging]/zone:text-modo-foreground',
                  drag === 'reject' && 'text-modo-destructive group-data-[dragging]/zone:text-modo-destructive',
                )}
                initial={false}
                // The glyph rises to meet the files; with reduced motion it only darkens.
                animate={{ y: lifted ? -2 : 0 }}
                transition={spring.fast}
              >
                <Glyph
                  size={size.icon}
                  strokeWidth={1.5}
                  className="transition-[stroke-width] duration-modo-fast group-hover/zone:stroke-[2] group-data-[dragging]/zone:stroke-[2]"
                />
              </motion.span>
              <span className="flex flex-col">
                <span
                  className={cn(
                    'weight-modo-normal',
                    size.text,
                    drag === 'reject' ? 'text-modo-destructive' : 'text-modo-foreground',
                  )}
                >
                  {line}
                </span>
                {description != null && (
                  <span
                    className={cn(
                      'text-modo-muted-foreground weight-modo-normal',
                      size.variant === 'compact' ? 'text-modo-caption-compact' : 'text-modo-caption',
                    )}
                  >
                    {description}
                  </span>
                )}
              </span>
            </>
          )}
        </label>
        {/* Outside the label, so the announcement never joins the input's name. A new key re-announces a repeat. */}
        <span role="status" className="sr-only">
          <span key={announcement.key}>{announcement.text}</span>
        </span>
      </>
    )
  },
) as FileDropzoneComponent

FileDropzone.displayName = 'FileDropzone'

Object.assign(FileDropzone, { Row: FileRow })

export type { FileRowProps, FileRowStatus } from './file-row'
export type { DragVerdict, FileRejection, FileRejectionReason } from './variants'
export { acceptsFile, dragVerdict, formatFileSize, sortFiles } from './variants'
export type { FileDropzoneProps }
export { FileDropzone, FileRow }
export default FileDropzone
