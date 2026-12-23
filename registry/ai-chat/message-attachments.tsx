"use client"

import { IconPhotoOff, IconPlayerPlayFilled } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { useKitText } from "@/components/ui/kit-text"

import { Skeleton } from "./activity-motion"
import { formatBytes, formatClock } from "./chat-format"
import { fileKind, fileKindIcon } from "./file-kind"
import { ImageViewer, type MediaItem } from "./image-viewer"
import { useImageLoad, useViewerState } from "./image-viewer.state"
import { messageAttachmentsText } from "./message-attachments.text"

type FileAttachment = {
  name: string
  /** In bytes. */
  size?: number
  /** The MIME type; without it, the name's extension counts. */
  type?: string
}

const fileLabel = (file: FileAttachment) =>
  file.size === undefined
    ? file.name
    : `${file.name} · ${formatBytes(file.size)}`

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
const onMedia = "absolute bg-media-control text-white"

type ThumbState = "waiting" | "first-frame" | "broken" | "picture"

type Words = typeof messageAttachmentsText.defaults

function thumbLabel(item: MediaItem, state: ThumbState, words: Words) {
  const name = item.name ?? item.alt
  if (state === "waiting") return words.thumbLoading(name)
  if (state === "broken") return words.thumbUnavailable(name)
  return item.kind === "video" && item.duration !== undefined
    ? words.thumbVideo(name, formatClock(item.duration))
    : name
}

type ThumbProps = { item: MediaItem; large: boolean; onOpen: () => void }

function thumbStateOf(item: MediaItem, failed: boolean): ThumbState {
  if (item.pending || !(item.src || item.poster)) return "waiting"
  if (item.kind === "video" && !item.poster) return "first-frame"
  return failed ? "broken" : "picture"
}

type PictureProps = {
  item: MediaItem
  state: ThumbState
  height: string
  load: ReturnType<typeof useImageLoad>
}

/* A video without a poster shows the first frame of the file itself. */
function ThumbPicture({ item, state, height, load }: PictureProps) {
  const picture = cn("block w-auto object-cover", height)
  if (state === "waiting")
    return <Skeleton className={cn("w-28 rounded-none", height)} />
  if (state === "broken")
    return (
      <span className={cn("grid w-28 place-items-center", height)}>
        <IconPhotoOff
          aria-hidden="true"
          stroke={1.75}
          className="size-5 text-faint-foreground"
        />
      </span>
    )
  if (state === "first-frame")
    return (
      <video
        src={item.src}
        width={item.width}
        height={item.height}
        preload="metadata"
        muted
        playsInline
        className={picture}
      />
    )
  return (
    <img
      ref={load.ref}
      src={item.poster ?? item.src}
      alt=""
      width={item.width}
      height={item.height}
      loading="lazy"
      decoding="async"
      onLoad={load.onLoad}
      onError={load.onError}
      className={picture}
    />
  )
}

function MediaThumb({ item, large, onOpen }: ThumbProps) {
  const words = useKitText(messageAttachmentsText)
  const still = item.kind !== "video" || !!item.poster
  const load = useImageLoad(
    item.pending || !still ? undefined : (item.poster ?? item.src),
  )
  const state = thumbStateOf(item, load.state === "failed")
  const height = large ? "h-24 max-w-44" : "h-20 max-w-36"
  const video = item.kind === "video" && state !== "broken"
  return (
    <button
      type="button"
      aria-label={thumbLabel(item, state, words)}
      onClick={onOpen}
      data-slot="message-attachment-thumb"
      data-state={state}
      className={cn(
        "relative block flex-none cursor-zoom-in overflow-hidden rounded-[10px] border border-border bg-surface-recessed",
        focusRing,
      )}
    >
      <ThumbPicture item={item} state={state} height={height} load={load} />
      {video && (
        <span
          className={cn(
            onMedia,
            "inset-0 m-auto grid size-8 place-items-center rounded-full",
          )}
        >
          <IconPlayerPlayFilled aria-hidden="true" className="size-4" />
        </span>
      )}
      {video && item.duration !== undefined && (
        <span
          className={cn(
            onMedia,
            "right-1 bottom-1 h-4 rounded-sm px-1 text-[11px] leading-4 tabular-nums",
          )}
        >
          {formatClock(item.duration)}
        </span>
      )}
    </button>
  )
}

const chip =
  "inline-flex h-7 max-w-full items-center gap-1.5 rounded-full border border-border px-2.5 text-xs font-medium text-muted-foreground"

function FileChip({
  file,
  onOpen,
}: {
  file: FileAttachment
  onOpen?: () => void
}) {
  const Glyph = fileKindIcon(fileKind(file))
  const label = fileLabel(file)
  const content = (
    <>
      <Glyph aria-hidden="true" stroke={1.75} className="size-3.5 shrink-0" />
      <span className="truncate">{label}</span>
    </>
  )
  if (!onOpen)
    return (
      <span title={label} data-slot="message-attachment-file" className={chip}>
        {content}
      </span>
    )
  return (
    <button
      type="button"
      title={label}
      onClick={onOpen}
      data-slot="message-attachment-file"
      className={cn(
        chip,
        "transition-colors hover:bg-accent reduced-motion:transition-none",
        focusRing,
      )}
    >
      {content}
    </button>
  )
}

const none: never[] = []

type MessageAttachmentsProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** The person's align right, with smaller thumbnails; the agent's, left. */
  from?: "person" | "agent"
  media?: MediaItem[]
  files?: FileAttachment[]
  /** Opens the media elsewhere, such as the conversation gallery; without it, opens the viewer. */
  onOpenMedia?: (index: number, item: MediaItem) => void
  onOpenFile?: (file: FileAttachment, index: number) => void
  onDownload?: (item: MediaItem, index: number) => void
}

