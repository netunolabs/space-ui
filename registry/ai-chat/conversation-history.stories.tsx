import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconDotsVertical, IconMessagePlus } from "@tabler/icons-react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { AgentHeader } from "./agent-header"
import {
  ConversationHistory,
  type ConversationHistoryProps,
  type ConversationSummary,
  groupConversations,
} from "./conversation-history"
import { IconAction } from "./icon-action"

const NOW = "2026-12-10T15:00:00-03:00"

const CONVERSATIONS: ConversationSummary[] = [
  {
    id: "captions",
    title: "Holiday captions",
    updatedAt: "2026-12-10T14:32:00-03:00",
  },
  {
    id: "giveaway",
    title: "Giveaway replies",
    updatedAt: "2026-12-10T09:15:00-03:00",
  },
  {
    id: "complaint",
    title: "Reply to the delivery complaint",
    updatedAt: "2026-12-09T18:40:00-03:00",
    attention: "Waiting for your approval",
  },
  {
    id: "photos",
    title: "Holiday Kit photos",
    updatedAt: "2026-12-08T11:20:00-03:00",
  },
  {
    id: "calendar",
    title: "December calendar",
    updatedAt: "2026-12-02T10:00:00-03:00",
  },
  {
    id: "black-friday",
    title: "Black Friday: replies",
    updatedAt: "2026-11-27T16:00:00-03:00",
  },
  {
    id: "october",
    title: "October report",
    updatedAt: "2026-11-03T09:00:00-03:00",
  },
]

const onSelect = fn()
const onNewConversation = fn()

type PaneProps = Partial<ConversationHistoryProps> & { height: number }

/* The top of the chat, with history between "New conversation" and "More options". The half pixel in
   alignOffset settles the popover rounding with the inset. */
function Pane({ height, ...props }: PaneProps) {
  return (
    <div
      className="relative w-[344px] rounded-xl bg-background ring-1 ring-border"
      style={{ height }}
    >
      <div className="flex h-12 items-center justify-end pr-[11.5px] pl-4">
        <IconAction
          label="New conversation"
          icon={IconMessagePlus}
          side="bottom"
        />
        <ConversationHistory
          conversations={CONVERSATIONS}
          agentName="Community manager"
          now={NOW}
          defaultOpen
          alignOffset={-27.5}
          onSelect={onSelect}
          onNewConversation={onNewConversation}
          {...props}
        />
        <IconAction
          label="More options"
          icon={IconDotsVertical}
          side="bottom"
          iconClassName="size-3.5"
        />
      </div>
    </div>
  )
}

const options = () => screen.queryAllByRole("option")
const panel = () =>
  within(screen.getByRole("dialog", { name: "Past conversations" }))
const search = () =>
  screen.getByRole("combobox", { name: "Search conversations" })

/* Open from the start, the menu does not pull focus: the person clicks on the search. */
async function enter() {
  await waitFor(() => expect(screen.getByRole("listbox")).toBeVisible())
  await userEvent.click(search())
}

const meta = {
  title: "AI Chat/Screen/Past conversations",
  component: ConversationHistory,
  tags: ["autodocs"],
  args: { conversations: CONVERSATIONS, now: NOW },
} satisfies Meta<typeof ConversationHistory>

export default meta
type Story = StoryObj<typeof meta>

/* The groups go from Today to month; arrows move and Enter opens the conversation, closing the menu. */
export const List: Story = {
  name: "List with conversations",
  render: () => <Pane height={460} />,
  play: async () => {
    await enter()
    await expect(
      screen.getByRole("listbox", {
        name: "Conversations with Community manager",
      }),
    ).toBeVisible()
    const labels = ["Today", "Yesterday", "This week", "Last week", "November"]
    for (const label of labels)
      await expect(screen.getByText(label)).toBeInTheDocument()
    await expect(options()).toHaveLength(7)
    for (const when of ["14:32", "18:40", "Tue", "Dec 2", "Nov 27"])
      await expect(screen.getByText(when)).toBeInTheDocument()
    const odd = groupConversations(
      [
        { id: "broken", title: "No date", updatedAt: "not a date" },
        { id: "day", title: "Day only", updatedAt: "2026-12-10" },
      ],
      NOW,
    )
    await expect(odd.map((group) => group.label)).toEqual(["Today", "No date"])
    await expect(odd[0]?.items[0]).toMatchObject({ when: "" })
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    await expect(options()[1]).toHaveAttribute("data-highlighted")
    await userEvent.keyboard("{Enter}")
    await expect(onSelect).toHaveBeenCalledWith("giveaway")
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    const trigger = screen.getByRole("button", { name: "Past conversations" })
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    await waitFor(() => expect(search()).toHaveFocus())
  },
}

