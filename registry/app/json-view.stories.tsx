import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, spyOn, userEvent, waitFor } from "storybook/test"

import { JsonView, stringifyJson } from "./json-view"

const response = {
  id: "run_01J9Z4K7Q2",
  status: "completed",
  model: "general-large",
  usage: { inputTokens: 1284, outputTokens: 312, cached: false },
  tools: ["search", "calendar"],
  error: null,
}

const turn = { usage: { inputTokens: 12 }, ok: true, note: null }

const indicatorOf = (item: HTMLElement) => {
  const indicator = item.querySelector<HTMLElement>(
    "[data-slot=tree-indicator]",
  )
  if (!indicator) throw new Error("indicator not found")
  return indicator
}

const meta = {
  title: "App/Inspect/JSON view",
  component: JsonView,
  tags: ["autodocs"],
  args: { value: response },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof JsonView>

export default meta
type Story = StoryObj<typeof meta>

/* Open to the bottom by default; each type has its color and the punctuation stays out of the names. */
export const Default: Story = {
  name: "Default",
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("tree", { name: "JSON" })).toBeVisible()
    await expect(
      canvas.getByRole("treeitem", { name: "root" }),
    ).toHaveAttribute("aria-expanded", "true")
    await expect(
      canvas.getByRole("treeitem", { name: "usage" }),
    ).toHaveAttribute("aria-expanded", "true")
    await expect(
      canvas.getByRole("treeitem", { name: "inputTokens: 1284" }),
    ).toBeVisible()
    await expect(
      canvas.getByRole("treeitem", { name: '0: "search"' }),
    ).toBeVisible()
    await expect(canvas.getByText('"completed"')).toHaveClass(
      "text-status-success-text",
    )
    await expect(canvas.getByText("1284")).toHaveClass("text-status-info-text")
    await expect(canvas.getByText("false")).toHaveClass(
      "text-status-warning-text",
    )
    await expect(canvas.getByText("null")).toHaveClass("text-faint-foreground")
    await expect(
      canvas.getByRole("button", { name: "Copy JSON" }),
    ).toBeVisible()
  },
}

/* `collapsedDepth` folds from that depth on; the chevron opens a branch and leaves the others alone. */
export const CollapsedDepth: Story = {
  name: "Folded from a depth",
  args: { value: turn, collapsedDepth: 1 },
  play: async ({ canvas }) => {
    const usage = canvas.getByRole("treeitem", { name: "usage" })
    await expect(usage).toHaveAttribute("aria-expanded", "false")
    await expect(canvas.queryByText("12")).toBeNull()
    await expect(canvas.getByText("true")).toBeVisible()
    await userEvent.click(indicatorOf(usage))
    await expect(usage).toHaveAttribute("aria-expanded", "true")
    await expect(canvas.getByText("12")).toBeVisible()
    await expect(
      canvas.getByRole("treeitem", { name: "root" }),
    ).toHaveAttribute("aria-expanded", "true")
  },
}

export const RootCollapsed: Story = {
  name: "Folded at the root",
  args: { value: response, collapsedDepth: 0 },
  play: async ({ canvas }) => {
    const root = canvas.getByRole("treeitem", { name: "root" })
    await expect(root).toHaveAttribute("aria-expanded", "false")
    await expect(canvas.getAllByRole("treeitem")).toHaveLength(1)
    await expect(root).toHaveTextContent("{…}")
  },
}

/* Alt with an arrow opens a folded branch to the bottom, and folds it all again. */
export const OpenEverything: Story = {
  name: "Open a branch to the bottom",
  args: { value: { run: { usage: { tokens: 12 } } }, collapsedDepth: 0 },
  play: async ({ canvas }) => {
    await userEvent.tab()
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}")
    await expect(
      canvas.getByRole("treeitem", { name: "tokens: 12" }),
    ).toHaveAttribute("aria-level", "4")
    await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}")
    await expect(canvas.getAllByRole("treeitem")).toHaveLength(1)
  },
}

