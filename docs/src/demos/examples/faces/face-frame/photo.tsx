import { FaceFrame } from "@/components/ui/faces/face-frame"
import { rollFaceRecipe } from "@/components/ui/faces/face-recipe"

export default function FaceFramePhoto() {
  return (
    <div className="flex items-center gap-3 text-sm">
      <FaceFrame
        recipe={rollFaceRecipe("masks", "Travel desk")}
        state="done"
        size={48}
      >
        <img
          data-slot="face-art"
          src="/scenery/calm-sea.jpg"
          alt=""
          className="size-full overflow-hidden rounded-[inherit] object-cover"
        />
      </FaceFrame>
      <div>
        <p className="font-medium">Travel desk</p>
        <p className="text-muted-foreground">Booked the flights for Friday</p>
      </div>
    </div>
  )
}
