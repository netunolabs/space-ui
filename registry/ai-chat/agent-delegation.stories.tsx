import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconCoin, IconFileSpreadsheet } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"
import {
  expect,
  screen,
  spyOn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { Popover, PopoverTrigger } from "@/components/ui/popover"

import {
  AgentDelegation,
  AgentHandoff,
  AgentReturnLink,
  type DelegatedAgent,
  handoffPlaceholder,
} from "./agent-delegation"
import { AgentHeader } from "./agent-header"
import { AgentAboutContent, type AgentProfile } from "./agent-header.about"
import { textLink } from "./chat-prose"
import { Composer, type ComposerApi } from "./composer"
import { WorkRow } from "./work-row"

const budget: DelegatedAgent = { name: "Budget control", hue: "nebula" }
const paidMedia: DelegatedAgent = { name: "Paid media", hue: "tide" }
const reports: DelegatedAgent = { name: "Reports", hue: "saturn" }

const profiles: Record<string, AgentProfile> = {
  [budget.name]: {
    ...budget,
    description:
      "Watches each account's spend limit and says whether a budget increase fits the month.",
    can: ["Check the monthly limit", "Add up the planned spend"],
    cannot: ["Change the campaigns"],
    autonomy: "Only answers; never changes anything on its own",
  },
  [paidMedia.name]: {
    ...paidMedia,
    description: "Sets up and tracks ad campaigns on Meta Ads and Google Ads.",
    can: ["Create ad sets", "Adjust the daily budget"],
    autonomy: "Asks for approval before spending",
  },
}

const now = new Date("2026-12-10T14:00:00")
const secondsAgo = (seconds: number) => new Date(now.getTime() - seconds * 1000)

const answer =
  "It fits. With $400/day more until Dec 31, December closes at $27,300.00, 91% of the $30,000.00 limit."

const meta = {
  title: "AI Chat/Work/Delegation between agents",
  component: AgentDelegation,
  tags: ["autodocs"],
  args: { agent: budget, task: "check the limit", now },
  argTypes: {
    status: {
      control: "inline-radio",
      options: ["calling", "working", "returned", "failed", "refused"],
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={`${parameters.narrow ? "w-[360px]" : "w-[min(784px,calc(100vw-2rem))]"} rounded-xl p-3 ring-1 ring-border`}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof AgentDelegation>

export default meta
type Story = StoryObj<typeof meta>

const header = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-header]") as HTMLElement

function BudgetSteps({ live = false }: { live?: boolean }) {
  return (
    <>
      <WorkRow
        icon={IconCoin}
        verb="Checked"
        object="the December limit"
        duration={2}
      />
      <WorkRow
        icon={IconCoin}
        verb={{ running: "Adding up", done: "Added up" }}
        object="the planned spend until Dec 31"
        status={live ? "running" : "done"}
        startedAt={secondsAgo(20)}
        duration={11}
        now={now}
      />
    </>
  )
}

/* Calls and, when the other agent starts, the row opens by itself. */
function CallThenWork(props: React.ComponentProps<typeof AgentDelegation>) {
  const [working, setWorking] = React.useState(false)
  React.useEffect(() => {
    const timer = window.setTimeout(setWorking, 400, true)
    return () => window.clearTimeout(timer)
  }, [])
  return (
    <AgentDelegation
      {...props}
      status={working ? "working" : "calling"}
      startedAt={secondsAgo(working ? 28 : 15)}
    >
      {working && <BudgetSteps live />}
    </AgentDelegation>
  )
}

/* No body yet: the row is static, the verb shines and the time runs. */
export const Calling: Story = {
  name: "Calling another agent (shine)",
  args: { status: "calling", startedAt: secondsAgo(15) },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    const row = header(canvasElement)
    await expect(row).toHaveTextContent(
      /^Calling in Budget control \(check the limit\)15\ss15 seconds$/,
    )
    await expect(row.querySelector("[data-slot=shine-text]")).toHaveAttribute(
      "data-active",
    )
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute("title", "Calling in Budget control: check the limit")
  },
}

/* Opens by itself when the called agent starts; its rows sit flush with the line. */
export const Working: Story = {
  name: "Called agent working (open body, nested)",
  render: (args) => <CallThenWork {...args} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    const button = await canvas.findByRole(
      "button",
      { name: /^Waiting Budget control/ },
      { timeout: 2000 },
    )
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(header(canvasElement)).toHaveTextContent(/28\ss28 seconds$/)
    const box = canvasElement.querySelector(
      "[data-slot=detail-box]",
    ) as HTMLElement
    await expect(within(box).getByText("Budget control")).toBeVisible()
    await expect(
      getComputedStyle(
        box.querySelector("[data-slot=detail-box-scroll]") as HTMLElement,
      ).maxHeight,
    ).toBe("640px")
    await expect(
      box.querySelectorAll("[data-slot=work-row-header]"),
    ).toHaveLength(2)
    await expect(within(box).getByText("Adding up")).toHaveAttribute(
      "data-active",
    )
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await waitFor(() =>
      expect(canvasElement.querySelector("[data-slot=detail-box]")).toBeNull(),
    )
    await userEvent.click(button)
    await waitFor(() =>
      expect(within(canvasElement).getByText("Adding up")).toBeVisible(),
    )
    button.blur()
  },
}

/* The final answer comes in prose, below the called agent's rows. */
export const Returned: Story = {
  name: "Returned with a result",
  args: {
    status: "returned",
    duration: 38,
    defaultOpen: true,
    answer,
    children: <BudgetSteps />,
  },
  play: async ({ canvas, canvasElement }) => {
    const button = canvas.getByRole("button", { name: /^Called in Budget/ })
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(button).toHaveAttribute("data-tone", "finished")
    await expect(header(canvasElement)).toHaveTextContent(/38\ss38 seconds$/)
    await expect(
      header(canvasElement).querySelector(
        "[data-slot=shine-text][data-active]",
      ),
    ).toBeNull()
    await expect(canvas.getByText(answer)).toBeVisible()
    button.focus()
    await userEvent.keyboard("{Enter}")
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await waitFor(() => expect(canvas.queryByText(answer)).toBeNull())
    await userEvent.keyboard(" ")
    await waitFor(() => expect(canvas.getByText(answer)).toBeVisible())
    button.blur()
  },
}

/* Failed: the row dims, the word turns red and the reason opens below. */
export const Failed: Story = {
  name: "Failed",
  args: {
    status: "failed",
    duration: 120,
    reason:
      "Budget control didn't respond in 2 min. I'll go on without raising the budget.",
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: /^Call in Budget/ })
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(button).toHaveAttribute("data-tone", "finished")
    await expect(button).toHaveTextContent(/2\smin/)
    await expect(canvas.getByText("failed")).toHaveClass(
      "text-status-danger-text",
    )
    await expect(
      button.closest("[data-slot=work-row]")?.querySelector("[title]"),
    ).toHaveAttribute(
      "title",
      "Call in Budget control: check the limit, failed",
    )
    await userEvent.click(button)
    await waitFor(() =>
      expect(canvas.getByText(/didn't respond in 2 min/)).toBeVisible(),
    )
    await userEvent.click(button)
    await waitFor(() =>
      expect(canvas.queryByText(/didn't respond in 2 min/)).toBeNull(),
    )
    button.blur()
  },
}

/* Declined: the word in amber and the other agent's reason, in prose, in the body. */
export const Refused: Story = {
  name: "Declined with a reason",
  args: {
    status: "refused",
    task: "raise the Holiday Kit budget",
    duration: 9,
    defaultOpen: true,
    answer:
      "I won't raise the budget before the December limit is set. Right now there is no cap for the Lumi account.",
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: /^Called in Budget/ })
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await expect(canvas.getByText("declined")).toHaveClass(
      "text-status-warning-text",
    )
    await expect(canvas.getByText(/I won't raise the budget/)).toBeVisible()
    await expect(
      canvas.getByText("(raise the Holiday Kit budget)"),
    ).toBeVisible()
  },
}

/* While Budget control leads, the composer says who you are talking to and the header has the way back. */
function PersonHandoffScene() {
  const [leader, setLeader] = React.useState<DelegatedAgent>(budget)
  const composer = React.useRef<ComposerApi>(null)
  const away = leader === budget
  return (
    <div className="grid overflow-hidden rounded-lg ring-1 ring-border">
      <AgentHeader
        agent={profiles[leader.name] ?? leader}
        leading={
          away ? (
            <AgentReturnLink
              to={paidMedia}
              className="mr-2"
              onClick={() => {
                setLeader(paidMedia)
                composer.current?.focus()
              }}
            />
          ) : undefined
        }
      />
      <div className="grid gap-1 p-3">
        <AgentHandoff
          to={budget}
          announce
          reason="from the mention in the request · Paid media stays in the conversation"
        />
        {!away && (
          <AgentHandoff
            to={paidMedia}
            kind="return"
            announce
            reason="Budget control left the conversation"
          />
        )}
      </div>
      <div className="px-3 pb-3">
        <Composer
          apiRef={composer}
          label={`Message to ${leader.name}`}
          placeholder={
            away ? handoffPlaceholder(budget) : "Ask Paid media for something…"
          }
        />
      </div>
    </div>
  )
}

/* The person called by name: the divider says who joined, the composer who you talk to, and the header has the way back. */
export const PersonHandoff: Story = {
  name: "Handoff started by the person",
  render: () => <PersonHandoffScene />,
  play: async ({ canvas }) => {
    const note = canvas.getByRole("note")
    await expect(note).toHaveTextContent(/^You called in Budget control/)
    await expect(within(note).getByText("Budget control")).toHaveClass(
      "font-medium",
    )
    await waitFor(() =>
      expect(note.querySelector("[aria-live=polite]")).toHaveTextContent(
        "Budget control joined the conversation",
      ),
    )
    await expect(
      canvas.getByRole("textbox", { name: "Message to Budget control" }),
    ).toHaveAttribute("placeholder", "Talking to Budget control")
    const back = canvas.getByRole("button", { name: "Back to Paid media" })
    await expect(back).toHaveAttribute("data-slot", "agent-return-link")
    await expect(back.closest("header")).toHaveAttribute(
      "data-slot",
      "agent-header",
    )
    await expect(back.closest("header")).toHaveTextContent(/Budget control/)
  },
}

/* "Back to Paid media" returns the conversation: the return divider, the usual placeholder and the focus on the composer. */
export const PersonHandoffReturn: Story = {
  name: "Back to whoever called",
  render: () => <PersonHandoffScene />,
  play: async ({ canvas }) => {
    const back = canvas.getByRole("button", { name: "Back to Paid media" })
    await userEvent.click(back)
    await expect(
      canvas.queryByRole("button", { name: "Back to Paid media" }),
    ).toBeNull()
    const field = canvas.getByRole("textbox", {
      name: "Message to Paid media",
    })
    await expect(field).toHaveAttribute(
      "placeholder",
      "Ask Paid media for something…",
    )
    await expect(field).toHaveFocus()
    const returned = canvas.getAllByRole("note")[1] as HTMLElement
    await expect(returned).toHaveTextContent(/^You went back to Paid media/)
    await waitFor(() =>
      expect(returned.querySelector("[aria-live=polite]")).toHaveTextContent(
        "Paid media is back in the conversation",
      ),
    )
    field.blur()
  },
}

/* The agent's name in the divider opens its identity popover, through the `renderName` slot. */
function IdentityName({ agent }: { agent: DelegatedAgent }) {
  return (
    <Popover>
      <PopoverTrigger
        render={
          <button type="button" className={cn(textLink, "text-inherit")} />
        }
      >
        {agent.name}
      </PopoverTrigger>
      <AgentAboutContent agent={profiles[agent.name] ?? agent} />
    </Popover>
  )
}

export const IdentityPopover: Story = {
  name: "The name opens the agent's identity",
  render: () => (
    <AgentHandoff
      from={paidMedia}
      to={budget}
      reason="see if $400/day more fits the December limit"
      renderName={(agent) => <IdentityName agent={agent} />}
    />
  ),
  play: async ({ canvas }) => {
    const note = canvas.getByRole("note")
    await expect(note).toHaveTextContent(/^Paid media called in Budget control/)
    const name = within(note).getByRole("button", { name: "Budget control" })
    await expect(name).toHaveAttribute("aria-haspopup", "dialog")
    await userEvent.click(name)
    const about = await screen.findByRole("dialog", {
      name: "Budget control",
    })
    await waitFor(() =>
      expect(within(about).getByText(/spend limit/)).toBeVisible(),
    )
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await expect(name).toHaveFocus()
    const caller = within(note).getByRole("button", { name: "Paid media" })
    caller.focus()
    await userEvent.keyboard("{Enter}")
    const callerAbout = await screen.findByRole("dialog", {
      name: "Paid media",
    })
    await waitFor(() => expect(callerAbout).toBeVisible())
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    caller.blur()
  },
}

const handed = [
  { label: "Campaign", value: "Holiday 2026" },
  { label: "Target CPA", value: "$14.00" },
  { label: "Budget requested", value: "+ $400.00 a day until Dec 31" },
  { label: "Monthly cap", value: "$30,000.00" },
]

/* The speaker changes and changes back; the button opens what was handed over between the two. */
export const Handoff: Story = {
  name: "Handoff and return in the conversation",
  render: () => (
    <div className="grid">
      <AgentHandoff
        from={paidMedia}
        to={budget}
        reason="see if $400/day more fits the December limit"
        details={handed}
      />
      <p className="mt-1 px-2 text-sm leading-[22px]">
        It fits. With $400/day more until Dec 31, December closes at $27,300.00,
        91% of the limit.
      </p>
      <AgentHandoff
        from={budget}
        to={paidMedia}
        kind="return"
        announce
        reason="it fits, the limit goes to 91%"
        className="mt-2"
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const [call, back] = canvas.getAllByRole("note")
    await waitFor(() =>
      expect(
        within(back as HTMLElement)
          .getByText("Paid media is back in the conversation")
          .closest("[aria-live]"),
      ).toHaveAttribute("aria-live", "polite"),
    )
    await expect(call).toHaveTextContent(/^Paid media called in Budget control/)
    await expect(back).toHaveTextContent(
      /^Budget control handed back to Paid media/,
    )
    const trigger = canvas.getByRole("button", { name: "What was handed over" })
    await expect(trigger).toHaveAttribute("data-slot", "agent-handoff-trigger")
    await expect(trigger).toHaveAttribute("aria-expanded", "false")
    await expect(canvas.queryByText("$14.00")).toBeNull()
    await userEvent.click(trigger)
    await expect(trigger).toHaveAttribute("aria-expanded", "true")
    await waitFor(() => expect(canvas.getByText("$14.00")).toBeVisible())
    await expect(canvas.getByText("Target CPA").tagName).toBe("DT")
    const list = canvasElement.querySelector(
      "[data-slot=detail-list]",
    ) as HTMLElement
    await expect(list.getBoundingClientRect().width).toBe(420)
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(canvas.queryByText("$14.00")).toBeNull())
    await userEvent.keyboard(" ")
    await waitFor(() => expect(canvas.getByText("$14.00")).toBeVisible())
    trigger.blur()
    await expect(canvasElement.querySelectorAll("[aria-live]")).toHaveLength(2)
  },
}

/* At 360px the long reason wraps and the divider never exceeds the width. */
export const HandoffMobile: Story = {
  name: "Handoff on a phone",
  parameters: { narrow: true },
  render: () => (
    <AgentHandoff
      from={paidMedia}
      to={budget}
      reason="see if $400/day more fits the December limit without going over the monthly cap"
      details={handed}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const note = canvas.getByRole("note")
    await expect(note.scrollWidth).toBeLessThanOrEqual(note.clientWidth)
    await expect(
      canvas.getByRole("button", { name: "What was handed over" }),
    ).toBeVisible()
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth + 1,
    )
  },
}

type ConsoleSpy = { mock: { calls: unknown[][] }; mockRestore: () => void }

let consoleError: ConsoleSpy | undefined

/* Reports calls in another Reports: both avatars have the same name and no repeated key. */
export const HandoffSameName: Story = {
  name: "Handoff between agents with the same name",
  render: () => (
    <AgentHandoff
      from={reports}
      to={{ ...reports, hue: "aurora" }}
      reason="put the December numbers in a separate spreadsheet"
    />
  ),
  beforeEach: () => {
    consoleError = spyOn(console, "error")
    return () => consoleError?.mockRestore()
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("note")).toBeVisible()
    const repeated = (consoleError?.mock.calls ?? []).filter(([message]) =>
      String(message).includes("same key"),
    )
    await expect(repeated).toHaveLength(0)
  },
}

