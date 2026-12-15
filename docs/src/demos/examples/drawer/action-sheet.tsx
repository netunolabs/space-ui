import { createDrawerController } from "@ui-sdk/react/drawer"
import { useState } from "react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"

type ShareChoice = "copy-link" | "send-to-team" | "export"

export default function DrawerActionSheet() {
  const [sheet] = useState(() =>
    createDrawerController<undefined, ShareChoice>(),
  )
  const [choice, setChoice] = useState("")

  async function share() {
    const { returnValue } = await sheet.open()
    setChoice(returnValue ?? "canceled")
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <Button variant="outline" onClick={() => void share()}>
        Share report
      </Button>
      {choice && (
        <p className="text-sm text-muted-foreground">Result: {choice}</p>
      )}
      <Drawer controller={sheet}>
        <DrawerContent>
          <div className="mx-auto flex w-full max-w-sm flex-col gap-4">
            <DrawerHeader>
              <DrawerTitle>Share the November report</DrawerTitle>
            </DrawerHeader>
            <DrawerFooter>
              <DrawerClose
                value="copy-link"
                className={buttonVariants({ variant: "outline" })}
              >
                Copy link
              </DrawerClose>
              <DrawerClose
                value="send-to-team"
                className={buttonVariants({ variant: "outline" })}
              >
                Send to the team
              </DrawerClose>
              <DrawerClose
                value="export"
                className={buttonVariants({ variant: "outline" })}
              >
                Export as PDF
              </DrawerClose>
              <DrawerClose className={buttonVariants({ variant: "ghost" })}>
                Cancel
              </DrawerClose>
            </DrawerFooter>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
