import { useRef, useState } from "react"

import { MessageEditor } from "@/components/ui/ai-chat/message-editor"
import {
  UserMessage,
  UserMessageActions,
} from "@/components/ui/ai-chat/user-message"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function saveEdit(attempt: number) {
  await wait(1200)
  if (attempt === 1) throw new Error("A conexão caiu")
}

export default function InlineMessageEditorFailedResend() {
  const [text, setText] = useState(
    "Agenda os stories do Kit Natal para amanhã às 10h, 13h e 19h.",
  )
  const [editing, setEditing] = useState(false)
  const attempts = useRef(0)

  return (
    <UserMessage
      className="w-full max-w-xl"
      text={text}
      actions={
        <UserMessageActions
          reveal="always"
          text={text}
          onEdit={() => setEditing(true)}
        />
      }
      editing={editing}
      editor={
        <MessageEditor
          defaultValue={text}
          onCancel={() => setEditing(false)}
          onResend={async (value) => {
            attempts.current += 1
            await saveEdit(attempts.current)
            setText(value)
            setEditing(false)
          }}
        />
      }
    />
  )
}
