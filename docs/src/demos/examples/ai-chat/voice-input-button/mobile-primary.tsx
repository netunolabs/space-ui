import { useEffect, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import {
  RecordingBar,
  VoiceButton,
} from "@/components/ui/ai-chat/voice-recorder"

const spoken = "Quantas vendas o anúncio do sérum trouxe ontem?"

const PER_SECOND = 4
const sample = Array.from({ length: 240 }, (_, i) => 0.3 + ((i * 37) % 11) / 16)

export default function VoiceInputMobilePrimary() {
  const [question, setQuestion] = useState("")
  const [asked, setAsked] = useState<string>()
  const [seconds, setSeconds] = useState<number | null>(null)
  const recording = seconds !== null

  useEffect(() => {
    if (seconds === null) return
    const tick = window.setTimeout(
      () => setSeconds(seconds + 1 / PER_SECOND),
      1000 / PER_SECOND,
    )
    return () => window.clearTimeout(tick)
  }, [seconds])

  const ask = (text: string) => {
    setAsked(text)
    setQuestion("")
  }

  const finish = (then: (text: string) => void) => () => {
    setSeconds(null)
    then(spoken)
  }

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      {asked && <UserMessage text={asked} />}
      <Composer
        touch
        label="Mensagem para Vendas"
        shortcut={null}
        placeholder="Pergunte sobre as vendas"
        value={question}
        onValueChange={setQuestion}
        onSubmit={ask}
        overlay={
          recording && (
            <RecordingBar
              levels={sample.slice(0, Math.round(seconds * PER_SECOND))}
              elapsed={seconds}
              onCancel={() => setSeconds(null)}
              onStop={finish(setQuestion)}
              onSend={finish(ask)}
            />
          )
        }
        end={
          question.trim() === "" ? (
            <VoiceButton primary touch onStart={() => setSeconds(0)} />
          ) : (
            <SendButton touch hasDraft onSend={() => ask(question.trim())} />
          )
        }
      />
    </div>
  )
}
