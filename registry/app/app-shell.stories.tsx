import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconFiles,
  IconHome,
  IconMessageCircle,
  IconSettings,
} from "@tabler/icons-react"
import { expect } from "storybook/test"

import { AppShell, AppShellMain } from "./app-shell"
import { NavRail, NavRailContent, NavRailFooter, NavRailItem } from "./nav-rail"
import { TitleBar } from "./title-bar"

const PAGES = [
  { id: "home", label: "Home", icon: IconHome },
  { id: "conversations", label: "Conversations", icon: IconMessageCircle },
  { id: "files", label: "Files", icon: IconFiles },
]

const LONG_TITLE =
  "Quarterly planning for the Northwind and Acme Studio accounts, second draft"

function Rail() {
  return (
    <NavRail className="pt-2">
      <NavRailContent>
        {PAGES.map(({ id, label, icon: Glyph }) => (
          <NavRailItem
            key={id}
            href={`#${id}`}
            icon={<Glyph />}
            label={label}
            current={id === "conversations"}
          />
        ))}
      </NavRailContent>
      <NavRailFooter>
        <NavRailItem
          href="#settings"
          icon={<IconSettings />}
          label="Settings"
        />
      </NavRailFooter>
    </NavRail>
  )
}

function Page({
  title = "Conversations",
  rows = 6,
}: {
  title?: string
  rows?: number
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div
        data-testid="page-title"
        className="flex h-11 shrink-0 items-center border-b px-4"
      >
        <span className="truncate font-medium">{title}</span>
      </div>
      <ul
        aria-label="Conversations"
        className="flex min-h-0 flex-1 flex-col gap-px overflow-y-auto p-2"
      >
        {Array.from({ length: rows }, (_, index) => (
          <li key={index}>
            <a
              href={`#conversation-${index + 1}`}
              className="block truncate rounded-md px-2 py-1.5 hover:bg-accent"
            >
              Conversation {index + 1} with Maya Chen
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

function partsOf(canvasElement: HTMLElement) {
  const shell = canvasElement.querySelector<HTMLElement>(
    "[data-slot=app-shell]",
  )
  const main = canvasElement.querySelector<HTMLElement>(
    "[data-slot=app-shell-main]",
  )
  if (!shell || !main) throw new Error("app shell not found")
  return { shell, main, frame: shell.parentElement as HTMLElement }
}

const meta = {
  title: "App/Shell/App shell",
  component: AppShell,
  tags: ["autodocs"],
  args: { variant: "flush" },
  render: (args) => (
    <AppShell {...args}>
      <Rail />
      <AppShellMain>
        <Page />
      </AppShellMain>
    </AppShell>
  ),
  decorators: [
    (Story) => (
      <div className="h-[480px] w-[720px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AppShell>

export default meta
type Story = StoryObj<typeof meta>

/* Flush: the main area starts at the rail's border, edge to edge with the frame. */
export const Flush: Story = {
  name: "Flush",
  play: async ({ canvas, canvasElement }) => {
    const { shell, main } = partsOf(canvasElement)
    const nav = canvas.getByRole("navigation", { name: "Main" })
    await expect(canvas.getByRole("main")).toBe(main)
    await expect(getComputedStyle(nav).borderRightWidth).toBe("1px")
    await expect(getComputedStyle(main).borderTopLeftRadius).toBe("0px")
    await expect(main.getBoundingClientRect().left).toBe(
      nav.getBoundingClientRect().right,
    )
    await expect(main.getBoundingClientRect().top).toBe(
      shell.getBoundingClientRect().top,
    )
    await expect(
      canvas.getByRole("link", { name: "Conversations" }),
    ).toHaveAttribute("aria-current", "page")
  },
}

/* Inset: the main area is a rounded card 8px from the edges, and the rail sits on the shell's gray without its border. */
export const Inset: Story = {
  name: "Inset",
  args: { variant: "inset" },
  play: async ({ canvas, canvasElement }) => {
    const { shell, main } = partsOf(canvasElement)
    const nav = canvas.getByRole("navigation", { name: "Main" })
    const outer = shell.getBoundingClientRect()
    const card = main.getBoundingClientRect()
    await expect(getComputedStyle(nav).borderRightWidth).toBe("0px")
    await expect(getComputedStyle(nav).backgroundColor).toBe("rgba(0, 0, 0, 0)")
    await expect(
      Number.parseFloat(getComputedStyle(main).borderTopLeftRadius),
    ).toBeGreaterThan(0)
    await expect(card.top - outer.top).toBe(8)
    await expect(outer.bottom - card.bottom).toBe(8)
    await expect(outer.right - card.right).toBe(8)
    await expect(card.left).toBe(nav.getBoundingClientRect().right)
    await expect(getComputedStyle(shell).backgroundColor).not.toBe(
      getComputedStyle(main).backgroundColor,
    )
  },
}

/* The gray around the card is the shell's: another token goes in `className`, such as the sidebar's. */
export const InsetSidebarGray: Story = {
  name: "Inset, on the sidebar gray",
  args: { variant: "inset", className: "bg-sidebar" },
  play: async ({ canvas, canvasElement }) => {
    const { shell } = partsOf(canvasElement)
    const probe = document.createElement("div")
    probe.className = "bg-sidebar"
    canvasElement.append(probe)
    await expect(getComputedStyle(shell).backgroundColor).toBe(
      getComputedStyle(probe).backgroundColor,
    )
    probe.remove()
    const nav = canvas.getByRole("navigation", { name: "Main" })
    await expect(getComputedStyle(nav).backgroundColor).toBe("rgba(0, 0, 0, 0)")
  },
}

/* The shell takes its parent's height, never the viewport's, and the page scrolls inside the main area. */
export const ScrollingPage: Story = {
  name: "Many items that scroll",
  render: (args) => (
    <AppShell {...args}>
      <Rail />
      <AppShellMain>
        <Page rows={60} />
      </AppShellMain>
    </AppShell>
  ),
  play: async ({ canvas, canvasElement }) => {
    const { shell, main, frame } = partsOf(canvasElement)
    const list = canvas.getByRole("list", { name: "Conversations" })
    await expect(shell.getBoundingClientRect().height).toBe(
      frame.getBoundingClientRect().height,
    )
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight)
    await expect(main.scrollHeight).toBe(main.clientHeight)
    await expect(shell.scrollHeight).toBe(shell.clientHeight)
  },
}

/* At 320px the main area shrinks with the rail fixed, and a long page title truncates. */
export const Narrow: Story = {
  name: "Narrow width",
  args: { variant: "inset" },
  render: (args) => (
    <AppShell {...args}>
      <Rail />
      <AppShellMain>
        <Page title={LONG_TITLE} />
      </AppShellMain>
    </AppShell>
  ),
  decorators: [
    (Story) => (
      <div className="h-full w-80">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const { shell } = partsOf(canvasElement)
    const title = canvas.getByTestId("page-title")
      .firstElementChild as HTMLElement
    await expect(shell.scrollWidth).toBe(shell.clientWidth)
    await expect(title.scrollWidth).toBeGreaterThan(title.clientWidth)
    await expect(
      canvas.getByRole("navigation", { name: "Main" }).getBoundingClientRect()
        .width,
    ).toBe(52)
  },
}

/* A desktop window: the title bar on top, and the shell shrinks to the rest of the height. */
export const WithTitleBar: Story = {
  name: "Under a title bar",
  render: (args) => (
    <div className="flex h-full flex-col">
      <TitleBar dragRegion leadingInset={80}>
        Acme Studio
      </TitleBar>
      <AppShell {...args}>
        <Rail />
        <AppShellMain>
          <Page />
        </AppShellMain>
      </AppShell>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const { shell, frame } = partsOf(canvasElement)
    await expect(canvas.getByRole("banner")).toHaveTextContent("Acme Studio")
    await expect(shell.getBoundingClientRect().height).toBe(440)
    await expect(shell.getBoundingClientRect().bottom).toBe(
      frame.getBoundingClientRect().bottom,
    )
  },
}

/* With `render`, the main area is another element and the page keeps its own `main`. */
export const OwnMain: Story = {
  name: "The page owns the main",
  render: (args) => (
    <AppShell {...args}>
      <Rail />
      <AppShellMain render={<div />}>
        <main className="flex min-w-0 flex-1">
          <Page />
        </main>
      </AppShellMain>
    </AppShell>
  ),
  play: async ({ canvas, canvasElement }) => {
    const { main, shell } = partsOf(canvasElement)
    await expect(main.tagName).toBe("DIV")
    await expect(canvas.getAllByRole("main")).toHaveLength(1)
    await expect(main.getBoundingClientRect().right).toBe(
      shell.getBoundingClientRect().right,
    )
  },
}

/* Without a menu, the main area takes the whole frame. */
export const Empty: Story = {
  name: "Empty",
  render: (args) => (
    <AppShell {...args}>
      <AppShellMain />
    </AppShell>
  ),
  play: async ({ canvasElement }) => {
    const { shell, main } = partsOf(canvasElement)
    await expect(main.getBoundingClientRect().width).toBe(
      shell.getBoundingClientRect().width,
    )
    await expect(main.getBoundingClientRect().height).toBe(480)
  },
}
