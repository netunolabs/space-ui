import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, userEvent } from "storybook/test"

import { type TimingLane, TimingWaterfall } from "./timing-waterfall"

const lanes: TimingLane[] = [
  {
    id: "server",
    label: "Server",
    description: "From when the request reached the server",
    marks: [
      { id: "auth", label: "Auth", at: 42 },
      { id: "context", label: "Context", at: 264 },
      { id: "first-token", label: "First token", at: 812, tone: "success" },
    ],
  },
  {
    id: "browser",
    label: "Browser",
    description: "From when the request left the browser",
    marks: [
      { id: "headers", label: "Headers", at: 96 },
      { id: "first-text", label: "First text", at: 905, tone: "success" },
      { id: "finish", label: "Finish", at: 2480, tone: "success" },
      { id: "closed", label: "Closed", at: 2500, tone: "neutral" },
    ],
  },
]

const barsOf = (canvasElement: HTMLElement) =>
  [
    ...canvasElement.querySelectorAll<HTMLElement>(
      "[data-slot=timing-waterfall-bar]",
    ),
  ].map((bar) => {
    const track = bar.parentElement?.getBoundingClientRect()
    if (!track) throw new Error("track not found")
    const own = bar.getBoundingClientRect()
    return {
      start: Math.round(((own.left - track.left) / track.width) * 100),
      size: Math.round((own.width / track.width) * 100),
    }
  })

const meta = {
  title: "App/Inspect/Timing waterfall",
  component: TimingWaterfall,
  tags: ["autodocs"],
  args: { lanes },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TimingWaterfall>

export default meta
type Story = StoryObj<typeof meta>

/* Every lane shares one scale, and `total` adds the last line. */
export const Default: Story = {
  name: "Default",
  args: { lanes, total: 2500, totalLabel: "Whole turn" },
  play: async ({ canvas, canvasElement }) => {
    const server = canvas.getByRole("treegrid", { name: "Server" })
    await expect(server).toHaveAccessibleDescription(
      "From when the request reached the server",
    )
    await expect(
      canvas.getByRole("treegrid", { name: "Browser" }),
    ).toBeVisible()
    await expect(canvas.getAllByRole("row")).toHaveLength(7)
    await expect(canvas.getByText("Whole turn")).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=timing-waterfall-total]"),
    ).toHaveTextContent("2500 ms")
  },
}

/* Each bar goes from the mark before to its own, sorted by time, over the total. */
export const Steps: Story = {
  name: "Marks out of order",
  args: {
    total: 200,
    lanes: [
      {
        id: "a",
        label: "Request",
        marks: [
          { id: "second", label: "Response", at: 100 },
          { id: "first", label: "Connect", at: 50 },
        ],
      },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(barsOf(canvasElement)).toEqual([
      { start: 0, size: 25 },
      { start: 25, size: 25 },
    ])
    await expect(canvas.getAllByRole("row")[0]).toHaveTextContent("Connect")
    await expect(
      canvas.getByRole("gridcell", { name: "Starts at 50 ms, lasts 50 ms" }),
    ).toBeVisible()
  },
}

/* Without `total`, the latest mark ends the scale and there is no last line. */
export const WithoutTotal: Story = {
  name: "Without a total",
  args: {
    lanes: [
      {
        id: "a",
        label: "Request",
        marks: [{ id: "only", label: "Response", at: 80 }],
      },
    ],
  },
  play: async ({ canvasElement }) => {
    await expect(barsOf(canvasElement)).toEqual([{ start: 0, size: 100 }])
    await expect(
      canvasElement.querySelector("[data-slot=timing-waterfall-total]"),
    ).toBeNull()
  },
}

/* One tab stop per lane: arrows go row by row, Right enters the cells. */
export const Keyboard: Story = {
  name: "Keyboard",
  play: async ({ canvas }) => {
    const rows = canvas.getAllByRole("row")
    await userEvent.tab()
    await expect(rows[0]).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(rows[1]).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}{ArrowRight}")
    await expect(
      canvas.getByRole("gridcell", { name: "Starts at 42 ms, lasts 222 ms" }),
    ).toHaveFocus()
    await userEvent.tab()
    await expect(rows[3]).toHaveFocus()
  },
}

const inSeconds = (value: number) => `${value.toFixed(1)} s`

/* `at` is in any unit: `formatValue` writes it in the cells, the total and the bars' names. */
export const CustomFormat: Story = {
  name: "Custom format and bar names",
  args: {
    total: 96.5,
    formatValue: inSeconds,
    getBarLabel: (mark, { duration }) => `${mark.label} took ${duration}`,
    lanes: [
      {
        id: "deploy",
        label: "Deploy",
        marks: [
          { id: "install", label: "Install", at: 18.2 },
          { id: "build", label: "Build", at: 71.4 },
          { id: "upload", label: "Upload", at: 96.5 },
        ],
      },
    ],
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("gridcell", { name: "Build took 53.2 s" }),
    ).toBeVisible()
    await expect(canvas.getByRole("gridcell", { name: "71.4 s" })).toBeVisible()
  },
}

