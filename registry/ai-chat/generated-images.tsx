"use client"

import { IconClock, IconCoins, IconPalette } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { useAnnouncer } from "./announcer"
import { formatCount, formatNumber } from "./chat-format"
import {
  useControllableState,
  useMediaQuery,
  useRetryFocus,
} from "./chat-hooks"
import { textLink } from "./chat-prose"
import {
  type GeneratedImage,
  GeneratedImageTile,
  type GeneratedImageVersion,
  type TileHandlers,
  TOUCH_QUERY,
} from "./generated-images.tile"
import {
  type EditHandlers,
  GeneratedViewer,
  useImageEdits,
} from "./generated-images.viewer"
import { useViewerState } from "./image-viewer.state"
import {
  WorkRowHeader,
  WorkRowIcon,
  WorkRowRoot,
  WorkRowTally,
  WorkRowTitle,
  WorkRowVerb,
} from "./work-row"

type GenerationStatus =
  | "queued"
  | "generating"
  | "ready"
  | "blocked"
  | "no-credits"

const isReady = (image: GeneratedImage) =>
  (image.state ?? "ready") === "ready" || image.state === "upscaling"

type HeaderProps = {
  status: GenerationStatus
  count: number
  ratio: string
  done: number
  queueAhead?: number
}

function GenerationHeader({
  status,
  count,
  ratio,
  done,
  queueAhead,
}: HeaderProps) {
  const what = `${formatCount(count, "image", "images")} · ${ratio}`
  const rows = {
    queued: { icon: IconClock, text: `Queued: ${what}`, tone: "live" },
    generating: { icon: IconPalette, text: `Generating ${what}`, tone: "live" },
    blocked: {
      icon: IconPalette,
      text:
        count === 1
          ? "The image wasn't generated"
          : `Didn't generate ${formatCount(count, "image", "images")}`,
      tone: "live",
    },
    "no-credits": {
      icon: IconCoins,
      text: "Not enough image credits",
      tone: "strong",
    },
    ready: undefined,
  } as const
  const row = rows[status]
  if (!row) return null
  const tally =
    status === "generating"
      ? `${formatNumber(done)} of ${formatNumber(count)} ready`
      : status === "queued" && queueAhead !== undefined
        ? formatCount(queueAhead, "request ahead", "requests ahead")
        : undefined
  return (
    <WorkRowRoot
      status={status === "generating" ? "running" : "done"}
      tone={row.tone}
    >
      <WorkRowHeader className="px-0">
        <WorkRowIcon icon={row.icon} />
        <WorkRowTitle>
          <WorkRowVerb>{row.text}</WorkRowVerb>
        </WorkRowTitle>
        {tally && <WorkRowTally>{tally}</WorkRowTally>}
      </WorkRowHeader>
    </WorkRowRoot>
  )
}

type GeneratedImagesProps = TileHandlers &
  EditHandlers & {
    images: GeneratedImage[]
    status?: GenerationStatus
    /** "4:5": goes into the text and sets the aspect ratio of the tiles. */
    ratio?: string
    prompt?: string
    /** How many images the request has; without it, the ones in the list. */
    count?: number
    queueAhead?: number
    /** Why it was blocked or ran out of credits, in plain text. */
    reason?: React.ReactNode
    credits?: { used: number; left: number }
    /** How many can be generated with the credits left. */
    affordable?: number
    selected?: string[]
    defaultSelected?: string[]
    onSelectedChange?: (ids: string[]) => void
    /** `auto` puts the actions below each tile on touch and over the image with a mouse. */
    actions?: "auto" | "overlay" | "below"
    onUse?: (ids: string[]) => void
    onEditPrompt?: () => void
    onCancel?: () => void
    onGenerateAffordable?: () => void
    onSeePlans?: () => void
    className?: string
  }

const none: string[] = []

