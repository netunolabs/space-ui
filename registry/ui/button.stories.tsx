import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconArrowRight,
  IconDots,
  IconLoader2,
  IconPlus,
  IconRefresh,
  IconSend,
  IconTrash,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor } from "storybook/test"

import { Button, type ButtonProps } from "./button"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "./menu"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip"

const meta = {
  title: "Components/Button",
  component: Button,
  tags: ["autodocs"],
  args: { children: "Publish post" },
  argTypes: {
    variant: {
      control: "select",
      options: [
        "default",
        "secondary",
        "outline",
        "ghost",
        "quiet",
        "raised",
        "link",
        "destructive",
      ],
    },
    size: {
      control: "select",
      options: [
        "xs",
        "sm",
        "compact",
        "default",
        "lg",
        "xl",
        "icon-xs",
        "icon-sm",
        "icon",
        "icon-lg",
      ],
    },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button>Publish post</Button>
      <Button variant="secondary">Save draft</Button>
      <Button variant="outline">Preview</Button>
      <Button variant="ghost">Cancel</Button>
      <Button variant="link">View campaign</Button>
      <Button variant="destructive">Delete ad</Button>
    </div>
  ),
}

export const Sizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="xs">xs</Button>
      <Button size="sm">sm</Button>
      <Button size="default">default</Button>
      <Button size="lg">lg</Button>
      <Button size="xl">xl</Button>
    </div>
  ),
}

export const WithIcon: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button>
        <IconPlus /> New campaign
      </Button>
      <Button variant="outline">
        Next step <IconArrowRight />
      </Button>
      <Button variant="destructive">
        <IconTrash /> Delete
      </Button>
    </div>
  ),
}

export const IconOnly: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="icon-sm" variant="outline" aria-label="Add">
        <IconPlus />
      </Button>
      <Button size="icon" aria-label="Add">
        <IconPlus />
      </Button>
      <Button size="icon-lg" variant="secondary" aria-label="Add">
        <IconPlus />
      </Button>
    </div>
  ),
}

export const Disabled: Story = {
  args: { disabled: true },
}

export const AsLink: Story = {
  render: () => (
    <Button render={<a href="#campaigns" />} variant="outline">
      Open campaigns
    </Button>
  ),
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/* From the ui-sdk: an onClick that returns a Promise leaves the button pending. */
export const Pending: Story = {
  render: () => (
    <Button onClick={() => wait(2000)} pendingAnnouncement="Publishing">
      <IconSend data-show="idle" />
      <IconLoader2 data-show="pending" className="animate-spin" />
      Publish post
    </Button>
  ),
}

export const FocusableWhenDisabled: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-2">
      <Button disabled focusableWhenDisabled aria-describedby="hint-publish">
        Publish post
      </Button>
      <p id="hint-publish" className="text-sm text-muted-foreground">
        Add a caption to publish.
      </p>
    </div>
  ),
}

const disabledVariants = [
  "secondary",
  "outline",
  "ghost",
  "quiet",
  "raised",
  "link",
  "destructive",
] as const

const onPublish = fn()

const variantHoverClasses = (button: HTMLElement) =>
  [...button.classList].filter((name) => name.startsWith("hover:"))

/* Disabled with `hoverableWhenDisabled`, the button stays in the Tab order and gets the pointer, without the variant's hover: the Tooltip says why. */
export const HoverableWhenDisabled: Story = {
  name: "Disabled, with the reason in a tooltip",
  render: function Render() {
    const [caption, setCaption] = React.useState(false)
    return (
      <div className="flex flex-col items-start gap-3">
        <div className="flex items-center gap-2">
          <Tooltip disabled={caption}>
            <TooltipTrigger
              render={
                <Button
                  disabled={!caption}
                  hoverableWhenDisabled
                  onClick={onPublish}
                />
              }
            >
              Publish post
            </TooltipTrigger>
            <TooltipContent side="right">
              Add a caption to publish
            </TooltipContent>
          </Tooltip>
          <Button variant="outline" onClick={() => setCaption(true)}>
            Add caption
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {disabledVariants.map((variant) => (
            <Button
              key={variant}
              variant={variant}
              disabled
              hoverableWhenDisabled
            >
              {variant}
            </Button>
          ))}
        </div>
      </div>
    )
  },
  play: async ({ canvas }) => {
    onPublish.mockClear()
    const publish = canvas.getByRole("button", { name: "Publish post" })
    await expect(publish).not.toBeDisabled()
    await expect(publish).toHaveAttribute("aria-disabled", "true")
    await expect(getComputedStyle(publish).pointerEvents).toBe("auto")
    await expect(variantHoverClasses(publish)).toEqual([])
    for (const variant of disabledVariants) {
      const button = canvas.getByRole("button", { name: variant })
      await expect(getComputedStyle(button).pointerEvents).toBe("auto")
      await expect(variantHoverClasses(button)).toEqual([])
    }
    await userEvent.hover(publish)
    const tooltip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tooltip).toBeVisible())
    await expect(tooltip).toHaveTextContent("Add a caption to publish")
    await userEvent.click(publish)
    await expect(onPublish).not.toHaveBeenCalled()
    await userEvent.unhover(publish)
    await userEvent.click(canvas.getByRole("button", { name: "Add caption" }))
    await waitFor(() => expect(publish).not.toHaveAttribute("aria-disabled"))
    await expect(publish).toHaveClass("hover:bg-primary/90")
    await userEvent.click(publish)
    await expect(onPublish).toHaveBeenCalledTimes(1)
    publish.blur()
  },
}

