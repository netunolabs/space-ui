import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, spyOn, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"
import { EventLog, type EventLogEntry } from "./event-log"

const turn: EventLogEntry[] = [
  {
    id: "1",
    at: 3.4,
    kind: "session",
    tone: "info",
    summary: "sess_01J9Z4",
    detail: { type: "session", id: "sess_01J9Z4", resumed: false },
  },
  { id: "2", at: 120, kind: "ping", summary: "The connection is alive" },
  {
    id: "3",
    at: 486,
    kind: "tool_call",
    tone: "warning",
    summary: "search_files, 1 argument",
    detail: { type: "tool_call", name: "search_files", input: { query: "Q3" } },
  },
  {
    id: "4",
    at: 1042,
    kind: "text",
    summary: "I found three reports from the third quarter.",
    detail: { type: "text", delta: "I found three reports" },
  },
  {
    id: "5",
    at: 1422,
    kind: "finish",
    tone: "success",
    summary: "stop · 312 tokens",
    detail: {
      type: "finish",
      reason: "stop",
      usage: { inputTokens: 1284, outputTokens: 312 },
    },
  },
]

const meta = {
  title: "App/Inspect/Event log",
  component: EventLog,
  tags: ["autodocs"],
  args: { events: turn },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof EventLog>

export default meta
type Story = StoryObj<typeof meta>

/* Only a row with `detail` is a button; the others are plain text. */
export const Default: Story = {
  name: "Default",
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("list", { name: "Events" })).toBeVisible()
    await expect(canvas.getAllByRole("listitem")).toHaveLength(5)
    await expect(canvas.getByText("+3 ms")).toBeVisible()
    await expect(canvas.getByText("+120 ms")).toBeVisible()
    await expect(canvas.getAllByRole("button")).toHaveLength(4)
    await expect(canvas.queryByRole("button", { name: /ping/ })).toBeNull()
  },
}

/* A row opens into the JSON of its event, whose tree takes the event's kind as its name. */
export const Expanded: Story = {
  name: "Expanded row",
  play: async ({ canvas }) => {
    const row = canvas.getByRole("button", { name: /session/ })
    await expect(row).toHaveAttribute("aria-expanded", "false")
    await expect(canvas.queryByText('"sess_01J9Z4"')).toBeNull()
    await userEvent.click(row)
    await expect(row).toHaveAttribute("aria-expanded", "true")
    await expect(canvas.getByRole("tree", { name: "session" })).toBeVisible()
    await expect(canvas.getByText('"sess_01J9Z4"')).toBeVisible()
  },
}

/* Several rows stay open at once, and each one closes on its own. */
export const SeveralOpen: Story = {
  name: "Several rows open",
  play: async ({ canvas }) => {
    const call = canvas.getByRole("button", { name: /tool_call/ })
    const finish = canvas.getByRole("button", { name: /finish/ })
    await userEvent.click(call)
    await userEvent.click(finish)
    await expect(canvas.getAllByRole("tree")).toHaveLength(2)
    await userEvent.click(call)
    await expect(canvas.getAllByRole("tree")).toHaveLength(1)
    await expect(finish).toHaveAttribute("aria-expanded", "true")
  },
}

/* Tab goes row by row; Enter and Space open the row, and Tab then enters its JSON. */
export const Keyboard: Story = {
  name: "Keyboard",
  play: async ({ canvas }) => {
    await userEvent.tab()
    const session = canvas.getByRole("button", { name: /session/ })
    await expect(session).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(session).toHaveAttribute("aria-expanded", "true")
    await userEvent.tab()
    await expect(
      canvas.getByRole("treeitem", { name: "session" }),
    ).toHaveFocus()
    await userEvent.tab({ shift: true })
    await userEvent.keyboard(" ")
    await expect(session).toHaveAttribute("aria-expanded", "false")
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: /tool_call/ }),
    ).toHaveFocus()
  },
}

/* The button inside an open row copies the event's whole JSON. */
export const Copy: Story = {
  name: "Copy an event",
  args: { copyLabel: "Copy the event", copiedLabel: "Event copied" },
  play: async ({ canvas }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    await userEvent.click(canvas.getByRole("button", { name: /session/ }))
    const button = canvas.getByRole("button", { name: "Copy the event" })
    await userEvent.click(button)
    await expect(write).toHaveBeenCalledWith(
      JSON.stringify(turn[0]?.detail, null, 2),
    )
    await waitFor(() => expect(button).toHaveAccessibleName("Event copied"))
    write.mockRestore()
  },
}

