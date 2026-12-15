import { IconPhoto } from "@tabler/icons-react"
import { Fragment, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkRow } from "@/components/ui/ai-chat/work-row"
import { Button } from "@/components/ui/button"

const earlier = [
  "Gerei 4 capas para o carrossel do Kit Natal: duas com fundo claro e duas com a embalagem em close.",
  "A capa 2 tem o melhor contraste para o texto do título, até nas telas pequenas.",
  "Usei a paleta da embalagem: verde-musgo, creme e o dourado do laço.",
  "Se quiser, faço uma versão em vídeo curto com a mesma paleta.",
]

export default function ScrollToBottomRepliesOnly() {
  const [variations, setVariations] = useState(0)
  const [pinned, setPinned] = useState(true)
  const [unseenReplies, setUnseenReplies] = useState(0)

  const followPinned = (next: boolean) => {
    setPinned(next)
    if (next) setUnseenReplies(0)
  }

  const deliver = () => {
    setVariations((count) => count + 1)
    if (!pinned) setUnseenReplies((count) => count + 1)
  }

  return (
    <div className="grid w-full max-w-xl justify-items-start gap-2">
      <Button size="compact" variant="outline" onClick={deliver}>
        Chegar uma variação
      </Button>
      <div className="flex h-48 w-full flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
        <ConversationColumn
          label="Conversa com Estúdio de criação"
          newCount={unseenReplies}
          onPinnedChange={followPinned}
        >
          <UserMessage text="Cria capas para o carrossel do Kit Natal" />
          {earlier.map((text) => (
            <AgentMessage key={text} agentName="Estúdio de criação">
              <p>{text}</p>
            </AgentMessage>
          ))}
          {Array.from({ length: variations }, (_, index) => index + 1).map(
            (turn) => (
              <Fragment key={turn}>
                <WorkRow
                  icon={IconPhoto}
                  verb="Gerou"
                  object={`a variação ${turn} da capa`}
                />
                <AgentMessage agentName="Estúdio de criação">
                  <p>Pronta a variação {turn}, com o logo menor no canto.</p>
                </AgentMessage>
              </Fragment>
            ),
          )}
        </ConversationColumn>
      </div>
    </div>
  )
}
