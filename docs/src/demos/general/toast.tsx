import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

export default function ToastTypes() {
  return (
    <div className="flex max-w-md flex-wrap justify-center gap-2">
      <Button
        variant="outline"
        onClick={() =>
          toast.success("Post scheduled", {
            description: "Instagram, Friday at 10:00",
          })
        }
      >
        Schedule post
      </Button>
      <Button
        variant="outline"
        onClick={() => toast.info("Meta reviews new ads within 24 hours")}
      >
        Submit ad
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.warning("Holiday campaign at 90% of its budget", {
            description: "It pauses on its own at 100%.",
          })
        }
      >
        Check budget
      </Button>
      <Button
        variant="outline"
        onClick={() =>
          toast.error("Couldn't connect TikTok", {
            description: "The authorization expired. Sign in again.",
          })
        }
      >
        Connect TikTok
      </Button>
    </div>
  )
}
