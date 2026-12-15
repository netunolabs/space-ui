import { buttonVariants } from "@/components/ui/button"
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

export default function DrawerDemo() {
  return (
    <Drawer>
      <DrawerTrigger className={buttonVariants({ variant: "outline" })}>
        Review post
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto flex w-full max-w-md flex-col gap-4">
          <DrawerHeader>
            <DrawerTitle>Friday’s carousel</DrawerTitle>
            <DrawerDescription>
              Goes out on Instagram and Facebook on Friday at 10:00.
            </DrawerDescription>
          </DrawerHeader>
          <p className="text-sm">
            Five photos of the new linen collection, a 160-character caption and
            a link to the shop.
          </p>
          <DrawerFooter>
            <DrawerClose className={buttonVariants()}>Approve</DrawerClose>
            <DrawerClose className={buttonVariants({ variant: "outline" })}>
              Not now
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
