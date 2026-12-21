import type * as React from "react"

import {
  FaceFrame,
  FaceGlyph,
  type FaceProps,
  FaceStyleSheet,
} from "./face-frame"
import type { FacePartValue, FaceRecipeOf } from "./face-recipe"

type MaskShape = FacePartValue<"masks", "shape">
type MaskFacet = FacePartValue<"masks", "facet">
type MaskEyes = FacePartValue<"masks", "eyes">

const SHAPES: Record<MaskShape, string> = {
  shield:
    "M17 21A6 6 0 0 1 23 15H77A6 6 0 0 1 83 21V48C83 68 69 81 53 87A8 8 0 0 1 47 87C31 81 17 68 17 48Z",
  disc: "M50 14A36 36 0 1 1 50 86A36 36 0 1 1 50 14Z",
  leaf: "M14 50A36 36 0 0 1 50 14H80A6 6 0 0 1 86 20V50A36 36 0 0 1 50 86H20A6 6 0 0 1 14 80Z",
  arch: "M17 47A33 33 0 0 1 83 47V79A6 6 0 0 1 77 85H23A6 6 0 0 1 17 79Z",
  block:
    "M34 15H66A19 19 0 0 1 85 34V66A19 19 0 0 1 66 85H34A19 19 0 0 1 15 66V34A19 19 0 0 1 34 15Z",
  drop: "M50 86A36 36 0 0 1 14 50V20A6 6 0 0 1 20 14H50A36 36 0 1 1 50 86Z",
  sail: "M19 80V52A37 37 0 0 1 56 15H76A6 6 0 0 1 82 21V80A6 6 0 0 1 76 86H25A6 6 0 0 1 19 80Z",
  half: "M16 22A6 6 0 0 1 22 16H50A34 34 0 0 1 50 84H22A6 6 0 0 1 16 78Z",
}

const FACETS: Record<Exclude<MaskFacet, "none">, string> = {
  side: "M50 0H100V100H50Z",
  diagonal: "M-20 124L120 6.5V140H-20Z",
  "diagonal-high": "M-20 70L120 -47.5V-60H-20Z",
  top: "M0 0H100V33H0Z",
  base: "M0 64H100V100H0Z",
}

/* Each eye: center x and y, width, height and an optional turn in degrees. */
type Eye = readonly [number, number, number, number, number?]

const EYES: Record<MaskEyes, readonly Eye[]> = {
  slit: [
    [36, 49, 7, 22],
    [64, 49, 7, 22],
  ],
  dash: [
    [35, 48, 17, 6.5],
    [65, 48, 17, 6.5],
  ],
  cut: [
    [36, 48, 7, 21, 40],
    [64, 48, 7, 21, 40],
  ],
  visor: [[50, 47, 46, 9]],
  odd: [
    [36, 49, 7, 24],
    [64, 49, 7, 11],
  ],
  dot: [
    [37, 48, 10, 10],
    [63, 48, 10, 10],
  ],
  close: [
    [43, 48, 6.5, 24],
    [57, 48, 6.5, 24],
  ],
}

const FACE = "[data-slot=face][data-style=masks]"
const EYE = "[data-slot=face-eye]"

/* The eyes are holes in a luminance mask: they open, close and move inside it, and the tile shows through. */
const CSS = `
${FACE} ${EYE}{transform-box:fill-box;transform-origin:center}
${FACE}[data-state=idle] ${EYE}{animation:mask-face-blink 6.4s infinite;animation-delay:calc(var(--face-seed)*-1.3s)}
${FACE}[data-state=think] [data-slot=face-eyes]{animation:mask-face-look 3.2s cubic-bezier(.7,0,.2,1) infinite}
${FACE}[data-state=work] [data-slot=face-eyes]{animation:mask-face-scan 1.5s ease-in-out infinite alternate}
${FACE}[data-state=work] ${EYE}{scale:1 .5}
${FACE}[data-state=speak] ${EYE}{animation:mask-face-talk .9s ease-in-out infinite;animation-delay:calc(var(--face-eye)*-.45s)}
${FACE}[data-state=wait] ${EYE}{scale:1.12 1.18}
${FACE}[data-state=done] ${EYE}{scale:1.25 .34}
${FACE}[data-state=error] ${EYE}{scale:1 .6}
${FACE}[data-state=pause] ${EYE}{scale:1.1 .14}
@keyframes mask-face-blink{0%,95%,100%{scale:1 1}97.5%{scale:1 .08}}
@keyframes mask-face-look{0%,28%,100%{translate:-6px -4px}42%,82%{translate:6px -4px}}
@keyframes mask-face-scan{from{translate:-7px 3px}to{translate:7px 3px}}
@keyframes mask-face-talk{0%,100%{scale:1 1}50%{scale:1 .45}}
`

type MaskRecipe = FaceRecipeOf<"masks">

function MaskEyeHoles({ recipe }: { recipe: MaskRecipe }) {
  const shift = recipe.shape === "half" ? -3 : 0
  const round = recipe.eyes === "dot" ? 1 : 0.72
  return (
    <g data-slot="face-eyes">
      {EYES[recipe.eyes].map(([x, y, width, height, turn], i) => (
        <g
          key={`${x} ${y}`}
          transform={`translate(${x + shift} ${y})${turn ? ` rotate(${turn})` : ""}`}
        >
          <rect
            data-slot="face-eye"
            style={{ "--face-eye": i } as React.CSSProperties}
            x={-width / 2}
            y={-height / 2}
            width={width}
            height={height}
            rx={(Math.min(width, height) / 2) * round}
            fill="black"
          />
        </g>
      ))}
    </g>
  )
}

const box = {
  maskUnits: "userSpaceOnUse",
  x: 0,
  y: 0,
  width: 100,
  height: 100,
} as const

/* The facet takes the second tone: the shape loses that area, so a see-through tone never sits on the ink. */
function MaskArt({ id, recipe }: { id: string; recipe: MaskRecipe }) {
  const shape = SHAPES[recipe.shape]
  const facet = recipe.facet === "none" ? undefined : FACETS[recipe.facet]
  return (
    <>
      <defs>
        <mask id={`${id}e`} {...box}>
          <rect width="100" height="100" fill="white" />
          <MaskEyeHoles recipe={recipe} />
        </mask>
        {facet && (
          <>
            <mask id={`${id}f`} {...box}>
              <rect width="100" height="100" fill="white" />
              <path d={facet} fill="black" />
            </mask>
            <clipPath id={`${id}q`}>
              <path d={facet} />
            </clipPath>
          </>
        )}
      </defs>
      <g mask={`url(#${id}e)`}>
        <path
          d={shape}
          fill="currentColor"
          mask={facet ? `url(#${id}f)` : undefined}
        />
        {facet && (
          <path
            data-slot="face-facet"
            d={shape}
            clipPath={`url(#${id}q)`}
            style={{ fill: "var(--face-mid)" }}
          />
        )}
      </g>
    </>
  )
}

type MaskFaceProps = FaceProps<MaskRecipe>

/* A full shape with eye cut-outs and an optional facet. Only the eyes move: they blink, look, scan, talk and narrow. */
function MaskFace({ recipe, state = "idle", ...props }: MaskFaceProps) {
  return (
    <FaceFrame recipe={recipe} state={state} {...props}>
      <FaceStyleSheet name="masks" css={CSS} />
      <FaceGlyph state={state}>
        {(id) => <MaskArt id={id} recipe={recipe} />}
      </FaceGlyph>
    </FaceFrame>
  )
}

export type { MaskFaceProps }
export { MaskFace }
