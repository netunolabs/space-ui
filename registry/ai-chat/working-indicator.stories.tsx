import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconChartBar, IconPencil } from "@tabler/icons-react"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import { WorkRow } from "./work-row"
import { WorkingIndicator } from "./working-indicator"

const surface = "flex flex-col rounded-xl p-3 ring-1 ring-border"

const lastRow = (
  <WorkRow
    icon={IconChartBar}
    verb="Checked"
    object="metrics for 3 campaigns in Meta Ads"
    duration={7}
  />
)

const meta = {
  title: "AI Chat/Work/Working indicator",
  component: WorkingIndicator,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className={`w-[min(784px,calc(100vw-2rem))] ${surface}`}>
        {lastRow}
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WorkingIndicator>

export default meta
type Story = StoryObj<typeof meta>

const box = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=working-indicator] > div")

const live = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=working-indicator] [aria-live]")

function Toggles({
  visible,
  onVisibleChange,
  onNextTurn,
}: {
  visible: boolean
  onVisibleChange: (visible: boolean) => void
  onNextTurn?: () => void
}) {
  return (
    <div className="mt-3 flex gap-2">
      <Button
        size="xs"
        variant="outline"
        aria-pressed={!visible}
        onClick={() => onVisibleChange(!visible)}
      >
        Hide the indicator
      </Button>
      {onNextTurn && (
        <Button size="xs" variant="outline" onClick={onNextTurn}>
          Next turn
        </Button>
      )}
    </div>
  )
}

/* No spinner, only the shine. Screen readers hear once per turn who is working; hiding empties the region and showing doesn't repeat. */
export const Working: Story = {
  name: "Working",
  render: function Render(args) {
    const [visible, setVisible] = React.useState(true)
    const [turn, setTurn] = React.useState(1)
    return (
      <>
        <WorkingIndicator
          {...args}
          visible={visible}
          announcement="Paid media is working"
          turnId={turn}
        />
        <Toggles
          visible={visible}
          onVisibleChange={setVisible}
          onNextTurn={() => setTurn(turn + 1)}
        />
      </>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const label = canvas.getByText("Working…")
    await waitFor(() => expect(label).toBeVisible())
    await expect(label).toHaveAttribute("data-active")
    const indicator = box(canvasElement) as HTMLElement
    await expect(indicator.querySelector("svg")).toBeNull()
    const entering = getComputedStyle(indicator)
    await expect(entering.transitionProperty).toBe(
      "grid-template-rows, opacity, margin-top",
    )
    await expect(entering.transitionDuration).toBe("0.18s")
    await expect(entering.transitionTimingFunction).toBe(
      "cubic-bezier(0.16, 1, 0.3, 1)",
    )
    const region = live(canvasElement) as HTMLElement
    await expect(region).toHaveAttribute("role", "status")
    await waitFor(() =>
      expect(region).toHaveTextContent("Paid media is working"),
    )
    const toggle = canvas.getByRole("button", { name: "Hide the indicator" })
    await userEvent.click(toggle)
    await expect(indicator).toHaveAttribute("aria-hidden", "true")
    await waitFor(() => expect(region).toBeEmptyDOMElement(), { timeout: 300 })
    const leaving = getComputedStyle(indicator)
    await expect(leaving.transitionProperty).toBe(
      "opacity, grid-template-rows, margin-top",
    )
    await expect(leaving.transitionDuration).toBe("0.12s, 0s, 0s")
    await expect(leaving.transitionDelay).toBe("0s, 0.12s, 0.12s")
    await waitFor(() => expect(label).not.toBeVisible())
    await waitFor(() =>
      expect(indicator.getBoundingClientRect().height).toBe(0),
    )
    await userEvent.click(toggle)
    await waitFor(() => expect(label).toBeVisible())
    await new Promise((resolve) => window.setTimeout(resolve, 100))
    await expect(region).toBeEmptyDOMElement()
    const next = canvas.getByRole("button", { name: "Next turn" })
    await userEvent.click(next)
    await waitFor(() =>
      expect(region).toHaveTextContent("Paid media is working"),
    )
    const second = region.firstElementChild
    await userEvent.click(next)
    await waitFor(() => expect(region.firstElementChild).not.toBe(second))
    await expect(region).toHaveTextContent("Paid media is working")
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* With reasoning arriving, it becomes "Thinking…", which opens and closes with the keyboard. */
export const Thinking: Story = {
  name: "Thinking (expandable)",
  args: {
    reasoning: (
      <p>
        The Holiday Kit CPA is up 18% since Monday. The interest audience is
        worn out: frequency went past 3.1. It's worth testing the new creative
        before touching the budget.
      </p>
    ),
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Thinking…" })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(button.querySelector("[data-slot=icon-box]")).toBeNull()
    button.focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(canvas.getByText(/The Holiday Kit CPA/)).toBeVisible(),
    )
    await userEvent.keyboard("{Enter}")
    await expect(button).toHaveAttribute("aria-expanded", "false")
    button.blur()
  },
}

export const CustomLabel: Story = {
  name: "Custom label ('Waiting for Meta Ads to respond')",
  args: { label: "Waiting for Meta Ads to respond…" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("Waiting for Meta Ads to respond…"),
    ).toHaveAttribute("data-active")
  },
}

/* After "Stop": the 14px square and the shine until the agent confirms. */
export const Stopping: Story = {
  name: "Stopping ('Stop requested')",
  args: { stopping: true },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Stop requested")).toHaveAttribute(
      "data-active",
    )
    const icon = box(canvasElement)?.querySelector("svg")
    await expect(icon?.getBoundingClientRect().width).toBe(14)
    await expect(canvas.queryByText("Working…")).toBeNull()
  },
}

