import { useState } from "react"

import { PostPreview } from "@/components/ui/ai-chat/post-preview"

const now = "2026-12-20T12:05:00-03:00"

export default function PostPreviewFailedPublish() {
  const [published, setPublished] = useState(false)
  const [showError, setShowError] = useState(false)

  return (
    <div className="grid justify-items-start gap-1">
      <PostPreview
        handle="lumicosmetics"
        network="TikTok"
        formats={["tiktok"]}
        media={[
          {
            src: "/scenery/natural-arch.jpg",
            alt: "Rock arch beside a blue sea",
          },
        ]}
        defaultCaption="Last call: orders placed today arrive before the holidays. #holidaykit #lastminutegift"
        status={published ? "published" : "failed"}
        note={
          published
            ? undefined
            : "TikTok disconnected the account. Reconnect to publish."
        }
        retryLabel="Reconnect and publish"
        onRetry={() => setPublished(true)}
        onShowDetails={() => setShowError(true)}
        now={now}
        publishedAt={published ? now : undefined}
        postUrl={
          published ? "https://www.tiktok.com/@lumicosmetics" : undefined
        }
      />
      <p role="status" className="text-[13px] text-muted-foreground">
        {showError &&
          !published &&
          "Network error: the account access expired on Dec 19 at 23:10."}
      </p>
    </div>
  )
}
