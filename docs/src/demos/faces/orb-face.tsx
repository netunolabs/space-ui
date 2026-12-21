import type { FaceRecipeOf } from "@/components/ui/faces/face-recipe"
import { OrbFace } from "@/components/ui/faces/orb-face"

const paidMedia: FaceRecipeOf<"orbs"> = {
  v: 1,
  style: "orbs",
  look: "free",
  color: "tide",
  second: "uranus",
  third: "saturn",
  seed: 12,
}

export default function OrbFaceDemo() {
  return (
    <section className="grid max-w-xs justify-items-center gap-4 text-center">
      <OrbFace recipe={paidMedia} state="think" size={96} />
      <div className="grid gap-1">
        <h4 className="font-medium">Paid media</h4>
        <p className="text-sm text-muted-foreground">
          Comparing the cost per click of three ads
        </p>
      </div>
    </section>
  )
}
