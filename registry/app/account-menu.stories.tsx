import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconHelp,
  IconLogout,
  IconPlus,
  IconSettings,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { OrbFace } from "@/components/ui/faces/orb-face"
import { MenuItem, MenuSeparator } from "@/components/ui/menu"
import { sampleImages } from "../.storybook/samples"
import {
  AccountMenu,
  AccountMenuContent,
  AccountMenuHeader,
  AccountMenuTrigger,
  AccountMenuWorkspace,
  AccountMenuWorkspaces,
} from "./account-menu"

type Workspace = { id: string; label: string; end?: string }

const workspaces: Workspace[] = [
  { id: "northwind", label: "Northwind" },
  { id: "acme", label: "Acme Studio" },
  { id: "globex", label: "Globex" },
]

const many: Workspace[] = Array.from({ length: 30 }, (_, index) => ({
  id: `team-${index + 1}`,
  label: `Team ${index + 1}`,
}))

type AccountProps = Partial<
  Pick<
    React.ComponentProps<typeof AccountMenuTrigger>,
    "variant" | "name" | "email" | "image" | "face" | "hue"
  >
> &
  Pick<React.ComponentProps<typeof AccountMenuContent>, "side" | "align"> & {
    workspaces?: Workspace[]
    onWorkspaceChange?: (id: string) => void
    onSignOut?: () => void
  }

/* The menu an app builds: the kit's parts, then its own MenuItems. */
function Account({
  variant,
  name = "Maya Chen",
  email = "maya@example.com",
  image,
  face,
  hue,
  side,
  align,
  workspaces: list = workspaces,
  onWorkspaceChange,
  onSignOut,
}: AccountProps) {
  const [workspace, setWorkspace] = React.useState(list[0]?.id ?? null)
  return (
    <AccountMenu>
      <AccountMenuTrigger
        variant={variant}
        name={name}
        email={email}
        image={image}
        face={face}
        hue={hue}
      />
      <AccountMenuContent side={side} align={align}>
        <AccountMenuHeader
          name={name}
          email={email}
          image={image}
          face={face}
          hue={hue}
        />
        <MenuSeparator />
        {list.length > 0 && (
          <AccountMenuWorkspaces
            value={workspace}
            onValueChange={(id) => {
              setWorkspace(id)
              onWorkspaceChange?.(id)
            }}
          >
            {list.map((item) => (
              <AccountMenuWorkspace
                key={item.id}
                value={item.id}
                label={item.label}
                end={item.end}
              />
            ))}
          </AccountMenuWorkspaces>
        )}
        <MenuItem>
          <IconPlus aria-hidden="true" />
          Create workspace
        </MenuItem>
        <MenuSeparator />
        <MenuItem>
          <IconSettings aria-hidden="true" />
          Settings
        </MenuItem>
        <MenuItem>
          <IconHelp aria-hidden="true" />
          Help
        </MenuItem>
        <MenuItem onSelect={onSignOut}>
          <IconLogout aria-hidden="true" />
          Sign out
        </MenuItem>
      </AccountMenuContent>
    </AccountMenu>
  )
}

const page = () => within(document.body)

const signOut = fn()

const meta = {
  title: "App/Account/Account menu",
  component: AccountMenu,
  tags: ["autodocs"],
} satisfies Meta<typeof AccountMenu>

export default meta
type Story = StoryObj<typeof meta>

function Rail({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-96 w-13 flex-col items-center justify-end border-r bg-rail pb-3">
      {children}
    </div>
  )
}

function SidebarFooter({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-96 w-64 flex-col justify-end border-r bg-sidebar p-2">
      {children}
    </div>
  )
}

