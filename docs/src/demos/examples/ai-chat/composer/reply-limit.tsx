import { useId, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import { SendButton } from "@/components/ui/ai-chat/send-button"

const LIMIT = 300

export default function ComposerReplyLimit() {
  const counter = useId()
  const [reply, setReply] = useState(
    "Oi, Marina! O Kit Natal volta ao estoque na segunda, e avisamos por aqui assim que chegar.",
  )
  const [published, setPublished] = useState<string>()
  const left = LIMIT - reply.length

  const publish = (text: string) => {
    setPublished(text)
    setReply("")
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-2">
      <Composer
        label="Resposta ao comentário da @marinasilva"
        placeholder="Escreva a resposta que vai para o Instagram"
        value={reply}
        onValueChange={setReply}
        onSubmit={publish}
        shortcut={null}
        editorProps={{ maxLength: LIMIT, "aria-describedby": counter }}
        end={
          <SendButton
            hasDraft={reply.trim() !== ""}
            onSend={() => publish(reply.trim())}
          />
        }
      />
      <p
        id={counter}
        className="px-1 text-right text-xs text-muted-foreground tabular-nums"
      >
        {left} de {LIMIT} caracteres restantes
      </p>
      {published && (
        <p className="text-sm text-muted-foreground">
          Publicada no Instagram: “{published}”
        </p>
      )}
    </div>
  )
}