/* The raised button of chat requests: no border, with the control background and shadow (`--control`, `--control-shadow`). */
export const Raised: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="raised" size="sm">
        Adjust values
      </Button>
      <Button variant="raised" size="sm" disabled>
        Decline
      </Button>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const adjust = canvas.getByRole("button", { name: "Adjust values" })
    await expect(adjust).toHaveAttribute("data-variant", "raised")
    const probe = document.createElement("div")
    probe.className = "bg-control shadow-control"
    canvasElement.append(probe)
    try {
      const token = getComputedStyle(probe)
      const look = getComputedStyle(adjust)
      await expect(look.borderTopWidth).toBe("0px")
      await expect(look.boxShadow).not.toBe("none")
      await expect(look.boxShadow).toBe(token.boxShadow)
      await expect(look.backgroundColor).toBe(token.backgroundColor)
    } finally {
      probe.remove()
    }
  },
}

/* The author's data-slot beats the ui-sdk `button`, with `render` and as a trigger; in `render`, object or function, the element's beats Button's. */
export const AuthorSlot: Story = {
  name: "Author's data-slot",
  render: function Render() {
    const [sent, setSent] = React.useState(false)
    return (
      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(true)
        }}
      >
        <Button type="submit" data-slot="composer-send">
          {sent ? "Sent" : "Send"}
        </Button>
        <Button
          variant="raised"
          data-slot="queue-link"
          render={<a href="#queue" />}
        >
          View queue
        </Button>
        <Button
          variant="raised"
          data-slot="queue-link"
          render={(props) => <a {...props} href="#queue" />}
        >
          Open queue
        </Button>
        <Button
          variant="raised"
          data-slot="queue-link"
          render={<a href="#queue" data-slot="queue-anchor" />}
        >
          Previous queue
        </Button>
        <Button
          variant="raised"
          data-slot="queue-link"
          render={(props) => (
            <a data-slot="queue-anchor" href="#queue" {...props} />
          )}
        >
          Next queue
        </Button>
        <Tooltip>
          <TooltipTrigger
            render={<Button variant="outline" data-slot="history-toggle" />}
          >
            History
          </TooltipTrigger>
          <TooltipContent>Past conversations</TooltipContent>
        </Tooltip>
        <Button variant="ghost">Cancel</Button>
      </form>
    )
  },
  play: async ({ canvas }) => {
    const send = canvas.getByRole("button", { name: "Send" })
    await expect(send).toHaveAttribute("data-slot", "composer-send")
    await expect(send).toHaveAttribute("type", "submit")
    await userEvent.click(send)
    await expect(send).toHaveTextContent("Sent")
    for (const [name, slot] of [
      ["View queue", "queue-link"],
      ["Open queue", "queue-link"],
      ["Previous queue", "queue-anchor"],
      ["Next queue", "queue-anchor"],
    ])
      await expect(canvas.getByRole("link", { name })).toHaveAttribute(
        "data-slot",
        slot,
      )
    await expect(
      canvas.getByRole("button", { name: /History/ }),
    ).toHaveAttribute("data-slot", "history-toggle")
    await expect(
      canvas.getByRole("button", { name: "Cancel" }),
    ).toHaveAttribute("data-slot", "button")
    send.blur()
  },
}

const tokenStyle = (root: HTMLElement, className: string) => {
  const probe = document.createElement("span")
  probe.className = className
  root.append(probe)
  const style = getComputedStyle(probe)
  const read = { color: style.color, backgroundColor: style.backgroundColor }
  probe.remove()
  return read
}

/* 28px, 13px and a 14px icon: the buttons of chat bars and cards, with any variant. */
export const Compact: Story = {
  name: "Compact (28px)",
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="raised" size="compact">
        Review again
      </Button>
      <Button size="compact">Publish 1 post</Button>
      <Button variant="quiet" size="compact">
        <IconRefresh /> Try again
      </Button>
    </div>
  ),
  play: async ({ canvas }) => {
    const raised = canvas.getByRole("button", { name: "Review again" })
    const primary = canvas.getByRole("button", { name: "Publish 1 post" })
    const withIcon = canvas.getByRole("button", { name: "Try again" })
    for (const button of [raised, primary, withIcon]) {
      await expect(button).toHaveAttribute("data-size", "compact")
      await expect(button.getBoundingClientRect().height).toBe(28)
      await expect(getComputedStyle(button).fontSize).toBe("13px")
    }
    await expect(getComputedStyle(raised).paddingLeft).toBe("10px")
    await expect(getComputedStyle(withIcon).paddingLeft).toBe("8px")
    const icon = withIcon.querySelector("svg") as SVGElement
    await expect(icon.getBoundingClientRect().width).toBe(14)
  },
}

