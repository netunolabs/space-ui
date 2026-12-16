import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test"
import { AgentMessage, AgentMessageActions } from "./agent-message"
import {
  ChatCard,
  ChatCardBody,
  ChatCardHeader,
  ChatCardTitle,
} from "./chat-card"
import { ChatProse } from "./chat-prose"
import { CopyAction } from "./icon-action"
import { SelectionMenu } from "./selection-menu"
import { UserMessage, UserMessageActions } from "./user-message"

const REPLY =
  "For the Holiday Kit, I highlighted delivery within 2 business days in state capitals and free shipping over $150.00 until December 20. The free gift is for the first 500 purchases."

const meta = {
  title: "AI Chat/Messages/Text selection menu",
  component: SelectionMenu,
  tags: ["autodocs"],
  args: {
    onQuote: fn(),
    onAdjust: fn(),
    onCopy: fn(),
    onOpenChange: fn(),
  },
  /* The agent's reply has its own component; here, a paragraph. The room above is for the menu. */
  render: (args) => (
    <div className="w-[min(792px,calc(100vw-2rem))] px-6 pt-14 pb-4">
      <SelectionMenu {...args}>
        <ChatProse>
          <p>{REPLY}</p>
        </ChatProse>
      </SelectionMenu>
    </div>
  ),
} satisfies Meta<typeof SelectionMenu>

export default meta
type Story = StoryObj<typeof meta>

/* A selection made by code, like the mouse one: `selectionchange` opens the menu. */
function select(root: HTMLElement, fragment: string) {
  const paragraph = root.querySelector("p") as HTMLParagraphElement
  const node = paragraph.firstChild as Text
  const start = node.data.indexOf(fragment)
  const range = document.createRange()
  range.setStart(node, start)
  range.setEnd(node, start + fragment.length)
  const selection = document.getSelection() as Selection
  selection.removeAllRanges()
  selection.addRange(range)
  return range
}

const bar = () => within(document.body).queryByRole("toolbar")

async function opened() {
  const toolbar = await within(document.body).findByRole("toolbar", {
    name: "Excerpt actions",
  })
  await Promise.all(toolbar.getAnimations().map((motion) => motion.finished))
  return toolbar
}

export const Above: Story = {
  name: "Above the selection",
  play: async ({ args, canvasElement }) => {
    const range = select(canvasElement, "delivery within 2 business days")
    let toolbar = await opened()
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true)
    await expect(toolbar).toHaveAttribute("data-side", "top")
    const box = toolbar.getBoundingClientRect()
    await expect(
      Math.round(range.getBoundingClientRect().top - box.bottom),
    ).toBe(6)
    await expect(toolbar).not.toContainElement(
      document.activeElement as HTMLElement,
    )
    const buttons = within(toolbar).getAllByRole("button")
    await expect(buttons.map((b) => b.textContent)).toEqual([
      "Quote in the conversation",
      "Request changes",
      "Copy",
    ])
    await expect(buttons[0].getBoundingClientRect().height).toBe(28)
    buttons[0].focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(buttons[1]).toHaveFocus()
    await userEvent.click(buttons[1])
    await expect(args.onAdjust).toHaveBeenCalledWith(
      "delivery within 2 business days",
    )
    await waitFor(() => expect(bar()).toBeNull())
    await expect(document.getSelection()?.isCollapsed).toBe(true)
    await waitFor(() =>
      expect(
        canvasElement.querySelector("[data-slot=selection-menu-announcer]"),
      ).toHaveTextContent("Excerpt quoted with a change request"),
    )
    select(canvasElement, "delivery within 2 business days")
    toolbar = await opened()
    await userEvent.click(
      within(toolbar).getByRole("button", {
        name: "Quote in the conversation",
      }),
    )
    await expect(args.onQuote).toHaveBeenCalledWith(
      "delivery within 2 business days",
    )
    select(canvasElement, "delivery within 2 business days")
    await opened()
  },
}

