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
        <WorkRowTitle title="Asked the Copy editor to review 3 captions: asked for changes">
          <WorkRowVerb>Asked</WorkRowVerb>{" "}
          <WorkRowPill>
            <AgentAvatar hue="aurora" size={14} />
            Copy editor
          </WorkRowPill>{" "}
          <WorkRowVerb>to review</WorkRowVerb>{" "}
          <WorkRowObject>3 captions</WorkRowObject>
        </WorkRowTitle>
        <WorkRowDuration seconds={14} />
        <WorkRowStatusText tone="warning">asked for changes</WorkRowStatusText>
      </WorkRowHeader>
      <WorkRowPanel>
        <WorkRowNested>
          <WorkRowLines>
            <p>
              <b>Caption 2</b>: replace “unmissable” with a benefit of the
              serum.
            </p>
            <p>
              <b>Caption 3</b>: the #lumi hashtag left the campaign list.
            </p>
          </WorkRowLines>
        </WorkRowNested>
      </WorkRowPanel>
    </WorkRowRoot>
  )
}
