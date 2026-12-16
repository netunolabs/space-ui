import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconChartBar,
  IconMessageCircle,
  IconPalette,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import { formatCompact } from "./chat-format"
import { StepsSummary } from "./steps-summary"
import { WorkRow, WorkRowLines } from "./work-row"

const surface = "rounded-xl p-3 ring-1 ring-border"

const meta = {
  title: "AI Chat/Work/Steps summary",
  component: StepsSummary,
  tags: ["autodocs"],
  args: {
    segments: [
      { verb: { running: "Reading", done: "Read" }, object: "48 comments" },
      {
        verb: { running: "Checking", done: "Checked" },
        object: "metrics for 6 posts",
      },
    ],
  },
  argTypes: {
    status: {
      control: "select",
      options: ["running", "done", "error", "waiting"],
    },
  },
  decorators: [
    (Story) => (
      <div className={`w-[min(784px,calc(100vw-2rem))] ${surface}`}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof StepsSummary>

export default meta
type Story = StoryObj<typeof meta>

const header = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-header]")

const answer = (text: string) => (
  <p className="mt-1 px-2 text-sm leading-[22px] text-foreground">{text}</p>
)

const posts = [
  "Holiday Kit carousel",
  "Evening routine Reel",
  "Serum C post",
  "Gift in 3 steps Reel",
  "Gift guide carousel",
  "Factory tour post",
]

const durations = [2, 2, undefined, 3, 2, undefined]

const commentsRow = (
  <WorkRow
    icon={IconMessageCircle}
    verb="Read"
    object="48 comments on the Holiday Kit carousel"
    duration={3}
  />
)

const finishedSteps = (
  <>
    {commentsRow}
    {posts.map((post, index) => (
      <WorkRow
        key={post}
        icon={IconChartBar}
        verb="Checked metrics for"
        object={post}
        duration={durations[index]}
      />
    ))}
  </>
)

/* The summary is the boundary: it opens on its own, stays in the present tense and the current step runs. */
export const Live: Story = {
  name: "Live in the present tense, with shine",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 12_000)
    return (
      <StepsSummary
        {...args}
        status="running"
        segments={[
          { verb: { running: "Reading", done: "Read" }, object: "48 comments" },
          {
            verb: { running: "Checking", done: "Checked" },
            object: "metrics for 4 posts",
          },
        ]}
      >
        {commentsRow}
        {posts.slice(0, 2).map((post) => (
          <WorkRow
            key={post}
            icon={IconChartBar}
            verb="Checked metrics for"
            object={post}
            duration={2}
          />
        ))}
        <WorkRow
          icon={IconChartBar}
          verb={{
            running: "Checking metrics for",
            done: "Checked metrics for",
          }}
          object="Serum C post"
          status="running"
          startedAt={startedAt}
        />
      </StepsSummary>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Reading 48 comments, checking metrics for 4 posts",
    })
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(button).toHaveAttribute("data-tone", "live")
    const verbs = button.querySelectorAll("[data-slot=shine-text][data-active]")
    await expect(verbs).toHaveLength(2)
    await expect(button.querySelector("[data-slot=icon-box]")).toBeNull()
    await expect(canvas.getByText("Serum C post")).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute(
      "title",
      "Reading 48 comments, checking metrics for 4 posts",
    )
  },
}

const atEnd = (box: HTMLElement) =>
  box.scrollTop + box.clientHeight >= box.scrollHeight - 1

const fade = (root: HTMLElement, side: "top" | "bottom") =>
  root.querySelector(`[data-slot=detail-box-fade][data-side=${side}]`)

