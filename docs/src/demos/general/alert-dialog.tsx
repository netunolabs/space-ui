import { IconLoader2 } from "@tabler/icons-react"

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

const deleteCampaign = () => new Promise((resolve) => setTimeout(resolve, 1500))

export default function AlertDialogDemo() {
  return (
    <AlertDialog pendingAnnouncement="Deleting the campaign">
      <AlertDialogTrigger
        className={buttonVariants({ variant: "destructive" })}
      >
        Delete campaign
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete “Spring sale”?</AlertDialogTitle>
          <AlertDialogDescription>
            Its 8 ads stop running and their results are erased. You can’t undo
            this.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" action={deleteCampaign}>
            <IconLoader2
              aria-hidden="true"
              data-show="pending"
              className="animate-spin motion-reduce:animate-none"
            />
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
