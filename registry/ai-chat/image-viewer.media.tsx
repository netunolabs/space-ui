"use client"

import {
  type Icon,
  IconMaximize,
  IconPhotoOff,
  IconPlayerPauseFilled,
  IconPlayerPlayFilled,
  IconVolume,
  IconVolumeOff,
} from "@tabler/icons-react"
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider"
import { cn } from "cn"
import * as React from "react"

import { useKitText } from "@/components/ui/kit-text"

import { Spinner } from "./activity-motion"
import { formatClock } from "./chat-format"
import { chatTimeText } from "./chat-time.text"
import { useImageLoad } from "./image-viewer.state"
import { imageViewerText } from "./image-viewer.text"

type MediaItem = {
  /** Together with the index, identifies the item in lists; without it, `src` is used. */
  id?: string
  src?: string
  /** Describes the image: becomes the `alt` and, without `caption`, the caption in the viewer. */
  alt: string
  caption?: string
  /** The file name, such as "holiday-kit-photo-1.jpg": the name of the thumbnail. */
  name?: string
  kind?: "image" | "video"
  poster?: string
  /** Seconds of video. */
  duration?: number
  width?: number
  height?: number
  /** Still arriving (sending, generating): shows the waiting frame. */
  pending?: boolean
}

type View = { scale: number; x: number; y: number }

const isWaiting = (item: MediaItem) =>
  !!item.pending || !(item.src || item.poster)

const tile =
  "grid size-40 place-items-center gap-2 rounded-xl bg-media-control text-sm text-white/70 [grid-area:1/1]"

function LoadingTile() {
  const words = useKitText(imageViewerText)
  return (
    <div role="img" aria-label={words.loading} className={tile}>
      <Spinner className="size-5" />
    </div>
  )
}

function UnavailableTile() {
  const words = useKitText(imageViewerText)
  return (
    <div
      role="img"
      aria-label={words.unavailable}
      className={cn(tile, "w-auto grid-flow-col px-6")}
    >
      <IconPhotoOff aria-hidden="true" stroke={1.75} className="size-5" />
      {words.unavailable}
    </div>
  )
}

type ImageProps = {
  item: MediaItem
  mediaRef: React.RefObject<HTMLElement | null>
  view: View
}

function ViewerImage({ item, mediaRef, view }: ImageProps) {
  const load = useImageLoad(item.src)
  const track = load.ref
  const ref = React.useCallback(
    (node: HTMLImageElement | null) => {
      mediaRef.current = node
      track(node)
    },
    [mediaRef, track],
  )
  if (load.state === "failed") return <UnavailableTile />
  return (
    <>
      {load.state === "loading" && <LoadingTile />}
      <img
        ref={ref}
        src={item.src}
        alt={item.alt}
        width={item.width}
        height={item.height}
        draggable={false}
        onLoad={load.onLoad}
        onError={load.onError}
        style={{
          transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
        }}
        className={cn(
          "h-auto max-h-full w-auto max-w-full bg-[repeating-conic-gradient(var(--accent)_0_25%,var(--surface-recessed)_0_50%)] bg-size-[16px_16px] object-contain select-none [grid-area:1/1]",
          load.state === "loading" && "opacity-0",
        )}
      />
    </>
  )
}

type BarButtonProps = { label: string; icon: Icon; onClick: () => void }

function BarButton({ label, icon: Glyph, onClick }: BarButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="-mx-1 grid size-6 shrink-0 place-items-center rounded-md outline-none hover:bg-media-control-hover focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Glyph aria-hidden="true" stroke={1.75} className="size-3.5" />
    </button>
  )
}

type Playback = { playing: boolean; time: number; length: number }

/* Safari on iPhone has no `requestFullscreen` on video, only `webkitEnterFullscreen`. */
type AppleVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void }

const fullscreen = (node: AppleVideo | null) => {
  if (!node) return
  if (node.requestFullscreen) {
    node.requestFullscreen().catch(() => undefined)
    return
  }
  try {
    node.webkitEnterFullscreen?.()
  } catch {
    // Without metadata, Safari throws InvalidStateError: the tap has no effect, like the rejected promise of requestFullscreen.
  }
}

