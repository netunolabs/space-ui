import { useState } from "react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"

const LIMIT = 2200

const save = () => new Promise((resolve) => setTimeout(resolve, 1200))

export default function DialogDemo() {
  const [caption, setCaption] = useState(
    "The holiday kit ships in two days, already gift-wrapped. Link in bio.",
  )
  const [draft, setDraft] = useState(caption)
  const [saving, setSaving] = useState(false)

  return (
    <div className="flex flex-col items-center gap-4">
      <Dialog
        pendingAnnouncement="Saving the caption"
        onOpenChange={(open) => {
          if (open) setDraft(caption)
        }}
      >
        <DialogTrigger render={<Button variant="outline" />}>
          Edit caption
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit caption</DialogTitle>
            <DialogDescription>
              The new caption goes out on Instagram and Facebook.
            </DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel>Caption</FieldLabel>
            <Textarea
              autoResize
              readOnly={saving}
              value={draft}
              onValueChange={setDraft}
            />
            <FieldDescription>
              {draft.length.toLocaleString("en-US")} of{" "}
              {LIMIT.toLocaleString("en-US")} characters
            </FieldDescription>
          </Field>
          <DialogFooter>
            <DialogClose className={buttonVariants({ variant: "outline" })}>
              Cancel
            </DialogClose>
            <DialogClose
              className={buttonVariants()}
              action={async () => {
                setSaving(true)
                try {
                  await save()
                  setCaption(draft)
                } finally {
                  setSaving(false)
                }
              }}
            >
              Save
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <p className="max-w-xs text-center text-sm text-muted-foreground">
        {caption}
      </p>
    </div>
  )
}