/* One tab stop; arrows move, Right opens and enters, Left closes and goes up, typing jumps to a key. */
export const Keyboard: Story = {
  name: "Keyboard",
  args: { value: turn, collapsedDepth: 1 },
  play: async ({ canvas }) => {
    await userEvent.tab()
    const root = canvas.getByRole("treeitem", { name: "root" })
    await expect(root).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    const usage = canvas.getByRole("treeitem", { name: "usage" })
    await expect(usage).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(usage).toHaveAttribute("aria-expanded", "true")
    await userEvent.keyboard("{ArrowRight}")
    await expect(
      canvas.getByRole("treeitem", { name: "inputTokens: 12" }),
    ).toHaveFocus()
    await userEvent.keyboard("{ArrowLeft}{ArrowLeft}")
    await expect(usage).toHaveFocus()
    await expect(usage).toHaveAttribute("aria-expanded", "false")
    await userEvent.keyboard("n")
    await expect(
      canvas.getByRole("treeitem", { name: "note: null" }),
    ).toHaveFocus()
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: "Copy JSON" }),
    ).toHaveFocus()
  },
}

/* The button copies the whole value as indented JSON, folded branches included. */
export const Copy: Story = {
  name: "Copy the JSON",
  args: { value: turn, collapsedDepth: 0 },
  play: async ({ canvas }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const button = canvas.getByRole("button", { name: "Copy JSON" })
    await userEvent.click(button)
    await expect(write).toHaveBeenCalledWith(JSON.stringify(turn, null, 2))
    await waitFor(() => expect(button).toHaveAccessibleName("Copied"))
    write.mockRestore()
  },
}

const cyclic: Record<string, unknown> = { name: "northwind", tags: ["a", "b"] }
cyclic.self = cyclic

/* A reference back to an ancestor shows as [Circular] and stops there. */
export const Circular: Story = {
  name: "Circular reference",
  render: () => <JsonView value={cyclic} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("[Circular]")).toBeVisible()
    await expect(
      canvas.getByRole("treeitem", { name: "self: [Circular]" }),
    ).toBeVisible()
  },
}

const shared = { id: 1 }
const repeated: Record<string, unknown> = { a: shared, b: [shared, shared] }
repeated.self = { back: repeated }

/* A repeated reference is not a cycle: it shows and copies in full each time. */
export const RepeatedReference: Story = {
  name: "Repeated reference",
  render: () => <JsonView value={repeated} />,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByText("[Circular]")).toHaveLength(1)
    await expect(
      canvas.getAllByRole("treeitem", { name: "id: 1" }),
    ).toHaveLength(3)
    await expect(JSON.parse(stringifyJson(repeated))).toEqual({
      a: { id: 1 },
      b: [{ id: 1 }, { id: 1 }],
      self: { back: "[Circular]" },
    })
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    await userEvent.click(canvas.getByRole("button", { name: "Copy JSON" }))
    await expect(write).toHaveBeenCalledWith(stringifyJson(repeated))
    write.mockRestore()
  },
}

const containers = {
  rows: [3, 5, 8],
  filters: {},
  ids: [],
  big: 12345678901234567890n,
}

/* Empty containers are leaves; a folded array says how many items it holds. */
export const Containers: Story = {
  name: "Arrays and empty containers",
  render: () => <JsonView value={containers} collapsedDepth={1} />,
  play: async ({ canvas }) => {
    const rows = canvas.getByRole("treeitem", { name: "rows: 3…" })
    await expect(rows).toHaveTextContent("[3…]")
    await expect(
      canvas.getByRole("treeitem", { name: "filters: {}" }),
    ).not.toHaveAttribute("aria-expanded")
    await expect(
      canvas.getByRole("treeitem", { name: "ids: []" }),
    ).toBeVisible()
    await expect(canvas.getByText("12345678901234567890")).toBeVisible()
  },
}

const dated = {
  startedAt: new Date("2025-03-04T14:30:00.000Z"),
  endpoint: new URL("https://api.example.com/v1/runs"),
  price: { cents: 1250, toJSON: () => ({ amount: "12.50" }) },
}

