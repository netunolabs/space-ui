import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import {
  type FlowPhase,
  type FlowTask,
  MultiAgentFlow,
  MultiAgentFlowCard,
  MultiAgentFlowStack,
} from "./multi-agent-flow"

const now = new Date("2026-12-10T14:00:00")
const secondsAgo = (seconds: number) => new Date(now.getTime() - seconds * 1000)

const agents = {
  research: { name: "Audience research", hue: "saturn" },
  community: { name: "Community manager", hue: "uranus" },
  reviewer: { name: "Copy editor", hue: "aurora" },
  paidMedia: { name: "Paid media", hue: "tide" },
  budget: { name: "Budget control", hue: "nebula" },
} satisfies Record<string, FlowTask["agent"]>

const research: FlowPhase = {
  id: "search",
  title: "Research",
  tasks: [
    {
      agent: agents.research,
      text: "mapped the Serum C audience",
      status: "done",
      duration: 38,
    },
    {
      agent: agents.research,
      text: "compared 3 competitors",
      status: "done",
      duration: 41,
    },
  ],
}

const writing = (
  live: FlowTask["status"],
  next: FlowTask["status"],
): FlowPhase => ({
  id: "copy",
  title: "Copy",
  tasks: [
    {
      agent: agents.community,
      text: "wrote the Reels script",
      status: "done",
      duration: 54,
    },
    {
      agent: agents.reviewer,
      text: live === "done" ? "wrote 4 captions" : "writing 4 captions",
      status: live,
      startedAt: secondsAgo(47),
      duration: 47,
    },
    {
      agent: agents.reviewer,
      text: "review the ads",
      status: next,
      duration: 32,
    },
  ],
})

const media = (
  first: FlowTask["status"],
  second: FlowTask["status"],
): FlowPhase => ({
  id: "media",
  title: "Media",
  tasks: [
    {
      agent: agents.paidMedia,
      text:
        first === "failed"
          ? "build 3 ad sets: the Meta Ads account lost its permission"
          : "build 3 ad sets",
      status: first,
      duration: 62,
    },
    {
      agent: agents.budget,
      text: "split $9,000.00 across the ad sets",
      status: second,
      duration: 20,
    },
  ],
})

const running = [
  research,
  writing("running", "queued"),
  media("queued", "queued"),
]
const finished = [research, writing("done", "done"), media("done", "done")]
const failed = [research, writing("done", "done"), media("failed", "paused")]
const stopped = [
  research,
  writing("paused", "queued"),
  media("queued", "queued"),
]

const queued = running.map((step) => ({
  ...step,
  tasks: step.tasks.map((task) => ({ ...task, status: "queued" as const })),
}))

const frame = (width: string) => `${width} rounded-xl p-3 ring-1 ring-border`

const widths = {
  card: "w-[752px]",
  row: "w-[min(784px,calc(100vw-2rem))]",
  phone: "w-[360px]",
}

