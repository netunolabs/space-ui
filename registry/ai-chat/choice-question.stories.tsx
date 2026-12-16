import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import {
  ChoiceQuestion,
  type ChoiceQuestionItem,
  type ChoiceQuestionProps,
  type QuestionField,
} from "./choice-question"

const goal: ChoiceQuestionItem = {
  id: "goal",
  title: "Goal",
  prompt: "What's the goal of the holiday campaign?",
  options: [
    { value: "sales", label: "Website sales" },
    { value: "whatsapp", label: "WhatsApp messages" },
    { value: "reach", label: "Reach" },
  ],
}

const goalWithDescriptions: ChoiceQuestionItem = {
  ...goal,
  options: [
    {
      value: "sales",
      label: "Website sales",
      description: "Optimizes for purchases in Lumi's online store",
    },
    {
      value: "whatsapp",
      label: "WhatsApp messages",
      description: "Gets people talking to the store before they buy",
    },
    {
      value: "reach",
      label: "Reach",
      description:
        "Shows the Holiday Kit to as many people as possible in the region",
    },
  ],
  other: { inputLabel: "Other goal" },
}

const dailyBudget: QuestionField = {
  id: "daily",
  label: "Daily budget, in dollars",
  type: "money",
  description: "Paid media splits it across the 3 ad sets.",
  min: 6,
  validate: (value) =>
    Number(value.replace(/,/g, "")) < 6
      ? "Meta Ads requires at least $6.00 a day"
      : undefined,
}

const endDate: QuestionField = {
  id: "end",
  label: "Data final",
  type: "date",
  description: "The suggestion is Christmas Eve.",
  min: "2026-12-11",
}

const budget: ChoiceQuestionItem = {
  id: "budget",
  title: "Budget",
  prompt: "What's the daily budget?",
  kind: "fields",
  fields: [dailyBudget],
}

const deadline: ChoiceQuestionItem = {
  id: "deadline",
  title: "Deadline",
  prompt: "How long will the campaign run?",
  kind: "fields",
  fields: [endDate],
}

const tone: ChoiceQuestionItem = {
  id: "tone",
  prompt: "What tone should the holiday captions have?",
  options: [
    { value: "warm", label: "Friendly and warm" },
    { value: "playful", label: "Playful" },
    { value: "elegant", label: "Elegant" },
  ],
}

const blurActive = () =>
  document.activeElement instanceof HTMLElement && document.activeElement.blur()

const meta = {
  title: "AI Chat/Requests/Question with options",
  component: ChoiceQuestion,
  tags: ["autodocs"],
  args: {
    questions: [goal],
    onSubmit: fn(),
    onCancel: fn(),
    onValueChange: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))] p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChoiceQuestion>

export default meta
type Story = StoryObj<typeof meta>

/* Keys 1 to 9 choose; Answer only turns on with a choice and sends the answers. */
export const SingleChoice: Story = {
  name: "Single choice",
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("group", {
        name: "What's the goal of the holiday campaign?",
      }),
    ).toBeVisible()
    const send = canvas.getByRole("button", { name: "Answer" })
    await expect(send).toHaveAttribute("aria-disabled", "true")
    const whatsapp = canvas.getByRole("button", {
      name: /WhatsApp messages/,
    })
    await expect(whatsapp).toHaveAttribute("aria-keyshortcuts", "2")
    canvas.getByRole("button", { name: "Cancel" }).focus()
    await userEvent.keyboard("2")
    await expect(whatsapp).toHaveAttribute("aria-pressed", "true")
    await expect(whatsapp).toHaveFocus()
    await userEvent.click(canvas.getByRole("button", { name: /Website sales/ }))
    await expect(whatsapp).toHaveAttribute("aria-pressed", "false")
    await expect(send).not.toHaveAttribute("aria-disabled")
    await userEvent.click(send)
    await expect(args.onSubmit).toHaveBeenCalledWith({
      goal: { choices: ["sales"] },
    })
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }))
    await expect(args.onCancel).toHaveBeenCalledOnce()
    blurActive()
  },
}

