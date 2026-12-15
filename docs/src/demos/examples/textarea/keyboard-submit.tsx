import { type SubmitEvent, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"

export default function TextareaKeyboardSubmit() {
  const [replies, setReplies] = useState<string[]>([])

  function send(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const reply = String(new FormData(form).get("reply")).trim()
    if (!reply) return
    setReplies((all) => [...all, reply])
    form.reset()
  }

  return (
    <form onSubmit={send} className="flex w-full max-w-sm flex-col gap-4">
      <blockquote className="rounded-lg bg-muted px-3 py-2 text-sm">
        <span className="font-medium">@marina.alves</span> Do you ship the
        holiday kit to Recife?
      </blockquote>
      {replies.length > 0 && (
        <ul className="flex flex-col gap-1 text-sm">
          {replies.map((reply, index) => (
            <li key={`${index}-${reply}`} className="text-muted-foreground">
              <span className="font-medium text-foreground">You:</span> {reply}
            </li>
          ))}
        </ul>
      )}
      <Field name="reply">
        <FieldLabel>Your reply</FieldLabel>
        <Textarea
          required
          submitShortcut="mod+enter"
          placeholder="Yes! It arrives in about four days."
        />
        <FieldDescription>
          Enter adds a line. Command or Ctrl + Enter sends.
        </FieldDescription>
        <FieldError match="valueMissing">
          Write a reply before sending.
        </FieldError>
      </Field>
      <Button type="submit" size="sm" className="self-end">
        Reply
      </Button>
    </form>
  )
}
