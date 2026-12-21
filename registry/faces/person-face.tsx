import { FaceFrame, type FaceProps, FaceStyleSheet } from "./face-frame"
import type { FaceRecipeOf } from "./face-recipe"
import { PersonDrawing } from "./person-face.drawing"

const SCOPE = "[data-slot=face][data-style=people]"

/* The lines, the eyes and the mouth keep the hair's ink in every look and theme, like a drawing on paper. */
const CSS = `
${SCOPE}[data-look=color]{--face-tile:color-mix(in srgb,var(--face) 62%,var(--white))}
${SCOPE} [data-slot=face-art]{clip-path:inset(0 round 22.4%)}
${SCOPE} :is(.line,.skin,.hair,.shirt){stroke:var(--face-hair);stroke-width:var(--person-stroke);stroke-linejoin:round}
${SCOPE} .line{fill:none;stroke-linecap:round}
${SCOPE} .glasses{stroke-width:calc(var(--person-stroke)*.85)}
${SCOPE} .skin{fill:var(--person-skin)}
${SCOPE} .hair{fill:var(--person-hair)}
${SCOPE} .hair.shaved{fill:color-mix(in srgb,var(--person-hair) 45%,var(--person-skin))}
${SCOPE} .shirt{fill:var(--person-shirt)}
${SCOPE} .ink{fill:var(--face-hair)}
${SCOPE} .cheek{fill:color-mix(in srgb,var(--face-coral) 80%,var(--white));opacity:.45}
${SCOPE} .bearded :is(.mouth,.smile,.frown){stroke:var(--white)}
${SCOPE} .bearded .mouth-open .move{stroke:var(--white);stroke-width:1.2}
${SCOPE} .move{transform-box:fill-box;transform-origin:center;transition:translate .35s,rotate .35s,scale .2s}
${SCOPE} :is(.eyes-closed,.eyes-happy,.mouth-open,.smile,.frown){display:none}
${SCOPE}[data-state=idle] .eyes-open .move{animation:face-people-blink 5.6s calc(var(--face-seed)*-1.1s) infinite}
${SCOPE}[data-state=think] .eyes-open{translate:1.6px -1.6px}
${SCOPE}[data-state=think] .brow-left{translate:0 -1.6px}
${SCOPE}[data-state=work] .eyes-open{translate:0 1.5px}
${SCOPE}[data-state=work] .eyes-open .move{scale:1 .7}
${SCOPE}[data-state=work] .brows{translate:0 .8px}
${SCOPE}[data-state=speak] .mouth{display:none}
${SCOPE}[data-state=speak] .mouth-open{display:inline}
${SCOPE}[data-state=speak] .mouth-open .move{animation:face-people-talk .8s ease-in-out infinite}
${SCOPE}[data-state=wait] .brows{translate:0 -2px}
${SCOPE}[data-state=done] :is(.eyes-open,.mouth){display:none}
${SCOPE}[data-state=done] :is(.eyes-happy,.smile){display:inline}
${SCOPE}[data-state=error] .mouth{display:none}
${SCOPE}[data-state=error] .frown{display:inline}
${SCOPE}[data-state=error] .brow-left{rotate:14deg}
${SCOPE}[data-state=error] .brow-right{rotate:-14deg}
${SCOPE}[data-state=pause] .eyes-open{display:none}
${SCOPE}[data-state=pause] .eyes-closed{display:inline}
@keyframes face-people-blink{0%,95%,100%{scale:1 1}97.5%{scale:1 .1}}
@keyframes face-people-talk{0%,100%{scale:1 1}50%{scale:1 .35}}
`

type PersonFaceProps = FaceProps<FaceRecipeOf<"people">>

function PersonFace({ recipe, size = 32, ...props }: PersonFaceProps) {
  return (
    <FaceFrame recipe={recipe} size={size} {...props}>
      <FaceStyleSheet name="people" css={CSS} />
      <svg data-slot="face-art" viewBox="0 0 100 100" aria-hidden="true">
        <PersonDrawing recipe={recipe} small={size <= 24} />
      </svg>
    </FaceFrame>
  )
}

export type { PersonFaceProps }
export { PersonFace }
