import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconBrandInstagram, IconLock } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { ActionApproval } from "./action-approval"
import {
  PendingRequests,
  type PendingRequestsProps,
  type QueueFilter,
  type ReplyAction,
  type ReplyItem,
  type ReplyStatus,
} from "./pending-requests"
import { WorkRow } from "./work-row"

const NOW = new Date(2026, 11, 12, 15, 0)
const ago = (minutes: number) => new Date(NOW.getTime() - minutes * 60_000)
const INSTAGRAM = {
  name: "Instagram",
  icon: IconBrandInstagram,
  directLabel: "Send a DM",
}

const MARI: ReplyItem = {
  id: "mari",
  platform: INSTAGRAM,
  author: "@mari.souza",
  postedAt: ago(12),
  intent: "complaint",
  intentTone: "negative",
  comment: "My kit arrived without the serum.",
  reply:
    "Hi, Mari! We're so sorry. We've messaged you in DMs to send the serum today.",
}

const CAROL: ReplyItem = {
  id: "carol",
  platform: INSTAGRAM,
  author: "@carol.lima",
  postedAt: ago(20),
  intent: "price question",
  comment: "How much is the kit? Does it come with the pouch?",
  reply:
    "Hi, Carol! The Holiday Kit is $189.90 and already comes with the pouch. The link is in the bio.",
}

const BIA: ReplyItem = {
  id: "bia",
  platform: INSTAGRAM,
  author: "@bia.ferraz",
  postedAt: ago(34),
  intent: "product reaction",
  intentTone: "negative",
  comment: "I had an allergic reaction to the serum, my face turned all red.",
}

const JOHN: ReplyItem = {
  id: "john",
  platform: INSTAGRAM,
  author: "@john.peter",
  postedAt: ago(60),
  intent: "question",
  comment: "Do you test on animals?",
  reply: "Hi, John! We don't test on animals, and all Lumi products are vegan.",
}

const FILTERS: QueueFilter[] = [
  { value: "all", label: "All" },
  {
    value: "negative",
    label: "Negative",
    match: (item) => item.intentTone === "negative",
  },
  {
    value: "questions",
    label: "Questions",
    match: (item) => item.intent.startsWith("question"),
  },
  {
    value: "open",
    label: "No answer",
    match: (item) => !item.status || item.status === "suggested",
  },
]

const NEXT: Partial<Record<ReplyAction, ReplyStatus>> = {
  send: "queued",
  skip: "skipped",
  hide: "hidden",
  forward: "forwarded",
  undo: "suggested",
}

const approvable = (item: ReplyItem) =>
  item.reply !== undefined &&
  (!item.status || item.status === "suggested" || item.status === "queued")

/* The app's role: keeps the items and changes the status when the queue asks. */
function Inbox(args: PendingRequestsProps) {
  const [items, setItems] = React.useState(args.items)
  const update = (id: string, patch: Partial<ReplyItem>) =>
    setItems((list) =>
      list.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    )
  const queued = items.filter((item) => item.status === "queued").length
  return (
    <PendingRequests
      {...args}
      items={items}
      approvedCount={
        args.approvedCount === undefined
          ? undefined
          : args.approvedCount + queued
      }
      onAction={(action, item) => {
        args.onAction?.(action, item)
        const status = NEXT[action]
        if (!status) return
        const note =
          action === "forward"
            ? "Julia from customer care was notified"
            : item.note
        update(item.id, { status, note })
      }}
      onReplyChange={(id, reply) => {
        args.onReplyChange?.(id, reply)
        update(id, { reply })
      }}
      onApproveAll={
        args.onApproveAll &&
        ((checked) => {
          args.onApproveAll?.(checked)
          setItems((list) =>
            list.map((item) =>
              approvable(item)
                ? { ...item, status: checked ? "queued" : "suggested" }
                : item,
            ),
          )
        })
      }
    />
  )
}