/* A value with `toJSON`, such as a Date, shows what it returns, as the copy does. */
export const DatesAndUrls: Story = {
  name: "Dates, URLs and toJSON",
  render: () => <JsonView value={dated} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText('"2025-03-04T14:30:00.000Z"')).toBeVisible()
    await expect(
      canvas.getByText('"https://api.example.com/v1/runs"'),
    ).toBeVisible()
    await expect(
      canvas.getByRole("treeitem", { name: 'amount: "12.50"' }),
    ).toBeVisible()
    await expect(canvas.queryByText("1250")).toBeNull()
    await expect(JSON.parse(stringifyJson(dated))).toEqual({
      startedAt: "2025-03-04T14:30:00.000Z",
      endpoint: "https://api.example.com/v1/runs",
      price: { amount: "12.50" },
    })
  },
}

class Unreadable {
  readonly id = 7
  toJSON(): never {
    throw new Error("Not serializable")
  }
}

const looping = { toJSON: (): unknown => ({ next: looping }) }

/* A `toJSON` that throws leaves the value as it is, and one that returns its owner again stops at [Circular]. */
export const OddToJson: Story = {
  name: "A toJSON that throws or loops",
  render: () => <JsonView value={{ unreadable: new Unreadable(), looping }} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("treeitem", { name: "id: 7" })).toBeVisible()
    await expect(
      canvas.getByRole("treeitem", { name: "next: [Circular]" }),
    ).toBeVisible()
  },
}

/* A primitive at the root is one row. */
export const PrimitiveRoot: Story = {
  name: "A single value",
  args: { value: "plain text" },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("treeitem")).toHaveLength(1)
    await expect(
      canvas.getByRole("treeitem", { name: 'root: "plain text"' }),
    ).toBeVisible()
  },
}

/* Keys with quotes or slashes keep their own rows, escaped as in JSON. */
export const OddKeys: Story = {
  name: "Keys that need escaping",
  args: {
    value: { "a/b": 1, a: { b: 2 }, 'say "hi"': "yes", "": "empty key" },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("treeitem", { name: "a/b: 1" })).toBeVisible()
    await expect(canvas.getByRole("treeitem", { name: "b: 2" })).toBeVisible()
    await expect(canvas.getByText('say \\"hi\\"')).toBeVisible()
  },
}

/* A long string wraps at its spaces, and inside a word only when the word alone is wider than the box. */
export const LongValues: Story = {
  name: "Long values, narrow",
  args: {
    value: {
      endpoint:
        "https://api.example.com/v1/workspaces/northwind/runs/run_01J9Z4K7Q2/events?stream=true",
      message:
        "The upstream service closed the connection before the response finished, so the run stopped.",
    },
  },
  decorators: [
    (Story) => (
      <div className="w-56">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas }) => {
    const tree = canvas.getByRole("tree")
    await expect(tree.scrollWidth).toBeLessThanOrEqual(tree.clientWidth)
  },
}

const manyKeys = Object.fromEntries(
  Array.from({ length: 40 }, (_, index) => [`field${index + 1}`, index * 7]),
)

/* With a height cap on the box, the tree scrolls and the copy button stays in place. */
export const Scroll: Story = {
  name: "Many keys that scroll",
  args: { value: manyKeys, className: "max-h-60" },
  play: async ({ canvas }) => {
    const tree = canvas.getByRole("tree")
    await expect(tree.scrollHeight).toBeGreaterThan(tree.clientHeight)
    tree.scrollTop = tree.scrollHeight
    await expect(
      canvas.getByRole("button", { name: "Copy JSON" }),
    ).toBeVisible()
  },
}

export const CustomLabels: Story = {
  name: "Custom labels",
  args: {
    value: turn,
    label: "Response body",
    rootLabel: "body",
    copyLabel: "Copy the body",
    copiedLabel: "Body copied",
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("tree", { name: "Response body" }),
    ).toBeVisible()
    await expect(canvas.getByRole("treeitem", { name: "body" })).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Copy the body" }),
    ).toBeVisible()
  },
}
