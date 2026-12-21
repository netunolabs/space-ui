import type { FaceRecipeOf, FaceState } from "@/components/ui/faces/face-recipe"
import { RuneFace } from "@/components/ui/faces/rune-face"

const writer: FaceRecipeOf<"runes"> = {
  v: 1,
  style: "runes",
  look: "soft",
  color: "tide",
  seed: 4,
  sign: 117,
}

const states: { state: FaceState; words: string }[] = [
  { state: "think", words: "Thinking" },
  { state: "work", words: "Working" },
  { state: "speak", words: "Replying" },
  { state: "wait", words: "Waiting for you" },
  { state: "error", words: "Something failed" },
  { state: "pause", words: "Paused" },
]

export default function RuneFaceStates() {
  return (
    <ul
      aria-label="States"
      className="grid grid-cols-3 gap-x-6 gap-y-4 text-sm text-muted-foreground"
    >
      {states.map(({ state, words }) => (
        <li key={state} className="flex items-center gap-2.5">
          <RuneFace recipe={writer} state={state} size={44} />
          {words}
        </li>
      ))}
    </ul>
  )
}