export const CustomUnit: Story = {
  name: "Custom unit",
  args: {
    unit: "µs",
    lanes: [
      {
        id: "query",
        label: "Query",
        marks: [
          { id: "parse", label: "Parse", at: 120.4 },
          { id: "run", label: "Run", at: 880 },
        ],
      },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("gridcell", { name: "120 µs" })).toBeVisible()
  },
}

export const Tones: Story = {
  name: "Tones",
  args: {
    lanes: [
      {
        id: "tones",
        label: "Request",
        marks: [
          { id: "1", label: "Info, the default", at: 20 },
          { id: "2", label: "Success", at: 40, tone: "success" },
          { id: "3", label: "Warning", at: 60, tone: "warning" },
          { id: "4", label: "Danger", at: 80, tone: "danger" },
          { id: "5", label: "Neutral", at: 100, tone: "neutral" },
        ],
      },
    ],
  },
  play: async ({ canvasElement }) => {
    const bars = canvasElement.querySelectorAll(
      "[data-slot=timing-waterfall-bar]",
    )
    await expect(bars[0]).toHaveClass("bg-status-info")
    await expect(bars[3]).toHaveClass("bg-status-danger")
  },
}

/* A lane with no marks says why; the others keep their bars. */
export const EmptyLane: Story = {
  name: "Empty lane",
  args: {
    lanes: [
      {
        id: "server",
        label: "Server",
        marks: [],
        emptyLabel: "Turn tracing on to see the server's steps.",
      },
      ...lanes.slice(1),
    ],
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("Turn tracing on to see the server's steps."),
    ).toBeVisible()
    await expect(canvas.getAllByRole("treegrid")).toHaveLength(1)
  },
}

export const Empty: Story = {
  name: "Empty",
  args: { lanes: [], emptyLabel: "No timings until the request starts." },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText("No timings until the request starts."),
    ).toBeVisible()
  },
}

/* Everything at zero draws no bar past its start, and a clock that runs behind never goes negative. */
export const ZeroAndNegative: Story = {
  name: "Zero and negative times",
  args: {
    lanes: [
      {
        id: "zero",
        label: "Cached",
        marks: [{ id: "hit", label: "Cache hit", at: 0 }],
      },
      {
        id: "skewed",
        label: "Other clock",
        marks: [{ id: "early", label: "Received", at: -4 }],
      },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    for (const bar of barsOf(canvasElement)) {
      await expect(bar.start).toBe(0)
      await expect(bar.size).toBeLessThanOrEqual(2)
    }
    await expect(
      canvas.getAllByRole("gridcell", { name: "Starts at 0 ms, lasts 0 ms" }),
    ).toHaveLength(2)
  },
}

export const LongNames: Story = {
  name: "Long names, narrow",
  args: {
    total: 1204500,
    lanes: [
      {
        id: "import",
        label: "Import of the Northwind knowledge base from last quarter",
        marks: [
          { id: "read", label: "Read the source files", at: 310200 },
          { id: "embed", label: "Create the embeddings", at: 1204500 },
        ],
      },
    ],
  },
  decorators: [
    (Story) => (
      <div className="w-56">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const header = canvas.getByRole("rowheader", {
      name: "Create the embeddings",
    })
    await expect(header.scrollWidth).toBeGreaterThan(header.clientWidth)
    await expect(canvas.getAllByRole("row")[1]).toHaveAttribute(
      "title",
      "Create the embeddings: 1204500 ms (+894300 ms)",
    )
    const root = canvasElement.querySelector<HTMLElement>(
      "[data-slot=timing-waterfall]",
    )
    if (!root) throw new Error("waterfall not found")
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth)
    const [first, last] = canvas
      .getAllByRole("row")
      .map((row) => row.getBoundingClientRect().height)
    await expect(last).toBe(first)
  },
}

/* The list has no height of its own: its parent scrolls. */
export const ManySteps: Story = {
  name: "Many steps that scroll",
  args: {
    lanes: [
      {
        id: "job",
        label: "Nightly job",
        marks: Array.from({ length: 40 }, (_, index) => ({
          id: String(index),
          label: `Step ${index + 1}`,
          at: (index + 1) * 25,
        })),
      },
    ],
  },
  decorators: [
    (Story) => (
      <section
        aria-label="Timings"
        data-testid="panel"
        className="h-60 overflow-y-auto rounded-lg border p-3"
      >
        <Story />
      </section>
    ),
  ],
  play: async ({ canvas }) => {
    const panel = canvas.getByTestId("panel")
    await expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight)
    await userEvent.tab()
    await userEvent.keyboard("{End}")
    await expect(canvas.getAllByRole("row").at(-1)).toHaveFocus()
    await expect(panel.scrollTop).toBeGreaterThan(0)
  },
}
