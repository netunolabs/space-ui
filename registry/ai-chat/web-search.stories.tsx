import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import { hoverValue } from "./fixtures/css-rules"
import { StepsSummary } from "./steps-summary"
import { WebSearch, type WebSearchProps } from "./web-search"

type SearchArgs = Extract<WebSearchProps, { query: string }>

const surface = "rounded-xl p-3 ring-1 ring-border"

const meta = {
  title: "AI Chat/Work/Web search",
  component: WebSearch,
  tags: ["autodocs"],
  args: { query: "holiday skincare gift kit 2026" },
  argTypes: {
    status: {
      control: "select",
      options: ["running", "done", "error", "stopped"],
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={`flex ${parameters.narrow ? "w-[360px]" : "w-[min(784px,calc(100vw-2rem))]"} flex-col ${surface}`}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<SearchArgs>

export default meta
type Story = StoryObj<typeof meta>

const titleOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-title]")

const newsPage = "https://news.example.com/economy/holiday-retail"
const salesPage = "https://business.example.com/business/holiday-sales-2026"
const pages = [
  newsPage,
  salesPage,
  "https://marketing.example.com/marketing/holiday-gifts-2026",
  "https://finance.example.com/consumer/average-holiday-order",
  "https://journal.example.com/economy/holiday-shopping-2026",
]

/* The quoted term in the verb's ink; the time only shows after 1 s. */
export const Searching: Story = {
  name: "Searching (shine)",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 14_000)
    return <WebSearch {...args} status="running" startedAt={startedAt} />
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(canvas.getByText("Searching")).toHaveAttribute("data-active")
    const query = canvas.getByText("“holiday skincare gift kit 2026”")
    await expect(getComputedStyle(query).fontWeight).toBe("400")
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Searching “holiday skincare gift kit 2026”",
    )
    await expect(canvasElement.querySelector("time")).toHaveTextContent(
      /1[45] s/,
    )
  },
}

export const Searched: Story = {
  name: "Searched",
  args: { status: "done", duration: 2 },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Searched")).not.toHaveAttribute(
      "data-active",
    )
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Searched “holiday skincare gift kit 2026”",
    )
    await expect(canvas.getByText("2 s")).toBeVisible()
  },
}

/* The domain links to a new tab, underlined only on hover; the path sits beside it. */
export const Opening: Story = {
  name: "Opening a page",
  render: function Render() {
    const [startedAt] = React.useState(() => Date.now() - 15_000)
    return <WebSearch url={salesPage} status="running" startedAt={startedAt} />
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Opening")).toHaveAttribute("data-active")
    const link = canvas.getByRole("link", {
      name: "business.example.com (opens in a new tab)",
    })
    await expect(link).toHaveAttribute("href", salesPage)
    await expect(link).toHaveAttribute("target", "_blank")
    await expect(canvas.getByText("/business/holiday-sales-2026")).toBeVisible()
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      `Opening ${salesPage}`,
    )
  },
}

export const Opened: Story = {
  name: "Opened a page",
  render: () => <WebSearch url={newsPage} />,
  play: async ({ canvas, canvasElement }) => {
    const link = canvas.getByRole("link", {
      name: "news.example.com (opens in a new tab)",
    })
    await expect(getComputedStyle(link).textDecorationLine).toBe("none")
    await expect(hoverValue(link, "text-decoration-line")).toBe("underline")
    await expect(
      hoverValue(
        canvas.getByText("/economy/holiday-retail"),
        "text-decoration-line",
      ),
    ).toBeUndefined()
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      `Opened ${newsPage}`,
    )
    await userEvent.tab()
    await expect(link).toHaveFocus()
    link.blur()
  },
}

/* An address that is not http(s), from the agent or the opened page, shows as text and never becomes a link. */
export const NotAWebPage: Story = {
  name: "Not a web address",
  render: () => (
    <>
      <WebSearch url="javascript:alert(1)" />
      <WebSearch url="data:text/html,oi" />
      <WebSearch url="business.example.com/sales" />
    </>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("link")).toBeNull()
    await expect(canvas.getByText("javascript:alert(1)")).toBeVisible()
    await expect(canvas.getByText("data:text/html,oi")).toBeVisible()
    await expect(canvas.getByText("business.example.com/sales")).toBeVisible()
  },
}

export const Failed: Story = {
  name: "Failed",
  render: () => <WebSearch url={salesPage} status="error" />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Open")).toBeVisible()
    await expect(canvas.getByText("failed")).toHaveClass(
      "text-status-danger-text",
    )
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      `Open ${salesPage}: failed`,
    )
  },
}

export const Stopped: Story = {
  name: "Interrupted",
  args: { query: "holiday gift trends 2026", status: "stopped" },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Search")).toBeVisible()
    await expect(canvas.getByText("interrupted")).toBeVisible()
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Search “holiday gift trends 2026”: interrupted",
    )
  },
}

/* Several in a row become a steps summary, which opens with each row unindented. */
export const Folded: Story = {
  name: "Several in a row, in a summary",
  render: () => (
    <StepsSummary
      segments={[
        { verb: "Searched", object: "3 terms" },
        { verb: "Opened", object: "5 pages" },
      ]}
    >
      <WebSearch query="holiday skincare gift kit 2026" duration={2} />
      <WebSearch query="average holiday gift order 2026" />
      <WebSearch query="men's skincare gift" />
      {pages.map((url) => (
        <WebSearch key={url} url={url} />
      ))}
    </StepsSummary>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Searched 3 terms, opened 5 pages",
    })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(button)
    await waitFor(() =>
      expect(
        canvas.getByRole("link", {
          name: "business.example.com (opens in a new tab)",
        }),
      ).toBeVisible(),
    )
    await expect(canvas.getAllByRole("link")).toHaveLength(5)
    await expect(canvas.getAllByText(/^“.+”$/)).toHaveLength(3)
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-expanded", "false")
    button.blur()
  },
}

const longQuery =
  "holiday skincare gift kit 2026 for mom and mother-in-law up to $150 with free shipping"

/* On mobile a long term is cut with an ellipsis; the `title` keeps the whole search. */
export const LongQuery: Story = {
  name: "Long term, cut off",
  parameters: { narrow: true },
  args: { query: longQuery, status: "done", duration: 3 },
  play: async ({ canvas, canvasElement }) => {
    const title = titleOf(canvasElement) as HTMLElement
    await expect(title).toHaveAttribute("title", `Searched “${longQuery}”`)
    await expect(getComputedStyle(title).textOverflow).toBe("ellipsis")
    await expect(title.scrollWidth).toBeGreaterThan(title.clientWidth)
    await expect(canvas.getByText("3 s")).toBeVisible()
    const frame = canvasElement.firstElementChild as HTMLElement
    await expect(frame.scrollWidth).toBeLessThanOrEqual(frame.clientWidth)
  },
}