const meta = {
  title: "AI Chat/Requests/Reply queue",
  component: PendingRequests,
  tags: ["autodocs"],
  args: {
    items: [CAROL],
    now: NOW,
    onAction: fn(),
    onReplyChange: fn(),
    onEditingChange: fn(),
  },
  render: (args) => <Inbox {...args} />,
  decorators: [
    (Story) => (
      <div className="w-[min(744px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PendingRequests>

export default meta
type Story = StoryObj<typeof meta>

const announcer = (root: HTMLElement) =>
  root.querySelector("[data-slot=request-announcer]")

/* The whole queue: filters, J and K between items, Enter sends to the queue and Undo brings back. */
export const Suggested: Story = {
  name: "Suggested",
  args: {
    title: "32 new comments",
    summary: "5 need attention",
    filters: FILTERS,
    items: [MARI, CAROL, BIA, JOHN],
    approvedCount: 12,
    onApproveAll: fn(),
    onSendApproved: fn(),
    onFilterChange: fn(),
  },
  play: async ({ args, canvas, canvasElement }) => {
    const mari = canvas.getByRole("article", {
      name: "@mari.souza, complaint",
    })
    const bia = canvas.getByRole("article", { name: /@bia.ferraz/ })
    await expect(
      within(bia).getByRole("button", { name: "Skip" }),
    ).toBeVisible()
    await expect(within(bia).queryByText(/doesn't suggest replies/)).toBeNull()
    const carol = canvas.getByRole("article", {
      name: "@carol.lima, price question",
    })
    mari.focus()
    await userEvent.keyboard("j")
    await expect(carol).toHaveFocus()
    await userEvent.keyboard("k")
    await expect(mari).toHaveFocus()

    await userEvent.click(canvas.getByRole("radio", { name: "Negative" }))
    await expect(args.onFilterChange).toHaveBeenLastCalledWith("negative")
    await expect(canvas.getAllByRole("article")).toHaveLength(2)
    await userEvent.click(canvas.getByRole("radio", { name: "All" }))
    await expect(canvas.getAllByRole("article")).toHaveLength(4)

    const item = canvas.getByRole("article", {
      name: "@carol.lima, price question",
    })
    item.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onAction).toHaveBeenLastCalledWith(
      "send",
      expect.objectContaining({ id: "carol" }),
    )
    await expect(within(item).getByText("Queued to send")).toBeVisible()
    await expect(announcer(canvasElement)).toHaveTextContent(
      "@carol.lima: queued to send.",
    )
    await expect(item).toHaveFocus()
    await expect(
      canvas.getByRole("button", { name: "Send 13 approved" }),
    ).toBeVisible()

    await userEvent.click(within(item).getByRole("button", { name: "Undo" }))
    await expect(announcer(canvasElement)).toHaveTextContent(
      "@carol.lima went back to the queue.",
    )
    await expect(
      within(item).getByRole("button", { name: "Send" }),
    ).toBeVisible()

    const all = canvas.getByRole("checkbox", {
      name: "Approve all suggested",
    })
    await expect(all).toHaveAttribute("data-variant", "neutral")
    await userEvent.click(all)
    await expect(args.onApproveAll).toHaveBeenLastCalledWith(true)
    await expect(announcer(canvasElement)).toHaveTextContent(
      "3 replies queued to send.",
    )
    await expect(
      canvas.getByRole("button", { name: "Send 15 approved" }),
    ).toBeVisible()
    await userEvent.click(all)
    await expect(args.onApproveAll).toHaveBeenLastCalledWith(false)
    await expect(announcer(canvasElement)).toHaveTextContent(
      "3 comments went back to the queue.",
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Send 12 approved" }),
    )
    await expect(args.onSendApproved).toHaveBeenCalledOnce()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* The app's onKeyDown runs first and does not take the queue's keys: J moves and Enter sends to the queue. */
export const OwnKeyDown: Story = {
  name: "With the app's onKeyDown",
  args: { items: [MARI, CAROL], onKeyDown: fn() },
  play: async ({ args, canvas }) => {
    const mari = canvas.getByRole("article", { name: /@mari.souza/ })
    const carol = canvas.getByRole("article", { name: /@carol.lima/ })
    mari.focus()
    await userEvent.keyboard("j")
    await expect(args.onKeyDown).toHaveBeenCalled()
    await expect(carol).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onAction).toHaveBeenLastCalledWith(
      "send",
      expect.objectContaining({ id: "carol" }),
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Esc closes without saving; E reopens with the keyboard and Save replaces the reply. */
export const Editing: Story = {
  name: "Editing",
  args: { defaultEditing: "carol" },
  play: async ({ args, canvas, canvasElement }) => {
    const field = canvas.getByRole("textbox", {
      name: "Edit reply to @carol.lima",
    })
    await waitFor(() => expect(field).toHaveFocus())
    await expect(field).toHaveValue(CAROL.reply)

    await userEvent.keyboard("{Escape}")
    await expect(args.onEditingChange).toHaveBeenLastCalledWith(null)
    const item = canvas.getByRole("article")
    await waitFor(() => expect(item).toHaveFocus())

    await userEvent.keyboard("e")
    const again = await canvas.findByRole("textbox")
    await userEvent.clear(again)
    await userEvent.type(
      again,
      "Hi, Carol! The Holiday Kit is $189.90, already comes with the pouch and ships at no cost until Dec 20. The link is in the bio.",
    )
    await userEvent.click(canvas.getByRole("button", { name: "Save" }))
    await expect(args.onReplyChange).toHaveBeenLastCalledWith(
      "carol",
      expect.stringContaining("ships at no cost"),
    )
    await expect(announcer(canvasElement)).toHaveTextContent(
      "Reply to @carol.lima saved.",
    )
    await expect(canvas.getByText(/ships at no cost/)).toBeVisible()
    await waitFor(() => expect(item).toHaveFocus())
    await userEvent.keyboard("e")
    const reopened = (await canvas.findByRole("textbox")) as HTMLTextAreaElement
    await expect(reopened.value).toContain("ships at no cost")
  },
}

/* Undo brings the actions back; Enter on the item sends it to the queue again. */
export const Queued: Story = {
  name: "Approved (queued)",
  args: { items: [{ ...JOHN, status: "queued" }] },
  play: async ({ args, canvas }) => {
    const item = canvas.getByRole("article", {
      name: "@john.peter, question, queued to send",
    })
    await expect(within(item).getByText("Queued to send")).toBeVisible()
    await expect(canvas.queryByRole("button", { name: "Send" })).toBeNull()

    await userEvent.click(canvas.getByRole("button", { name: "Undo" }))
    await expect(args.onAction).toHaveBeenLastCalledWith(
      "undo",
      expect.objectContaining({ id: "john" }),
    )
    await expect(canvas.getByRole("button", { name: "Send" })).toBeVisible()
    item.focus()
    await userEvent.keyboard("{Enter}")
    await expect(canvas.getByText("Queued to send")).toBeVisible()
    item.blur()
  },
}

export const Sent: Story = {
  name: "Sent (with link)",
  args: {
    items: [
      {
        ...CAROL,
        status: "sent",
        sentAt: new Date(2026, 11, 12, 14, 41),
        href: "https://www.instagram.com/lumicosmetics/",
      },
    ],
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("article", {
        name: "@carol.lima, price question, replied",
      }),
    ).toBeVisible()
    await expect(canvas.getByText(/Replied at/)).toHaveTextContent(
      "Replied at 14:41",
    )
    const link = canvas.getByRole("link", { name: /View on Instagram/ })
    await expect(link).toHaveAttribute("target", "_blank")
    await expect(canvas.queryByRole("button", { name: "Undo" })).toBeNull()
  },
}

/* A skipped one is dimmed; S on the item skips it again after Undo. */
export const Skipped: Story = {
  name: "Skipped",
  args: {
    items: [
      {
        ...JOHN,
        id: "lu",
        author: "@lu.andrade",
        intent: "compliment",
        comment: "I loved the pouch!",
        reply: "So glad, Lu! It was made just for the holidays.",
        status: "skipped",
      },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("I loved the pouch!")).toHaveClass(
      "text-muted-foreground",
    )
    await userEvent.click(canvas.getByRole("button", { name: "Undo" }))
    const item = canvas.getByRole("article")
    item.focus()
    await userEvent.keyboard("s")
    await expect(canvas.getByText("Skipped, no reply")).toBeVisible()
    await expect(item).toHaveAccessibleName("@lu.andrade, compliment, skipped")
    item.blur()
  },
}

export const Forwarded: Story = {
  name: "Handed over to support",
  args: { items: [MARI] },
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Hand over to support" }),
    )
    await expect(args.onAction).toHaveBeenLastCalledWith(
      "forward",
      expect.objectContaining({ id: "mari" }),
    )
    await expect(
      canvas.getByText(
        "Handed over to support: Julia from customer care was notified",
      ),
    ).toBeVisible()
    await expect(announcer(canvasElement)).toHaveTextContent(
      "handed over to support: Julia from customer care was notified.",
    )
    await expect(canvas.queryByText(/We're so sorry/)).toBeNull()
    await expect(canvas.getByRole("button", { name: "Undo" })).toBeVisible()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Hide marks the comment to disappear when the queue is sent; Undo brings it back. */
export const Hidden: Story = {
  name: "Hidden",
  args: { items: [JOHN] },
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Hide" }))
    await expect(args.onAction).toHaveBeenLastCalledWith(
      "hide",
      expect.objectContaining({ id: "john" }),
    )
    await expect(
      canvas.getByText("Will be hidden when the queue is sent"),
    ).toBeVisible()
    await expect(announcer(canvasElement)).toHaveTextContent(
      "@john.peter: will be hidden when the queue is sent.",
    )
    await expect(canvas.getByRole("button", { name: "Undo" })).toBeVisible()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* With an autonomy that cannot send, Enter on the item sends nothing; S still skips. */
export const NoSendAutonomy: Story = {
  name: "Autonomy without sending",
  args: {
    items: [{ ...CAROL, actions: ["edit", "skip", "hide", "forward"] }],
  },
  play: async ({ args, canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Send" })).toBeNull()
    const item = canvas.getByRole("article")
    item.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onAction).not.toHaveBeenCalled()
    await expect(canvas.queryByText("Queued to send")).toBeNull()
    await userEvent.keyboard("s")
    await expect(args.onAction).toHaveBeenLastCalledWith(
      "skip",
      expect.objectContaining({ id: "carol" }),
    )
    await expect(canvas.getByText("Skipped, no reply")).toBeVisible()
    item.blur()
  },
}

export const Failed: Story = {
  name: "Failed to send",
  args: {
    items: [
      {
        ...JOHN,
        id: "tati",
        author: "@tati.gomes",
        postedAt: ago(180),
        comment: "Is it in the Pinheiros store?",
        reply: "Hi, Tati! It is, and you can pick it up the same day.",
        status: "failed",
        note: "the comment was deleted.",
      },
    ],
  },
  play: async ({ args, canvas }) => {
    await expect(
      within(canvas.getByRole("article")).getByRole("status"),
    ).toHaveTextContent("Couldn't send: the comment was deleted.")
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }))
    await expect(args.onAction).toHaveBeenLastCalledWith(
      "retry",
      expect.objectContaining({ id: "tati" }),
    )
    await expect(
      canvas.getByRole("button", { name: "Send a DM" }),
    ).toBeVisible()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Without a suggestion, only someone from the team replies, and Cancel returns focus to the item. */
export const Sensitive: Story = {
  name: "Sensitive (needs a person)",
  args: {
    items: [{ ...BIA, actions: ["forward", "edit"] }],
    sensitiveHint:
      "Community manager doesn't suggest replies about health, threats or personal data.",
  },
  play: async ({ canvas }) => {
    const item = canvas.getByRole("article", {
      name: "@bia.ferraz, product reaction, needs a person",
    })
    await expect(within(item).getByText("Needs a person")).toBeVisible()
    await expect(canvas.queryByRole("button", { name: "Send" })).toBeNull()
    await expect(canvas.queryByRole("button", { name: "Skip" })).toBeNull()

    await userEvent.click(canvas.getByRole("button", { name: "Write a reply" }))
    const field = canvas.getByRole("textbox", {
      name: "Write reply to @bia.ferraz",
    })
    await waitFor(() => expect(field).toHaveFocus())
    await expect(canvas.getByRole("button", { name: "Save" })).toBeDisabled()
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }))
    await waitFor(() => expect(item).toHaveFocus())
    await expect(
      canvas.getByText(
        "Community manager doesn't suggest replies about health, threats or personal data.",
      ),
    ).toBeVisible()
    item.blur()
  },
}

const batchApproved = fn()

/* The batch send: the app asks to approve the batch once, replies per item, and the screen reader hears the summary by status. */
function BatchInbox(args: PendingRequestsProps) {
  const [items, setItems] = React.useState(args.items)
  const [asking, setAsking] = React.useState<"pending" | "approved">()
  const approved = React.useRef<() => void>(undefined)
  const settle = (next: (item: ReplyItem) => Partial<ReplyItem>) =>
    new Promise<void>((resolve) =>
      window.setTimeout(() => {
        setItems((list) => list.map((item) => ({ ...item, ...next(item) })))
        resolve()
      }, 300),
    )
  const asked = () =>
    new Promise<void>((resolve) => {
      approved.current = resolve
      setAsking("pending")
    })
  return (
    <div className="grid gap-3">
      <PendingRequests
        {...args}
        items={items}
        onSendApproved={async () => {
          args.onSendApproved?.()
          await asked()
          return settle((item) => {
            if (item.status !== "queued") return {}
            return item.id === "mari"
              ? { status: "failed", note: "the comment was deleted." }
              : { status: "sent", sentAt: new Date(2026, 11, 12, 14, 41) }
          })
        }}
        onAction={(action, item) => {
          args.onAction?.(action, item)
          if (action !== "retry") return undefined
          return settle((other) =>
            other.id === item.id ? { status: "sent", sentAt: NOW } : {},
          )
        }}
      />
      {asking && (
        <ActionApproval
          summary="Reply to 2 comments on Instagram"
          title="Reply to 2 comments on Instagram"
          approveLabel="Reply to 2 comments"
          denyLabel="Don't reply"
          status={asking}
          resolution={
            <WorkRow
              icon={IconLock}
              verb="Approved by you: reply to 2 comments"
            />
          }
          onApprove={() => {
            batchApproved()
            setAsking("approved")
            approved.current?.()
          }}
        />
      )}
    </div>
  )
}

/* One sent and one failed in the same batch; Try again returns focus to the item. */
export const SendBatch: Story = {
  name: "Batch send (sent and failed)",
  args: {
    title: "32 new comments",
    items: [
      { ...MARI, status: "queued" },
      { ...CAROL, status: "queued" },
    ],
    onSendApproved: fn(),
  },
  render: (args) => <BatchInbox {...args} />,
  play: async ({ args, canvas, canvasElement }) => {
    batchApproved.mockClear()
    const send = canvas.getByRole("button", { name: "Send 2 approved" })
    await userEvent.click(send)
    await expect(args.onSendApproved).toHaveBeenCalledOnce()
    const approve = await canvas.findByRole("button", {
      name: "Reply to 2 comments",
    })
    await expect(canvas.queryByText(/Replied/)).toBeNull()
    await userEvent.click(approve)
    await expect(batchApproved).toHaveBeenCalledOnce()
    await waitFor(() =>
      expect(announcer(canvasElement)).toHaveTextContent(
        "1 reply was not sent, 1 reply sent.",
      ),
    )
    await expect(batchApproved).toHaveBeenCalledOnce()
    const sent = canvas.getByRole("button", {
      name: "Nothing approved to send",
    })
    await expect(sent).toHaveAttribute("aria-disabled", "true")
    await expect(
      canvas.getByText("Approved by you: reply to 2 comments"),
    ).toBeVisible()

    const mari = canvas.getByRole("article", { name: /@mari.souza/ })
    await userEvent.click(
      within(mari).getByRole("button", { name: "Try again" }),
    )
    await expect(args.onAction).toHaveBeenLastCalledWith(
      "retry",
      expect.objectContaining({ id: "mari" }),
    )
    await waitFor(() =>
      expect(announcer(canvasElement)).toHaveTextContent(
        "@mari.souza: replied.",
      ),
    )
    await waitFor(() => expect(mari).toHaveFocus())
    mari.blur()
  },
}

const within360 = (inner: Element, outer: Element) => {
  const a = inner.getBoundingClientRect()
  const b = outer.getBoundingClientRect()
  return a.left >= b.left && a.right <= b.right
}

/* On a 360px screen the filters move to their own row and the tags wrap without cutting the author. */
export const Narrow: Story = {
  name: "Mobile (360px)",
  args: {
    title: "32 new comments",
    summary: "5 need attention",
    filters: FILTERS,
    items: [BIA],
  },
  decorators: [
    (Story) => (
      <div className="w-[328px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const card = canvasElement.querySelector("[data-slot=chat-card]") as Element
    const group = canvas.getByRole("radiogroup", { name: "Filter" })
    await expect(within360(group.parentElement as Element, card)).toBe(true)
    await expect(
      canvas.getByText("32 new comments").getBoundingClientRect().width,
    ).toBeGreaterThan(100)
    await expect(
      canvas.getByText("@bia.ferraz").getBoundingClientRect().width,
    ).toBeGreaterThan(40)
    await expect(within360(canvas.getByText("Needs a person"), card)).toBe(true)
    await userEvent.click(canvas.getByRole("radio", { name: "No answer" }))
    await expect(canvas.getByRole("radio", { name: "No answer" })).toBeChecked()
    await userEvent.click(canvas.getByRole("radio", { name: "All" }))
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}
