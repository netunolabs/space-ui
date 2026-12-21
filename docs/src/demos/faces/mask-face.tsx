import {
  type FaceState,
  rollFaceRecipe,
} from "@/components/ui/faces/face-recipe"
import { MaskFace } from "@/components/ui/faces/mask-face"

type Message = {
  agent: string
  state: FaceState
  status: string
  text: string
}

const thread: Message[] = [
  {
    agent: "Ads",
    state: "wait",
    status: "Waiting for you",
    text: "Ad 3 costs half as much per click as the others. Should I move the budget to it?",
  },
  {
    agent: "Comments",
    state: "speak",
    status: "Replying",
    text: "Answering the 12 new questions on the Holiday Kit post.",
  },
]

export default function MaskFaceDemo() {
  return (
    <div className="grid w-full max-w-sm gap-5 text-sm">
      {thread.map((message) => (
        <article key={message.agent} className="flex gap-3">
          <MaskFace
            recipe={rollFaceRecipe("masks", message.agent)}
            state={message.state}
            size={32}
          />
          <div className="min-w-0">
            <p className="flex items-baseline gap-2">
              <span className="font-medium">{message.agent}</span>
              <span className="text-xs text-muted-foreground">
                {message.status}
              </span>
            </p>
            <p className="mt-0.5 text-pretty">{message.text}</p>
          </div>
        </article>
      ))}
    </div>
  )
}