/* Multiple choice: the box is square and each key turns its option on or off. */
export const MultipleChoice: Story = {
  name: "Multiple choice",
  args: {
    questions: [
      {
        id: "placements",
        prompt: "Which placements should the ad appear in?",
        kind: "multiple",
        options: [
          { value: "feed-ig", label: "Instagram feed" },
          { value: "stories", label: "Stories" },
          { value: "reels", label: "Reels" },
          { value: "feed-fb", label: "Facebook feed" },
        ],
      },
    ],
    defaultValue: { placements: { choices: ["feed-ig", "stories"] } },
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText("Choose as many as you like")).toBeVisible()
    canvas.getByRole("button", { name: "Cancel" }).focus()
    await userEvent.keyboard("3")
    await expect(canvas.getByRole("button", { name: /Reels/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    )
    await userEvent.keyboard("1")
    await expect(
      canvas.getByRole("button", { name: /Instagram feed/ }),
    ).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(canvas.getByRole("button", { name: "Answer" }))
    await expect(args.onSubmit).toHaveBeenCalledWith({
      placements: { choices: ["stories", "reels"] },
    })
    await userEvent.keyboard("13")
    await expect(
      canvas.getByRole("button", { name: /Instagram feed/ }),
    ).toHaveAttribute("aria-pressed", "true")
    await expect(canvas.getByRole("button", { name: /Reels/ })).toHaveAttribute(
      "aria-pressed",
      "false",
    )
    blurActive()
  },
}

/* The description sits below the label, inside the same button. */
export const WithDescription: Story = {
  name: "Option with description",
  args: { questions: [{ ...goalWithDescriptions, other: undefined }] },
  play: async ({ canvas }) => {
    const option = canvas.getByRole("button", { name: /Website sales/ })
    await expect(option).toHaveTextContent(
      "Optimizes for purchases in Lumi's online store",
    )
    await userEvent.click(option)
    await expect(option).toHaveAttribute("aria-pressed", "true")
  },
}

const otherText = "Sign-ups for the Holiday Kit presale VIP list"

/* "Other…" opens the free text with focus on it; Enter answers with the text. */
export const OtherWithText: Story = {
  name: "'Other…' with free text",
  args: {
    questions: [{ ...goal, other: { inputLabel: "Other goal" } }],
    onDictate: fn(),
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.queryByRole("textbox")).toBeNull()
    canvas.getByRole("button", { name: "Cancel" }).focus()
    await userEvent.keyboard("4")
    const field = await canvas.findByRole("textbox", { name: "Other goal" })
    await waitFor(() => expect(field).toHaveFocus())
    await expect(
      canvas.getByRole("button", { name: "Answer" }),
    ).toHaveAttribute("aria-disabled", "true")
    await userEvent.type(field, `${otherText} 2`)
    await expect(field).toHaveValue(`${otherText} 2`)
    await expect(
      canvas.getByRole("button", { name: /WhatsApp messages/ }),
    ).toHaveAttribute("aria-pressed", "false")
    await expect(canvas.getByRole("button", { name: /Other/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    )
    await userEvent.type(field, "{Backspace}{Backspace}")
    await userEvent.click(
      canvas.getByRole("button", { name: "Dictate answer" }),
    )
    await expect(args.onDictate).toHaveBeenCalledWith("goal")
    field.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onSubmit).toHaveBeenCalledWith({
      goal: { choices: ["__other"], other: otherText },
    })
    blurActive()
  },
}

/* Without `onCancel`, the banner doesn't show a Cancel that would do nothing. */
export const WithoutCancel: Story = {
  name: "Without Cancel",
  args: { onCancel: undefined },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("button", { name: "Answer" })).toBeVisible()
    await expect(canvas.queryByRole("button", { name: "Cancel" })).toBeNull()
  },
}

/* Text only, optional: Answer is on even when blank; Shift+Enter breaks the line and Enter answers. */
export const TextOnly: Story = {
  name: "Free text only",
  args: {
    questions: [
      {
        id: "avoid",
        prompt: "Any audience the campaign should avoid?",
        kind: "text",
        required: false,
      },
    ],
    onDictate: fn(),
  },
  play: async ({ canvas, args }) => {
    await expect(canvas.getByText("Optional")).toBeVisible()
    const send = canvas.getByRole("button", { name: "Answer" })
    await expect(send).not.toHaveAttribute("aria-disabled")
    const field = canvas.getByRole("textbox", { name: "Your answer" })
    await expect(field).toHaveAttribute("placeholder", "Write your answer…")
    await userEvent.type(
      field,
      "People who already bought the kit{Shift>}{Enter}{/Shift}in November{Enter}",
    )
    await expect(args.onSubmit).toHaveBeenCalledWith({
      avoid: { text: "People who already bought the kit\nin November" },
    })
    await userEvent.clear(field)
    blurActive()
  },
}

