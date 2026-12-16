import { useState } from "react"

import { MentionPill } from "@/components/ui/ai-chat/mention-pill"

export default function MentionPillKinds() {
  const [preview, setPreview] = useState<string | null>(null)

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <MentionPill
          kind="agent"
          label="Designer"
          hue="tide"
          href="#designer"
        />
        <MentionPill kind="person" label="Bruno Tavares" href="#bruno" />
        <MentionPill
          kind="conversation"
          label="Summer briefing"
          href="#summer-briefing"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <MentionPill
          kind="campaign"
          label="Back to school"
          status="active"
          href="#back-to-school"
        />
        <MentionPill
          kind="campaign"
          label="Leads B2B"
          status="problem"
          href="#leads-b2b"
        />
        <MentionPill kind="campaign" label="Mother's Day" status="paused" />
      </div>
      <div className="flex flex-wrap gap-2">
        <MentionPill
          kind="post"
          platform="tiktok"
          label="Oily skin tutorial"
          href="#tutorial"
        />
        <MentionPill
          kind="file"
          label="summer-palette.png"
          onOpen={() => setPreview("summer-palette.png")}
        />
        <MentionPill
          kind="file"
          label="reels-script.docx"
          onOpen={() => setPreview("reels-script.docx")}
        />
        <MentionPill
          kind="post"
          label="1-year giveaway"
          href="#1-year-giveaway"
          removed
        />
      </div>
      <p className="min-h-5 text-xs text-muted-foreground" aria-live="polite">
        {preview && `Preview open: ${preview}`}
      </p>
    </div>
  )
}
