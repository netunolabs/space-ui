import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, spyOn, userEvent, waitFor } from "storybook/test"

import { StatusDot } from "@/components/ui/ai-chat/status-dot"
import { PropertyList, type PropertyListItem } from "./property-list"

const request: PropertyListItem[] = [
  { label: "Status", value: "200", mono: true },
  { label: "Method", value: "POST", mono: true },
  { label: "Duration", value: "1.42 s" },
  { label: "Input tokens", value: "1,284" },
  { label: "Output tokens", value: "312" },
  {
    label: "Request ID",
    value: "req_7f3a9c21",
    mono: true,
    copyText: "req_7f3a9c21",
  },
]

const meta = {
  title: "App/Inspect/Property list",
  component: PropertyList,
  tags: ["autodocs"],
  args: { items: request },
  decorators: [
    (Story) => (
      <div className="w-72">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PropertyList>

export default meta
type Story = StoryObj<typeof meta>

/* Labels on the left, values on the right; only the item with `copyText` gets a button. */
export const Default: Story = {
  name: "Default",
  play: async ({ canvas }) => {
    const terms = canvas.getAllByRole("term").map((term) => term.textContent)
    await expect(terms).toEqual(request.map((item) => item.label))
    await expect(canvas.getAllByRole("button")).toHaveLength(1)
    await expect(
      canvas.getByRole("button", { name: "Copy Request ID" }),
    ).toBeVisible()
    const status = canvas.getByText("200")
    await expect(getComputedStyle(status).fontFamily).toMatch(/mono/i)
  },
}

/* The button copies `copyText`, not the rendered value, and is named "Copied" for 2 s. */
export const Copy: Story = {
  name: "Copy a value",
  play: async ({ canvas }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const button = canvas.getByRole("button", { name: "Copy Request ID" })
    await userEvent.click(button)
    await expect(write).toHaveBeenCalledWith("req_7f3a9c21")
    await waitFor(() => expect(button).toHaveAccessibleName("Copied"))
    write.mockRestore()
  },
}

export const CustomLabels: Story = {
  name: "Custom button names",
  args: {
    items: [
      {
        label: "Session",
        value: "sess_01J9Z4",
        mono: true,
        copyText: "sess_01J9Z4",
      },
      {
        label: "Endpoint",
        value: "https://api.example.com/v1/runs",
        mono: true,
        copyText: "https://api.example.com/v1/runs",
      },
    ],
    getCopyLabel: (label) => `Copy the ${label.toLowerCase()}`,
    copiedLabel: "Copied to the clipboard",
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", { name: "Copy the session" }),
    ).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Copy the endpoint" }),
    ).toBeVisible()
  },
}

/* A long value wraps anywhere inside its column; the labels never shrink. */
export const LongValues: Story = {
  name: "Long values",
  args: {
    items: [
      {
        label: "Endpoint",
        value:
          "https://api.example.com/v1/workspaces/northwind/runs/run_01J9Z4K7Q2/events?stream=true",
        mono: true,
        copyText:
          "https://api.example.com/v1/workspaces/northwind/runs/run_01J9Z4K7Q2/events?stream=true",
      },
      {
        label: "Error",
        value:
          "The upstream service closed the connection before the response finished.",
      },
      { label: "Retries", value: "2" },
    ],
  },
  play: async ({ canvasElement }) => {
    const list = canvasElement.querySelector<HTMLElement>(
      "[data-slot=property-list]",
    )
    if (!list) throw new Error("property list not found")
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth)
    for (const term of list.querySelectorAll("dt"))
      await expect(term.getBoundingClientRect().height).toBeLessThan(20)
  },
}

/* A value can be any node, such as a status with its dot. */
export const RichValues: Story = {
  name: "Rich values",
  args: {
    items: [
      {
        label: "State",
        value: (
          <span className="inline-flex items-center gap-1.5">
            <StatusDot tone="success" />
            Completed
          </span>
        ),
      },
      {
        label: "Cache",
        value: (
          <span className="inline-flex items-center gap-1.5">
            <StatusDot tone="warning" />
            Partial hit
          </span>
        ),
      },
      { label: "Trace", value: "Off" },
    ],
  },
  play: async ({ canvas }) => {
    const definitions = canvas.getAllByRole("definition")
    await expect(definitions[0]).toHaveTextContent("Completed")
    await expect(definitions[1]).toHaveTextContent("Partial hit")
  },
}

export const RepeatedLabels: Story = {
  name: "Repeated labels",
  args: {
    items: [
      { label: "Header", value: "content-type: application/json", mono: true },
      { label: "Header", value: "x-request-id: req_7f3a9c21", mono: true },
    ],
  },
  play: async ({ canvas }) => {
    const values = canvas
      .getAllByRole("definition")
      .map((definition) => definition.textContent)
    await expect(values).toEqual([
      "content-type: application/json",
      "x-request-id: req_7f3a9c21",
    ])
  },
}

/* With `emptyLabel`, an empty list becomes a line of faint text; without it, an empty `dl`. */
export const Empty: Story = {
  name: "Empty",
  args: { items: [], emptyLabel: "No details yet.", id: "turn-details" },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("No details yet.")).toBeVisible()
    await expect(canvas.getByText("No details yet.")).toHaveAttribute(
      "id",
      "turn-details",
    )
    await expect(
      canvasElement.querySelector("[data-slot=property-list]"),
    ).toBeNull()
  },
}

export const EmptyWithoutLabel: Story = {
  name: "Empty, without a label",
  args: { items: [] },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryAllByRole("term")).toHaveLength(0)
    await expect(
      canvasElement.querySelector("[data-slot=property-list]"),
    ).toBeEmptyDOMElement()
  },
}