/* The error shows below the field, linked by aria-describedby; once fixed, Answer turns on. */
export const Fields: Story = {
  name: "Fields (date, amount, number)",
  args: {
    questions: [
      {
        id: "details",
        prompt: "Budget details",
        kind: "fields",
        fields: [
          {
            ...dailyBudget,
            label: "Daily budget",
            description: undefined,
          },
          {
            ...endDate,
            label: "Until when?",
            description: "mm/dd/yyyy",
          },
          {
            id: "creatives",
            label: "Creatives per ad set",
            type: "number",
            min: 1,
            max: 6,
            description: "From 1 to 6",
          },
        ],
      },
    ],
    defaultValue: {
      details: {
        fields: { daily: "4.00", end: "2026-12-24", creatives: "3" },
      },
    },
  },
  play: async ({ canvas, args }) => {
    const money = canvas.getByRole("textbox", { name: "Daily budget" })
    await expect(money).toHaveAttribute("aria-invalid", "true")
    const error = canvas.getByText("Meta Ads requires at least $6.00 a day")
    await expect(money.getAttribute("aria-describedby")).toContain(error.id)
    const send = canvas.getByRole("button", { name: "Answer" })
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await userEvent.clear(money)
    await userEvent.type(money, "12")
    await userEvent.tab()
    await expect(money).toHaveValue("12.00")
    await expect(money).not.toHaveAttribute("aria-invalid")

    const count = canvas.getByRole("textbox", {
      name: "Creatives per ad set",
    })
    await userEvent.clear(count)
    await userEvent.type(count, "9")
    await expect(canvas.getByText("Use at most 6")).toBeVisible()
    await userEvent.clear(count)
    await userEvent.type(count, "3")

    const date = canvas.getByRole("textbox", { name: "Until when?" })
    await expect(date).toHaveValue("12/24/2026")
    await expect(date).toHaveAccessibleDescription(/mm\/dd\/yyyy/)
    await userEvent.clear(date)
    await userEvent.type(date, "12/20/2026")
    await userEvent.tab()
    await expect(date).toHaveValue("12/20/2026")
    await userEvent.click(
      canvas.getByRole("button", { name: "Open calendar: Until when?" }),
    )
    const day = await within(document.body).findByRole("gridcell", {
      name: /December 22/,
    })
    await userEvent.click(day)
    await waitFor(() => expect(date).toHaveValue("12/22/2026"))

    await userEvent.clear(money)
    await userEvent.type(money, "1200{Enter}")
    await expect(args.onSubmit).toHaveBeenCalledWith({
      details: {
        fields: { daily: "1,200.00", end: "2026-12-22", creatives: "3" },
      },
    })
    await userEvent.clear(money)
    await userEvent.type(money, "4")
    money.blur()
    await waitFor(() => expect(money).toHaveValue("4.00"))
    await expect(money).toHaveAttribute("aria-invalid", "true")
  },
}

/* Tabs: the counter shows where the person is, and Next only turns on with a choice. */
export const Tabs: Story = {
  name: "Several questions in tabs",
  args: {
    questions: [goalWithDescriptions, budget, deadline],
    summary: "Holiday campaign briefing",
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("region", { name: "3 questions" }),
    ).toBeVisible()
    await expect(canvas.getByText("1 of 3")).toBeVisible()
    const tabs = within(canvas.getByRole("group", { name: "Questions" }))
    const first = tabs.getByRole("button", { name: "Goal" })
    await expect(first).toHaveAttribute("aria-pressed", "true")
    await expect(first).toHaveAttribute("title", goal.prompt)
    const last = tabs.getByRole("button", { name: "Deadline" })
    await expect(last).toHaveAttribute("aria-pressed", "false")
    await expect(last).toHaveAttribute("title", deadline.prompt)
    const next = canvas.getByRole("button", { name: "Next" })
    await expect(next).toHaveAttribute("aria-disabled", "true")
    await expect(canvas.queryByRole("button", { name: "Back" })).toBeNull()
    canvas.getByRole("button", { name: "Goal" }).focus()
    await userEvent.keyboard("1")
    await expect(
      canvas.getByRole("button", { name: /Website sales/ }),
    ).toHaveAttribute("aria-pressed", "true")
    await expect(next).not.toHaveAttribute("aria-disabled")
    blurActive()
  },
}

