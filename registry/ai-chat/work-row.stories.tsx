import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconChartBar,
  IconLock,
  IconMessageCircle,
  IconPalette,
  IconPencil,
  IconPhoto,
  IconSearch,
  IconUserPlus,
} from "@tabler/icons-react"
import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import { AgentAvatar } from "./agent-avatar"
import {
  STATUS_WORDS,
  verbFor,
  WorkRow,
  WorkRowDuration,
  WorkRowHeader,
  WorkRowIcon,
  WorkRowLines,
  WorkRowNested,
  WorkRowNote,
  WorkRowObject,
  WorkRowPanel,
  WorkRowPill,
  WorkRowRoot,
  WorkRowStatusText,
  WorkRowTally,
  WorkRowTitle,
  WorkRowVerb,
} from "./work-row"

const surface = "rounded-xl p-3 ring-1 ring-border"

const meta = {
  title: "AI Chat/Work/Work row",
  component: WorkRow,
  tags: ["autodocs"],
  args: {
    icon: IconChartBar,
    verb: { running: "Checking", done: "Checked" },
    object: "metrics for 3 campaigns in Meta Ads",
  },
  argTypes: {
    status: {
      control: "select",
      options: ["running", "done", "error", "stopped", "waiting"],
    },
  },
  decorators: [
    (Story) => (
      <div className={`w-[min(784px,calc(100vw-2rem))] ${surface}`}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof WorkRow>

export default meta
type Story = StoryObj<typeof meta>

const metrics = (
  <WorkRowLines>
    <p>
      <b>Holiday Kit</b>: 48.2K reach, CPA $12.40, $1,234.56 spent
    </p>
    <p>
      <b>Serum C</b>: 21.7K reach, CPA $18.90, $864.10 spent
    </p>
    <p>
      <b>December remarketing</b>: 9.8K reach, CPA $7.35, $412.90 spent
    </p>
    <WorkRowNote>Meta Ads, Dec 3 – 9. Updated at 14:32.</WorkRowNote>
  </WorkRowLines>
)

const header = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-header]")

const titleOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-title]")

const chevronOpacity = (root: HTMLElement) =>
  getComputedStyle(
    header(root)?.querySelector("[data-slot=work-row-chevron]") as Element,
  ).opacity

/* The verb shines, the time ticks every second and the detail can already open. */
export const Running: Story = {
  name: "In progress",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 6000)
    return (
      <WorkRow {...args} status="running" startedAt={startedAt}>
        <WorkRowLines>
          <p>
            <b>Holiday Kit</b>: 48.2K reach, CPA $12.40
          </p>
          <p>
            <b>Serum C</b>: 21.7K reach, CPA $18.90
          </p>
          <WorkRowNote>Fetching December remarketing…</WorkRowNote>
        </WorkRowLines>
      </WorkRow>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "live")
    await expect(
      canvasElement.querySelector("[data-slot=shine-text]"),
    ).toHaveAttribute("data-active")
    const time = canvasElement.querySelector("time")
    await expect(time).toHaveTextContent(/[67] s/)
    await waitFor(() => expect(time).toHaveTextContent(/[78] s/), {
      timeout: 2500,
    })
    await expect(
      canvas.getByRole("button", { name: /Checking metrics/ }),
    ).toHaveAttribute("aria-expanded", "false")
  },
}

/* Finished, the row dims and the chevron only shows on hover or focus. The `title` is on the text:
   on the button, screen readers would hear the name again. */
export const Done: Story = {
  name: "Done and folded",
  args: { status: "done", duration: 7, children: metrics },
  play: async ({ canvas, canvasElement }) => {
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "finished")
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Checked metrics for 3 campaigns in Meta Ads",
    )
    const touch = matchMedia("(hover: none)").matches
    await expect(chevronOpacity(canvasElement)).toBe(touch ? "1" : "0")
    const button = canvas.getByRole("button", {
      name: "Checked metrics for 3 campaigns in Meta Ads 7 seconds",
    })
    await expect(button).toBeVisible()
    await expect(button).not.toHaveAttribute("title")
    await expect(button).not.toHaveAccessibleDescription()
  },
}

/* Keyboard focus gives the same highlight as hover: one step of ink and the chevron. */
export const Hover: Story = {
  name: "Hover with the chevron",
  args: { status: "done", duration: 7, children: metrics },
  play: async ({ canvasElement }) => {
    await userEvent.tab()
    await expect(header(canvasElement)).toHaveFocus()
    await waitFor(() => expect(chevronOpacity(canvasElement)).toBe("1"))
  },
}

