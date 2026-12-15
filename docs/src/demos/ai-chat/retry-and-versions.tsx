import { useEffect, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyAction } from "@/components/ui/ai-chat/icon-action"
import { MessageActions } from "@/components/ui/ai-chat/message-actions"
import {
  RetryAction,
  VersionSwitcher,
} from "@/components/ui/ai-chat/message-versions"

type Version = { title: string; caption: string }

const repliedAt = "2026-12-10T14:32:00-03:00"

const earlier: Version[] = [
  {
    title: "Legenda revisada:",
    caption:
      "Kit Natal Lumi: presente que cuida de quem você ama, com frete grátis e entrega em até 2 dias úteis. #presentedenatal",
  },
  {
    title: "Versão mais curta:",
    caption: "Kit Natal Lumi: presente que cuida, entrega em 2 dias.",
  },
  {
    title: "Versão mais descontraída:",
    caption:
      "Bateu a dúvida do presente? O Kit Natal Lumi resolve e ainda chega em 2 dias. #presentedenatal",
  },
]

const rewrites: Record<string, Version> = {
  again: {
    title: "Outra versão:",
    caption:
      "O presente que cuida de quem você ama: Kit Natal Lumi, com entrega em até 2 dias úteis. #presentedenatal",
  },
  shorter: {
    title: "Versão mais curta:",
    caption: "Kit Natal Lumi: cuidado de presente, em 2 dias.",
  },
  longer: {
    title: "Versão mais longa:",
    caption:
      "Sérum, hidratante e uma necessaire bordada numa caixa pronta para presentear. O Kit Natal Lumi chega em até 2 dias úteis, com frete grátis até 20/12. #presentedenatal",
  },
  formal: {
    title: "Versão mais formal:",
    caption:
      "Kit Natal Lumi: uma seleção de cuidados para presentear, com entrega em até 2 dias úteis. #presentedenatal",
  },
  casual: {
    title: "Versão mais descontraída:",
    caption:
      "Presente resolvido em 2 dias? Tem sim: Kit Natal Lumi, com frete grátis até 20/12. #presentedenatal",
  },
  different: {
    title: "Outra abordagem:",
    caption:
      "Quem cuida de você o ano inteiro merece um Natal com cuidado também. Kit Natal Lumi. #presentedenatal",
  },
}

export default function RetryAndVersionsDemo() {
  const [versions, setVersions] = useState(earlier)
  const [current, setCurrent] = useState(1)
  const [request, setRequest] = useState<string | null>(null)
  const generating = request !== null
  const { title, caption } = versions[current]

  useEffect(() => {
    if (request === null) return
    const reply = setTimeout(() => {
      setVersions([...versions, rewrites[request] ?? rewrites.again])
      setCurrent(versions.length)
      setRequest(null)
    }, 1200)
    return () => clearTimeout(reply)
  }, [request, versions])

  return (
    <AgentMessage
      agentName="Revisor de textos"
      className="w-full max-w-xl"
      dimmed={generating}
      actions={
        <MessageActions reveal="always" time={repliedAt}>
          <VersionSwitcher
            value={generating ? versions.length : current}
            count={generating ? versions.length + 1 : versions.length}
            generating={generating}
            onValueChange={setCurrent}
          />
          <CopyAction size="xs" side="bottom" text={caption} />
          <RetryAction
            onRetry={() => setRequest("again")}
            onRetryWith={setRequest}
            disabledReason={generating ? "Gerando outra versão" : undefined}
          />
        </MessageActions>
      }
    >
      <p>{title}</p>
      <p>{caption}</p>
    </AgentMessage>
  )
}