/* Skipping through the tab doesn't send: Answer says what is missing. An answered one is struck through and the screen reader hears it. */
export const TabsFlow: Story = {
  name: "Tabs: answer everything and send",
  args: {
    questions: [goalWithDescriptions, budget, deadline],
    summary: "Holiday campaign briefing",
    defaultValue: { deadline: { fields: { end: "2026-12-24" } } },
  },
  play: async ({ canvas, args }) => {
    const deadline = canvas.getByRole("button", { name: "Deadline" })
    await userEvent.click(deadline)
    await expect(deadline).toHaveFocus()
    await expect(canvas.getByText("3 of 3")).toBeVisible()
    const send = canvas.getByRole("button", { name: "Answer" })
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await expect(send).toHaveAttribute("title", "Still to answer: Goal, Budget")
    await expect(send).toHaveAccessibleDescription(
      "Still to answer: Goal, Budget",
    )
    send.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onSubmit).not.toHaveBeenCalled()

    await userEvent.click(canvas.getByRole("button", { name: "Goal" }))
    await userEvent.keyboard("3")
    await userEvent.click(canvas.getByRole("button", { name: "Next" }))
    await expect(canvas.getByText("2 of 3")).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: /^Goal\s*, answered$/ }),
    ).toHaveAttribute("data-done")
    const money = canvas.getByRole("textbox", {
      name: /Daily budget, in dollars$/,
    })
    await waitFor(() => expect(money).toHaveFocus())
    await userEvent.click(canvas.getByRole("button", { name: "Back" }))
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: /reach/i })).toHaveFocus(),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Next" }))
    await userEvent.type(
      canvas.getByRole("textbox", { name: /Daily budget, in dollars$/ }),
      "1200{Enter}",
    )
    await expect(canvas.getByText("3 of 3")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Answer" }))
    await expect(args.onSubmit).toHaveBeenCalledWith({
      goal: { choices: ["reach"] },
      budget: { fields: { daily: "1,200.00" } },
      deadline: { fields: { end: "2026-12-24" } },
    })
  },
}

const pick = (id: string, title: string, prompt: string) => ({
  id,
  title,
  prompt,
  options: [
    { value: "a", label: "Yes" },
    { value: "b", label: "No" },
  ],
})

/* Six tabs in a narrow card: the strip scrolls sideways, fades only where a tab is hidden and the chosen tab comes into view. */
export const TabsOverflow: Story = {
  name: "Tabs that don't fit",
  args: {
    questions: [
      goal,
      budget,
      deadline,
      pick("audience", "Audience", "Should it target past buyers?"),
      pick("creatives", "Creatives", "Use the Holiday Kit videos?"),
      pick("captions", "Tone of the captions", "Keep the warm tone?"),
    ],
    summary: "Holiday campaign briefing",
  },
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const strip = canvasElement.querySelector(
      "[data-slot=choice-question-tabs]",
    ) as HTMLElement
    await expect(strip.scrollWidth).toBeGreaterThan(strip.clientWidth)
    await waitFor(() => expect(strip).toHaveAttribute("data-fade-end"))
    await expect(strip).not.toHaveAttribute("data-fade-start")
    await expect(getComputedStyle(strip).maskImage).toContain("gradient")

    const last = canvas.getByRole("button", { name: "Tone of the captions" })
    await userEvent.click(last)
    await expect(last).toHaveAttribute("aria-pressed", "true")
    await expect(canvas.getByText("6 of 6")).toBeVisible()
    await waitFor(() => expect(strip).toHaveAttribute("data-fade-start"))
    await expect(strip).not.toHaveAttribute("data-fade-end")
    await expect(last.getBoundingClientRect().right).toBeLessThanOrEqual(
      strip.getBoundingClientRect().right,
    )
    blurActive()
  },
}

