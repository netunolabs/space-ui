import { useRef, useState } from "react"

import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import {
  RecordingBar,
  TranscriptionError,
} from "@/components/ui/ai-chat/voice-recorder"

const keptLevels = Array.from(
  { length: 140 },
  (_, i) => 0.25 + Math.abs(Math.sin(i * 0.4)) * 0.6,
)

const reply =
  "Reply to the giveaway comments with the link to the rules in the Stories."

export default function VoiceInputTranscriptionFailed() {
  const composer = useRef<ComposerApi>(null)
  const [draft, setDraft] = useState("")
  const [recording, setRecording] = useState<"failed" | "retrying" | null>(
    "failed",
  )

  const timer = useRef(0)

  const retry = () => {
    setRecording("retrying")
    timer.current = window.setTimeout(() => {
      setRecording(null)
      setDraft((before) => (before ? `${before} ${reply}` : reply))
    }, 1400)
  }

  const stopRetrying = () => {
    window.clearTimeout(timer.current)
    setRecording("failed")
  }

  const discard = () => {
    setRecording(null)
    composer.current?.focus()
  }

  return (
    <Composer
      className="w-full max-w-xl"
      apiRef={composer}
      label="Message to Community manager"
      shortcut={null}
      placeholder="Ask Community manager for something"
      value={draft}
      onValueChange={setDraft}
      onSubmit={() => setDraft("")}
      notice={
        recording === "failed" && (
          <TranscriptionError
            reason="unstable network"
            onRetry={retry}
            onDiscard={discard}
          />
        )
      }
      overlay={
        recording === "retrying" && (
          <RecordingBar
            state="transcribing"
            levels={keptLevels}
            elapsed={14}
            onCancel={stopRetrying}
          />
        )
      }
      end={
        <SendButton
          hasDraft={draft.trim() !== ""}
          onSend={() => setDraft("")}
        />
      }
    />
  )
}
