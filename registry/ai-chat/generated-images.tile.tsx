"use client"

import {
  type Icon,
  IconAlertTriangle,
  IconArrowsMaximize,
  IconCheck,
  IconDownload,
  IconRefresh,
  IconWand,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { Skeleton } from "./activity-motion"
import { useRetryFocus } from "./chat-hooks"
import { IconAction } from "./icon-action"

type GeneratedImageState =
  | "ready"
  | "queued"
  | "generating"
  | "redoing"
  | "upscaling"
  | "failed"

type GeneratedImageVersion = { src: string; alt?: string }

type GeneratedImage = {
  id: string
  src?: string
  alt: string
  /** Every version, from the first to the current one, after a redo: the viewer switches between them with ‹ 1/2 ›. */
  versions?: GeneratedImageVersion[]
  state?: GeneratedImageState
  /** From 0 to 100, on the 2px bar of the busy tile. */
  progress?: number
  /** The dimensions after upscaling, such as "2160×2700": becomes the "2x · 2160×2700" badge. */
  upscaled?: string
}

type TileHandlers = {
  onRedo?: (id: string) => void
  onVariations?: (id: string) => void
  onUpscale?: (id: string) => void
  onDownload?: (id: string) => void
  onRetry?: (id: string) => void
}

const busyWords: Partial<Record<GeneratedImageState, string>> = {
  queued: "Queued",
  generating: "Generating",
  redoing: "Redoing",
  upscaling: "Upscaling 2x",
}

function tileLabel(image: GeneratedImage, place: string, selected: boolean) {
  const state = image.state ?? "ready"
  if (state === "failed") return `${place}, couldn't be generated`
  const busy = busyWords[state]
  if (busy) return `${place}, ${busy.toLocaleLowerCase("en-US")}`
  return selected ? `${place}, selected` : place
}

/* Upscaling runs over the image, with the white text of the media token; the others cover the tile with the shimmer. */
function BusyCover({ image }: { image: GeneratedImage }) {
  const state = image.state ?? "ready"
  const over = state === "upscaling"
  return (
    <span
      className={cn(
        "absolute inset-0 z-1 grid place-content-center overflow-hidden text-xs",
        over
          ? "bg-media-control text-white"
          : "bg-surface-recessed text-muted-foreground",
      )}
    >
      {!over && (
        <Skeleton
          variant="shimmer"
          className="absolute inset-0 h-auto rounded-none"
        />
      )}
      <span className="relative">{busyWords[state]}</span>
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-x-0 bottom-0 h-0.5",
          over ? "bg-current/30" : "bg-foreground/8",
        )}
      >
        <span
          className={cn(
            "block h-full transition-[width] duration-300 reduced-motion:transition-none",
            over ? "bg-current" : "bg-status-info",
          )}
          style={{ width: `${image.progress ?? 0}%` }}
        />
      </span>
    </span>
  )
}

function FailedCover({ onRetry }: { onRetry?: () => void }) {
  return (
    <span className="absolute inset-0 grid place-content-center justify-items-center gap-1.5 p-2 text-center text-xs leading-4 text-muted-foreground">
      <IconAlertTriangle
        aria-hidden="true"
        stroke={1.75}
        className="size-4 text-status-warning-text"
      />
      Couldn't generate
      {onRetry && (
        <Button variant="raised" size="xs" onClick={onRetry}>
          Try again
        </Button>
      )}
    </span>
  )
}

const TOUCH_QUERY = "(hover: none), (pointer: coarse)"

const chip =
  "pointer-events-none absolute top-1.5 z-2 h-4.5 rounded-md bg-media-scrim px-1.5 text-[11px] leading-4.5 text-white tabular-nums"

type ActionBarProps = TileHandlers & {
  image: GeneratedImage
  number: number
  selected: boolean
  onToggle: () => void
  below: boolean
}

function ActionBar({
  image,
  number,
  selected,
  onToggle,
  below,
  ...handlers
}: ActionBarProps) {
  const run = (handler?: (id: string) => void) =>
    handler && (() => handler(image.id))
  const actions: [string, string, Icon, (() => void) | undefined][] = [
    ["Redo", `image ${number}`, IconRefresh, run(handlers.onRedo)],
    ["Variations", `of image ${number}`, IconWand, run(handlers.onVariations)],
    [
      "Upscale 2x",
      `image ${number}`,
      IconArrowsMaximize,
      run(handlers.onUpscale),
    ],
    ["Download", `image ${number}`, IconDownload, run(handlers.onDownload)],
  ]
  const look = below
    ? "aria-pressed:bg-state-active"
    : "text-white hover:bg-media-control hover:text-white aria-pressed:bg-paper aria-pressed:text-paper-ink"
  return (
    <div
      data-slot="generated-image-actions"
      className={cn(
        "flex gap-0.5",
        below
          ? "justify-between"
          : "pointer-events-none absolute inset-x-0 bottom-0 z-2 h-10 items-end justify-center bg-linear-to-t from-media-control to-transparent px-1 pb-1.5 opacity-0 transition-opacity duration-150 group-focus-within/tile:pointer-events-auto group-focus-within/tile:opacity-100 group-hover/tile:pointer-events-auto group-hover/tile:opacity-100 reduced-motion:transition-none",
      )}
    >
      <IconAction
        label={`Select image ${number}`}
        tooltip="Select"
        icon={IconCheck}
        pressed={selected}
        onPressedChange={onToggle}
        className={look}
      />
      {actions.map(
        ([verb, object, glyph, onClick]) =>
          onClick && (
            <IconAction
              key={verb}
              label={`${verb} ${object}`}
              tooltip={verb}
              icon={glyph}
              onClick={onClick}
              className={look}
            />
          ),
      )}
    </div>
  )
}

