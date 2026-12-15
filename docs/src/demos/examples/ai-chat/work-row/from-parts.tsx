import { IconUsers } from "@tabler/icons-react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import {
  WorkRowDuration,
  WorkRowHeader,
  WorkRowIcon,
  WorkRowLines,
  WorkRowNested,
  WorkRowObject,
  WorkRowPanel,
  WorkRowPill,
  WorkRowRoot,
  WorkRowStatusText,
  WorkRowTitle,
  WorkRowVerb,
} from "@/components/ui/ai-chat/work-row"

export default function WorkRowFromParts() {
  return (
    <WorkRowRoot className="w-full max-w-xl" status="done" collapsible>
      <WorkRowHeader>
        <WorkRowIcon icon={IconUsers} />
        <WorkRowTitle title="Pediu ao Revisor de texto para revisar 3 legendas: pediu ajustes">
          <WorkRowVerb>Pediu ao</WorkRowVerb>{" "}
          <WorkRowPill>
            <AgentAvatar hue="aurora" size={14} />
            Revisor de texto
          </WorkRowPill>{" "}
          <WorkRowVerb>para revisar</WorkRowVerb>{" "}
          <WorkRowObject>3 legendas</WorkRowObject>
        </WorkRowTitle>
        <WorkRowDuration seconds={14} />
        <WorkRowStatusText tone="warning">pediu ajustes</WorkRowStatusText>
      </WorkRowHeader>
      <WorkRowPanel>
        <WorkRowNested>
          <WorkRowLines>
            <p>
              <b>Legenda 2</b>: trocar “imperdível” por um benefício do sérum.
            </p>
            <p>
              <b>Legenda 3</b>: a hashtag #lumi saiu da lista da campanha.
            </p>
          </WorkRowLines>
        </WorkRowNested>
      </WorkRowPanel>
    </WorkRowRoot>
  )
}
