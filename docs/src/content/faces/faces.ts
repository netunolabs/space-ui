import type { FacesEntry } from "../types"

export const faces: FacesEntry[] = [
  {
    slug: "face",
    name: "Face",
    imports: ["Face"],
    registry: "face",
    description:
      "One component for any saved face: it reads the pattern from the recipe and draws it, in eight states and at any size.",
  },
  {
    slug: "face-frame",
    name: "Face frame",
    imports: ["FaceFrame", "FaceGlyph"],
    registry: "face-frame",
    description:
      "The tile every face sits in, with the look's colors, the state badge and the motion rules, ready to hold a drawing of your own.",
  },
]
