import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconCalendarTime, IconChartBar } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { ReasoningRow } from "./reasoning-row"
import { StepsSummary } from "./steps-summary"
import { type TurnDetail, TurnSummary } from "./turn-summary"
import { WorkRow } from "./work-row"

const surface = "rounded-xl p-3 ring-1 ring-border"

const meta = {
  title: "AI Chat/Work/Turn summary",
  component: TurnSummary,
  tags: ["autodocs"],
  argTypes: {
    status: { control: "select", options: ["running", "done"] },
    detail: {
      control: "select",
      options: ["idle", "loading", "error", "ready"],
    },
  },
  decorators: [
    (Story) => (
      <div className={`w-[min(784px,calc(100vw-2rem))] ${surface}`}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TurnSummary>

export default meta
type Story = StoryObj<typeof meta>

const header = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-header]")

const announcer = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=turn-summary-announcer]")

const loadingName = { name: "Loading the details" }

const answer = (
  <p className="mt-1 px-2 text-sm leading-[22px] text-foreground">
    Done. I built the calendar for December 14 to 20 with 6 posts.
  </p>
)

const readPosts = {
  verb: { running: "Reading", done: "Read" },
  object: "32 posts from @lumicosmetics",
}

const calendar = (
  <WorkRow
    icon={IconCalendarTime}
    verb="Built"
    object="the calendar for Dec 14 – 20"
    duration={21}
  />
)

const turnRows = (
  <>
    <ReasoningRow duration={4}>
      <p>
        Six posts in the week, without repeating a format two days in a row.
        Thursday and Friday evenings bring more saves.
      </p>
    </ReasoningRow>
    <StepsSummary
      segments={[
        readPosts,
        {
          verb: { running: "Checking", done: "Checked" },
          object: "metrics for 12 posts",
        },
      ]}
    />
    <StepsSummary
      segments={[
        { verb: "Searched", object: "3 terms" },
        { verb: "Opened", object: "5 pages" },
      ]}
    />
    {calendar}
  </>
)

/* The time ticks in the object's ink and the verb shines. */
export const Running: Story = {
  name: "Working · 12 s (shine)",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 12_000)
    return (
      <TurnSummary {...args} status="running" startedAt={startedAt}>
        <StepsSummary segments={[readPosts]} />
        <StepsSummary
          status="running"
          current={{
            icon: IconChartBar,
            verb: "Checking metrics for",
            object: "12 posts",
          }}
          segments={[]}
        />
      </TurnSummary>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", { name: /^Working 12/ })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(button).toHaveAttribute("data-tone", "live")
    await expect(
      button.querySelector("[data-slot=shine-text][data-active]"),
    ).not.toBeNull()
    const time = canvasElement.querySelector<HTMLElement>(
      "[data-slot=elapsed-time]",
    )
    await expect(getComputedStyle(time as HTMLElement).fontWeight).toBe("500")
    await waitFor(() => expect(time).toHaveTextContent(/1[34] s/), {
      timeout: 2500,
    })
  },
}

/* Faded, only the reply stays open. The mouse resting 80 ms on the line asks for the detail; passing by, it doesn't. */
export const Done: Story = {
  name: "Worked for 1 min 28 s (faded)",
  args: { duration: 88, onLoad: fn() },
  render: function Render(args) {
    const [detail, setDetail] = React.useState<TurnDetail>("idle")
    return (
      <>
        <TurnSummary
          {...args}
          detail={detail}
          onLoad={() => {
            args.onLoad?.()
            setDetail("ready")
          }}
        >
          {turnRows}
        </TurnSummary>
        {answer}
      </>
    )
  },
  play: async ({ args, canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Worked for 1 minute and 28 seconds",
    })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "finished")
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute("title", "Worked for 1 minute and 28 seconds")
    await userEvent.hover(button)
    await userEvent.unhover(button)
    await new Promise((resolve) => window.setTimeout(resolve, 200))
    await expect(args.onLoad).not.toHaveBeenCalled()
    await userEvent.hover(button)
    await waitFor(() => expect(args.onLoad).toHaveBeenCalledOnce())
    await userEvent.unhover(button)
    await expect(button).toHaveAttribute("aria-expanded", "false")
  },
}

export const NoDuration: Story = {
  name: "Worked (without a time)",
  args: {
    children: (
      <StepsSummary segments={[{ verb: "Read", object: "12 posts" }]} />
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("button", { name: "Worked" })).toBeVisible()
    await expect(canvasElement.querySelector("time")).toBeNull()
  },
}

