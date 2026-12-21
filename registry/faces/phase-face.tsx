import type * as React from "react"

import {
  FaceFrame,
  FaceGlyph,
  type FaceProps,
  FaceStyleSheet,
} from "./face-frame"
import type { FacePartValue, FaceRecipeOf } from "./face-recipe"

type PhaseSymbol = FacePartValue<"phases", "symbol">

type PhaseArt = {
  main: React.ReactNode
  /** Black shapes the cut mask takes out of `main`. */
  cut?: React.ReactNode
  /** Drawn over `main`, outside the cut; `data-phase="tone"` parts beat while the agent speaks. */
  extra?: React.ReactNode
}

/* The shade's own translate only shows without motion: a still "think" is half in shadow, not hidden. */
const CSS = `
[data-slot=face][data-style=phases] [data-phase=turn]{transform-origin:50px 50px}
[data-slot=face][data-style=phases][data-state=work] [data-phase=turn]{animation:face-phase-quarter 5.2s cubic-bezier(.7,0,.2,1) infinite}
@keyframes face-phase-quarter{0%,8%{rotate:0deg}25%,33%{rotate:90deg}50%,58%{rotate:180deg}75%,83%{rotate:270deg}100%{rotate:360deg}}
[data-slot=face][data-style=phases] [data-phase=shade]{opacity:0}
[data-slot=face][data-style=phases][data-state=think] [data-phase=shade]{opacity:1;translate:-46px 0;
 animation:face-phase-pass 3.4s cubic-bezier(.45,0,.55,1) infinite}
@keyframes face-phase-pass{0%{translate:-92px 0}50%{translate:0 0}100%{translate:92px 0}}
[data-slot=face][data-style=phases][data-state=speak] [data-phase=tone]{animation:face-phase-beat 1.2s ease-in-out infinite}
@keyframes face-phase-beat{0%,100%{opacity:1}50%{opacity:.25}}
`

const BOX = {
  maskUnits: "userSpaceOnUse",
  x: 0,
  y: 0,
  width: 100,
  height: 100,
} as const

const MID = { fill: "var(--face-mid)" }
const INK_LINE = { fill: "none", stroke: "currentColor" } as const
const CUT_LINE = { fill: "none", stroke: "black" } as const

const variantOf = <T,>(list: readonly T[], variant: number) =>
  list[Math.min(variant, list.length - 1)]

const disc = (cx: number, cy: number, r: number) => (
  <circle cx={cx} cy={cy} r={r} />
)

function arc(r: number, from: number, to: number) {
  const at = (deg: number) => {
    const a = (deg * Math.PI) / 180
    const x = (50 + r * Math.cos(a)).toFixed(2)
    const y = (50 + r * Math.sin(a)).toFixed(2)
    return `${x} ${y}`
  }
  return `M${at(from)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${at(to)}`
}

const wave = (y: number, a: number) =>
  `M0 ${y}Q12.5 ${y - a * 2} 25 ${y}T50 ${y}T75 ${y}T100 ${y}`

function halfLight(variant: number): PhaseArt {
  const q = variantOf([0.5, -0.55, 0.01], variant)
  const back = `A${Math.abs(q) * 36} 36 0 0 ${q > 0 ? 1 : 0} 50 14Z`
  return {
    main: <path d={`M50 14A36 36 0 0 1 50 86${back}`} />,
    extra: (
      <path
        data-phase="tone"
        style={MID}
        d={`M50 14A36 36 0 0 0 50 86${back}`}
      />
    ),
  }
}

const RING = "M7 50A43 12.5 0 0 0 93 50"

function ring(variant: number): PhaseArt {
  const w = variantOf([6, 8], variant)
  return {
    main: disc(50, 50, 25),
    cut: <path d={RING} {...CUT_LINE} strokeWidth={w + 9} />,
    extra: (
      <g data-phase="tone" {...INK_LINE} strokeWidth={w}>
        <path d={RING} />
        <path d="M7 50A43 12.5 0 0 1 26.5 39M93 50A43 12.5 0 0 0 73.5 39" />
      </g>
    ),
  }
}

const BANDS = [
  [
    [33, 5],
    [48, 9],
    [67, 5],
  ],
  [
    [40, 6],
    [56, 6],
  ],
  [
    [30, 9],
    [50, 6],
    [65, 4],
  ],
  [[58, 11]],
] as const