function MessageAttachments({
  from = "person",
  media = none,
  files = none,
  onOpenMedia,
  onOpenFile,
  onDownload,
  className,
  ...props
}: MessageAttachmentsProps) {
  const [viewer, openAt] = useViewerState(media.length)
  if (!media.length && !files.length) return null
  const align = from === "person" && "justify-end"
  return (
    <div
      data-slot="message-attachments"
      data-from={from}
      className={cn("mt-2 grid grid-cols-1 gap-2", className)}
      {...props}
    >
      {media.length > 0 && (
        <div className={cn("flex flex-wrap gap-2", align)}>
          {media.map((item, index) => (
            <MediaThumb
              key={`${index}-${item.id ?? item.src ?? item.name}`}
              item={item}
              large={from === "agent"}
              onOpen={() =>
                onOpenMedia ? onOpenMedia(index, item) : openAt(index)
              }
            />
          ))}
        </div>
      )}
      {files.length > 0 && (
        <div className={cn("flex flex-wrap gap-1.5", align)}>
          {files.map((file, index) => (
            <FileChip
              key={`${index}-${file.name}`}
              file={file}
              onOpen={onOpenFile && (() => onOpenFile(file, index))}
            />
          ))}
        </div>
      )}
      {!onOpenMedia && media.length > 0 && (
        <ImageViewer items={media} onDownload={onDownload} {...viewer} />
      )}
    </div>
  )
}

const frame = "my-2 block max-w-full overflow-hidden rounded-lg"
const tallest = "max(384px,50vh)"

type MessageImageProps = {
  src?: string
  /** Comes from the markdown; without it, the image is named "Image". */
  alt?: string
  /** With the dimensions, the space is reserved and nothing jumps when the image arrives. */
  width?: number
  height?: number
  /** Still generating or sending: reserves the space and pulses. */
  pending?: boolean
  /** Opens the image elsewhere; without it, opens the image viewer. */
  onOpen?: () => void
  onDownload?: (item: MediaItem, index: number) => void
  className?: string
}

function reservedSize(width?: number, height?: number) {
  if (!width || !height) return undefined
  return {
    width: `min(100%, calc(${tallest} * ${width / height}))`,
    aspectRatio: `${width} / ${height}`,
  }
}

type FrameRef = (node: HTMLElement | null) => void

function MissingImage({
  className,
  frameRef,
}: {
  className?: string
  frameRef: FrameRef
}) {
  const words = useKitText(messageAttachmentsText)
  return (
    <div
      ref={frameRef}
      role="img"
      tabIndex={-1}
      aria-label={words.unavailable}
      data-slot="message-image"
      className={cn(
        "my-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-input px-3 py-6 text-center text-[13px] leading-[18px] text-muted-foreground",
        focusRing,
        className,
      )}
    >
      <IconPhotoOff
        aria-hidden="true"
        stroke={1.75}
        className="size-4 shrink-0 text-faint-foreground"
      />
      {words.unavailable}
    </div>
  )
}

/* With the dimensions, the frame is reserved and the image covers it: slightly wrong measures crop, leaving no gap. */
function MessageImage({
  src,
  alt,
  width,
  height,
  pending,
  onOpen,
  onDownload,
  className,
}: MessageImageProps) {
  const words = useKitText(messageAttachmentsText)
  const load = useImageLoad(pending ? undefined : src)
  const shown = !!src && !pending && load.state !== "failed"
  const current = React.useRef<HTMLElement | null>(null)
  const frameRef: FrameRef = (node) => {
    current.current = node
  }
  const [viewer, openAt] = useViewerState(shown ? 1 : 0, () => current.current)
  const label = alt || words.image
  const size = reservedSize(width, height)
  if (load.state === "failed" || (!src && !pending))
    return <MissingImage className={className} frameRef={frameRef} />
  if (pending || !src)
    return (
      <div
        ref={frameRef}
        role="img"
        tabIndex={-1}
        aria-label={words.loading}
        data-slot="message-image"
        style={size ?? { width: "min(100%, 307px)", aspectRatio: "4 / 5" }}
        className={cn(frame, focusRing, className)}
      >
        <Skeleton className="size-full rounded-none bg-surface-recessed" />
      </div>
    )
  return (
    <>
      <button
        ref={frameRef}
        type="button"
        onClick={onOpen ?? (() => openAt(0))}
        data-slot="message-image"
        data-state={load.state}
        style={size}
        className={cn(
          frame,
          "cursor-zoom-in bg-surface-recessed",
          load.state === "loading" &&
            "animate-pulse reduced-motion:animate-none",
          focusRing,
          className,
        )}
      >
        <img
          ref={load.ref}
          src={src}
          alt={label}
          width={width}
          height={height}
          loading="lazy"
          decoding="async"
          onLoad={load.onLoad}
          onError={load.onError}
          className={cn(
            "block",
            size
              ? "size-full object-cover"
              : "h-auto max-h-[max(384px,50vh)] w-auto object-contain",
            load.state === "loading" && "opacity-0",
          )}
        />
      </button>
      {!onOpen && (
        <ImageViewer
          items={[{ src, alt: label, width, height }]}
          onDownload={onDownload}
          {...viewer}
        />
      )}
    </>
  )
}

export type { FileAttachment, MessageAttachmentsProps, MessageImageProps }
export { MessageAttachments, MessageImage, messageAttachmentsText }
