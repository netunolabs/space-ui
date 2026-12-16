import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import { AgentMessage } from "./agent-message"
import type { MediaItem } from "./image-viewer"
import { MentionPill } from "./mention-pill"
import {
  type FileAttachment,
  MessageAttachments,
  type MessageAttachmentsProps,
} from "./message-attachments"
import { VersionSwitcher } from "./message-versions"
import {
  type Delivery,
  UserMessage,
  UserMessageActions,
  type UserMessageActionsProps,
  type UserMessageProps,
} from "./user-message"

const meta = {
  title: "AI Chat/Messages/User message",
  component: UserMessage,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof UserMessage>

export default meta
type Story = StoryObj<typeof meta>

const NOW = "2026-12-10T14:40:00-03:00"
const SENT = "2026-12-10T14:31:00-03:00"
const SHORT = "Can you schedule the carousel for Friday at 18:00?"
const REQUEST =
  "Create 3 options for the @lumicosmetics Holiday Kit carousel caption, warm tone, up to 150 characters, with #holidaygift."
const FREIGHT = "Include free shipping over $150.00 in all three."
const BRIEFING = `Briefing: Holiday 2026 campaign, Lumi Cosmetics

Goal
Sell 1,200 Holiday Kits between December 1 and 24.
Revenue goal: $178,800.00.

Product
Lumi Holiday Kit: face serum, moisturizer and embroidered pouch.
Price: $149.00. Free shipping over $150.00 until 12/20.
Gift for the first 500 purchases: mini lip balm with SPF.

Audience
Women aged 25 to 44, state capitals in the Southeast and South.
People who bought from Lumi in the last 12 months.
People who follow skincare and gift profiles.

Tone
Light and welcoming, without too many emojis.
Talk about care and gifts, not discounts.
Avoid “unmissable” and “hurry”.

Channels
Instagram: feed, Reels and stories.
Meta Ads: conversion campaign with catalog.
TikTok: two unboxing videos with creators.

Calendar
Dec 1 – 7: warm-up and behind the scenes of production.
Dec 8 – 15: kit launch and testimonials.
Dec 16 – 20: free shipping and delivery times.
Dec 21 – 24: last call and in-store pickup.

Budget
Meta Ads: $12,000.00 for the month.
TikTok: $3,500.00 for the creators.
Reserve: $1,500.00 to boost what works.

Assets
3 carousels, 6 Reels, 12 stories and 4 ads.
Kit photos in the Holiday 2026 folder of the brand library.
Everything goes through Marina before publishing.`

const edit = fn()
const retrySend = fn()

function Actions(props: Partial<UserMessageActionsProps> & { text: string }) {
  return (
    <UserMessageActions
      time={SENT}
      now={NOW}
      onEdit={edit}
      link="https://example.com/c/holiday-kit#m-41"
      onQuote={() => {}}
      plainText={props.text}
      {...props}
    />
  )
}

const [canyon, , , , , , , arch] = sampleImages

const photos: MediaItem[] = [
  { ...canyon, name: "holiday-kit-1.jpg", width: 560, height: 384 },
  { ...arch, name: "holiday-kit-2.jpg", width: 560, height: 435 },
]

const briefing: FileAttachment = {
  name: "holiday-2026-briefing.pdf",
  size: Math.round(2.4 * 1024 * 1024),
  type: "application/pdf",
}

function Attachments(props: Pick<MessageAttachmentsProps, "media" | "files">) {
  return <MessageAttachments from="person" {...props} />
}

const bubbleOf = (text: HTMLElement) =>
  text.closest("[data-slot=long-message]")?.firstElementChild as HTMLElement

const barOf = (root: HTMLElement) =>
  root.querySelector("[data-slot=message-actions]") as HTMLElement

/* Gray bubble on the right, with no avatar or name; the actions show on focus or hover. */
export const Short: Story = {
  name: "Short",
  render: () => <UserMessage text={SHORT} actions={<Actions text={SHORT} />} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("heading", { level: 4, name: "You said" }),
    ).toHaveClass("sr-only")
    const bubble = bubbleOf(canvas.getByText(SHORT))
    const style = getComputedStyle(bubble)
    await expect(style.borderTopLeftRadius).toBe("14px")
    await expect(style.paddingLeft).toBe("14px")
    await expect(style.paddingTop).toBe("10px")
    await expect(bubble.getBoundingClientRect().right).toBe(
      canvasElement.querySelector("article")?.getBoundingClientRect().right,
    )
    const bar = barOf(canvasElement)
    await expect(getComputedStyle(bar).opacity).toBe("0")
    await userEvent.tab()
    await waitFor(() => expect(getComputedStyle(bar).opacity).toBe("1"))
    await userEvent.tab({ shift: true })
  },
}