/* Required with no choice: Answer stays in the Tab order, but off and with the reason. */
export const RequiredEmpty: Story = {
  name: "Required, unanswered",
  args: { questions: [tone] },
  play: async ({ canvas, args }) => {
    const send = canvas.getByRole("button", { name: "Answer" })
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await expect(send).toHaveAttribute("title", "Pick an option to answer")
    await expect(send).toHaveAccessibleDescription("Pick an option to answer")
    send.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onSubmit).not.toHaveBeenCalled()
    blurActive()
  },
}

/* Sending: everything turns off and the spinner is on Answer; neither the keys nor Enter answer again. */
export const Sending: Story = {
  name: "Sending",
  args: {
    questions: [tone],
    status: "sending",
    defaultValue: { tone: { choices: ["playful"] } },
  },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("region", { name: "Question" }),
    ).toHaveAttribute("aria-busy", "true")
    const option = canvas.getByRole("button", { name: /Playful/ })
    await expect(option).toBeDisabled()
    const send = canvas.getByRole("button", { name: "Answer" })
    await expect(send).toHaveAttribute("data-busy")
    send.focus()
    await userEvent.keyboard("1")
    await userEvent.keyboard("{Enter}")
    await expect(send).toHaveFocus()
    await expect(option).toHaveAttribute("aria-pressed", "true")
    await expect(
      canvas.getByRole("button", { name: /Friendly and warm/ }),
    ).toHaveAttribute("aria-pressed", "false")
    await expect(args.onSubmit).not.toHaveBeenCalled()
    blurActive()
  },
}

/* Collapsed, the started answer is still there: the app kept the draft. */
export const DraftSaved: Story = {
  name: "Draft saved",
  args: {
    questions: [goalWithDescriptions, budget, deadline],
    summary: "Holiday campaign briefing",
    defaultOpen: false,
    draftSaved: true,
    defaultValue: { goal: { choices: ["sales"] } },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Draft saved, 1 of 3")).toBeVisible()
    const toggle = canvas.getByRole("button", { name: /3 questions/ })
    await expect(toggle).toHaveTextContent(
      "3 questions · Holiday campaign briefing",
    )
    await userEvent.click(toggle)
    await expect(
      canvas.getByRole("button", { name: /Website sales/ }),
    ).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(canvas.getByRole("button", { name: "Hide details" }))
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    blurActive()
  },
}

function ShrinkingDemo(args: ChoiceQuestionProps) {
  const [questions, setQuestions] = React.useState(args.questions)
  return (
    <>
      <button
        type="button"
        className="mb-2 rounded-md px-2 py-1 text-sm text-muted-foreground ring-1 ring-border"
        onClick={() => setQuestions((list) => list.slice(0, 1))}
      >
        Only the first one
      </button>
      <ChoiceQuestion {...args} questions={questions} />
    </>
  )
}

/* A list that shrinks with the last tab open doesn't break: the question becomes the last one left. */
export const QuestionsShrink: Story = {
  name: "Questions that shrink",
  args: { questions: [goal, budget, deadline], defaultIndex: 2 },
  render: (args) => <ShrinkingDemo {...args} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("3 of 3")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Only the first one" }),
    )
    await expect(canvas.getByRole("group", { name: goal.prompt })).toBeVisible()
    await expect(canvas.getByRole("button", { name: "Answer" })).toBeVisible()
  },
}

function RegrowDemo(args: ChoiceQuestionProps) {
  const [questions, setQuestions] = React.useState(args.questions)
  const control =
    "rounded-md px-2 py-1 text-sm text-muted-foreground ring-1 ring-border"
  return (
    <>
      <div className="mb-2 flex gap-2">
        <button
          type="button"
          className={control}
          onClick={() => setQuestions((list) => list.slice(0, -1))}
        >
          Remove the last one
        </button>
        <button
          type="button"
          className={control}
          onClick={() => setQuestions((list) => [...list, tone])}
        >
          Add the tone one
        </button>
      </div>
      <ChoiceQuestion {...args} questions={questions} />
    </>
  )
}

