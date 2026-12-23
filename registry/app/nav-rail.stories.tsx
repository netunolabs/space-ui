import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconAppsFilled,
  IconBellFilled,
  IconBookFilled,
  IconCalendarFilled,
  IconChartPieFilled,
  IconFolderFilled,
  IconHexagonFilled,
  IconHomeFilled,
  IconLayoutDashboardFilled,
  IconMessageCircleFilled,
  IconPuzzleFilled,
  IconSearchFilled,
  IconSettingsFilled,
  IconSitemapFilled,
  IconStack2Filled,
  IconStarFilled,
} from "@tabler/icons-react"
import type * as React from "react"
import { expect, fn, screen, userEvent, waitFor } from "storybook/test"

import { PersonAvatar } from "@/components/ui/ai-chat/person-avatar"
import { Button } from "@/components/ui/button"
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/menu"
import { withHover } from "../ai-chat/fixtures/css-state"
import {
  NavRail,
  NavRailContent,
  NavRailFooter,
  NavRailHeader,
  NavRailItem,
} from "./nav-rail"

type Section = {
  id: string
  label: string
  icon: React.ReactNode
}

const sections: Section[] = [
  { id: "home", label: "Home", icon: <IconHomeFilled /> },
  {
    id: "conversations",
    label: "Conversations",
    icon: <IconMessageCircleFilled />,
  },
  { id: "files", label: "Files", icon: <IconFolderFilled /> },
  { id: "flows", label: "Flows", icon: <IconSitemapFilled /> },
  { id: "apps", label: "Apps", icon: <IconAppsFilled /> },
  { id: "knowledge", label: "Knowledge", icon: <IconBookFilled /> },
]

const more: Section[] = [
  { id: "dashboard", label: "Dashboard", icon: <IconLayoutDashboardFilled /> },
  { id: "calendar", label: "Calendar", icon: <IconCalendarFilled /> },
  { id: "reports", label: "Reports", icon: <IconChartPieFilled /> },
  { id: "starred", label: "Starred", icon: <IconStarFilled /> },
  { id: "plugins", label: "Plugins", icon: <IconPuzzleFilled /> },
  { id: "datasets", label: "Datasets", icon: <IconStack2Filled /> },
  { id: "alerts", label: "Alerts", icon: <IconBellFilled /> },
  { id: "search", label: "Search", icon: <IconSearchFilled /> },
]

function Logo() {
  return (
    <>
      <IconHexagonFilled
        aria-hidden="true"
        className="size-4.5 text-foreground"
      />
      <span className="sr-only">Northwind</span>
    </>
  )
}

function Account() {
  return (
    <Menu>
      <MenuTrigger
        render={
          <Button
            variant="quiet"
            size="icon"
            className="hover:bg-emphasis/15 focus-visible:ring-offset-rail aria-expanded:bg-emphasis/15"
          />
        }
      >
        <span className="sr-only">Account of Maya Chen</span>
        <PersonAvatar name="Maya Chen" size={28} hue="aurora" />
      </MenuTrigger>
      <MenuContent side="right" align="end" sideOffset={12}>
        <MenuItem>Settings</MenuItem>
        <MenuItem>Sign out</MenuItem>
      </MenuContent>
    </Menu>
  )
}

type RailProps = {
  items?: Section[]
  current?: string
  children?: React.ReactNode
}

function Rail({ items = sections, current = "home", children }: RailProps) {
  return (
    <NavRail>
      <NavRailHeader>
        <Logo />
      </NavRailHeader>
      <NavRailContent>
        {items.map((item) => (
          <NavRailItem
            key={item.id}
            href={`#${item.id}`}
            icon={item.icon}
            label={item.label}
            current={item.id === current}
          />
        ))}
        {children}
      </NavRailContent>
      <NavRailFooter>
        <NavRailItem
          href="#settings"
          icon={<IconSettingsFilled />}
          label="Settings"
        />
        <Account />
      </NavRailFooter>
    </NavRail>
  )
}

