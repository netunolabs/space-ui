import { IconBookmark, IconListDetails } from "@tabler/icons-react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { CopyAction } from "@/components/ui/ai-chat/icon-action"
import {
  MessageActions,
  MessageMenuCopyItem,
  MessageMoreMenu,
} from "@/components/ui/ai-chat/message-actions"
import { MenuItem, MenuItemIcon } from "@/components/ui/menu"
import { toast } from "@/components/ui/toast"

const answeredAt = "2026-12-11T16:48:00-03:00"

const answer =
  "Searches for skincare gift sets rose 340% in the last week [1], and the peak is always on Thursday night [2]."

const sources = [
  "[1] Google Trends · Dec 8",
  "[2] Account audience report · November",
]

export default function MessageActionBarMoreMenu() {
  return (
    <AgentMessage
      agentName="Trend analyst"
      className="w-full max-w-xl"
      actions={
        <MessageActions reveal="always" time={answeredAt}>
          <CopyAction size="xs" side="bottom" text={answer} />
          <MessageMoreMenu time={answeredAt}>
            <MessageMenuCopyItem
              icon={IconListDetails}
              text={() => [answer, "", ...sources].join("\n")}
              done="Copied with sources"
            >
              Copy with sources
            </MessageMenuCopyItem>
            <MenuItem onSelect={() => toast("Saved to drafts")}>
              <MenuItemIcon>
                <IconBookmark stroke={1.75} />
              </MenuItemIcon>
              Save to drafts
            </MenuItem>
          </MessageMoreMenu>
        </MessageActions>
      }
    >
      <p>{answer}</p>
    </AgentMessage>
  )
}
