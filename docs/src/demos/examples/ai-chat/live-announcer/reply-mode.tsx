import { IconChartLine } from "@tabler/icons-react"
import { useEffect, useRef, useState } from "react"

import { ShineText } from "@/components/ui/ai-chat/activity-motion"
import { ChatProse } from "@/components/ui/ai-chat/chat-prose"
import {
  type AgentStatus,
  type Announcement,
  AnnouncementLog,
  LiveAnnouncer,
  type ReplyMode,
} from "@/components/ui/ai-chat/live-announcer"
import { Button } from "@/components/ui/button"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

const title = "Holiday Kit week"
const lead = "Reach went up 18% and saves doubled. The highlights:"
const highlights = [
  ["Reels", "3 published, with 12K views on average"],
  ["Carousels", "2 published, with 640 saves"],
  ["Stories", "14 published, with 9% link taps"],
]

const markdown = [
  `## ${title}`,
  "",
  lead,
  "",
  ...highlights.map(([format, result]) => `- **${format}:** ${result}`),
].join("\n")

export default function LiveAnnouncerReplyMode() {
  const [mode, setMode] = useState<ReplyMode>("first-sentence")
  const [status, setStatus] = useState<AgentStatus>("idle")
  const [turn, setTurn] = useState(0)
  const [heard, setHeard] = useState<Announcement[]>([])
  const replyTimer = useRef<number>(undefined)
  useEffect(() => () => window.clearTimeout(replyTimer.current), [])

  const askForSummary = () => {
    setHeard([])
    setTurn((current) => current + 1)
    setStatus("working")
    replyTimer.current = window.setTimeout(() => setStatus("done"), 1200)
  }

  return (
    <LiveAnnouncer
      agentName="Analyst"
      status={status}
      turnId={turn}
      reply={status === "done" ? markdown : undefined}
      replyMode={mode}
      onAnnounce={(said) => setHeard((all) => [...all, said])}
      className="grid w-full max-w-xl gap-4 rounded-xl bg-background p-4 ring-1 ring-border"
    >
      <div className="flex flex-wrap items-center gap-2">
        <SegmentedControl
          size="compact"
          aria-label="What the screen reader reads from the reply"
          value={mode}
          onValueChange={(next) => next && setMode(next)}
        >
          <SegmentedControlItem value="first-sentence">
            First sentence
          </SegmentedControlItem>
          <SegmentedControlItem value="full">Whole reply</SegmentedControlItem>
        </SegmentedControl>
        <Button
          variant="raised"
          size="compact"
          className="ml-auto"
          disabled={status === "working"}
          focusableWhenDisabled
          onClick={askForSummary}
        >
          <IconChartLine aria-hidden="true" />
          Ask for the week's summary
        </Button>
      </div>
      {status === "working" && (
        <p className="text-sm">
          <ShineText>Reading the week's metrics</ShineText>
        </p>
      )}
      {status === "done" && (
        <ChatProse>
          <h4>{title}</h4>
          <p>{lead}</p>
          <ul>
            {highlights.map(([format, result]) => (
              <li key={format}>
                <strong>{format}:</strong> {result}
              </li>
            ))}
          </ul>
        </ChatProse>
      )}
      <AnnouncementLog
        entries={heard}
        since={heard[0]?.at}
        empty="Pick the mode and ask for the summary."
        className="rounded-lg bg-surface-raised p-3"
      />
    </LiveAnnouncer>
  )
}