/* A new question in place of a removed one doesn't inherit the check mark: even answered in the draft, its tab is only struck through once opened. */
export const QuestionsRegrow: Story = {
  name: "New question in place of a removed one",
  args: {
    questions: [goal, budget, deadline],
    defaultIndex: 2,
    defaultValue: { tone: { choices: ["playful"] } },
  },
  render: (args) => <RegrowDemo {...args} />,
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Goal" }))
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove the last one" }),
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Add the tone one" }),
    )
    const added = canvas.getByRole("button", { name: /^Question 3/ })
    await expect(added).toHaveAccessibleName("Question 3")
    await expect(added).not.toHaveAttribute("data-done")
    await userEvent.click(added)
    await userEvent.click(canvas.getByRole("button", { name: "Goal" }))
    await expect(added).toHaveAttribute("data-done", "true")
    blurActive()
  },
}

function DropDemo({ drop, ...args }: ChoiceQuestionProps & { drop: string }) {
  const [questions, setQuestions] = React.useState(args.questions)
  return (
    <>
      <button
        type="button"
        className="mb-2 rounded-md px-2 py-1 text-sm text-muted-foreground ring-1 ring-border"
        onClick={() =>
          setQuestions((list) => list.filter((item) => item.id !== drop))
        }
      >
        Remove a question
      </button>
      <ChoiceQuestion {...args} questions={questions} />
    </>
  )
}

/* Tab and check mark follow the id: without the first, the person stays on Budget, and Deadline, never opened, isn't struck through. */
export const QuestionsDropFirst: Story = {
  name: "Question removed from the start",
  args: {
    questions: [goal, budget, deadline, tone],
    defaultIndex: 1,
    defaultValue: {
      goal: { choices: ["sales"] },
      deadline: { fields: { end: "2026-12-24" } },
      tone: { choices: ["playful"] },
    },
  },
  render: (args) => <DropDemo {...args} drop={goal.id} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByText("2 of 4")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove a question" }),
    )
    const tabs = within(canvas.getByRole("group", { name: "Questions" }))
    const current = tabs.getByRole("button", { name: "Budget" })
    await expect(current).toHaveAttribute("aria-pressed", "true")
    await expect(canvas.getByText("1 of 3")).toBeVisible()
    await userEvent.click(current)
    await expect(
      tabs.getByRole("button", { name: "Deadline" }),
    ).not.toHaveAttribute("data-done")
    await expect(
      tabs.getByRole("button", { name: "Question 3" }),
    ).not.toHaveAttribute("data-done")
    blurActive()
  },
}

/* Without the current question, the next takes its place and was seen: back on Goal, the answered Deadline is struck through; the tone one isn't. */
export const QuestionsDropCurrent: Story = {
  name: "Current question removed",
  args: {
    questions: [goal, budget, deadline, tone],
    defaultIndex: 1,
    defaultValue: {
      deadline: { fields: { end: "2026-12-24" } },
      tone: { choices: ["playful"] },
    },
  },
  render: (args) => <DropDemo {...args} drop={budget.id} />,
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Remove a question" }),
    )
    const tabs = within(canvas.getByRole("group", { name: "Questions" }))
    await expect(
      tabs.getByRole("button", { name: "Deadline" }),
    ).toHaveAttribute("aria-pressed", "true")
    await expect(canvas.getByText("2 of 3")).toBeVisible()
    await userEvent.click(tabs.getByRole("button", { name: "Goal" }))
    const deadline = tabs.getByRole("button", { name: /^Deadline/ })
    await expect(deadline).toHaveAttribute("data-done", "true")
    await expect(deadline).toHaveAccessibleName(/answered$/)
    await expect(
      tabs.getByRole("button", { name: "Question 3" }),
    ).not.toHaveAttribute("data-done")
    blurActive()
  },
}

/* An empty list (the briefing loading, the last question answered) doesn't break: nothing shows. */
export const NoQuestions: Story = {
  name: "No questions",
  args: { questions: [] },
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector(
        "[data-slot=choice-question], [data-request=choice-question]",
      ),
    ).toBeNull()
  },
}

/* Compact, without the banner: the sending error shows below the question and the screen reader hears it. */
export const CompactError: Story = {
  name: "Compact, with a sending error",
  args: {
    density: "compact",
    questions: [tone],
    defaultValue: { tone: { choices: ["playful"] } },
    error: "Couldn't send the answer. Try again.",
  },
  play: async ({ canvas, canvasElement }) => {
    const error = canvas.getByText("Couldn't send the answer. Try again.")
    await expect(error).toBeVisible()
    await expect(error.parentElement).toHaveAttribute("aria-live", "polite")
    await expect(
      canvasElement.querySelector("[data-density=compact]"),
    ).toContainElement(error)
  },
}

