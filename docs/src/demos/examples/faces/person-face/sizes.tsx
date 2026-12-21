import { rollFaceRecipe } from "@/components/ui/faces/face-recipe"
import { PersonFace } from "@/components/ui/faces/person-face"

const editor = rollFaceRecipe("people", "Copy editor")

export default function PersonFaceSizes() {
  return (
    <div className="grid w-full max-w-md gap-4 text-sm">
      <header className="flex items-center gap-3">
        <PersonFace recipe={editor} size={40} />
        <div>
          <h4 className="font-medium">Copy editor</h4>
          <p className="text-[13px] text-muted-foreground">
            Reviews every caption before it goes out
          </p>
        </div>
      </header>
      <p className="text-muted-foreground">
        <span className="inline-flex items-center gap-1 align-bottom font-medium text-foreground">
          <PersonFace recipe={editor} size={16} />
          Copy editor
        </span>{" "}
        suggested a shorter caption for the Holiday Kit post.
      </p>
    </div>
  )
}
