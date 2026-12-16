"use client"

import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react"
import { CarouselNext, CarouselPrevious } from "@ui-sdk/react/carousel"
import { useShortcutHint } from "@ui-sdk/react/shortcuts"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselViewport,
} from "@/components/ui/carousel"
import { Kbd } from "@/components/ui/kbd"
import { Textarea } from "@/components/ui/textarea"

import { Skeleton } from "./activity-motion"
import { useAnnouncer } from "./announcer"
import { formatCount, formatNumber } from "./chat-format"
import { ImageViewer, type MediaItem } from "./image-viewer"
import { useViewerState } from "./image-viewer.state"

const HASHTAG = /(#[\p{L}\p{N}_]+)/u
const IS_HASHTAG = /^#[\p{L}\p{N}_]+$/u

const countHashtags = (text: string) =>
  text.split(HASHTAG).filter((part) => IS_HASHTAG.test(part)).length

function tokens(text: string) {
  const out: { at: number; text: string; tag: boolean }[] = []
  let at = 0
  for (const part of text.split(HASHTAG)) {
    if (part) out.push({ at, text: part, tag: IS_HASHTAG.test(part) })
    at += part.length
  }
  return out
}

/* The network's cut: Instagram folds the caption at around 125 characters. */
const FOLD = 125

/* "more" goes away on open: the focus moves to the caption and doesn't fall to the top of the page. */
function PostCaption({ handle, text }: { handle: string; text: string }) {
  const [open, setOpen] = React.useState(false)
  const paragraph = React.useRef<HTMLParagraphElement>(null)
  const folded = !open && text.length > FOLD
  const cut = Math.max(text.lastIndexOf(" ", FOLD), FOLD / 2)
  const shown = folded ? text.slice(0, cut).trimEnd() : text
  return (
    <p
      ref={paragraph}
      tabIndex={-1}
      data-slot="post-caption"
      className="px-3 pt-1 pb-2.5 text-sm leading-5 wrap-anywhere whitespace-pre-line outline-none"
    >
      <b className="font-semibold">{handle}</b>{" "}
      {tokens(shown).map((token) =>
        token.tag ? (
          <span key={token.at} className="text-status-info-text">
            {token.text}
          </span>
        ) : (
          <React.Fragment key={token.at}>{token.text}</React.Fragment>
        ),
      )}
      {folded && (
        <>
          …{" "}
          <button
            type="button"
            aria-label="Read more of the caption"
            onClick={() => {
              paragraph.current?.focus()
              setOpen(true)
            }}
            className="rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            more
          </button>
        </>
      )}
    </p>
  )
}

type CaptionEditorProps = {
  initial: string
  limit: number
  onSave: (caption: string) => void
  onCancel: () => void
}

/* Crossing the limit is announced once each way; the exact number is in the counter. */
function CaptionEditor({
  initial,
  limit,
  onSave,
  onCancel,
}: CaptionEditorProps) {
  const [draft, setDraft] = React.useState(initial)
  const { announce, region } = useAnnouncer()
  const save = useShortcutHint("mod+enter")
  const field = React.useRef<HTMLTextAreaElement>(null)
  React.useEffect(() => {
    const node = field.current
    node?.focus()
    node?.setSelectionRange(node.value.length, node.value.length)
  }, [])
  const over = draft.length > limit
  const change = (next: string) => {
    if (next.length > limit !== over)
      announce(
        next.length > limit
          ? `Over the limit by ${formatCount(next.length - limit, "character", "characters")}`
          : "Back within the limit",
      )
    setDraft(next)
  }
  return (
    <div data-slot="post-caption-editor" className="grid gap-2 px-3 pt-1 pb-3">
      <Textarea
        ref={field}
        aria-label="Post caption"
        aria-keyshortcuts={`${save.ariaKeyshortcuts} Escape`}
        value={draft}
        onValueChange={change}
        autoResize
        onKeyDown={(event) => {
          const isSave =
            event.key === "Enter" && (event.metaKey || event.ctrlKey)
          if (event.key !== "Escape" && !isSave) return
          event.preventDefault()
          if (isSave) onSave(draft)
          else onCancel()
        }}
        className="max-h-55 min-h-26 resize-none px-2.5 py-2 text-sm leading-5 md:text-sm"
      />
      <div className="flex items-center gap-2">
        <span
          className={cn(
            "text-xs tabular-nums",
            over ? "text-status-danger-text" : "text-muted-foreground",
          )}
        >
          {formatNumber(draft.length)}/{formatNumber(limit)}
        </span>
        <span className="ml-auto inline-flex items-center gap-1 text-xs text-faint-foreground max-sm:hidden">
          <Kbd>{save.text}</Kbd> saves · <Kbd>Esc</Kbd> cancels
        </span>
        <Button
          variant="quiet"
          size="compact"
          className="max-sm:ml-auto"
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button variant="raised" size="compact" onClick={() => onSave(draft)}>
          Save
        </Button>
      </div>
      {region}
    </div>
  )
}

/* The arrows come from ui-sdk: the kit's are outline buttons at half opacity, and these sit over the photo and disappear at the ends. */
const arrow =
  "absolute top-1/2 z-10 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-paper text-paper-ink shadow-control outline-none focus-visible:ring-[3px] focus-visible:ring-ring data-disabled:not-focus:hidden"

type PostMediaProps = {
  media: MediaItem[]
  ratio: string
  pending?: boolean
  onOpenMedia?: (index: number, item: MediaItem) => void
}

function Dots({ page, media }: { page: number; media: MediaItem[] }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-5 items-center justify-center gap-1"
    >
      {media.map((item, index) => (
        <span
          key={`${index}-${item.id ?? item.src}`}
          className={cn(
            "size-1.5 rounded-full",
            index === page - 1 ? "bg-foreground" : "bg-input",
          )}
        />
      ))}
    </div>
  )
}

