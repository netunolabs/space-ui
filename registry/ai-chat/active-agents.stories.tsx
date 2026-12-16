import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import {
  type ActiveAgent,
  ActiveAgents,
  type ActiveAgentsProps,
  type AgentQuestion,
} from "./active-agents"
import { ChoiceQuestion } from "./choice-question"

const AGENTS: ActiveAgent[] = [
  {
    id: "budget",
    name: "Budget control",
    hue: "nebula",
    activity: "checking the December reserve",
  },
  {
    id: "idea",
    name: "Topic research",
    hue: "saturn",
    activity: "looking for beauty gift trends",
  },
]

const QUESTIONS: AgentQuestion[] = [
  {
    id: "reserve",
    agentId: "budget",
    text: "Can I use the December reserve ($2,000)?",
  },
  {
    id: "vogue",
    agentId: "idea",
    text: "Can I quote the Vogue article on beauty gifts?",
  },
  {
    id: "cpa",
    agentId: "budget",
    text: "Should I pause Broad reach if the CPA goes over $60?",
  },
]

const OPTIONS: Record<string, string[]> = {
  reserve: ["Yes, go ahead", "Only half ($1,000)", "No, keep the reserve"],
  vogue: [
    "Yes, with the link",
    "Only as inspiration",
    "Don't use that article",
  ],
  cpa: ["You can pause it", "Just let me know", "Don't pause it"],
}

/* The kit's choice question, in compact density: the question text is already in the block header. */
function Choices({
  question,
  onAnswer,
}: {
  question: AgentQuestion
  onAnswer?: (id: string) => void
}) {
  return (
    <ChoiceQuestion
      density="compact"
      className="mt-1.5"
      questions={[
        {
          id: question.id,
          prompt: question.text,
          options: (OPTIONS[question.id] ?? []).map((label) => ({
            value: label,
            label,
          })),
        },
      ]}
      onSubmit={() => onAnswer?.(question.id)}
    />
  )
}

function Arrival(args: ActiveAgentsProps) {
  const [questions, setQuestions] = React.useState<AgentQuestion[]>([])
  React.useEffect(() => {
    const id = window.setTimeout(() => setQuestions(QUESTIONS.slice(0, 1)), 300)
    return () => window.clearTimeout(id)
  }, [])
  return <ActiveAgents {...args} questions={questions} />
}

function ClosedByShortcut(args: ActiveAgentsProps) {
  const [open, setOpen] = React.useState(true)
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "F6") setOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])
  return <ActiveAgents {...args} open={open} onOpenChange={setOpen} />
}

function Answering(args: ActiveAgentsProps) {
  const [questions, setQuestions] = React.useState(QUESTIONS)
  const answer = (id: string) =>
    setQuestions((list) => list.filter((item) => item.id !== id))
  return (
    <ActiveAgents
      {...args}
      questions={questions}
      renderQuestion={(item) => (
        <Choices key={item.id} question={item} onAnswer={answer} />
      )}
    />
  )
}