export const Tones: Story = {
  name: "Tones",
  args: {
    events: [
      { id: "1", at: 0, kind: "log", summary: "neutral, the default" },
      { id: "2", at: 8, kind: "start", tone: "info", summary: "info" },
      { id: "3", at: 92, kind: "done", tone: "success", summary: "success" },
      { id: "4", at: 140, kind: "retry", tone: "warning", summary: "warning" },
      { id: "5", at: 210, kind: "error", tone: "danger", summary: "danger" },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    const kinds = canvasElement.querySelectorAll("[data-slot=event-log-kind]")
    await expect(kinds[0]).toHaveClass("text-muted-foreground")
    await expect(kinds[4]).toHaveClass("text-status-danger-text")
    await expect(canvas.queryAllByRole("button")).toHaveLength(0)
  },
}

/* `collapsedDepth` folds each detail; `detail: null` still opens, because only `undefined` means none. */
export const FoldedDetails: Story = {
  name: "Folded details",
  args: {
    collapsedDepth: 1,
    events: [
      ...turn.slice(4),
      { id: "6", at: 1440, kind: "closed", summary: "No body", detail: null },
    ],
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: /finish/ }))
    await expect(
      canvas.getByRole("treeitem", { name: "usage" }),
    ).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(canvas.getByRole("button", { name: /closed/ }))
    await expect(
      canvas.getByRole("treeitem", { name: "closed: null" }),
    ).toBeVisible()
  },
}

const clock = (at: number) =>
  new Date(at).toISOString().slice("2025-03-04T".length, -1)

export const CustomTime: Story = {
  name: "Custom time and name",
  args: {
    label: "Job events",
    formatTime: clock,
    events: [
      { id: "1", at: 1741098600000, kind: "queued", summary: "Nightly export" },
      { id: "2", at: 1741098602140, kind: "started", summary: "Worker 4" },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("list", { name: "Job events" })).toBeVisible()
    await expect(canvas.getByText("14:30:02.140")).toBeVisible()
    const row = canvasElement.querySelector<HTMLElement>(
      "[data-slot=event-log-entry] > *",
    )
    if (!row) throw new Error("row not found")
    await expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth)
  },
}

/* The times share one column, so the kinds line up; under 20rem the summary moves under its kind. */
export const LongNames: Story = {
  name: "Long names, narrow",
  args: {
    events: [
      {
        id: "1",
        at: 12,
        kind: "workspace.knowledge.reindex.completed",
        tone: "success",
        summary: "1,284 files from the Northwind workspace, 3 skipped",
        detail: { indexed: 1281, skipped: 3 },
      },
      {
        id: "2",
        at: 1234567,
        kind: "text",
        summary: "A long reply that doesn't fit in the width of the panel",
      },
    ],
  },
  decorators: [
    (Story) => (
      <div className="w-64">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    for (const entry of canvas.getAllByRole("listitem"))
      await expect(entry.scrollWidth).toBeLessThanOrEqual(entry.clientWidth)
    const kind = canvasElement.querySelector<HTMLElement>(
      "[data-slot=event-log-kind]",
    )
    if (!kind) throw new Error("kind not found")
    await expect(kind.scrollWidth).toBeGreaterThan(kind.clientWidth)
    const starts = [
      ...canvasElement.querySelectorAll("[data-slot=event-log-kind]"),
    ].map((one) => Math.round(one.getBoundingClientRect().left))
    await expect(new Set(starts).size).toBe(1)
    await expect(kind).toHaveAttribute(
      "title",
      "workspace.knowledge.reindex.completed",
    )
    const summary = kind.nextElementSibling
    if (!summary) throw new Error("summary not found")
    await expect(summary.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      kind.getBoundingClientRect().bottom,
    )
  },
}

export const Empty: Story = {
  name: "Empty",
  args: { events: [], emptyLabel: "Nothing has arrived yet." },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Nothing has arrived yet.")).toBeVisible()
    await expect(canvas.queryByRole("list")).toBeNull()
  },
}

const many: EventLogEntry[] = Array.from({ length: 80 }, (_, index) => ({
  id: String(index),
  at: index * 37,
  kind: "text",
  summary: `Part ${index + 1} of the reply`,
  detail: { type: "text", index },
}))

/* The log has no height of its own: its parent scrolls, and the page around it doesn't grow. */
export const ManyEvents: Story = {
  name: "Many events that scroll",
  args: { events: many },
  decorators: [
    (Story) => (
      <section
        aria-label="Events panel"
        data-testid="panel"
        className="h-60 overflow-y-auto rounded-lg border p-2"
      >
        <Story />
      </section>
    ),
  ],
  play: async ({ canvas }) => {
    const panel = canvas.getByTestId("panel")
    await expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight)
    const page = document.documentElement
    await expect(page.scrollHeight).toBeLessThanOrEqual(page.clientHeight)
  },
}

function Growing({ events }: { events: readonly EventLogEntry[] }) {
  const [count, setCount] = React.useState(1)
  return (
    <div className="flex flex-col items-start gap-2">
      <Button size="sm" variant="outline" onClick={() => setCount(count + 1)}>
        Next event
      </Button>
      <EventLog className="w-full" events={events.slice(0, count)} />
    </div>
  )
}

/* As events arrive, the rows already there keep their place and stay open. */
export const Streaming: Story = {
  name: "Events that arrive",
  render: (args) => <Growing events={args.events} />,
  play: async ({ canvas }) => {
    const session = canvas.getByRole("button", { name: /session/ })
    await userEvent.click(session)
    const next = canvas.getByRole("button", { name: "Next event" })
    await userEvent.click(next)
    await userEvent.click(next)
    await expect(
      canvas.getByRole("button", { name: /tool_call/ }),
    ).toBeVisible()
    await expect(session).toHaveAttribute("aria-expanded", "true")
    await expect(canvas.getByText('"sess_01J9Z4"')).toBeVisible()
  },
}
