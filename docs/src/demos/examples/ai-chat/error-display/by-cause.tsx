import {
  IconExternalLink,
  IconPlugConnected,
  IconRefresh,
} from "@tabler/icons-react"
import { useEffect, useState } from "react"

import {
  ConversationError,
  ConversationErrorAction,
  ConversationErrorLink,
} from "@/components/ui/ai-chat/conversation-error"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

type Cause = "limit" | "outage" | "revoked" | "unknown"

const causes: { value: Cause; label: string }[] = [
  { value: "limit", label: "Limit" },
  { value: "outage", label: "Down" },
  { value: "revoked", label: "Access" },
  { value: "unknown", label: "Unknown" },
]

type CauseErrorProps = {
  cause: Cause
  retrying: boolean
  onRetry: () => void
}

function CauseError({ cause, retrying, onRetry }: CauseErrorProps) {
  if (cause === "limit")
    return (
      <ConversationError
        title="TikTok is limiting requests right now"
        description="Nothing was published. The limit resets at 15:10."
        retrying={retrying}
        action={
          <ConversationErrorAction icon={IconRefresh} onClick={onRetry}>
            Try now
          </ConversationErrorAction>
        }
        details="tiktok_api 429 · req 51be"
      />
    )
  if (cause === "outage")
    return (
      <ConversationError
        title="Google Ads has been down since 9:40"
        description="The campaigns keep running. I'll check again when Google is back to normal."
        action={
          <ConversationErrorLink
            icon={IconExternalLink}
            href="https://ads.google.com/status/publisher/"
          >
            View Google Ads status
          </ConversationErrorLink>
        }
        details="google_ads 503 · req 0c7d"
      />
    )
  if (cause === "revoked")
    return (
      <ConversationError
        severity="blocking"
        title="Orbit lost access to the Lumi Cosmetics page on Facebook"
        description="Someone removed the permission. Nothing has been answered since 8:15."
        retrying={retrying}
        retryingTitle="Reconnecting to Facebook…"
        action={
          <ConversationErrorAction icon={IconPlugConnected} onClick={onRetry}>
            Reconnect the page
          </ConversationErrorAction>
        }
        details="oauth 190 · page 2231"
      />
    )
  return (
    <ConversationError
      severity="blocking"
      title="I couldn't finish the November report"
      description="The draft up to the ads section was saved."
      retrying={retrying}
      action={
        <ConversationErrorAction icon={IconRefresh} onClick={onRetry}>
          Try again
        </ConversationErrorAction>
      }
      details="internal_error · turn 9a03"
      defaultDetailsOpen
    />
  )
}

export default function ErrorDisplayByCause() {
  const [cause, setCause] = useState<Cause>("limit")
  const [retrying, setRetrying] = useState(false)

  useEffect(() => {
    if (!retrying) return
    const failedAgain = window.setTimeout(() => setRetrying(false), 1500)
    return () => window.clearTimeout(failedAgain)
  }, [retrying])

  return (
    <div className="grid w-full max-w-xl gap-4">
      <SegmentedControl
        size="compact"
        aria-label="Error cause"
        value={cause}
        onValueChange={(next) => {
          if (!next) return
          setCause(next)
          setRetrying(false)
        }}
      >
        {causes.map((item) => (
          <SegmentedControlItem key={item.value} value={item.value}>
            {item.label}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
      <CauseError
        key={cause}
        cause={cause}
        retrying={retrying}
        onRetry={() => setRetrying(true)}
      />
    </div>
  )
}
