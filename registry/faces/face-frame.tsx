import { cn } from "cn"
import * as React from "react"

import type {
  FaceHue,
  FaceLook,
  FaceRecipe,
  FaceState,
  FaceStyle,
} from "./face-recipe"

/* What the frame reads from a recipe; custom art can pass just a look and a color. */
type FaceFrameRecipe = {
  look: FaceLook
  color: FaceHue
  style?: FaceStyle
  seed?: number
}

type FaceProps<R extends FaceFrameRecipe = FaceRecipe> = Omit<
  React.ComponentProps<"span">,
  "children"
> & {
  recipe: R
  state?: FaceState
  /** Width and height in px. Each pattern adapts to small sizes; at 16 or less the badge hides. */
  size?: number
  /** Image URL for the `painting` look, such as one from the app's gallery. */
  painting?: string
  /** One frame, no motion: for option buttons and long lists. */
  still?: boolean
  /** Names the face for screen readers; without it the face is decorative. */
  label?: string
}

const FRAME_CSS = `
[data-slot=face]{border-radius:22.4%;background:var(--face-tile);color:var(--face-ink);vertical-align:middle}
[data-slot=face-art]{position:absolute;inset:0;width:100%;height:100%}
svg[data-slot=face-art]{overflow:visible}
[data-slot=face][data-look=soft],[data-slot=face][data-look=tile],[data-slot=face][data-look=free],[data-slot=face][data-look=square]{
 --face-tile:light-dark(color-mix(in srgb,var(--face) 16%,var(--white)),color-mix(in srgb,var(--face) 30%,color-mix(in srgb,var(--black) 97.5%,var(--white))));
 --face-ink:light-dark(color-mix(in srgb,var(--face) 62%,var(--black)),color-mix(in srgb,var(--face) 50%,var(--white)));
 --face-mid:light-dark(color-mix(in srgb,var(--face) 55%,var(--white)),color-mix(in srgb,var(--face) 85%,var(--white)))}
[data-slot=face][data-look=color]{--face-tile:var(--face);--face-ink:var(--white);--face-mid:color-mix(in srgb,var(--white) 48%,var(--face))}
[data-slot=face][data-look=black]{--face-tile:var(--foreground);--face-ink:var(--background);--face-mid:color-mix(in srgb,var(--face-ink) 46%,var(--face-tile))}
[data-slot=face][data-look=painting]{--face-tile:color-mix(in srgb,var(--black) 80%,var(--white));--face-ink:var(--white);--face-mid:color-mix(in srgb,var(--white) 50%,transparent);
 background:linear-gradient(color-mix(in srgb,var(--black) 20%,transparent),color-mix(in srgb,var(--black) 20%,transparent)),var(--face-painting,none) center/cover,var(--face-tile)}
[data-slot=face][data-look=free],[data-slot=face][data-look=square]{--face-tile:transparent;border-radius:0}
[data-slot=face][data-state=pause]{filter:saturate(.35)}
[data-slot=face-glyph]{transition:opacity .3s}
[data-state=pause] [data-slot=face-glyph]{opacity:.34}
[data-slot=face-badge]{position:absolute;right:-3%;bottom:-3%;width:22%;aspect-ratio:1;border-radius:50%;
 box-shadow:0 0 0 calc(var(--face-size)*.035) var(--face-ring,var(--background))}
[data-state=wait]>[data-slot=face-badge]{background:var(--status-warning);animation:face-ping 1.8s ease-in-out infinite}
[data-state=done]>[data-slot=face-badge]{background:var(--status-success)}
[data-state=error]>[data-slot=face-badge]{background:var(--status-danger)}
@keyframes face-ping{0%,100%{scale:1}50%{scale:.72}}
[data-slot=face][data-still],[data-slot=face][data-still] *,[data-motion=reduce] [data-slot=face],[data-motion=reduce] [data-slot=face] *{animation:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){[data-slot=face],[data-slot=face] *{animation:none!important;transition:none!important}}
`

/* React hoists it to the top of <head> once per name, so it states the kit's layer order before Tailwind does. */
function FaceStyleSheet({ name, css }: { name: string; css: string }) {
  return (
    <style href={`space-ui-face-${name}`} precedence="space-ui-faces">
      {`@layer ui-sdk,theme,base,components,utilities;@layer components{${css}}`}
    </style>
  )
}

const faceHueVar = (hue: FaceHue) => `var(--${hue})`

const BADGE_STATES: readonly FaceState[] = ["wait", "done", "error"]

/* The tile every face sits in: the look's colors, the size, the state for the CSS and the badge. */
function FaceFrame({
  recipe,
  state = "idle",
  size = 32,
  painting,
  still,
  label,
  className,
  style,
  children,
  ...props
}: FaceProps<FaceFrameRecipe> & { children?: React.ReactNode }) {
  const vars = {
    "--face": faceHueVar(recipe.color),
    "--face-size": `${size}px`,
    "--face-seed": (((recipe.seed ?? 0) % 9) + 9) % 9,
    "--face-painting": painting
      ? `url(${JSON.stringify(painting)})`
      : undefined,
  } as React.CSSProperties
  const a11y = label
    ? { role: "img", "aria-label": label }
    : { "aria-hidden": true }
  return (
    <span
      data-slot="face"
      data-style={recipe.style}
      data-look={recipe.look}
      data-state={state}
      data-still={still || undefined}
      className={cn("relative inline-block shrink-0", className)}
      style={{ ...vars, width: size, height: size, ...style }}
      {...props}
      {...a11y}
    >
      <FaceStyleSheet name="frame" css={FRAME_CSS} />
      {children}
      {size > 16 && BADGE_STATES.includes(state) && (
        <span data-slot="face-badge" />
      )}
    </span>
  )
}

type FaceGlyphProps = {
  state: FaceState
  /** Scales the drawing around the center of the 100×100 box. */
  scale?: number
  /** Draws the glyph; `id` prefixes every SVG id, since an error draws it twice. */
  children: (id: string) => React.ReactNode
}

/* The 100×100 SVG of the flat patterns. On error the glyph splits along the 40° line. */
function FaceGlyph({ state, scale = 1, children }: FaceGlyphProps) {
  const id = `f${React.useId().replace(/[^\w-]/g, "")}-`
  const transform =
    scale === 1
      ? undefined
      : `translate(50 50) scale(${scale}) translate(-50 -50)`
  return (
    <svg data-slot="face-art" viewBox="0 0 100 100" aria-hidden="true">
      <g data-slot="face-glyph" transform={transform}>
        {state === "error" ? (
          <>
            <defs>
              <clipPath id={`${id}u`}>
                <path d="M-60 140.4L160 -44.2V-160H-60Z" />
              </clipPath>
              <clipPath id={`${id}w`}>
                <path d="M-60 144.2L160 -40.4V260H-60Z" />
              </clipPath>
            </defs>
            <g transform="translate(4.2 -3.5)">
              <g clipPath={`url(#${id}u)`}>{children(`${id}a`)}</g>
            </g>
            <g transform="translate(-4.2 3.5)">
              <g clipPath={`url(#${id}w)`}>{children(`${id}b`)}</g>
            </g>
          </>
        ) : (
          children(id)
        )}
      </g>
    </svg>
  )
}

export type { FaceFrameRecipe, FaceGlyphProps, FaceProps }
export { FaceFrame, FaceGlyph, FaceStyleSheet, faceHueVar }