const meta = {
  title: "App/Navigation/Nav rail",
  component: NavRail,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [
    (Story, { parameters }) => (
      <div
        className="flex overflow-hidden rounded-xl ring-1 ring-border"
        style={{ width: 360, height: 520, ...parameters.frame }}
      >
        <Story />
        <div className="min-w-0 flex-1 bg-background" />
      </div>
    ),
  ],
} satisfies Meta<typeof NavRail>

export default meta
type Story = StoryObj<typeof meta>

const box = (element: Element) => element.getBoundingClientRect()

const railOf = (canvasElement: HTMLElement) => {
  const nav = canvasElement.querySelector<HTMLElement>("[data-slot=nav-rail]")
  if (!nav) throw new Error("nav rail not found")
  return nav
}

/* 52px wide; the logo row is 44px, like the page headers, and the first item starts 3px below it. */
export const Default: Story = {
  name: "Default",
  render: () => <Rail />,
  play: async ({ canvas, canvasElement }) => {
    const nav = canvas.getByRole("navigation", { name: "Main" })
    await expect(box(nav).width).toBe(52)
    const header = canvasElement.querySelector("[data-slot=nav-rail-header]")
    if (!header) throw new Error("header not found")
    await expect(box(header).height).toBe(44)
    const home = canvas.getByRole("link", { name: "Home" })
    await expect(home).toHaveAttribute("aria-current", "page")
    await expect(home).toHaveAttribute("data-slot", "nav-rail-item")
    await expect(box(home).width).toBe(36)
    await expect(box(home).height).toBe(36)
    await expect(box(home).top - box(nav).top).toBeCloseTo(47, 0)
    await expect(home.querySelector("svg")?.getBoundingClientRect().width).toBe(
      18,
    )
    const files = canvas.getByRole("link", { name: "Files" })
    await expect(files).not.toHaveAttribute("aria-current")
    await expect(files).toHaveAttribute("href", "#files")
  },
}

/* The edge is --rail-border: the rail's own gray in light, so no line shows against the page, and a line in dark. */
export const Edge: Story = {
  name: "Edge against the page",
  render: () => <Rail />,
  play: async ({ canvasElement, globals }) => {
    const nav = railOf(canvasElement)
    const style = getComputedStyle(nav)
    await expect(style.borderInlineEndWidth).toBe("1px")
    const line = style.borderInlineEndColor !== style.backgroundColor
    await expect(line).toBe(globals.theme === "dark")
  },
}

/* The current item and the hovered one share the tint; the icon goes from --rail-icon to --icon. */
export const Current: Story = {
  name: "Current item",
  render: () => <Rail current="conversations" />,
  play: async ({ canvas }) => {
    const current = canvas.getByRole("link", { name: "Conversations" })
    const other = canvas.getByRole("link", { name: "Files" })
    await expect(current).toHaveAttribute("aria-current", "page")
    const rest = getComputedStyle(other)
    const on = getComputedStyle(current)
    await expect(on.backgroundColor).not.toBe(rest.backgroundColor)
    await expect(on.color).not.toBe(rest.color)
    await withHover(other, () =>
      waitFor(() => {
        const hovered = getComputedStyle(other)
        expect(hovered.backgroundColor).toBe(on.backgroundColor)
        expect(hovered.color).toBe(on.color)
      }),
    )
  },
}

/* The label shows on the right on hover and on keyboard focus, and it is the item's name. */
export const Tooltip: Story = {
  name: "Tooltip",
  render: () => <Rail />,
  play: async ({ canvas }) => {
    const flows = canvas.getByRole("link", { name: "Flows" })
    await userEvent.hover(flows)
    const tooltip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tooltip).toBeVisible())
    await expect(tooltip).toHaveTextContent("Flows")
    await expect(tooltip).toHaveAttribute("data-side", "right")
    await expect(box(tooltip).left).toBeGreaterThan(box(flows).right)
    await userEvent.unhover(flows)
    await waitFor(() => expect(tooltip).not.toBeVisible())
  },
}

