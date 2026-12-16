import { useState } from "react"

import {
  type PostMetric,
  PostPreview,
  type PostStatus,
} from "@/components/ui/ai-chat/post-preview"
import { Button } from "@/components/ui/button"

const now = "2026-12-29T19:40:00-03:00"

const firstMetrics: PostMetric[] = [
  { label: "likes", value: 1240 },
  { label: "comments", value: 86 },
  { label: "saves", value: 312 },
]

export default function PostPreviewApproval() {
  const [status, setStatus] = useState<PostStatus>("pending")
  const [changesAsked, setChangesAsked] = useState(false)
  const published = status === "published"

  return (
    <div className="grid justify-items-start gap-2">
      <PostPreview
        handle="lumicosmetics"
        media={[
          {
            src: "/scenery/twilight.jpg",
            alt: "Red and gold dusk sky over the forest",
          },
        ]}
        defaultCaption="May 2027 arrive with lighter skin and an even lighter heart. Thank you for this year with us! #newyearseve #skincare"
        status={status}
        note={
          published
            ? undefined
            : "Publishes now on Instagram @lumicosmetics, to 48.2K followers."
        }
        now={now}
        publishedAt={published ? "2026-12-29T19:20:00-03:00" : undefined}
        updatedAt={published ? "2026-12-29T19:38:00-03:00" : undefined}
        metrics={published ? firstMetrics : undefined}
        postUrl={
          published ? "https://www.instagram.com/lumicosmetics/" : undefined
        }
        onApprove={() => setStatus("published")}
        onRequestChanges={published ? undefined : () => setChangesAsked(true)}
      />
      <p role="status" className="text-[13px] text-muted-foreground">
        {changesAsked && !published && "You asked the agent for a change."}
      </p>
      <Button
        variant="quiet"
        size="compact"
        disabled={!published}
        focusableWhenDisabled
        onClick={() => {
          setStatus("pending")
          setChangesAsked(false)
        }}
      >
        Back to the approval
      </Button>
    </div>
  )
}
