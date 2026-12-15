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
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"

export default function DialogNestedPopover() {
  return (
    <Dialog>
      <DialogTrigger className={buttonVariants({ variant: "outline" })}>
        Set up audience
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Audience</DialogTitle>
          <DialogDescription>
            Who sees the ads of this campaign.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <p>Brazil, ages 18 to 34, interested in skincare</p>
          <Popover>
            <PopoverTrigger
              className={buttonVariants({ variant: "link", size: "sm" })}
            >
              How big is it?
            </PopoverTrigger>
            <PopoverContent>
              <PopoverTitle>Estimated size</PopoverTitle>
              <PopoverDescription>
                About 4.2 million people. Escape closes this first, and a second
                Escape closes the dialog.
              </PopoverDescription>
            </PopoverContent>
          </Popover>
        </div>
        <DialogFooter>
          <DialogClose className={buttonVariants()}>Done</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
