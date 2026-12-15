import { useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type ComposerBrand,
  ComposerFooter,
  type ConnectedAccount,
} from "@/components/ui/ai-chat/composer-footer"

const brands: ComposerBrand[] = [
  { id: "lumi", name: "Lumi Cosméticos", hue: "marte" },
  { id: "bravo", name: "Bravo Café", hue: "saturno" },
]

const accountsOf = (brandId: string): ConnectedAccount[] => [
  {
    id: `${brandId}-instagram`,
    platform: "instagram",
    handle: brandId === "lumi" ? "@lumicosmeticos" : "@bravocafe",
    status: "connected",
  },
  { id: `${brandId}-meta`, platform: "meta", status: "connected" },
]

type Conversation = { number: number; brandId: string; messages: number }

export default function ComposerFooterNewConversation() {
  const [conversation, setConversation] = useState<Conversation>({
    number: 1,
    brandId: "lumi",
    messages: 3,
  })
  const { messages } = conversation
  const started = messages > 0

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        Conversa {conversation.number} ·{" "}
        {started
          ? `${messages} ${messages === 1 ? "mensagem" : "mensagens"}`
          : "ainda vazia"}
      </p>
      <div>
        <Composer
          label="Mensagem para Mídia paga"
          placeholder="Peça algo à Mídia paga"
          shortcut={null}
          onSubmit={() =>
            setConversation((current) => ({
              ...current,
              messages: current.messages + 1,
            }))
          }
        />
        <ComposerFooter
          brands={brands}
          brandId={conversation.brandId}
          onBrandChange={(brandId) =>
            setConversation((current) => ({ ...current, brandId }))
          }
          accounts={accountsOf(conversation.brandId)}
          conversationStarted={started}
          onNewConversation={(brandId) =>
            setConversation((current) => ({
              number: current.number + 1,
              brandId,
              messages: 0,
            }))
          }
        />
      </div>
    </div>
  )
}
