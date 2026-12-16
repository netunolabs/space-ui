import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconBrandInstagram } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import {
  ScheduledPost,
  SchedulePicker,
  SchedulePost,
  type ScheduleValue,
} from "./schedule-post"

const suggestions = [
  {
    date: "2026-12-11",
    time: "18:00",
    reason: "your most active audience",
    activity: 1,
  },
  {
    date: "2026-12-12",
    time: "10:00",
    reason: "good reach on weekends",
    activity: 0.78,
  },
  {
    date: "2026-12-13",
    time: "19:30",
    reason: "lots of saves at night",
    activity: 0.64,
  },
]

const meta = {
  title: "AI Chat/Requests/Schedule post",
  component: SchedulePicker,
  tags: ["autodocs"],
  args: {
    now: "2026-12-10T14:32:00-03:00",
    suggestions,
    onSchedule: fn(),
    onValueChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SchedulePicker>

export default meta
type Story = StoryObj<typeof meta>

/* The screenshot comes after the play: it waits for the layer to finish entering. */
const settle = (node: HTMLElement) =>
  waitFor(() => {
    expect(node).not.toHaveAttribute("data-starting-style")
    expect(node.getAnimations()).toHaveLength(0)
  })

const message = (canvasElement: HTMLElement) =>
  canvasElement.querySelector("[data-slot=schedule-message]") as HTMLElement

export const LoadingSuggestions: Story = {
  name: "Suggestions loading",
  args: { loadingSuggestions: true },
  play: async ({ canvas, canvasElement }) => {
    const box = canvasElement.querySelector("[data-slot=schedule-suggestions]")
    await expect(box).toHaveAttribute("aria-busy", "true")
    const skeleton = canvas.getByRole("img", {
      name: "Fetching the best times for your audience…",
    })
    await expect(
      skeleton.querySelectorAll("[data-slot=skeleton]"),
    ).toHaveLength(9)
    await expect(canvas.queryAllByRole("radio")).toHaveLength(0)
    const submit = canvas.getByRole("button", { name: "Schedule" })
    await expect(submit).toHaveAttribute("aria-disabled", "true")
    await expect(
      canvas.getByRole("gridcell", { name: /, December 9/ }),
    ).toHaveAttribute("aria-disabled", "true")
    await expect(
      canvas.getByRole("gridcell", { name: /December 10/ }),
    ).toHaveAttribute("aria-current", "date")
  },
}

export const SuggestionChosen: Story = {
  name: "Suggestion chosen",
  args: { defaultValue: { date: "2026-12-11", time: "18:00" } },
  play: async ({ canvas, args }) => {
    const radios = canvas.getAllByRole("radio")
    await expect(radios[0]).toHaveAccessibleName(/^Fri, Dec 11 · 18:00/)
    await expect(radios[0]).toHaveAttribute("aria-checked", "true")
    const time = canvas.getByRole("textbox", { name: "Time" })
    await expect(time).toHaveAccessibleDescription(/Brasília time/)

    radios[0].focus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(radios[1]).toHaveFocus()
    await expect(radios[1]).toHaveAttribute("aria-checked", "true")
    await expect(time).toHaveValue("10:00")
    await expect(
      canvas.getByRole("gridcell", { name: /December 12/ }),
    ).toHaveAttribute("aria-selected", "true")
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      date: "2026-12-12",
      time: "10:00",
    })

    const day = canvas.getByRole("gridcell", { name: /December 12/ })
    day.focus()
    await userEvent.keyboard("{ArrowRight}")
    const next = canvas.getByRole("gridcell", { name: /December 13/ })
    await expect(next).toHaveFocus()
    await expect(next).toHaveAttribute("aria-selected", "false")
    await userEvent.keyboard("{Enter}")
    await expect(next).toHaveAttribute("aria-selected", "true")
    await expect(radios[1]).toHaveAttribute("aria-checked", "false")

    radios[0].focus()
    await userEvent.keyboard("{Enter}")
    await expect(radios[0]).toHaveAttribute("aria-checked", "true")
    await expect(time).toHaveValue("18:00")
    await expect(args.onSchedule).not.toHaveBeenCalled()
    await expect(radios[1].className).toContain("hover:bg-accent")
    await userEvent.click(canvas.getByRole("button", { name: "Schedule" }))
    await expect(args.onSchedule).toHaveBeenCalledWith({
      date: "2026-12-11",
      time: "18:00",
    })
  },
}

