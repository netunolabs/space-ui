import { useState } from "react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { buttonVariants } from "@/components/ui/button"

let calls = 0

function disconnectAccount() {
  calls += 1
  const fails = calls % 2 === 1
  return new Promise<void>((resolve, reject) =>
    setTimeout(() => (fails ? reject(new Error("timeout")) : resolve()), 1000),
  )
}

export default function AlertDialogFailedAction() {
  const [status, setStatus] = useState("Connected")
  const [error, setError] = useState("")

  return (
    <div className="flex flex-col items-center gap-3">
      <AlertDialog
        pendingAnnouncement="Disconnecting"
        onOpenChange={(open) => open && setError("")}
      >
        <AlertDialogTrigger className={buttonVariants({ variant: "outline" })}>
          Disconnect @studio.mars
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Disconnect @studio.mars?</AlertDialogTitle>
            <AlertDialogDescription>
              Posts scheduled for this account go back to drafts until you
              connect it again.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error && (
            <p role="alert" className="text-sm text-status-danger-text">
              {error}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              action={async () => {
                setError("")
                try {
                  await disconnectAccount()
                  setStatus("Disconnected")
                } catch (reason) {
                  setError("Instagram didn’t answer. Try again.")
                  throw reason
                }
              }}
            >
              Disconnect
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <p className="text-sm text-muted-foreground">{status}</p>
    </div>
  )
}
