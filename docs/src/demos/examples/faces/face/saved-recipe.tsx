import {
  Face,
  parseFaceRecipe,
  rollFaceRecipe,
} from "@/components/ui/faces/face"

const stored = [
  {
    name: "Paid media",
    face: '{"v":1,"style":"masks","look":"soft","color":"saturn","seed":52,"shape":"half","facet":"diagonal-high","eyes":"cut"}',
  },
  { name: "Topic research", face: '{"v":2,"style":"masks"}' },
  { name: "Copy editor", face: null },
  { name: "Reports", face: "{not json" },
]

/* Text that isn't JSON counts as no recipe, like JSON that isn't a recipe. */
function readRecipe(text: string | null) {
  if (!text) return undefined
  try {
    return parseFaceRecipe(JSON.parse(text))
  } catch {
    return undefined
  }
}

function faceOf(name: string, text: string | null) {
  return readRecipe(text) ?? rollFaceRecipe("masks", name)
}

export default function FaceSavedRecipe() {
  return (
    <ul aria-label="Agents" className="grid w-full max-w-xs gap-3 text-sm">
      {stored.map((agent) => (
        <li key={agent.name} className="flex items-center gap-3">
          <Face recipe={faceOf(agent.name, agent.face)} size={32} />
          <span className="font-medium">{agent.name}</span>
        </li>
      ))}
    </ul>
  )
}
