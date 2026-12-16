import { IconCalendarPlus, IconLink } from "@tabler/icons-react"
import { useRef, useState } from "react"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import { formatDayTime } from "@/components/ui/ai-chat/chat-format"
import {
  NoticeCenter,
  type NoticeItem,
  notices,
  QuickNotices,
} from "@/components/ui/ai-chat/quick-notices"
import { StatusLabel } from "@/components/ui/ai-chat/status-label"
import { Button } from "@/components/ui/button"

const publishAt = "2026-12-11T18:00:00-03:00"

type NewNotice = Pick<NoticeItem, "type" | "title" | "description">

type NoticeAction = { label: string; onAction: () => void }

const copyFailed: NewNotice = {
  type: "error",
  title: "Couldn't copy the link",
  description: "The browser didn't allow access to the clipboard.",
}

export default function ToastDemo() {
  const [scheduled, setScheduled] = useState(false)
  const [history, setHistory] = useState<NoticeItem[]>([])
  const lastId = useRef(0)

  const notify = (notice: NewNotice, action?: NoticeAction) => {
    notices[notice.type](notice.title, {
      description: notice.description,
      action,
    })
    lastId.current += 1
    const id = `notice-${lastId.current}`
    setHistory((all) => [{ ...notice, id, createdAt: Date.now() }, ...all])
  }

  const undo = () => {
    setScheduled(false)
    notify({
      type: "info",
      title: "Scheduling undone",
      description: "The carousel went back to drafts.",
    })
  }

  const schedule = () => {
    setScheduled(true)
    notify(
      {
        type: "success",
        title: `Post scheduled for ${formatDayTime(publishAt)}`,
        description: "Holiday Kit carousel on Instagram @lumicosmetics.",
      },
      { label: "Undo", onAction: undo },
    )
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/conversations/holiday-kit#captions`,
      )
      notify({ type: "info", title: "Message link copied" })
    } catch {
      notify(copyFailed)
    }
  }

  return (
    <div className="w-full max-w-xl overflow-hidden rounded-xl bg-background ring-1 ring-border">
      <div className="flex h-12 items-center gap-2 border-b border-border pr-2.5 pl-4 text-sm">
        <AgentAvatar hue="uranus" size={16} />
        <span className="flex-1 font-medium">Community manager</span>
        <NoticeCenter
          notices={history}
          onDismiss={(id) =>
            setHistory((all) => all.filter((notice) => notice.id !== id))
          }
          onClear={() => setHistory([])}
        />
      </div>
      <div className="flex gap-3 p-4">
        <img
          src="/scenery/calm-sea.jpg"
          alt="Cover of the Holiday Kit carousel"
          width={800}
          height={521}
          className="size-20 shrink-0 rounded-lg object-cover"
        />
        <div className="grid min-w-0 flex-1 content-start gap-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-medium">Holiday Kit carousel</p>
            <StatusLabel
              status={scheduled ? "scheduled" : "draft"}
              at={scheduled ? publishAt : undefined}
            />
          </div>
          <p className="truncate text-xs text-muted-foreground">
            Instagram · @lumicosmetics · 5 images
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <Button
              variant="raised"
              size="compact"
              disabled={scheduled}
              focusableWhenDisabled
              onClick={schedule}
            >
              <IconCalendarPlus aria-hidden="true" />
              Schedule
            </Button>
            <Button variant="quiet" size="compact" onClick={copyLink}>
              <IconLink aria-hidden="true" />
              Copy link
            </Button>
          </div>
        </div>
      </div>
      <QuickNotices />
    </div>
  )
}
