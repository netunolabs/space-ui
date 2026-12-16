import { IconChartBar, IconPhoto } from "@tabler/icons-react"

import { AgentHeader } from "@/components/ui/ai-chat/agent-header"
import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  formatCompact,
  formatPercent,
} from "@/components/ui/ai-chat/chat-format"
import { ConversationColumn } from "@/components/ui/ai-chat/conversation-column"
import { PostPreview } from "@/components/ui/ai-chat/post-preview"
import {
  SidePanel,
  type SidePanelItem,
  SidePanelLayout,
  useSidePanel,
} from "@/components/ui/ai-chat/side-panel"

const caption =
  "A gift that's ready, with no rush: the Lumi Holiday Kit arrives within 3 business days, already wrapped. Get yours through the link in bio, as stock is limited."

const hashtags = "#HolidayKit #HolidayGift #LumiCosmetics"

const photo = {
  src: "/scenery/kanab-canyon.jpg",
  alt: "Slide 1 of 4 in the Holiday Kit carousel",
  width: 690,
  height: 800,
}

const reach = [
  { label: "Expected reach", value: `${formatCompact(12_400)} accounts` },
  { label: "Best time", value: "Fri, 18:00" },
  { label: "Average engagement", value: formatPercent(4.8) },
]

const panelItems: SidePanelItem[] = [
  {
    value: "post",
    label: "Holiday Kit post",
    icon: IconPhoto,
    content: (
      <>
        <img
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          className="aspect-4/5 w-full max-w-60 justify-self-center rounded-[10px] object-cover"
        />
        <p className="leading-5">{caption}</p>
        <p className="leading-5 text-status-info-text">{hashtags}</p>
      </>
    ),
  },
  {
    value: "metrics",
    label: "Metrics",
    icon: IconChartBar,
    content: (
      <dl className="grid gap-2">
        {reach.map((row) => (
          <div key={row.label} className="flex justify-between gap-3">
            <dt className="text-muted-foreground">{row.label}</dt>
            <dd className="font-medium tabular-nums">{row.value}</dd>
          </div>
        ))}
      </dl>
    ),
  },
]

function PostReply() {
  const { show } = useSidePanel()
  return (
    <ConversationColumn
      label="Conversation with Community manager"
      initialScroll="top"
    >
      <AgentMessage agentName="Community manager">
        <p>The caption answers the two questions from the comments:</p>
        <PostPreview
          handle="lumicosmetics"
          onOpenPanel={show}
          media={[photo]}
          formats={["feed"]}
          defaultCaption={`${caption} ${hashtags}`}
          status="draft"
          className="w-60"
        />
      </AgentMessage>
    </ConversationColumn>
  )
}

export default function SecondaryPanelDemo() {
  return (
    <div className="flex h-[480px] w-full max-w-xl flex-col overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border">
      <SidePanelLayout
        presentation="drawer"
        panel={<SidePanel items={panelItems} />}
      >
        <AgentHeader
          agent={{ name: "Community manager", hue: "uranus" }}
          title="Holiday captions"
          folded={false}
        />
        <PostReply />
      </SidePanelLayout>
    </div>
  )
}
