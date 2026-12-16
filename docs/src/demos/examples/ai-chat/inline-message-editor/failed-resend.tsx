import { useRef, useState } from "react"

import { MessageEditor } from "@/components/ui/ai-chat/message-editor"
import {
  UserMessage,
  UserMessageActions,
} from "@/components/ui/ai-chat/user-message"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function saveEdit(attempt: number) {
  await wait(1200)
  if (attempt === 1) throw new Error("The connection dropped")
}

export default function InlineMessageEditorFailedResend() {
  const [text, setText] = useState(
    "Schedule the Holiday Kit stories for tomorrow at 10:00, 13:00 and 19:00.",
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
