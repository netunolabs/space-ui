import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type MicDevice,
  MicPreferences,
} from "@/components/ui/ai-chat/mic-preferences"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { VoiceButton } from "@/components/ui/ai-chat/voice-recorder"

const devices: MicDevice[] = [
  { id: "default", label: "Padrão do sistema", kind: "system" },
  { id: "macbook", label: "Microfone do MacBook", kind: "microphone" },
  { id: "airpods", label: "AirPods da Ana", kind: "headset" },
]

/* O volume que o teste ouve; no app ele vem do aparelho escolhido. */
const levels = Array.from({ length: 52 }, (_, index) =>
  Math.min(
    1,
    0.15 + Math.abs(Math.sin(index * 0.55)) * (0.3 + (index % 7) / 9),
  ),
)

export default function MicrophonePreferencesDemo() {
  const [open, setOpen] = useState(false)
  const [microphone, setMicrophone] = useState("airpods")

  return (
    <div className="w-full max-w-2xl pt-44">
      <Composer
        label="Mensagem para Mídia paga"
        placeholder="Peça algo à Mídia paga"
        end={
          <>
            <MicPreferences
              devices={devices}
              value={microphone}
              onValueChange={setMicrophone}
              status="listening"
              levels={levels}
              open={open}
              onOpenChange={setOpen}
            >
              <VoiceButton onPreferences={() => setOpen(true)} />
            </MicPreferences>
            <SendButton />
          </>
        }
      />
    </div>
  )
}
