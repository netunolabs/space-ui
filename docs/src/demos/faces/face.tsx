import { Face, rollFaceRecipe } from "@/components/ui/faces/face"

const team = [
  { name: "Paid media", face: rollFaceRecipe("masks", "Paid media") },
  { name: "Comments", face: rollFaceRecipe("people", "Comments") },
  { name: "Reports", face: rollFaceRecipe("worlds", "Reports") },
  { name: "Calendar", face: rollFaceRecipe("visors", "Calendar") },
]

export default function FaceDemo() {
  return (
    <ul aria-label="Team" className="grid w-full max-w-xs gap-3">
      {team.map((agent) => (
        <li key={agent.name} className="flex items-center gap-3 text-sm">
          <Face recipe={agent.face} size={40} />
          <span className="font-medium">{agent.name}</span>
        </li>
      ))}
    </ul>
  )
}
