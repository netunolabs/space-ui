import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconCheck } from "@tabler/icons-react"
import type * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { AgentAvatar } from "@/components/ui/ai-chat/agent-avatar"
import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import { Button } from "@/components/ui/button"

import { ItemList, ItemRow } from "./item-list"

const open = fn()
const approve = fn()
const read = fn()

const meta = {
  title: "App/Navigation/Item list",
  component: ItemList,
  tags: ["autodocs"],
  args: { title: "Waiting for you" },
  render: (args) => (
    <ItemList {...args}>
      <ItemRow
        media={<AgentAvatar hue="tide" size={32} />}
        title="Paid media"
        note="14:32"
        detail="Wants to move $400 from the search campaign to the carousel until Sunday."
        href="#paid-media"
        action={
          <Button size="compact" onClick={approve}>
            Approve
          </Button>
        }
      />
      <ItemRow
        media={<PersonAvatar name="Ana Ribeiro" size={32} />}
        title="Ana Ribeiro"
        note="yesterday"
        detail="Can we move the launch to Thursday?"
        onOpen={open}
        hoverAction={
          <IconAction label="Mark as read" icon={IconCheck} onClick={read} />
        }
      />
    </ItemList>
  ),
  decorators: [
    (Story) => (
      <div className="w-[36rem] max-w-full p-2">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ItemList>

export default meta
type Story = StoryObj<typeof meta>

/* The whole row opens the item, and its buttons act on their own. */
export const Default: Story = {
  name: "Default",
  play: async ({ canvasElement }) => {
    open.mockClear()
    approve.mockClear()
    read.mockClear()
    const canvas = within(canvasElement)
    await expect(
      canvas.getByRole("region", { name: "Waiting for you" }),
    ).toBeVisible()
    await expect(canvas.getByRole("link")).toHaveAttribute(
      "href",
      "#paid-media",
    )
    const row = canvas.getAllByRole("listitem")[1]
    const box = row.getBoundingClientRect()
    document
      .elementFromPoint(box.left + 60, box.top + 40)
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
    await expect(open).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "Approve" }))
    await expect(approve).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "Mark as read" }))
    await expect(read).toHaveBeenCalledOnce()
    await expect(open).toHaveBeenCalledOnce()
  },
}

export const HoverActions: Story = {
  name: "Actions on focus",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const action = canvas.getByRole("button", { name: "Mark as read" })
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    await expect(canvas.getByRole("button", { name: /^Ana/ })).toHaveFocus()
    await waitFor(() =>
      expect(
        getComputedStyle(action.closest("span.opacity-0") as Element).opacity,
      ).toBe("1"),
    )
  },
}

/* Without a link or a button, the row only shows. */
export const Static: Story = {
  name: "Static",
  args: { title: undefined, "aria-label": "Members" },
  render: (args) => (
    <ItemList {...args}>
      <ItemRow
        media={<PersonAvatar name="Leo Martins" size={32} />}
        title="Leo Martins"
        detail="Marketing"
      />
    </ItemList>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    await expect(canvas.queryByRole("link")).toBeNull()
    await expect(canvas.queryByRole("button")).toBeNull()
  },
}

/* Like a router's: it calls `onClick` and changes the page by itself. */
function Link({
  to,
  onClick,
  children,
  ...props
}: React.ComponentProps<"a"> & { to: string }) {
  return (
    <a
      {...props}
      href={to}
      data-router=""
      onClick={(event) => {
        onClick?.(event)
        event.preventDefault()
      }}
    >
      {children}
    </a>
  )
}

/* The router's link takes the place of the `<a>`, and `onOpen` runs once. */
export const RouterLink: Story = {
  name: "With the router's link",
  args: { title: undefined, "aria-label": "Messages" },
  render: (args) => (
    <ItemList {...args}>
      <ItemRow
        title="Ana Ribeiro"
        detail="Can we move the launch to Thursday?"
        render={<Link to="/ana" />}
        onOpen={open}
      />
    </ItemList>
  ),
  play: async ({ canvasElement }) => {
    open.mockClear()
    const link = within(canvasElement).getByRole("link", {
      name: "Ana Ribeiro",
    })
    await expect(link).toHaveAttribute("data-router")
    await userEvent.click(link)
    await expect(open).toHaveBeenCalledOnce()
  },
}