/* Live and taller than 240px: the box scrolls, follows the end and lets go when the person scrolls up. */
export const LiveScrolling: Story = {
  name: "Live, scrolling and following the end",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 4000)
    const [count, setCount] = React.useState(3)
    return (
      <div className="grid gap-3">
        <StepsSummary {...args} status="running">
          {finishedSteps}
          {posts.slice(0, count).map((post) => (
            <WorkRow
              key={post}
              icon={IconChartBar}
              verb="Checked the reach of"
              object={post}
              duration={2}
            />
          ))}
          <WorkRow
            icon={IconChartBar}
            verb={{
              running: "Checking the reach of",
              done: "Checked the reach of",
            }}
            object="Gift in 3 steps Reel"
            status="running"
            startedAt={startedAt}
          />
        </StepsSummary>
        <Button
          size="xs"
          variant="outline"
          className="justify-self-start"
          disabled={count >= posts.length}
          onClick={() => setCount(count + 1)}
        >
          One more step
        </Button>
      </div>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const region = await waitFor(() =>
      canvas.getByRole("region", { name: "Steps" }),
    )
    await expect(region.getBoundingClientRect().height).toBe(240)
    await waitFor(() => expect(atEnd(region)).toBe(true))
    await waitFor(() =>
      expect(fade(canvasElement, "top")).toHaveAttribute("data-shown"),
    )
    await expect(fade(canvasElement, "bottom")).not.toHaveAttribute(
      "data-shown",
    )
    const more = canvas.getByRole("button", { name: "One more step" })
    await userEvent.click(more)
    await waitFor(() =>
      expect(canvas.getAllByText(posts[3]).length).toBeGreaterThan(1),
    )
    await waitFor(() => expect(atEnd(region)).toBe(true))
    region.scrollTop = 0
    await waitFor(() =>
      expect(fade(canvasElement, "top")).not.toHaveAttribute("data-shown"),
    )
    await userEvent.click(more)
    await waitFor(() =>
      expect(canvas.getAllByText(posts[4]).length).toBeGreaterThan(1),
    )
    await expect(region.scrollTop).toBe(0)
    await waitFor(() =>
      expect(fade(canvasElement, "bottom")).toHaveAttribute("data-shown"),
    )
    more.blur()
    await userEvent.tab()
    await userEvent.tab()
    await expect(region).toHaveFocus()
    region.blur()
  },
}

/* Finished, it moves to the past tense and fades completely, right above the reply. */
export const Done: Story = {
  name: "Done in the past tense (faded)",
  args: { status: "done" },
  render: (args) => (
    <>
      <StepsSummary {...args}>
        {commentsRow}
        <WorkRow
          icon={IconChartBar}
          verb="Checked metrics for"
          object="6 December posts"
          duration={9}
        />
      </StepsSummary>
      {answer(
        "The Holiday Kit comments look good: 41 compliments, 5 questions about delivery and 2 complaints about price. I set the 5 questions aside to answer today.",
      )}
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Read 48 comments, checked metrics for 6 posts",
    })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "finished")
    await expect(
      canvasElement.querySelector("[data-slot=shine-text][data-active]"),
    ).toBeNull()
    await expect(canvas.queryByText("6 December posts")).toBeNull()
  },
}

export const Failed: Story = {
  name: "With an error (doesn't fade)",
  args: { status: "error", failed: 1 },
  render: (args) => (
    <StepsSummary {...args}>
      {commentsRow}
      <WorkRow
        icon={IconChartBar}
        verb="Checked metrics for"
        object="5 December posts"
        duration={8}
      />
      <WorkRow
        icon={IconChartBar}
        verb="Check metrics for"
        object="Gift in 3 steps Reel"
        status="error"
      />
    </StepsSummary>
  ),
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Read 48 comments, checked metrics for 6 posts (1 failed)",
    })
    await expect(button).toHaveAttribute("data-tone", "live")
    await expect(canvas.getByText("(1 failed)")).toHaveClass(
      "text-status-danger-text",
    )
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute(
      "title",
      "Read 48 comments, checked metrics for 6 posts: 1 failed",
    )
    await userEvent.click(button)
    await waitFor(() => expect(canvas.getByText("failed")).toBeVisible())
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await waitFor(() => expect(canvas.queryByText("failed")).toBeNull())
    button.blur()
  },
}

/* With no rows to show, a false `{cond && rows}` doesn't become a button that opens empty. */
export const NoDetail: Story = {
  name: "No detail to open",
  args: { status: "done", children: false },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(canvas.getByText("48 comments")).toBeVisible()
  },
}

/* Only waiting: full strength, no button. */
export const Waiting: Story = {
  name: "Only waiting for approval",
  args: {
    status: "waiting",
    segments: [{ verb: "Waiting for approval to", object: "schedule 3 posts" }],
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "strong")
    await expect(canvas.getByText("schedule 3 posts")).toBeVisible()
  },
}

