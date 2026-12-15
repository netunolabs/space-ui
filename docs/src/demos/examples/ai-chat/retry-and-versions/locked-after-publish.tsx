import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyAction } from "@/components/ui/ai-chat/icon-action"
import { MessageActions } from "@/components/ui/ai-chat/message-actions"
import {
  RetryAction,
  VersionSwitcher,
} from "@/components/ui/ai-chat/message-versions"
import { Button } from "@/components/ui/button"

const options = [
  "Faltam 10 dias para o Natal e o Kit Natal Lumi ainda chega a tempo. #presentedenatal",
  "Dez dias para o Natal: o Kit Natal Lumi chega em até 2 dias úteis, já embrulhado. #presentedenatal",
  "Presente garantido até o dia 24: Kit Natal Lumi com entrega em 2 dias. #presentedenatal",
]

function retryBlockedBecause(published: boolean, count: number) {
  if (published) return "A legenda já foi publicada"
  if (count === options.length) return "Você já gerou as 3 versões do plano"
  return undefined
}

export default function RetryAndVersionsLockedAfterPublish() {
  const [count, setCount] = useState(2)
  const [shown, setShown] = useState(1)
  const [published, setPublished] = useState(false)
  const caption = options[shown]

  return (
    <div className="flex w-full max-w-xl flex-col items-start gap-3">
      <AgentMessage
        agentName="Community manager"
        className="w-full"
        actions={
          <MessageActions reveal="always">
            <VersionSwitcher
              value={shown}
              count={count}
              onValueChange={published ? undefined : setShown}
            />
            <CopyAction size="xs" side="bottom" text={caption} />
            <RetryAction
              onRetry={() => {
                setCount(count + 1)
                setShown(count)
              }}
              disabledReason={retryBlockedBecause(published, count)}
            />
          </MessageActions>
        }
      >
        <p>{caption}</p>
      </AgentMessage>
      {published ? (
        <p className="px-2 text-xs text-muted-foreground">
          Publicada no Instagram com a versão {shown + 1}.
        </p>
      ) : (
        <Button size="compact" onClick={() => setPublished(true)}>
          Publicar esta versão
        </Button>
      )}
    </div>
  )
}
