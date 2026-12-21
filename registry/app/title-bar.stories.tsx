import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconLayoutSidebar,
  IconLayoutSidebarRight,
  IconSearch,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, userEvent } from "storybook/test"

import { IconAction } from "@/components/ui/ai-chat/icon-action"
import { TitleBar } from "./title-bar"

const LONG_TITLE =
  "Quarterly planning for the Northwind and Acme Studio accounts, second draft with comments from the review"

function PanelToggle({
  label,
  side,
}: {
  label: string
  side: "start" | "end"
}) {
  const [pressed, setPressed] = React.useState(false)
  return (
    <IconAction
      label={label}
      icon={side === "start" ? IconLayoutSidebar : IconLayoutSidebarRight}
      side="bottom"
      pressed={pressed}
      onPressedChange={setPressed}
    />
  )
}

function Title() {
  return (
    <>
      Acme Studio
      <span className="text-faint-foreground"> · Northwind</span>
    </>
  )
}

function barOf(canvasElement: HTMLElement) {
  const bar = canvasElement.querySelector<HTMLElement>("[data-slot=title-bar]")
  if (!bar) throw new Error("title bar not found")
  return bar
}

function partOf(canvasElement: HTMLElement, part: string) {
  const node = canvasElement.querySelector<HTMLElement>(
    `[data-slot=title-bar-${part}]`,
  )
  if (!node) throw new Error(`title bar ${part} not found`)
  return node
}

const centerOf = (node: HTMLElement) => {
  const rect = node.getBoundingClientRect()
  return rect.left + rect.width / 2
}

async function expectCentered(canvasElement: HTMLElement) {
  const title = partOf(canvasElement, "title").firstElementChild as HTMLElement
  const gap = Math.abs(centerOf(title) - centerOf(barOf(canvasElement)))
  await expect(gap).toBeLessThanOrEqual(1)
}

const meta = {
  title: "App/Shell/Title bar",
  component: TitleBar,
  tags: ["autodocs"],
  args: {
    dragRegion: true,
    children: <Title />,
    leading: <PanelToggle label="Sidebar" side="start" />,
    trailing: <PanelToggle label="Inspector" side="end" />,
  },
  decorators: [
    (Story) => (
      <div className="w-[640px]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TitleBar>

export default meta
type Story = StoryObj<typeof meta>

/* The title sits on the center of the bar, whatever is on each side. */
export const Default: Story = {
  name: "Default",
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("banner")).toHaveTextContent(
      "Acme Studio · Northwind",
    )
    await expectCentered(canvasElement)
    await expect(barOf(canvasElement).getBoundingClientRect().height).toBe(40)
  },
}

/* The bar and its three columns carry Tauri's attribute; the controls don't, so they keep their clicks. */
export const DragRegion: Story = {
  name: "Drag region",
  play: async ({ canvas, canvasElement }) => {
    const marked = canvasElement.querySelectorAll("[data-tauri-drag-region]")
    await expect(marked).toHaveLength(4)
    for (const button of canvas.getAllByRole("button"))
      await expect(button).not.toHaveAttribute("data-tauri-drag-region")
    const inspector = canvas.getByRole("button", { name: "Inspector" })
    await userEvent.click(inspector)
    await expect(inspector).toHaveAttribute("aria-pressed", "true")
  },
}

export const WithoutDragRegion: Story = {
  name: "Without a drag region",
  args: { dragRegion: false },
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelectorAll("[data-tauri-drag-region]"),
    ).toHaveLength(0)
  },
}

/* macOS draws its three buttons over the start of the bar: the inset keeps them clear and the title stays centered. */
export const LeadingInset: Story = {
  name: "Window buttons at the start",
  args: { leadingInset: 80 },
  play: async ({ canvasElement }) => {
    const leading = partOf(canvasElement, "leading")
    await expect(getComputedStyle(leading).paddingInlineStart).toBe("80px")
    await expectCentered(canvasElement)
  },
}

/* Windows and Linux draw them at the end. */
export const TrailingInset: Story = {
  name: "Window buttons at the end",
  args: {
    trailingInset: 138,
    trailing: <IconAction label="Search" icon={IconSearch} side="bottom" />,
  },
  play: async ({ canvasElement }) => {
    const trailing = partOf(canvasElement, "trailing")
    await expect(getComputedStyle(trailing).paddingInlineEnd).toBe("138px")
    await expectCentered(canvasElement)
  },
}

/* A string is a CSS length, such as `env(titlebar-area-x)` in an installed web app. */
export const CssLength: Story = {
  name: "Inset as a CSS length",
  args: { leadingInset: "3rem" },
  play: async ({ canvasElement }) => {
    const leading = partOf(canvasElement, "leading")
    await expect(getComputedStyle(leading).paddingInlineStart).toBe("48px")
  },
}

/* Under 8px, the inset keeps the bar's own edge. */
export const SmallInset: Story = {
  name: "Inset under the edge",
  args: { leadingInset: 4 },
  play: async ({ canvasElement }) => {
    const leading = partOf(canvasElement, "leading")
    await expect(getComputedStyle(leading).paddingInlineStart).toBe("8px")
  },
}

/* A long title truncates; the controls on each side keep their size. */
export const LongTitle: Story = {
  name: "Long title",
  args: { children: LONG_TITLE },
  play: async ({ canvas, canvasElement }) => {
    const bar = barOf(canvasElement)
    const title = partOf(canvasElement, "title")
      .firstElementChild as HTMLElement
    await expect(title.scrollWidth).toBeGreaterThan(title.clientWidth)
    await expect(bar.scrollWidth).toBeLessThanOrEqual(bar.clientWidth)
    for (const button of canvas.getAllByRole("button"))
      await expect(button.getBoundingClientRect().width).toBe(28)
  },
}

export const Narrow: Story = {
  name: "Narrow window",
  args: { children: LONG_TITLE, leadingInset: 80 },
  decorators: [
    (Story) => (
      <div className="w-[280px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const bar = barOf(canvasElement)
    await expect(bar.scrollWidth).toBeLessThanOrEqual(bar.clientWidth)
    for (const button of canvas.getAllByRole("button"))
      await expect(button).toBeVisible()
  },
}

/* With nothing in it, the bar is still the 40px strip that drags the window. */
export const Empty: Story = {
  name: "Empty",
  args: { children: undefined, leading: undefined, trailing: undefined },
  play: async ({ canvasElement }) => {
    const bar = barOf(canvasElement)
    await expect(bar.getBoundingClientRect().height).toBe(40)
    await expect(bar).toHaveAttribute("data-tauri-drag-region")
  },
}