/* The time is only checked on blur or Enter: while the person types, the polite region stays quiet. */
export const CustomTime: Story = {
  name: "Custom time",
  args: { defaultValue: { date: "2026-12-15", time: "" } },
  play: async ({ canvas, canvasElement, args }) => {
    await expect(canvas.queryByRole("radio", { checked: true })).toBeNull()
    const time = canvas.getByRole("textbox", { name: "Time" })
    await userEvent.type(time, "1")
    await expect(message(canvasElement)).toBeEmptyDOMElement()
    await userEvent.type(time, "8:4")
    await expect(message(canvasElement)).toBeEmptyDOMElement()
    await expect(time).not.toHaveAttribute("aria-invalid")

    await userEvent.clear(time)
    await userEvent.type(time, "25:00{Enter}")
    await expect(message(canvasElement)).toHaveTextContent(
      "Use a time such as 18:00",
    )
    await expect(time).toHaveAttribute("aria-invalid", "true")
    await expect(time).toHaveValue("25:00")
    await expect(
      canvas.getByRole("button", { name: "Schedule" }),
    ).toHaveAttribute("aria-disabled", "true")

    await userEvent.clear(time)
    await userEvent.type(time, "20")
    await expect(message(canvasElement)).toHaveTextContent(
      "Use a time such as 18:00",
    )
    await userEvent.type(time, "h")
    await userEvent.tab()
    await expect(time).toHaveValue("20:00")
    await expect(time).not.toHaveAttribute("aria-invalid")
    await expect(message(canvasElement)).toHaveTextContent(
      "Tue, Dec 15, at 20:00",
    )
    await expect(message(canvasElement)).toHaveAttribute("aria-live", "polite")
    await userEvent.click(canvas.getByRole("button", { name: "Schedule" }))
    await expect(args.onSchedule).toHaveBeenCalledWith({
      date: "2026-12-15",
      time: "20:00",
    })
  },
}

/* The notice doesn't block: the button becomes "Schedule anyway" and books the time that already has a post. */
export const Conflict: Story = {
  name: "Conflict with another post",
  args: {
    defaultValue: { date: "2026-12-11", time: "18:30" },
    conflicts: [
      { date: "2026-12-11", time: "18:30", label: "Holiday Kit Reels" },
    ],
  },
  play: async ({ canvas, canvasElement, args }) => {
    const box = message(canvasElement)
    await expect(box).toHaveAttribute("aria-live", "polite")
    await expect(box).toHaveTextContent(
      "There's already a post at 18:30: Holiday Kit Reels",
    )
    const note = box.querySelector("[data-slot=request-note]")
    await expect(note).toHaveAttribute("data-tone", "warning")
    await expect(
      note?.querySelector("svg.tabler-icon-alert-triangle"),
    ).not.toBeNull()
    await expect(
      canvas.getByRole("textbox", { name: "Time" }),
    ).not.toHaveAttribute("aria-invalid")
    const submit = canvas.getByRole("button", { name: "Schedule anyway" })
    await expect(submit).not.toHaveAttribute("aria-disabled")
    await userEvent.click(submit)
    await expect(args.onSchedule).toHaveBeenCalledWith({
      date: "2026-12-11",
      time: "18:30",
    })
    submit.blur()
  },
}

/* The app changes the value, as when editing another schedule: the calendar goes to the month of the chosen day. */
export const ValueFromApp: Story = {
  name: "Value changed by the app",
  render: function Render(args) {
    const [value, setValue] = React.useState<ScheduleValue | null>({
      date: "2026-12-11",
      time: "18:00",
    })
    return (
      <>
        <SchedulePicker {...args} value={value} onValueChange={setValue} />
        <button
          type="button"
          onClick={() => setValue({ date: "2027-01-15", time: "09:00" })}
        >
          Edit the January post
        </button>
      </>
    )
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("gridcell", { name: /December 11/ }),
    ).toHaveAttribute("aria-selected", "true")
    await userEvent.click(
      canvas.getByRole("button", { name: "Edit the January post" }),
    )
    await expect(canvas.getByRole("textbox", { name: "Time" })).toHaveValue(
      "09:00",
    )
    await waitFor(() =>
      expect(
        canvas.getByRole("gridcell", { name: /January 15/ }),
      ).toHaveAttribute("aria-selected", "true"),
    )
  },
}

export const PastTime: Story = {
  name: "Time in the past",
  args: { defaultValue: { date: "2026-12-10", time: "09:00" } },
  play: async ({ canvas, canvasElement, args }) => {
    await expect(message(canvasElement)).toHaveTextContent(
      "That time has passed. It's 14:32 now.",
    )
    await expect(canvas.getByRole("textbox", { name: "Time" })).toHaveAttribute(
      "aria-invalid",
      "true",
    )
    const submit = canvas.getByRole("button", { name: "Schedule" })
    await expect(submit).toHaveAttribute("aria-disabled", "true")
    submit.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onSchedule).not.toHaveBeenCalled()
  },
}