/* Enter and Space toggle; the detail opens in the nested line. Closed, it leaves the DOM and Tab goes past. */
export const Expanded: Story = {
  name: "Expanded",
  args: { status: "done", duration: 7, defaultOpen: true, children: metrics },
  play: async ({ canvas, canvasElement }) => {
    const button = header(canvasElement) as HTMLElement
    const panel = () =>
      canvasElement.querySelector("[data-slot=work-row-panel]")
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(panel()).toBeInTheDocument()
    await expect(canvas.getByText("Holiday Kit")).toBeVisible()
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await waitFor(() => expect(panel()).toBeNull())
    await userEvent.tab()
    await expect(canvasElement.contains(document.activeElement)).toBe(false)
    button.focus()
    await userEvent.keyboard("{Enter}")
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await userEvent.keyboard(" ")
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(canvas.getByText("Holiday Kit")).toBeVisible())
    button.blur()
  },
}

export const Failed: Story = {
  name: "With an error",
  args: {
    icon: IconMessageCircle,
    verb: { running: "Reading", done: "Read", failed: "Read" },
    object: "comments on the Holiday Kit carousel",
    status: "error",
    duration: 12,
    children: (
      <WorkRowLines>
        <p>
          Instagram didn't respond in 12 s. I'll try again before moving on.
        </p>
      </WorkRowLines>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("failed")).toBeVisible()
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Read comments on the Holiday Kit carousel: failed",
    )
  },
}

export const Stopped: Story = {
  name: "Interrupted",
  args: {
    icon: IconPalette,
    verb: { running: "Generating", done: "Generated", failed: "Generate" },
    object: "Holiday Kit image 3 of 4",
    status: "stopped",
    duration: 18,
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("interrupted")).toBeVisible()
    await expect(canvas.queryByRole("button")).toBeNull()
  },
}

/* Full strength and an amber lock: it never dims while it waits. */
export const Waiting: Story = {
  name: "Waiting for approval",
  args: {
    icon: IconLock,
    verb: "Waiting for approval to publish",
    object: "Holiday Kit carousel on @lumicosmetics",
    status: "waiting",
  },
  play: async ({ canvasElement }) => {
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "strong")
    await expect(
      canvasElement.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "warning")
  },
}

/* Without detail there is no button, chevron or hover. */
export const Static: Story = {
  name: "Static",
  args: {
    icon: IconPhoto,
    verb: "Opened",
    object: "the Lumi Cosmetics image library",
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(header(canvasElement)?.querySelectorAll("svg")).toHaveLength(1)
  },
}

/* Running without `startedAt`, the fixed duration doesn't show; and a "" detail becomes neither button nor panel. */
export const RunningWithoutStart: Story = {
  name: "In progress without a start time",
  args: { status: "running", duration: 7, children: "" },
  play: async ({ canvas, canvasElement }) => {
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "live")
    await expect(canvasElement.querySelector("time")).toBeNull()
    await expect(canvas.queryByText(/7 s/)).toBeNull()
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=work-row-panel]"),
    ).toBeNull()
  },
}

/* A detail with only spaces, like the start of streaming text, doesn't open a panel either. */
export const BlankDetail: Story = {
  name: "Detail with only spaces",
  args: { status: "done", duration: 7, children: " \n " },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=work-row-panel]"),
    ).toBeNull()
  },
}

/* At 360px only the title truncates; the duration stays visible. */
export const Mobile: Story = {
  name: "On a phone",
  decorators: [
    (Story) => (
      <div className={`w-[360px] ${surface}`}>
        <Story />
      </div>
    ),
  ],
  args: {
    icon: IconMessageCircle,
    verb: "Read",
    object: "48 comments on the Holiday Kit carousel on @lumicosmetics",
    duration: 3,
    children: (
      <WorkRowLines>
        <p>
          41 compliments, 5 questions about delivery and 2 complaints about the
          price.
        </p>
      </WorkRowLines>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    const title = titleOf(canvasElement)
    await expect(title?.scrollWidth).toBeGreaterThan(title?.clientWidth ?? 0)
    await expect(canvas.getByText("3 s")).toBeVisible()
  },
}

/* Controlled from outside: the verb changes tense when the step ends. */
export const Controlled: Story = {
  name: "Controlled",
  render: function Render(args) {
    const [open, setOpen] = React.useState(false)
    const [finished, setFinished] = React.useState(false)
    return (
      <div className="grid gap-3">
        <WorkRow
          {...args}
          status={finished ? "done" : "running"}
          duration={finished ? 7 : undefined}
          open={open}
          onOpenChange={setOpen}
        >
          {metrics}
        </WorkRow>
        <div className="flex gap-2">
          <Button size="xs" variant="outline" onClick={() => setOpen(!open)}>
            {open ? "Close detail" : "Open detail"}
          </Button>
          <Button size="xs" variant="outline" onClick={() => setFinished(true)}>
            Finish step
          </Button>
        </div>
      </div>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Checking")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Open detail" }))
    await expect(header(canvasElement)).toHaveAttribute("aria-expanded", "true")
    await userEvent.click(canvas.getByRole("button", { name: "Finish step" }))
    await expect(canvas.getByText("Checked")).toBeVisible()
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "finished")
  },
}

