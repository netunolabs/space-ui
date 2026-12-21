import { rollFaceRecipe } from "@/components/ui/faces/face-recipe"
import { MaskFace } from "@/components/ui/faces/mask-face"

const crew = ["Content", "Ads", "Comments", "Calendar"]

export default function MaskFaceStack() {
  return (
    <div className="flex items-center gap-3 text-sm">
      <div className="flex -space-x-2">
        {crew.map((name) => (
          <MaskFace
            key={name}
            recipe={rollFaceRecipe("masks", name, { look: "color" })}
            label={name}
            size={32}
            className="ring-2 ring-background"
          />
        ))}
      </div>
      <span className="text-muted-foreground">
        {crew.length} agents on the Holiday Kit campaign
      </span>
    </div>
  )
}
