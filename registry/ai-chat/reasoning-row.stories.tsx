import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import { ReasoningImage, ReasoningRow } from "./reasoning-row"

const surface = "rounded-xl p-3 ring-1 ring-border"

const meta = {
  title: "AI Chat/Work/Reasoning row",
  component: ReasoningRow,
  tags: ["autodocs"],
  argTypes: {
    status: { control: "select", options: ["running", "done", "stopped"] },
  },
  decorators: [
    (Story) => (
      <div className={`w-[min(784px,calc(100vw-2rem))] ${surface}`}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ReasoningRow>

export default meta
type Story = StoryObj<typeof meta>

const header = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-header]")

const titleOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-title]")

const tone =
  "The person wants a light tone and up to 150 characters. The brand guide avoids the word cheap."

const plan =
  "I'll start from the November captions that got the most saves: a short sentence, one benefit and a question at the end. Three options, one about gifts, one about routine and one about the kit."

const thoughts = (
  <>
    <p>{tone}</p>
    <p>{plan}</p>
  </>
)

/* With no text yet (the empty first chunk of the stream), the row is static; the time only shows after 1 s. */
export const Thinking: Story = {
  name: "Thinking (shine, time after 1 s)",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now())
    return (
      <ReasoningRow {...args} status="running" startedAt={startedAt}>
        {""}
      </ReasoningRow>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=shine-text]"),
    ).toHaveAttribute("data-active")
    await expect(canvasElement.querySelector("time")).toBeNull()
    await waitFor(
      () =>
        expect(canvasElement.querySelector("time")).toHaveTextContent("2 s"),
      { timeout: 3500 },
    )
    await expect(titleOf(canvasElement)).toHaveAttribute("title", "Thinking")
  },
}

const notes = [
  "The Holiday Kit carousel had a reach of 48.2K and a CPA of $12.40.",
  "The Night routine Reel got more saves, but its reach fell 12%.",
  "The interest audience is worn out: frequency went above 3.1.",
  "Thursday and Friday nights bring more saves.",
  "The guide asks for emoji only at the end and never the word cheap.",
  "The question at the end draws comments; all three options will have one.",
  "Before sending, I check the 150-character limit of each one.",
  "I'll go with the three captions and show the before and after.",
  "The gift one opens with the packaging; the routine one, with the serum.",
  "The kit one talks about the price per item, without saying cheap.",
  "If the person asks for something shorter, I'll cut the question at the end.",
]

const later = [
  "The routine caption can mention the nighttime steps.",
  "The gift one closes with the question about who will get the kit.",
  "All that's left is checking the hashtags of the December campaign.",
]

const atEnd = (box: HTMLElement) =>
  box.scrollTop + box.clientHeight >= box.scrollHeight - 1

const fade = (root: HTMLElement, side: "top" | "bottom") =>
  root.querySelector(`[data-slot=detail-box-fade][data-side=${side}]`)

/* Opens by itself while it is the newest row; the scroll follows the text until the person scrolls up. */
export const Streaming: Story = {
  name: "Thinking as the text arrives",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 4000)
    const [count, setCount] = React.useState(0)
    return (
      <div className="grid gap-3">
        <ReasoningRow {...args} status="running" startedAt={startedAt}>
          {thoughts}
          {[...notes, ...later.slice(0, count)].map((line) => (
            <p key={line}>{line}</p>
          ))}
        </ReasoningRow>
        <Button
          size="xs"
          variant="outline"
          className="justify-self-start"
          disabled={count >= later.length}
          onClick={() => setCount(count + 1)}
        >
          Bring in more text
        </Button>
      </div>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", { name: /^Thinking… 4 seconds/ })
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(canvas.getByText(tone)).toBeVisible()
    const region = await waitFor(() =>
      canvas.getByRole("region", { name: "Reasoning" }),
    )
    await waitFor(() => expect(atEnd(region)).toBe(true))
    const more = canvas.getByRole("button", { name: "Bring in more text" })
    await userEvent.click(more)
    await waitFor(() => expect(canvas.getByText(later[0])).toBeInTheDocument())
    await waitFor(() => expect(atEnd(region)).toBe(true))
    region.scrollTop = 0
    await waitFor(() =>
      expect(fade(canvasElement, "top")).not.toHaveAttribute("data-shown"),
    )
    await userEvent.click(more)
    await waitFor(() => expect(canvas.getByText(later[1])).toBeInTheDocument())
    await expect(region.scrollTop).toBe(0)
    more.blur()
  },
}

