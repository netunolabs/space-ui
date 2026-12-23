"use client"

import * as React from "react"

import {
  FaceFrame,
  type FaceProps,
  FaceStyleSheet,
  faceHueVar,
} from "./face-frame"
import {
  FACE_HUES,
  type FaceRecipeOf,
  type FaceState,
  faceRandom,
} from "./face-recipe"

const CSS = `
[data-style=orbs]>[data-slot=face-art]{container:face-orb/inline-size}
[data-slot=face-orb]{position:absolute;inset:12%;border-radius:50%;overflow:hidden;isolation:isolate;
 background:color-mix(in srgb,var(--face) 92%,var(--white));filter:saturate(1.35) brightness(1.08);transition:scale .4s,filter .4s}
[data-style=orbs][data-look=free] [data-slot=face-orb]{inset:2%}
[data-style=orbs][data-look=square] [data-slot=face-orb]{inset:0;border-radius:22.4%}
[data-slot=face-orb-turn],[data-slot=face-orb-glow]{position:absolute;inset:0}
[data-slot=face-orb-turn]{animation:face-orb-spin linear infinite;animation-duration:var(--face-orb-turn);
 animation-delay:calc(var(--face-seed,0)*-3s);animation-direction:var(--face-orb-way,normal)}
[data-slot=face-orb-blob]{position:absolute;aspect-ratio:1;border-radius:50%;filter:blur(7cqw);
 background:radial-gradient(circle,var(--face-orb-tone) 0,color-mix(in srgb,var(--face-orb-tone) 55%,transparent) 38%,transparent 68%)}
@container face-orb (width<=16px){[data-slot=face-orb-blob]{filter:blur(4cqw)}}
[data-slot=face-orb-glow]{border-radius:inherit;
 box-shadow:inset 0 0 6cqw color-mix(in srgb,var(--white) 35%,transparent),inset 0 0 0 .7cqw color-mix(in srgb,var(--white) 22%,transparent)}
[data-style=orbs][data-state=think] [data-slot=face-orb]{animation:face-orb-breath 2.4s ease-in-out infinite}
[data-style=orbs][data-state=speak] [data-slot=face-orb]{animation:face-orb-speak 1.3s ease-in-out infinite}
[data-style=orbs][data-state=wait] [data-slot=face-orb]{animation:face-orb-breath 3.2s ease-in-out infinite}
[data-style=orbs][data-state=done] [data-slot=face-orb]{filter:brightness(1.2) saturate(1.5)}
[data-style=orbs][data-state=error] [data-slot=face-orb]{filter:saturate(.8)}
[data-style=orbs][data-state=pause] [data-slot=face-orb]{filter:grayscale(.85) brightness(.95)}
[data-style=orbs][data-state=pause] [data-slot=face-orb-turn]{animation-play-state:paused}
@keyframes face-orb-spin{to{rotate:360deg}}
@keyframes face-orb-breath{0%,100%{scale:1}50%{scale:.92}}
@keyframes face-orb-speak{0%,100%{scale:1}18%{scale:1.06}32%{scale:.98}52%{scale:1.04}70%{scale:.99}}
`

type Span = readonly [from: number, length: number]

type Blob = {
  name: string
  tone: string
  width: number
  left: Span
  top: Span
  turn: string
  reverse?: boolean
}

/* Back to front: the face's color, the second, a lighter third and a white highlight, each turning at its own pace. */
const BLOBS: readonly Blob[] = [
  {
    name: "color",
    tone: "var(--face)",
    width: 100,
    left: [-20, 10],
    top: [-15, 10],
    turn: "13s",
  },
  {
    name: "second",
    tone: "var(--face-orb-second)",
    width: 85,
    left: [30, 10],
    top: [-20, 10],
    turn: "9s",
    reverse: true,
  },
  {
    name: "third",
    tone: "color-mix(in srgb,var(--face-orb-third) 90%,var(--white))",
    width: 80,
    left: [-10, 15],
    top: [40, 10],
    turn: "11s",
  },
  {
    name: "light",
    tone: "color-mix(in srgb,var(--white) 55%,transparent)",
    width: 55,
    left: [25, 20],
    top: [25, 15],
    turn: "7s",
    reverse: true,
  },
]

/* The draw order of `random` is part of the look: left, then top, blob by blob. */
function placeBlobs({ seed, color, second }: FaceRecipeOf<"orbs">) {
  const random = faceRandom(
    seed * 131 + 7 * FACE_HUES.indexOf(color) + FACE_HUES.indexOf(second),
  )
  const at = ([from, length]: Span) =>
    `${(from + random() * length).toFixed(2)}%`
  return BLOBS.map((blob) => ({ ...blob, x: at(blob.left), y: at(blob.top) }))
}

/* How much longer a turn takes in each state: think and work spin faster, wait, done and error slower. */
const PACE: Partial<Record<FaceState, number>> = {
  think: 0.35,
  work: 0.16,
  wait: 2.2,
  done: 1.6,
  error: 3,
}

/* The state changes the rate, not the duration: a new duration would jump every blob to another angle. */
function usePace(state: FaceState) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const rate = 1 / (PACE[state] ?? 1)
  React.useLayoutEffect(() => {
    const orb = ref.current
    if (!orb || typeof orb.getAnimations !== "function") return
    const apply = () => {
      for (const turn of orb.getAnimations({ subtree: true }))
        if (
          (turn as CSSAnimation).animationName === "face-orb-spin" &&
          turn.playbackRate !== rate
        )
          turn.updatePlaybackRate(rate)
    }
    apply()
    orb.addEventListener("animationstart", apply)
    return () => orb.removeEventListener("animationstart", apply)
  }, [rate])
  return ref
}

type OrbFaceProps = FaceProps<FaceRecipeOf<"orbs">>

/* A sphere of three colors turning inside, with no face: the pace and the glow show the state. */
function OrbFace({ recipe, ...props }: OrbFaceProps) {
  const orb = usePace(props.state ?? "idle")
  const hues = {
    "--face-orb-second": faceHueVar(recipe.second),
    "--face-orb-third": faceHueVar(recipe.third),
  } as React.CSSProperties
  return (
    <FaceFrame recipe={recipe} {...props}>
      <FaceStyleSheet name="orbs" css={CSS} />
      <span data-slot="face-art">
        <span ref={orb} data-slot="face-orb" style={hues}>
          {placeBlobs(recipe).map((blob) => (
            <span
              key={blob.name}
              data-slot="face-orb-turn"
              style={
                {
                  "--face-orb-turn": blob.turn,
                  "--face-orb-way": blob.reverse ? "reverse" : undefined,
                } as React.CSSProperties
              }
            >
              <span
                data-slot="face-orb-blob"
                style={
                  {
                    "--face-orb-tone": blob.tone,
                    width: `${blob.width}%`,
                    left: blob.x,
                    top: blob.y,
                  } as React.CSSProperties
                }
              />
            </span>
          ))}
          <span data-slot="face-orb-glow" />
        </span>
      </span>
    </FaceFrame>
  )
}

export type { OrbFaceProps }
export { OrbFace }
