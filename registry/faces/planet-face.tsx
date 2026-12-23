import { FaceFrame, type FaceProps, FaceStyleSheet } from "./face-frame"
import type { FacePartValue, FaceRecipeOf } from "./face-recipe"

/* Square, the planet is wider than the box, so its edge covers the corners. */
const CSS = `
[data-slot=face-planet]{--face-planet-lit:color-mix(in oklab,var(--face) 84%,white);--face-planet-shade:color-mix(in oklab,var(--face) 88%,black);
 --face-planet-crater:color-mix(in oklab,var(--face) 45%,white);
 position:absolute;inset:14%;border-radius:50%;overflow:hidden;isolation:isolate;transition:scale .4s,filter .4s}
[data-look=free]>*>[data-slot=face-planet]{inset:2%}
[data-look=square]>*>[data-slot=face-planet]{inset:0;border-radius:22.4%}
[data-slot=face-planet]>svg{display:block;width:100%;height:100%}
[data-look=square]>*>[data-slot=face-planet]>svg{scale:1.42}
[data-slot=face-planet-turn]{transform-origin:16px 16px;animation:face-planet-spin 9s linear infinite paused;animation-delay:calc(var(--face-seed,0)*-1ms)}
[data-state=think] [data-slot=face-planet-turn][data-part=shade],[data-state=work] [data-slot=face-planet-turn]{animation-play-state:running}
[data-state=work] [data-slot=face-planet-turn][data-part=craters]{animation-duration:3.6s}
[data-state=speak] [data-slot=face-planet]{animation:face-planet-speak 1.3s ease-in-out infinite}
[data-state=wait] [data-slot=face-planet]{animation:face-planet-breath 3.2s ease-in-out infinite}
[data-state=done] [data-slot=face-planet]{filter:brightness(1.08) saturate(1.2)}
[data-state=error] [data-slot=face-planet]{filter:saturate(.6)}
@keyframes face-planet-spin{to{rotate:360deg}}
@keyframes face-planet-breath{0%,100%{scale:1}50%{scale:.92}}
@keyframes face-planet-speak{0%,100%{scale:1}18%{scale:1.06}32%{scale:.98}52%{scale:1.04}70%{scale:.99}}
`

type Planets = FaceRecipeOf<"planets">

/* The night side in a 32×32 box: the outer edge is the planet's, and the inner one curves with the light. */
const SHADES: Record<FacePartValue<"planets", "shade">, string | null> = {
  crescent: "M16 0a16 16 0 0 1 0 32a22 22 0 0 0 5 -16a22 22 0 0 0 -5 -16z",
  thin: "M16 0a16 16 0 0 1 0 32a10 16 0 0 0 0 -32z",
  half: "M16 0a16 16 0 0 1 0 32z",
  none: null,
}

type Crater = readonly [x: number, y: number, r: number, opacity: number]

const CRATERS: Record<
  FacePartValue<"planets", "craters">,
  readonly Crater[]
> = {
  pair: [
    [11, 11.5, 2.6, 0.75],
    [9.5, 19, 1.5, 0.6],
  ],
  trio: [
    [12.5, 9, 1.9, 0.7],
    [8.5, 16, 2.7, 0.75],
    [14.5, 20.5, 1.4, 0.6],
  ],
  single: [[11, 14, 3.4, 0.75]],
  none: [],
}

type PlanetFaceProps = FaceProps<Planets>

/* A flat planet of one color, with no face: the shadow and the craters turn while the agent works. */
function PlanetFace({ recipe, ...props }: PlanetFaceProps) {
  const shade = SHADES[recipe.shade]
  return (
    <FaceFrame recipe={recipe} {...props}>
      <FaceStyleSheet name="planets" css={CSS} />
      <span data-slot="face-art">
        <span data-slot="face-planet">
          <svg viewBox="0 0 32 32" aria-hidden="true">
            <circle cx="16" cy="16" r="16" fill="var(--face-planet-lit)" />
            {shade && (
              <g data-slot="face-planet-turn" data-part="shade">
                <path
                  d={shade}
                  transform="rotate(38 16 16)"
                  fill="var(--face-planet-shade)"
                />
              </g>
            )}
            <g data-slot="face-planet-turn" data-part="craters">
              {CRATERS[recipe.craters].map(([cx, cy, r, opacity]) => (
                <circle
                  key={`${cx} ${cy}`}
                  cx={cx}
                  cy={cy}
                  r={r}
                  opacity={opacity}
                  fill="var(--face-planet-crater)"
                />
              ))}
            </g>
          </svg>
        </span>
      </span>
    </FaceFrame>
  )
}

export type { PlanetFaceProps }
export { PlanetFace }
