import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBell,
  IconBellRinging,
  IconCopy,
  IconDots,
  IconPencil,
  IconRefresh,
  IconStar,
  IconThumbDown,
  IconThumbUp,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, screen, spyOn, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu"

import { AnnouncerContext } from "./announcer"
import { CopyAction, IconAction, useCopy } from "./icon-action"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const meta = {
  title: "AI Chat/Base/Icon button",
  component: IconAction,
  tags: ["autodocs"],
  args: { label: "Try again", icon: IconRefresh, onClick: fn() },
  argTypes: { size: { control: "select", options: ["xs", "sm"] } },
} satisfies Meta<typeof IconAction>

export default meta
type Story = StoryObj<typeof meta>

/* The tooltip gives the name; with keyboard focus it opens too. 24px tall, 12px/500. */
export const Default: Story = {
  name: "Default",
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: "Try again" })
    await expect(button).toHaveAttribute("data-slot", "icon-action")
    await expect(button.querySelector("svg")).toHaveAttribute(
      "stroke-width",
      "1.75",
    )
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledOnce()
    await userEvent.tab()
    await userEvent.tab({ shift: true })
    const tooltip = screen.getByRole("tooltip")
    await waitFor(() => expect(tooltip).toBeVisible())
    await expect(tooltip).toHaveTextContent("Try again")
    await expect(tooltip.offsetHeight).toBe(24)
    await expect(getComputedStyle(tooltip).fontWeight).toBe("500")
  },
}

/* xs (24px) in the message action bar, sm (28px) in bars and headers. */
export const Sizes: Story = {
  name: "Sizes",
  render: () => (
    <div className="flex items-center gap-3">
      <IconAction size="xs" label="Edit" icon={IconPencil} />
      <IconAction size="sm" label="Edit" icon={IconPencil} />
    </div>
  ),
  play: async ({ canvas }) => {
    const [xs, sm] = canvas.getAllByRole("button", { name: "Edit" })
    await expect(xs.getBoundingClientRect().height).toBe(24)
    await expect(sm.getBoundingClientRect().height).toBe(28)
  },
}

/* With `pressed`, it toggles: the name stays the same and `aria-pressed` gives the state. */
export const Toggle: Story = {
  name: "Toggle",
  render: function Render() {
    const [notify, setNotify] = React.useState(false)
    return (
      <IconAction
        label="Notify when it finishes"
        icon={notify ? IconBellRinging : IconBell}
        pressed={notify}
        onPressedChange={setNotify}
      />
    )
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Notify when it finishes",
    })
    await expect(button).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-pressed", "false")
  },
}

/* The shortcut shows in the tooltip in a Kbd, and the button gets `aria-keyshortcuts`. */
export const WithShortcut: Story = {
  name: "With shortcut",
  args: { label: "More actions", icon: IconDots, shortcut: "mod+." },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "More actions" })
    await expect(button.getAttribute("aria-keyshortcuts")).toMatch(
      /^(Meta|Control)\+\.$/,
    )
    await userEvent.hover(button)
    const tooltip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tooltip).toBeVisible())
    const key = tooltip.querySelector("kbd")
    await expect(key).toHaveTextContent(/(⌘|Ctrl\+)\./)
    await expect(key).toHaveAttribute("data-variant", "inverse")
    await expect(key).toHaveAttribute("aria-hidden", "true")
  },
}

/* `tooltip` is the short text and `label` the full name; `align="end"` puts the tooltip at the end edge, as at the tip of the bar. */
export const ShortTooltip: Story = {
  name: "Short, aligned tooltip",
  render: () => (
    <div className="flex w-64 justify-end">
      <IconAction
        size="xs"
        label="More message actions"
        tooltip="More"
        align="end"
        side="bottom"
        icon={IconDots}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", {
      name: "More message actions",
    })
    await expect(button).not.toHaveAccessibleDescription()
    await userEvent.hover(button)
    const tooltip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tooltip).toBeVisible())
    await expect(tooltip).toHaveTextContent(/^More$/)
    await expect(tooltip).toHaveAttribute("data-align", "end")
    await expect(tooltip).toHaveAttribute("data-side", "bottom")
    await expect(tooltip.getBoundingClientRect().right).toBeCloseTo(
      button.getBoundingClientRect().right,
      0,
    )
    await expect(button).toHaveAccessibleName("More message actions")
    await userEvent.unhover(button)
  },
}