function WritingRow() {
  const [startedAt] = React.useState(() => Date.now() - 5000)
  return (
    <WorkRow
      icon={IconPencil}
      verb={{ running: "Writing", done: "Wrote" }}
      object="3 captions for the Holiday Kit"
      status="running"
      startedAt={startedAt}
    />
  )
}

/* The last live row already shows the verb: the indicator stays closed, out of the accessibility tree. */
export const Hidden: Story = {
  name: "Hidden",
  args: { visible: false },
  decorators: [
    (Story) => (
      <>
        <WritingRow />
        <Story />
      </>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const indicator = box(canvasElement) as HTMLElement
    await expect(indicator).toHaveAttribute("aria-hidden", "true")
    await expect(indicator.getBoundingClientRect().height).toBe(0)
    await expect(canvas.getByText("Working…")).not.toBeVisible()
  },
}

/* With reduced motion the label stays still, without the shine band, and the indicator comes and goes with no transition. */
export const ReducedMotion: Story = {
  name: "Reduced motion (still)",
  decorators: [
    (Story) => (
      <div data-motion="reduce" className="flex flex-col">
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    const [visible, setVisible] = React.useState(true)
    return (
      <>
        <WorkingIndicator {...args} visible={visible} />
        <Toggles visible={visible} onVisibleChange={setVisible} />
      </>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const label = canvas.getByText("Working…")
    await expect(label).toBeVisible()
    await expect(label).toHaveAttribute("data-active")
    const ink = getComputedStyle(label)
    await expect(ink.animationName).toBe("none")
    await expect(ink.backgroundImage).toBe("none")
    await expect(ink.color).not.toBe("rgba(0, 0, 0, 0)")
    const indicator = box(canvasElement) as HTMLElement
    await expect(getComputedStyle(indicator).transitionProperty).toBe("none")
    await userEvent.click(
      canvas.getByRole("button", { name: "Hide the indicator" }),
    )
    await expect(getComputedStyle(indicator).transitionProperty).toBe("none")
    await expect(indicator.getBoundingClientRect().height).toBe(0)
    await expect(label).not.toBeVisible()
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* In an empty conversation, it only shows after 1.5 s of continuous work. */
export const Delayed: Story = {
  name: "In an empty conversation, after 1.5 s",
  args: { delay: 1500 },
  play: async ({ canvas, canvasElement }) => {
    await expect(box(canvasElement)).toHaveAttribute("aria-hidden", "true")
    await waitFor(() => expect(canvas.getByText("Working…")).toBeVisible(), {
      timeout: 2500,
    })
  },
}