export const Scheduled: Story = {
  name: "Scheduled (label with edit and cancel)",
  render: () => <ScheduledPostDemo />,
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText(/Scheduled · Fri, Dec 11, 18:00/),
    ).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Edit time" }))
    await expect(onEdit).toHaveBeenCalled()
    await userEvent.click(
      canvas.getByRole("button", { name: "Cancel schedule" }),
    )
    await expect(onCancel).toHaveBeenCalled()
  },
}

const onEdit = fn()
const onCancel = fn()

function ScheduledPostDemo() {
  return (
    <ScheduledPost
      className="w-[min(340px,calc(100vw-2rem))]"
      value={{ date: "2026-12-11", time: "18:00" }}
      title="Holiday Kit carousel"
      icon={IconBrandInstagram}
      image={sampleImages[0]}
      onEdit={onEdit}
      onCancel={onCancel}
    />
  )
}

/* In the app, the picker opens from the Schedule button; picking closes it and returns the focus to the button. */
export const InPopover: Story = {
  name: "In a popover, from Schedule",
  render: (args) => <SchedulePost {...args} />,
  play: async ({ canvas, canvasElement, args }) => {
    const trigger = canvas.getByRole("button", { name: "Schedule" })
    await userEvent.click(trigger)
    const body = within(canvasElement.ownerDocument.body)
    const dialog = await body.findByRole("dialog", {
      name: "Schedule post",
    })
    const radios = within(dialog).getAllByRole("radio")
    await userEvent.click(radios[2])
    await expect(radios[2]).toHaveAttribute("aria-checked", "true")
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Schedule" }),
    )
    await expect(args.onSchedule).toHaveBeenCalledWith({
      date: "2026-12-13",
      time: "19:30",
    })
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    const again = await body.findByRole("dialog", {
      name: "Schedule post",
    })
    await settle(again)
    await expect(again).toHaveAttribute("data-side", "bottom")
  },
}

/* To wait for the app to confirm, it controls `open`: it holds the close that comes with scheduling and passes `scheduling`. */
export const WaitsForApp: Story = {
  name: "In a popover, waiting for the app to confirm",
  render: function Render(args) {
    const [open, setOpen] = React.useState(false)
    const [scheduling, setScheduling] = React.useState(false)
    const pending = React.useRef(false)
    return (
      <>
        <SchedulePost
          {...args}
          open={open}
          onOpenChange={(next) => {
            if (next || !pending.current) setOpen(next)
          }}
          scheduling={scheduling}
          onSchedule={(value) => {
            args.onSchedule?.(value)
            pending.current = true
            setScheduling(true)
          }}
        />
        <button
          type="button"
          onClick={() => {
            pending.current = false
            setScheduling(false)
            setOpen(false)
          }}
        >
          Confirm the schedule
        </button>
      </>
    )
  },
  play: async ({ canvas, canvasElement, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Schedule" }))
    const body = within(canvasElement.ownerDocument.body)
    const dialog = await body.findByRole("dialog", {
      name: "Schedule post",
    })
    await userEvent.click(within(dialog).getAllByRole("radio")[0])
    const submit = within(dialog).getByRole("button", { name: "Schedule" })
    await userEvent.click(submit)
    await expect(args.onSchedule).toHaveBeenCalledWith({
      date: "2026-12-11",
      time: "18:00",
    })
    await expect(submit).toHaveAttribute("data-busy", "true")
    await expect(dialog).toBeInTheDocument()
    await userEvent.click(
      canvas.getByRole("button", { name: "Confirm the schedule" }),
    )
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
  },
}

/* With no room below the button, the popover opens upward. */
export const InPopoverNearBottom: Story = {
  name: "In a popover, near the bottom edge",
  decorators: [
    (Story) => (
      <div className="flex h-[calc(100vh-2rem)] items-end">
        <Story />
      </div>
    ),
  ],
  render: (args) => <SchedulePost {...args} />,
  play: async ({ canvas, canvasElement }) => {
    const trigger = canvas.getByRole("button", { name: "Schedule" })
    await userEvent.click(trigger)
    const body = within(canvasElement.ownerDocument.body)
    const dialog = await body.findByRole("dialog", {
      name: "Schedule post",
    })
    await settle(dialog)
    await expect(dialog).toHaveAttribute("data-side", "top")
    const box = dialog.getBoundingClientRect()
    await expect(box.bottom).toBeLessThanOrEqual(
      trigger.getBoundingClientRect().top,
    )
  },
}
