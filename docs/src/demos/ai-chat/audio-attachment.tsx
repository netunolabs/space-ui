import { useRef } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  AudioAttachment,
  type AudioAttachmentHandle,
  AudioTimeLink,
} from "@/components/ui/ai-chat/audio-attachment"
import { UserMessage } from "@/components/ui/ai-chat/user-message"

const peaks = [
  0.3, 0.5, 0.8, 0.6, 0.9, 0.4, 0.7, 1, 0.6, 0.3, 0.2, 0.5, 0.8, 0.9, 0.7, 0.4,
  0.6, 0.8, 0.5, 0.3, 0.6, 0.9, 1, 0.7, 0.5, 0.2, 0.4, 0.7, 0.8, 0.6, 0.9, 0.5,
  0.3, 0.6, 0.8, 0.7, 0.4, 0.2, 0.5, 0.7, 0.9, 0.6, 0.4, 0.7, 0.5, 0.3, 0.4,
  0.2, 0.5, 0.8, 0.6, 0.9, 0.7, 0.4, 0.6, 0.3, 0.5, 0.2, 0.4, 0.3,
]

const transcript = [
  { start: 0, text: "Oi, tudo bem? Aqui é a Carla, da Lumi." },
  { start: 5, text: "Vi a prévia do post do Kit Natal e gostei bastante." },
  {
    start: 18,
    text: "Queria que o post falasse do frete grátis acima de R$ 150.",
  },
  { start: 29, text: "E, se der, que entrega em 2 dias úteis nas capitais." },
]

export default function AudioAttachmentDemo() {
  const player = useRef<AudioAttachmentHandle>(null)

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <UserMessage
        text="Recado da Carla sobre o post do Natal"
        attachments={
          <AudioAttachment
            ref={player}
            src="/audio/recado-carla.mp3"
            duration={42}
            peaks={peaks}
            transcript={transcript}
            defaultTranscriptOpen
            className="items-end"
          />
        }
      />
      <AgentMessage agentName="Community manager">
        <p>
          A Carla pede o frete grátis acima de R$ 150 (em{" "}
          <AudioTimeLink
            seconds={18}
            onSeek={(seconds) => player.current?.seek(seconds, { play: true })}
          />
          ). Quer que eu ajuste a legenda do carrossel?
        </p>
      </AgentMessage>
    </div>
  )
}
