import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconHandStop } from "@tabler/icons-react"
import type * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { ComposerStack, StackCard } from "./composer-stack"
import {
  ModelFallbackCard,
  PlanModeCard,
  type StackTask,
  TasksCard,
} from "./composer-stack.cards"

const tasks: StackTask[] = [
  {
    id: "read",
    label: "Read the comments from the last 30 days",
    status: "done",
  },
  {
    id: "dates",
    label: "Check the key dates in December",
    status: "pending",
  },
  {
    id: "ideas",
    label: "Pick 3 ideas for the holiday week",
    status: "running",
  },
  {
    id: "saved",
    label: "Find the posts with the most saves",
    status: "done",
  },
  {
    id: "reason",
    label: "Write the reason for each idea",
    status: "pending",
  },
]

/* The composer comes from another batch: the box only marks where the stack rests. */
function Scene({
  children,
  hint = "Send more instructions or wait for it to finish",
}: {
  children?: React.ReactNode
  hint?: string
}) {
  return (
    <div className="w-[min(100%,46rem)] p-4">
      {children}
      <div className="h-28 rounded-xl bg-background px-4 pt-3 text-sm text-faint-foreground shadow-composer ring-1 ring-border">
        {hint}
      </div>
    </div>
  )
}

/* The screenshot has no focus ring, as in the prototype; focus is already checked before it. */
const blur = () => (document.activeElement as HTMLElement | null)?.blur()

const meta = {
  title: "AI Chat/Composer/Stack above the composer",
  component: ComposerStack,
  tags: ["autodocs"],
  args: { onStackedChange: fn() },
  render: (args) => (
    <Scene>
      <ComposerStack {...args} />
    </Scene>
  ),
  parameters: { a11y: { test: "error" } },
} satisfies Meta<typeof ComposerStack>

export default meta
type Story = StoryObj<typeof meta>

export const OneCollapsed: Story = {
  name: "One collapsed card",
  args: {
    children: <TasksCard label="Topic research tasks" tasks={tasks} />,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const card = canvas.getByRole("region", {
      name: "Topic research tasks",
    })
    const header = within(card).getByRole("button", { name: /Tasks/ })
    await expect(header).toHaveAttribute("aria-expanded", "false")
    await expect(header).toHaveTextContent("2/5 done")
    await expect(within(card).queryByRole("list")).toBeNull()
    await expect(header.getBoundingClientRect().height).toBe(36)
  },
}

export const Open: Story = {
  name: "Open",
  args: {
    children: <TasksCard label="Topic research tasks" tasks={tasks} />,
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement)
    const header = canvas.getByRole("button", { name: /Tasks/ })
    await expect(header).toHaveAttribute("data-slot", "stack-card-header")
    await step("opens and focus moves down to the collapse row", async () => {
      await userEvent.click(header)
      await expect(header).toHaveAttribute("aria-expanded", "true")
      await waitFor(() =>
        expect(
          canvas.getByRole("button", { name: "Collapse tasks" }),
        ).toHaveFocus(),
      )
    })
    await step("collapses and focus returns to the header", async () => {
      await userEvent.keyboard("{Enter}")
      await expect(header).toHaveAttribute("aria-expanded", "false")
      await waitFor(() => expect(header).toHaveFocus())
    })
    await step("opens again from the keyboard", async () => {
      await userEvent.keyboard("{Enter}")
      await waitFor(() =>
        expect(canvas.getAllByRole("listitem")).toHaveLength(5),
      )
    })
    blur()
  },
}

const stackedCards = [
  <StackCard
    key="approval"
    label="Approval needed"
    icon={IconHandStop}
    iconTone="warning"
    title="Approval needed"
    summary="Publish the Holiday Kit carousel on Instagram"
  />,
  <TasksCard key="tasks" label="Topic research tasks" tasks={tasks} />,
  <ModelFallbackCard key="model" from="Opus 5.5" to="Sonnet 4.6" />,
]

export const PeekingEdges: Story = {
  name: "Several with edges showing behind",
  args: { defaultStacked: true, children: stackedCards },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const cards = canvas.getAllByRole("region")
    await expect(cards).toHaveLength(1)
    await expect(cards[0]).toHaveAccessibleName(
      "Approval needed and 2 more cards",
    )
    const header = within(cards[0]).getByRole("button")
    await expect(header).toHaveAccessibleName(
      "Approval needed Publish the Holiday Kit carousel on Instagram and 2 more cards",
    )
    await expect(
      canvasElement.querySelectorAll(
        "[data-slot=composer-stack-peek] > [aria-hidden]",
      ),
    ).toHaveLength(2)
  },
}