/* Over 15 lines: it folds with a faded end and "Show more" on the right. */
export const Long: Story = {
  name: "Long, folded with “Show more”",
  render: () => (
    <UserMessage text={BRIEFING} actions={<Actions text={BRIEFING} />} />
  ),
  play: async ({ canvas }) => {
    const more = canvas.getByRole("button", { name: "Show more" })
    await expect(more).toHaveAttribute("aria-expanded", "false")
    const body = canvas.getByText(/Briefing: Holiday/)
    await expect(body.getBoundingClientRect().height).toBe(15 * 22)
    await expect(body).toHaveTextContent("Everything goes through Marina")
    await userEvent.click(more)
    await expect(more).toHaveAccessibleName("Show less")
    await expect(body.getBoundingClientRect().height).toBeGreaterThan(15 * 22)
    await userEvent.click(more)
    await expect(more).toHaveAttribute("aria-expanded", "false")
  },
}

/* The message zeroes the MessageAttachments margin: only its own 8px sit between bubble and attachments. */
export const WithAttachments: Story = {
  name: "With attachments",
  render: () => (
    <UserMessage
      text={REQUEST}
      attachments={<Attachments media={photos} />}
      actions={<Actions text={REQUEST} />}
    />
  ),
  play: async ({ canvas }) => {
    const photo = canvas.getByRole("button", { name: "holiday-kit-2.jpg" })
    const bubble = bubbleOf(canvas.getByText(REQUEST))
    await expect(photo.getBoundingClientRect().top).toBe(
      bubble.getBoundingClientRect().bottom + 8,
    )
    await expect(photo.getBoundingClientRect().right).toBe(
      bubble.getBoundingClientRect().right,
    )
  },
}

/* Without text, the bubble says "You sent attachments" in gray. */
export const OnlyAttachments: Story = {
  name: "Attachments only (“You sent attachments”)",
  render: () => (
    <UserMessage
      attachments={
        <Attachments media={photos.slice(0, 1)} files={[briefing]} />
      }
      actions={<Actions text="" />}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("You sent attachments")).toHaveClass(
      "text-muted-foreground",
    )
    await expect(
      canvas.getByRole("button", { name: "holiday-kit-1.jpg" }),
    ).toBeVisible()
    await expect(
      canvas.getByText("holiday-2026-briefing.pdf · 2.4 MB"),
    ).toBeVisible()
  },
}

/* Sent while the agent works: the 12px line above the bubble says it joined. */
export const SentDuringWork: Story = {
  name: "Sent during the agent's work",
  render: () => (
    <UserMessage
      text={FREIGHT}
      workStatus="sent"
      actions={<Actions text={FREIGHT} />}
    />
  ),
  play: async ({ canvas }) => {
    const label = canvas.getByText("Sent during the work")
    const bubble = bubbleOf(canvas.getByText(FREIGHT))
    await expect(label.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      bubble.getBoundingClientRect().top - 4,
    )
  },
}

/* While the agent has not picked it up, the line shines. */
export const Joining: Story = {
  name: "Joining the work",
  render: () => (
    <UserMessage
      text={FREIGHT}
      workStatus="joining"
      actions={<Actions text={FREIGHT} />}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Joining the work…")).toHaveAttribute(
      "data-active",
    )
  },
}