/* On touch the menu sits 24px below the last line, away from the system's magnifier and handles. */
export const BelowTouch: Story = {
  name: "Below the selection (touch)",
  render: (args) => (
    <div className="w-[360px] px-3 pt-3 pb-20">
      <SelectionMenu {...args}>
        <ChatProse>
          <p>{REPLY}</p>
        </ChatProse>
      </SelectionMenu>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const fragment = "The free gift is for the first 500 purchases."
    const area = canvasElement.querySelector(
      "[data-slot=selection-menu]",
    ) as HTMLElement
    area.dispatchEvent(
      new PointerEvent("pointerdown", { pointerType: "touch", bubbles: true }),
    )
    let range = select(canvasElement, fragment)
    let toolbar = await opened()
    await expect(toolbar).toHaveAttribute("data-touch", "true")
    await expect(toolbar).toHaveAttribute("data-side", "bottom")
    const lines = range.getClientRects()
    await expect(
      Math.round(
        toolbar.getBoundingClientRect().top - lines[lines.length - 1].bottom,
      ),
    ).toBe(24)
    const buttons = within(toolbar).getAllByRole("button")
    await expect(buttons[0]).toHaveTextContent("Mention")
    await expect(buttons[0].getBoundingClientRect().height).toBe(36)
    await userEvent.click(within(toolbar).getByRole("button", { name: "Copy" }))
    await waitFor(() => expect(write).toHaveBeenCalledWith(fragment))
    await waitFor(() => expect(args.onCopy).toHaveBeenCalledWith(fragment))
    await expect(
      canvasElement.querySelector("[data-slot=copy-announcer]"),
    ).toHaveTextContent("Excerpt copied")
    await waitFor(() => expect(bar()).toBeNull())
    range = select(canvasElement, fragment)
    toolbar = await opened()
    await expect(range.toString()).toBe(fragment)
  },
}

/* While the agent works, "Request changes" stays visible and focusable but does nothing; the title gives the reason. */
export const DisabledAction: Story = {
  name: "Disabled button",
  args: { disabledActions: { adjust: "Wait for the agent to finish" } },
  play: async ({ args, canvasElement }) => {
    select(canvasElement, "delivery within 2 business days")
    const toolbar = await opened()
    const adjust = within(toolbar).getByRole("button", {
      name: "Request changes",
    })
    await expect(adjust).toHaveAttribute("aria-disabled", "true")
    await expect(adjust).toHaveAttribute(
      "title",
      "Wait for the agent to finish",
    )
    await expect(adjust).toHaveClass("aria-disabled:opacity-45")
    await userEvent.click(adjust)
    await expect(args.onAdjust).not.toHaveBeenCalled()
    await expect(bar()).toBe(toolbar)
    await expect(
      within(toolbar).getByRole("button", { name: "Copy" }),
    ).not.toHaveAttribute("aria-disabled")
  },
}

const areaRef = React.createRef<HTMLDivElement>()

/* The app's ref reaches the area without removing the menu's: the selection opens the menu and Esc returns the focus. */
export const WithRef: Story = {
  name: "With the app's ref",
  render: (args) => (
    <div className="w-[min(792px,calc(100vw-2rem))] px-6 pt-14 pb-4">
      <SelectionMenu ref={areaRef} {...args}>
        <ChatProse>
          <p>{REPLY}</p>
        </ChatProse>
      </SelectionMenu>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const area = canvasElement.querySelector("[data-slot=selection-menu]")
    await expect(areaRef.current).toBe(area)
    select(canvasElement, "free shipping")
    const toolbar = await opened()
    within(toolbar).getByRole("button", { name: "Copy" }).focus()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(bar()).toBeNull())
    await expect(document.activeElement).toBe(area)
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* Esc removes the menu and the selection; a click outside and an excerpt scrolled out of view also close it. */
export const Dismissed: Story = {
  name: "Dismissed (Esc, click outside, selection off screen)",
  render: (args) => (
    <div className="w-[min(792px,calc(100vw-2rem))] px-6 pt-14 pb-4">
      <section
        aria-label="Conversation"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the scroll area needs Tab to scroll by keyboard.
        tabIndex={0}
        data-slot="scroller"
        className="max-h-24 overflow-y-auto outline-none"
      >
        <SelectionMenu {...args}>
          <ChatProse>
            <p>{REPLY}</p>
          </ChatProse>
        </SelectionMenu>
        <div aria-hidden="true" className="h-40" />
      </section>
      <section
        aria-label="Another message"
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the scroll area needs Tab to scroll by keyboard.
        tabIndex={0}
        data-slot="other-scroller"
        className="mt-2 h-8 overflow-y-auto text-sm outline-none"
      >
        <div className="h-40">Table from another message</div>
      </section>
    </div>
  ),
  play: async ({ args, canvasElement }) => {
    const fragment = "delivery within 2 business days"
    select(canvasElement, fragment)
    let toolbar = await opened()
    await userEvent.keyboard("{Escape}")
    await expect(toolbar.getAnimations().length).toBeGreaterThan(0)
    await waitFor(() => expect(bar()).toBeNull())
    await expect(document.getSelection()?.isCollapsed).toBe(true)
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    select(canvasElement, fragment)
    toolbar = await opened()
    within(toolbar).getByRole("button", { name: "Copy" }).focus()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(bar()).toBeNull())
    await expect(document.activeElement).toBe(
      canvasElement.querySelector("[data-slot=selection-menu]"),
    )
    ;(document.activeElement as HTMLElement).blur()
    select(canvasElement, fragment)
    toolbar = await opened()
    const other = canvasElement.querySelector(
      "[data-slot=other-scroller]",
    ) as HTMLElement
    other.scrollTop = 60
    const keep = (event: KeyboardEvent) => event.preventDefault()
    document.addEventListener("keydown", keep, { capture: true })
    await userEvent.keyboard("{Escape}")
    document.removeEventListener("keydown", keep, { capture: true })
    await new Promise((resolve) => setTimeout(resolve, 150))
    await expect(bar()).toBe(toolbar)
    other.scrollTop = 0
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(bar()).toBeNull())
    select(canvasElement, fragment)
    await opened()
    await userEvent.pointer({ keys: "[MouseLeft]", target: document.body })
    await waitFor(() => expect(bar()).toBeNull())
    select(canvasElement, fragment)
    await opened()
    const scroller = canvasElement.querySelector(
      "[data-slot=scroller]",
    ) as HTMLElement
    scroller.scrollTop = 120
    await waitFor(() => expect(bar()).toBeNull())
    document.getSelection()?.removeAllRanges()
    scroller.scrollTop = 0
    await expect(args.onQuote).not.toHaveBeenCalled()
  },
}

