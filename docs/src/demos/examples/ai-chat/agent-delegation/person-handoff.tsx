import { useRef, useState } from "react"

import {
  AgentHandoff,
  AgentReturnLink,
  type DelegatedAgent,
  handoffPlaceholder,
} from "@/components/ui/ai-chat/agent-delegation"
import { AgentHeader } from "@/components/ui/ai-chat/agent-header"
import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"

const community: DelegatedAgent = { name: "Community manager", hue: "netuno" }
const reports: DelegatedAgent = { name: "Relatórios", hue: "saturno" }

export default function AgentDelegationPersonHandoff() {
  const [backHome, setBackHome] = useState(false)
  const composer = useRef<ComposerApi>(null)
  const leader = backHome ? community : reports

  const returnHome = () => {
    setBackHome(true)
    composer.current?.focus()
  }

  return (
    <div className="grid w-full max-w-xl overflow-hidden rounded-xl bg-background ring-1 ring-border">
      <AgentHeader
        agent={leader}
        title="Relatório de novembro"
        leading={
          backHome ? undefined : (
            <AgentReturnLink
              to={community}
              className="mr-2"
              onClick={returnHome}
            />
          )
        }
      />
      <div className="grid gap-1 px-3 pt-2">
        <AgentHandoff
          to={reports}
          reason="pela menção a Relatórios no pedido"
        />
        {backHome && (
          <AgentHandoff
            to={community}
            kind="return"
            reason="Relatórios saiu da conversa"
            announce
          />
        )}
      </div>
      <div className="p-3">
        <Composer
          apiRef={composer}
          label={`Mensagem para ${leader.name}`}
          placeholder={
            backHome
              ? "Peça algo ao Community manager"
              : handoffPlaceholder(reports)
          }
        />
      </div>
    </div>
  )
}
