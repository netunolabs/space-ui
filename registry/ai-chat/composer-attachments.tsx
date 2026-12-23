"use client"

import {
  IconAlertCircle,
  IconPaperclip,
  IconPlayerPlayFilled,
  IconX,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { useKitText } from "@/components/ui/kit-text"
import { toast } from "@/components/ui/toast"

import { Spinner } from "./activity-motion"
import { useRetryFocus } from "./chat-hooks"
import { Duration } from "./chat-time"
import { useComposer } from "./composer"
import { keepEditorFocus } from "./composer.hooks"
import { composerAttachmentsText } from "./composer-attachments.text"
import { fileKind, fileKindIcon } from "./file-kind"

type ComposerAttachment = {
  id: string
  name: string
  kind: "image" | "video" | "file"
  /** The image thumbnail or the video poster. */
  src?: string
  /** Video duration, in seconds. */
  duration?: number
  uploading?: boolean
}

type ComposerAttachmentsProps = Omit<
  React.ComponentProps<"div">,
  "children"
> & {
  items: ComposerAttachment[]
  /** The error line below: "Couldn't attach photo.heic: format not supported". */
  error?: string
  /** Removing keeps focus in the editor. */
  onRemove?: (id: string) => void
  /** With it, removing shows a toast with Undo, which brings the attachment back as it was. */
  onRestore?: (item: ComposerAttachment) => void
  /** Opens the image or video in the viewer. */
  onOpen?: (id: string) => void
}

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background"

type ItemProps = {
  item: ComposerAttachment
  onRemove?: (id: string) => void
  onOpen?: (id: string) => void
}

function RemoveButton({
  item,
  onRemove,
  className,
}: Required<Omit<ItemProps, "onOpen">> & { className: string }) {
  const words = useKitText(composerAttachmentsText)
  return (
    <button
      type="button"
      aria-label={words.remove(item.name)}
      data-slot="composer-attachment-remove"
      onMouseDown={keepEditorFocus}
      onClick={() => onRemove(item.id)}
      className={cn(className, focusRing)}
    >
      <IconX aria-hidden="true" className="size-3" />
    </button>
  )
}

function MediaTile({ item, onRemove, onOpen }: ItemProps) {
  const words = useKitText(composerAttachmentsText)
  return (
    <div
      data-slot="composer-attachment"
      data-kind={item.kind}
      data-uploading={item.uploading || undefined}
      className="group/tile relative h-16 w-24 flex-none overflow-hidden rounded-lg border border-border bg-surface-recessed"
    >
      <button
        type="button"
        aria-label={words.open(item.name)}
        onClick={() => onOpen?.(item.id)}
        className={cn("absolute inset-0 cursor-zoom-in rounded-lg", focusRing)}
      >
        {item.src && (
          <img
            src={item.src}
            alt=""
            className={cn(
              "size-full object-cover",
              item.uploading && "opacity-50",
            )}
          />
        )}
      </button>
      {item.kind === "video" && item.duration !== undefined && (
        <span className="pointer-events-none absolute bottom-1 left-1 inline-flex h-4 items-center gap-0.5 rounded-md bg-media-control px-1.5 text-[11px] leading-4 text-white tabular-nums">
          <IconPlayerPlayFilled aria-hidden="true" className="size-2.5" />
          <Duration seconds={item.duration} format="clock" />
        </span>
      )}
      {item.uploading && (
        <span
          role="status"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-1 bg-background/90 py-0.5 text-xs text-foreground"
        >
          <Spinner className="size-3 text-muted-foreground" />
          {words.sending}
          <span className="sr-only"> {item.name}</span>
        </span>
      )}
      {onRemove && (
        <RemoveButton
          item={item}
          onRemove={onRemove}
          className="absolute top-1 right-1 grid size-4.5 place-items-center rounded-full bg-media-control text-white opacity-0 transition-opacity duration-100 group-focus-within/tile:opacity-100 group-hover/tile:opacity-100 hover:bg-media-control-hover reduced-motion:transition-none pointer-coarse:opacity-100 before:absolute before:-inset-1.5 before:content-['']"
        />
      )}
    </div>
  )
}

function FilePill({ item, onRemove }: Omit<ItemProps, "onOpen">) {
  const words = useKitText(composerAttachmentsText)
  const Glyph = fileKindIcon(fileKind({ name: item.name }))
  return (
    <span
      data-slot="composer-attachment"
      data-kind="file"
      data-uploading={item.uploading || undefined}
      title={item.name}
      className="inline-flex h-7 max-w-65 items-center gap-1 rounded-full border border-border bg-surface-recessed pr-1 pl-2 text-xs text-muted-foreground"
    >
      {item.uploading ? (
        <Spinner className="size-3.5 text-icon" />
      ) : (
        <Glyph
          aria-hidden="true"
          stroke={1.75}
          className="size-3.5 text-icon"
        />
      )}
      <span className="truncate">{item.name}</span>
      {item.uploading && (
        <span role="status" className="sr-only">
          {words.sending} {item.name}
        </span>
      )}
      {onRemove && (
        <RemoveButton
          item={item}
          onRemove={onRemove}
          className="relative grid size-4 flex-none place-items-center rounded-sm text-muted-foreground hover:bg-state-active hover:text-foreground pointer-coarse:before:absolute pointer-coarse:before:-inset-1.5"
        />
      )}
    </span>
  )
}

/* Equal names get " 2", " 3" before the extension, so the tray and the screen reader can tell them apart. */
function withUniqueNames(items: ComposerAttachment[]) {
  const seen = new Map<string, number>()
  return items.map((item) => {
    const count = (seen.get(item.name) ?? 0) + 1
    seen.set(item.name, count)
    if (count === 1) return item
    const dot = item.name.lastIndexOf(".")
    const cut = dot > 0 ? dot : item.name.length
    const name = `${item.name.slice(0, cut)} ${count}${item.name.slice(cut)}`
    return { ...item, name }
  })
}

/* Inside the Composer, its live region says which attachment is ready and which one left. */
function useAttachmentNews(items: ComposerAttachment[]) {
  const words = useKitText(composerAttachmentsText)
  const composer = useComposer()
  const uploading = React.useRef(new Set<string>())
  const announce = React.useEffectEvent((done: ComposerAttachment[]) => {
    const [only] = done
    if (only && done.length === 1) composer?.announce(words.attached(only.name))
    else if (done.length > 1) composer?.announce(words.ready(done.length))
  })
  React.useEffect(() => {
    const done = items.filter(
      (item) => !item.uploading && uploading.current.has(item.id),
    )
    uploading.current = new Set(
      items.filter((item) => item.uploading).map((item) => item.id),
    )
    announce(done)
  }, [items])
  return (item: ComposerAttachment) =>
    composer?.announce(words.removed(item.name))
}

/* With undo, the toast announces the removal; without it, the Composer's live region does. */
function useRemove(
  items: ComposerAttachment[],
  shown: ComposerAttachment[],
  {
    onRemove,
    onRestore,
  }: Pick<ComposerAttachmentsProps, "onRemove" | "onRestore">,
) {
  const words = useKitText(composerAttachmentsText)
  const removed = useAttachmentNews(shown)
  if (!onRemove) return undefined
  return (id: string) => {
    const item = items.find((entry) => entry.id === id)
    const name = shown.find((entry) => entry.id === id)?.name
    onRemove(id)
    if (!item || !name) return
    if (!onRestore) return removed({ ...item, name })
    toast(words.removed(name), {
      action: { label: words.undo, onAction: () => onRestore(item) },
    })
  }
}

const removeButtons = (tray: Element) =>
  Array.from(
    tray.querySelectorAll<HTMLElement>(
      "[data-slot=composer-attachment-remove]",
    ),
  )

/* The focused X leaves the DOM with the attachment: focus goes to the X that took its place, the previous one or the editor. */
function useRemoveFocus(items: ComposerAttachment[]) {
  const composer = useComposer()
  const from = React.useRef<{ tray: Element; index: number } | null>(null)
  const arm = useRetryFocus(items, {
    target: () => {
      const tray = from.current?.tray
      const left = tray?.isConnected ? removeButtons(tray) : []
      const index = Math.min(from.current?.index ?? 0, left.length - 1)
      return left[index] ?? composer?.editor()
    },
  })
  return () => {
    const active = document.activeElement
    const tray = active?.closest("[data-slot=composer-attachments]")
    const index = tray ? removeButtons(tray).indexOf(active as HTMLElement) : -1
    if (!tray || index < 0) return
    from.current = { tray, index }
    arm()
  }
}

/* The tray between the editor and the actions: thumbnails on top, files below. */
function ComposerAttachments({
  items,
  error,
  onRemove: removeItem,
  onRestore,
  onOpen,
  className,
  ...props
}: ComposerAttachmentsProps) {
  const shown = React.useMemo(() => withUniqueNames(items), [items])
  const trackFocus = useRemoveFocus(items)
  const onRemove = useRemove(items, shown, {
    onRemove:
      removeItem &&
      ((id) => {
        trackFocus()
        removeItem(id)
      }),
    onRestore,
  })
  const media = shown.filter((item) => item.kind !== "file")
  const files = shown.filter((item) => item.kind === "file")
  if (items.length === 0 && !error) return null
  return (
    <div
      data-slot="composer-attachments"
      className={cn("mx-3 my-1", className)}
      {...props}
    >
      {media.length > 0 && (
        <div className="mb-1.5 flex flex-wrap gap-2">
          {media.map((item) => (
            <MediaTile
              key={item.id}
              item={item}
              onRemove={onRemove}
              onOpen={onOpen}
            />
          ))}
        </div>
      )}
      {files.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {files.map((item) => (
            <FilePill key={item.id} item={item} onRemove={onRemove} />
          ))}
        </div>
      )}
      {error && (
        <p
          role="alert"
          className="mt-1.5 flex items-center gap-1 text-xs text-status-danger-text"
        >
          <IconAlertCircle aria-hidden="true" className="size-3 shrink-0" />
          {error}
        </p>
      )}
    </div>
  )
}

