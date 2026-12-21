import { FaceFrame } from "@/components/ui/faces/face-frame"
import { rollFaceRecipe } from "@/components/ui/faces/face-recipe"

const recipe = rollFaceRecipe("masks", "Paid media", { look: "color" })

const sizes = [16, 20, 24, 32, 40, 64]

export default function FaceFrameRing() {
  return (
    <div className="flex items-end gap-5 rounded-xl bg-surface-raised p-5 shadow-control [--face-ring:var(--surface-raised)]">
      {sizes.map((size) => (
        <div
          key={size}
          className="grid justify-items-center gap-1.5 text-xs text-muted-foreground"
        >
          <FaceFrame recipe={recipe} state="wait" size={size}>
            <span
              data-slot="face-art"
              className="flex items-center justify-center text-[calc(var(--face-size)*0.36)] font-semibold"
            >
              P
            </span>
          </FaceFrame>
          {size}px
        </div>
      ))}
    </div>
  )
}