/* A video without a poster shows the first frame of the file itself. */
function Slide({ item }: { item: MediaItem }) {
  if (item.kind === "video" && !item.poster)
    return (
      <video
        src={item.src}
        aria-label={item.alt}
        preload="metadata"
        muted
        playsInline
        className="size-full object-cover"
      />
    )
  return (
    <img
      src={item.poster ?? item.src}
      alt={item.alt}
      draggable={false}
      className="size-full object-cover"
    />
  )
}

/* Focusable from code: it takes the focus from the viewer that closed when the media started loading again. */
function WaitingMedia({
  ratio,
  frameRef,
}: {
  ratio: string
  frameRef: (node: HTMLElement | null) => void
}) {
  return (
    <div
      ref={frameRef}
      role="img"
      tabIndex={-1}
      aria-label="Loading media"
      style={{ aspectRatio: ratio }}
      className="bg-surface-recessed outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset"
    >
      <Skeleton className="size-full rounded-none bg-surface-recessed" />
    </div>
  )
}

/* The viewport's focus ring is an ::after on top of the photos: on the viewport itself, they would cover it. */
const mediaFrame =
  "relative after:pointer-events-none after:absolute after:inset-0 after:z-1 has-[[data-slot=carousel-viewport]:focus-visible]:after:inset-ring-[3px] has-[[data-slot=carousel-viewport]:focus-visible]:after:inset-ring-ring"

/* Arrows, dragging and the arrow keys in the viewer change the photo; a click or Enter enlarges it. */
function PostMedia({ media, ratio, pending, onOpenMedia }: PostMediaProps) {
  const [rawPage, setPage] = React.useState(1)
  const count = media.length
  const current = React.useRef<HTMLElement | null>(null)
  const hold = (node: HTMLElement | null) => {
    current.current = node
  }
  const [viewer, openAt] = useViewerState(
    pending ? 0 : count,
    () => current.current,
  )
  const page = Math.min(rawPage, Math.max(count, 1))
  if (pending || count === 0)
    return <WaitingMedia ratio={ratio} frameRef={hold} />
  const open = () =>
    onOpenMedia ? onOpenMedia(page - 1, media[page - 1]) : openAt(page - 1)
  return (
    <>
      <Carousel aria-label="Post media" page={page} onPageChange={setPage}>
        <div
          data-slot="post-media"
          style={{ aspectRatio: ratio }}
          className={mediaFrame}
        >
          <CarouselViewport
            ref={hold}
            onClick={open}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.target !== event.currentTarget)
                return
              event.preventDefault()
              open()
            }}
            className="h-full cursor-zoom-in bg-surface-recessed focus-visible:ring-0"
          >
            <CarouselContent className="h-full gap-0">
              {media.map((item, index) => (
                <CarouselItem
                  key={`${index}-${item.id ?? item.src}`}
                  aria-label={`Image ${index + 1} of ${count}`}
                  className="h-full"
                >
                  <Slide item={item} />
                </CarouselItem>
              ))}
            </CarouselContent>
          </CarouselViewport>
        </div>
        {count > 1 && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2.5 right-2.5 h-5 rounded-full bg-media-scrim px-1.75 text-[11px] leading-5 text-white tabular-nums"
            >
              {page}/{count}
            </span>
            <CarouselPrevious
              aria-label="Previous image"
              className={cn(arrow, "left-2")}
            >
              <IconChevronLeft
                aria-hidden="true"
                stroke={2}
                className="size-4"
              />
            </CarouselPrevious>
            <CarouselNext
              aria-label="Next image"
              className={cn(arrow, "right-2")}
            >
              <IconChevronRight
                aria-hidden="true"
                stroke={2}
                className="size-4"
              />
            </CarouselNext>
          </>
        )}
      </Carousel>
      {count > 1 && <Dots page={page} media={media} />}
      {!onOpenMedia && (
        <ImageViewer items={media} title="Post media" {...viewer} />
      )}
    </>
  )
}

export { CaptionEditor, countHashtags, PostCaption, PostMedia }
