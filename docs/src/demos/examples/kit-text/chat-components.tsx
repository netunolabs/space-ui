import { SendButton, sendButtonText } from "@/components/ui/ai-chat/send-button"
import { KitTextProvider, translate } from "@/components/ui/kit-text"

const spanish = [
  translate(sendButtonText, {
    send: "Enviar",
    sendHint: "Enviar (Enter)",
    options: "Más opciones de envío",
    later: "Enviar más tarde…",
    draft: "Guardar como borrador",
  }),
]

export default function KitTextChatComponents() {
  return (
    <KitTextProvider texts={spanish}>
      <SendButton hasDraft />
    </KitTextProvider>
  )
}
