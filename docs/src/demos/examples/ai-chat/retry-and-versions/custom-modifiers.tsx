import { IconMoodHappy, IconTie } from "@tabler/icons-react"
import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { MessageActions } from "@/components/ui/ai-chat/message-actions"
import {
  RetryAction,
  type RetryModifier,
  retryModifiers,
  VersionSwitcher,
} from "@/components/ui/ai-chat/message-versions"

const modifiers: RetryModifier[] = [
  ...retryModifiers.filter((modifier) => modifier.value === "shorter"),
  {
    value: "emoji",
    label: "With emoji",
    icon: IconMoodHappy,
    announcement: "Generating a version with emoji",
  },
  {
    value: "formal",
    label: "More formal",
    icon: IconTie,
    announcement: "Generating a formal version",
  },
]

const rewrites: Record<string, string> = {
  again:
    "Serum, moisturizer and an embroidered pouch: the Lumi Holiday Kit comes ready to give.",
  shorter: "Lumi Holiday Kit: a gift ready in 2 days.",
  emoji:
    "🎁 Lumi Holiday Kit: serum, moisturizer and an embroidered pouch, ready to give ✨",
  formal:
    "The Lumi Holiday Kit includes a serum, a moisturizer and an embroidered pouch, presented in a gift box.",
}

export default function RetryAndVersionsCustomModifiers() {
  const [captions, setCaptions] = useState([
    "Lumi Holiday Kit: serum, moisturizer and an embroidered pouch in a box ready to give.",
  ])
  const [shown, setShown] = useState(0)

  const addVersion = (kind: string) => {
    setCaptions([...captions, rewrites[kind]])
    setShown(captions.length)
  }

  return (
    <AgentMessage
      agentName="Writer"
      className="w-full max-w-xl"
      actions={
        <MessageActions reveal="always">
          <VersionSwitcher
            value={shown}
            count={captions.length}
            onValueChange={setShown}
          />
          <RetryAction
            modifiers={modifiers}
            onRetry={() => addVersion("again")}
            onRetryWith={addVersion}
          />
        </MessageActions>
      }
    >
      <p>{captions[shown]}</p>
    </AgentMessage>
  )
}
