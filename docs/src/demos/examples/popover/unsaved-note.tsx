import { useState } from "react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Textarea } from "@/components/ui/textarea"

export default function PopoverUnsavedNote() {
  const [note, setNote] = useState("")
  const [notes, setNotes] = useState<{ id: number; text: string }[]>([])
  const [blocked, setBlocked] = useState(false)

  return (
    <div className="flex w-full max-w-xs flex-col items-start gap-3">
      <Popover
        dismissible={note.trim() === ""}
        onDismissAttempt={() => setBlocked(true)}
        onOpenChange={(open) => {
          if (open) return
          setNote("")
          setBlocked(false)
        }}
      >
        <PopoverTrigger render={<Button variant="outline" />}>
          Add a note
        </PopoverTrigger>
        <PopoverContent align="start">
          <PopoverTitle>Note for the team</PopoverTitle>
          <PopoverDescription>
            It shows on this post in the content calendar.
          </PopoverDescription>
          <Textarea
            aria-label="Note"
            className="mt-2"
            value={note}
            onValueChange={(value) => {
              setNote(value)
              setBlocked(false)
            }}
          />
          {blocked && (
            <p role="alert" className="text-status-danger-text">
              Save or discard the note to close this.
            </p>
          )}
          <div className="mt-2 flex justify-end gap-2">
            <PopoverClose
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              Discard
            </PopoverClose>
            <PopoverClose
              className={buttonVariants({ size: "sm" })}
              onClick={() => {
                const text = note.trim()
                if (text)
                  setNotes((list) => [...list, { id: list.length, text }])
              }}
            >
              Save
            </PopoverClose>
          </div>
        </PopoverContent>
      </Popover>
      <ul className="list-disc ps-5 text-sm text-muted-foreground">
        {notes.map((item) => (
          <li key={item.id}>{item.text}</li>
        ))}
      </ul>
    </div>
  )
}