export const Rejected: Story = {
  name: "Didn't join the work",
  render: () => (
    <UserMessage
      text={FREIGHT}
      workStatus="rejected"
      actions={<Actions text={FREIGHT} />}
    />
  ),
  play: async ({ canvasElement }) => {
    const label = canvasElement.querySelector(
      "[data-slot=user-message-work]",
    ) as HTMLElement
    await expect(label).toHaveTextContent("Didn't join the work")
    await expect(label).toHaveClass("text-status-danger-text")
    await expect(label).toHaveAttribute("aria-live", "polite")
  },
}

/* It shows at once; it only fades to 60% if sending takes over 1 s, and it has no actions yet. */
export const Sending: Story = {
  name: "Sending (optimistic)",
  render: () => (
    <UserMessage
      text={FREIGHT}
      delivery="sending"
      actions={<Actions text={FREIGHT} />}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const bubble = bubbleOf(canvas.getByText(FREIGHT))
    await expect(getComputedStyle(bubble).opacity).toBe("1")
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(canvas.queryByText("Sending")).toBeNull()
    const slot = canvasElement.querySelector("article > div > :last-child")
    await expect(slot).toHaveAttribute("aria-hidden", "true")
    await expect(slot?.getBoundingClientRect().height).toBe(24)
    await waitFor(() => expect(getComputedStyle(bubble).opacity).toBe("0.6"), {
      timeout: 2000,
    })
    await expect(canvas.getByText("Sending")).toHaveClass("sr-only")
    await expect(
      canvas.getByText("Sending").closest("[aria-live=polite]"),
    ).toBeTruthy()
  },
}

/* The failure sits under the bubble, in red, with "Try again". */
export const Failed: Story = {
  name: "Not sent",
  render: () => (
    <UserMessage text={FREIGHT} delivery="failed" onRetrySend={retrySend} />
  ),
  play: async ({ canvas }) => {
    retrySend.mockClear()
    const note = canvas.getByText(/Not sent/)
    await expect(note).toHaveClass("text-status-danger-text")
    await expect(note.closest("[aria-live=polite]")).toBeTruthy()
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }))
    await expect(retrySend).toHaveBeenCalledOnce()
  },
}

function RetryingMessage() {
  const attempts = React.useRef(0)
  const [delivery, setDelivery] = React.useState<Delivery>("failed")
  const retry = () => {
    attempts.current += 1
    const outcome = attempts.current === 1 ? "failed" : "sent"
    setDelivery("sending")
    window.setTimeout(() => setDelivery(outcome), 150)
  }
  return (
    <UserMessage
      text={FREIGHT}
      delivery={delivery}
      onRetrySend={retry}
      actions={<Actions text={FREIGHT} />}
    />
  )
}

/* "Try again" goes away on resend: focus stays on the message and returns to the button if it fails again. */
export const RetryKeepsFocus: Story = {
  name: "Try again without losing focus",
  render: () => <RetryingMessage />,
  play: async ({ canvas, canvasElement }) => {
    const article = canvasElement.querySelector<HTMLElement>(
      "[data-slot=user-message]",
    )
    canvas.getByRole("button", { name: "Try again" }).focus()
    await userEvent.keyboard("{Enter}")
    await expect(article).toHaveFocus()
    const again = await canvas.findByRole("button", { name: "Try again" })
    await waitFor(() => expect(again).toHaveFocus())
    await userEvent.keyboard("{Enter}")
    await expect(article).toHaveFocus()
    await waitFor(() =>
      expect(article).toHaveAttribute("data-delivery", "sent"),
    )
    await expect(article).toHaveFocus()
    article?.blur()
    await expect(article).not.toHaveAttribute("tabindex")
  },
}

/* Queued, the bubble fades and the bar's space is kept: when it goes out, the conversation doesn't jump. */
export const Queued: Story = {
  name: "Queued (offline)",
  render: () => (
    <UserMessage
      text={FREIGHT}
      delivery="queued"
      actions={<Actions text={FREIGHT} />}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      getComputedStyle(bubbleOf(canvas.getByText(FREIGHT))).opacity,
    ).toBe("0.6")
    const note = canvas.getByText(
      "Queued · goes out when the connection is back",
    )
    await expect(note).toBeVisible()
    await expect(canvas.queryByRole("button")).toBeNull()
    const slot = canvasElement.querySelector("article > div > :last-child")
    await expect(slot).toHaveAttribute("aria-hidden", "true")
    await expect(slot?.getBoundingClientRect().height).toBe(24)
  },
}

