import { useEffect, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import {
  RecordingBar,
  VoiceButton,
} from "@/components/ui/ai-chat/voice-recorder"

const transcript =
  "Pause the remarketing ad set and move the budget to the repeat purchase audience."

const SAMPLES_PER_SECOND = 10
// The wave only draws the newest 180 bars: keeping more just wastes memory.
const KEPT_LEVELS = 180

/* Stands in for the microphone volume, which the app reads every frame with Web Audio. */
const levelAt = (index: number) =>
  index % 23 < 3
    ? 0.05
    : 0.2 + Math.abs(Math.sin(index * 0.9) * Math.sin(index * 0.23)) * 0.8

const emptyTake = { samples: 0, levels: [] as number[] }

function useRecording() {
  const [active, setActive] = useState(false)
  const [take, setTake] = useState(emptyTake)
  useEffect(() => {
    if (!active) return
    const timer = window.setInterval(
      () =>
        setTake(({ samples, levels }) => ({
          samples: samples + 1,
          levels: [...levels, levelAt(samples)].slice(-KEPT_LEVELS),
        })),
      1000 / SAMPLES_PER_SECOND,
    )
    return () => window.clearInterval(timer)
  }, [active])
  return {
    active,
    levels: take.levels,
    seconds: take.samples / SAMPLES_PER_SECOND,
    start: () => {
      setTake(emptyTake)
      setActive(true)
    },
    finish: () => setActive(false),
  }
}

export default function VoiceInputButtonDemo() {
  const [draft, setDraft] = useState("")
  const recording = useRecording()
  const send = () => setDraft("")

  return (
    <Composer
      className="w-full max-w-2xl"
      label="Message to Paid media"
      placeholder="Ask Paid media for something. Use @ to mention campaigns and posts"
      value={draft}
      onValueChange={setDraft}
      onSubmit={send}
      overlay={
        recording.active && (
          <RecordingBar
            levels={recording.levels}
            elapsed={recording.seconds}
            onCancel={recording.finish}
            onStop={() => {
              recording.finish()
              setDraft(transcript)
            }}
            onSend={() => {
              recording.finish()
              send()
            }}
          />
        )
      }
      end={
        <>
          <VoiceButton onStart={recording.start} />
          <SendButton hasDraft={draft.trim() !== ""} onSend={send} />
        </>
      }
    />
  )
}
