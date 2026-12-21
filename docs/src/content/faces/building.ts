import type { FacesEntry } from "../types"

export const building: FacesEntry[] = [
  {
    slug: "face-creator",
    name: "Face creator",
    imports: ["FaceCreator"],
    registry: "face-creator",
    description:
      "Build an agent's face part by part, with suggestions, locks and undo.",
  },
  {
    slug: "face-picker",
    name: "Face picker",
    imports: ["FacePicker"],
    registry: "face-picker",
    description:
      "Choose the pattern and the look that every agent in the workspace shares.",
  },
]
