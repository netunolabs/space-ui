import { useState } from "react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

type Comment = { id: number; author: string; text: string; hidden: boolean }

const firstComments: Comment[] = [
  {
    id: 1,
    author: "lucas.prado",
    text: "The link in bio is broken",
    hidden: false,
  },
  {
    id: 2,
    author: "ana.b",
    text: "Buy followers at my profile!!",
    hidden: false,
  },
  { id: 3, author: "rita_ceramica", text: "Love the blue one", hidden: false },
]

export default function ToastUndo() {
  const [comments, setComments] = useState(firstComments)

  const setHidden = (id: number, hidden: boolean) =>
    setComments((all) =>
      all.map((comment) =>
        comment.id === id ? { ...comment, hidden } : comment,
      ),
    )

  function hide(comment: Comment) {
    setHidden(comment.id, true)
    toast("Comment hidden", {
      description: `Only @${comment.author} still sees it.`,
      action: { label: "Undo", onAction: () => setHidden(comment.id, false) },
    })
  }

  return (
    <ul className="flex w-full max-w-sm flex-col divide-y rounded-lg border">
      {comments.map((comment) => (
        <li key={comment.id} className="flex items-center gap-3 px-3 py-2">
          <p className="min-w-0 flex-1 text-sm">
            <span className="font-medium">@{comment.author}</span>{" "}
            <span
              className={
                comment.hidden
                  ? "text-muted-foreground line-through"
                  : undefined
              }
            >
              {comment.text}
            </span>
          </p>
          <Button
            size="xs"
            variant="ghost"
            disabled={comment.hidden}
            focusableWhenDisabled
            onClick={() => hide(comment)}
          >
            {comment.hidden ? "Hidden" : "Hide"}
          </Button>
        </li>
      ))}
    </ul>
  )
}