/* Speaks when everything settles after something was in progress; counts only the ready ones. */
function useArrivalAnnouncement(images: GeneratedImage[]) {
  const { announce, region } = useAnnouncer()
  const failed = images.filter((image) => image.state === "failed").length
  const ready = images.filter(isReady).length
  const settled = images.length > 0 && ready + failed === images.length
  const busy = React.useRef(!settled)
  React.useEffect(() => {
    if (!settled) busy.current = true
    if (!settled || !busy.current) return
    busy.current = false
    const done = formatCount(ready, "image ready", "images ready")
    announce(
      failed ? `${done}, ${formatCount(failed, "failed", "failed")}` : done,
    )
  }, [settled, ready, failed, announce])
  return region
}

function StatusBlock(
  props: GeneratedImagesProps & { count: number; onArm: () => void },
) {
  const { status = "ready", reason, affordable, onCancel, onEditPrompt } = props
  return (
    <>
      {reason && (
        <p className="mt-0.5 text-[13px] leading-[18px] text-muted-foreground">
          {reason}
        </p>
      )}
      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        {status === "queued" && onCancel && (
          <Button variant="quiet" size="xs" onClick={onCancel}>
            Cancel
          </Button>
        )}
        {status === "blocked" && onEditPrompt && (
          <Button variant="raised" size="xs" onClick={onEditPrompt}>
            Edit request
          </Button>
        )}
        {status === "no-credits" &&
          affordable !== undefined &&
          affordable > 0 && (
            <Button
              variant="raised"
              size="xs"
              onClick={() => {
                props.onArm()
                props.onGenerateAffordable?.()
              }}
            >
              Generate {formatCount(affordable, "image", "images")}
            </Button>
          )}
        {status === "no-credits" && props.onSeePlans && (
          <Button variant="quiet" size="xs" onClick={props.onSeePlans}>
            View plans
          </Button>
        )}
      </div>
    </>
  )
}

function PromptLine(props: GeneratedImagesProps & { count: number }) {
  const { prompt, ratio = "4:5", count, onEditPrompt } = props
  return (
    <p className="mt-0.5 text-[13px] leading-[18px] text-muted-foreground">
      Generated with: {prompt} · {ratio} ·{" "}
      {formatCount(count, "image", "images")}
      {onEditPrompt && (
        <>
          {" · "}
          <button type="button" onClick={onEditPrompt} className={textLink}>
            Edit request
          </button>
        </>
      )}
    </p>
  )
}

type FooterProps = Pick<GeneratedImagesProps, "credits" | "onUse"> & {
  chosen: string[]
  failed: boolean
}

function GridFooter({ chosen, credits, failed, onUse }: FooterProps) {
  const label =
    chosen.length === 0
      ? "Use in the post"
      : chosen.length === 1
        ? "Use 1 in the post"
        : `Use ${chosen.length} in the carousel`
  return (
    <div className="mt-2.5 flex flex-wrap items-center gap-3">
      {onUse && (
        <Button
          size="compact"
          disabled={chosen.length === 0}
          onClick={() => onUse(chosen)}
        >
          {label}
        </Button>
      )}
      {credits && (
        <span className="text-xs text-muted-foreground tabular-nums">
          Used {formatCount(credits.used, "credit", "credits")} ·{" "}
          {formatNumber(credits.left)} left
          {failed && " · the failed one doesn't count"}
        </span>
      )}
    </div>
  )
}

type GridProps = GeneratedImagesProps & {
  count: number
  below: boolean
  hintId: string
  chosen: string[]
  viewable: GeneratedImage[]
  toggle: (id: string) => void
  open: (image: GeneratedImage) => void
}