/* Typing filters regardless of accents and case; groups without a match disappear and the first result is highlighted. */
export const Searching: Story = {
  name: "Searching",
  render: () => <Pane height={240} currentId="captions" />,
  play: async () => {
    await enter()
    await userEvent.type(search(), "complaint")
    await waitFor(() => expect(options()).toHaveLength(1))
    await userEvent.clear(search())
    await userEvent.type(search(), "holiday")
    await waitFor(() => expect(options()).toHaveLength(2))
    await expect(options()[0]).toHaveAccessibleName(/^Holiday captions/)
    await expect(options()[0]).toHaveAttribute("data-highlighted")
    await expect(screen.getByText("Yesterday")).not.toBeVisible()
    await expect(screen.getByText("This week")).toBeVisible()
  },
}

/* Esc clears the search before closing; with no match, the message takes its place and Tab reaches "New conversation". */
export const NothingFound: Story = {
  name: "Nothing found",
  render: () => <Pane height={200} currentId="captions" />,
  play: async () => {
    await enter()
    await userEvent.type(search(), "giveaway")
    await waitFor(() => expect(options()).toHaveLength(1))
    await userEvent.keyboard("{Escape}")
    await expect(search()).toHaveValue("")
    await expect(screen.getByRole("listbox")).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    const trigger = screen.getByRole("button", { name: "Past conversations" })
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    await waitFor(() => expect(search()).toHaveFocus())
    await userEvent.type(search(), "summer sale")
    await expect(
      await screen.findByText("No conversation with that name"),
    ).toBeVisible()
    await expect(options()).toHaveLength(0)
    await userEvent.tab()
    await expect(
      panel().getByRole("button", { name: "New conversation" }),
    ).toHaveFocus()
    await userEvent.tab({ shift: true })
    await expect(search()).toHaveFocus()
  },
}

/* The amber dot is only color; what is missing comes as the row description and in the hint when it is highlighted. */
export const Pending: Story = {
  name: "Conversation with a pending request (amber dot)",
  render: () => (
    <Pane
      height={300}
      currentId="captions"
      conversations={CONVERSATIONS.filter((c) =>
        ["captions", "complaint", "photos"].includes(c.id),
      )}
    />
  ),
  play: async () => {
    await enter()
    const pending = screen.getByRole("option", {
      name: /^Reply to the delivery complaint/,
    })
    await expect(pending).toHaveAccessibleDescription(
      "Waiting for your approval",
    )
    await expect(
      pending.querySelector("[data-slot=status-dot][data-tone=warning]"),
    ).not.toBeNull()
    const tip = screen.getByText("Waiting for your approval")
    await expect(tip).not.toBeVisible()
    await userEvent.type(search(), "delivery")
    await waitFor(() => expect(options()).toHaveLength(1))
    await expect(pending).toHaveAttribute("data-highlighted")
    await expect(tip).toBeVisible()
    const list = screen.getByRole("listbox").getBoundingClientRect()
    await expect(tip.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      list.bottom + 1,
    )
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(options()).toHaveLength(3))
    await expect(pending).toHaveAttribute("data-highlighted")
    await expect(tip).toBeVisible()
  },
}

/* The open conversation is marked and lights up when highlighted; Esc closes and returns focus, and "New conversation" also closes. */
export const Current: Story = {
  name: "Current conversation marked",
  render: () => <Pane height={460} currentId="captions" />,
  play: async () => {
    const current = screen.getByRole("option", { name: /^Holiday captions/ })
    await expect(current).toHaveAttribute("aria-current", "true")
    const resting = getComputedStyle(current).backgroundColor
    await expect(
      options().filter((o) => o.hasAttribute("aria-current")),
    ).toHaveLength(1)
    await enter()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    const trigger = screen.getByRole("button", { name: "Past conversations" })
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    await waitFor(() => expect(search()).toHaveFocus())
    await userEvent.keyboard("{ArrowDown}")
    const reopened = screen.getByRole("option", { name: /^Holiday captions/ })
    await expect(reopened).toHaveAttribute("data-highlighted")
    await waitFor(() =>
      expect(getComputedStyle(reopened).backgroundColor).not.toBe(resting),
    )
    await userEvent.tab()
    await userEvent.keyboard("{Enter}")
    await expect(onNewConversation).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    await userEvent.click(trigger)
    await waitFor(() => expect(search()).toHaveFocus())
  },
}

