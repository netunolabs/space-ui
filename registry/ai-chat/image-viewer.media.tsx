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

import { Spinner } from "./activity-motion"
import { formatClock, formatDuration } from "./chat-format"
import { useImageLoad } from "./image-viewer.state"

type MediaItem = {
  /** Junto do índice, identifica o item nas listas; sem ele, vale o `src`. */
  id?: string
  src?: string
  /** Descreve a imagem: vira o `alt` e, sem `caption`, a legenda do visualizador. */
  alt: string
  caption?: string
  /** O nome do arquivo, como "foto-kit-natal-1.jpg": o nome da miniatura. */
  name?: string
  kind?: "image" | "video"
  poster?: string
  /** Segundos do vídeo. */
  duration?: number
  width?: number
  height?: number
  /** Ainda chegando (enviando, gerando): mostra o quadro de espera. */
  pending?: boolean
}

type View = { scale: number; x: number; y: number }

const isWaiting = (item: MediaItem) =>
  !!item.pending || !(item.src || item.poster)

const tile =
  "grid size-40 place-items-center gap-2 rounded-xl bg-media-control text-sm text-white/70 [grid-area:1/1]"

function LoadingTile() {
  return (
    <div role="img" aria-label="Carregando imagem" className={tile}>
      <Spinner className="size-5" />
    </div>
  )
}

function UnavailableTile() {
  return (
    <div
      role="img"
      aria-label="Imagem indisponível"
      className={cn(tile, "w-auto grid-flow-col px-6")}
    >
      <IconPhotoOff aria-hidden="true" stroke={1.75} className="size-5" />
      Imagem indisponível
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

/* O Safari do iPhone não tem `requestFullscreen` no vídeo, só o `webkitEnterFullscreen`. */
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
    // Sem metadados, o Safari lança InvalidStateError: o toque fica sem efeito, como a promessa recusada do requestFullscreen.
  }
}

/* O quadro segue a proporção dada dentro do palco (um container de tamanho); sem medidas, 16:9 sem cortar. */
function ViewerVideo({ item }: { item: MediaItem }) {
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
          label={state.playing ? "Pausar vídeo" : "Tocar vídeo"}
          icon={state.playing ? IconPlayerPauseFilled : IconPlayerPlayFilled}
          onClick={toggle}
        />
        <span className="whitespace-nowrap tabular-nums">
          {formatClock(state.time)} / {formatClock(state.length)}
        </span>
        <Slider
          value={state.time}
          max={Math.max(state.length, 1)}
          format={(seconds) => formatDuration(seconds, { style: "long" })}
          onValueChange={(time) => seek(Number(time))}
          className="min-w-0 flex-1"
        >
          <SliderControl className="flex h-4 items-center">
            <SliderTrack className="relative h-0.75 w-full rounded-full bg-current/30">
              <SliderIndicator className="h-full rounded-full bg-current" />
              <SliderThumb
                aria-label="Posição do vídeo"
                className="top-1/2 size-2.5 -translate-y-1/2 rounded-full bg-current has-focus-visible:ring-2 has-focus-visible:ring-ring"
              />
            </SliderTrack>
          </SliderControl>
        </Slider>
        <BarButton
          label={muted ? "Ligar o som" : "Tirar o som"}
          icon={muted ? IconVolumeOff : IconVolume}
          onClick={() => setMuted(!muted)}
        />
        <BarButton
          label="Tela cheia"
          icon={IconMaximize}
          onClick={() => fullscreen(video.current)}
        />
      </div>
    </div>
  )
}

/* O quadro de espera vale para o que ainda chega e para a imagem que ainda carrega. */
function ViewerMedia(props: ImageProps) {
  if (isWaiting(props.item)) return <LoadingTile />
  if (props.item.kind === "video") return <ViewerVideo item={props.item} />
  return <ViewerImage {...props} />
}

export type { MediaItem, View }
export { isWaiting, ViewerMedia }