/* The ghost of secondary chat actions: text in the icon tone that goes to the text color on hover. */
export const Quiet: Story = {
  name: "Quiet",
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="quiet" size="compact">
        View details
      </Button>
      <Button variant="quiet" size="icon-sm" aria-label="More actions">
        <IconDots />
      </Button>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const details = canvas.getByRole("button", { name: "View details" })
    await expect(details).toHaveAttribute("data-variant", "quiet")
    const icon = tokenStyle(canvasElement, "text-icon").color
    const foreground = tokenStyle(canvasElement, "text-foreground").color
    const accent = tokenStyle(canvasElement, "bg-accent").backgroundColor
    await expect(getComputedStyle(details).color).toBe(icon)
    await expect(getComputedStyle(details).backgroundColor).toBe(
      "rgba(0, 0, 0, 0)",
    )
    await expect(details).toHaveClass(
      "hover:bg-accent",
      "hover:text-foreground",
    )
    await expect(foreground).not.toBe(icon)
    await expect(accent).not.toBe("rgba(0, 0, 0, 0)")
  },
}

/* The ui-sdk part puts its data-slot over the props: the author's goes on the `render` element, and one set on the trigger is lost. */
export const TriggerSlot: Story = {
  name: "data-slot on triggers",
  render: () => (
    <div className="flex flex-wrap items-center gap-2">
      <Menu>
        <MenuTrigger
          render={
            <Button variant="raised" size="compact" data-slot="send-options" />
          }
        >
          Send options
        </MenuTrigger>
        <MenuContent>
          <MenuItem value="schedule">Schedule send</MenuItem>
        </MenuContent>
      </Menu>
      <Popover>
        <PopoverTrigger
          render={
            <button
              type="button"
              data-slot="conversation-outline"
              className="h-7 rounded-lg px-2 text-[13px]"
            />
          }
        >
          Outline
        </PopoverTrigger>
        <PopoverContent aria-label="Conversation outline">
          Three requests in this conversation.
        </PopoverContent>
      </Popover>
      <Menu>
        <MenuTrigger
          aria-label="Add to the request"
          render={
            <TipButton
              tip="Add to the request"
              variant="quiet"
              size="icon-sm"
              data-slot="composer-menu"
            />
          }
        >
          <IconPlus />
        </MenuTrigger>
        <MenuContent>
          <MenuItem value="file">File</MenuItem>
        </MenuContent>
      </Menu>
      <Popover>
        <PopoverTrigger
          render={(props) => (
            <Button
              {...props}
              variant="quiet"
              size="compact"
              data-slot="model-picker"
            />
          )}
        >
          Model
        </PopoverTrigger>
        <PopoverContent aria-label="Model and reasoning">
          Orbit 2
        </PopoverContent>
      </Popover>
      <Tooltip>
        <TooltipTrigger
          data-slot="history-toggle"
          render={<Button variant="quiet" size="compact" />}
        >
          History
        </TooltipTrigger>
        <TooltipContent>Past conversations</TooltipContent>
      </Tooltip>
    </div>
  ),
  play: async ({ canvas }) => {
    const send = canvas.getByRole("button", { name: "Send options" })
    await expect(send).toHaveAttribute("data-slot", "send-options")
    await expect(
      canvas.getByRole("button", { name: "Outline" }),
    ).toHaveAttribute("data-slot", "conversation-outline")
    const add = canvas.getByRole("button", { name: "Add to the request" })
    await expect(add).toHaveAttribute("data-slot", "composer-menu")
    await expect(canvas.getByRole("button", { name: "Model" })).toHaveAttribute(
      "data-slot",
      "model-picker",
    )
    await expect(
      canvas.getByRole("button", { name: /History/ }),
    ).toHaveAttribute("data-slot", "tooltip-trigger")
    await userEvent.click(send)
    await waitFor(() => expect(screen.getByRole("menu")).toBeVisible())
    await expect(send).toHaveAttribute("aria-expanded", "true")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(send).toHaveFocus())
    add.focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(screen.getByRole("menu")).toBeVisible())
    await expect(add).toHaveAttribute("aria-expanded", "true")
    await expect(add).toHaveAttribute("data-slot", "composer-menu")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(add).toHaveFocus())
    add.blur()
  },
}

/* A trigger shared by two, like IconAction in a MenuTrigger: the Menu props, with the author's data-slot, reach the Button. */
function TipButton({ tip, ...props }: ButtonProps & { tip: string }) {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button {...props} />} />
      <TooltipContent>{tip}</TooltipContent>
    </Tooltip>
  )
}
