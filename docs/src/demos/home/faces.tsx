import { useEffect, useState } from "react"

import {
  FACE_STYLES,
  Face,
  type FaceState,
  faceText,
  rollFaceRecipe,
} from "@/components/ui/faces/face"

const names = [
  "Content",
  "Launch",
  "Billing",
  "Comments",
  "Research",
  "Reports",
  "Agenda",
  "Support",
]
const team = FACE_STYLES.map((style, index) => ({
  style,
  recipe: rollFaceRecipe(style, names[index]),
}))

const states: FaceState[] = ["idle", "think", "work", "wait", "done"]
const STATE_MS = 2600

/* Eight faces in the same state, which changes by itself. */
export default function FacesPreview() {
  const [step, setStep] = useState(0)
  const state = states[step % states.length]
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = window.setInterval(() => setStep((now) => now + 1), STATE_MS)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <div className="p-5">
      <ul aria-hidden="true" className="mx-auto grid w-fit grid-cols-4 gap-4">
        {team.map(({ style, recipe }) => (
          <li key={style}>
            <Face recipe={recipe} state={state} size={60} />
          </li>
        ))}
      </ul>
      <p className="mt-4 text-center text-[13px] text-muted-foreground">
        {faceText("state", state)}
      </p>
    </div>
  )
}