function MuteButton({
  muted,
  onChange,
}: {
  muted: boolean
  onChange: (muted: boolean) => void
}) {
  const words = useKitText(imageViewerText)
  return (
    <BarButton
      label={muted ? words.unmute : words.mute}
      icon={muted ? IconVolumeOff : IconVolume}
      onClick={() => onChange(!muted)}
    />
  )
}

/* The frame follows the given ratio inside the stage (a size container); without dimensions, 16:9 with no cropping. */
function ViewerVideo({ item }: { item: MediaItem }) {
  const words = useKitText(imageViewerText)
  const { duration: spokenTime } = useKitText(chatTimeText)
  const video = React.useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = React.useState(false)
  const [state, setState] = React.useState<Playback>({
    playing: false,
    time: 0,
    length: item.duration ?? 0,
  })
  const patch = (next: Partial<Playback>) =>
    setState((now) => ({ ...now, ...next }))
  const known = !!(item.width && item.height)
  const ratio = known ? Number(item.width) / Number(item.height) : 16 / 9
  const toggle = () => {
    const node = video.current
    if (!node) return
    if (node.paused) node.play().catch(() => patch({ playing: false }))
    else node.pause()
  }
  const seek = (time: number) => {
    if (video.current) video.current.currentTime = time
    patch({ time })
  }
  return (
    <div
      data-slot="image-viewer-video"
      style={{
        width: `min(100cqw, calc(100cqh * ${ratio}))`,
        aspectRatio: ratio,
      }}
      className="relative overflow-hidden rounded-sm bg-video [grid-area:1/1]"
    >
      <video
        ref={video}
        src={item.src}
        poster={item.poster}
        preload="metadata"
        playsInline
        muted={muted}
        aria-label={item.alt}
        onClick={toggle}
        onPlay={() => patch({ playing: true })}
        onPause={() => patch({ playing: false })}
        onTimeUpdate={(event) =>
          patch({ time: event.currentTarget.currentTime })
        }
        onLoadedMetadata={(event) => {
          const { duration } = event.currentTarget
          if (Number.isFinite(duration)) patch({ length: duration })
        }}
        className={cn("size-full", known ? "object-cover" : "object-contain")}
      />
      {!state.playing && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 m-auto grid size-14 place-items-center rounded-full bg-media-control text-white"
        >
          <IconPlayerPlayFilled className="size-5" />
        </span>
      )}
      <div className="absolute inset-x-0 bottom-0 flex h-8 items-center gap-2.5 bg-media-control px-2.5 text-xs text-white">
        <BarButton
          label={state.playing ? words.pause : words.play}
          icon={state.playing ? IconPlayerPauseFilled : IconPlayerPlayFilled}
          onClick={toggle}
        />
        <span className="whitespace-nowrap tabular-nums">
          {formatClock(state.time)} / {formatClock(state.length)}
        </span>
        <Slider
          value={state.time}
          max={Math.max(state.length, 1)}
          format={(seconds) => spokenTime(seconds, { style: "long" })}
          onValueChange={(time) => seek(Number(time))}
          className="min-w-0 flex-1"
        >
          <SliderControl className="flex h-4 items-center">
            <SliderTrack className="relative h-0.75 w-full rounded-full bg-current/30">
              <SliderIndicator className="h-full rounded-full bg-current" />
              <SliderThumb
                aria-label={words.position}
                className="top-1/2 size-2.5 -translate-y-1/2 rounded-full bg-current has-focus-visible:ring-2 has-focus-visible:ring-ring"
              />
            </SliderTrack>
          </SliderControl>
        </Slider>
        <MuteButton muted={muted} onChange={setMuted} />
        <BarButton
          label={words.fullScreen}
          icon={IconMaximize}
          onClick={() => fullscreen(video.current)}
        />
      </div>
    </div>
  )
}

/* The waiting frame covers what is still arriving and the image still loading. */
function ViewerMedia(props: ImageProps) {
  if (isWaiting(props.item)) return <LoadingTile />
  if (props.item.kind === "video") return <ViewerVideo item={props.item} />
  return <ViewerImage {...props} />
}

export type { MediaItem, View }
export { isWaiting, ViewerMedia }
