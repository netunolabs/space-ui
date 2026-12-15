import { useRef, useState } from "react"

import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import {
  clipboardText,
  copyCleanText,
  MentionPill,
} from "@/components/ui/ai-chat/mention-pill"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

export default function MentionPillCopyAsText() {
  const checklist = useRef<HTMLDivElement>(null)
  const [pasted, setPasted] = useState("")

  const copyChecklist = async () => {
    if (!checklist.current) return
    const range = document.createRange()
    range.selectNodeContents(checklist.current)
    try {
      await navigator.clipboard.writeText(clipboardText(range))
    } catch {
      // Sem acesso à área de transferência, a lista ainda sai limpa com Cmd + C.
    }
  }

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <ChatProse ref={checklist} onCopy={copyCleanText}>
        <p>Antes de publicar o Reels de sexta:</p>
        <ol>
          <li>
            Confirme o preço com a{" "}
            <MentionPill kind="person" label="Ana Lima" href="#ana" />.
          </li>
          <li>
            Use a capa de{" "}
            <MentionPill kind="file" label="capa-reels.jpg" href="#capa" />.
          </li>
          <li>
            Peça ao{" "}
            <MentionPill
              kind="agent"
              label="Revisor de textos"
              hue="saturno"
              href="#revisor"
            />{" "}
            a versão curta da legenda.
          </li>
        </ol>
      </ChatProse>
      <Button
        size="compact"
        variant="outline"
        className="self-start"
        onClick={copyChecklist}
      >
        Copiar a lista
      </Button>
      <Textarea
        rows={5}
        aria-label="Área para colar"
        placeholder="Copie um trecho ou a lista e cole aqui"
        value={pasted}
        onValueChange={setPasted}
      />
    </div>
  )
}