/* The time comes first; each button's tooltip opens below. */
export const HoverWithActions: Story = {
  name: "Hover with actions",
  decorators: [
    (Story) => (
      <div className="pb-10">
        <Story />
      </div>
    ),
  ],
  render: () => <UserMessage text={SHORT} actions={<Actions text={SHORT} />} />,
  play: async ({ canvas }) => {
    edit.mockClear()
    await userEvent.tab()
    await userEvent.tab()
    await expect(canvas.getByRole("button", { name: "Edit" })).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(edit).toHaveBeenCalledOnce()
    await userEvent.tab({ shift: true })
    const tip = await screen.findByRole("tooltip", { name: "Copy" })
    await waitFor(() => expect(tip).toBeVisible())
  },
}

/* In a narrow column the bubble takes the full width and, on touch, the actions stay visible. */
export const Mobile: Story = {
  name: "On a phone (360px)",
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <UserMessage
      text={REQUEST}
      attachments={<Attachments media={photos} />}
      actions={<Actions text={REQUEST} touch />}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const bubble = bubbleOf(canvas.getByText(REQUEST))
    await expect(bubble.getBoundingClientRect().width).toBe(360)
    const bar = barOf(canvasElement)
    await expect(getComputedStyle(bar).opacity).toBe("1")
    await expect(
      canvas.getByRole("button", { name: "Edit" }).getBoundingClientRect()
        .width,
    ).toBe(40)
  },
}

const EDITED = REQUEST.replace("warm tone", "playful tone")

const THREAD = [
  {
    text: REQUEST,
    reply:
      "I made three options in a light tone. The first leans on the gift, the second on shipping and the third on urgency.",
  },
  {
    text: EDITED,
    reply:
      "I made three options in a fun tone. The first plays with gift indecision, the second with shipping and the third with the deadline.",
  },
]

/* Each version of the question carries its answer: switching versions switches everything below. */
function EditedThread() {
  const [version, setVersion] = React.useState(1)
  const { text, reply } = THREAD[version]
  return (
    <div className="flex flex-col gap-5">
      <UserMessage
        text={text}
        versions={
          <VersionSwitcher
            value={version}
            count={THREAD.length}
            onValueChange={setVersion}
          />
        }
        actions={<Actions text={text} reveal="always" />}
      />
      <AgentMessage agentName="Community manager">
        <p>{reply}</p>
      </AgentMessage>
    </div>
  )
}

/* Edited: the ‹ 2/2 › switcher sits above the bubble, and Alt + ← → also switches with focus on the message. */
export const EditedVersions: Story = {
  name: "Edited, with versions ‹ 2/2 ›",
  render: () => <EditedThread />,
  play: async ({ canvas, canvasElement }) => {
    const switcher = canvasElement.querySelector(
      "[data-slot=version-switcher]",
    ) as HTMLElement
    await expect(switcher).toHaveTextContent("2/2")
    const bubble = bubbleOf(canvas.getByText(EDITED))
    await expect(switcher.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      bubble.getBoundingClientRect().top,
    )
    await expect(switcher.getBoundingClientRect().right).toBeCloseTo(
      bubble.getBoundingClientRect().right,
      0,
    )
    await expect(canvas.getByText(THREAD[1].reply)).toBeVisible()
    const back = canvas.getByRole("button", { name: "Previous version" })
    await userEvent.click(back)
    await expect(canvas.getByText(REQUEST)).toBeVisible()
    await expect(canvas.getByText(THREAD[0].reply)).toBeVisible()
    await expect(canvas.queryByText(THREAD[1].reply)).toBeNull()
    await expect(within(switcher).getByText("Version 1 of 2")).toHaveClass(
      "sr-only",
    )
    await expect(
      canvasElement.querySelector("[data-slot=version-announcer]"),
    ).toHaveTextContent("Showing version 1 of 2")
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}")
    await expect(canvas.getByText(THREAD[1].reply)).toBeVisible()
    await expect(switcher).toHaveTextContent("2/2")
    back.blur()
  },
}

