import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import type { FaceRecipeOf } from "@/components/ui/faces/face-recipe"
import { NativeFace } from "@/components/ui/faces/native-face"

const support: FaceRecipeOf<"natives"> = {
  v: 1,
  style: "natives",
  look: "tile",
  color: "nebula",
  seed: 5,
  creature: "balancer",
}

const answer =
  "The Black Friday ad paused at midnight, as planned. It reached 18,400 people and brought 312 visits to the store."

export default function NativeFaceReply() {
  const [shown, setShown] = useState(0)
  const replying = shown < answer.length

  useEffect(() => {
    if (!replying) return
    const timer = setTimeout(() => setShown((count) => count + 3), 45)
    return () => clearTimeout(timer)
  }, [replying, shown])

  return (
    <div className="grid w-full max-w-sm gap-4 text-sm">
      <article className="flex gap-3">
        <NativeFace
          recipe={support}
          state={replying ? "speak" : "idle"}
          size={32}
        />
        <div className="min-w-0">
          <p className="font-medium">Support</p>
          <p className="mt-0.5 min-h-15 text-pretty">
            {answer.slice(0, shown)}
          </p>
        </div>
      </article>
      <Button
        size="sm"
        variant="outline"
        disabled={replying}
        focusableWhenDisabled
        onClick={() => setShown(0)}
        className="justify-self-start"
      >
        Ask again
      </Button>
    </div>
  )
}
