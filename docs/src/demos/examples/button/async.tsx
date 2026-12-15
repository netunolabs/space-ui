import { IconLoader2, IconSend } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"

const publish = () => new Promise((resolve) => setTimeout(resolve, 2000))

export default function ButtonAsync() {
  return (
    <Button onClick={publish} pendingAnnouncement="Publishing">
      <IconSend data-show="idle" />
      <IconLoader2
        data-show="pending"
        className="animate-spin motion-reduce:animate-none"
      />
      Publish post
    </Button>
  )
}