/* With one card behind, the spoken count is singular. */
export const PeekingOne: Story = {
  name: "Two, with one card behind",
  args: { defaultStacked: true, children: stackedCards.slice(0, 2) },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const card = canvas.getByRole("region")
    await expect(card).toHaveAccessibleName("Approval needed and 1 more card")
    await expect(within(card).getByRole("button")).toHaveAccessibleName(
      "Approval needed Publish the Holiday Kit carousel on Instagram and 1 more card",
    )
  },
}

export const StackExpanded: Story = {
  name: "Several, opened with one click",
  args: { defaultStacked: true, children: stackedCards },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const header = canvas.getByRole("button", { name: /2 more/ })
    const controlled = (header.getAttribute("aria-controls") ?? "").split(" ")
    await expect(controlled).toHaveLength(2)
    for (const id of controlled)
      await expect(
        canvasElement.ownerDocument.getElementById(id),
      ).not.toBeVisible()
    header.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onStackedChange).toHaveBeenCalledWith(false)
    await expect(
      canvasElement.querySelectorAll("[data-slot=stack-card]"),
    ).toHaveLength(3)
    await waitFor(() =>
      expect(
        within(
          canvas.getByRole("region", { name: "Approval needed" }),
        ).getByText("Publish the Holiday Kit carousel on Instagram")
          .parentElement,
      ).toHaveFocus(),
    )
    await expect(
      canvas.getByRole("status", { name: "Model switched" }),
    ).toBeVisible()
    await expect(canvas.queryByText("+2")).toBeNull()
    blur()
  },
}

export const AgentTasks: Story = {
  name: "Agent tasks (2/5)",
  args: {
    children: (
      <TasksCard label="Topic research tasks" tasks={tasks} defaultOpen />
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const items = canvas.getAllByRole("listitem")
    await expect(items.map((item) => item.dataset.status)).toEqual([
      "running",
      "pending",
      "pending",
      "done",
      "done",
    ])
    await expect(items[0]).toHaveTextContent(
      "Pick 3 ideas for the holiday week, in progress",
    )
    await expect(items[4]).toHaveTextContent(/, done$/)
    await expect(
      canvasElement.querySelector("[data-slot=shine-icon]"),
    ).not.toBeNull()
  },
}

export const PlanMode: Story = {
  name: "Plan mode on",
  args: { children: <PlanModeCard onExit={fn()} /> },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const card = canvas.getByRole("region", { name: "Plan mode" })
    await expect(card).toHaveTextContent(
      "Proposes the plan and waits for your OK before it acts",
    )
    const exit = within(card).getByRole("button", {
      name: "Leave plan mode",
    })
    await expect(exit.getBoundingClientRect().width).toBe(36)
    await userEvent.click(exit)
    const onExit = (args.children as React.ReactElement<{ onExit: () => void }>)
      .props.onExit
    await expect(onExit).toHaveBeenCalledOnce()
    blur()
  },
}

export const ModelFallback: Story = {
  name: "Model switch notice",
  args: {
    children: (
      <ModelFallbackCard from="Opus 5.5" to="Sonnet 4.6" onDismiss={fn()} />
    ),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const status = canvas.getByRole("status")
    await expect(status).toHaveTextContent(
      "Model switched Opus 5.5 is overloaded, so this request used Sonnet 4.6",
    )
    await userEvent.click(
      within(status).getByRole("button", { name: "Dismiss" }),
    )
    const onDismiss = (
      args.children as React.ReactElement<{ onDismiss: () => void }>
    ).props.onDismiss
    await expect(onDismiss).toHaveBeenCalledOnce()
    blur()
  },
}

const manyTasks: StackTask[] = [
  ...tasks,
  {
    id: "times",
    label: "See the best times in December",
    status: "pending",
  },
  {
    id: "competitors",
    label: "Look at competitors' holiday posts",
    status: "pending",
  },
  {
    id: "hashtags",
    label: "Pick the hashtags for each idea",
    status: "pending",
  },
  { id: "summary", label: "Send the summary to Ana", status: "pending" },
]

/* With more tasks than fit, the list scrolls and Tab reaches it. */
export const ManyTasks: Story = {
  name: "Many tasks (the list scrolls)",
  args: {
    children: (
      <TasksCard label="Topic research tasks" tasks={manyTasks} defaultOpen />
    ),
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const list = await canvas.findByRole("region", { name: "Task list" })
    await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight)
    await expect(canvas.getAllByRole("listitem")).toHaveLength(9)
    canvas.getByRole("button", { name: /Tasks/ }).focus()
    await userEvent.tab()
    await expect(list).toHaveFocus()
    blur()
  },
}

export const Empty: Story = {
  name: "No cards (disappears)",
  args: { children: null },
  render: (args) => (
    <Scene hint="Ask Paid media for something. Use @ to mention campaigns and posts">
      <ComposerStack {...args} />
    </Scene>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector("[data-slot=composer-stack]"),
    ).toBeNull()
    await expect(within(canvasElement).queryByRole("region")).toBeNull()
  },
}
