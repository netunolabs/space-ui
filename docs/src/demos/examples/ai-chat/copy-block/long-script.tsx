import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyBlock } from "@/components/ui/ai-chat/copy-block"

const script = `Reels: Holiday Kit unboxing (30 s)

Scene 1 · 0 to 3 s
Hands opening the red box on the wooden table.
On-screen text: "Open it with me?"
Sound: tissue paper unfolding.

Scene 2 · 3 to 8 s
Close-up on the serum coming out of the box, with window light hitting the glass.
On-screen text: "Face serum with vitamin C"

Scene 3 · 8 to 13 s
The moisturizer and the embroidered pouch side by side.
On-screen text: "Moisturizer + embroidered pouch"

Scene 4 · 13 to 20 s
A drop of serum on the back of the hand, spread slowly.
Voice-over: "Light, fragrant and ready to give."

Scene 5 · 20 to 26 s
The box closed again, with the bow, handed to someone else.
On-screen text: "Arrives in up to 2 business days"

Scene 6 · 26 to 30 s
Lumi logo on a cream background.
On-screen text: "Lumi Holiday Kit · $149"
Call to action: "Link in bio"`

export default function CopyBlockLongScript() {
  return (
    <AgentMessage agentName="Creative director" className="w-full max-w-xl">
      <p>The script for the unboxing Reel, scene by scene:</p>
      <CopyBlock label="Script" text={script} announcement="Script copied" />
    </AgentMessage>
  )
}