/* A silent skeleton with a name for screen readers, never the text "Loading…". */
export const Loading: Story = {
  name: "Expanded while loading",
  args: { duration: 88, defaultOpen: true, detail: "loading" },
  play: async ({ canvas, canvasElement }) => {
    const skeleton = canvas.getByRole("status", loadingName)
    await waitFor(() => expect(skeleton).toHaveAttribute("data-visible"))
    await expect(skeleton).toHaveAttribute("data-slot", "detail-box-skeleton")
    await expect(
      skeleton.querySelectorAll("[data-slot=skeleton]"),
    ).toHaveLength(3)
    await expect(canvas.queryByText(/Loading/)).toBeNull()
    await expect(announcer(canvasElement)).toBeEmptyDOMElement()
  },
}

/* Opening by keyboard with the detail still `idle` asks for it; the screen reader hears the loading and the arrival. */
export const LoadsOnOpen: Story = {
  name: "Opens and loads the detail",
  args: { duration: 88, onLoad: fn() },
  render: function Render(args) {
    const [detail, setDetail] = React.useState<TurnDetail>("idle")
    return (
      <TurnSummary
        {...args}
        detail={detail}
        onLoad={() => {
          args.onLoad?.()
          setDetail("loading")
          window.setTimeout(() => setDetail("ready"), 400)
        }}
      >
        {turnRows}
      </TurnSummary>
    )
  },
  play: async ({ args, canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Worked for 1 minute and 28 seconds",
    })
    const live = announcer(canvasElement) as HTMLElement
    await expect(live).toHaveAttribute("aria-live", "polite")
    button.focus()
    await userEvent.keyboard("{Enter}")
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(args.onLoad).toHaveBeenCalledOnce()
    await waitFor(() =>
      expect(canvas.getByRole("status", loadingName)).toBeVisible(),
    )
    await waitFor(() => expect(live).toHaveTextContent("Loading the details"))
    await waitFor(() =>
      expect(canvas.getByText("the calendar for Dec 14 – 20")).toBeVisible(),
    )
    await waitFor(() => expect(live).toHaveTextContent("Details loaded"))
    await expect(button).toHaveFocus()
    await expect(args.onLoad).toHaveBeenCalledOnce()
    button.blur()
  },
}

/* The nested line with the turn's summaries and rows; Tab enters the rows that open. It opens and closes in 150 ms. */
export const Expanded: Story = {
  name: "Expanded",
  args: { duration: 88, defaultOpen: true },
  render: (args) => (
    <>
      <TurnSummary {...args}>{turnRows}</TurnSummary>
      {answer}
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    const row = header(canvasElement) as HTMLElement
    await expect(row).toHaveAttribute("aria-expanded", "true")
    const nested = canvasElement.querySelector<HTMLElement>(
      "[data-slot=work-row-nested]",
    )
    await expect(getComputedStyle(nested as HTMLElement).rowGap).toBe("8px")
    await expect(canvas.getByText("the calendar for Dec 14 – 20")).toBeVisible()
    const panelOf = () =>
      row.parentElement?.querySelector<HTMLElement>(
        ":scope > [data-slot$=panel]",
      )
    const panel = panelOf() as HTMLElement
    const motion = getComputedStyle(panel)
    await expect(motion.transitionProperty).toBe("height, opacity")
    await expect(motion.transitionDuration).toBe("0.15s")
    await expect(motion.transitionTimingFunction).toBe(
      "cubic-bezier(0, 0, 0.2, 1)",
    )
    await userEvent.click(row)
    await waitFor(() => expect(panel).toHaveAttribute("data-ending-style"), {
      interval: 10,
    })
    await waitFor(() => expect(panelOf()).toBeNull())
    await userEvent.click(row)
    await waitFor(() =>
      expect(canvas.getByText("the calendar for Dec 14 – 20")).toBeVisible(),
    )
    await expect(row).toHaveFocus()
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: "Thought for 4 seconds" }),
    ).toHaveFocus()
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* The raised 28px button: the --control-shadow ring and the icon in the --icon color. */
export const LoadFailed: Story = {
  name: "Failed to load, with 'Try again'",
  args: { duration: 88, defaultOpen: true, detail: "error", onRetry: fn() },
  play: async ({ args, canvas }) => {
    await expect(
      canvas.getByText("The details couldn't load.").parentElement,
    ).toHaveClass("text-status-danger-text")
    const retry = canvas.getByRole("button", { name: "Try again" })
    await expect(retry).toHaveAccessibleDescription(
      "The details couldn't load.",
    )
    await expect(retry.getBoundingClientRect().height).toBe(28)
    await expect(retry).toHaveAttribute("data-variant", "raised")
    const style = getComputedStyle(retry)
    await expect(style.paddingLeft).toBe("8px")
    await expect(style.borderTopWidth).toBe("0px")
    await expect(retry).toHaveClass("shadow-control")
    await expect(retry).not.toHaveClass("shadow-xs")
    await expect(style.boxShadow).not.toBe("none")
    const icon = retry.querySelector("svg") as SVGElement
    await expect(icon).toHaveClass("text-icon")
    await userEvent.click(retry)
    await expect(args.onRetry).toHaveBeenCalledOnce()
    retry.blur()
  },
}