/* The arrows move through the real grid (2 or 4 columns), Space selects and Enter enlarges. */
function ImageGrid(props: GridProps) {
  const {
    images,
    ratio = "4:5",
    below,
    count,
    chosen,
    viewable,
    toggle,
    open,
  } = props
  const [focusIndex, setFocusIndex] = React.useState(0)
  const grid = React.useRef<HTMLDivElement>(null)
  const onKey = (event: React.KeyboardEvent<HTMLDivElement>, index: number) => {
    if (event.target !== event.currentTarget || !grid.current) return
    const columns = getComputedStyle(grid.current).gridTemplateColumns.split(
      " ",
    ).length
    const step = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: columns,
      ArrowUp: -columns,
    }[event.key]
    const image = images[index]
    if (step === undefined && event.key !== " " && event.key !== "Enter") return
    event.preventDefault()
    if (step !== undefined)
      grid.current
        .querySelectorAll<HTMLElement>('[data-slot="generated-image"]')
        [index + step]?.focus()
    else if (event.key === "Enter" && viewable.includes(image)) open(image)
    else if (event.key === " " && (image.state ?? "ready") === "ready")
      toggle(image.id)
  }
  return (
    <div
      ref={grid}
      className={cn(
        "mt-2 grid grid-cols-2 @min-[640px]:grid-cols-4",
        below ? "gap-x-1 gap-y-2" : "gap-1",
      )}
    >
      {images.map((image, index) => (
        <GeneratedImageTile
          key={image.id}
          {...props}
          image={image}
          index={index}
          total={count}
          ratio={ratio.replace(":", " / ")}
          selected={chosen.includes(image.id)}
          focusable={index === Math.min(focusIndex, images.length - 1)}
          below={below}
          onToggle={() => toggle(image.id)}
          onOpen={() => open(image)}
          onFocus={() => setFocusIndex(index)}
          onKeyDown={(event) => onKey(event, index)}
        />
      ))}
    </div>
  )
}

function GeneratedImages(props: GeneratedImagesProps) {
  const { status = "ready", ratio = "4:5", className } = props
  const edits = useImageEdits(props.images, props)
  const { images } = edits
  const count = props.count ?? images.length
  const [picked, setPicked] = useControllableState({
    value: props.selected,
    defaultValue: props.defaultSelected ?? none,
    onChange: props.onSelectedChange,
  })
  const viewable = images.filter((image) => image.src && isReady(image))
  const [viewer, openAt] = useViewerState(viewable.length)
  const announcer = useArrivalAnnouncement(images)
  const touch = useMediaQuery(TOUCH_QUERY)
  const { actions = "auto" } = props
  const below = actions === "below" || (actions === "auto" && touch)
  const hintId = React.useId()
  const chosen = picked.filter((id) =>
    viewable.some((image) => image.id === id),
  )
  const toggle = (id: string) =>
    setPicked(
      picked.includes(id)
        ? picked.filter((other) => other !== id)
        : [...picked, id],
    )
  const open = (image: GeneratedImage) => openAt(viewable.indexOf(image))
  const ready = status === "ready"
  /* "Generate N images" goes away when the app starts generating: focus goes to the first tile, or stays in the block. */
  const root = React.useRef<HTMLDivElement>(null)
  const armStatus = useRetryFocus(status, {
    container: root,
    target: () =>
      root.current?.querySelector<HTMLElement>(
        '[data-slot="generated-image"]',
      ) ?? root.current,
  })
  return (
    <div
      ref={root}
      tabIndex={-1}
      data-slot="generated-images"
      data-status={status}
      className={cn("@container my-3 min-w-0 outline-none", className)}
    >
      <GenerationHeader
        status={status}
        count={count}
        ratio={ratio}
        done={viewable.length}
        queueAhead={props.queueAhead}
      />
      {!ready && status !== "generating" && (
        <StatusBlock {...props} count={count} onArm={armStatus} />
      )}
      {ready && props.prompt && <PromptLine {...props} count={count} />}
      {(ready || status === "generating") && (
        <ImageGrid
          {...props}
          {...{ images, count, chosen, viewable, toggle, open, below, hintId }}
        />
      )}
      {ready && (props.onUse || props.credits) && (
        <GridFooter
          chosen={chosen}
          credits={props.credits}
          failed={images.some((image) => image.state === "failed")}
          onUse={props.onUse}
        />
      )}
      <GeneratedViewer
        images={viewable}
        chosen={chosen}
        toggle={toggle}
        edits={edits}
        viewer={viewer}
        onRedo={props.onRedo}
        onVariations={props.onVariations}
        onUpscale={props.onUpscale}
        onDownload={props.onDownload}
      />
      <span id={hintId} hidden>
        Space selects, Enter enlarges.
      </span>
      {announcer}
    </div>
  )
}

export type {
  GeneratedImage,
  GeneratedImagesProps,
  GeneratedImageVersion,
  GenerationStatus,
}
export { GeneratedImages }
