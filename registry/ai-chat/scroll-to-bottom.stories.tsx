import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconBrain, IconBrandMeta } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { ShineText } from "./activity-motion"
import { AgentMessage } from "./agent-message"
import { formatCurrency, formatPercent } from "./chat-format"
import { ChatScreen } from "./chat-screen"
import { ConversationColumn } from "./conversation-column"
import { SceneLineComposer } from "./fixtures/chat-scene"
import { withHover } from "./fixtures/css-state"
import { ScrollToBottom } from "./scroll-to-bottom"
import { UserMessage } from "./user-message"
import { WorkRow } from "./work-row"

const meta = {
  title: "AI Chat/Screen/Scroll to bottom button",
  component: ScrollToBottom,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: { onClick: fn() },
  decorators: [
    (Story, { parameters }) => (
      <div
        className="overflow-hidden rounded-xl ring-1 ring-border"
        style={{ width: 336, height: 260, ...parameters.frame }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ScrollToBottom>

export default meta
type Story = StoryObj<typeof meta>

function Say({ children }: { children: React.ReactNode }) {
  return <AgentMessage agentName="Paid media">{children}</AgentMessage>
}

function Composer({ working = false }: { working?: boolean }) {
  return (
    <SceneLineComposer
      label="Message to Paid media"
      placeholder="Ask Paid media for something…"
      working={working}
    />
  )
}

const label = "Conversation with Paid media"
const jumpName = /^Go to the latest message/

function gapOf(viewport: HTMLElement) {
  return viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight
}

/* Records the positions on the way back to the end: the smooth one passes through several, the reduced
   one jumps. Two frames let the last scroll event in. */
async function jumpPath(viewport: HTMLElement, jump: () => Promise<void>) {
  const tops: number[] = []
  const record = () => tops.push(viewport.scrollTop)
  viewport.addEventListener("scroll", record)
  await jump()
  await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
  await new Promise((resolve) => requestAnimationFrame(resolve))
  await new Promise((resolve) => requestAnimationFrame(resolve))
  viewport.removeEventListener("scroll", record)
  return tops
}

function Creatives() {
  return (
    <>
      <UserMessage text="Which Holiday Kit creative is doing better?" />
      <Say>
        <p>
          The carousel with the open package: a CTR of {formatPercent(2.9)}{" "}
          against {formatPercent(1.7)} for the video, with the same audience and
          the same budget.
        </p>
        <p>
          If you want, I'll move {formatCurrency(150, { cents: false })}/day
          from the video to the carousel.
        </p>
      </Say>
    </>
  )
}

/* At the end, the button leaves the screen, the Tab order and the screen reader; scrolling up brings it back. */
export const Hidden: Story = {
  name: "Hidden (at the end)",
  parameters: { frame: { height: 200 } },
  render: () => (
    <ChatScreen composer={<Composer />}>
      <ConversationColumn label={label}>
        <Creatives />
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvas, canvasElement }) => {
    const viewport = canvas.getByRole("log", { name: label })
    const button = canvasElement.querySelector<HTMLElement>(
      '[aria-label^="Go to the latest message"]',
    ) as HTMLElement
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(button).not.toHaveAttribute("data-visible")
    await expect(button).not.toBeVisible()
    await waitFor(() =>
      expect(canvas.queryByRole("button", { name: jumpName })).toBeNull(),
    )
    button.focus()
    await expect(button).not.toHaveFocus()
    viewport.scrollTo({ top: 0 })
    await waitFor(() => expect(button).toBeVisible())
    await expect(
      canvas.getByRole("button", { name: "Go to the latest message" }),
    ).toBe(button)
    viewport.scrollTo({ top: viewport.scrollHeight })
    await waitFor(() => expect(button).not.toBeVisible())
    await waitFor(() =>
      expect(canvas.queryByRole("button", { name: jumpName })).toBeNull(),
    )
  },
}

/* Enter or a click goes back to the end with a smooth scroll and moves the focus to the conversation. */
export const Visible: Story = {
  name: "Visible",
  render: () => (
    <ChatScreen composer={<Composer />}>
      <ConversationColumn label={label} initialScroll="top">
        <Creatives />
        <UserMessage text="Go ahead" />
        <Say>
          <p>
            Done. The carousel now gets {formatCurrency(450, { cents: false })}
            /day and the video, {formatCurrency(150, { cents: false })}/day.
          </p>
        </Say>
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvas, canvasElement }) => {
    const viewport = canvas.getByRole("log", { name: label })
    const button = await canvas.findByRole("button", {
      name: "Go to the latest message",
    })
    await waitFor(() => expect(button).toBeVisible())
    await expect(button).toHaveAttribute("data-slot", "scroll-to-bottom")
    await expect(button.querySelector('[data-slot="shine-icon"]')).toBeNull()
    button.focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(gapOf(viewport)).toBeLessThanOrEqual(4))
    await expect(viewport).toHaveFocus()
    await waitFor(() => expect(button).not.toBeVisible())
    viewport.scrollTo({ top: 0 })
    await waitFor(() => expect(button).toBeVisible())
    const smooth = await jumpPath(viewport, () => userEvent.click(button))
    await expect(smooth.length).toBeGreaterThan(4)
    await waitFor(() => expect(button).not.toBeVisible())
    viewport.scrollTo({ top: 0 })
    await waitFor(() => expect(button).toHaveAttribute("data-visible"))
    await expect(getComputedStyle(button).transitionProperty).toContain(
      "opacity",
    )
    canvasElement.dataset.motion = "reduce"
    await expect(getComputedStyle(button).transitionProperty).toBe("none")
    const instant = await jumpPath(viewport, () => userEvent.click(button))
    delete canvasElement.dataset.motion
    await expect(instant).toHaveLength(1)
    viewport.scrollTo({ top: 0 })
    await waitFor(() => expect(getComputedStyle(button).opacity).toBe("1"))
    viewport.blur()
  },
}

function Analysis() {
  return (
    <>
      <UserMessage text="Analyze this week's holiday ads" />
      <WorkRow
        icon={IconBrandMeta}
        verb="Read"
        object="3 campaigns on Meta Ads"
      />
      <Say>
        <p>
          Starting with the carousel: it converts best, with a cost per purchase
          of {formatCurrency(16.2)}.
        </p>
        <p>
          The video spends more and sells less. I'm still looking at its
          audience.
        </p>
      </Say>
    </>
  )
}

/* With the agent writing below, the arrow shines. */
export const Working: Story = {
  name: "Visible with the agent working (shining arrow)",
  render: () => (
    <ChatScreen composer={<Composer working />}>
      <ConversationColumn label={label} initialScroll="top" working>
        <Analysis />
        <div className="flex h-7 items-center px-2">
          <ShineText>Working…</ShineText>
        </div>
      </ConversationColumn>
    </ChatScreen>
  ),
  play: async ({ canvas }) => {
    const button = await canvas.findByRole("button", { name: jumpName })
    await waitFor(() => expect(button).toBeVisible())
    await expect(button).toHaveAttribute("data-working")
    const arrow = button.querySelector('[data-slot="shine-icon"]')
    await expect(arrow).not.toBeNull()
    await expect(arrow).toHaveAttribute("aria-hidden", "true")
    await expect(getComputedStyle(arrow as Element).animationName).not.toBe(
      "none",
    )
    await expect(button).toHaveAccessibleName("Go to the latest message")
  },
}

/* Rows that arrive while the conversation is unpinned become the count; the view stays in place. */
export const Count: Story = {
  name: "With a count of new messages",
  render: function Render() {
    const [done, setDone] = React.useState(false)
    React.useEffect(() => {
      const id = window.setTimeout(() => setDone(true), 300)
      return () => window.clearTimeout(id)
    }, [])
    return (
      <ChatScreen composer={<Composer />}>
        <ConversationColumn label={label} initialScroll="top">
          <Analysis />
          {done && (
            <>
              <WorkRow icon={IconBrain} verb="Thought for 5 s" />
              <Say>
                <p>
                  In short: scale the carousel and pause the 30 s video. I left
                  the proposal ready for you to approve.
                </p>
              </Say>
            </>
          )}
        </ConversationColumn>
      </ChatScreen>
    )
  },
  play: async ({ canvas }) => {
    const viewport = canvas.getByRole("log", { name: label })
    const button = await canvas.findByRole("button", {
      name: "Go to the latest message, 2 new",
    })
    await waitFor(() => expect(button).toBeVisible())
    await expect(within(button).getByText("2 new")).toHaveAttribute(
      "aria-hidden",
      "true",
    )
    await expect(button.getBoundingClientRect().width).toBeGreaterThan(32)
    await expect(viewport.scrollTop).toBe(0)
  },
}

function Standalone(props: React.ComponentProps<typeof ScrollToBottom>) {
  return (
    <ChatScreen composer={<Composer />}>
      <div className="relative flex-1 p-3">
        <Say>
          <p>
            The carousel with the open package: a CTR of {formatPercent(2.9)}{" "}
            against {formatPercent(1.7)} for the video.
          </p>
        </Say>
        <ScrollToBottom {...props} />
      </div>
    </ChatScreen>
  )
}

/* A synthetic event doesn't trigger `:hover`: the play checks with `withHover`, and classes force the look in the shot. */
export const Hover: Story = {
  name: "Hover",
  parameters: { frame: { height: 180 } },
  render: (args) => (
    <Standalone {...args} className="bg-accent shadow-control-hover" />
  ),
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Go to the latest message",
    })
    const rect = button.getBoundingClientRect()
    const hit = document.elementFromPoint(
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    )
    await expect(button.contains(hit)).toBe(true)
    const forced = ["bg-accent", "shadow-control-hover"]
    const accent = getComputedStyle(button).backgroundColor
    button.classList.remove(...forced)
    await waitFor(() =>
      expect(getComputedStyle(button).backgroundColor).not.toBe(accent),
    )
    await withHover(button, () =>
      waitFor(() =>
        expect(getComputedStyle(button).backgroundColor).toBe(accent),
      ),
    )
    button.classList.add(...forced)
    await userEvent.hover(button)
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledOnce()
    await userEvent.unhover(button)
    button.blur()
  },
}

/* Tab reaches it before the composer, with the kit's ring, and Enter responds. */
export const Focus: Story = {
  name: "Focus",
  parameters: { frame: { height: 180 } },
  render: (args) => <Standalone {...args} />,
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Go to the latest message",
    })
    const rest = getComputedStyle(button).boxShadow
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(button.matches(":focus-visible")).toBe(true)
    await waitFor(() =>
      expect(getComputedStyle(button).boxShadow).not.toBe(rest),
    )
    await userEvent.keyboard("{Enter}")
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}
