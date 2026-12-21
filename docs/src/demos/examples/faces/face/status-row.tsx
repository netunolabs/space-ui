import {
  Face,
  type FaceState,
  faceSamples,
  faceText,
} from "@/components/ui/faces/face"

const [face] = faceSamples("orbs")
const states: FaceState[] = ["work", "wait", "done", "error", "pause"]

export default function FaceStatusRow() {
  return (
    <ul aria-label="Paid media runs" className="grid w-full max-w-xs gap-3">
      {states.map((state) => (
        <li key={state} className="flex items-center gap-3 text-sm">
          <Face recipe={face} state={state} size={32} />
          <span className="grid">
            <span className="font-medium">Paid media</span>
            <span className="text-muted-foreground">
              {faceText("state", state)}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
