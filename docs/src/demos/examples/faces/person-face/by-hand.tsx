import type { FaceRecipeOf } from "@/components/ui/faces/face-recipe"
import { PersonFace } from "@/components/ui/faces/person-face"

const researcher: FaceRecipeOf<"people"> = {
  v: 1,
  style: "people",
  look: "color",
  color: "tide",
  seed: 6,
  head: "round",
  hair: "curly",
  beard: "none",
  glasses: "square",
  collar: "crew",
  skin: 5,
  shirt: "saturn",
  grey: false,
  cheeks: false,
}

export default function PersonFaceByHand() {
  return (
    <article className="flex w-full max-w-sm items-center gap-4 rounded-xl border p-4">
      <PersonFace recipe={researcher} size={64} />
      <div className="min-w-0">
        <h4 className="font-medium">Topic research</h4>
        <p className="text-sm text-muted-foreground">
          Finds what people ask about each week, with the sources.
        </p>
      </div>
    </article>
  )
}
