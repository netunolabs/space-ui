import { Fragment, useState } from "react"

import { AgentMessage } from "@/components/ui/ai-chat/agent-message"
import {
  type CutoffItem,
  NewMessagesDivider,
  useNewMessagesCutoff,
} from "@/components/ui/ai-chat/new-messages-divider"
import { Button } from "@/components/ui/button"

type Update = CutoffItem & { text: string }

const firstSeenAt = "2026-12-12T09:00:00-03:00"

const opening: Update[] = [
  {
    id: "a1",
    createdAt: "2026-12-12T08:40:00-03:00",
    text: "I raised the remarketing bid to $2.10 per click.",
  },
  {
    id: "a2",
    createdAt: "2026-12-12T09:30:00-03:00",
    text: "Cost per purchase dropped to $15.80 in the last hour.",
  },
]

const later = [
  "The audience of people who visited the Holiday Kit is already past 8,000.",
  "I paused the video ad: it spent $90 without a single purchase.",
  "Today's budget should last until 21:00 at the current pace.",
]

function Updates({
  items,
  lastSeenAt,
}: {
  items: Update[]
  lastSeenAt: string
}) {
  const cutoff = useNewMessagesCutoff(items, { lastSeenAt })
  return (
    <div className="grid gap-2">
      {items.map((item) => (
        <Fragment key={item.id}>
          {item.id === cutoff && <NewMessagesDivider />}
          <AgentMessage agentName="Paid media">
            <p>{item.text}</p>
          </AgentMessage>
        </Fragment>
      ))}
    </div>
  )
}

export default function UnreadDividerFrozenCutoff() {
  const [items, setItems] = useState(opening)
  const [visit, setVisit] = useState({ number: 1, lastSeenAt: firstSeenAt })
  const next = later[items.length - opening.length]

  const arrive = () => {
    const minutes = 10 * (items.length - opening.length + 1)
    const createdAt = new Date(
      new Date(opening[1].createdAt).getTime() + minutes * 60_000,
    )
    setItems([...items, { id: `a${items.length + 1}`, createdAt, text: next }])
  }

  const leaveAndReturn = () =>
    setVisit({
      number: visit.number + 1,
      lastSeenAt: new Date(items[items.length - 1].createdAt).toISOString(),
    })

  return (
    <div className="grid w-full max-w-xl gap-3 text-sm">
      <div className="flex flex-wrap gap-2">
        <Button
          size="compact"
          variant="outline"
          disabled={!next}
          focusableWhenDisabled
          onClick={arrive}
        >
          Receive an update
        </Button>
        <Button size="compact" variant="outline" onClick={leaveAndReturn}>
          Leave and come back
        </Button>
      </div>
      <Updates key={visit.number} items={items} lastSeenAt={visit.lastSeenAt} />
    </div>
  )
}
