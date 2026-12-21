import { useState } from "react"

import {
  FACE_STATES,
  type FaceState,
  faceText,
} from "@/components/ui/faces/face"
import {
  FacePicker,
  type FacePickerValue,
} from "@/components/ui/faces/face-picker"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

export default function FacePickerPreviewState() {
  const [faces, setFaces] = useState<FacePickerValue>({
    style: "worlds",
    look: "tile",
  })
  const [state, setState] = useState<FaceState>("wait")

  return (
    <div className="grid w-full max-w-lg gap-4">
      <SegmentedControl<FaceState>
        size="compact"
        aria-label="Preview state"
        value={state}
        onValueChange={(next) => next && setState(next)}
        className="max-w-full overflow-x-auto"
      >
        {FACE_STATES.map((option) => (
          <SegmentedControlItem key={option} value={option}>
            {faceText("state", option)}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <FacePicker
        value={faces}
        onValueChange={setFaces}
        styles={["worlds", "visors", "natives"]}
        state={state}
      />
    </div>
  )
}