/* Tab goes through the items in order, then the footer; each one shows the ring and its tooltip. */
export const Keyboard: Story = {
  name: "Keyboard",
  render: () => <Rail />,
  play: async ({ canvas }) => {
    await userEvent.tab()
    await expect(canvas.getByRole("link", { name: "Home" })).toHaveFocus()
    await userEvent.tab()
    const conversations = canvas.getByRole("link", { name: "Conversations" })
    await expect(conversations).toHaveFocus()
    await expect(getComputedStyle(conversations).boxShadow).not.toBe("none")
    const tooltip = await screen.findByRole("tooltip", {
      name: "Conversations",
    })
    await waitFor(() => expect(tooltip).toBeVisible())
    for (let step = 0; step < 5; step++) await userEvent.tab()
    await expect(canvas.getByRole("link", { name: "Settings" })).toHaveFocus()
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: "Account of Maya Chen" }),
    ).toHaveFocus()
  },
}

/* Gray like a sidebar row's unread dot, and only color: `badgeLabel` goes into the name, "New activity" by default. */
export const Badge: Story = {
  name: "Badge",
  render: () => (
    <NavRail>
      <NavRailHeader>
        <Logo />
      </NavRailHeader>
      <NavRailContent>
        <NavRailItem
          href="#home"
          icon={<IconHomeFilled />}
          label="Home"
          current
        />
        <NavRailItem
          href="#conversations"
          icon={<IconMessageCircleFilled />}
          label="Conversations"
          badge
          badgeLabel="3 unread"
        />
        <NavRailItem
          href="#files"
          icon={<IconFolderFilled />}
          label="Files"
          badge
        />
        <NavRailItem href="#flows" icon={<IconSitemapFilled />} label="Flows" />
      </NavRailContent>
    </NavRail>
  ),
  play: async ({ canvas }) => {
    const conversations = canvas.getByRole("link", {
      name: /^Conversations\s?, 3 unread$/,
    })
    const dot = conversations.querySelector("[data-slot=status-dot]")
    if (!dot) throw new Error("badge not found")
    await expect(dot).toHaveAttribute("aria-hidden", "true")
    await expect(dot).toHaveAttribute("data-tone", "neutral")
    await expect(box(dot).right).toBeLessThanOrEqual(box(conversations).right)
    await expect(box(dot).top).toBeGreaterThanOrEqual(box(conversations).top)
    await expect(
      canvas.getByRole("link", { name: /^Files\s?, New activity$/ }),
    ).toBeVisible()
    const flows = canvas.getByRole("link", { name: "Flows" })
    await expect(flows.querySelector("[data-slot=status-dot]")).toBeNull()
    await userEvent.hover(conversations)
    const tooltip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tooltip).toBeVisible())
    await expect(tooltip).toHaveTextContent("Conversations, 3 unread")
    const hidden = tooltip.querySelector(".sr-only")
    await expect(hidden).toHaveTextContent(", 3 unread")
    await userEvent.unhover(conversations)
  },
}

const navigate = fn()
const openSearch = fn()

function RouterLink({ href, onClick, ...props }: React.ComponentProps<"a">) {
  return (
    <a
      href={href}
      data-router="true"
      onClick={(event) => {
        event.preventDefault()
        onClick?.(event)
        navigate(href)
      }}
      {...props}
    />
  )
}

