import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import { formatCurrency, formatDate } from "./chat-format"
import { MessageAttachments } from "./message-attachments"
import { PeerAgentMessage } from "./peer-agent-message"

const LIMIT = formatCurrency(2000)
const SPENT = formatCurrency(9840)
const BUDGET = formatCurrency(12000)
const PACE = formatCurrency(656)
const BUDGET_PREVIEW = `The December limit is at 82%. I can release another ${LIMIT} if you approve. Spent so far: ${SPENT} of ${BUDGET}, at a pace of ${PACE} a day.`

const meta = {
  title: "AI Chat/Messages/Message from another agent or routine",
  component: PeerAgentMessage,
  tags: ["autodocs"],
  args: {
    kind: "received",
    agent: {
      label: "Budget control",
      hue: "nebula",
      href: "#agent-budget",
    },
    preview: BUDGET_PREVIEW,
    onOpenChange: fn(),
  },
  argTypes: {
    kind: {
      control: "select",
      options: [
        "received",
        "sent",
        "routine",
        "finished",
        "failed",
        "needs-you",
      ],
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[min(792px,calc(100vw-2rem))] p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PeerAgentMessage>

export default meta
type Story = StoryObj<typeof meta>

const navigate = fn()

function BudgetDetail() {
  return (
    <>
      <p>
        The December limit is at 82%. I can release another {LIMIT} if you
        approve.
      </p>
      <ul>
        <li>
          Spent so far: {SPENT} of {BUDGET}
        </li>
        <li>Current pace: {PACE} a day</li>
        <li>
          With no change, the budget runs out on {formatDate("2026-12-19")}
        </li>
      </ul>
      <p>
        The {LIMIT} cover up to the 24th at the same pace. The approval is in
        the banner above the message field.
      </p>
    </>
  )
}

/* Collapsed, the preview cuts at one line; the `title` keeps the full text. */
export const Received: Story = {
  name: "Received from another agent (collapsed with preview)",
  render: (args) => (
    <PeerAgentMessage {...args}>
      <BudgetDetail />
    </PeerAgentMessage>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Message from")).toBeVisible()
    const preview = canvas.getByRole("button", { name: BUDGET_PREVIEW })
    await expect(preview).toHaveAttribute("aria-expanded", "false")
    await expect(preview).toHaveAttribute("title", BUDGET_PREVIEW)
    await expect(preview.scrollWidth).toBeGreaterThan(preview.clientWidth)
    await expect(canvas.queryByRole("list")).toBeNull()
    await expect(
      canvas.getByRole("link", { description: "Agent: Budget control" }),
    ).toBeVisible()
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    await expect(preview).toHaveFocus()
    await expect(getComputedStyle(preview).outlineStyle).toBe("solid")
    preview.blur()
  },
}

export const Sent: Story = {
  name: "Sent to another agent",
  args: {
    kind: "sent",
    agent: { label: "Copy editor", hue: "aurora", href: "#reviewer" },
    preview:
      "Review the 3 Holiday Kit captions before I schedule. Light tone, up to 150 characters and no “unmissable” or “hurry”.",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Sent to")).toBeVisible()
    await expect(
      canvas.getByRole("button", {
        name: /^Review the 3 Holiday Kit captions/,
      }),
    ).toHaveAttribute("aria-expanded", "false")
  },
}

/* A routine says when it runs in place of the header words. */
export const Routine: Story = {
  name: "Scheduled routine",
  args: {
    kind: "routine",
    lead: "Weekly routine · Mon, 09:00",
    agent: { label: "Topic research", hue: "saturn", href: "#topics" },
    preview:
      "5 new ideas for the week. Two are trending in searches: skincare gift kit and year-end self-care.",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Weekly routine · Mon, 09:00")).toBeVisible()
  },
}

/* In notices the icon takes the state's color, and the word comes after the agent. */
export const Finished: Story = {
  name: "Notice: agent finished",
  args: {
    kind: "finished",
    agent: { label: "Data export", hue: "mars", href: "#export" },
    preview:
      "The November results spreadsheet is ready: 3 tabs and 1,248 rows, in the brand library.",
  },
  play: async ({ canvasElement, canvas }) => {
    const header = canvasElement.querySelector(
      "[data-slot=peer-agent-message-header]",
    )
    await expect(header?.textContent).toMatch(/Data export\s*finished/)
    await expect(header?.querySelector("[data-slot=icon-box]")).toHaveAttribute(
      "data-tone",
      "success",
    )
    await expect(canvas.getByText("finished")).toBeVisible()
  },
}

export const Failed: Story = {
  name: "Notice: agent failed",
  args: {
    kind: "failed",
    agent: { label: "Paid media", hue: "tide", href: "#paid-media" },
    preview:
      "I couldn't read the TikTok account because access expired. Reconnect the account so I can continue.",
  },
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "danger")
  },
}

export const NeedsYou: Story = {
  name: "Notice: needs you",
  args: {
    kind: "needs-you",
    preview: `Approve another ${LIMIT} in the December budget of the Holiday 2026 campaign.`,
  },
  play: async ({ canvasElement, canvas }) => {
    await expect(canvas.getByText("needs you")).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "warning")
  },
}

