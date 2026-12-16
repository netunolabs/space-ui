import { useEffect, useRef, useState } from "react"

import {
  formatCompact,
  formatCurrency,
  formatDay,
  formatPercent,
} from "@/components/ui/ai-chat/chat-format"
import {
  type PublishStatus,
  StatusLabel,
} from "@/components/ui/ai-chat/status-label"
import { Button } from "@/components/ui/button"

type Post = {
  id: string
  title: string
  meta: string
  image: string
  status: PublishStatus
  scheduledAt?: string
}

const initialPosts: Post[] = [
  {
    id: "carousel",
    title: "Holiday Kit carousel",
    meta: `Instagram · 5 images · ${formatDay("2026-12-10")}`,
    image: "kanab-canyon",
    status: "needs-you",
    scheduledAt: "2026-12-10T19:00:00-03:00",
  },
  {
    id: "reels",
    title: "Holiday Kit Reels, 15 s",
    meta: "Instagram · vertical video",
    image: "calm-sea",
    status: "scheduled",
    scheduledAt: "2026-12-11T18:00:00-03:00",
  },
  {
    id: "warm-audience",
    title: "Holiday Kit ad, warm audience",
    meta: `Meta Ads · ${formatCurrency(800)}/day · CTR ${formatPercent(2.4)}`,
    image: "white-terraces",
    status: "live",
  },
  {
    id: "packaging",
    title: "Behind the scenes of the packaging",
    meta: `Instagram · ${formatDay("2026-12-09")} · ${formatCompact(48_200)} reach`,
    image: "twilight",
    status: "published",
  },
  {
    id: "countdown",
    title: "Countdown Story",
    meta: `Instagram · ${formatDay("2026-12-12")}`,
    image: "sierra-nevada",
    status: "draft",
  },
  {
    id: "black-friday",
    title: "Black Friday ad",
    meta: `Meta Ads · ${formatCurrency(1234.56)} spent`,
    image: "pink-terraces",
    status: "paused",
  },
  {
    id: "testimonial",
    title: "Testimonial Story",
    meta: "Instagram · image over 30 MB",
    image: "zoroaster-peak",
    status: "failed",
  },
  {
    id: "replies",
    title: "Replies to 32 comments",
    meta: "Instagram · waiting for the connection to come back",
    image: "natural-arch",
    status: "queued",
  },
]

const nextStep: Partial<
  Record<PublishStatus, { label: string; status: PublishStatus }>
> = {
  "needs-you": { label: "Approve", status: "scheduled" },
  live: { label: "Pause", status: "paused" },
  paused: { label: "Resume", status: "live" },
  failed: { label: "Try again", status: "queued" },
}

export default function StatusPillDemo() {
  const [posts, setPosts] = useState(initialPosts)
  const rowToFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    rowToFocus.current?.focus()
    rowToFocus.current = null
  }, [posts])

  // With no next step, the button leaves the DOM: the focus goes to the row, which already shows the new state.
  const move = (row: HTMLElement | null, id: string, status: PublishStatus) => {
    if (!nextStep[status]) rowToFocus.current = row
    setPosts((all) =>
      all.map((post) => (post.id === id ? { ...post, status } : post)),
    )
  }

  return (
    <ul className="grid w-full max-w-xl grid-cols-1 rounded-xl bg-background p-2 ring-1 ring-border">
      {posts.map((post) => {
        const step = nextStep[post.status]
        return (
          <li
            key={post.id}
            tabIndex={-1}
            className="flex min-h-14 items-center gap-3 rounded-lg p-2 outline-none not-first:shadow-[0_-1px_0_var(--border-subtle)]"
          >
            <img
              src={`/scenery/${post.image}.jpg`}
              alt=""
              className="size-10 shrink-0 rounded-lg object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{post.title}</p>
              <p className="truncate text-xs text-muted-foreground">
                {post.meta}
              </p>
            </div>
            {step && (
              <Button
                variant="quiet"
                size="xs"
                aria-label={`${step.label}: ${post.title}`}
                onClick={(event) =>
                  move(event.currentTarget.closest("li"), post.id, step.status)
                }
              >
                {step.label}
              </Button>
            )}
            <StatusLabel
              status={post.status}
              at={post.status === "scheduled" ? post.scheduledAt : undefined}
            />
          </li>
        )
      })}
    </ul>
  )
}
