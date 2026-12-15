import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export default function DialogControlled() {
  const [open, setOpen] = useState(false)
  const [paused, setPaused] = useState(false)

  return (
    <div className="flex flex-col items-center gap-3">
      <Button
        variant="secondary"
        onClick={() => (paused ? setPaused(false) : setOpen(true))}
      >
        {paused ? "Resume campaign" : "Pause campaign"}
      </Button>
      <p className="text-sm text-muted-foreground">
        {paused ? "Campaign paused" : "Campaign running"}
      </p>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>Pause the holiday campaign?</DialogTitle>
            <DialogDescription>
              The ads stop now, and the budget left for today stays in the
              account.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Keep running
            </Button>
            <Button
              onClick={() => {
                setPaused(true)
                setOpen(false)
              }}
            >
              Pause
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
