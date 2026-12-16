import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconCopy,
  IconDots,
  IconPencil,
  IconPlayerPause,
  IconTrash,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, screen, userEvent, waitFor } from "storybook/test"

import { Button, buttonVariants } from "./button"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuContextTrigger,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "./menu"

const meta = {
  title: "Components/Menu",
  component: Menu,
  tags: ["autodocs"],
} satisfies Meta<typeof Menu>

export default meta
type Story = StoryObj<typeof meta>

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/*
  Actions for an ad. Keyboard: Enter/Space/↓ opens, arrows navigate, → opens the
  submenu, Esc closes one level, typing a letter jumps to the item.
*/
export const Default: Story = {
  render: function Render() {
    const [last, setLast] = React.useState("—")
    return (
      <div className="flex flex-col items-center gap-3">
        <Menu onAction={(value) => setLast(String(value))}>
          <MenuTrigger
            render={<Button variant="outline" size="icon" />}
            aria-label="Ad actions"
          >
            <IconDots />
          </MenuTrigger>
          <MenuContent align="end">
            <MenuItem value="edit" shortcut="mod+e">
              <MenuItemIcon>
                <IconPencil />
              </MenuItemIcon>
              Edit ad
            </MenuItem>
            <MenuItem value="duplicate" shortcut="mod+d">
              <MenuItemIcon>
                <IconCopy />
              </MenuItemIcon>
              Duplicate
            </MenuItem>
            <MenuItem value="pause">
              <MenuItemIcon>
                <IconPlayerPause />
              </MenuItemIcon>
              Pause delivery
            </MenuItem>
            <MenuSeparator />
            <MenuSub>
              <MenuSubTrigger>Move to campaign</MenuSubTrigger>
              <MenuSubContent>
                <MenuItem value="move:summer">Summer 2027</MenuItem>
                <MenuItem value="move:black-friday">Black Friday</MenuItem>
                <MenuItem value="move:brand-awareness" disabled>
                  Brand awareness (ended)
                </MenuItem>
              </MenuSubContent>
            </MenuSub>
            <MenuSeparator />
            <MenuItem value="delete" variant="destructive">
              <MenuItemIcon>
                <IconTrash />
              </MenuItemIcon>
              Delete
            </MenuItem>
          </MenuContent>
        </Menu>
        <p className="text-sm text-muted-foreground">Last action: {last}</p>
      </div>
    )
  },
}

/* As a sheet (`presentation="sheet"`, or `"auto"` on phones), `grabber` puts the grabber at the top; in the popover it doesn't show. */
export const SheetGrabber: Story = {
  name: "Sheet with grabber",
  render: () => (
    <div className="flex gap-3">
      <Menu presentation="sheet">
        <MenuTrigger className={buttonVariants({ variant: "outline" })}>
          Add
        </MenuTrigger>
        <MenuContent grabber>
          <MenuItem value="file">
            <MenuItemIcon>
              <IconCopy />
            </MenuItemIcon>
            Attach file
          </MenuItem>
          <MenuItem value="link">
            <MenuItemIcon>
              <IconPencil />
            </MenuItemIcon>
            Paste link
          </MenuItem>
        </MenuContent>
      </Menu>
      <Menu>
        <MenuTrigger className={buttonVariants({ variant: "outline" })}>
          No popover
        </MenuTrigger>
        <MenuContent grabber>
          <MenuItem value="duplicate">Duplicate</MenuItem>
        </MenuContent>
      </Menu>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Add" }))
    const sheet = await screen.findByRole("menu")
    await expect(sheet).toHaveAttribute("data-presentation", "sheet")
    const grabber = sheet.querySelector("[data-slot=menu-grabber]") as Element
    await expect(grabber).toHaveAttribute("aria-hidden", "true")
    const { width, height } = getComputedStyle(grabber)
    await expect([width, height]).toEqual(["36px", "4px"])
    await expect(getComputedStyle(sheet).paddingTop).toBe("8px")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await userEvent.click(canvas.getByRole("button", { name: "No popover" }))
    const popover = await screen.findByRole("menu")
    await expect(popover).toHaveAttribute("data-presentation", "popover")
    await expect(popover.querySelector("[data-slot=menu-grabber]")).toBeNull()
    await expect(getComputedStyle(popover).paddingTop).toBe("4px")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
  },
}

/* Checkbox and single-choice items keep the menu open. */
export const CheckboxAndRadio: Story = {
  render: function Render() {
    const [networks, setNetworks] = React.useState({
      instagram: true,
      facebook: true,
      tiktok: false,
    })
    const [order, setOrder] = React.useState("recent")
    return (
      <div className="flex flex-col items-center gap-3">
        <Menu>
          <MenuTrigger className={buttonVariants({ variant: "outline" })}>
            Filter posts
          </MenuTrigger>
          <MenuContent className="w-56">
            <MenuGroup>
              <MenuGroupLabel>Networks</MenuGroupLabel>
              {(Object.keys(networks) as (keyof typeof networks)[]).map(
                (network) => (
                  <MenuCheckboxItem
                    key={network}
                    value={network}
                    checked={networks[network]}
                    onCheckedChange={(checked) =>
                      setNetworks((current) => ({
                        ...current,
                        [network]: checked,
                      }))
                    }
                  >
                    {network[0].toUpperCase() + network.slice(1)}
                  </MenuCheckboxItem>
                ),
              )}
            </MenuGroup>
            <MenuSeparator />
            <MenuRadioGroup
              value={order}
              onValueChange={(value) => setOrder(String(value))}
            >
              <MenuGroupLabel>Sort by</MenuGroupLabel>
              <MenuRadioItem value="recent">Most recent</MenuRadioItem>
              <MenuRadioItem value="engagement">Engagement</MenuRadioItem>
              <MenuRadioItem value="reach">Reach</MenuRadioItem>
            </MenuRadioGroup>
          </MenuContent>
        </Menu>
        <p className="text-sm text-muted-foreground">
          {Object.entries(networks)
            .filter(([, on]) => on)
            .map(([network]) => network)
            .join(", ") || "no network"}{" "}
          · {order}
        </p>
      </div>
    )
  },
}

/* Right-click, long press or Shift+F10 with the card focused. */
export const ContextMenu: Story = {
  render: () => (
    <Menu>
      <MenuContextTrigger
        tabIndex={0}
        className="flex h-40 w-72 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground"
      >
        Right-click the post
      </MenuContextTrigger>
      <MenuContent>
        <MenuItem value="open">Open post</MenuItem>
        <MenuItem value="copy-link">Copy link</MenuItem>
        <MenuSeparator />
        <MenuItem value="archive" variant="destructive">
          Archive
        </MenuItem>
      </MenuContent>
    </Menu>
  ),
}

/* A Promise in `onSelect` leaves the item pending and the menu open until it resolves. */
export const PendingItem: Story = {
  render: function Render() {
    const [status, setStatus] = React.useState("Draft")
    return (
      <div className="flex flex-col items-center gap-3">
        <Menu>
          <MenuTrigger className={buttonVariants()}>Publish</MenuTrigger>
          <MenuContent>
            <MenuItem
              value="now"
              onSelect={async () => {
                await wait(1500)
                setStatus("Published")
              }}
            >
              Publish now
            </MenuItem>
            <MenuItem value="schedule" onSelect={() => setStatus("Scheduled")}>
              Schedule
            </MenuItem>
          </MenuContent>
        </Menu>
        <p className="text-sm text-muted-foreground">{status}</p>
      </div>
    )
  },
}