/* Built from the parts: no icon, two verbs and what failed. A summary with an error doesn't dim. */
export const Segments: Story = {
  name: "No icon, several segments",
  render: () => (
    <WorkRowRoot status="error" tone="live" collapsible>
      <WorkRowHeader>
        <WorkRowTitle title="Read 48 comments, checked metrics for 6 posts, 1 failed">
          <WorkRowVerb>Read</WorkRowVerb>{" "}
          <WorkRowObject>48 comments</WorkRowObject>
          <WorkRowVerb>,</WorkRowVerb> <WorkRowVerb>checked</WorkRowVerb>{" "}
          <WorkRowObject>metrics for 6 posts</WorkRowObject>
        </WorkRowTitle>
        <WorkRowStatusText tone="danger">(1 failed)</WorkRowStatusText>
      </WorkRowHeader>
      <WorkRowPanel>
        <WorkRowNested variant="flush">
          <WorkRow
            icon={IconMessageCircle}
            verb="Read"
            object="48 comments on the Holiday Kit carousel"
            duration={3}
          />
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
        </WorkRowNested>
      </WorkRowPanel>
    </WorkRowRoot>
  ),
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", {
      name: "Read 48 comments, checked metrics for 6 posts (1 failed)",
    })
    await expect(button).toHaveAttribute("data-tone", "live")
    await expect(button.querySelector("[data-slot=icon-box]")).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=shine-text][data-active]"),
    ).toBeNull()
    await userEvent.click(button)
    const nested = await waitFor(() => {
      const element = canvasElement.querySelector<HTMLElement>(
        "[data-slot=work-row-nested] > [data-slot=work-row] > [data-slot=work-row-header]",
      )
      if (!element) throw new Error("no nested line")
      return element
    })
    await expect(getComputedStyle(nested).paddingLeft).toBe("0px")
    await waitFor(() => expect(canvas.getByText("failed")).toBeVisible())
    button.blur()
  },
}

/* The object as a pill (the post, the called agent) and a count on the right. */
export const PillAndTally: Story = {
  name: "With a pill and a count",
  render: () => (
    <div className="grid">
      <WorkRowRoot>
        <WorkRowHeader>
          <WorkRowIcon icon={IconPencil} />
          <WorkRowTitle title="Changed the caption of the Holiday Kit carousel, plus 2 hashtags">
            <WorkRowVerb>Changed the caption of the</WorkRowVerb>{" "}
            <WorkRowPill>
              <IconPhoto aria-hidden="true" />
              Holiday Kit carousel
            </WorkRowPill>
          </WorkRowTitle>
          <WorkRowTally>
            <span className="text-status-success-text">+2</span> hashtags
          </WorkRowTally>
        </WorkRowHeader>
      </WorkRowRoot>
      <WorkRowRoot status="waiting">
        <WorkRowHeader>
          <WorkRowIcon icon={IconLock} />
          <WorkRowTitle title="Waiting for approval to change the budget of the Holiday 2026 campaign, from $1,200 to $1,600 a day">
            <WorkRowVerb>
              Waiting for approval to change the budget of the
            </WorkRowVerb>{" "}
            <WorkRowObject>Holiday 2026 campaign</WorkRowObject>
          </WorkRowTitle>
          <WorkRowTally>$1,200 → $1,600/day</WorkRowTally>
        </WorkRowHeader>
      </WorkRowRoot>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const pill = canvasElement.querySelector<HTMLElement>(
      "[data-slot=work-row-pill]",
    )
    await expect(pill?.getBoundingClientRect().height).toBe(20)
    await expect(
      pill?.querySelector("svg")?.getBoundingClientRect().width,
    ).toBe(14)
    const tallies = canvasElement.querySelectorAll<HTMLElement>(
      "[data-slot=work-row-tally]",
    )
    await expect(tallies).toHaveLength(2)
    await expect(getComputedStyle(tallies[0] as HTMLElement).fontSize).toBe(
      "13px",
    )
  },
}

