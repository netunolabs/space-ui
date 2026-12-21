import type { FaceRecipeOf } from "@/components/ui/faces/face-recipe"
import { NativeFace } from "@/components/ui/faces/native-face"

const reports: FaceRecipeOf<"natives"> = {
  v: 1,
  style: "natives",
  look: "free",
  color: "saturn",
  seed: 8,
  creature: "mesa",
}

export default function NativeFaceDemo() {
  return (
    <div className="flex items-center gap-4 text-sm">
      <NativeFace recipe={reports} state="work" size={104} />
      <dl className="grid gap-0.5">
        <dt className="font-medium">Reports</dt>
        <dd className="text-muted-foreground">Building the November report</dd>
      </dl>
    </div>
  )
}