/* The header and the preview open it; the pill leads to the agent without opening the message. */
export const Expanded: Story = {
  name: "Expanded",
  render: (args) => (
    <PeerAgentMessage
      {...args}
      agent={{ ...args.agent, href: undefined, onOpen: navigate }}
    >
      <BudgetDetail />
    </PeerAgentMessage>
  ),
  play: async ({ args, canvas, canvasElement }) => {
    navigate.mockClear()
    await userEvent.click(
      canvas.getByRole("button", { description: "Agent: Budget control" }),
    )
    await expect(navigate).toHaveBeenCalledOnce()
    await expect(args.onOpenChange).not.toHaveBeenCalled()

    const header = canvasElement.querySelector(
      "[data-slot=peer-agent-message-header]",
    ) as HTMLElement
    const toggle = canvas.getByRole("button", {
      name: "Show the full message",
    })
    const body = document.getElementById(
      toggle.getAttribute("aria-controls") ?? "",
    ) as HTMLElement
    const settle = () =>
      Promise.all(body.getAnimations().map((tween) => tween.finished))

    await userEvent.click(header)
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true)
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3)
    await expect(body.getAnimations()).toHaveLength(1)
    await settle()

    toggle.focus()
    await userEvent.keyboard("{Enter}")
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await settle()
    const preview = canvas.getByRole("button", { name: BUDGET_PREVIEW })
    preview.focus()
    await userEvent.keyboard(" ")
    await waitFor(() => expect(canvas.getAllByRole("listitem")).toHaveLength(3))
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await expect(toggle).toHaveFocus()
    await expect(args.onOpenChange).toHaveBeenCalledTimes(3)
    toggle.blur()
    await settle()
  },
}

/* With reduced motion, the message opens without animating the height. */
export const ReducedMotion: Story = {
  name: "Expanded with reduced motion",
  render: (args) => (
    <div data-motion="reduce">
      <PeerAgentMessage {...args}>
        <BudgetDetail />
      </PeerAgentMessage>
    </div>
  ),
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("button", {
      name: "Show the full message",
    })
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    const body = document.getElementById(
      toggle.getAttribute("aria-controls") ?? "",
    ) as HTMLElement
    await expect(body.getAnimations()).toHaveLength(0)
    toggle.blur()
  },
}

/* Without text, the row says what happened and opens nothing. */
export const Empty: Story = {
  name: "No text",
  args: {
    kind: "routine",
    lead: "Daily routine · 08:00",
    agent: { label: "Data export", hue: "mars", href: "#export" },
    preview: undefined,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Ran a routine")).toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Show the full message" }),
    ).toBeNull()
  },
}

/* Without a preview, the collapsed row says what came and opens the message; an empty child counts as no child. */
export const WithoutPreview: Story = {
  name: "No preview (only the message)",
  args: { preview: undefined },
  render: (args) => (
    <div className="flex flex-col gap-2">
      <PeerAgentMessage {...args}>
        <BudgetDetail />
      </PeerAgentMessage>
      <PeerAgentMessage
        kind="finished"
        agent={{ label: "Data export", hue: "mars" }}
        preview="The November spreadsheet is ready."
        defaultOpen
      >
        {false}
      </PeerAgentMessage>
    </div>
  ),
  play: async ({ args, canvas }) => {
    const line = canvas.getByRole("button", { name: "Sent a message" })
    await expect(line).toHaveAttribute("aria-expanded", "false")
    await expect(
      canvas.getByText("The November spreadsheet is ready."),
    ).toBeVisible()
    line.focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(canvas.getAllByRole("listitem")).toHaveLength(3))
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true)
    const toggles = canvas.getAllByRole("button", {
      name: "Show the full message",
    })
    await expect(toggles[0]).toHaveFocus()
    toggles[0].blur()
    const body = document.getElementById(
      toggles[0].getAttribute("aria-controls") ?? "",
    ) as HTMLElement
    await Promise.all(body.getAnimations().map((tween) => tween.finished))
  },
}

const [, , cover] = sampleImages

/* When open, another agent's message shows its attachments: media opens in the viewer, the file in the preview. */
export const ExpandedWithAttachments: Story = {
  name: "Expanded with attachments",
  args: {
    kind: "sent",
    agent: { label: "Designer", hue: "aurora", href: "#agent-designer" },
    preview:
      "Can you adapt the carousel cover for Stories? I sent the cover and the brand guide.",
    defaultOpen: true,
  },
  render: (args) => (
    <PeerAgentMessage {...args}>
      <p>
        Can you adapt the carousel cover for Stories? I sent the cover and the
        brand guide.
      </p>
      <MessageAttachments
        from="agent"
        media={[
          { ...cover, name: "holiday-kit-cover.jpg", width: 560, height: 700 },
        ]}
        files={[
          {
            name: "brand-guide-2026.pdf",
            size: Math.round(1.8 * 1024 * 1024),
            type: "application/pdf",
          },
        ]}
      />
    </PeerAgentMessage>
  ),
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("button", {
      name: "Show the full message",
    })
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    const body = document.getElementById(
      toggle.getAttribute("aria-controls") ?? "",
    ) as HTMLElement
    await expect(
      body.querySelector("[data-slot=message-attachments]"),
    ).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "holiday-kit-cover.jpg" }),
    ).toBeVisible()
    await expect(
      canvas.getByText("brand-guide-2026.pdf · 1.8 MB"),
    ).toBeVisible()
  },
}
