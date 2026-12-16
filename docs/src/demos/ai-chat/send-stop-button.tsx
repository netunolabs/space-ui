import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import { SendButton } from "@/components/ui/ai-chat/send-button"

export default function SendStopButtonDemo() {
  const [draft, setDraft] = useState("Use photo 2, not 1")
  const [working, setWorking] = useState(true)

  const deliver = () => {
    setDraft("")
    setWorking(true)
  }

  return (
    <div className="w-full max-w-2xl pt-24">
      <Composer
        label="Message to Paid media"
        placeholder={
          working
            ? "Send more instructions or wait for it to finish"
            : "Ask Paid media for something"
        }
        value={draft}
        onValueChange={setDraft}
        onSubmit={deliver}
        end={
          <SendButton
            hasDraft={draft.trim() !== ""}
            working={working}
            stopHint="Stop Paid media"
            onSend={deliver}
            onStop={() => setWorking(false)}
            onOption={(option) => {
              if (option === "now") deliver()
            }}
          />
        }
      />
    </div>
  )
}
