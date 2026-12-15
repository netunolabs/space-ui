import { useState } from "react"

import { MessageEditor } from "@/components/ui/ai-chat/message-editor"
import {
  UserMessage,
  UserMessageActions,
} from "@/components/ui/ai-chat/user-message"

const sentText =
  "Monta o calendário de posts da semana do Natal, um por dia, alternando produto e bastidores."

const savedDraft =
  "Monta o calendário de posts da semana do Natal, um por dia, alternando produto, bastidores e depoimentos de clientes."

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