/* Finished: faded and collapsed. The text only enters the DOM when it opens. */
export const Done: Story = {
  name: "Thought for 3 s (faded)",
  args: { status: "done", duration: 3, children: thoughts },
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Thought for 3 seconds",
    })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(button).toHaveAttribute("data-tone", "finished")
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Thought for 3 seconds",
    )
    await expect(canvas.queryByText(tone)).toBeNull()
    await userEvent.click(button)
    await waitFor(() => expect(canvas.getByText(tone)).toBeVisible())
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await waitFor(() => expect(canvas.queryByText(tone)).toBeNull())
    button.blur()
  },
}

export const Quick: Story = {
  name: "Thought (up to 1 s, no time)",
  args: {
    status: "done",
    duration: 0.8,
    children: (
      <p>I only need to swap the hashtag. Going with the approved caption.</p>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("button", { name: "Thought" })).toBeVisible()
    await expect(canvasElement.querySelector("time")).toBeNull()
    await expect(titleOf(canvasElement)).toHaveAttribute("title", "Thought")
  },
}

/* 13px text on the recessed row; an image in the reasoning becomes "[Image: …]". Enter and Space toggle. */
export const Expanded: Story = {
  name: "Expanded",
  args: {
    status: "done",
    duration: 4,
    defaultOpen: true,
    onOpenChange: fn(),
    children: (
      <>
        {thoughts}
        <p>
          <ReasoningImage alt="photo of the Holiday Kit on the table" />
        </p>
      </>
    ),
  },
  play: async ({ args, canvas, canvasElement }) => {
    const button = header(canvasElement) as HTMLElement
    await expect(button).toHaveAttribute("aria-expanded", "true")
    const text = canvas.getByText(tone)
    await expect(getComputedStyle(text).fontSize).toBe("13px")
    await expect(
      canvas.getByText("[Image: photo of the Holiday Kit on the table]"),
    ).toBeVisible()
    button.focus()
    await userEvent.keyboard("{Enter}")
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    await userEvent.keyboard(" ")
    await expect(button).toHaveAttribute("aria-expanded", "true")
    button.blur()
  },
}

/* Taller than 320px, the text scrolls in a region with a Tab stop and a fade at the bottom. */
export const Long: Story = {
  name: "Expanded and long",
  args: {
    status: "done",
    duration: 88,
    defaultOpen: true,
    children: (
      <>
        {thoughts}
        {notes.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    const region = await waitFor(() =>
      canvas.getByRole("region", { name: "Reasoning" }),
    )
    await expect(region.getBoundingClientRect().height).toBe(320)
    await expect(
      canvas.getByRole("button", {
        name: "Thought for 1 minute and 28 seconds",
      }),
    ).toHaveTextContent(/^Thought for 1\smin\s28\ss/)
    await expect(fade(canvasElement, "top")).not.toHaveAttribute("data-shown")
    await waitFor(() =>
      expect(fade(canvasElement, "bottom")).toHaveAttribute("data-shown"),
    )
    await userEvent.tab()
    await userEvent.tab()
    await expect(region).toHaveFocus()
    region.blur()
  },
}

export const Stopped: Story = {
  name: "Interrupted",
  args: {
    status: "stopped",
    duration: 12,
    children: (
      <p>
        Comparing the Holiday Kit CPA with November's, the increase came from
        the interest audience
      </p>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("interrupted")).toBeVisible()
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Thought for 12 seconds: interrupted",
    )
    await expect(
      canvas.getByRole("button", {
        name: "Thought for 12 seconds interrupted",
      }),
    ).toHaveAttribute("aria-expanded", "false")
  },
}

/* Collapses when it ends, unless the person has chosen: the one below was closed and opened again. */
export const Settles: Story = {
  name: "Collapses when it ends",
  render: function Render(args) {
    const [done, setDone] = React.useState(false)
    const row = {
      status: done ? ("done" as const) : ("running" as const),
      duration: done ? 4 : undefined,
    }
    return (
      <div className="grid gap-3">
        <ReasoningRow {...args} {...row} data-testid="untouched">
          {thoughts}
        </ReasoningRow>
        <ReasoningRow {...args} {...row} data-testid="chosen">
          <p>{plan}</p>
        </ReasoningRow>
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
  play: async ({ canvas }) => {
    const [untouched, chosen] = ["untouched", "chosen"].map(
      (id) => header(canvas.getByTestId(id)) as HTMLElement,
    )
    await expect(untouched).toHaveAttribute("aria-expanded", "true")
    await userEvent.click(chosen)
    await expect(chosen).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(chosen)
    await expect(chosen).toHaveAttribute("aria-expanded", "true")
    await userEvent.click(canvas.getByRole("button", { name: "Finish" }))
    await expect(untouched).toHaveAttribute("aria-expanded", "false")
    await expect(chosen).toHaveAttribute("aria-expanded", "true")
    await waitFor(() => expect(canvas.queryByText(tone)).toBeNull())
    await expect(canvas.getByText(plan)).toBeVisible()
    ;(document.activeElement as HTMLElement).blur()
  },
}
