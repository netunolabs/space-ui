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
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export default function DialogUnsavedChanges() {
  const [saved, setSaved] = useState("Holiday kit")
  const [name, setName] = useState(saved)
  const [warned, setWarned] = useState(false)

  return (
    <Dialog
      dismissible={name === saved}
      onDismissAttempt={() => setWarned(true)}
      onOpenChange={(open) => {
        if (!open) return
        setName(saved)
        setWarned(false)
      }}
    >
      <DialogTrigger render={<Button variant="outline" />}>
        Rename “{saved}”
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Rename campaign</DialogTitle>
          <DialogDescription>
            Escape and a click outside close it only while nothing changed.
          </DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input
            value={name}
            onValueChange={(value) => {
              setName(value)
              setWarned(false)
            }}
          />
        </Field>
        {warned && (
          <p role="alert" className="text-sm text-status-danger-text">
            The new name isn’t saved. Save it or discard it to close.
          </p>
        )}
        <DialogFooter>
          <DialogClose className={buttonVariants({ variant: "outline" })}>
            Discard
          </DialogClose>
          <DialogClose
            className={buttonVariants()}
            action={() => setSaved(name.trim() || saved)}
          >
            Save
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
