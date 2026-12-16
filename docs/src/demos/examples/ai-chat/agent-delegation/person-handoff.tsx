import { useRef, useState } from "react"

import {
  AgentHandoff,
  AgentReturnLink,
  type DelegatedAgent,
  handoffPlaceholder,
} from "@/components/ui/ai-chat/agent-delegation"
import { AgentHeader } from "@/components/ui/ai-chat/agent-header"
import { Composer, type ComposerApi } from "@/components/ui/ai-chat/composer"

const community: DelegatedAgent = { name: "Community manager", hue: "uranus" }
const reports: DelegatedAgent = { name: "Reports", hue: "saturn" }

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
        title="November report"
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
          reason="from the mention of Reports in the request"
        />
        {backHome && (
          <AgentHandoff
            to={community}
            kind="return"
            reason="Reports left the conversation"
            announce
          />
        )}
      </div>
      <div className="p-3">
        <Composer
          apiRef={composer}
          label={`Message to ${leader.name}`}
          placeholder={
            backHome
              ? "Ask Community manager for something"
              : handoffPlaceholder(reports)
          }
        />
      </div>
    </div>
  )
}
