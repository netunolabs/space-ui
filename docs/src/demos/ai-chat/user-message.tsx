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
    alt: "Pink terraces stepping down to a lake between mountains",
    name: "holiday-kit-1.jpg",
    width: 800,
    height: 498,
  },
  {
    src: "/scenery/natural-arch.jpg",
    alt: "Rock arch beside a blue sea",
    name: "holiday-kit-2.jpg",
    width: 800,
    height: 622,
  },
]

export default function UserMessageDemo() {
  const [text, setText] = useState(
    "Create 3 options for the @lumicosmetics Holiday Kit carousel caption, warm tone, up to 150 characters, with #holidaygift.",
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
