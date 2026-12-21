import { faceSamples } from "@/components/ui/faces/face-recipe.samples"
import { PersonFace } from "@/components/ui/faces/person-face"

const team = [
  "Content",
  "Ads",
  "Comments",
  "Reports",
  "Calendar",
  "Research",
  "Review",
  "Data",
]

export default function PersonFaceDemo() {
  return (
    <ul
      aria-label="Team"
      className="grid grid-cols-4 gap-x-6 gap-y-4 text-center text-sm"
    >
      {faceSamples("people").map((recipe, i) => (
        <li key={team[i]} className="grid justify-items-center gap-1.5">
          <PersonFace recipe={recipe} size={56} />
          {team[i]}
        </li>
      ))}
    </ul>
  )
}