const meta = {
  title: "AI Chat/Work/Multi-agent workflow",
  component: MultiAgentFlowCard,
  tags: ["autodocs"],
  args: {
    name: "Serum C launch",
    status: "running",
    phases: running,
    startedAt: secondsAgo(267),
    now,
  },
  argTypes: {
    status: {
      control: "inline-radio",
      options: ["queued", "running", "done", "failed", "stopped"],
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={frame(
          widths[(parameters.width as keyof typeof widths) ?? "card"],
        )}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MultiAgentFlowCard>

export default meta
type Story = StoryObj<typeof meta>

const strip = (root: HTMLElement) =>
  Array.from(
    root.querySelectorAll<HTMLElement>("[data-slot=flow-strip] > span"),
  ).map((segment) => segment.dataset.state)

const segment = (root: HTMLElement, state: string) =>
  root.querySelector(
    `[data-slot=flow-strip] > [data-state=${state}]`,
  ) as HTMLElement

const phase = (root: HTMLElement, title: string) =>
  within(root).getByRole("button", { name: new RegExp(`^${title}`) })

/* In the conversation it opens by itself: the phase with someone working is open, the others are closed. */
export const Running: Story = {
  name: "Running (phases and agents)",
  parameters: { width: "row" },
  render: (args) => (
    <MultiAgentFlow
      {...args}
      verb={{ running: "Setting up campaign:", done: "Set up the campaign:" }}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const row = canvas.getByRole("button", { name: /^Setting up campaign:/ })
    await expect(row).toHaveAttribute("aria-expanded", "true")
    await expect(row).toHaveTextContent(/\(3\/7 steps\), 3 of 7 steps/)
    await expect(row).toHaveTextContent(/4\smin\s27\ss/)
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute(
      "title",
      "Setting up campaign: Serum C launch, 3 of 7 steps",
    )
    await expect(phase(canvasElement, "Research")).toHaveAccessibleName(
      "Research , 2 of 2, done",
    )
    await expect(phase(canvasElement, "Research")).toHaveAttribute(
      "aria-expanded",
      "false",
    )
    await expect(phase(canvasElement, "Copy")).toHaveAttribute(
      "aria-expanded",
      "true",
    )
    const live = canvasElement.querySelector(
      "[data-slot=plan-task][data-status=running]",
    ) as HTMLElement
    await expect(live).toHaveTextContent(/in progress$/)
    await expect(live.querySelector("[data-slot=shine-text]")).toHaveAttribute(
      "data-active",
    )
    await expect(
      canvas.getByText("review the ads").closest("li"),
    ).toHaveTextContent(/queued$/)
    await userEvent.click(phase(canvasElement, "Research"))
    await waitFor(() =>
      expect(canvas.getByText("compared 3 competitors")).toBeVisible(),
    )
    phase(canvasElement, "Research").focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(canvas.queryByText("compared 3 competitors")).toBeNull(),
    )
    phase(canvasElement, "Research").blur()
  },
}

/* In the card above the composer it stays closed; a click opens the phases. */
export const RunningCard: Story = {
  name: "Running in the card above the composer",
  play: async ({ canvas, canvasElement }) => {
    const card = canvas.getByRole("button", {
      name: "Workflow: Serum C launch, 3 of 7 steps",
    })
    await expect(card).toHaveAttribute("aria-expanded", "false")
    await expect(card).toHaveAttribute("data-slot", "multi-agent-flow-trigger")
    await expect(strip(canvasElement)).toEqual(["done", "active", "upcoming"])
    const pulse = getComputedStyle(segment(canvasElement, "active"))
    await expect(pulse.animationName).toBe("pulse")
    await expect(pulse.animationDuration).toBe("2s")
    await expect(
      getComputedStyle(segment(canvasElement, "done")).animationName,
    ).toBe("none")
    await expect(card).toHaveTextContent(/3\/7/)
    await userEvent.click(card)
    await expect(card).toHaveAttribute("aria-expanded", "true")
    await waitFor(() =>
      expect(canvas.getByText("writing 4 captions")).toBeVisible(),
    )
    await userEvent.keyboard("{Enter}")
    await expect(card).toHaveAttribute("aria-expanded", "false")
    await waitFor(() =>
      expect(canvas.queryByText("writing 4 captions")).toBeNull(),
    )
    card.blur()
  },
}

/* Done: only the header, with the green badge, the total time and the full strip. */
export const Done: Story = {
  name: "Done",
  args: { status: "done", phases: finished, duration: 760 },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(
      canvas.getByText("Workflow: Serum C launch, done, 7 of 7 steps"),
    ).toHaveClass("sr-only")
    await expect(canvas.getByText("Done")).toBeInTheDocument()
    await expect(strip(canvasElement)).toEqual(["done", "done", "done"])
    await expect(
      canvasElement.querySelector("[data-slot=multi-agent-flow-card]"),
    ).toHaveTextContent(/12\smin\s40\ss/)
  },
}

/* Failed: opens right away and only the phase that got stuck, with the agent in red and the next one stopped. */
export const Failed: Story = {
  name: "Failed",
  args: { status: "failed", phases: failed, duration: 545 },
  play: async ({ canvas, canvasElement }) => {
    const card = canvas.getByRole("button", {
      name: "Workflow: Serum C launch, failed at step 6 of 7",
    })
    await expect(card).toHaveAttribute("aria-expanded", "true")
    await expect(strip(canvasElement)).toEqual(["done", "done", "failed"])
    await expect(
      canvasElement.querySelectorAll("[data-slot=plan-phase]"),
    ).toHaveLength(1)
    await expect(phase(canvasElement, "Media")).toHaveAttribute(
      "aria-expanded",
      "true",
    )
    const broken = canvasElement.querySelector(
      "[data-slot=plan-task][data-status=failed]",
    ) as HTMLElement
    await expect(broken).toHaveTextContent(/lost its permission/)
    await expect(broken).toHaveTextContent(/failed$/)
    await expect(
      canvasElement.querySelector("[data-slot=plan-task][data-status=paused]"),
    ).toHaveTextContent(/stopped$/)
    await userEvent.click(card)
    await waitFor(() =>
      expect(canvasElement.querySelector("[data-slot=plan-phases]")).toBeNull(),
    )
    await userEvent.click(card)
    await waitFor(() =>
      expect(canvas.getByText(/lost its permission/)).toBeVisible(),
    )
    card.blur()
  },
}

/* Interrupted by the person: the neutral badge and the phase where it stopped in gray on the strip. */
export const Stopped: Story = {
  name: "Interrupted",
  args: { status: "stopped", phases: stopped, duration: 330 },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(
      canvas.getByText("Workflow: Serum C launch, canceled at step 4 of 7"),
    ).toHaveClass("sr-only")
    await expect(canvas.getByText("Canceled")).toBeInTheDocument()
    await expect(strip(canvasElement)).toEqual(["done", "stopped", "upcoming"])
  },
}

