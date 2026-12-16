import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconClock } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"

import { AgentHeader } from "./agent-header"
import { AgentMessage } from "./agent-message"
import { ChatScreen } from "./chat-screen"
import { ChatTime } from "./chat-time"
import { SceneLineComposer } from "./fixtures/chat-scene"
import {
  type CutoffItem,
  findNewMessagesCutoff,
  NewMessagesDivider,
  useNewMessagesCutoff,
} from "./new-messages-divider"
import { UserMessage } from "./user-message"
import { WorkRow } from "./work-row"

const LAST_SEEN = "2026-12-09T18:45:00-03:00"
const NOW = "2026-12-10T09:00:00-03:00"

type Row = CutoffItem & {
  kind: "me" | "say" | "work"
  text: string
  body?: React.ReactNode
  dim?: boolean
}

const ROWS: Row[] = [
  {
    id: "m1",
    kind: "me",
    own: true,
    createdAt: "2026-12-09T18:39:00-03:00",
    text: "Let me know when there are new ideas for the week",
  },
  {
    id: "m2",
    kind: "say",
    createdAt: "2026-12-09T18:40:00-03:00",
    text: "Deal. I check searches and comments every day at 8:00 and bring you whatever comes up.",
  },
  {
    id: "m3",
    kind: "work",
    createdAt: "2026-12-10T08:00:00-03:00",
    text: "8:00 routine",
  },
  {
    id: "m4",
    kind: "say",
    createdAt: "2026-12-10T08:02:00-03:00",
    text: "I found 5 ideas for this week. The strongest: last-minute gifts, because searches for “holiday gift” went up 38%.",
  },
]

const TOPICS = [
  ["Last-minute gift.", "Searches for “holiday gift” went up 38%."],
  ["Behind the scenes of the packaging.", "2.1 times more saves in November."],
  ["Summer routine.", "Sunscreen and moisturizer go together."],
  ["Secret Santa up to $100.", "The smaller kit fits the most searched range."],
  [
    "Delivery time questions.",
    "7 of yesterday's 48 comments asked about the 24th.",
  ],
]

function RowView({ row }: { row: Row }) {
  if (row.kind === "me") return <UserMessage text={row.text} />
  if (row.kind === "work")
    return (
      <WorkRow
        icon={IconClock}
        verb={row.text}
        statusText={<span className="text-sm">· today</span>}
      />
    )
  return (
    <>
      <AgentMessage agentName="Topic research" dimmed={row.dim}>
        {row.body ?? <p>{row.text}</p>}
      </AgentMessage>
      {row.id === "m2" && (
        <ChatTime
          date={row.createdAt}
          format="relative"
          now={NOW}
          className="px-2"
        />
      )}
    </>
  )
}

type TimelineProps = {
  rows: Row[]
  lastSeenAt?: string
  hasOlder?: boolean
  anchor?: boolean
  dividerRef?: React.Ref<HTMLDivElement>
}

function Timeline({
  rows,
  lastSeenAt,
  hasOlder,
  anchor,
  dividerRef,
}: TimelineProps) {
  const cutoff = useNewMessagesCutoff(rows, {
    lastSeenAt,
    hasOlder,
    conversationId: "ideas",
  })
  return (
    <div className="mx-auto flex w-full max-w-190 flex-col gap-2 p-4">
      {rows.map((row) => (
        <React.Fragment key={row.id}>
          {row.id === cutoff && (
            <NewMessagesDivider ref={dividerRef} anchor={anchor} />
          )}
          <RowView row={row} />
        </React.Fragment>
      ))}
    </div>
  )
}

const surface =
  "w-[516px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl bg-background text-sm ring-1 ring-border"

const meta = {
  title: "AI Chat/Screen/New messages divider",
  component: NewMessagesDivider,
  tags: ["autodocs"],
} satisfies Meta<typeof NewMessagesDivider>

export default meta
type Story = StoryObj<typeof meta>

