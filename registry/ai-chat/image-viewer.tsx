"use client"

import {
  type Icon,
  IconArrowsMinimize,
  IconChevronLeft,
  IconChevronRight,
  IconDownload,
  IconX,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog"
import { useKitText } from "@/components/ui/kit-text"

import { formatClock } from "./chat-format"
import { useControllableState } from "./chat-hooks"
import {
  isWaiting,
  type MediaItem,
  type View,
  ViewerMedia,
} from "./image-viewer.media"
import { useMountFocus } from "./image-viewer.state"
import { imageViewerText } from "./image-viewer.text"

type Words = typeof imageViewerText.defaults

type Point = { x: number; y: number }

const FIT: View = { scale: 1, x: 0, y: 0 }
const PAN_STEP = 24
const limit = (value: number, edge: number) =>
  Math.max(-edge, Math.min(edge, value))

/* From 1x to 8x, and the zoomed image doesn't leave the screen: panning stops at its edge. */
function settle(view: View, media: HTMLElement | null): View {
  const scale = Math.min(8, view.scale)
  if (scale < 1.02) return FIT
  const x = ((media?.offsetWidth ?? 0) * (scale - 1)) / 2
  const y = ((media?.offsetHeight ?? 0) * (scale - 1)) / 2
  return { scale, x: limit(view.x, x), y: limit(view.y, y) }
}

const centerOf = (points: Point[]) => ({
  x: points.reduce((sum, point) => sum + point.x, 0) / (points.length || 1),
  y: points.reduce((sum, point) => sum + point.y, 0) / (points.length || 1),
})
const spread = ([a, b]: Point[]) => (b ? Math.hypot(a.x - b.x, a.y - b.y) : 0)
const toPoint = ({ clientX: x, clientY: y }: React.PointerEvent) => ({ x, y })
const begin = (view: View, points: Point[]) => ({
  view,
  center: centerOf(points),
  spread: spread(points),
})

const isZoomable = (item?: MediaItem) =>
  !!item?.src && !item.pending && item.kind !== "video"

const captionOf = ({ caption, alt, duration }: MediaItem) =>
  duration === undefined
    ? (caption ?? alt)
    : `${caption ?? alt} · ${formatClock(duration)}`

function describe(item: MediaItem, count: number, words: Words) {
  const hints = [
    count > 1 && words.arrowsHint,
    isZoomable(item) && words.zoomHint,
  ].filter(Boolean)
  return hints.length ? `${hints.join("; ")}.` : ""
}

type StageProps = {
  item: MediaItem
  mediaRef: React.RefObject<HTMLElement | null>
  view: View
  onViewChange: (view: View) => void
  inline: boolean
}

/* Wheel and pinch zoom; when zoomed, dragging pans. Two fingers do both at once. */
function ViewerStage({ onViewChange, inline, ...media }: StageProps) {
  const stage = React.useRef<HTMLDivElement>(null)
  const pointers = React.useRef(new Map<number, Point>())
  const start = React.useRef(begin(FIT, []))
  const zoomable = isZoomable(media.item)
  const latest = React.useRef(media.view)
  latest.current = media.view

  const onWheel = React.useEffectEvent((event: WheelEvent) => {
    event.preventDefault()
    const factor = event.deltaY < 0 ? 1.15 : 1 / 1.15
    onViewChange({ ...latest.current, scale: latest.current.scale * factor })
  })
  React.useEffect(() => {
    const node = stage.current
    if (!node || !zoomable) return
    const listener = (event: WheelEvent) => onWheel(event)
    node.addEventListener("wheel", listener, { passive: false })
    return () => node.removeEventListener("wheel", listener)
  }, [zoomable])

  const track = (event: React.PointerEvent, down: boolean) => {
    if (down) pointers.current.set(event.pointerId, toPoint(event))
    else pointers.current.delete(event.pointerId)
    start.current = begin(latest.current, [...pointers.current.values()])
  }
  const move = (event: React.PointerEvent) => {
    if (!pointers.current.has(event.pointerId)) return
    pointers.current.set(event.pointerId, toPoint(event))
    const points = [...pointers.current.values()]
    const { view, center, spread: before } = start.current
    const now = centerOf(points)
    onViewChange({
      scale: view.scale * (before ? spread(points) / before : 1),
      x: view.x + now.x - center.x,
      y: view.y + now.y - center.y,
    })
  }

  return (
    <div
      ref={stage}
      data-slot="image-viewer-stage"
      onPointerDown={(event) => {
        if (!zoomable || (event.target as Element).closest("button")) return
        event.currentTarget.setPointerCapture(event.pointerId)
        track(event, true)
      }}
      onPointerMove={move}
      onPointerUp={(event) => track(event, false)}
      onPointerCancel={(event) => track(event, false)}
      className={cn(
        "absolute inset-0 grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center overflow-hidden @container-size",
        inline ? "px-4 py-16" : "p-4 py-[9dvh]",
        zoomable && "touch-none",
        media.view.scale > 1 && "cursor-grab active:cursor-grabbing",
      )}
    >
      <ViewerMedia {...media} />
    </div>
  )
}

type KeyContext = {
  view: View
  item: MediaItem
  count: number
  setView: (view: View) => void
  go: (step: number) => void
}

/* When zoomed, the arrow keys pan the image; otherwise, they switch images. */
function keyAction(key: string, context: KeyContext) {
  const { view, item, count, setView, go } = context
  const scale = (factor: number) => () =>
    setView({ ...view, scale: view.scale * factor })
  const pan = (x: number, y: number) => () =>
    setView({ ...view, x: view.x + x, y: view.y + y })
  const page = (step: number) => (count > 1 ? () => go(step) : undefined)
  const zoomIn = isZoomable(item) ? scale(1.25) : undefined
  const actions: Record<string, (() => void) | undefined> =
    view.scale > 1
      ? {
          "+": zoomIn,
          "=": zoomIn,
          "-": scale(1 / 1.25),
          "0": () => setView(FIT),
          ArrowLeft: pan(PAN_STEP, 0),
          ArrowRight: pan(-PAN_STEP, 0),
          ArrowUp: pan(0, PAN_STEP),
          ArrowDown: pan(0, -PAN_STEP),
        }
      : { "+": zoomIn, "=": zoomIn, ArrowLeft: page(-1), ArrowRight: page(1) }
  return actions[key]
}

/* The video, a field and a popup open over the media (such as an action's) keep their own keys. */
function ownsKeys(target: Element, viewer: Element) {
  if (target.closest('[data-slot="image-viewer-video"], input, textarea'))
    return true
  const popup = target.closest('[role="dialog"]')
  return !!popup && popup !== viewer && viewer.contains(popup)
}

type ImageViewerActionProps = Omit<
  React.ComponentProps<typeof Button>,
  "children"
> & { label: string; icon: Icon }

/* The 44px round button over the media; the viewer's `actions` use the same one. */
function ImageViewerAction({
  label,
  icon: Glyph,
  className,
  ...props
}: ImageViewerActionProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      className={cn(
        "size-11 rounded-full bg-media-control text-white hover:bg-media-control-hover hover:text-white aria-pressed:bg-paper aria-pressed:text-paper-ink",
        className,
      )}
      {...props}
    >
      <Glyph aria-hidden="true" stroke={1.75} className="size-5" />
    </Button>
  )
}

