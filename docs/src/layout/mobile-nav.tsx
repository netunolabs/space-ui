import { IconX } from "@tabler/icons-react"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog"
import { Sidebar } from "./sidebar"

type MobileNavProps = { open: boolean; onOpenChange: (open: boolean) => void }

export function MobileNav({ open, onOpenChange }: MobileNavProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => onOpenChange(next)}>
      <DialogContent
        data-sidebar-scroll
        showCloseButton={false}
        className="inset-y-0 right-auto left-0 m-0 h-dvh max-h-dvh w-[min(20rem,calc(100%-3rem))] content-start gap-0 rounded-none border-0 border-r p-0 data-ending-style:translate-y-0 data-ending-style:-translate-x-4 data-starting-style:translate-y-0 data-starting-style:-translate-x-4"
      >
        <div className="sticky top-0 z-10 flex h-(--docs-navbar) items-center justify-between border-b border-rule bg-background px-5">
          <DialogTitle className="text-[15px] font-medium">
            space-ui
          </DialogTitle>
          <DialogClose
            aria-label="Close navigation"
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-soft hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring"
          >
            <IconX aria-hidden="true" className="size-4" />
          </DialogClose>
        </div>
        <Sidebar onNavigate={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
