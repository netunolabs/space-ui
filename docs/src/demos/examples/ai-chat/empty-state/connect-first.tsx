import {
  IconChartBar,
  IconCoin,
  IconPencil,
  IconUsers,
} from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import {
  type ConnectedAccount,
  EmptyConversation,
  type EmptyConversationSuggestion,
} from "@/components/ui/ai-chat/empty-conversation"
import { Textarea } from "@/components/ui/textarea"

const suggestions: EmptyConversationSuggestion[] = [
  {
    id: "yesterday",
    icon: IconChartBar,
    title: "How did the ads do yesterday",
    hint: "Spend, clicks and cost per purchase",
    prompt:
      "How did the ads do yesterday? I want the spend, clicks and cost per purchase of each campaign.",
    requires: "Meta Ads",
  },
  {
    id: "budget",
    icon: IconCoin,
    title: "Redistribute the week's budget",
    hint: "Across the 3 active campaigns",
    prompt:
      "Redistribute the week's budget across the 3 active campaigns, prioritizing the one with the lowest cost per purchase.",
    requires: "Meta Ads",
  },
  {
    id: "audiences",
    icon: IconUsers,
    title: "Holiday audiences",
    hint: "Interests and lookalikes",
    prompt:
      "Suggest audiences for the holiday ads: interests and lookalikes of people who have already bought.",
  },
  {
    id: "ad-copy",
    icon: IconPencil,
    title: "Write an ad",
    hint: "3 headlines and 3 texts",
    prompt: "Write a Holiday Kit ad with 3 headlines and 3 short texts.",
  },
]

const metaAds: ConnectedAccount = {
  label: "Lumi's Meta Ads",
  platform: "Meta Ads",
}

export default function EmptyStateConnectFirst() {
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([])
  const [connecting, setConnecting] = useState(false)
  const [draft, setDraft] = useState("")
  const field = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!connecting) return
    const timer = window.setTimeout(() => {
      setAccounts([metaAds])
      setConnecting(false)
    }, 1500)
    return () => window.clearTimeout(timer)
  }, [connecting])

  return (
    <div className="flex w-full max-w-160 rounded-xl bg-background ring-1 ring-border">
      <EmptyConversation
        name="Paid media"
        description="Takes care of Lumi's ads on Meta Ads."
        hue="tide"
        suggestions={suggestions}
        accounts={accounts}
        loading={connecting}
        connectHint="Meta Ads or Google Ads"
        onConnect={() => setConnecting(true)}
        typing={draft.trim() !== ""}
        composer={
          <Textarea
            ref={field}
            aria-label="Message to Paid media"
            placeholder="Ask Paid media for something…"
            value={draft}
            onValueChange={setDraft}
          />
        }
        composerRef={field}
        autoFocusComposer={false}
        onSuggestionSelect={(suggestion) => setDraft(suggestion.prompt)}
      />
    </div>
  )
}