/* "Try again" really loads; the focus moves to the skeleton and, with the detail, to the list. */
export const Retry: Story = {
  name: "Try again loads the detail",
  args: { duration: 88, defaultOpen: true },
  render: function Render(args) {
    const [detail, setDetail] = React.useState<TurnDetail>("error")
    return (
      <TurnSummary
        {...args}
        detail={detail}
        onRetry={() => {
          setDetail("loading")
          window.setTimeout(() => setDetail("ready"), 300)
        }}
      >
        <StepsSummary segments={[readPosts]} />
        {calendar}
      </TurnSummary>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }))
    await waitFor(() =>
      expect(canvas.getByRole("status", loadingName)).toHaveFocus(),
    )
    await waitFor(() =>
      expect(canvas.getByText("the calendar for Dec 14 – 20")).toBeVisible(),
    )
    await expect(
      canvasElement.querySelector("[data-slot=work-row-nested]"),
    ).toHaveFocus()
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* The new attempt fails again: the focus goes back to the new "Try again", never to the body. */
export const RetryFails: Story = {
  name: "Try again fails once more",
  args: { duration: 88, defaultOpen: true },
  render: function Render(args) {
    const [detail, setDetail] = React.useState<TurnDetail>("error")
    return (
      <TurnSummary
        {...args}
        detail={detail}
        onRetry={() => {
          setDetail("loading")
          window.setTimeout(() => setDetail("error"), 300)
        }}
      >
        {calendar}
      </TurnSummary>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }))
    await waitFor(() =>
      expect(canvas.getByRole("status", loadingName)).toHaveFocus(),
    )
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Try again" })).toHaveFocus(),
    )
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(canvas.getByRole("status", loadingName)).toHaveFocus(),
    )
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Try again" })).toHaveFocus(),
    )
    ;(document.activeElement as HTMLElement).blur()
  },
}

export const Older: Story = {
  name: "Earlier activity to load",
  args: { duration: 400, defaultOpen: true, onLoadOlder: fn() },
  render: (args) => (
    <TurnSummary {...args}>
      <StepsSummary segments={[{ verb: "Wrote", object: "6 captions" }]} />
      {calendar}
    </TurnSummary>
  ),
  play: async ({ args, canvas }) => {
    const more = canvas.getByRole("button", {
      name: "Load earlier activity",
    })
    await expect(more.getBoundingClientRect().height).toBe(24)
    await expect(
      (more.parentElement as HTMLElement).getBoundingClientRect().height,
    ).toBe(24)
    await userEvent.click(more)
    await expect(args.onLoadOlder).toHaveBeenCalledOnce()
    more.blur()
  },
}

/* While the Promise runs, the button is busy and disabled; the older rows come in and the focus goes to them. */
export const OlderLoads: Story = {
  name: "Loads the earlier activity",
  args: { duration: 400, defaultOpen: true, onLoadOlder: fn() },
  render: function Render(args) {
    const [older, setOlder] = React.useState(false)
    return (
      <TurnSummary
        {...args}
        onLoadOlder={
          older
            ? undefined
            : () => {
                args.onLoadOlder?.()
                return new Promise<void>((resolve) =>
                  window.setTimeout(() => {
                    setOlder(true)
                    resolve()
                  }, 400),
                )
              }
        }
      >
        {older && (
          <StepsSummary
            segments={[
              { verb: "Read", object: "148 comments" },
              { verb: "Checked", object: "metrics for 20 posts" },
            ]}
          />
        )}
        <StepsSummary segments={[{ verb: "Wrote", object: "6 captions" }]} />
        {calendar}
      </TurnSummary>
    )
  },
  play: async ({ args, canvas, canvasElement }) => {
    const more = canvas.getByRole("button", {
      name: "Load earlier activity",
    })
    await userEvent.click(more)
    await waitFor(() => expect(more).toHaveAttribute("aria-busy", "true"))
    await expect(more).toHaveAttribute("aria-disabled", "true")
    await expect(more).toHaveFocus()
    await userEvent.click(more)
    await userEvent.keyboard("{Enter}")
    await expect(args.onLoadOlder).toHaveBeenCalledOnce()
    await waitFor(() => expect(canvas.getByText("148 comments")).toBeVisible())
    await expect(canvas.queryByRole("button", { name: /Load/ })).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=work-row-nested]"),
    ).toHaveFocus()
    ;(document.activeElement as HTMLElement).blur()
  },
}
