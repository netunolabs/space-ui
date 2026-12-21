import { useState } from "react"

import { FaceFrame, FaceGlyph } from "@/components/ui/faces/face-frame"
import {
  type FaceState,
  rollFaceRecipe,
} from "@/components/ui/faces/face-recipe"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

const recipe = rollFaceRecipe("masks", "Budget control")

const states: { value: FaceState; label: string }[] = [
  { value: "idle", label: "Idle" },
  { value: "wait", label: "Waiting" },
  { value: "error", label: "Error" },
  { value: "pause", label: "Paused" },
]

function Bean({ id }: { id: string }) {
  return (
    <>
      <defs>
        <mask id={`${id}-eyes`} maskUnits="userSpaceOnUse">
          <rect width="100" height="100" fill="white" />
          <rect x="35" y="36" width="9" height="22" rx="4.5" fill="black" />
          <rect x="56" y="36" width="9" height="22" rx="4.5" fill="black" />
        </mask>
      </defs>
      <g mask={`url(#${id}-eyes)`}>
        <circle cx="50" cy="50" r="32" fill="currentColor" />
        <path
          d="M18 54H82A32 32 0 0 1 18 54Z"
          style={{ fill: "var(--face-mid)" }}
        />
      </g>
    </>
  )
}

export default function FaceFrameOwnGlyph() {
  const [state, setState] = useState<FaceState>("idle")

  return (
    <div className="grid justify-items-center gap-5">
      <FaceFrame recipe={recipe} state={state} size={96}>
        <FaceGlyph state={state}>{(id) => <Bean id={id} />}</FaceGlyph>
      </FaceFrame>
      <SegmentedControl
        aria-label="State"
        value={state}
        onValueChange={(next) => next && setState(next)}
      >
        {states.map((option) => (
          <SegmentedControlItem key={option.value} value={option.value}>
            {option.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  )
}
