import { useState } from "react"

import { ConfirmDialog, confirm } from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

export default function AlertDialogConfirmAnywhere() {
  const [answer, setAnswer] = useState("")

  async function discardDraft() {
    const discard = await confirm({
      title: "Discard this draft?",
      description: "The caption and the 4 photos you added will be lost.",
      confirmLabel: "Discard",
      cancelLabel: "Keep editing",
    })
    setAnswer(discard ? "Draft discarded" : "Draft kept")
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="outline" onClick={() => void discardDraft()}>
        Discard draft
      </Button>
      {answer && <p className="text-sm text-muted-foreground">{answer}</p>}
      <ConfirmDialog />
    </div>
  )
}