/* With reduced motion the strip's active segment stops pulsing; the color still says which phase is running. */
export const ReducedMotion: Story = {
  name: "Strip still with reduced motion",
  decorators: [
    (Story) => (
      <div data-motion="reduce">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvasElement }) => {
    await expect(strip(canvasElement)).toEqual(["done", "active", "upcoming"])
    const active = segment(canvasElement, "active")
    await expect(getComputedStyle(active).animationName).toBe("none")
    await expect(getComputedStyle(active).opacity).toBe("1")
    await expect(getComputedStyle(active).backgroundColor).not.toBe(
      getComputedStyle(segment(canvasElement, "upcoming")).backgroundColor,
    )
  },
}

/* Queued: the card with the "Queued" badge and the empty strip; in the conversation, the closed row, without shine. */
export const Queued: Story = {
  name: "Queued",
  parameters: { width: "row" },
  args: { status: "queued", phases: queued, startedAt: undefined },
  render: (args) => (
    <div className="grid gap-3">
      <MultiAgentFlowCard {...args} data-testid="card" />
      <MultiAgentFlow {...args} data-testid="row" />
    </div>
  ),
  play: async ({ canvas }) => {
    const card = canvas.getByTestId("card")
    await expect(within(card).queryByRole("button")).toBeNull()
    await expect(
      within(card).getByText("Workflow: Serum C launch, queued, 7 steps"),
    ).toHaveClass("sr-only")
    await expect(within(card).getByText("Queued")).toBeVisible()
    await expect(within(card).getByText("0/7")).toBeVisible()
    await expect(strip(card)).toEqual(["upcoming", "upcoming", "upcoming"])
    const row = within(canvas.getByTestId("row")).getByRole("button")
    await expect(row).toHaveAttribute("aria-expanded", "false")
    await expect(row).toHaveTextContent(
      /^Queued: Serum C launch\(0\/7 steps\), 0 of 7 steps/,
    )
    await expect(row.querySelector("[data-slot=work-row-status]")).toBeNull()
    await expect(
      row.querySelector("[data-slot=shine-text][data-active]"),
    ).toBeNull()
    await expect(
      row.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute("title", "Queued: Serum C launch, 7 steps")
  },
}

/* In the conversation, a finished row comes closed: the state word and the total time; open it to see the phases. */
export const FinishedRows: Story = {
  name: "Done, failed and interrupted in the conversation",
  parameters: { width: "row" },
  args: { startedAt: undefined },
  render: (args) => (
    <div className="grid gap-1">
      <MultiAgentFlow
        {...args}
        status="done"
        phases={finished}
        duration={760}
      />
      <MultiAgentFlow
        {...args}
        status="failed"
        phases={failed}
        duration={545}
      />
      <MultiAgentFlow
        {...args}
        status="stopped"
        phases={stopped}
        duration={330}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const [done, broken, halted] = canvas.getAllByRole("button")
    for (const row of [done, broken, halted])
      await expect(row).toHaveAttribute("aria-expanded", "false")
    await expect(done).toHaveTextContent(
      /^Ran the workflow Serum C launch\(7\/7 steps\), 7 of 7 steps/,
    )
    await expect(done).toHaveTextContent(/12\smin\s40\ss/)
    await expect(done?.querySelector("[data-slot=work-row-status]")).toBeNull()
    await expect(within(broken as HTMLElement).getByText("failed")).toHaveClass(
      "text-status-danger-text",
    )
    await expect(broken).toHaveTextContent(/^Run the workflow/)
    await expect(
      within(halted as HTMLElement).getByText("interrupted"),
    ).toHaveAttribute("data-tone", "neutral")
    await expect(
      canvasElement.querySelectorAll("[data-slot=work-row-title]")[2],
    ).toHaveAttribute(
      "title",
      "Run the workflow Serum C launch, canceled at step 4 of 7",
    )
    await userEvent.click(broken as HTMLElement)
    await waitFor(() =>
      expect(canvas.getByText(/lost its permission/)).toBeVisible(),
    )
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(canvas.queryByText(/lost its permission/)).toBeNull(),
    )
    ;(broken as HTMLElement).blur()
  },
}

