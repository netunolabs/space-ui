import { cn } from "cn"
import type * as React from "react"

import {
  FaceFrame,
  FaceGlyph,
  type FaceProps,
  FaceStyleSheet,
} from "./face-frame"
import type { FaceRecipeOf } from "./face-recipe"
import { runeOutline, runeStrokes } from "./rune-face.glyphs"

const FACE = "[data-slot=face][data-style=runes]"
const BASE = "[data-rune=base]"
const LIT = "[data-rune=lit]"
const STROKE = "[data-rune=stroke]"

/* The lit copy shows through a mask of the sign's strokes: they draw one by one, run a dash or beat, over a faded base. */
const CSS = `
${FACE} ${BASE}{transition:opacity .3s}
${FACE} ${LIT}{opacity:0}
${FACE}:is([data-state=think],[data-state=work]) ${BASE}{opacity:.24}
${FACE}[data-state=speak] ${BASE}{opacity:.42}
${FACE}:is([data-state=think],[data-state=work],[data-state=speak],[data-state=done]) ${LIT}{opacity:1}
${FACE} ${STROKE}{stroke-dasharray:1;stroke-dashoffset:0}
${FACE}[data-state=think] ${STROKE}{animation:face-rune-draw 3.2s cubic-bezier(.6,0,.2,1) infinite backwards;animation-delay:calc(var(--rune-stroke)*.22s)}
${FACE}[data-state=work] ${STROKE}{stroke-dasharray:.55 2;animation:face-rune-run calc(var(--rune-strokes)*.42s) linear infinite backwards;
 animation-delay:calc(var(--rune-stroke)*.42s)}
${FACE}[data-state=speak] ${STROKE}{animation:face-rune-beat 1.1s ease-in-out infinite;animation-delay:calc(var(--rune-stroke)*-.31s)}
@keyframes face-rune-draw{0%{stroke-dashoffset:1}22%,58%{stroke-dashoffset:0}80%,100%{stroke-dashoffset:-1}}
@keyframes face-rune-run{0%{stroke-dashoffset:.55}40%,100%{stroke-dashoffset:-1}}
@keyframes face-rune-beat{0%,100%{opacity:.1}50%{opacity:1}}
`

const BOX = {
  maskUnits: "userSpaceOnUse",
  x: 0,
  y: 0,
  width: 100,
  height: 100,
} as const

function RuneArt({ id, sign }: { id: string; sign: number }) {
  const strokes = runeStrokes(sign)
  return (
    <>
      <defs>
        <path
          id={`${id}x`}
          d={runeOutline(sign)}
          fillRule="evenodd"
          fill="currentColor"
        />
        <mask id={`${id}m`} {...BOX}>
          {strokes.map(([x1, y1, x2, y2], i) => (
            <line
              key={`${x1} ${y1} ${x2} ${y2}`}
              data-rune="stroke"
              pathLength={1}
              style={
                {
                  "--rune-stroke": i,
                  "--rune-strokes": strokes.length,
                } as React.CSSProperties
              }
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="white"
              strokeWidth={22}
              strokeLinecap="square"
            />
          ))}
        </mask>
      </defs>
      <use data-rune="base" href={`#${id}x`} />
      <g data-rune="lit" mask={`url(#${id}m)`}>
        <use href={`#${id}x`} />
      </g>
    </>
  )
}

type RuneFaceProps = FaceProps<FaceRecipeOf<"runes">>

/* A sign of its own, made of upright stems and 40° strokes. At 24px or less it grows to fill the tile. */
function RuneFace({
  recipe,
  state = "idle",
  size = 32,
  ...props
}: RuneFaceProps) {
  return (
    <FaceFrame recipe={recipe} state={state} size={size} {...props}>
      <FaceStyleSheet name="runes" css={CSS} />
      <FaceGlyph state={state} scale={size <= 24 ? 1.03 : 0.92}>
        {(id) =>
          state === "error" ? (
            <path
              d={runeOutline(recipe.sign)}
              fillRule="evenodd"
              fill="currentColor"
            />
          ) : (
            <RuneArt id={id} sign={recipe.sign} />
          )
        }
      </FaceGlyph>
    </FaceFrame>
  )
}

type RuneGlyphProps = Omit<React.ComponentProps<"svg">, "children"> & {
  /** Index of the sign, from 0 to `RUNE_COUNT - 1`. */
  sign: number
}

/* Only the sign, in the text color: for a grid of signs to choose from. */
function RuneGlyph({ sign, className, ...props }: RuneGlyphProps) {
  return (
    <svg
      data-slot="rune-glyph"
      viewBox="6 6 88 88"
      aria-hidden="true"
      className={cn("block size-full", className)}
      {...props}
    >
      <path d={runeOutline(sign)} fillRule="evenodd" fill="currentColor" />
    </svg>
  )
}

export type { RuneFaceProps, RuneGlyphProps }
export { RuneFace, RuneGlyph }
