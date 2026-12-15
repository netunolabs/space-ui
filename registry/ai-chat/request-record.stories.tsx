import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test"

import { formatCurrency } from "./chat-format"
import { ApprovalRecord, QuestionRecord } from "./request-record"

const meta = {
  title: "AI Chat/Pedidos/Registro do pedido",
  component: ApprovalRecord,
  tags: ["autodocs"],
  args: { status: "waiting", action: "publicar no Instagram" },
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

/* O título inteiro vai no `title`: a linha corta, o texto não se perde. */
export const WaitingApproval: Story = {
  name: "Aguardando aprovação (brilho)",
  play: async ({ canvas, canvasElement }) => {
    const title = canvas.getByTitle(
      "Aguardando aprovação para publicar no Instagram",
    )
    await expect(title).toHaveTextContent(
      "Aguardando aprovação para publicar no Instagram",
    )
    await expect(shine(canvasElement)).toHaveAttribute("data-active", "true")
    await expect(canvas.queryByRole("button")).toBeNull()
  },
}

/* Terminado, apaga como qualquer linha de trabalho: sem brilho, na tinta mais fraca. */
export const Approved: Story = {
  name: "Aprovado",
  args: { status: "approved" },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByTitle("Aprovado por você: publicar no Instagram"),
    ).toBeVisible()
    await expect(shine(canvasElement)).not.toHaveAttribute("data-active")
    await expect(
      canvasElement.querySelector("[data-slot=work-row-header]"),
    ).toHaveAttribute("data-tone", "finished")
  },
}

export const ApprovedSession: Story = {
  name: "Aprovado nesta conversa",
  args: { status: "approved-session", action: "responder comentários" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByTitle("Aprovado nesta conversa: responder comentários"),
    ).toBeVisible()
  },
}

export const Rejected: Story = {
  name: "Recusado",
  args: { status: "rejected" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByTitle("Recusado: publicar no Instagram"),
    ).toBeVisible()
  },
}

export const Stopped: Story = {
  name: "Interrompido",
  args: { status: "stopped", reason: "sessão expirou" },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByTitle("Interrompido: publicar no Instagram (sessão expirou)"),
    ).toBeVisible()
  },
}

export const WaitingAnswer: Story = {
  name: "Aguardando resposta",
  render: () => (
    <QuestionRecord status="waiting" question="Qual o objetivo da campanha?" />
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByTitle("Aguardando resposta: Qual o objetivo da campanha?"),
    ).toBeVisible()
    await expect(shine(canvasElement)).toHaveAttribute("data-active", "true")
    await expect(
      canvasElement.querySelector(".tabler-icon-help-circle"),
    ).not.toBeNull()
  },
}

const onOpenChange = fn()

/* A linha respondida é um botão de abrir: clique ou Enter mostram a pergunta inteira e a resposta. */
export const Answered: Story = {
  name: "Respondida (expansível)",
  beforeEach: () => {
    onOpenChange.mockClear()
  },
  render: () => (
    <QuestionRecord
      status="answered"
      question="Qual o objetivo da campanha?"
      answers={[
        {
          question: "Qual o objetivo da campanha de Natal?",
          answer: "Vendas no site",
        },
      ]}
      onOpenChange={onOpenChange}
    />
  ),
  play: async ({ canvas }) => {
    const row = canvas.getByRole("button", {
      name: "Respondeu: Qual o objetivo da campanha? · Vendas no site",
    })
    await expect(row.closest("[data-status]")).toHaveAttribute(
      "data-slot",
      "question-record",
    )
    await expect(row).toHaveAttribute("aria-expanded", "false")
    await expect(
      canvas.queryByText("Qual o objetivo da campanha de Natal?"),
    ).toBeNull()
    await userEvent.click(row)
    await expect(row).toHaveAttribute("aria-expanded", "true")
    await waitFor(() =>
      expect(
        canvas.getByText("Qual o objetivo da campanha de Natal?"),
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

/* Várias perguntas: a linha resume, e o corpo junta as escolhas com vírgula. */
export const AnsweredMany: Story = {
  name: "Respondida, aberta (várias perguntas)",
  render: () => (
    <QuestionRecord
      status="answered"
      summary="4 perguntas do briefing"
      defaultOpen
      answers={[
        {
          question: "Qual o objetivo da campanha de Natal?",
          answer: "Vendas no site",
        },
        {
          question: "Qual o orçamento diário?",
          answer: formatCurrency(1200),
        },
        {
          question: "Em quais posicionamentos o anúncio aparece?",
          answer: ["Feed do Instagram", "Stories"],
        },
        { question: "Algum público que a campanha deve evitar?" },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    const row = canvas.getByRole("button", {
      name: "Respondeu 4 perguntas do briefing",
    })
    await expect(row).toHaveAttribute("aria-expanded", "true")
    const panel = within(
      canvas.getByText("Qual o orçamento diário?").closest("div")
        ?.parentElement as HTMLElement,
    )
    await expect(panel.getByText("R$ 1.200,00")).toBeVisible()
    await expect(panel.getByText("Feed do Instagram, Stories")).toBeVisible()
    await expect(panel.getByText("Sem resposta")).toHaveClass(
      "text-faint-foreground",
    )
  },
}

type ConsoleSpy = { mock: { calls: unknown[][] }; mockRestore: () => void }

let consoleError: ConsoleSpy | undefined

/* Duas perguntas com o mesmo texto aparecem as duas, sem chave repetida para o React. */
export const AnsweredRepeated: Story = {
  name: "Respondida, com perguntas repetidas",
  beforeEach: () => {
    consoleError = spyOn(console, "error")
    return () => consoleError?.mockRestore()
  },
  render: () => (
    <QuestionRecord
      status="answered"
      summary="2 perguntas do briefing"
      defaultOpen
      answers={[
        { question: "Qual o público da campanha?", answer: "Mães de 25 a 44" },
        { question: "Qual o público da campanha?", answer: "Quem já comprou" },
      ]}
    />
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getAllByText("Qual o público da campanha?"),
    ).toHaveLength(2)
    await expect(canvas.getByText("Quem já comprou")).toBeVisible()
    const repeated = (consoleError?.mock.calls ?? []).filter(([message]) =>
      String(message).includes("same key"),
    )
    await expect(repeated).toHaveLength(0)
  },
}
