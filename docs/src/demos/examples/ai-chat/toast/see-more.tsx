import { IconBrandInstagram } from "@tabler/icons-react"
import { useRef, useState } from "react"

import {
  createNotices,
  NoticeCenter,
  type NoticeItem,
  QuickNotices,
} from "@/components/ui/ai-chat/quick-notices"
import { Button } from "@/components/ui/button"

const stories = createNotices()

const refused = {
  type: "warning",
  title: "2 of 5 Stories weren't published",
  description:
    "Instagram rejected Stories 3 and 5 of the Holiday Kit because the videos are over 60 seconds. The other three have been live on @lumicosmetics since 9:00. Ask Community manager to trim the videos, or replace both with images, and publish again.",
} as const

export default function ToastSeeMore() {
  const [history, setHistory] = useState<NoticeItem[]>([])
  const [centerOpen, setCenterOpen] = useState(false)
  const count = useRef(0)

  const publish = () => {
    stories.warning(refused.title, { description: refused.description })
    count.current += 1
    const id = `stories-${count.current}`
    setHistory((all) => [{ ...refused, id, createdAt: Date.now() }, ...all])
  }

  return (
    <div className="flex w-full max-w-xl items-center gap-2 rounded-xl bg-background py-2 pr-2.5 pl-4 ring-1 ring-border">
      <p className="flex-1 truncate text-sm font-medium">Holiday Kit Stories</p>
      <Button variant="raised" size="compact" onClick={publish}>
        <IconBrandInstagram aria-hidden="true" />
        Publish 5 stories
      </Button>
      <NoticeCenter
        notices={history}
        open={centerOpen}
        onOpenChange={setCenterOpen}
        onDismiss={(id) =>
          setHistory((all) => all.filter((notice) => notice.id !== id))
        }
      />
      <QuickNotices toaster={stories} onSeeMore={() => setCenterOpen(true)} />
    </div>
  )
}
