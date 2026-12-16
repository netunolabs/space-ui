import { IconBrandTiktok } from "@tabler/icons-react"
import { useRef, useState } from "react"

import {
  AgentMessage,
  AgentMessageActions,
} from "@/components/ui/ai-chat/agent-message"
import {
  CitationList,
  CitationMarker,
  type CitationSource,
  Citations,
  textWithSources,
} from "@/components/ui/ai-chat/citations"
import { Textarea } from "@/components/ui/textarea"

const references: CitationSource[] = [
  {
    kind: "social",
    site: "@skincareroutine",
    origin: "TikTok · @skincareroutine",
    title: "3-step routine for summer",
    metric: "840K likes",
    date: "2026-12-07",
    href: "https://www.tiktok.com/@skincareroutine",
    icon: IconBrandTiktok,
    openLabel: "Open on TikTok",
  },
  {
    site: "report.example.com",
    title: "Short videos: retention by length",
    date: "2026-11-20",
    href: "https://report.example.com/short-videos",
  },
]

export default function SourceCitationsCopyWithSources() {
  const body = useRef<HTMLDivElement>(null)
  const [pasted, setPasted] = useState("")
  const copyText = () =>
    body.current ? textWithSources(body.current, references) : ""

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <Citations sources={references}>
        <AgentMessage
          agentName="Scriptwriter"
          sources={<CitationList className="m-0" />}
          actions={<AgentMessageActions reveal="always" text={copyText} />}
        >
          <div ref={body}>
            <p>
              3-step skincare routines are among the most liked videos of the
              week
              <CitationMarker number={1} />. Videos of up to 30 seconds are
              watched to the end twice as often
              <CitationMarker number={2} />.
            </p>
          </div>
        </AgentMessage>
      </Citations>
      <Textarea
        rows={6}
        aria-label="Paste area"
        placeholder="Copy the reply and paste it here"
        value={pasted}
        onValueChange={setPasted}
      />
    </div>
  )
}