type ControlsProps = {
  zoomed: boolean
  paging: boolean
  onFit: () => void
  onDownload?: () => void
  go: (step: number) => void
  closeRef: React.RefObject<HTMLButtonElement | null>
  actions?: React.ReactNode
}

function Controls(props: ControlsProps) {
  const words = useKitText(imageViewerText)
  const { zoomed, paging, onFit, onDownload, go, closeRef, actions } = props
  const side = "absolute top-1/2 z-10 -translate-y-1/2"
  return (
    <>
      {/* Wraps before the corner of the fit button, and the gap between the buttons lets a drag through. */}
      <div className="pointer-events-none absolute top-(--edge) right-(--edge) z-10 flex max-w-[calc(100%-2*var(--edge)-3.25rem)] flex-row-reverse flex-wrap gap-2 *:pointer-events-auto">
        <DialogClose
          ref={closeRef}
          render={<ImageViewerAction label={words.close} icon={IconX} />}
        />
        {onDownload && (
          <ImageViewerAction
            label={words.download}
            icon={IconDownload}
            onClick={onDownload}
          />
        )}
        {actions}
      </div>
      {zoomed && (
        <ImageViewerAction
          label={words.fit}
          icon={IconArrowsMinimize}
          onClick={onFit}
          className="absolute top-(--edge) left-(--edge) z-10"
        />
      )}
      {paging && (
        <>
          <ImageViewerAction
            label={words.previous}
            icon={IconChevronLeft}
            onClick={() => go(-1)}
            className={cn(side, "left-(--edge)")}
          />
          <ImageViewerAction
            label={words.next}
            icon={IconChevronRight}
            onClick={() => go(1)}
            className={cn(side, "right-(--edge)")}
          />
        </>
      )}
    </>
  )
}