/* With `tooltip`, CopyAction shows the short text at rest and the state name after copying. */
export const CopyShortTooltip: Story = {
  name: "Copy with a short tooltip",
  render: () => (
    <CopyAction
      text="#LumiHolidayKit #HolidayGift"
      label="Copy the post hashtags"
      tooltip="Copy"
    />
  ),
  play: async ({ canvas }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const button = canvas.getByRole("button", {
      name: "Copy the post hashtags",
    })
    await userEvent.hover(button)
    const tooltip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tooltip).toHaveTextContent(/^Copy$/))
    await userEvent.click(button)
    await waitFor(() => expect(button).toHaveAccessibleName("Copied"))
    await expect(tooltip).toHaveTextContent(/^Copied$/)
    await waitFor(
      () => expect(button).toHaveAccessibleName("Copy the post hashtags"),
      { timeout: 3000 },
    )
    write.mockRestore()
    await userEvent.unhover(button)
    button.blur()
  },
}

/* Copies, swaps the icon for the check for 2 s and announces "Caption copied". */
export const Copy: Story = {
  name: "Copy",
  render: () => (
    <CopyAction
      text="Give someone you love the Lumi Holiday Kit. #LumiHolidayKit"
      label="Copy caption"
      announcement="Caption copied"
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const button = canvas.getByRole("button", { name: "Copy caption" })
    await userEvent.click(button)
    await expect(write).toHaveBeenCalledWith(
      "Give someone you love the Lumi Holiday Kit. #LumiHolidayKit",
    )
    const live = canvasElement.querySelector("[data-slot=copy-announcer]")
    await waitFor(() => expect(live).toHaveTextContent("Caption copied"))
    await expect(live).toHaveAttribute("role", "status")
    await expect(live).toHaveAttribute("aria-live", "polite")
    await expect(button).toHaveAttribute("data-copy-state", "copied")
    await expect(button).toHaveAccessibleName("Copied")
    await waitFor(
      () => expect(button).toHaveAttribute("data-copy-state", "idle"),
      { timeout: 3000 },
    )
    await expect(button).toHaveAccessibleName("Copy caption")
    await waitFor(() => expect(live).toBeEmptyDOMElement())
    write.mockRestore()
  },
}

/* If the clipboard refuses, sighted people see it too: the alert and the swapped name for 2 s. */
export const CopyFailed: Story = {
  name: "Copy without permission",
  render: () => <CopyAction text="utm_campaign=holiday_kit_2026" />,
  play: async ({ canvas, canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockRejectedValue(
      new Error("denied"),
    )
    const button = canvas.getByRole("button", { name: "Copy" })
    await userEvent.click(button)
    const live = canvasElement.querySelector("[data-slot=copy-announcer]")
    await waitFor(() => expect(live).toHaveTextContent("Couldn't copy"))
    await expect(button).toHaveAttribute("data-copy-state", "failed")
    await expect(button).toHaveAccessibleName("Couldn't copy")
    await expect(button.querySelector("svg")).toHaveClass(
      "text-status-danger-text",
    )
    button.blur()
    await userEvent.unhover(button)
    await userEvent.hover(button)
    await expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Couldn't copy",
    )
    write.mockRestore()
  },
}

/* A `text` that throws, such as reading a node that is already gone, also becomes the visible, announced failure. */
export const CopyReadFailed: Story = {
  name: "Copy when reading the text fails",
  render: () => (
    <CopyAction
      text={() => {
        throw new Error("The excerpt left the screen")
      }}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const button = canvas.getByRole("button", { name: "Copy" })
    await userEvent.click(button)
    const live = canvasElement.querySelector("[data-slot=copy-announcer]")
    await waitFor(() => expect(live).toHaveTextContent("Couldn't copy"))
    await expect(button).toHaveAttribute("data-copy-state", "failed")
    await expect(write).not.toHaveBeenCalled()
    button.blur()
    write.mockRestore()
  },
}

