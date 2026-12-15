import { IconLanguage, IconMoodHappy } from "@tabler/icons-react"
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
    label: "Com emoji",
    icon: IconMoodHappy,
    announcement: "Gerando uma versão com emoji",
  },
  {
    value: "english",
    label: "Em inglês",
    icon: IconLanguage,
    announcement: "Gerando uma versão em inglês",
  },
]

const rewrites: Record<string, string> = {
  again:
    "Sérum, hidratante e necessaire bordada: o Kit Natal Lumi já vem pronto para presentear.",
  shorter: "Kit Natal Lumi: presente pronto em 2 dias.",
  emoji:
    "🎁 Kit Natal Lumi: sérum, hidratante e necessaire bordada, prontos para presentear ✨",
  english:
    "Lumi Christmas Kit: serum, moisturizer and an embroidered pouch, ready to gift.",
}

export default function RetryAndVersionsCustomModifiers() {
  const [captions, setCaptions] = useState([
    "Kit Natal Lumi: sérum, hidratante e necessaire bordada numa caixa pronta para presentear.",
  ])
  const [shown, setShown] = useState(0)

  const addVersion = (kind: string) => {
    setCaptions([...captions, rewrites[kind]])
    setShown(captions.length)
  }

  return (
    <AgentMessage
      agentName="Redator"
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
