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
  "Cria 3 opções de legenda para o carrossel do Kit Natal da @lumicosmeticos, tom leve, até 150 caracteres, com #presentedenatal."

const replies = [
  "Fiz três opções. A primeira puxa pelo presente, a segunda pelo frete e a terceira pela urgência.",
  "Refiz as três opções com o tom novo. A primeira brinca com a dúvida de última hora: “Ainda sem presente? O Kit Natal Lumi resolve.”",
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
