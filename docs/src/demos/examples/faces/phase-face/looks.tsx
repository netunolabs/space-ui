import type { FaceLook, FaceRecipeOf } from "@/components/ui/faces/face-recipe"
import { PhaseFace } from "@/components/ui/faces/phase-face"

const research: FaceRecipeOf<"phases"> = {
  v: 1,
  style: "phases",
  look: "soft",
  color: "tide",
  seed: 5,
  symbol: "pair",
  angle: 40,
  variant: 0,
}

const looks: { look: FaceLook<"phases">; where: string }[] = [
  { look: "soft", where: "Lists and chat" },
  { look: "color", where: "Headers" },
  { look: "black", where: "Dense tables" },
  { look: "painting", where: "A profile" },
]

export default function PhaseFaceLooks() {
  return (
    <div className="flex flex-wrap justify-center gap-6 text-sm">
      {looks.map(({ look, where }) => (
        <figure key={look} className="grid justify-items-center gap-2">
          <PhaseFace
            recipe={{ ...research, look }}
            painting="/scenery/kanab-canyon.jpg"
            size={64}
          />
          <figcaption className="text-muted-foreground">{where}</figcaption>
        </figure>
      ))}
    </div>
  )
}
