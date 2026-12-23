import { useState } from "react"

import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import { ReplySummary } from "@/components/ui/ai-chat/reply-summary"

const replies = [
  { name: "Ana Ribeiro", text: "The second one, it reads better on a phone." },
  { name: "Leo Martins", text: "Agreed, and it has the price." },
]

export default function ReplySummaryOpenTheReplies() {
  const [open, setOpen] = useState(false)

  return (
    <div className="grid w-full max-w-sm justify-items-start gap-2 text-sm">
      <p>Which of the two covers do we use?</p>
      <ReplySummary
        aria-expanded={open}
        avatars={replies.map(({ name }) => (
          <PersonAvatar key={name} name={name} size={20} />
        ))}
        label="2 replies"
        detail="last one yesterday"
        onClick={() => setOpen((now) => !now)}
      />
      {open && (
        <ul className="grid gap-2 border-l pl-3">
          {replies.map(({ name, text }) => (
            <li key={name}>
              <span className="font-medium">{name}</span> {text}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