/* The same `useCopy` on a text button: the state, timing and announcement are those of CopyAction. */
export const TextButton: Story = {
  name: "Copy on a text button",
  render: function Render() {
    const { copy, state, announcer } = useCopy({
      text: "https://example.com/c/holiday-kit#m-42",
      announcement: "Message link copied",
    })
    return (
      <>
        <Button size="sm" variant="outline" onClick={copy}>
          {state === "copied" ? "Link copied" : "Copy message link"}
        </Button>
        {announcer}
      </>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    await userEvent.click(
      canvas.getByRole("button", { name: "Copy message link" }),
    )
    await expect(write).toHaveBeenCalledWith(
      "https://example.com/c/holiday-kit#m-42",
    )
    await expect(
      await canvas.findByRole("button", { name: "Link copied" }),
    ).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=copy-announcer]"),
    ).toHaveTextContent("Message link copied")
    ;(document.activeElement as HTMLElement | null)?.blur()
    write.mockRestore()
  },
}

/* The action bar of a reply: xs, side by side, with the rating toggling. */
export const Toolbar: Story = {
  name: "Action bar",
  render: function Render() {
    const [rating, setRating] = React.useState<"up" | "down" | null>(null)
    return (
      <div className="flex items-center gap-0.5">
        <CopyAction
          size="xs"
          text="I put together the 3 captions."
          label="Copy reply"
        />
        <IconAction size="xs" label="Try again" icon={IconRefresh} />
        <IconAction
          size="xs"
          label="Good reply"
          icon={IconThumbUp}
          pressed={rating === "up"}
          onPressedChange={(on) => setRating(on ? "up" : null)}
        />
        <IconAction
          size="xs"
          label="Bad reply"
          icon={IconThumbDown}
          pressed={rating === "down"}
          onPressedChange={(on) => setRating(on ? "down" : null)}
        />
      </div>
    )
  },
  play: async ({ canvas }) => {
    const up = canvas.getByRole("button", { name: "Good reply" })
    const down = canvas.getByRole("button", { name: "Bad reply" })
    await userEvent.click(up)
    await expect(up).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(down)
    await expect(up).toHaveAttribute("aria-pressed", "false")
    await expect(down).toHaveAttribute("aria-pressed", "true")
  },
}

export const Disabled: Story = {
  name: "Disabled",
  args: { disabled: true },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Try again" })
    await expect(button).toBeDisabled()
  },
}

/* Hover waits 400 ms before the tooltip. A recently open tooltip makes the next one open at once, so the story waits for it to cool down. */
export const HoverDelay: Story = {
  name: "Tooltip delay",
  play: async ({ canvas }) => {
    await wait(500)
    const button = canvas.getByRole("button", { name: "Try again" })
    const start = performance.now()
    await userEvent.hover(button)
    await wait(250)
    await expect(screen.queryByRole("tooltip")).toBeNull()
    const tooltip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tooltip).toBeVisible())
    await expect(performance.now() - start).toBeGreaterThanOrEqual(400)
    await userEvent.unhover(button)
  },
}

/* The default stroke is 1.75; `strokeWidth` changes it for a glyph that needs another. */
export const StrokeWidth: Story = {
  name: "Icon stroke",
  render: () => (
    <div className="flex items-center gap-3">
      <IconAction label="Favorite" icon={IconStar} strokeWidth={1.25} />
      <IconAction label="Copy" icon={IconCopy} />
      <IconAction label="More actions" icon={IconDots} strokeWidth={2} />
    </div>
  ),
  play: async ({ canvas }) => {
    const stroke = (name: string) =>
      canvas
        .getByRole("button", { name })
        .querySelector("svg")
        ?.getAttribute("stroke-width")
    await expect(stroke("Favorite")).toBe("1.25")
    await expect(stroke("Copy")).toBe("1.75")
    await expect(stroke("More actions")).toBe("2")
  },
}

