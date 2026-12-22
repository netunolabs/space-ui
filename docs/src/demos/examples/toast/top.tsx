import { Button } from "@/components/ui/button"
import { createToaster, Toaster } from "@/components/ui/toast"

const formToast = createToaster()

export default function ToastTop() {
  return (
    <>
      <Button
        variant="outline"
        onClick={() =>
          formToast.error("Check the fields", {
            description: "Fix the highlighted fields to continue.",
          })
        }
      >
        Save campaign
      </Button>
      <Toaster toaster={formToast} side="top" aria-label="Form notifications" />
    </>
  )
}