/* Before the first item that arrived after the visit: the 8:00 work row. */
export const BeforeFirstUnseen: Story = {
  name: "Visible before the first unseen item",
  render: () => (
    <div className={surface}>
      <Timeline rows={ROWS} lastSeenAt={LAST_SEEN} />
    </div>
  ),
  play: async ({ canvas }) => {
    const divider = canvas.getByRole("separator", { name: "New messages" })
    await expect(divider).toHaveTextContent("New")
    await expect(canvas.getAllByRole("separator")).toHaveLength(1)
    await expect(divider.nextElementSibling).toHaveTextContent("8:00 routine")
    await expect(divider.offsetHeight).toBe(24)
  },
}

/* The person has seen everything: nothing is new and the divider does not show. */
export const NothingNew: Story = {
  name: "Nothing new (does not show)",
  render: () => (
    <div className={surface}>
      <Timeline rows={ROWS} lastSeenAt="2026-12-10T08:30:00-03:00" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("8:00 routine")).toBeVisible()
    await expect(canvas.queryByRole("separator")).toBeNull()
  },
}

const LIST_REPLY = (
  <>
    <p>I found 5 ideas for this week:</p>
    <ol>
      {TOPICS.map(([title, text]) => (
        <li key={title}>
          <b>{title}</b> {text}
        </li>
      ))}
    </ol>
  </>
)

const gapOf = (divider: Element, scroller: Element) =>
  Math.round(
    divider.getBoundingClientRect().top - scroller.getBoundingClientRect().top,
  )

/* Grows the content above the divider, like an image that finishes loading. */
function growAbove(scroller: HTMLElement) {
  const block = document.createElement("div")
  block.style.height = "120px"
  scroller.firstElementChild?.prepend(block)
  return block
}

/* A new block straight in the scrolling box, above the conversation, like the earlier messages notice. */
function insertAbove(scroller: HTMLElement) {
  const block = document.createElement("div")
  block.style.height = "120px"
  scroller.prepend(block)
  return block
}

const frames = () =>
  new Promise((done) =>
    requestAnimationFrame(() => requestAnimationFrame(done)),
  )

const landedDivider = React.createRef<HTMLDivElement>()

/* On open, the divider rests 16px below the top and stays there as content grows, until the person scrolls. The caller's ref keeps the landing. */
export const OpensAtDivider: Story = {
  name: "Conversation opens resting on it",
  render: () => (
    <div className={cn(surface, "h-[360px]")}>
      <ChatScreen
        mobile={false}
        header={
          <AgentHeader
            agent={{ name: "Topic research", hue: "saturn" }}
            title="Ideas of the week"
          />
        }
        composer={
          <SceneLineComposer
            label="Message to Topic research"
            placeholder="Ask Topic research for something…"
          />
        }
      >
        <div
          className="min-h-0 flex-1 overflow-y-auto [overflow-anchor:none]"
          data-testid="scroller"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the scroll box needs the focus to scroll by keyboard.
          tabIndex={0}
          role="log"
          aria-label="Conversation with Topic research"
        >
          <Timeline
            rows={[
              ROWS[0],
              { ...ROWS[1], dim: true },
              ROWS[2],
              { ...ROWS[3], body: LIST_REPLY },
            ]}
            lastSeenAt={LAST_SEEN}
            anchor
            dividerRef={landedDivider}
          />
        </div>
      </ChatScreen>
    </div>
  ),
  play: async ({ canvas }) => {
    const scroller = canvas.getByTestId("scroller")
    const divider = canvas.getByRole("separator", { name: "New messages" })
    await expect(landedDivider.current).toBe(divider)
    await waitFor(() => expect(scroller.scrollTop).toBeGreaterThan(0))
    await waitFor(() => expect(gapOf(divider, scroller)).toBe(16))
    const image = growAbove(scroller)
    await waitFor(() => expect(gapOf(divider, scroller)).toBe(16))
    const notice = insertAbove(scroller)
    await waitFor(() => expect(gapOf(divider, scroller)).toBe(16))
    notice.remove()
    await waitFor(() => expect(gapOf(divider, scroller)).toBe(16))
    scroller.focus()
    await userEvent.keyboard("{ArrowUp}")
    scroller.scrollTop = 0
    const before = gapOf(divider, scroller)
    const late = growAbove(scroller)
    await frames()
    await expect(gapOf(divider, scroller)).toBeGreaterThanOrEqual(before + 120)
    image.remove()
    late.remove()
    scroller.scrollTop += gapOf(divider, scroller) - 16
    await expect(gapOf(divider, scroller)).toBe(16)
    scroller.blur()
  },
}

