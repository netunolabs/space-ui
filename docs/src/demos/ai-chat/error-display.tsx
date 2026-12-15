import { IconRefresh } from "@tabler/icons-react"
import { useCallback, useEffect, useRef, useState } from "react"

import {
  ConversationError,
  ConversationErrorAction,
} from "@/components/ui/ai-chat/conversation-error"

const ATTEMPTS = 5
const WAIT_MS = 30_000

export default function ErrorDisplayDemo() {
  const [attempt, setAttempt] = useState(2)
  const [retryAt, setRetryAt] = useState(() => Date.now() + WAIT_MS)
  const [retrying, setRetrying] = useState(false)
  const timer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Simula o Meta Ads ainda fora do ar: cada tentativa falha em 1,2 s e a contagem recomeça.
  const retry = useCallback(() => {
    setRetrying(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setAttempt((current) => current + 1)
      setRetryAt(Date.now() + WAIT_MS)
      setRetrying(false)
    }, 1200)
  }, [])

  if (attempt > ATTEMPTS)
    return (
      <ConversationError
        className="w-full max-w-xl"
        severity="blocking"
        title="O Meta Ads continua sem responder"
        description={`Tentei ${ATTEMPTS} vezes. Nada foi alterado nas campanhas.`}
        action={
          <ConversationErrorAction
            icon={IconRefresh}
            onClick={() => {
              setAttempt(1)
              retry()
            }}
          >
            Tentar de novo
          </ConversationErrorAction>
        }
        details={`meta_api 503 · ${ATTEMPTS} tentativas · req 8f2c`}
      />
    )

  return (
    <ConversationError
      className="w-full max-w-xl"
      title="Reconectando ao Meta Ads…"
      attempt={{ current: attempt, total: ATTEMPTS }}
      description="O Meta Ads não respondeu. Nada foi alterado nas campanhas."
      retryAt={retryAt}
      onRetryDue={retry}
      retrying={retrying}
      action={
        <ConversationErrorAction
          icon={IconRefresh}
          disabled={retrying}
          focusableWhenDisabled
          onClick={retry}
        >
          Tentar agora
        </ConversationErrorAction>
      }
      details="meta_api 503 · req 8f2c"
    />
  )
}
