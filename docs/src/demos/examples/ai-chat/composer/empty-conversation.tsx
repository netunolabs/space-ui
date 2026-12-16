import { useRef, useState } from "react"

import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { Button } from "@/components/ui/button"

const starters = [
  "Summarize last week's ads",
  "Suggest three Reels for the Holiday Kit",
  "Build the January post calendar",
]

export default function ComposerEmptyConversation() {
  const composer = useRef<ComposerApi>(null)
  const [request, setRequest] = useState("")

  const startWith = (text: string) => {
    setRequest(text)
    composer.current?.focus()
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <p className="text-center text-lg font-medium">
        Where does Paid media start today?
      </p>
      <Composer
        hero
        apiRef={composer}
        label="Message to Paid media"
        shortcut={null}
        placeholder="Describe what you need"
        value={request}
        onValueChange={setRequest}
        onSubmit={() => setRequest("")}
        end={
          <SendButton
            hasDraft={request.trim() !== ""}
            onSend={() => setRequest("")}
          />
        }
      />
      <div className="flex flex-wrap justify-center gap-2">
        {starters.map((text) => (
          <Button
            key={text}
            variant="outline"
            size="compact"
            onClick={() => startWith(text)}
          >
            {text}
          </Button>
        ))}
      </div>
    </div>
  )
}
