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
    id: "verba",
    name: "Controle de verba",
    hue: "nebulosa",
    activity: "conferindo a reserva de dezembro",
  },
  {
    id: "pauta",
    name: "Pesquisa de pauta",
    hue: "saturno",
    activity: "buscando tendências de presentes de beleza",
  },
]

const QUESTIONS: AgentQuestion[] = [
  {
    id: "reserva",
    agentId: "verba",
    text: "Posso usar a reserva de dezembro (R$ 2.000)?",
  },
  {
    id: "vogue",
    agentId: "pauta",
    text: "Posso citar a matéria da Vogue sobre presentes de beleza?",
  },
  {
    id: "cpa",
    agentId: "verba",
    text: "Pauso o Alcance amplo se o CPA passar de R$ 60?",
  },
]

const OPTIONS: Record<string, string[]> = {
  reserva: [
    "Sim, pode usar",
    "Só metade (R$ 1.000)",
    "Não, mantenha a reserva",
  ],
  vogue: [
    "Pode citar com o link",
    "Só como inspiração",
    "Não use essa matéria",
  ],
  cpa: ["Pode pausar", "Só me avise", "Não pause"],
}

/* A pergunta com opções do kit, na densidade compacta: o texto da pergunta já está no cabeçalho do bloco. */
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
  title: "AI Chat/Pedidos/Agentes ativos",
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

/* Recolhido e sem pergunta: o rótulo brilha e o clique mostra quem faz o quê. */
export const Working: Story = {
  name: "Agentes trabalhando",
  play: async ({ args, canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("region", { name: "2 agentes trabalhando" }),
    ).toBeVisible()
    const button = trigger(canvasElement)
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await expect(
      canvasElement.querySelector("[data-slot=shine-text]"),
    ).toHaveAttribute("data-active", "true")

    await userEvent.click(button)
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true)
    await waitFor(() =>
      expect(
        canvas.getByText("conferindo a reserva de dezembro"),
      ).toBeVisible(),
    )
    await userEvent.click(button)
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    await waitFor(() =>
      expect(canvas.queryByText("conferindo a reserva de dezembro")).toBeNull(),
    )
    button.blur()
  },
}

/* A pergunta chega depois: o cartão abre sozinho e o leitor de tela ouve quem pergunta. */
export const NeedsYou: Story = {
  name: "Um agente precisa de você",
  render: (args) => <Arrival {...args} />,
  play: async ({ args, canvas, canvasElement }) => {
    await waitFor(() =>
      expect(
        canvas.getByRole("region", {
          name: "2 agentes trabalhando, 1 precisa de você",
        }),
      ).toBeVisible(),
    )
    await expect(args.onOpenChange).toHaveBeenCalledWith(true)
    await expect(trigger(canvasElement)).toHaveAttribute(
      "aria-expanded",
      "true",
    )
    await expect(trigger(canvasElement)).toHaveTextContent(
      "Controle de verba: Posso usar a reserva de dezembro (R$ 2.000)?",
    )
    await expect(announcer(canvasElement)).toHaveTextContent(
      "Controle de verba precisa de você.",
    )
    const row = await canvas.findByRole("button", {
      name: /Controle de verba.*Responder/,
    })
    await waitFor(() => expect(row).toBeVisible())
    await expect(row.querySelector("span")?.className).toContain(
      "group-hover/row:underline",
    )
  },
}

/* Fechado com a pergunta no cabeçalho; Enter abre e fecha pelo teclado. */
export const Collapsed: Story = {
  name: "Recolhido",
  args: { questions: QUESTIONS.slice(0, 1), defaultOpen: false },
  play: async ({ canvas, canvasElement }) => {
    const button = trigger(canvasElement)
    await expect(button).toHaveAccessibleName(
      "Controle de verba: Posso usar a reserva de dezembro (R$ 2.000)?",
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

/* O app fecha o cartão por um atalho com o foco numa linha: o foco volta ao cabeçalho, não cai no body. */
export const ClosedByApp: Story = {
  name: "Fechado pelo app com o foco dentro",
  args: { questions: QUESTIONS.slice(0, 1) },
  render: (args) => <ClosedByShortcut {...args} />,
  play: async ({ canvas, canvasElement }) => {
    const row = await canvas.findByRole("button", {
      name: /Controle de verba.*Responder/,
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
  name: "Lista aberta",
  args: { defaultOpen: true },
  play: async ({ canvas }) => {
    const rows = canvas.getAllByRole("listitem")
    await expect(rows).toHaveLength(2)
    await expect(rows[1]).toHaveTextContent(
      "Pesquisa de pauta buscando tendências de presentes de beleza",
    )
    await expect(canvas.queryByRole("button", { name: /Responder/ })).toBeNull()
  },
}

/* As setas passam entre as perguntas; Esc volta à lista com o foco na linha de quem perguntou. */
export const QuestionOpen: Story = {
  name: "Pergunta aberta (1 de 3)",
  args: { questions: QUESTIONS, defaultQuestion: "reserva" },
  play: async ({ args, canvas }) => {
    const group = () =>
      canvas.getByRole("group", { name: /Controle de verba|Pesquisa de pauta/ })
    await expect(canvas.getByText("1 de 3")).toBeVisible()
    await expect(group()).toHaveAccessibleName(
      "Controle de verba: Posso usar a reserva de dezembro (R$ 2.000)?",
    )
    const previous = canvas.getByRole("button", { name: "Pergunta anterior" })
    await expect(previous).toHaveAttribute("aria-disabled", "true")

    await userEvent.click(
      canvas.getByRole("button", { name: "Próxima pergunta" }),
    )
    await expect(canvas.getByText("2 de 3")).toBeVisible()
    await expect(args.onQuestionChange).toHaveBeenLastCalledWith("vogue")
    await expect(group()).toHaveAccessibleName(
      "Pesquisa de pauta: Posso citar a matéria da Vogue sobre presentes de beleza?",
    )
    await userEvent.click(previous)
    await expect(canvas.getByText("1 de 3")).toBeVisible()

    await userEvent.keyboard("{Escape}")
    const row = await canvas.findByRole("button", {
      name: /Controle de verba.*Responder/,
    })
    await waitFor(() => expect(row).toHaveFocus())
    await expect(args.onQuestionChange).toHaveBeenLastCalledWith(null)

    await userEvent.click(row)
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Agentes trabalhando" }),
      ).toHaveFocus(),
    )
    await expect(canvas.getByText("1 de 3")).toBeVisible()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Respondida, a pergunta sai: a próxima abre no lugar e o foco vai para a primeira opção. */
export const Answered: Story = {
  name: "Resposta enviada (a próxima abre)",
  args: { defaultQuestion: "reserva" },
  render: (args) => <Answering {...args} />,
  play: async ({ canvas, canvasElement }) => {
    const option = canvas.getByRole("button", { name: /Sim, pode usar/ })
    await expect(getComputedStyle(option).fontSize).toBe("13px")
    await userEvent.click(option)
    await expect(option).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(canvas.getByRole("button", { name: "Responder" }))
    await expect(announcer(canvasElement)).toHaveTextContent(
      "Resposta enviada para Controle de verba.",
    )
    await expect(canvas.getByText("1 de 2")).toBeVisible()
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: /Pode citar com o link/ }),
      ).toHaveFocus(),
    )
    await expect(
      canvas.getByRole("region", {
        name: "2 agentes trabalhando, 2 perguntas para você",
      }),
    ).toBeVisible()
  },
}