const onOpenHistory = fn()

/* Inside a `section`, the `header` does not become a banner: there are two tops on the same page. */
function HeaderFrame({ folded }: { folded: boolean }) {
  return (
    <section
      aria-label={folded ? "Narrow top" : "Wide top"}
      className={`max-w-full overflow-hidden rounded-xl bg-background ring-1 ring-border ${folded ? "w-[360px]" : "w-[560px]"}`}
    >
      <AgentHeader
        agent={{ name: "Community manager", hue: "uranus" }}
        title="Holiday captions"
        folded={folded}
        onNewConversation={onNewConversation}
        onOpenHistory={onOpenHistory}
        history={
          <ConversationHistory
            conversations={CONVERSATIONS}
            currentId="captions"
            agentName="Community manager"
            now={NOW}
            onSelect={onSelect}
            onNewConversation={onNewConversation}
          />
        }
      />
    </section>
  )
}

const actionNames = (header: HTMLElement) =>
  within(header)
    .getAllByRole("button")
    .map((button) => button.getAttribute("aria-label"))
    .filter(Boolean)

/* In the `AgentHeader` `history` slot, history takes the place of the button; when folded, it sits next to the ⋯. */
export const InAgentHeader: Story = {
  name: "At the top of the chat",
  render: () => (
    <div className="grid max-w-[calc(100vw-2rem)] gap-4">
      <HeaderFrame folded={false} />
      <HeaderFrame folded />
    </div>
  ),
  play: async ({ canvasElement }) => {
    onOpenHistory.mockClear()
    const [wide, narrow] = Array.from(
      canvasElement.querySelectorAll<HTMLElement>('[data-slot="agent-header"]'),
    )
    await expect(actionNames(wide).slice(-3)).toEqual([
      "New conversation",
      "Past conversations",
      "More options",
    ])
    const trigger = within(wide).getByRole("button", {
      name: "Past conversations",
    })
    await userEvent.click(trigger)
    await waitFor(() => expect(search()).toHaveFocus())
    await expect(
      document.querySelector('[data-slot="conversation-history"]'),
    ).toBeInTheDocument()
    await expect(onOpenHistory).not.toHaveBeenCalled()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull())
    await expect(trigger).toHaveFocus()
    await expect(actionNames(narrow).slice(-2)).toEqual([
      "Past conversations",
      "More options",
    ])
    await userEvent.click(
      within(narrow).getByRole("button", { name: "More options" }),
    )
    const menu = await screen.findByRole("menu")
    await waitFor(() =>
      expect(
        within(menu).getByRole("menuitem", { name: "New conversation" }),
      ).toBeVisible(),
    )
    await expect(
      within(menu).queryByRole("menuitem", { name: "Past conversations" }),
    ).toBeNull()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await userEvent.click(trigger)
    await waitFor(() => expect(search()).toHaveFocus())
  },
}

/* Open from the start without `now`: the HTML is from 23:59:59 and hydration comes after midnight; the list only renders on the client. */
export const Hydrated: Story = {
  name: "Open, hydrated after midnight",
  render: () => <div data-testid="ssr" />,
  play: async ({ canvas }) => {
    const realNow = Date.now
    const offset = new Date("2026-12-10T23:59:59-03:00").getTime() - realNow()
    let shift = 0
    Date.now = () => realNow() + offset + shift
    const tree = (
      <ConversationHistory
        defaultOpen
        conversations={[
          { ...CONVERSATIONS[0], updatedAt: "2026-12-10T23:00:00-03:00" },
        ]}
      />
    )
    const host = canvas.getByTestId("ssr")
    host.innerHTML = renderToString(tree)
    shift = 2_000
    const errors: unknown[] = []
    const root = hydrateRoot(host, tree, {
      onRecoverableError: (error) => errors.push(error),
    })
    try {
      await waitFor(() =>
        expect(host).toHaveTextContent("YesterdayHoliday captions23:00"),
      )
      await expect(errors).toEqual([])
    } finally {
      Date.now = realNow
      root.unmount()
    }
  },
}
