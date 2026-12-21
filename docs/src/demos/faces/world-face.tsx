import type { FaceRecipeOf } from "@/components/ui/faces/face-recipe"
import { WorldFace } from "@/components/ui/faces/world-face"

const topicResearch: FaceRecipeOf<"worlds"> = {
  v: 1,
  style: "worlds",
  look: "free",
  color: "saturn",
  seed: 5,
  shape: "round",
  terrain: "bands",
  orbit: "wide-ring",
  eyes: "pill",
}

export default function WorldFaceDemo() {
  return (
    <figure className="flex flex-col items-center gap-3 text-center text-sm">
      <WorldFace recipe={topicResearch} state="think" size={112} />
      <figcaption>
        <span className="block font-medium">Topic research</span>
        <span className="text-muted-foreground">
          Reading this week's most saved posts
        </span>
      </figcaption>
    </figure>
  )
}