function bands(variant: number): PhaseArt {
  return {
    main: disc(50, 50, 36),
    cut: variantOf(BANDS, variant).map(([y, height]) => (
      <rect key={y} x="0" y={y} width="100" height={height} fill="black" />
    )),
  }
}

function eclipse(variant: number): PhaseArt {
  const r = variantOf([15, 13, 17], variant)
  return {
    main: <circle cx="50" cy="50" r="31.5" {...INK_LINE} strokeWidth="9" />,
    extra: <g data-phase="tone">{disc(50 + 22 - r * 0.35, 50, r)}</g>,
  }
}

function crescent(variant: number): PhaseArt {
  const r = variantOf([15, 17], variant)
  return {
    main: disc(50, 50, 36),
    cut: <circle cx="62" cy="50" r="28" fill="black" />,
    extra: <g data-phase="tone">{disc(66, 50, r)}</g>,
  }
}

function tide(variant: number): PhaseArt {
  const a = variantOf([7, 10], variant)
  return {
    main: disc(50, 50, 36),
    cut: (
      <g {...CUT_LINE} strokeWidth="6">
        <path d={wave(41, a)} />
        <path d={wave(60, a)} />
      </g>
    ),
  }
}

function pair(variant: number): PhaseArt {
  const o = variantOf([13, 9], variant)
  return {
    main: <path d={`M47 ${14 + o / 2}A36 36 0 0 0 47 ${86 + o / 2}Z`} />,
    extra: (
      <path
        data-phase="tone"
        d={`M53 ${14 - o / 2}A36 36 0 0 1 53 ${86 - o / 2}Z`}
      />
    ),
  }
}

const echoes = (): PhaseArt => ({
  main: disc(44, 50, 22),
  extra: (
    <g
      data-phase="tone"
      transform="translate(-6 0)"
      {...INK_LINE}
      strokeWidth="6"
    >
      <path d={arc(31, -72, 72)} />
      <path d={arc(42, -58, 58)} />
    </g>
  ),
})

const horizon = (): PhaseArt => ({
  main: <path d="M14 52A36 36 0 0 1 86 52Z" />,
  extra: (
    <g data-phase="tone">
      <rect x="17" y="60" width="66" height="7.5" />
      <rect x="29" y="75" width="42" height="7.5" />
    </g>
  ),
})

const orbit = (): PhaseArt => ({
  main: disc(50, 50, 13),
  extra: (
    <>
      <path d={arc(32, 38, 322)} {...INK_LINE} strokeWidth="8.5" />
      <g data-phase="tone">{disc(82, 50, 7.5)}</g>
    </>
  ),
})

const ART: Record<PhaseSymbol, (variant: number) => PhaseArt> = {
  "half-light": halfLight,
  ring,
  bands,
  pair,
  tide,
  eclipse,
  echoes,
  horizon,
  crescent,
  orbit,
}

type PhaseGlyphProps = { id: string; art: PhaseArt; angle: number }

function PhaseGlyph({ id, art, angle }: PhaseGlyphProps) {
  return (
    <>
      <defs>
        {art.cut && (
          <mask id={`${id}c`} {...BOX}>
            <rect width="100" height="100" fill="white" />
            {art.cut}
          </mask>
        )}
        <mask id={`${id}s`} {...BOX}>
          <rect width="100" height="100" fill="white" />
          <g data-phase="shade">
            <circle cx="50" cy="50" r="44" fill="black" fillOpacity=".78" />
          </g>
        </mask>
      </defs>
      <g transform={`rotate(${angle} 50 50)`}>
        <g mask={`url(#${id}s)`}>
          <g data-phase="turn" fill="currentColor">
            <g mask={art.cut ? `url(#${id}c)` : undefined}>{art.main}</g>
            {art.extra}
          </g>
        </g>
      </g>
    </>
  )
}

function PhaseFace({
  recipe,
  state = "idle",
  ...props
}: FaceProps<FaceRecipeOf<"phases">>) {
  const art = ART[recipe.symbol](recipe.variant)
  /* The ring leans less at the rocket angle, so the band in front of the planet stays readable. */
  const angle =
    recipe.symbol === "ring" && recipe.angle === -40 ? -28 : recipe.angle
  return (
    <FaceFrame recipe={recipe} state={state} {...props}>
      <FaceStyleSheet name="phases" css={CSS} />
      <FaceGlyph state={state}>
        {(id) => <PhaseGlyph id={id} art={art} angle={angle} />}
      </FaceGlyph>
    </FaceFrame>
  )
}

export { PhaseFace }
