import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test"

import { formatCurrency } from "./chat-format"
import { ApprovalRecord, QuestionRecord } from "./request-record"

const meta = {
  title: "AI Chat/Requests/Request record",
  component: ApprovalRecord,
  tags: ["autodocs"],
  args: { status: "waiting", action: "publish to Instagram" },
  decorators: [
    (Story) => (
      <div className="w-[min(500px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ApprovalRecord>

export default meta
type Story = StoryObj<typeof meta>

const shine = (root: HTMLElement) =>
  root.querySelector("[data-slot=work-row-title]") as HTMLElement

/* The full title goes in `title`: the row cuts it, the text isn't lost. */
export const WaitingApproval: Story = {
  name: "Waiting for approval (shine)",
  play: async ({ canvas, canvasElement }) => {
    const title = canvas.getByTitle(
      "Waiting for approval to publish to Instagram",
    )
    await expect(title).toHaveTextContent(
      "Waiting for approval to publish to Instagram",
    )
    await expect(shine(canvasElement)).toHaveAttribute("data-active", "true")
    await expect(canvas.queryByRole("button")).toBeNull()
  },
}

/* Finished, it fades like any work row: no shine, in the faintest ink. */
export const Approved: Story = {
  name: "Approved",
  args: { status: "approved" },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByTitle("Approved by you: publish to Instagram"),
    ).toBeVisible()
    await expect(shine(canvasElement)).not.toHaveAttribute("data-active")
    await expect(
      canvasElement.querySelector("[data-slot=work-row-header]"),
    ).toHaveAttribute("data-tone", "finished")
  },
}

export const ApprovedSession: Story = {
  name: "Approved in this conversation",
  args: { status: "approved-session", action: "reply to comments" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByTitle("Approved in this conversation: reply to comments"),
    ).toBeVisible()
  },
}

export const Rejected: Story = {
  name: "Declined",
  args: { status: "rejected" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByTitle("Declined: publish to Instagram"),
    ).toBeVisible()
  },
}

export const Stopped: Story = {
  name: "Interrupted",
  args: { status: "stopped", reason: "session expired" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByTitle("Interrupted: publish to Instagram (session expired)"),
    ).toBeVisible()
  },
}

export const WaitingAnswer: Story = {
  name: "Waiting for an answer",
  render: () => (
    <QuestionRecord status="waiting" question="What is the campaign goal?" />
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByTitle("Waiting for an answer: What is the campaign goal?"),
    ).toBeVisible()
    await expect(shine(canvasElement)).toHaveAttribute("data-active", "true")
    await expect(
      canvasElement.querySelector(".tabler-icon-help-circle"),
    ).not.toBeNull()
  },
}

const onOpenChange = fn()

/* The answered row is a button that opens: a click or Enter shows the full question and the answer. */
export const Answered: Story = {
  name: "Answered (expandable)",
  beforeEach: () => {
    onOpenChange.mockClear()
  },
  render: () => (
    <QuestionRecord
      status="answered"
      question="What is the campaign goal?"
      answers={[
        {
          question: "What's the goal of the holiday campaign?",
          answer: "Website sales",
        },
      ]}
      onOpenChange={onOpenChange}
    />
  ),
  play: async ({ canvas }) => {
    const row = canvas.getByRole("button", {
      name: "Answered: What is the campaign goal? · Website sales",
    })
    await expect(row.closest("[data-status]")).toHaveAttribute(
      "data-slot",
      "question-record",
    )
    await expect(row).toHaveAttribute("aria-expanded", "false")
    await expect(
      canvas.queryByText("What's the goal of the holiday campaign?"),
    ).toBeNull()
    await userEvent.click(row)
    await expect(row).toHaveAttribute("aria-expanded", "true")
    await waitFor(() =>
      expect(
        canvas.getByText("What's the goal of the holiday campaign?"),
      ).toBeVisible(),
    )
    await expect(onOpenChange).toHaveBeenLastCalledWith(true)
    await userEvent.keyboard("{Enter}")
    await expect(row).toHaveAttribute("aria-expanded", "false")
    await expect(onOpenChange).toHaveBeenLastCalledWith(false)
    await userEvent.unhover(row)
    row.blur()
  },
}

/* Several questions: the row sums them up, and the body joins the choices with commas. */
export const AnsweredMany: Story = {
  name: "Answered, open (several questions)",
  render: () => (
    <QuestionRecord
      status="answered"
      summary="4 questions from the briefing"
      defaultOpen
      answers={[
        {
          question: "What's the goal of the holiday campaign?",
          answer: "Website sales",
        },
        {
          question: "What's the daily budget?",
          answer: formatCurrency(1200),
        },
        {
          question: "Which placements should the ad appear in?",
          answer: ["Instagram feed", "Stories"],
        },
        { question: "Any audience the campaign should avoid?" },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    const row = canvas.getByRole("button", {
      name: "Answered 4 questions from the briefing",
    })
    await expect(row).toHaveAttribute("aria-expanded", "true")
    const panel = within(
      canvas.getByText("What's the daily budget?").closest("div")
        ?.parentElement as HTMLElement,
    )
    await expect(panel.getByText("$1,200.00")).toBeVisible()
    await expect(panel.getByText("Instagram feed, Stories")).toBeVisible()
    await expect(panel.getByText("No answer")).toHaveClass(
      "text-faint-foreground",
    )
  },
}

type ConsoleSpy = { mock: { calls: unknown[][] }; mockRestore: () => void }

let consoleError: ConsoleSpy | undefined

/* Two questions with the same text both show, with no repeated key for React. */
export const AnsweredRepeated: Story = {
  name: "Answered, with repeated questions",
  beforeEach: () => {
    consoleError = spyOn(console, "error")
    return () => consoleError?.mockRestore()
  },
  render: () => (
    <QuestionRecord
      status="answered"
      summary="2 questions from the briefing"
      defaultOpen
      answers={[
        {
          question: "Who is the campaign's audience?",
          answer: "Mothers aged 25 to 44",
        },
        { question: "Who is the campaign's audience?", answer: "Past buyers" },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getAllByText("Who is the campaign's audience?"),
    ).toHaveLength(2)
    await expect(canvas.getByText("Past buyers")).toBeVisible()
    const repeated = (consoleError?.mock.calls ?? []).filter(([message]) =>
      String(message).includes("same key"),
    )
    await expect(repeated).toHaveLength(0)
  },
}
