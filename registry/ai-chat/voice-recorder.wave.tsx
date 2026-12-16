"use client"

import { cn } from "cn"

import { pausable, useMotionPause } from "./activity-motion"

const BAR = 3
const PITCH = 5
const CAPACITY = 180
const SILENT = 0.06

/* The path of the bars: mirrored at the center, newest on the right, up to 95% of the height. */
function wavePath(levels: number[], height: number) {
  const recent = levels.slice(-CAPACITY)
  const start = CAPACITY - recent.length
  const reach = (height * 0.95 - BAR) / 2
  const segments = Array.from({ length: CAPACITY }, (_, index) => {
    const level = index < start ? SILENT : (recent[index - start] ?? SILENT)
    const half = Math.max(SILENT, Math.min(1, level)) * reach
    const x = index * PITCH + BAR / 2
    const top = (height / 2 - half).toFixed(1)
    return `M${x} ${top}V${(height / 2 + half).toFixed(1)}`
  })
  return segments.join("")
}

const fadeLeft =
  "[mask-image:linear-gradient(90deg,color-mix(in_srgb,var(--foreground)_15%,transparent),var(--foreground)_15%)]"

const frozenShine = cn(
  "[mask-image:linear-gradient(90deg,color-mix(in_srgb,var(--foreground)_35%,transparent)_35%,var(--foreground)_50%,color-mix(in_srgb,var(--foreground)_35%,transparent)_65%)] [mask-size:250%_100%] animate-shine-mask",
  "reduced-motion:animate-none reduced-motion:opacity-40 reduced-motion:[mask-image:none]",
  pausable,
)

type WaveformProps = {
  /** Levels from 0 to 1, newest last; the app reads them from the microphone. Empty is silence. */
  levels: number[]
  /** Frozen under the shine while it transcribes. */
  frozen?: boolean
  /** In px: 28 in the recording bar, 36 in the microphone test. */
  height?: number
  className?: string
}

/* 3px bars every 5px that fill the width of the box, with the left side faded. */
function Waveform({
  levels,
  frozen = false,
  height = 28,
  className,
}: WaveformProps) {
  const [ref, paused] = useMotionPause<SVGSVGElement>(frozen)
  const width = CAPACITY * PITCH
  return (
    <div
      aria-hidden="true"
      data-slot="waveform"
      style={{ height }}
      className={cn(
        "flex min-w-0 flex-1 justify-end overflow-hidden text-foreground",
        fadeLeft,
        className,
      )}
    >
      <svg
        ref={ref}
        aria-hidden="true"
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        data-paused={frozen ? paused : undefined}
        className={cn("shrink-0", frozen && frozenShine)}
      >
        <path
          d={wavePath(levels, height)}
          stroke="currentColor"
          strokeWidth={BAR}
          strokeLinecap="round"
        />
      </svg>
    </div>
  )
}

export type { WaveformProps }
export { Waveform }