/* The current step in place of the count, with the icon and the running time. */
export const RollUp: Story = {
  name: "Single live line (shows the current step)",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 14_000)
    return (
      <StepsSummary
        {...args}
        status="running"
        current={{
          icon: IconPalette,
          verb: "Generating",
          object: "image 2 of 4",
          startedAt,
        }}
      />
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(canvas.getByText("image 2 of 4")).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute("title", "Generating image 2 of 4")
    const time = canvasElement.querySelector("time") as HTMLElement
    const first = time.textContent
    await expect(first).toMatch(/^1[45]\ss/)
    await waitFor(() => expect(time.textContent).not.toBe(first), {
      timeout: 2500,
    })
  },
}

/* Each step on a row without indent, inside the box of up to 240px. Enter and Space toggle it. */
export const Expanded: Story = {
  name: "Expanded with each step",
  args: { status: "done", defaultOpen: true, onOpenChange: fn() },
  render: (args) => (
    <>
      <StepsSummary {...args}>{finishedSteps}</StepsSummary>
      {answer(
        "The Holiday Kit comments look good: 41 compliments, 5 questions about delivery and 2 complaints about price.",
      )}
    </>
  ),
  play: async ({ args, canvas, canvasElement }) => {
    const button = header(canvasElement) as HTMLElement
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(canvas.getByText("Factory tour post")).toBeVisible()
    const child = canvasElement.querySelector<HTMLElement>(
      "[data-slot=work-row-nested] > [data-slot=work-row] > [data-slot=work-row-header]",
    )
    await expect(getComputedStyle(child as HTMLElement).paddingLeft).toBe("0px")
    await expect(canvas.queryByRole("region")).toBeNull()
    button.focus()
    await userEvent.keyboard("{Enter}")
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    await userEvent.keyboard(" ")
    await expect(button).toHaveAttribute("aria-expanded", "true")
    button.blur()
  },
}

/* A step that opens its own detail removes the 240px box: a row that opens doesn't sit in a scrolling box. */
export const ExpandableSteps: Story = {
  name: "With a step that opens (no box)",
  args: { status: "done", defaultOpen: true },
  render: (args) => (
    <StepsSummary {...args}>
      {finishedSteps}
      {posts.slice(0, 3).map((post) => (
        <WorkRow
          key={post}
          icon={IconChartBar}
          verb="Checked the reach of"
          object={post}
          duration={2}
        />
      ))}
      <WorkRow
        icon={IconChartBar}
        verb="Checked the reach of"
        object="Gift in 3 steps Reel"
        duration={3}
      >
        <WorkRowLines>
          <p>
            <b>Reach</b>: {formatCompact(31_700)}
          </p>
        </WorkRowLines>
      </WorkRow>
    </StepsSummary>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("button", { name: /Gift in 3 steps Reel/ }),
    ).toHaveAttribute("aria-expanded", "false")
    const viewport = canvasElement.querySelector<HTMLElement>(
      "[data-slot=detail-box-scroll]",
    ) as HTMLElement
    await expect(getComputedStyle(viewport).maxHeight).toBe("none")
    await expect(viewport.getBoundingClientRect().height).toBeGreaterThan(240)
    await expect(canvas.queryByRole("region")).toBeNull()
  },
}

/* When it ends, it collapses on its own; if the person opened or closed it, their choice stays. */
export const SettlesClosed: Story = {
  name: "Collapses when it ends",
  render: function Render(args) {
    const [done, setDone] = React.useState(false)
    return (
      <div className="grid gap-3">
        <StepsSummary {...args} status={done ? "done" : "running"}>
          {commentsRow}
        </StepsSummary>
        <Button
          size="xs"
          variant="outline"
          className="justify-self-start"
          onClick={() => setDone(true)}
        >
          Finish
        </Button>
      </div>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(header(canvasElement)).toHaveAttribute("aria-expanded", "true")
    await userEvent.click(canvas.getByRole("button", { name: "Finish" }))
    await expect(header(canvasElement)).toHaveAttribute(
      "aria-expanded",
      "false",
    )
    await waitFor(() => expect(canvas.getAllByText("Read")).toHaveLength(1))
    ;(document.activeElement as HTMLElement).blur()
  },
}
