import { useState } from "react"

import type { FaceRecipeOf } from "@/components/ui/faces/face-recipe"
import { OrbFace } from "@/components/ui/faces/orb-face"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

const copyEditor: FaceRecipeOf<"orbs"> = {
  v: 1,
  style: "orbs",
  look: "tile",
  color: "nebula",
  second: "saturn",
  third: "tide",
  seed: 7,
}

const steps = {
  think: { label: "Plan", text: "Reading the brief for the December posts" },
  work: { label: "Write", text: "Writing captions for 6 posts" },
  wait: { label: "Review", text: "Waiting for you to approve the captions" },
  done: { label: "Publish", text: "Scheduled 6 posts for December" },
}

type Step = keyof typeof steps

export default function OrbFaceStates() {
  const [step, setStep] = useState<Step>("work")

  return (
    <div className="grid w-full max-w-md gap-5 text-sm">
      <SegmentedControl<Step>
        aria-label="Step of the task"
        value={step}
        onValueChange={(next) => next && setStep(next)}
      >
        {(Object.keys(steps) as Step[]).map((id) => (
          <SegmentedControlItem key={id} value={id}>
            {steps[id].label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <div className="flex items-center gap-3">
        <OrbFace recipe={copyEditor} state={step} size={40} />
        <p className="min-w-0">
          <span className="block font-medium">Copy editor</span>
          <span className="block text-muted-foreground">
            {steps[step].text}
          </span>
        </p>
      </div>
    </div>
  )
}