const showAll = fn()

/* Two running: the front one, static, with the count and two edges behind; a click shows all. */
export const Stacked: Story = {
  name: "Several stacked workflows",
  render: (args) => (
    <MultiAgentFlowStack
      onShowAll={showAll}
      flows={[
        args,
        {
          name: "December Black Friday",
          phases: [media("running", "queued")],
          startedAt: secondsAgo(40),
          now,
        },
      ]}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    showAll.mockClear()
    const card = canvas.getByRole("button", {
      name: "2 workflows running. In front: Serum C launch, 3 of 7 steps",
    })
    await expect(card).not.toHaveAttribute("aria-expanded")
    await expect(card).toHaveTextContent(/\+1 workflow/)
    const stack = canvasElement.querySelector(
      "[data-slot=multi-agent-flow-stack]",
    ) as HTMLElement
    await expect(
      stack.querySelectorAll(":scope > span[aria-hidden=true]"),
    ).toHaveLength(2)
    await expect(getComputedStyle(stack).paddingTop).toBe("10px")
    await expect(
      canvasElement.querySelectorAll("[data-slot=multi-agent-flow-card]"),
    ).toHaveLength(1)
    await userEvent.click(card)
    await expect(showAll).toHaveBeenCalledOnce()
    await userEvent.keyboard("{Enter}")
    await expect(showAll).toHaveBeenCalledTimes(2)
    await expect(canvas.queryByText("writing 4 captions")).toBeNull()
    card.blur()
  },
}

/* The phase that starts running opens by itself and the one that ends collapses. */
function NextPhase(props: React.ComponentProps<typeof MultiAgentFlow>) {
  const [moved, setMoved] = React.useState(false)
  React.useEffect(() => {
    const timer = window.setTimeout(setMoved, 400, true)
    return () => window.clearTimeout(timer)
  }, [])
  return (
    <MultiAgentFlow
      {...props}
      phases={
        moved
          ? [research, writing("done", "done"), media("running", "queued")]
          : running
      }
    />
  )
}

export const NextPhaseStarts: Story = {
  name: "Next phase starts",
  parameters: { width: "row" },
  render: (args) => <NextPhase {...args} />,
  play: async ({ canvasElement }) => {
    await expect(phase(canvasElement, "Copy")).toHaveAttribute(
      "aria-expanded",
      "true",
    )
    await expect(phase(canvasElement, "Media")).toHaveAttribute(
      "aria-expanded",
      "false",
    )
    await waitFor(() =>
      expect(phase(canvasElement, "Media")).toHaveAttribute(
        "aria-expanded",
        "true",
      ),
    )
    await expect(phase(canvasElement, "Copy")).toHaveAttribute(
      "aria-expanded",
      "false",
    )
  },
}

/* At 360px the name truncates and the rest of the row fits: count, pill, badge, time and strip. */
export const Mobile: Story = {
  name: "On a phone",
  parameters: { width: "phone" },
  render: (args) => (
    <div className="grid gap-3">
      <MultiAgentFlowStack
        flows={[
          args,
          {
            name: "December Black Friday",
            phases: [media("running", "queued")],
          },
        ]}
      />
      <MultiAgentFlowCard
        {...args}
        status="done"
        phases={finished}
        duration={760}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("+1 workflow")).toBeVisible()
    await expect(canvas.getByText("Done")).toBeVisible()
    for (const card of canvasElement.querySelectorAll<HTMLElement>(
      "[data-slot=multi-agent-flow-card]",
    )) {
      await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth)
      const bar = card.querySelector("[data-slot=flow-strip]") as HTMLElement
      await expect(bar.getBoundingClientRect().right).toBeLessThanOrEqual(
        card.getBoundingClientRect().right,
      )
    }
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth + 1,
    )
  },
}
