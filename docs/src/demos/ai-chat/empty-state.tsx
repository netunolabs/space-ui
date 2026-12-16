import {
  IconBulb,
  IconChartBar,
  IconMessageCircle,
  IconPencil,
  IconPlus,
} from "@tabler/icons-react"
import { useRef, useState } from "react"

import { Composer } from "@/components/ui/ai-chat/composer"
import {
  type ConnectedAccount,
  EmptyConversation,
  type EmptyConversationSuggestion,
} from "@/components/ui/ai-chat/empty-conversation"
import {
  type ModelOption,
  ModelPicker,
} from "@/components/ui/ai-chat/model-picker"
import { SendButton } from "@/components/ui/ai-chat/send-button"
import { UserMessage } from "@/components/ui/ai-chat/user-message"
import { WorkingIndicator } from "@/components/ui/ai-chat/working-indicator"
import { Button } from "@/components/ui/button"

const suggestions: EmptyConversationSuggestion[] = [
  {
    id: "weekly",
    icon: IconChartBar,
    title: "Weekly Instagram summary",
    hint: "Reach, saves and top 3 posts",
    prompt:
      "Weekly Instagram summary: reach, saves and the 3 posts that performed best.",
    requires: "Instagram",
  },
  {
    id: "comments",
    icon: IconMessageCircle,
    title: "Reply to pending comments",
    hint: "32 new since yesterday",
    prompt:
      "Reply to pending comments: there are 32 new ones since yesterday. Show me the replies before you publish.",
    requires: "Instagram",
  },
  {
    id: "christmas",
    icon: IconBulb,
    title: "Holiday post ideas",
    hint: "5 ideas with captions",
    prompt: "Holiday post ideas: 5 ideas, each with a caption and hashtags.",
  },
  {
    id: "caption",
    icon: IconPencil,
    title: "Review a post caption",
    hint: "Paste the text or mention with @",
    prompt: "Review a post caption: ",
  },
]

const accounts: ConnectedAccount[] = [
  { label: "@lumicosmetics on Instagram", platform: "Instagram" },
  { label: "Meta Ads", platform: "Meta Ads" },
]

const models: ModelOption[] = [
  {
    value: "opus-5.5",
    name: "Opus 5.5",
    description: "For planning the campaign and writing without hurry",
  },
  {
    value: "haiku-4.5",
    name: "Haiku 4.5",
    description: "Short answers in seconds",
  },
]

export default function EmptyStateDemo() {
  const [draft, setDraft] = useState("")
  const [sent, setSent] = useState<string | null>(null)
  const [working, setWorking] = useState(false)
  // On load, focus stays where the page left it; on restart, the button leaves the DOM and focus goes to the composer.
  const [restarted, setRestarted] = useState(false)
  const field = useRef<HTMLTextAreaElement>(null)

  const send = (text: string) => {
    if (!text.trim()) return
    setSent(text.trim())
    setWorking(true)
    setDraft("")
  }

  const composer = (
    <Composer
      editorRef={field}
      hero={sent === null}
      label="Message to the Community manager"
      placeholder="Ask the Community manager for something…"
      value={draft}
      onValueChange={setDraft}
      onSubmit={send}
      start={
        <ModelPicker
          models={models}
          defaultValue="opus-5.5"
          defaultEffort="medium"
        />
      }
      end={
        <SendButton
          hasDraft={draft.trim() !== ""}
          working={working}
          onSend={() => send(draft)}
          onStop={() => setWorking(false)}
        />
      }
    />
  )

  if (sent !== null)
    return (
      <div className="grid w-full max-w-160 gap-4 rounded-xl bg-background px-4 pt-3 pb-4 ring-1 ring-border">
        <Button
          variant="quiet"
          size="compact"
          className="justify-self-end"
          onClick={() => {
            setSent(null)
            setWorking(false)
            setRestarted(true)
          }}
        >
          <IconPlus aria-hidden="true" />
          New conversation
        </Button>
        <UserMessage text={sent} />
        <WorkingIndicator
          visible={working}
          announcement="Community manager is working"
        />
        {composer}
      </div>
    )

  return (
    <div className="flex w-full max-w-160 rounded-xl bg-background ring-1 ring-border">
      <EmptyConversation
        name="Community manager"
        description="Takes care of Lumi's Instagram: posts, comments and messages."
        suggestions={suggestions}
        accounts={accounts}
        typing={draft.trim() !== ""}
        composer={composer}
        composerRef={field}
        autoFocusComposer={restarted}
        onSuggestionSelect={(suggestion) => setDraft(suggestion.prompt)}
        onSuggestionSend={(suggestion) => send(suggestion.prompt)}
      />
    </div>
  )
}