/* `render` swaps the `<a>` for the router's link, which gets `href`; without `href`, an item is a button. */
export const LinksAndButtons: Story = {
  name: "Router links and buttons",
  render: () => (
    <NavRail>
      <NavRailContent>
        <NavRailItem
          href="/files"
          render={<RouterLink />}
          icon={<IconFolderFilled />}
          label="Files"
        />
        <NavRailItem
          icon={<IconSearchFilled />}
          label="Search"
          shortcut="mod+k"
          onClick={openSearch}
        />
      </NavRailContent>
    </NavRail>
  ),
  play: async ({ canvas }) => {
    navigate.mockClear()
    openSearch.mockClear()
    const files = canvas.getByRole("link", { name: "Files" })
    await expect(files).toHaveAttribute("data-router", "true")
    await expect(files).toHaveAttribute("data-slot", "nav-rail-item")
    await userEvent.click(files)
    await expect(navigate).toHaveBeenCalledWith("/files")
    const search = canvas.getByRole("button", { name: "Search" })
    await expect(search).toHaveAttribute("type", "button")
    await expect(search).toHaveAttribute("aria-keyshortcuts")
    await userEvent.hover(search)
    const tooltip = await screen.findByRole("tooltip", { name: "Search" })
    await waitFor(() => expect(tooltip.querySelector("kbd")).toBeVisible())
    await userEvent.click(search)
    await expect(openSearch).toHaveBeenCalledOnce()
    await userEvent.unhover(search)
  },
}

/* A label longer than the rail lives in the tooltip, which wraps at 320px. */
export const LongLabels: Story = {
  name: "Long labels",
  render: () => (
    <NavRail aria-label="Workspace sections">
      <NavRailContent>
        <NavRailItem
          href="#reports"
          icon={<IconChartPieFilled />}
          label="Quarterly performance reports for every regional sales team in the northern territories"
        />
      </NavRailContent>
    </NavRail>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("navigation", { name: "Workspace sections" }),
    ).toBeVisible()
    const item = canvas.getByRole("link", { name: /^Quarterly performance/ })
    await expect(box(item).width).toBe(36)
    await userEvent.hover(item)
    const tooltip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tooltip).toBeVisible())
    await expect(box(tooltip).width).toBeLessThanOrEqual(320)
    await expect(box(tooltip).height).toBeGreaterThan(30)
    await userEvent.unhover(item)
  },
}

/* Many sections scroll inside the content, without a scrollbar; the logo and the footer stay put. */
export const ManyItems: Story = {
  name: "Many items that scroll",
  parameters: { frame: { height: 400 } },
  render: () => <Rail items={[...sections, ...more]} current="search" />,
  play: async ({ canvas, canvasElement }) => {
    const nav = railOf(canvasElement)
    await expect(box(nav).height).toBe(400)
    const content = nav.querySelector<HTMLElement>(
      "[data-slot=nav-rail-content]",
    )
    if (!content) throw new Error("content not found")
    await expect(content.scrollHeight).toBeGreaterThan(content.clientHeight)
    await expect(content.scrollTop).toBe(0)
    const account = canvas.getByRole("button", { name: "Account of Maya Chen" })
    await expect(box(account).bottom).toBeLessThanOrEqual(box(nav).bottom - 12)
    const last = canvas.getByRole("link", { name: "Search" })
    last.focus()
    await waitFor(() => expect(content.scrollTop).toBeGreaterThan(0))
    await expect(box(last).bottom).toBeLessThanOrEqual(box(content).bottom)
    await expect(box(nav).width).toBe(52)
  },
}

/* No sections yet: the footer still sits at the bottom, 12px from the edge. */
export const Empty: Story = {
  name: "Empty",
  render: () => <Rail items={[]} />,
  play: async ({ canvas, canvasElement }) => {
    const nav = railOf(canvasElement)
    const footer = nav.querySelector("[data-slot=nav-rail-footer]")
    if (!footer) throw new Error("footer not found")
    await expect(box(nav).bottom - box(footer).bottom).toBe(12)
    await expect(canvas.queryAllByRole("link")).toHaveLength(1)
  },
}

/* In a narrow, short frame the rail keeps its 52px and the page takes what is left. */
export const Narrow: Story = {
  name: "Narrow and short",
  parameters: { frame: { width: 140, height: 260 } },
  render: () => <Rail />,
  play: async ({ canvasElement }) => {
    const nav = railOf(canvasElement)
    await expect(box(nav).width).toBe(52)
    const content = nav.querySelector<HTMLElement>(
      "[data-slot=nav-rail-content]",
    )
    if (!content) throw new Error("content not found")
    await expect(content.scrollHeight).toBeGreaterThan(content.clientHeight)
  },
}