const meta = {
  title: "AI Chat/Requests/Active agents",
  component: ActiveAgents,
  tags: ["autodocs"],
  args: {
    agents: AGENTS,
    onOpenChange: fn(),
    onQuestionChange: fn(),
    renderQuestion: (question) => <Choices question={question} />,
  },
  decorators: [
    (Story) => (
      <div className="w-[min(728px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ActiveAgents>

export default meta
type Story = StoryObj<typeof meta>

const trigger = (root: HTMLElement) =>
  root.querySelector("[data-slot=active-agents-trigger]") as HTMLElement

const announcer = (root: HTMLElement) =>
  root.querySelector("[data-slot=request-announcer]")

/* Collapsed and without a question: the label shines and a click shows who is doing what. */
export const Working: Story = {
  name: "Agents working",
  play: async ({ args, canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("region", { name: "2 agents working" }),
    ).toBeVisible()
    const button = trigger(canvasElement)
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(
      canvasElement.querySelector("[data-slot=shine-text]"),
    ).toHaveAttribute("data-active", "true")

    await userEvent.click(button)
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true)
    await waitFor(() =>
      expect(canvas.getByText("checking the December reserve")).toBeVisible(),
    )
    await userEvent.click(button)
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    await waitFor(() =>
      expect(canvas.queryByText("checking the December reserve")).toBeNull(),
    )
    button.blur()
  },
}

/* The question arrives later: the card opens by itself and screen readers hear who is asking. */
export const NeedsYou: Story = {
  name: "An agent needs you",
  render: (args) => <Arrival {...args} />,
  play: async ({ args, canvas, canvasElement }) => {
    await waitFor(() =>
      expect(
        canvas.getByRole("region", {
          name: "2 agents working, 1 needs you",
        }),
      ).toBeVisible(),
    )
    await expect(args.onOpenChange).toHaveBeenCalledWith(true)
    await expect(trigger(canvasElement)).toHaveAttribute(
      "aria-expanded",
      "true",
    )
    await expect(trigger(canvasElement)).toHaveTextContent(
      "Budget control: Can I use the December reserve ($2,000)?",
    )
    await expect(announcer(canvasElement)).toHaveTextContent(
      "Budget control needs you.",
    )
    const row = await canvas.findByRole("button", {
      name: /Budget control.*Answer/,
    })
    await waitFor(() => expect(row).toBeVisible())
    await expect(row.querySelector("span")?.className).toContain(
      "group-hover/row:underline",
    )
  },
}

/* Closed with the question in the header; Enter opens and closes it from the keyboard. */
export const Collapsed: Story = {
  name: "Collapsed",
  args: { questions: QUESTIONS.slice(0, 1), defaultOpen: false },
  play: async ({ canvas, canvasElement }) => {
    const button = trigger(canvasElement)
    await expect(button).toHaveAccessibleName(
      "Budget control: Can I use the December reserve ($2,000)?",
    )
    await expect(canvas.queryByRole("list")).toBeNull()

    button.focus()
    await userEvent.keyboard("{Enter}")
    await expect(button).toHaveAttribute("aria-expanded", "true")
    await waitFor(() => expect(canvas.getByRole("list")).toBeVisible())
    await userEvent.keyboard("{Enter}")
    await expect(button).toHaveAttribute("aria-expanded", "false")
    button.blur()
  },
}

/* The app closes the card with a shortcut while a row has the focus: it returns to the header instead of falling to the body. */
export const ClosedByApp: Story = {
  name: "Closed by the app with the focus inside",
  args: { questions: QUESTIONS.slice(0, 1) },
  render: (args) => <ClosedByShortcut {...args} />,
  play: async ({ canvas, canvasElement }) => {
    const row = await canvas.findByRole("button", {
      name: /Budget control.*Answer/,
    })
    row.focus()
    await userEvent.keyboard("{F6}")
    const button = trigger(canvasElement)
    await waitFor(() =>
      expect(button).toHaveAttribute("aria-expanded", "false"),
    )
    await waitFor(() => expect(button).toHaveFocus())
    button.blur()
  },
}

export const OpenList: Story = {
  name: "Open list",
  args: { defaultOpen: true },
  play: async ({ canvas }) => {
    const rows = canvas.getAllByRole("listitem")
    await expect(rows).toHaveLength(2)
    await expect(rows[1]).toHaveTextContent(
      "Topic research looking for beauty gift trends",
    )
    await expect(canvas.queryByRole("button", { name: /Answer/ })).toBeNull()
  },
}

/* The arrows move between questions; Esc goes back to the list with the focus on the row of the agent that asked. */
export const QuestionOpen: Story = {
  name: "Open question (1 of 3)",
  args: { questions: QUESTIONS, defaultQuestion: "reserve" },
  play: async ({ args, canvas }) => {
    const group = () =>
      canvas.getByRole("group", { name: /Budget control|Topic research/ })
    await expect(canvas.getByText("1 of 3")).toBeVisible()
    await expect(group()).toHaveAccessibleName(
      "Budget control: Can I use the December reserve ($2,000)?",
    )
    const previous = canvas.getByRole("button", { name: "Previous question" })
    await expect(previous).toHaveAttribute("aria-disabled", "true")

    await userEvent.click(canvas.getByRole("button", { name: "Next question" }))
    await expect(canvas.getByText("2 of 3")).toBeVisible()
    await expect(args.onQuestionChange).toHaveBeenLastCalledWith("vogue")
    await expect(group()).toHaveAccessibleName(
      "Topic research: Can I quote the Vogue article on beauty gifts?",
    )
    await userEvent.click(previous)
    await expect(canvas.getByText("1 of 3")).toBeVisible()

    await userEvent.keyboard("{Escape}")
    const row = await canvas.findByRole("button", {
      name: /Budget control.*Answer/,
    })
    await waitFor(() => expect(row).toHaveFocus())
    await expect(args.onQuestionChange).toHaveBeenLastCalledWith(null)

    await userEvent.click(row)
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Agents working" }),
      ).toHaveFocus(),
    )
    await expect(canvas.getByText("1 of 3")).toBeVisible()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Once answered, the question leaves: the next one opens in its place and the focus goes to the first option. */
export const Answered: Story = {
  name: "Answer sent (the next one opens)",
  args: { defaultQuestion: "reserve" },
  render: (args) => <Answering {...args} />,
  play: async ({ canvas, canvasElement }) => {
    const option = canvas.getByRole("button", { name: /Yes, go ahead/ })
    await expect(getComputedStyle(option).fontSize).toBe("13px")
    await userEvent.click(option)
    await expect(option).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(canvas.getByRole("button", { name: "Answer" }))
    await expect(announcer(canvasElement)).toHaveTextContent(
      "Answer sent to Budget control.",
    )
    await expect(canvas.getByText("1 of 2")).toBeVisible()
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: /Yes, with the link/ }),
      ).toHaveFocus(),
    )
    await expect(
      canvas.getByRole("region", {
        name: "2 agents working, 2 questions for you",
      }),
    ).toBeVisible()
  },
}
