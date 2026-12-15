import { useState } from "react"

import { MessageAttachments } from "@/components/ui/ai-chat/message-attachments"
import { MessageEditor } from "@/components/ui/ai-chat/message-editor"
import {
  UserMessage,
  UserMessageActions,
} from "@/components/ui/ai-chat/user-message"

const files = [
  {
    name: "tabela-de-precos-dezembro.pdf",
    size: 860 * 1024,
    type: "application/pdf",
  },
  {
    name: "fotos-do-kit.zip",
    size: 18 * 1024 * 1024,
    type: "application/zip",
  },
]

export default function InlineMessageEditorWithAttachments() {
  const [text, setText] = useState(
    "Usa a tabela de preços e as fotos para montar o anúncio do catálogo.",
  )
  const [editing, setEditing] = useState(false)
  const attached = <MessageAttachments files={files} />

  return (
    <UserMessage
      className="w-full max-w-xl"
      text={text}
      attachments={attached}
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
          attachments={attached}
          onCancel={() => setEditing(false)}
          onResend={(value) => {
            setText(value)
            setEditing(false)
          }}
        />
      }
    />
  )
}
