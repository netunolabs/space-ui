import { useState } from "react"

import {
  FACE_PARTS,
  type FacePartValue,
  type FaceRecipeOf,
  faceLabel,
} from "@/components/ui/faces/face-recipe"
import { NativeFace } from "@/components/ui/faces/native-face"
import { RadioGroup, RadioOption } from "@/components/ui/radio-group"

type Creature = FacePartValue<"natives", "creature">

const researcher: FaceRecipeOf<"natives"> = {
  v: 1,
  style: "natives",
  look: "tile",
  color: "tide",
  seed: 6,
  creature: "dune",
}

export default function NativeFaceCreaturePicker() {
  const [creature, setCreature] = useState<Creature>(researcher.creature)

  return (
    <div className="grid w-full max-w-sm justify-items-center gap-4">
      <NativeFace
        recipe={{ ...researcher, creature }}
        state="think"
        size={88}
      />
      <RadioGroup<Creature>
        aria-label="Creature"
        value={creature}
        onValueChange={(next) => next && setCreature(next)}
        className="grid w-full grid-cols-4 gap-1"
      >
        {FACE_PARTS.natives.creature.map((option) => (
          <RadioOption
            key={option}
            value={option}
            indicator={false}
            variant="neutral"
            className="flex-col items-center gap-1 px-1 text-xs"
          >
            <NativeFace
              recipe={{ ...researcher, creature: option }}
              size={40}
              still
            />
            {faceLabel(option)}
          </RadioOption>
        ))}
      </RadioGroup>
    </div>
  )
}
