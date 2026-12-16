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

  // Simulates Meta Ads still down: each attempt fails in 1.2 s and the countdown restarts.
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
        title="Meta Ads still isn't responding"
        description={`I tried ${ATTEMPTS} times. Nothing was changed in the campaigns.`}
        action={
          <ConversationErrorAction
            icon={IconRefresh}
            onClick={() => {
              setAttempt(1)
              retry()
            }}
          >
            Try again
          </ConversationErrorAction>
        }
        details={`meta_api 503 · ${ATTEMPTS} attempts · req 8f2c`}
      />
    )

  return (
    <ConversationError
      className="w-full max-w-xl"
      title="Reconnecting to Meta Ads…"
      attempt={{ current: attempt, total: ATTEMPTS }}
      description="Meta Ads didn't respond. Nothing changed in the campaigns."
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
          Try now
        </ConversationErrorAction>
      }
      details="meta_api 503 · req 8f2c"
    />
  )
}
