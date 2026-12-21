import type { FaceRecipeOf } from "@/components/ui/faces/face-recipe"
import { VisorFace } from "@/components/ui/faces/visor-face"

const supportDesk: FaceRecipeOf<"visors"> = {
  v: 1,
  style: "visors",
  look: "free",
  color: "tide",
  seed: 6,
  helmet: "round",
  visor: "bubble",
  eyes: "big",
}

export default function VisorFaceDemo() {
  return (
    <div className="flex items-center gap-4 text-sm">
      <VisorFace recipe={supportDesk} state="speak" size={112} />
      <p className="grid gap-0.5">
        <strong className="font-medium">Support desk</strong>
        <span className="text-muted-foreground">
          Answering a question about refunds
        </span>
      </p>
    </div>
  )
}