function TileMarks({
  image,
  number,
  selected,
}: {
  image: GeneratedImage
  number: number
  selected: boolean
}) {
  return (
    <>
      <span
        aria-hidden="true"
        className={cn(chip, "left-1.5 min-w-4.5 text-center font-medium")}
      >
        {number}
      </span>
      {image.upscaled && (
        <span className={cn(chip, "left-7")}>2x · {image.upscaled}</span>
      )}
      {selected && (
        <span
          aria-hidden="true"
          className="absolute top-1.5 right-1.5 z-2 grid size-5 place-items-center rounded-full bg-foreground text-background"
        >
          <IconCheck stroke={2.5} className="size-3" />
        </span>
      )}
    </>
  )
}

type GeneratedImageTileProps = TileHandlers & {
  image: GeneratedImage
  index: number
  total: number
  ratio: string
  selected: boolean
  focusable: boolean
  below: boolean
  /** The id of the text "Space selects, Enter enlarges", shared by every tile. */
  hintId: string
  onToggle: () => void
  onOpen: () => void
  onFocus: () => void
  onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => void
}

function TileContent({
  image,
  onRetry,
}: Pick<TileHandlers, "onRetry"> & { image: GeneratedImage }) {
  const state = image.state ?? "ready"
  const showsImage =
    Boolean(image.src) &&
    (state === "ready" || state === "upscaling" || state === "redoing")
  return (
    <>
      {showsImage && (
        <img
          src={image.src}
          alt={image.alt}
          draggable={false}
          className="absolute inset-0 size-full object-cover"
        />
      )}
      {state in busyWords && <BusyCover image={image} />}
      {state === "failed" && (
        <FailedCover onRetry={onRetry && (() => onRetry(image.id))} />
      )}
    </>
  )
}

/* Redo, Upscale 2x and Try again go away when the app changes the image state: focus stays on the tile. */
function useArmedHandlers(props: GeneratedImageTileProps, state: string) {
  const box = React.useRef<HTMLDivElement>(null)
  const arm = useRetryFocus(state, { container: box })
  const armed = (handler?: (id: string) => void) =>
    handler &&
    ((id: string) => {
      arm()
      handler(id)
    })
  const handlers: TileHandlers = {
    onRedo: armed(props.onRedo),
    onUpscale: armed(props.onUpscale),
    onRetry: armed(props.onRetry),
  }
  return { box, handlers }
}

/* The tile is a group that takes focus: Space selects, Enter opens; the buttons inside stay in the Tab order. */
function GeneratedImageTile(props: GeneratedImageTileProps) {
  const { image, index, total, ratio, selected, focusable, below } = props
  const state = image.state ?? "ready"
  const number = index + 1
  const ready = state === "ready" || state === "upscaling"
  const { box, handlers } = useArmedHandlers(props, state)
  const tile = (
    // biome-ignore lint/a11y/useSemanticElements: a group with roving focus, which opens and selects the image, is not a fieldset.
    <div
      ref={box}
      role="group"
      aria-label={tileLabel(image, `Image ${number} of ${total}`, selected)}
      aria-describedby={ready ? props.hintId : undefined}
      tabIndex={focusable ? 0 : -1}
      data-slot="generated-image"
      data-state={state}
      data-selected={selected || undefined}
      onFocus={(event) =>
        event.target === event.currentTarget && props.onFocus()
      }
      onKeyDown={props.onKeyDown}
      onClick={(event) => {
        if (ready && !(event.target as Element).closest("button"))
          props.onOpen()
      }}
      style={{ aspectRatio: ratio }}
      className={cn(
        "group/tile relative overflow-hidden rounded-lg bg-surface-recessed outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "after:pointer-events-none after:absolute after:inset-0 after:z-3 after:rounded-[inherit] after:inset-ring after:inset-ring-foreground/6",
        selected &&
          "after:shadow-[inset_0_0_0_3px_var(--background)] after:inset-ring-2 after:inset-ring-foreground",
        ready && "cursor-zoom-in",
      )}
    >
      <TileContent image={image} onRetry={handlers.onRetry} />
      <TileMarks image={image} number={number} selected={selected} />
      {state === "ready" && !below && (
        <ActionBar {...props} {...handlers} number={number} />
      )}
    </div>
  )
  if (!below) return tile
  return (
    <div className="grid min-w-0 gap-0.5">
      {tile}
      {state === "ready" && (
        <ActionBar {...props} {...handlers} number={number} />
      )}
    </div>
  )
}

export type {
  GeneratedImage,
  GeneratedImageState,
  GeneratedImageVersion,
  TileHandlers,
}
export { GeneratedImageTile, TOUCH_QUERY }
