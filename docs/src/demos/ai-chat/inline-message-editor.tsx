import { useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import { MessageEditor } from "@/components/ui/ai-chat/message-editor"
import { VersionSwitcher } from "@/components/ui/ai-chat/message-versions"
import {
  UserMessage,
  UserMessageActions,
} from "@/components/ui/ai-chat/user-message"

const sentAt = "2026-12-10T14:31:00-03:00"

const request =
  "Create 3 options for the @lumicosmetics Holiday Kit carousel caption, warm tone, up to 150 characters, with #holidaygift."

const replies = [
  "I wrote three options. The first leans on the gift, the second on shipping and the third on urgency.",
  "I redid the three options with the new tone. The first one plays with last-minute doubt: “Still no gift? The Lumi Holiday Kit has you covered.”",
]

export default function InlineMessageEditorDemo() {
  const [versions, setVersions] = useState([request])
  const [current, setCurrent] = useState(0)
  const [editing, setEditing] = useState(false)
  const text = versions[current]

  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <UserMessage
        text={text}
        versions={
          <VersionSwitcher
            value={current}
            count={versions.length}
            onValueChange={setCurrent}
          />
        }
        actions={
          <UserMessageActions
            reveal="always"
            text={text}
            time={sentAt}
            onEdit={() => setEditing(true)}
          />
        }
        editing={editing}
        editor={
          <MessageEditor
            defaultValue={text}
            onCancel={() => setEditing(false)}
            onResend={(edited) => {
              setVersions((all) => [...all, edited])
              setCurrent(versions.length)
              setEditing(false)
            }}
          />
        }
      />
      <AgentMessage agentName="Community manager" dimmed={editing}>
        <p>{replies[Math.min(current, replies.length - 1)]}</p>
      </AgentMessage>
    </div>
  )
}