/* The cut holds for the whole visit: a message that arrives later does not move the divider. */
export const FrozenOnArrival: Story = {
  name: "Stays in place when a new message arrives",
  render: function Render() {
    const [rows, setRows] = React.useState(ROWS)
    const arrive = () =>
      setRows((current) => [
        ...current,
        {
          id: `m${current.length + 1}`,
          kind: "say",
          createdAt: "2026-12-10T09:12:00-03:00",
          text: "One more: the Holiday Kit is back in stock.",
        },
      ])
    return (
      <div className="flex flex-col items-start gap-3">
        <div className={surface}>
          <Timeline rows={rows} lastSeenAt={LAST_SEEN} />
        </div>
        <Button variant="raised" size="compact" onClick={arrive}>
          Add a new message
        </Button>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const divider = canvas.getByRole("separator", { name: "New messages" })
    await userEvent.click(
      canvas.getByRole("button", { name: "Add a new message" }),
    )
    await canvas.findByText("One more: the Holiday Kit is back in stock.")
    await expect(canvas.getAllByRole("separator")).toHaveLength(1)
    await expect(canvas.getByRole("separator")).toBe(divider)
    await expect(divider.nextElementSibling).toHaveTextContent("8:00 routine")
    canvas.getByRole("button", { name: "Add a new message" }).blur()
  },
}

const OWN_AFTER: Row = {
  id: "m2b",
  kind: "me",
  own: true,
  createdAt: "2026-12-10T07:50:00-03:00",
  text: "Did you find anything?",
}

/* The person's own message never starts the new ones, and a cut in a page not loaded does not show. */
export const SkipsOwnAndUnloaded: Story = {
  name: "Skips the person's messages and pages not loaded",
  render: () => (
    <div className="grid gap-4">
      <section
        aria-label="Message from the person after the visit"
        className={surface}
      >
        <Timeline
          rows={[...ROWS.slice(0, 2), OWN_AFTER, ...ROWS.slice(2)]}
          lastSeenAt={LAST_SEEN}
        />
      </section>
      <section aria-label="Cut in a page not loaded" className={surface}>
        <Timeline rows={ROWS.slice(2)} lastSeenAt={LAST_SEEN} hasOlder />
      </section>
    </div>
  ),
  play: async ({ canvas }) => {
    const own = within(
      canvas.getByRole("region", {
        name: "Message from the person after the visit",
      }),
    )
    const divider = own.getByRole("separator", { name: "New messages" })
    const bubble = own.getByText("Did you find anything?")
    await expect(
      bubble.compareDocumentPosition(divider) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
    await expect(divider.nextElementSibling).toHaveTextContent("8:00 routine")
    const unloaded = within(
      canvas.getByRole("region", { name: "Cut in a page not loaded" }),
    )
    await expect(unloaded.getByText("8:00 routine")).toBeVisible()
    await expect(unloaded.queryByRole("separator")).toBeNull()
    await expect(
      findNewMessagesCutoff([OWN_AFTER, ...ROWS.slice(2)], {
        lastSeenAt: LAST_SEEN,
      }),
    ).toBe("m3")
    await expect(
      findNewMessagesCutoff(ROWS.slice(2), {
        lastSeenAt: LAST_SEEN,
        hasOlder: true,
      }),
    ).toBeNull()
  },
}