type AttachmentCountProps = Omit<React.ComponentProps<"span">, "children"> & {
  items: Pick<ComposerAttachment, "uploading">[]
}

/* In the compact composer, a counter replaces the thumbnails, with everything told to the screen reader. */
function AttachmentCount({ items, className, ...props }: AttachmentCountProps) {
  const words = useKitText(composerAttachmentsText)
  const uploading = items.filter((item) => item.uploading).length
  if (items.length === 0) return null
  const spoken = [
    words.count(items.length),
    uploading > 0 && words.countSending(uploading),
  ]
    .filter(Boolean)
    .join(", ")
  return (
    <span
      data-slot="attachment-count"
      className={cn(
        "inline-flex h-7 flex-none items-center gap-1 rounded-md bg-surface-recessed px-2 text-xs text-muted-foreground tabular-nums",
        className,
      )}
      {...props}
    >
      <IconPaperclip aria-hidden="true" stroke={1.75} className="size-3.5" />
      <span aria-hidden="true">{items.length}</span>
      {uploading > 0 && <Spinner className="size-3" />}
      <span className="sr-only">{spoken}</span>
    </span>
  )
}

export type {
  AttachmentCountProps,
  ComposerAttachment,
  ComposerAttachmentsProps,
}
export { AttachmentCount, ComposerAttachments, composerAttachmentsText }
