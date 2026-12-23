import { rollFaceRecipe } from "@/components/ui/faces/face-recipe"
import { PlanetFace } from "@/components/ui/faces/planet-face"

const agents = [
  { name: "Results", state: "think", text: "Reading last week's numbers" },
  { name: "Paid media", state: "work", text: "Moving the budget of 3 ads" },
  { name: "Copy editor", state: "wait", text: "Waiting for your approval" },
  { name: "Community", state: "done", text: "Answered 12 comments" },
] as const

export default function PlanetFaceStates() {
  return (
    <ul className="grid gap-4 text-sm sm:grid-cols-2">
      {agents.map(({ name, state, text }) => (
        <li key={name} className="flex items-center gap-3">
          <PlanetFace
            recipe={rollFaceRecipe("planets", name)}
            state={state}
            size={40}
          />
          <span>
            <span className="block font-medium">{name}</span>
            <span className="block text-muted-foreground">{text}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