/* "declined" in amber: the called agent said no, with the reason in the detail. */
export const Refused: Story = {
  name: "Declined in amber",
  render: () => (
    <WorkRowRoot status="done" collapsible defaultOpen>
      <WorkRowHeader>
        <WorkRowIcon icon={IconUserPlus} />
        <WorkRowTitle title="Called in Budget control: raise the Holiday Kit budget, declined">
          <WorkRowVerb>Called in</WorkRowVerb>{" "}
          <WorkRowPill>
            <AgentAvatar hue="nebula" size={14} />
            Budget control
          </WorkRowPill>{" "}
          <WorkRowVerb>(raise the Holiday Kit budget)</WorkRowVerb>
        </WorkRowTitle>
        <WorkRowDuration seconds={9} />
        <WorkRowStatusText tone="warning">declined</WorkRowStatusText>
      </WorkRowHeader>
      <WorkRowPanel>
        <WorkRowNested>
          <WorkRowLines>
            <p>
              I won't raise the budget before the December limit is set. Right
              now there is no cap for the Lumi account.
            </p>
          </WorkRowLines>
        </WorkRowNested>
      </WorkRowPanel>
    </WorkRowRoot>
  ),
  play: async ({ canvas }) => {
    const word = canvas.getByText("declined")
    await expect(word).toHaveAttribute("data-tone", "warning")
    await expect(word).toHaveClass("text-status-warning-text")
    await expect(canvas.getByText(/I won't raise the budget/)).toBeVisible()
  },
}

/* A link in the title can't go in a <button>: the row with a link is static, with no detail. */
export const LinkInTitle: Story = {
  name: "With a link in the title",
  render: () => (
    <WorkRowRoot>
      <WorkRowHeader>
        <WorkRowIcon icon={IconSearch} />
        <WorkRowTitle title="Read the page Holiday gift trends 2026">
          <WorkRowVerb>Read the page</WorkRowVerb>{" "}
          <a
            href="https://trends.google.com/"
            className="rounded-xs font-medium text-(--wr-obj) underline decoration-input underline-offset-2 outline-ring hover:decoration-foreground focus-visible:outline-2"
          >
            Holiday gift trends 2026
          </a>
        </WorkRowTitle>
        <WorkRowDuration seconds={4} />
      </WorkRowHeader>
    </WorkRowRoot>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    const link = canvas.getByRole("link", {
      name: "Holiday gift trends 2026",
    })
    await userEvent.tab()
    await expect(link).toHaveFocus()
    link.blur()
  },
}

const check = {
  running: "Checking",
  done: "Checked",
  failed: "Check",
}

const tenses = [
  { status: "running", verb: "Checking", word: undefined },
  { status: "waiting", verb: "Checking", word: undefined },
  { status: "done", verb: "Checked", word: undefined },
  { status: "error", verb: "Check", word: "failed" },
  { status: "stopped", verb: "Check", word: "interrupted" },
] as const

/* `verbFor` and `STATUS_WORDS` give the verb tense and the status word to anyone building the row from parts. */
export const Tenses: Story = {
  name: "Verb tenses",
  render: () => (
    <div className="grid">
      {tenses.map((tense) => (
        <WorkRow
          key={tense.status}
          icon={IconChartBar}
          verb={check}
          object="Meta Ads"
          status={tense.status}
          shine={false}
        />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const tense of tenses) {
      await expect(verbFor(check, tense.status)).toBe(tense.verb)
      await expect(STATUS_WORDS[tense.status]).toBe(tense.word)
    }
    await expect(verbFor("Opened", "error")).toBe("Opened")
    const titles = [
      ...canvasElement.querySelectorAll("[data-slot=work-row-title]"),
    ].map((title) => title.getAttribute("title"))
    await expect(titles).toEqual([
      "Checking Meta Ads",
      "Checking Meta Ads",
      "Checked Meta Ads",
      "Check Meta Ads: failed",
      "Check Meta Ads: interrupted",
    ])
  },
}

/* With `shine`, the verb also shines while it waits: a permission still to come. */
export const WaitingShine: Story = {
  name: "Waiting with shine",
  args: {
    icon: IconLock,
    verb: { running: "Asking for permission to read", done: "Read" },
    object: "the metrics of the @lumicosmetics account",
    status: "waiting",
    shine: true,
  },
  play: async ({ canvasElement }) => {
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "strong")
    const verb = canvasElement.querySelector("[data-slot=shine-text]")
    await expect(verb).toHaveAttribute("data-active")
    await expect(verb).toHaveTextContent("Asking for permission to read")
  },
}

/* `shine="title"`: the band crosses the whole title, as in the record of a waiting request. */
export const TitleShine: Story = {
  name: "Whole title shining",
  args: {
    icon: IconLock,
    verb: "Waiting for approval to publish",
    object: "Holiday Kit carousel",
    status: "running",
    shine: "title",
  },
  play: async ({ canvasElement }) => {
    const title = titleOf(canvasElement) as HTMLElement
    await expect(title).toHaveAttribute("data-active")
    await expect(getComputedStyle(title).animationName).toBe("shine")
    await expect(
      canvasElement.querySelector("[data-slot=shine-text][data-active]"),
    ).toBeNull()
    const object = title.querySelector("[data-slot=work-row-object]")
    await expect(getComputedStyle(object as Element).color).toBe(
      getComputedStyle(title).color,
    )
  },
}

/* The detail without the 1px line (`nested={false}`) or indented up to the text (`deep`). */
export const NestedVariants: Story = {
  name: "Detail with no line or indented",
  render: (args) => (
    <div className="grid">
      <WorkRow {...args} status="done" duration={7} nested={false} defaultOpen>
        <WorkRowLines data-testid="plain">
          <p>
            <b>Holiday Kit</b>: 48.2K reach, CPA $12.40
          </p>
        </WorkRowLines>
      </WorkRow>
      <WorkRow {...args} status="done" duration={4} nested="deep" defaultOpen>
        <WorkRowLines data-testid="deep">
          <p>
            <b>Serum C</b>: 21.7K reach, CPA $18.90
          </p>
        </WorkRowLines>
      </WorkRow>
    </div>
  ),
  play: async ({ canvas }) => {
    const plain = canvas.getByTestId("plain")
    await expect(plain.parentElement).not.toHaveAttribute(
      "data-slot",
      "work-row-nested",
    )
    const deep = canvas.getByTestId("deep").parentElement
    await expect(deep).toHaveAttribute("data-slot", "work-row-nested")
    await expect(deep).toHaveAttribute("data-variant", "deep")
  },
}

/* `tally` sits to the right of the title and is cut first: at 360px, the verb and the object stay visible. */
export const Tally: Story = {
  name: "With a change that is cut before the title",
  args: {
    icon: IconPencil,
    verb: "Waiting for approval to change the budget of the",
    object: "Holiday 2026 campaign",
    status: "waiting",
    tally: "$1,200 → $1,600/day",
  },
  decorators: [
    (Story) => (
      <div data-testid="frame" className="w-[328px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const frame = canvas.getByTestId("frame").getBoundingClientRect()
    const title = titleOf(canvasElement) as HTMLElement
    const tally = canvasElement.querySelector(
      "[data-slot=work-row-tally]",
    ) as HTMLElement
    await expect(tally).toHaveTextContent("$1,200 → $1,600/day")
    await expect(title.getBoundingClientRect().width).toBeGreaterThanOrEqual(96)
    await expect(tally.scrollWidth).toBeGreaterThan(tally.clientWidth)
    await expect(tally.getBoundingClientRect().right).toBeLessThanOrEqual(
      frame.right,
    )
    await expect(title).toHaveAttribute(
      "title",
      "Waiting for approval to change the budget of the Holiday 2026 campaign",
    )
  },
}

/* The server draws the row with its clock and the client hydrates 2 s later: the running time can't diverge from the HTML. */
export const Hydrated: Story = {
  name: "In progress, hydrated after the server",
  render: () => <div data-testid="ssr" />,
  play: async ({ canvas }) => {
    const row = (
      <WorkRow
        icon={IconChartBar}
        verb="Checking"
        status="running"
        startedAt={Date.now() - 192_000}
      />
    )
    const host = canvas.getByTestId("ssr")
    host.innerHTML = renderToString(row)
    const realNow = Date.now
    Date.now = () => realNow() + 2000
    const errors: string[] = []
    const root = hydrateRoot(host, row, {
      onRecoverableError: (error) => errors.push(String(error)),
    })
    try {
      await waitFor(() =>
        expect(host.querySelector("time")).toHaveTextContent(/3 min 1[45] s/),
      )
      await new Promise((resolve) => setTimeout(resolve, 100))
      await expect(errors).toEqual([])
    } finally {
      Date.now = realNow
      root.unmount()
    }
  },
}