function Footer({
  item,
  index,
  count,
}: {
  item: MediaItem
  index: number
  count: number
}) {
  const words = useKitText(imageViewerText)
  const position = item.kind === "video" ? words.video : words.image
  return (
    <div className="pointer-events-none absolute inset-x-16 bottom-(--foot) z-10 grid justify-items-center gap-0.5 text-center [text-shadow:0_1px_2px_var(--media-control)]">
      {count > 1 && (
        <span role="status" className="text-sm text-white tabular-nums">
          <span aria-hidden="true">
            {index + 1} / {count}
          </span>
          <span className="sr-only">{position(index + 1, count)}</span>
        </span>
      )}
      {!isWaiting(item) && (
        <span className="max-w-[60ch] text-[13px] leading-[18px] text-white/70">
          {captionOf(item)}
        </span>
      )}
    </div>
  )
}

type ImageViewerProps = {
  items: MediaItem[]
  index?: number
  defaultIndex?: number
  onIndexChange?: (index: number) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onDownload?: (item: MediaItem, index: number) => void
  /** More buttons next to Download, such as those of a generated image: use `ImageViewerAction`. */
  actions?: (item: MediaItem, index: number) => React.ReactNode
  /** Opens inside the parent's frame (preview, side panel): traps Tab without locking the page. */
  inline?: boolean
  /** Inline and mounted open, it takes focus and traps Tab. `false` leaves both free until it next opens (demo, restored state). */
  autoFocus?: boolean
  title?: string
  className?: string
}

/* Esc closes, arrows switch (or pan, when zoomed), + and - zoom, 0 fits. Closing resets the zoom. */
function ImageViewer({
  items,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  open,
  defaultOpen,
  onOpenChange,
  onDownload,
  actions,
  inline = false,
  autoFocus,
  title,
  className,
}: ImageViewerProps) {
  const words = useKitText(imageViewerText)
  const mount = useMountFocus({ inline, autoFocus, open, defaultOpen })
  const [rawIndex, setIndex] = useControllableState({
    value: indexProp,
    defaultValue: defaultIndex,
    onChange: onIndexChange,
  })
  const count = items.length
  const index = Math.min(Math.max(rawIndex, 0), Math.max(count - 1, 0))
  const item = items[index]
  const media = React.useRef<HTMLElement | null>(null)
  const closeRef = React.useRef<HTMLButtonElement>(null)
  const [zoom, setZoom] = React.useState({ index, view: FIT })
  const view = zoom.index === index ? zoom.view : FIT
  const setView = (next: View) =>
    setZoom({ index, view: settle(next, media.current) })
  const go = (step: number) => setIndex((index + step + count) % count)
  const onKeyDown = (event: React.KeyboardEvent) => {
    const action = keyAction(event.key, { view, item, count, setView, go })
    if (!action || ownsKeys(event.target as Element, event.currentTarget))
      return
    event.preventDefault()
    action()
  }
  if (!item) return null
  const description = describe(item, count, words)
  return (
    <Dialog
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(next) => {
        if (!next) {
          setZoom({ index, view: FIT })
          mount.wake()
        }
        onOpenChange?.(next)
      }}
      modal={mount.modal}
      closeOnOutsidePress={!inline}
    >
      <DialogContent
        inline={inline}
        aria-modal={mount.quiet ? undefined : "true"}
        showBackdrop={false}
        showCloseButton={false}
        initialFocus={mount.quiet ? "none" : () => closeRef.current}
        onKeyDown={onKeyDown}
        data-slot="image-viewer"
        className={cn(
          "m-0 block size-full max-h-none max-w-none overflow-hidden rounded-none border-0 p-0 text-white shadow-none outline-none",
          "transition-opacity duration-150 data-ending-style:translate-y-0 data-ending-style:scale-100 data-starting-style:translate-y-0 data-starting-style:scale-100 reduced-motion:transition-none",
          /* Inline, the background is opaque: the overlay would let the preview below show through, light in the light theme. */
          inline
            ? "absolute inset-0 rounded-[inherit] bg-video [--edge:12px] [--foot:14px]"
            : "fixed inset-0 bg-media-scrim [--edge:max(1rem,env(safe-area-inset-top))] [--foot:max(1rem,env(safe-area-inset-bottom))]",
          className,
        )}
      >
        <DialogTitle className="sr-only">{title ?? words.title}</DialogTitle>
        {description && (
          <DialogDescription className="sr-only">
            {description}
          </DialogDescription>
        )}
        <ViewerStage
          key={`${index}-${item.src}`}
          item={item}
          view={view}
          onViewChange={setView}
          mediaRef={media}
          inline={inline}
        />
        <Controls
          zoomed={view.scale > 1}
          paging={count > 1}
          onFit={() => setView(FIT)}
          onDownload={onDownload && (() => onDownload(item, index))}
          go={go}
          closeRef={closeRef}
          actions={actions?.(item, index)}
        />
        <Footer item={item} index={index} count={count} />
      </DialogContent>
    </Dialog>
  )
}

export type { MediaItem } from "./image-viewer.media"
export type { ImageViewerActionProps, ImageViewerProps }
export { ImageViewer, ImageViewerAction, imageViewerText }