/* Two taps in the same tick (a screen reader, an automation): the second doesn't erase the first. */
export const SameTick: Story = {
  name: "Two taps at the same instant",
  args: {
    questions: [
      {
        id: "placements",
        prompt: "Which placements should the ad appear in?",
        kind: "multiple",
        options: [
          { value: "feed-ig", label: "Instagram feed" },
          { value: "stories", label: "Stories" },
          { value: "reels", label: "Reels" },
        ],
      },
    ],
  },
  play: async ({ canvas, args }) => {
    const feed = canvas.getByRole("button", { name: /Instagram feed/ })
    const reels = canvas.getByRole("button", { name: /Reels/ })
    feed.click()
    reels.click()
    await waitFor(() => expect(reels).toHaveAttribute("aria-pressed", "true"))
    await expect(feed).toHaveAttribute("aria-pressed", "true")
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      placements: { choices: ["feed-ig", "reels"] },
    })
    blurActive()
  },
}

/* The amount follows en-US: a sign or a decimal comma gives an error and blur keeps it, instead of turning into 50.00 and 15. */
export const FieldsFormat: Story = {
  name: "Fields reject a sign and a decimal comma",
  args: {
    questions: [
      {
        id: "budget",
        prompt: "Budget and creatives",
        kind: "fields",
        fields: [
          { id: "daily", label: "Daily budget", type: "money", min: 6 },
          {
            id: "creatives",
            label: "Creatives per ad set",
            type: "number",
            min: 1,
            max: 20,
          },
        ],
      },
    ],
  },
  play: async ({ canvas, args }) => {
    const money = canvas.getByRole("textbox", { name: "Daily budget" })
    const count = canvas.getByRole("textbox", {
      name: "Creatives per ad set",
    })
    const send = canvas.getByRole("button", { name: "Answer" })
    await userEvent.type(money, "-50")
    await userEvent.tab()
    await expect(money).toHaveValue("-50")
    await expect(money).toHaveAttribute("aria-invalid", "true")
    await expect(
      canvas.getByText("Use numbers only, such as 1,200.00"),
    ).toBeVisible()
    await userEvent.type(count, "1,5")
    await userEvent.tab()
    await expect(count).toHaveValue("1,5")
    await expect(count).toHaveAttribute("aria-invalid", "true")
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await userEvent.clear(money)
    await userEvent.type(money, "1,200.5")
    await userEvent.clear(count)
    await userEvent.type(count, "3{Enter}")
    await expect(args.onSubmit).toHaveBeenCalledWith({
      budget: { fields: { daily: "1,200.50", creatives: "3" } },
    })
    blurActive()
  },
}

/* The Enter that closes the IME composition (Japanese, Chinese, Korean) stays in the text; the next one answers. */
export const ImeEnter: Story = {
  name: "IME Enter doesn't answer",
  args: {
    questions: [
      {
        id: "avoid",
        prompt: "Any audience the campaign should avoid?",
        kind: "text",
      },
    ],
  },
  play: async ({ canvas, args }) => {
    const field = canvas.getByRole("textbox", { name: "Your answer" })
    await userEvent.type(field, "東京")
    fireEvent.keyDown(field, { key: "Enter", isComposing: true })
    await expect(args.onSubmit).not.toHaveBeenCalled()
    fireEvent.keyDown(field, { key: "Enter" })
    await expect(args.onSubmit).toHaveBeenCalledWith({
      avoid: { text: "東京" },
    })
    blurActive()
  },
}

/* A request that comes back with the conversation passes `announce={false}` and is not read again. */
export const Restored: Story = {
  name: "Restored with the conversation",
  args: { announce: false },
  play: async ({ canvas }) => {
    const banner = canvas.getByRole("region", { name: "Question" })
    await new Promise((resolve) => window.setTimeout(resolve, 400))
    await expect(
      banner.querySelector("[data-slot=request-banner-announcer]")?.textContent,
    ).toBe("")
  },
}
