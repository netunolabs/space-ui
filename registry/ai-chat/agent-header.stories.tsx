import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrandGoogle,
  IconBrandMeta,
  IconLayoutSidebar,
} from "@tabler/icons-react"
import { createRef } from "react"
import { flushSync } from "react-dom"
import { createRoot } from "react-dom/client"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { AgentHeader, type AgentProfile } from "./agent-header"
import { IconAction } from "./icon-action"

const paidMedia: AgentProfile = {
  name: "Paid media",
  hue: "tide",
  description:
    "I take care of your Meta Ads and Google Ads campaigns: I read the numbers, suggest budget and audience, and adjust ads.",
  can: [
    "Read campaign metrics",
    "Suggest budget and audience",
    "Pause ads, with your approval",
  ],
  cannot: ["Publish organic posts"],
  accounts: [
    { icon: IconBrandMeta, label: "Lumi Cosmetics" },
    { icon: IconBrandGoogle, label: "example.com" },
  ],
  autonomy: "Asks for approval before publishing or spending",
}

const meta = {
  title: "AI Chat/Screen/Agent header",
  component: AgentHeader,
  tags: ["autodocs"],
  args: {
    agent: paidMedia,
    defaultTitle: "Holiday campaign",
    onTitleChange: fn(),
    onNewConversation: fn(),
    onOpenHistory: fn(),
    onFavoriteChange: fn(),
    onOpenSettings: fn(),
  },
  argTypes: {
    status: {
      control: "select",
      options: ["idle", "working", "waiting", "failed", "disconnected"],
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className="max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl bg-background ring-1 ring-border"
        style={{ width: 760, height: 72, ...parameters.frame }}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AgentHeader>

export default meta
type Story = StoryObj<typeof meta>

const statusOf = (canvasElement: HTMLElement) =>
  canvasElement.querySelector<HTMLElement>('[data-slot="agent-status"]')

const strokeOf = (button: HTMLElement) =>
  button.querySelector("svg")?.getAttribute("stroke-width")

/* No label. The buttons are named by the tooltip, below, after 400 ms; the star toggles with `aria-pressed`. */
export const Idle: Story = {
  name: "Stopped",
  play: async ({ args, canvas, canvasElement }) => {
    await expect(statusOf(canvasElement)).toBeNull()
    await expect(
      canvas.getByRole("button", {
        name: "Paid media. See what this agent does",
      }),
    ).toHaveAttribute("aria-haspopup", "dialog")
    const fresh = canvas.getByRole("button", { name: "New conversation" })
    await expect(strokeOf(fresh)).toBe("1.75")
    await expect(
      strokeOf(canvas.getByRole("button", { name: "Favorite" })),
    ).toBe("2")
    await expect(
      strokeOf(canvas.getByRole("button", { name: "More options" })),
    ).toBe("1.25")
    const hovered = performance.now()
    await userEvent.hover(fresh)
    const tip = await screen.findByRole("tooltip")
    await expect(performance.now() - hovered).toBeGreaterThanOrEqual(390)
    await waitFor(() => expect(tip).toBeVisible())
    await expect(tip).toHaveTextContent("New conversation")
    await expect(tip).toHaveAttribute("data-side", "bottom")
    await userEvent.click(fresh)
    await expect(args.onNewConversation).toHaveBeenCalledOnce()
    await userEvent.click(
      canvas.getByRole("button", { name: "Past conversations" }),
    )
    await expect(args.onOpenHistory).toHaveBeenCalledOnce()
    const star = canvas.getByRole("button", { name: "Favorite" })
    await expect(star).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(star)
    await expect(star).toHaveAttribute("aria-pressed", "true")
    await expect(args.onFavoriteChange).toHaveBeenCalledWith(true)
    await userEvent.click(star)
    await userEvent.unhover(star)
    star.blur()
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull())
  },
}

const chipStory = (
  status: "working" | "waiting" | "failed" | "disconnected",
  label: string,
  tone: string,
): NonNullable<Story["play"]> =>
  async function play({ canvas, canvasElement }) {
    const chip = statusOf(canvasElement)
    await expect(chip).toHaveTextContent(label)
    await expect(chip).toHaveAttribute("aria-hidden", "true")
    const dot = chip?.querySelector('[data-slot="status-dot"]')
    await expect(dot).toHaveAttribute("data-tone", tone)
    await expect(dot?.className.includes("animate-pulse")).toBe(
      status === "working",
    )
    await expect(
      canvas.getByRole("button", {
        name: `Paid media, ${label.toLowerCase()}. See what this agent does`,
      }),
    ).toBeVisible()
  }

export const Working: Story = {
  name: "Working (pulsing blue dot)",
  args: { status: "working" },
  play: chipStory("working", "Working", "info"),
}

export const Waiting: Story = {
  name: "Waiting for you (amber)",
  args: { status: "waiting" },
  play: chipStory("waiting", "Waiting for you", "warning"),
}

export const Failed: Story = {
  name: "Failed (red)",
  args: { status: "failed" },
  play: chipStory("failed", "Failed", "danger"),
}

/* Amber, because the person has to reconnect. With `title` and no `onTitleChange`, the title is read-only. */
export const Disconnected: Story = {
  name: "Account disconnected",
  args: {
    status: "disconnected",
    title: "Holiday campaign",
    defaultTitle: undefined,
    onTitleChange: undefined,
  },
  play: async (context) => {
    await chipStory("disconnected", "Account disconnected", "warning")(context)
    const { canvas, canvasElement } = context
    await expect(
      canvas.queryByRole("button", { name: "Holiday campaign" }),
    ).toBeNull()
    const title = canvasElement.querySelector(
      '[data-slot="conversation-title"]',
    )
    await expect(title?.tagName).toBe("SPAN")
    await expect(title).toHaveAttribute("title", "Holiday campaign")
    await expect(
      canvas.queryByText("Double-click or press Enter to rename"),
    ).toBeNull()
    await userEvent.dblClick(title as HTMLElement)
    await expect(canvas.queryByRole("textbox")).toBeNull()
    await userEvent.click(canvas.getByRole("button", { name: "More options" }))
    await expect(
      screen.queryByRole("menuitem", { name: "Rename conversation" }),
    ).toBeNull()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Enter or a click on the name opens it; Esc closes and refocuses the name. "Agent settings" closes it before opening the settings. */
export const AboutOpen: Story = {
  name: "“About this agent” popover open",
  args: { status: "working" },
  parameters: { frame: { height: 500 } },
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Paid media, working. See what this agent does",
    })
    trigger.focus()
    await userEvent.keyboard("{Enter}")
    const about = await screen.findByRole("dialog", { name: "Paid media" })
    await waitFor(() => expect(about).toBeVisible())
    await expect(trigger).toHaveAttribute("aria-expanded", "true")
    const panel = within(about)
    await expect(panel.getByText("Can do")).toBeVisible()
    await expect(panel.getByText("Pause ads, with your approval")).toBeVisible()
    await expect(panel.getByText("Publish organic posts")).toBeVisible()
    await expect(panel.getByText("example.com")).toBeVisible()
    await expect(
      panel.getByText("Asks for approval before publishing or spending"),
    ).toBeVisible()
    await expect(
      panel.getByRole("button", { name: "Agent settings" }),
    ).toHaveFocus()
    const box = about.getBoundingClientRect()
    const avatar = trigger.querySelector('[data-slot="agent-avatar"]')
    await expect(
      Math.abs(box.left - (avatar?.getBoundingClientRect().left ?? 0)),
    ).toBeLessThanOrEqual(1)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    const again = await screen.findByRole("dialog", { name: "Paid media" })
    await userEvent.click(
      within(again).getByRole("button", { name: "Agent settings" }),
    )
    await expect(args.onOpenSettings).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await userEvent.click(trigger)
    const open = await screen.findByRole("dialog", { name: "Paid media" })
    await waitFor(() => expect(open).toBeVisible())
    ;(document.activeElement as HTMLElement | null)?.blur()
    await expect(open).toBeVisible()
  },
}

/* Double-click, Enter or F2 on the title. Enter saves and Esc cancels, with the focus back; leaving the field also saves. */
export const Renaming: Story = {
  name: "Renaming the conversation",
  args: { status: "working" },
  play: async ({ args, canvas }) => {
    const title = canvas.getByRole("button", { name: "Holiday campaign" })
    await expect(title).toHaveAccessibleDescription(
      "Double-click or press Enter to rename",
    )
    await userEvent.dblClick(title)
    let input = canvas.getByRole("textbox", { name: "Conversation name" })
    await expect(input).toHaveFocus()
    await expect(input).toHaveValue("Holiday campaign")
    await userEvent.keyboard("Another name{Escape}")
    const kept = canvas.getByRole("button", { name: "Holiday campaign" })
    await expect(kept).toHaveFocus()
    await expect(kept).toHaveAttribute("title", "Holiday campaign")
    await expect(args.onTitleChange).not.toHaveBeenCalled()
    await userEvent.keyboard("{F2}")
    input = canvas.getByRole("textbox", { name: "Conversation name" })
    await expect(input).toHaveFocus()
    await userEvent.clear(input)
    await userEvent.type(input, "Holiday")
    input.blur()
    await expect(args.onTitleChange).toHaveBeenCalledWith("Holiday")
    const blurred = canvas.getByRole("button", { name: "Holiday" })
    await expect(blurred).not.toHaveFocus()
    blurred.focus()
    await userEvent.keyboard("{Enter}")
    input = canvas.getByRole("textbox", { name: "Conversation name" })
    await userEvent.clear(input)
    await userEvent.type(input, "Holiday 2026 campaign{Enter}")
    await expect(args.onTitleChange).toHaveBeenCalledWith(
      "Holiday 2026 campaign",
    )
    const renamed = canvas.getByRole("button", {
      name: "Holiday 2026 campaign",
    })
    await expect(renamed).toHaveFocus()
    await userEvent.dblClick(renamed)
    await expect(
      canvas.getByRole("textbox", { name: "Conversation name" }),
    ).toHaveValue("Holiday 2026 campaign")
  },
}

/* Below 480px, the top buttons move into the ⋯; the ones that toggle become checkbox items. */
export const Narrow: Story = {
  name: "Narrow (actions in the menu)",
  args: {
    status: "working",
    panelOpen: false,
    onPanelOpenChange: fn(),
    leading: <IconAction label="Open menu" icon={IconLayoutSidebar} />,
  },
  parameters: { frame: { width: 420, height: 330 } },
  play: async ({ args, canvas, canvasElement }) => {
    const header = canvasElement.querySelector('[data-slot="agent-header"]')
    await waitFor(() => expect(header).toHaveAttribute("data-folded"))
    await expect(
      canvas.queryByRole("button", { name: "New conversation" }),
    ).toBeNull()
    const more = canvas.getByRole("button", { name: "More options" })
    await userEvent.click(more)
    await expect(more).toHaveAttribute("aria-expanded", "true")
    const menu = await screen.findByRole("menu")
    const items = Array.from(menu.querySelectorAll('[role^="menuitem"]'))
    await expect(items.map((item) => item.textContent)).toEqual([
      "New conversation",
      "Past conversations",
      "Side panel",
      "Favorite",
      "About this agent",
      "Rename conversation",
    ])
    const panelItem = within(menu).getByRole("menuitemcheckbox", {
      name: "Side panel",
    })
    await expect(panelItem).toHaveAttribute("aria-checked", "false")
    await expect(
      within(menu).getByRole("menuitemcheckbox", { name: "Favorite" }),
    ).toHaveAttribute("aria-checked", "false")
    await userEvent.click(panelItem)
    await expect(args.onPanelOpenChange).toHaveBeenCalledWith(true)
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await userEvent.click(more)
    await userEvent.click(
      await screen.findByRole("menuitemcheckbox", { name: "Favorite" }),
    )
    await expect(args.onFavoriteChange).toHaveBeenCalledWith(true)
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await userEvent.click(more)
    const star = await screen.findByRole("menuitemcheckbox", {
      name: "Favorite",
    })
    await expect(star).toHaveAttribute("aria-checked", "true")
    await userEvent.click(star)
    await expect(args.onFavoriteChange).toHaveBeenLastCalledWith(false)
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await userEvent.click(more)
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "New conversation" }),
    )
    await expect(args.onNewConversation).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await userEvent.click(more)
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "About this agent" }),
    )
    const about = await screen.findByRole("dialog", { name: "Paid media" })
    await waitFor(() => expect(about).toBeVisible())
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await waitFor(() =>
      expect(header?.contains(document.activeElement)).toBe(true),
    )
    await userEvent.click(more)
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Rename conversation" }),
    )
    await waitFor(() =>
      expect(
        canvas.getByRole("textbox", { name: "Conversation name" }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard("{Escape}")
    await userEvent.click(more)
    const last = await screen.findByRole("menu")
    await waitFor(() => expect(last).toBeVisible())
  },
}

const narrowHeader = createRef<HTMLElement>()

/* The user's ref gets the top, and its width still folds the actions into the ⋯. */
export const NarrowWithRef: Story = {
  name: "Narrow, with a ref",
  parameters: { frame: { width: 420 } },
  render: (args) => <AgentHeader {...args} ref={narrowHeader} />,
  play: async ({ canvas, canvasElement }) => {
    const header = canvasElement.querySelector('[data-slot="agent-header"]')
    await expect(narrowHeader.current).toBe(header)
    await waitFor(() => expect(header).toHaveAttribute("data-folded"))
    await expect(
      canvas.queryByRole("button", { name: "New conversation" }),
    ).toBeNull()
  },
}

/* The first frame of a narrow top is already folded: the actions don't show up only to disappear next. */
export const NarrowFirstFrame: Story = {
  name: "Narrow from the first frame",
  parameters: { frame: { width: 420 } },
  render: () => <div data-testid="host" />,
  play: async ({ args, canvas }) => {
    const host = canvas.getByTestId("host")
    const root = createRoot(host)
    try {
      flushSync(() => root.render(<AgentHeader {...args} />))
      await expect(
        host.querySelector('[data-slot="agent-header"]'),
      ).toHaveAttribute("data-folded")
      await expect(
        within(host).queryByRole("button", { name: "New conversation" }),
      ).toBeNull()
    } finally {
      root.unmount()
    }
  },
}

const textWidth = (element: HTMLElement) => {
  const range = document.createRange()
  range.selectNodeContents(element)
  return range.getBoundingClientRect().width
}

/* A long title only gets the leftover space and truncates alone: the agent's name doesn't lose a letter. */
export const LongTitle: Story = {
  name: "Long title (the name stays whole)",
  args: {
    status: "working",
    defaultTitle:
      "Holiday campaign with the Gift Kit and free shipping to the Northeast",
  },
  parameters: { frame: { width: 560 } },
  play: async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole("button", {
      name: "Paid media, working. See what this agent does",
    })
    const name = trigger.querySelector<HTMLElement>(".truncate")
    const title = canvasElement.querySelector<HTMLElement>(
      '[data-slot="conversation-title"]',
    )
    if (!name || !title) throw new Error("name or title missing")
    await expect(textWidth(title)).toBeGreaterThan(
      title.getBoundingClientRect().width,
    )
    await expect(textWidth(name)).toBeLessThanOrEqual(
      name.getBoundingClientRect().width,
    )
  },
}

/* Without a title, the name takes the row up to the buttons instead of stopping at 60%. */
export const LongNameWithoutTitle: Story = {
  name: "Long name, no title",
  args: {
    agent: { name: "Customer research and interviews", hue: "uranus" },
    defaultTitle: undefined,
    leading: <IconAction label="Open menu" icon={IconLayoutSidebar} />,
  },
  parameters: { frame: { width: 360 } },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: /^Customer research and interviews/,
    })
    const name = trigger.querySelector<HTMLElement>(".truncate")
    if (!name) throw new Error("name missing")
    await expect(textWidth(name)).toBeLessThanOrEqual(
      name.getBoundingClientRect().width,
    )
  },
}
