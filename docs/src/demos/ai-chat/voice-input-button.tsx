import { useEffect, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import {
  RecordingBar,
  VoiceButton,
} from "@/components/ui/ai-chat/voice-recorder"

const transcript =
  "Pausa o conjunto de remarketing e passa o orçamento para o público de recompra."

const SAMPLES_PER_SECOND = 10
// A onda desenha só as 180 barras mais novas: guardar mais só gasta memória.
const KEPT_LEVELS = 180

/* Faz as vezes do volume do microfone, que o app lê a cada quadro com o Web Audio. */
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
      label="Mensagem para Mídia paga"
      placeholder="Peça algo à Mídia paga. Use @ para citar campanhas e posts"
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
