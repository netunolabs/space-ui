import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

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
  ConfirmDialog,
  confirm,
} from "./alert-dialog"
import { Button, buttonVariants } from "./button"

const meta = {
  title: "Components/AlertDialog",
  component: AlertDialog,
  tags: ["autodocs"],
} satisfies Meta<typeof AlertDialog>

export default meta
type Story = StoryObj<typeof meta>

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const Default: Story = {
  render: () => (
    <AlertDialog>
      <AlertDialogTrigger
        className={buttonVariants({ variant: "destructive" })}
      >
        Delete campaign
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete “Summer 2027”?</AlertDialogTitle>
          <AlertDialogDescription>
            The campaign's 12 ads stop running and the results history is
            deleted. This can't be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive">Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
}

/* The answer that agrees runs a Promise: the dialog waits and the button shows it is pending. */
export const AsyncAction: Story = {
  render: function Render() {
    const [status, setStatus] = React.useState("Campaign active")
    return (
      <div className="flex flex-col items-center gap-3">
        <AlertDialog
          onOpenChange={(open, details) => {
            if (!open && details.returnValue === "confirm") {
              setStatus("Campaign deleted")
            }
          }}
        >
          <AlertDialogTrigger
            className={buttonVariants({ variant: "destructive" })}
          >
            Delete campaign
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete “Summer 2027”?</AlertDialogTitle>
              <AlertDialogDescription>
                It takes a few seconds to take the ads down.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                action={() => wait(1500)}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <p className="text-sm text-muted-foreground">{status}</p>
      </div>
    )
  },
}

/* `confirm()` from anywhere, with no dialog markup. `<ConfirmDialog />`
  (mounted once in the app) gives it the brand look. */
export const ConfirmFromAnywhere: Story = {
  render: function Render() {
    const [log, setLog] = React.useState("—")
    return (
      <div className="flex flex-col items-center gap-3">
        <Button
          variant="outline"
          onClick={async () => {
            const yes = await confirm({
              title: "Discard the draft?",
              description: "The post's text and images will be lost.",
              confirmLabel: "Discard",
              cancelLabel: "Keep editing",
            })
            setLog(yes ? "Draft discarded" : "Draft kept")
          }}
        >
          Discard draft
        </Button>
        <p className="text-sm text-muted-foreground">{log}</p>
        <ConfirmDialog />
      </div>
    )
  },
}
