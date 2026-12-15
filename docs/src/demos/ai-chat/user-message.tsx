import { useState } from "react"

import { MessageAttachments } from "@/components/ui/ai-chat/message-attachments"
import { MessageEditor } from "@/components/ui/ai-chat/message-editor"
import {
  UserMessage,
  UserMessageActions,
} from "@/components/ui/ai-chat/user-message"

const sentAt = "2026-12-10T14:31:00-03:00"

const photos = [
  {
    src: "/scenery/pink-terraces.jpg",
    alt: "Terraços rosados descendo até um lago entre montanhas",
    name: "kit-natal-1.jpg",
    width: 800,
    height: 498,
  },
  {
    src: "/scenery/natural-arch.jpg",
    alt: "Arco de rocha à beira de um mar azul",
    name: "kit-natal-2.jpg",
    width: 800,
    height: 622,
  },
]

export default function UserMessageDemo() {
  const [text, setText] = useState(
    "Cria 3 opções de legenda para o carrossel do Kit Natal da @lumicosmeticos, tom leve, até 150 caracteres, com #presentedenatal.",
  )
  const [editing, setEditing] = useState(false)

  return (
    <UserMessage
      className="max-w-xl"
      text={text}
      attachments={<MessageAttachments media={photos} />}
      actions={
        <UserMessageActions
          text={text}
          time={sentAt}
          onEdit={() => setEditing(true)}
        />
      }
      editing={editing}
      editor={
        <MessageEditor
          defaultValue={text}
          onResend={(value) => {
            setText(value)
            setEditing(false)
          }}
          onCancel={() => setEditing(false)}
        />
      }
    />
  )
}
