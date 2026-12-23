import {
  IconArrowRight,
  IconPlayerPauseFilled,
  IconPlayerPlayFilled,
} from "@tabler/icons-react"
import { type CSSProperties, useEffect, useRef, useState } from "react"
import { Link } from "react-router"

import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"
import { posterOf, videoAlt, videoOf } from "~/content/home-videos"
import { kitHref } from "~/content/kit-paths"
import { type KitModule, kitModules } from "~/content/kits"
import { type Theme, useTheme } from "~/layout/theme"
import { KitIcon } from "~/ui/kit-icon"

const REDUCED = "(prefers-reduced-motion: reduce)"
const prefersStill = () => window.matchMedia(REDUCED).matches

/* The browser can refuse to play; the button follows `onPlay` and `onPause`. */
const start = (player: HTMLVideoElement | null) => {
  player?.play().catch(() => {})
}

/* A poster that is already here covers the gap while the next video loads. */
function usePosters(theme: Theme) {
  useEffect(() => {
    for (const { kit } of kitModules) new Image().src = posterOf(kit, theme)
  }, [theme])
}

export function HomeVideos() {
  const [index, setIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  usePosters(useTheme())

  const show = (next: number) => {
    setIndex(next)
    setProgress(0)
  }

  return (
    <Tabs
      value={kitModules[index].kit}
      onValueChange={(kit) =>
        show(kitModules.findIndex((module) => module.kit === kit))
      }
      className="gap-0 overflow-hidden rounded-xl border border-rule bg-background"
    >
      <TabsList
        aria-label="Modules"
        className="flex w-full rounded-none border-b border-rule bg-transparent p-0 data-[orientation=horizontal]:h-auto"
      >
        {() =>
          kitModules.map(({ kit, title }, at) => (
            <TabsTab
              key={kit}
              value={kit}
              className="relative h-12 gap-2 data-selected:bg-soft rounded-none border-0 focus-visible:ring-inset max-sm:px-1 max-sm:text-[13px] sm:h-14"
            >
              <KitIcon kit={kit} className="max-sm:hidden" />
              {title}
              {at === index && <Progress value={progress} />}
            </TabsTab>
          ))
        }
      </TabsList>
      {kitModules.map((module, at) => (
        <TabsPanel key={module.kit} value={module.kit} className="rounded-none">
          {at === index && (
            <ModuleVideo
              module={module}
              onProgress={setProgress}
              onEnded={() => {
                if (!prefersStill()) show((index + 1) % kitModules.length)
              }}
            />
          )}
        </TabsPanel>
      ))}
    </Tabs>
  )
}

function Progress({ value }: { value: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ "--progress": value } as CSSProperties}
      className="absolute inset-x-0 -bottom-px h-0.5 bg-border"
    >
      <span className="block size-full origin-left scale-x-(--progress) bg-emphasis transition-transform duration-250 ease-linear motion-reduce:transition-none" />
    </span>
  )
}

type ModuleVideoProps = {
  module: KitModule
  onProgress: (value: number) => void
  onEnded: () => void
}

/* No `autoPlay`: with reduced motion, the video waits for a click and shows the poster. */
function ModuleVideo({ module, onProgress, onEnded }: ModuleVideoProps) {
  const { kit, title, summary, count } = module
  const video = useRef<HTMLVideoElement>(null)
  const theme = useTheme()
  const reached = useRef(0)
  const [playing, setPlaying] = useState(false)
  const [begun, setBegun] = useState(false)

  useEffect(() => {
    if (!prefersStill()) start(video.current)
  }, [])

  /* Changing the theme loads the other film, which goes on from the same moment, without its poster. */
  const resume = (player: HTMLVideoElement) => {
    if (reached.current) player.currentTime = reached.current
    if (playing) start(player)
  }

  /* Loading another film emits a last `timeupdate` at zero, before it has any data. */
  const advance = ({ currentTime, duration, readyState }: HTMLVideoElement) => {
    if (readyState === HTMLMediaElement.HAVE_NOTHING) return
    reached.current = currentTime
    onProgress(duration ? currentTime / duration : 0)
  }

  const toggle = () => {
    const player = video.current
    if (!player) return
    if (player.paused) start(player)
    else player.pause()
  }

  return (
    <>
      <div className="relative">
        <video
          ref={video}
          src={videoOf(kit, theme)}
          poster={begun ? undefined : posterOf(kit, theme)}
          width={1920}
          height={1080}
          muted
          playsInline
          preload="metadata"
          aria-label={videoAlt[kit]}
          onPlay={() => {
            setPlaying(true)
            setBegun(true)
          }}
          onPause={() => setPlaying(false)}
          onLoadedMetadata={({ currentTarget }) => resume(currentTarget)}
          onTimeUpdate={({ currentTarget }) => advance(currentTarget)}
          onEnded={onEnded}
          className="block aspect-video w-full"
        />
        <button
          type="button"
          aria-label={playing ? "Pause the video" : "Play the video"}
          onClick={toggle}
          className="absolute right-3 bottom-3 flex size-9 cursor-pointer items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-colors outline-none hover:bg-black/70 focus-visible:ring-[3px] focus-visible:ring-ring [&_svg]:size-4"
        >
          {playing ? <IconPlayerPauseFilled /> : <IconPlayerPlayFilled />}
        </button>
      </div>
      <div className="flex flex-col gap-x-6 gap-y-1.5 border-t border-rule px-4 py-3.5 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <p className="text-muted-foreground">{summary}</p>
        <Link
          to={kitHref(kit)}
          className="group inline-flex shrink-0 items-center gap-1.5 rounded-md font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
        >
          {count} {title} components
          <IconArrowRight
            aria-hidden="true"
            className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
          />
        </Link>
      </div>
    </>
  )
}
