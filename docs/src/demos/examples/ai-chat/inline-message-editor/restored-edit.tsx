import { useState } from "react"

import { MessageEditor } from "@/components/ui/ai-chat/message-editor"
import {
  UserMessage,
  UserMessageActions,
} from "@/components/ui/ai-chat/user-message"

const sentText =
  "Put together the post calendar for the week of the holidays, one a day, alternating product and behind the scenes."

const savedDraft =
  "Put together the post calendar for the week of the holidays, one a day, alternating product, behind the scenes and customer testimonials."

export default function InlineMessageEditorRestoredEdit() {
  const [text, setText] = useState(sentText)
  const [restored, setRestored] = useState<string | null>(savedDraft)
  const [editing, setEditing] = useState(true)

  const close = () => {
    setRestored(null)
    setEditing(false)
  }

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
          autoFocus={restored === null}
          defaultValue={restored ?? text}
          onCancel={close}
          onResend={(value) => {
            setText(value)
            close()
          }}
        />
      }
    />
  )
}
