import {
  IconPlayerPauseFilled,
  IconPlayerPlayFilled,
} from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

/* The browser can refuse to play; the button follows `onPlay` and `onPause`. */
const start = (player: HTMLVideoElement | null) => {
  player?.play().catch(() => {})
}

const REDUCED = "(prefers-reduced-motion: reduce)"

/* No `autoPlay`: with reduced motion, the video waits for a click and shows the poster. */
export function HomeVideo() {
  const video = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (window.matchMedia(REDUCED).matches) return
    start(video.current)
  }, [])

  const toggle = () => {
    const player = video.current
    if (!player) return
    if (player.paused) start(player)
    else player.pause()
  }

  return (
    <div className="relative overflow-hidden rounded-xl border border-rule bg-background">
      <video
        ref={video}
        src="/home/space-ui.mp4"
        poster="/home/space-ui.jpg"
        width={1920}
        height={1080}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="A person asks an agent for a post, picks two of the generated photos, approves the schedule and then approves a whole week of posts"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="block aspect-video w-full"
      />
      <button
        type="button"
        aria-label={playing ? "Pause the video" : "Play the video"}
        onClick={toggle}
        className="absolute right-3 bottom-3 flex size-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-colors outline-none hover:bg-black/70 focus-visible:ring-[3px] focus-visible:ring-ring [&_svg]:size-4"
      >
        {playing ? <IconPlayerPauseFilled /> : <IconPlayerPlayFilled />}
      </button>
    </div>
  )
}
