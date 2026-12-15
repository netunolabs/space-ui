import { useEffect, useRef, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import {
  RecordingBar,
  type RecordingState,
  VoiceButton,
} from "@/components/ui/ai-chat/voice-recorder"

const dictated =
  "Agenda o carrossel do Kit Natal para quinta às 19h e me avisa quando publicar."

/* No app, os níveis vêm do microfone pelo Web Audio; aqui, uma onda calculada a cada décimo de segundo. */
const waveAt = (tenth: number) =>
  0.45 + 0.3 * Math.sin(tenth / 2) + 0.2 * Math.cos(tenth / 7)

const recentLevels = (tenths: number) => {
  const first = Math.max(0, tenths - 180)
  return Array.from({ length: tenths - first }, (_, i) => waveAt(first + i))
}

const transcribe = () =>
  new Promise<string>((resolve) => window.setTimeout(resolve, 1600, dictated))

export default function VoiceInputTranscribing() {
  const [draft, setDraft] = useState("")
  const [sent, setSent] = useState<string>()
  const [state, setState] = useState<RecordingState | null>(null)
  const [tenths, setTenths] = useState(0)
  const take = useRef(0)
  /* A transcrição volta depois de um await: o ref lê o rascunho de agora, não o do clique. */
  const latestDraft = useRef("")

  const changeDraft = (next: string) => {
    latestDraft.current = next
    setDraft(next)
  }

  useEffect(() => {
    if (state !== "recording") return
    const timer = window.setInterval(() => setTenths((n) => n + 1), 100)
    return () => window.clearInterval(timer)
  }, [state])

  const start = () => {
    take.current += 1
    setTenths(0)
    setState("recording")
  }

  const cancel = () => {
    take.current += 1
    setState(null)
  }

  const send = (text: string) => {
    setSent(text)
    changeDraft("")
  }

  const finish = async (next: "transcribing" | "sending") => {
    const current = take.current
    setState(next)
    const text = await transcribe()
    if (current !== take.current) return
    setState(null)
    const before = latestDraft.current.trim()
    const joined = before ? `${before} ${text}` : text
    if (next === "sending") send(joined)
    else changeDraft(joined)
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      {sent && <UserMessage text={sent} />}
      <Composer
        label="Mensagem para Social media"
        shortcut={null}
        placeholder="Peça algo ou dite pelo microfone"
        value={draft}
        onValueChange={changeDraft}
        onSubmit={send}
        overlay={
          state && (
            <RecordingBar
              state={state}
              levels={recentLevels(tenths)}
              elapsed={tenths / 10}
              onCancel={cancel}
              onStop={() => void finish("transcribing")}
              onSend={() => void finish("sending")}
            />
          )
        }
        end={
          <>
            <VoiceButton onStart={start} />
            <SendButton
              hasDraft={draft.trim() !== ""}
              onSend={() => send(draft.trim())}
            />
          </>
        }
      />
    </div>
  )
}