/* The called agent's rows are recursive: Budget control calls in Reports, and each body has the 640px cap. */
export const Nested: Story = {
  name: "Delegation inside a delegation",
  args: {
    status: "returned",
    duration: 52,
    defaultOpen: true,
    answer,
    children: (
      <>
        <BudgetSteps />
        <AgentDelegation
          agent={reports}
          task="pull the November spend"
          status="returned"
          duration={14}
          defaultOpen
          answer="November closed at $24,180.00, 81% of the limit."
        >
          <WorkRow
            icon={IconFileSpreadsheet}
            verb="Exported"
            object="the November spend"
            duration={6}
          />
        </AgentDelegation>
      </>
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    const outer = canvas.getByRole("button", { name: /^Called in Budget/ })
    const inner = canvas.getByRole("button", { name: /^Called in Reports/ })
    await expect(outer).toHaveAttribute("aria-expanded", "true")
    await expect(inner).toHaveAttribute("aria-expanded", "true")
    const boxes = canvasElement.querySelectorAll<HTMLElement>(
      "[data-slot=detail-box]",
    )
    await expect(boxes).toHaveLength(2)
    for (const box of boxes) {
      const scroll = box.querySelector(
        "[data-slot=detail-box-scroll]",
      ) as HTMLElement
      await expect(getComputedStyle(scroll).maxHeight).toBe("640px")
    }
    await expect(boxes[0]).toContainElement(boxes[1] as HTMLElement)
    await expect(canvas.getByText(/November closed/)).toBeVisible()
    await expect(canvas.getByText("the November spend")).toBeVisible()
    await userEvent.click(inner)
    await waitFor(() =>
      expect(canvas.queryByText(/November closed/)).toBeNull(),
    )
    await expect(canvas.getByText(answer)).toBeVisible()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(canvas.getByText(/November closed/)).toBeVisible(),
    )
    inner.blur()
  },
}
