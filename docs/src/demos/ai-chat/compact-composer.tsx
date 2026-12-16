import { useEffect, useState } from "react"

import {
  CollapsibleComposer,
  CompactComposer,
} from "@/components/ui/ai-chat/compact-composer"
import { Composer } from "@/components/ui/ai-chat/composer"
import { ComposerMenu } from "@/components/ui/ai-chat/composer-menu"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import {
  RecordingBar,
  VoiceButton,
} from "@/components/ui/ai-chat/voice-recorder"

function useSecondsSince(running: boolean) {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    if (!running) return
    const tick = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    return () => {
      window.clearInterval(tick)
      setSeconds(0)
    }
  }, [running])
  return seconds
}

export default function CompactComposerDemo() {
  const [draft, setDraft] = useState("")
  const [recording, setRecording] = useState(false)
  const seconds = useSecondsSince(recording)
  const empty = draft.trim() === ""

  const send = () => {
    setRecording(false)
    setDraft("")
  }

  return (
    <CollapsibleComposer
      touch
      className="w-[360px] max-w-full"
      expanded={() => (
        <Composer
          touch
          label="Message to Paid media"
          placeholder="Ask Paid media for something"
          value={draft}
          onValueChange={setDraft}
          onSubmit={send}
          start={<ComposerMenu touch />}
          end={<SendButton touch hasDraft={!empty} onSend={send} />}
        />
      )}
      compact={({ expand }) => (
        <CompactComposer
          touch
          label="Message to Paid media"
          placeholder="Ask Paid media a question"
          value={draft}
          onValueChange={setDraft}
          onExpand={expand}
          end={
            empty ? (
              <VoiceButton primary touch onStart={() => setRecording(true)} />
            ) : (
              <SendButton touch hasDraft onSend={send} />
            )
          }
          overlay={
            recording && (
              <RecordingBar
                className="rounded-xl px-3"
                levels={Array.from({ length: seconds * 8 }, (_, i) =>
                  Math.min(1, 0.25 + Math.abs(Math.sin(i * 1.7)) * 0.7),
                )}
                elapsed={seconds}
                onCancel={() => setRecording(false)}
                onStop={() => {
                  setRecording(false)
                  setDraft("Raise the repeat-buyer ad set by 20%")
                }}
                onSend={send}
              />
            )
          }
        />
      )}
    />
  )
}
