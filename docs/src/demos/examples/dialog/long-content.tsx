import { buttonVariants } from "@/components/ui/button"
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

const rules = [
  "Ads go through the platform's review before they start. It usually takes up to 24 hours.",
  "Images can't have more than 20% of their area covered by text in placements that crop them.",
  "Claims about health, money or results need a source you can show if the platform asks.",
  "Prices in an ad must match the landing page on the day it runs, including shipping.",
  "Holiday campaigns that mention a date need to end on or before that date.",
  "Comments on a paused ad stay visible, and the agent keeps answering them.",
  "A rejected ad can be edited and sent again; the review starts over.",
  "Budget changes take a few minutes to reach the ads that are already running.",
]

export default function DialogLongContent() {
  return (
    <Dialog>
      <DialogTrigger className={buttonVariants({ variant: "outline" })}>
        Read the ad rules
      </DialogTrigger>
      <DialogContent initialFocus="content">
        <DialogHeader>
          <DialogTitle>Ad rules</DialogTitle>
          <DialogDescription>
            What every campaign needs before it goes live.
          </DialogDescription>
        </DialogHeader>
        <ol className="flex list-decimal flex-col gap-3 ps-5 text-sm text-muted-foreground">
          {rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ol>
        <DialogFooter>
          <DialogClose className={buttonVariants()}>Got it</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