const messageRef = React.createRef<HTMLElement>()

function EditWithRef() {
  const [editing, setEditing] = React.useState(false)
  return (
    <UserMessage
      ref={messageRef}
      text={SHORT}
      editing={editing}
      editor={
        <button type="button" onClick={() => setEditing(false)}>
          Close the editor
        </button>
      }
      actions={
        <Actions text={SHORT} reveal="always" onEdit={() => setEditing(true)} />
      }
    />
  )
}

/* With the app's ref on the message, an editor that leaves with focus still returns it to "Edit". */
export const WithRef: Story = {
  name: "With the app's ref",
  render: () => <EditWithRef />,
  play: async ({ canvas, canvasElement }) => {
    await expect(messageRef.current).toBe(
      canvasElement.querySelector("[data-slot=user-message]"),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Edit" }))
    await userEvent.click(
      canvas.getByRole("button", { name: "Close the editor" }),
    )
    const pencil = canvas.getByRole("button", { name: "Edit" })
    await waitFor(() => expect(pencil).toHaveFocus())
    pencil.blur()
  },
}

const SERIALIZED =
  "Compare @campaign:Holiday 2026 with @campaign:Black Friday 2026."

function MentionMessage(props: Pick<UserMessageProps, "onCopy">) {
  return (
    <UserMessage
      text="Compare the Holiday 2026 campaign with Black Friday 2026."
      actions={<Actions text={SERIALIZED} />}
      {...props}
    >
      Compare{" "}
      <MentionPill
        kind="campaign"
        label="Holiday 2026"
        status="active"
        href="#campaign-holiday-2026"
      />{" "}
      with{" "}
      <MentionPill
        kind="campaign"
        label="Black Friday 2026"
        status="ended"
        href="#black-friday-2026-campaign"
      />
      .
    </UserMessage>
  )
}

function copyBubble(bubble: HTMLElement) {
  const range = document.createRange()
  range.selectNodeContents(bubble)
  const selection = document.getSelection() as Selection
  selection.removeAllRanges()
  selection.addRange(range)
  const clipboard = new DataTransfer()
  bubble.dispatchEvent(
    new ClipboardEvent("copy", {
      clipboardData: clipboard,
      bubbles: true,
      cancelable: true,
    }),
  )
  selection.removeAllRanges()
  return clipboard.getData("text/plain")
}

/* The mention becomes a pill inside the bubble; copying the bubble takes the serialized form. */
export const WithMention: Story = {
  name: "With a mention",
  render: () => <MentionMessage />,
  play: async ({ canvas }) => {
    const pill = canvas.getByRole("link", {
      description: "Campaign: Holiday 2026 · active",
    })
    const bubble = pill.closest("[data-slot=long-message]")
      ?.firstElementChild as HTMLElement
    await expect(bubble).toContainElement(pill)
    await expect(pill.getBoundingClientRect().height).toBe(22)
    await expect(getComputedStyle(pill).textDecorationLine).toBe("none")
    await expect(copyBubble(bubble)).toBe(SERIALIZED)
  },
}

const appCopy = fn()

/* The app's onCopy runs after the cleanup: the copy still carries the serialized mentions. */
export const WithAppOnCopy: Story = {
  name: "With the app's onCopy",
  beforeEach: () => {
    appCopy.mockClear()
  },
  render: () => <MentionMessage onCopy={appCopy} />,
  play: async ({ canvas }) => {
    const pill = canvas.getByRole("link", {
      description: "Campaign: Holiday 2026 · active",
    })
    const bubble = pill.closest("[data-slot=long-message]")
      ?.firstElementChild as HTMLElement
    await expect(copyBubble(bubble)).toBe(SERIALIZED)
    await expect(appCopy).toHaveBeenCalledOnce()
  },
}

/* The screen reader heading takes the level the app page asks for. */
export const HeadingLevel: Story = {
  name: "Heading at the page's level",
  render: () => <UserMessage text={SHORT} headingLevel={3} />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { level: 3, name: "You said" }),
    ).toHaveClass("sr-only")
    await expect(canvas.queryByRole("heading", { level: 4 })).toBeNull()
  },
}
