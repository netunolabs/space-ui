import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { ConversationScene } from "../fixtures/conversation-scene"

const meta = {
  title: "AI Chat/Example",
  component: ConversationScene,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [
    (Story, { parameters }) => (
      <div
        className="max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl ring-1 ring-border"
        style={{ width: 1000, height: 720, ...parameters.frame }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ConversationScene>

export default meta
type Story = StoryObj<typeof meta>

type Canvas = ReturnType<typeof within>

const label = "Message to Community manager"
const jumpName = /^Go to the latest message/
const bannerName = /^Approval needed/

const gapOf = (log: HTMLElement) =>
  log.scrollHeight - log.scrollTop - log.clientHeight

/* The conversation opens as from the sidebar: the amber dot lands at the end, with the request open and focus in the composer. */
async function landed(canvas: Canvas) {
  const log = canvas.getByRole("log", {
    name: "Conversation with Community manager",
  })
  const composer = canvas.getByRole("textbox", { name: label })
  await waitFor(() => expect(composer).toHaveFocus())
  await waitFor(() => expect(gapOf(log)).toBeLessThanOrEqual(4))
  const toggle = canvas.getByRole("button", { name: bannerName })
  await expect(toggle).toHaveAttribute("aria-expanded", "true")
  return { log, composer }
}

async function sendsMessage(canvas: Canvas, text: string) {
  const { log, composer } = await landed(canvas)
  await userEvent.type(composer, `${text}{Enter}`)
  const sent = await within(log).findByText(text)
  const messages = within(log).getAllByRole("article")
  await expect(messages.at(-1)).toContainElement(sent)
  await expect(messages.at(-1)).toHaveAttribute("data-slot", "user-message")
  await expect(composer).toHaveValue("")
  await waitFor(() => expect(gapOf(log)).toBeLessThanOrEqual(4))
  return log
}

async function jumpsToEnd(canvas: Canvas, log: HTMLElement) {
  log.scrollTop = 0
  const jump = await canvas.findByRole("button", { name: jumpName })
  await waitFor(() => expect(jump).toBeVisible())
  await userEvent.click(jump)
  await waitFor(() => expect(gapOf(log)).toBeLessThanOrEqual(4))
  await waitFor(() => expect(jump).not.toBeVisible())
}

/* Tab moves between agents and Enter opens each one's conversation, with focus in its composer. */
async function walksSidebar(canvas: Canvas) {
  const nav = canvas.getByRole("navigation", { name: "Agents" })
  const link = (name: string) => within(nav).getByRole("link", { name })
  await expect(link("Community manager")).toHaveAttribute(
    "aria-current",
    "page",
  )
  link("Community manager").focus()
  await userEvent.tab()
  await expect(link("Paid media")).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await expect(link("Paid media")).toHaveAttribute("aria-current", "page")
  await waitFor(() =>
    expect(
      canvas.getByRole("textbox", { name: "Message to Paid media" }),
    ).toHaveFocus(),
  )
  const empty = canvas.getByRole("heading", { name: "Paid media" })
  await waitFor(() => expect(empty).toBeVisible())
  await expect(canvas.queryByRole("log")).toBeNull()
  link("Paid media").focus()
  await userEvent.tab({ shift: true })
  await expect(link("Community manager")).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  await expect(link("Community manager")).toHaveAttribute(
    "aria-current",
    "page",
  )
}

const draft = "I prefer the second option, but with the gift emoji at the end."

/* Switching agents in the sidebar remounts the screen; the sent message is still there on return. */
export const Full: Story = {
  name: "Full conversation",
  render: () => <ConversationScene />,
  play: async ({ canvas }) => {
    const log = await sendsMessage(canvas, draft)
    await jumpsToEnd(canvas, log)
    await walksSidebar(canvas)
    await landed(canvas)
    await expect(within(canvas.getByRole("log")).getByText(draft)).toBeVisible()
  },
}

/* Approving resolves the banner: the record and the receipt go in, the amber dot goes away
   and focus returns to the composer. */
async function approves(canvas: Canvas) {
  const log = canvas.getByRole("log")
  const approve = canvas.getByRole("button", { name: "Publish 1 post" })
  await userEvent.click(approve)
  await waitFor(() =>
    expect(
      canvas.queryByRole("region", { name: "Approval needed" }),
    ).toBeNull(),
  )
  await expect(
    within(log).getByText("Approved by you: publish to Instagram"),
  ).toBeInTheDocument()
  await expect(within(log).getByText("Published on Instagram")).toBeVisible()
  await expect(canvas.queryByText("Waiting for you")).toBeNull()
  await expect(canvas.getByRole("textbox", { name: label })).toHaveFocus()
  await waitFor(() => expect(gapOf(log)).toBeLessThanOrEqual(4))
}

/* Up to 767px the sidebar becomes a drawer opened from the top; Esc closes it and returns focus to the button. */
async function opensDrawer(canvas: Canvas) {
  await expect(canvas.queryByRole("navigation", { name: "Agents" })).toBeNull()
  const toggle = canvas.getByRole("button", { name: "Agents" })
  await userEvent.click(toggle)
  const nav = canvas.getByRole("navigation", { name: "Agents" })
  const current = within(nav).getByRole("link", { name: "Community manager" })
  await waitFor(() => expect(current).toHaveFocus())
  await userEvent.keyboard("{Escape}")
  await expect(canvas.queryByRole("navigation", { name: "Agents" })).toBeNull()
  await expect(toggle).toHaveFocus()
  await expect(toggle).toHaveAttribute("aria-expanded", "false")
}

export const Mobile: Story = {
  name: "Conversation on mobile",
  parameters: { frame: { width: 375, height: 720 } },
  render: () => <ConversationScene mobile />,
  play: async ({ canvas, canvasElement }) => {
    const screen = canvasElement.querySelector('[data-slot="chat-screen"]')
    await waitFor(() => expect(screen).toHaveAttribute("data-mobile"))
    const list = canvasElement.querySelector<HTMLElement>(
      '[data-slot="conversation-list"]',
    )
    await expect(getComputedStyle(list as HTMLElement).paddingLeft).toBe("12px")
    await landed(canvas)
    await opensDrawer(canvas)
    await approves(canvas)
  },
}