const QUESTION = "How did the two campaigns do this week?"

const FIRST =
  "I compared the two campaigns. The Holiday Kit converts better in the feed, and Black Friday brought more new followers."

const SENT = "2026-12-10T14:31:00-03:00"
const NOW = "2026-12-10T14:40:00-03:00"

function selectRange(range: Range) {
  const selection = document.getSelection() as Selection
  selection.removeAllRanges()
  selection.addRange(range)
}

function copyFrom(target: Element) {
  const clipboard = new DataTransfer()
  target.dispatchEvent(
    new ClipboardEvent("copy", {
      clipboardData: clipboard,
      bubbles: true,
      cancelable: true,
    }),
  )
  return clipboard.getData("text/plain")
}

/* The real question and reply: the copy takes the person's text and the loose text in the card, without sr-only headings, time or header. */
export const AcrossMessages: Story = {
  name: "Copy across several messages",
  render: (args) => (
    <div className="flex w-[min(792px,calc(100vw-2rem))] flex-col gap-4 px-6 py-4">
      <UserMessage
        text={QUESTION}
        actions={
          <UserMessageActions
            text={QUESTION}
            time={SENT}
            now={NOW}
            reveal="always"
          />
        }
      />
      <SelectionMenu {...args}>
        <AgentMessage
          agentName="Data analyst"
          actions={
            <AgentMessageActions
              text={FIRST}
              time={SENT}
              now={NOW}
              reveal="always"
            />
          }
        >
          <p>{FIRST}</p>
          <ChatCard>
            <ChatCardHeader>
              <ChatCardTitle>Performance · Holiday Kit</ChatCardTitle>
              <CopyAction size="xs" text="Reach 48.2K" className="ml-auto" />
            </ChatCardHeader>
            <ChatCardBody>
              Week of Dec 3 – 9
              <ul>
                <li>Reach: 48.2K</li>
                <li>CTR: 2.4%</li>
              </ul>
            </ChatCardBody>
          </ChatCard>
          <ol>
            <li>Repeat the carousel on Friday.</li>
            <li>Test the Reels as an ad.</li>
            <li>Raise the Holiday Kit budget.</li>
          </ol>
        </AgentMessage>
      </SelectionMenu>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const bubble = canvas.getByText(QUESTION)
    const items = canvasElement.querySelectorAll("ol > li")
    const range = document.createRange()
    range.setStart(bubble.firstChild as Text, 0)
    range.setEndAfter(items[2])
    selectRange(range)
    await new Promise((resolve) => setTimeout(resolve, 100))
    await expect(bar()).toBeNull()
    await expect(copyFrom(bubble)).toBe(
      [
        QUESTION,
        FIRST,
        "Week of Dec 3 – 9",
        "- Reach: 48.2K",
        "- CTR: 2.4%",
        "1. Repeat the carousel on Friday.",
        "2. Test the Reels as an ad.",
        "3. Raise the Holiday Kit budget.",
      ].join("\n\n"),
    )
    const tail = document.createRange()
    tail.setStart(items[1].firstChild as Text, 0)
    tail.setEndAfter(items[2])
    selectRange(tail)
    await opened()
    await expect(copyFrom(items[1])).toBe(
      "2. Test the Reels as an ad.\n\n3. Raise the Holiday Kit budget.",
    )
    document.getSelection()?.removeAllRanges()
    await waitFor(() => expect(bar()).toBeNull())
  },
}
