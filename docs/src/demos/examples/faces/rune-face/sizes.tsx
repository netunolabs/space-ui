import { rollFaceRecipe } from "@/components/ui/faces/face-recipe"
import { RuneFace } from "@/components/ui/faces/rune-face"

const planner = rollFaceRecipe("runes", "Calendar planner")

const places = [
  { size: 64, place: "Profile" },
  { size: 40, place: "Empty chat" },
  { size: 32, place: "Message" },
  { size: 24, place: "List row" },
  { size: 20, place: "Sidebar" },
  { size: 16, place: "Mention" },
]

export default function RuneFaceSizes() {
  return (
    <div className="flex flex-wrap items-end gap-5 text-xs text-muted-foreground">
      {places.map(({ size, place }) => (
        <figure key={size} className="grid justify-items-center gap-2">
          <RuneFace recipe={planner} state="wait" size={size} />
          <figcaption>
            {place}, {size}px
          </figcaption>
        </figure>
      ))}
    </div>
  )
}