/* With a reason, the button stays in the Tab order with `aria-disabled`, the tooltip describes why and the click does nothing. */
export const DisabledWithReason: Story = {
  name: "Disabled with a reason",
  args: { disabledReason: "Wait for the agent to finish" },
  play: async ({ args, canvas }) => {
    const button = canvas.getByRole("button", { name: "Try again" })
    await expect(button).not.toBeDisabled()
    await expect(button).toHaveAttribute("aria-disabled", "true")
    await userEvent.tab()
    await expect(button).toHaveFocus()
    const tooltip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tooltip).toBeVisible())
    await expect(tooltip).toHaveTextContent("Wait for the agent to finish")
    await expect(button).toHaveAccessibleName("Try again")
    await expect(button).toHaveAccessibleDescription(
      "Wait for the agent to finish",
    )
    await userEvent.click(button)
    await userEvent.keyboard("{Enter}")
    await expect(args.onClick).not.toHaveBeenCalled()
    await expect(button).toHaveFocus()
    button.blur()
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull())
    await expect(getComputedStyle(button).pointerEvents).toBe("auto")
    await expect(button).not.toHaveClass("hover:bg-accent")
    await userEvent.hover(button)
    await waitFor(() => expect(screen.getByRole("tooltip")).toBeVisible())
    await userEvent.unhover(button)
  },
}

/* `pressedStyle="icon"` doesn't fill the background: only the icon goes to the text color, like the "Notify me" bell. */
export const PressedStyle: Story = {
  name: "Toggle the icon only",
  render: function Render() {
    const [starred, setStarred] = React.useState(true)
    const [notify, setNotify] = React.useState(true)
    return (
      <div className="flex items-center gap-3">
        <IconAction
          label="Favorite conversation"
          icon={IconStar}
          pressed={starred}
          onPressedChange={setStarred}
        />
        <IconAction
          label="Notify me when it finishes"
          icon={notify ? IconBellRinging : IconBell}
          pressed={notify}
          onPressedChange={setNotify}
          pressedStyle="icon"
        />
      </div>
    )
  },
  play: async ({ canvas }) => {
    const filled = canvas.getByRole("button", { name: "Favorite conversation" })
    const bell = canvas.getByRole("button", {
      name: "Notify me when it finishes",
    })
    const transparent = "rgba(0, 0, 0, 0)"
    await expect(getComputedStyle(filled).backgroundColor).not.toBe(transparent)
    await expect(getComputedStyle(bell).backgroundColor).toBe(transparent)
    await expect(getComputedStyle(bell).color).toBe(
      getComputedStyle(filled).color,
    )
    await userEvent.click(bell)
    await expect(bell).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(bell)
    await expect(bell).toHaveAttribute("aria-pressed", "true")
    await userEvent.unhover(bell)
    bell.blur()
  },
}

/* As the trigger of a Menu, the button is still `icon-action`: the data-slot of the part that renders it doesn't beat its own. */
export const AsMenuTrigger: Story = {
  name: "Opens a menu",
  render: () => (
    <Menu>
      <MenuTrigger
        render={<IconAction label="More actions" icon={IconDots} />}
      />
      <MenuContent>
        <MenuItem value="rename">Rename conversation</MenuItem>
        <MenuItem value="archive">Archive</MenuItem>
      </MenuContent>
    </Menu>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "More actions" })
    await expect(button).toHaveAttribute("data-slot", "icon-action")
    await userEvent.click(button)
    const menu = await screen.findByRole("menu")
    await waitFor(() => expect(menu).toBeVisible())
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(button).toHaveFocus())
    await expect(button).toHaveAttribute("data-slot", "icon-action")
  },
}

/* Inside AnnouncerContext, useCopy speaks through the app's region and doesn't mount its own. */
export const CopyWithAppAnnouncer: Story = {
  name: "Copy with the app's announcement",
  render: function Render() {
    const [heard, setHeard] = React.useState("")
    return (
      <AnnouncerContext.Provider value={setHeard}>
        <div className="flex items-center gap-3">
          <CopyAction text="#LumiHolidayKit" label="Copy hashtag" />
          <output
            aria-label="Latest app announcement"
            className="text-sm text-muted-foreground"
          >
            {heard}
          </output>
        </div>
      </AnnouncerContext.Provider>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    await expect(
      canvasElement.querySelector("[data-slot=copy-announcer]"),
    ).toBeNull()
    const button = canvas.getByRole("button", { name: "Copy hashtag" })
    await userEvent.click(button)
    await waitFor(() =>
      expect(
        canvas.getByRole("status", { name: "Latest app announcement" }),
      ).toHaveTextContent("Copied"),
    )
    await expect(button).toHaveAttribute("data-copy-state", "copied")
    write.mockRestore()
    button.blur()
  },
}