/* The face at the bottom of the rail; the menu opens to its right, aligned to the bottom. */
export const Default: Story = {
  name: "Avatar, in the rail",
  render: function Render() {
    const [picked, setPicked] = React.useState("northwind")
    return (
      <div className="flex items-end gap-4">
        <Rail>
          <Account onWorkspaceChange={setPicked} />
        </Rail>
        <p className="w-60 text-xs text-muted-foreground">Picked: {picked}</p>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Account: Maya Chen" })
    await expect(trigger).toHaveAttribute("aria-haspopup", "menu")
    await expect(getComputedStyle(trigger).cursor).toBe("pointer")
    await expect(trigger.getBoundingClientRect().width).toBe(36)
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    await expect(menu.offsetWidth).toBe(224)
    await expect(menu.getBoundingClientRect().left).toBeGreaterThan(
      trigger.getBoundingClientRect().right,
    )
    await waitFor(() =>
      expect(within(menu).getByText("maya@example.com")).toBeVisible(),
    )
    const choices = within(menu).getAllByRole("menuitemradio")
    await expect(choices[0]).toHaveAttribute("aria-checked", "true")
    const settings = within(menu).getByRole("menuitem", { name: "Settings" })
    const style = getComputedStyle(settings)
    await expect([style.height, style.fontSize, style.cursor]).toEqual([
      "30px",
      "12.5px",
      "pointer",
    ])
    const choice = getComputedStyle(choices[1])
    await expect([choice.height, choice.fontSize, choice.cursor]).toEqual([
      "30px",
      "12.5px",
      "pointer",
    ])
    await userEvent.click(choices[1])
    await waitFor(() => expect(page().queryByRole("menu")).toBeNull())
    await expect(canvas.getByText("Picked: acme")).toBeVisible()
    await userEvent.click(trigger)
    const reopened = await page().findByRole("menu")
    await expect(
      within(reopened).getByRole("menuitemradio", { name: "Acme Studio" }),
    ).toHaveAttribute("aria-checked", "true")
  },
}

/* Enter opens on the first workspace, End goes to the last item and Enter runs it. */
export const Keyboard: Story = {
  name: "Keyboard",
  render: () => (
    <Rail>
      <Account onSignOut={signOut} />
    </Rail>
  ),
  play: async ({ canvas }) => {
    signOut.mockClear()
    const trigger = canvas.getByRole("button", { name: "Account: Maya Chen" })
    trigger.focus()
    await userEvent.keyboard("{Enter}")
    const menu = await page().findByRole("menu")
    await waitFor(() =>
      expect(
        within(menu).getByRole("menuitemradio", { name: "Northwind" }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard("{End}")
    await expect(
      within(menu).getByRole("menuitem", { name: "Sign out" }),
    ).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(signOut).toHaveBeenCalledOnce()
    await waitFor(() => expect(trigger).toHaveFocus())
    trigger.blur()
  },
}

/* A sidebar's footer: face, name and email; the menu opens above it. */
export const Row: Story = {
  name: "Row, in a sidebar footer",
  render: () => (
    <SidebarFooter>
      <Account variant="row" side="top" align="start" />
    </SidebarFooter>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Account: Maya Chen maya@example.com",
    })
    await expect(trigger).toHaveAttribute("data-variant", "row")
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    await expect(menu.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      trigger.getBoundingClientRect().top,
    )
  },
}

/* `hue` colors the circle of the initials, in the trigger and in the header. */
export const Hue: Story = {
  name: "Colored initials",
  render: () => (
    <Rail>
      <Account hue="uranus" />
    </Rail>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Account: Maya Chen" })
    await expect(
      trigger.querySelector("[data-slot=person-avatar]"),
    ).toHaveAttribute("data-tone", "tint")
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    await expect(
      menu.querySelector(
        "[data-slot=account-menu-header] [data-slot=person-avatar]",
      ),
    ).toHaveAttribute("data-tone", "tint")
  },
}

/* The photo replaces the initials once it loads, in the trigger and in the header. */
export const WithPhoto: Story = {
  name: "With a photo",
  render: () => (
    <Rail>
      <Account image={sampleImages[3].src} />
    </Rail>
  ),
  play: async ({ canvas, canvasElement }) => {
    await waitFor(() =>
      expect(canvasElement.querySelector("[data-slot=avatar]")).toHaveAttribute(
        "data-loading-status",
        "loaded",
      ),
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Account: Maya Chen" }),
    )
    const menu = await page().findByRole("menu")
    const header = menu.querySelector("[data-slot=account-menu-header]")
    await waitFor(() =>
      expect(header?.querySelector("[data-slot=avatar]")).toHaveAttribute(
        "data-loading-status",
        "loaded",
      ),
    )
    await expect(header?.querySelector("img")).toHaveAttribute("alt", "")
  },
}

/* A photo that fails keeps the initials. */
export const BrokenPhoto: Story = {
  name: "Photo that fails",
  render: () => (
    <Rail>
      <Account image="data:image/png;base64,broken" />
    </Rail>
  ),
  play: async ({ canvasElement }) => {
    const face = canvasElement.querySelector("[data-slot=avatar]")
    await waitFor(() =>
      expect(face).toHaveAttribute("data-loading-status", "error"),
    )
    await expect(face).toHaveTextContent("MC")
  },
}

/* An app without workspaces: the header, then its own items. */
export const NoWorkspaces: Story = {
  name: "No workspaces",
  render: () => (
    <Rail>
      <Account workspaces={[]} />
    </Rail>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Account: Maya Chen" }),
    )
    const menu = await page().findByRole("menu")
    await expect(within(menu).queryAllByRole("menuitemradio")).toHaveLength(0)
    await expect(within(menu).queryByText("Workspaces")).toBeNull()
    await expect(within(menu).getAllByRole("menuitem")).toHaveLength(4)
  },
}

/* Long names and emails end in an ellipsis; the menu keeps its 224px. */
export const LongNames: Story = {
  name: "Long names, narrow",
  render: () => (
    <div
      data-testid="footer"
      className="flex h-96 w-48 flex-col justify-end border-r bg-sidebar p-2"
    >
      <Account
        variant="row"
        side="top"
        align="start"
        name="Maximiliana Montgomery-Fairweather"
        email="maximiliana.montgomery-fairweather@example.com"
        workspaces={[
          {
            id: "northwind",
            label: "Northwind Trading Company International",
            end: "Owner",
          },
          { id: "acme", label: "Acme Studio", end: "Member" },
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: /^Account: Maximiliana/,
    })
    await expect(trigger.getBoundingClientRect().right).toBeLessThanOrEqual(
      canvas.getByTestId("footer").getBoundingClientRect().right,
    )
    const name = within(trigger).getByText("Maximiliana Montgomery-Fairweather")
    await expect(name.scrollWidth).toBeGreaterThan(name.clientWidth)
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    await expect(menu.offsetWidth).toBe(224)
    await expect(menu.scrollWidth).toBeLessThanOrEqual(menu.clientWidth)
    const label = within(menu).getByText(
      "Northwind Trading Company International",
    )
    await expect(label.scrollWidth).toBeGreaterThan(label.clientWidth)
    await waitFor(() => expect(within(menu).getByText("Owner")).toBeVisible())
  },
}

/* Thirty workspaces: the menu scrolls inside the room left on the screen. */
export const ManyWorkspaces: Story = {
  name: "Many workspaces",
  render: () => (
    <Rail>
      <Account workspaces={many} />
    </Rail>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Account: Maya Chen" }),
    )
    const menu = await page().findByRole("menu")
    await expect(within(menu).getAllByRole("menuitemradio")).toHaveLength(30)
    await waitFor(() =>
      expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight),
    )
    await expect(menu.getBoundingClientRect().top).toBeGreaterThanOrEqual(0)
  },
}

export const WithFace: Story = {
  name: "With a face",
  render: () => (
    <Rail>
      <Account
        face={
          <OrbFace
            recipe={{
              v: 1,
              style: "orbs",
              look: "free",
              color: "mars",
              second: "saturn",
              third: "nebula",
              seed: 21,
            }}
            size={32}
          />
        }
      />
    </Rail>
  ),
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", { name: "Account: Maya Chen" })
    const face = trigger.querySelector("[data-slot=face]")
    await expect(face?.getBoundingClientRect().width).toBe(30)
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    await expect(menu.querySelector("[data-slot=face]")).toBeInTheDocument()
  },
}
