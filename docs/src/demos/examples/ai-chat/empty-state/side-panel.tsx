import { IconPackage, IconReceipt, IconTruckReturn } from "@tabler/icons-react"
import { useRef, useState } from "react"

import {
  EmptyConversation,
  type EmptyConversationSuggestion,
} from "@/components/ui/ai-chat/empty-conversation"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { Textarea } from "@/components/ui/textarea"

const starters: EmptyConversationSuggestion[] = [
  {
    id: "late-orders",
    icon: IconPackage,
    title: "Pedidos atrasados",
    hint: "Quem perguntou nas mensagens",
    prompt:
      "Liste quem perguntou de pedido atrasado nas mensagens desta semana e sugira uma resposta para cada um.",
  },
  {
    id: "returns",
    icon: IconTruckReturn,
    title: "Política de troca",
    hint: "Resposta pronta para o direct",
    prompt:
      "Escreva uma resposta curta sobre a política de troca para usar no direct do Instagram.",
  },
  {
    id: "invoice",
    icon: IconReceipt,
    title: "Segunda via de nota",
    hint: "Passo a passo para a cliente",
    prompt:
      "Monte um passo a passo para a cliente pedir a segunda via da nota fiscal no site.",
  },
]

type Sent = { id: number; text: string }

export default function EmptyStateSidePanel() {
  const [draft, setDraft] = useState("")
  const [sent, setSent] = useState<Sent[]>([])
  const field = useRef<HTMLTextAreaElement>(null)

  const send = (text: string) => {
    if (!text.trim()) return
    setSent((current) => [...current, { id: current.length, text }])
    setDraft("")
  }

  return (
    <div className="flex h-120 w-90 max-w-full flex-col rounded-xl bg-background ring-1 ring-border">
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {sent.length === 0 ? (
          <EmptyConversation
            name="Atendimento"
            description="Responde clientes no direct e no WhatsApp."
            hue="aurora"
            suggestions={starters}
            typing={draft.trim() !== ""}
            composerRef={field}
            autoFocusComposer={false}
            onSuggestionSelect={(starter) => setDraft(starter.prompt)}
            onSuggestionSend={(starter) => send(starter.prompt)}
          />
        ) : (
          <div className="grid content-start gap-3 p-4">
            {sent.map((message) => (
              <UserMessage key={message.id} text={message.text} />
            ))}
          </div>
        )}
      </div>
      <div className="border-t border-border p-3">
        <Textarea
          ref={field}
          aria-label="Mensagem para Atendimento"
          placeholder="Pergunte ao Atendimento…"
          value={draft}
          onValueChange={setDraft}
          submitShortcut="enter"
          onSubmit={send}
        />
      </div>
    </div>
  )
}
