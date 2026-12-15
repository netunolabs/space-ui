import { Button, buttonVariants } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

const activity = [
  { time: "09:12", text: "Ana approved Friday’s carousel." },
  { time: "08:47", text: "The agent answered 14 comments on the Reel." },
  { time: "Yesterday", text: "The Spring sale ad passed review." },
  { time: "Yesterday", text: "Bruno added 3 photos to the media library." },
]

export default function DrawerSide() {
  return (
    <Drawer side="right">
      <DrawerTrigger render={<Button variant="outline" />}>
        Activity
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Activity</DrawerTitle>
          <DrawerDescription>
            What happened in this workspace.
          </DrawerDescription>
        </DrawerHeader>
        <ol className="flex flex-col divide-y text-sm">
          {activity.map((entry) => (
            <li key={entry.text} className="flex flex-col gap-0.5 py-3">
              <span className="text-xs text-muted-foreground">
                {entry.time}
              </span>
              {entry.text}
            </li>
          ))}
        </ol>
        <DrawerFooter>
          <DrawerClose className={buttonVariants({ variant: "outline" })}>
            Close
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
