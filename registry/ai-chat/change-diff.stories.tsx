import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconPhoto } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { ChangeDiff } from "./change-diff"
import { formatCurrency, formatDay, formatDayTime } from "./chat-format"

const surface = "rounded-xl p-3 ring-1 ring-border"

const captionVerb = {
  running: "Alterando a legenda do",
  done: "Alterou a legenda do",
  failed: "Alterar a legenda do",
}

const meta = {
  title: "AI Chat/Trabalho/Alteração com antes e depois",
  component: ChangeDiff,
  tags: ["autodocs"],
  args: {
    kind: "text",
    verb: captionVerb,
    object: "Carrossel Kit Natal",
    objectIcon: IconPhoto,
  },
  argTypes: {
    status: {
      control: "select",
      options: ["running", "done", "error", "stopped", "waiting", "refused"],
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={`${parameters.narrow ? "w-[360px]" : "w-[min(784px,calc(100vw-2rem))]"} ${surface}`}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChangeDiff>

export default meta
type Story = StoryObj<typeof meta>

const header = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-header]")

const titleOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=work-row-title]")

const [from, to] = [1200, 1600].map((value) =>
  formatCurrency(value, { cents: false }),
)

const budget = `${from} → ${to}/dia`

const budgetTitle = (verb: string) =>
  `${verb} Campanha Natal 2026, de ${from} para ${to} por dia`

export const Running: Story = {
  name: "Alterando (brilho)",
  render: function Render(args) {
    const [startedAt] = React.useState(() => Date.now() - 16_000)
    return <ChangeDiff {...args} status="running" startedAt={startedAt} />
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvasElement.querySelector("[data-slot=shine-text]"),
    ).toHaveAttribute("data-active")
    const pill = canvasElement.querySelector<HTMLElement>(
      "[data-slot=work-row-pill]",
    )
    await expect(pill?.getBoundingClientRect().height).toBe(20)
    await expect(canvas.getByText("Carrossel Kit Natal")).toBeVisible()
    await expect(canvasElement.querySelector("time")).toHaveTextContent(
      /1[67] s/,
    )
  },
}

/* Os trechos trocados vêm em del e ins com "removido" e "acrescentado" para o leitor de tela. */
export const Done: Story = {
  name: "Alterou, com antes e depois",
  args: {
    status: "done",
    defaultOpen: true,
    tally: (
      <>
        <span className="text-status-success-text">+2</span> hashtags
      </>
    ),
    title: "Alterou a legenda do carrossel Kit Natal, mais 2 hashtags",
    text: {
      before: ["Presente ", { removed: "perfeito para" }, " quem você ama."],
      after: [
        "Presente ",
        { added: "que cuida de" },
        " quem você ama. ",
        { added: "#presentedenatal #lumicosmeticos" },
      ],
    },
  },
  play: async ({ canvas, canvasElement }) => {
    const removed = canvasElement.querySelector("del")
    await expect(removed).toHaveTextContent("removido: perfeito para")
    await expect(removed).toHaveClass("line-through")
    const added = canvasElement.querySelectorAll("ins")
    await expect(added).toHaveLength(2)
    await expect(added[0]).toHaveTextContent("acrescentado: que cuida de")
    await expect(getComputedStyle(added[0]).textDecorationLine).toBe(
      "underline",
    )
    await expect(canvas.getByText("Antes")).toBeVisible()
    await expect(canvas.getByText("Depois")).toBeVisible()
    const button = canvas.getByRole("button", {
      name: /^Alterou a legenda do Carrossel Kit Natal \+2 hashtags/,
    })
    await userEvent.click(button)
    await expect(button).toHaveAttribute("aria-expanded", "false")
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(canvas.getByText("Depois")).toBeVisible())
    button.blur()
  },
}

/* Um número: o antigo riscado, a seta e o novo em peso 500. */
export const NumberChanged: Story = {
  name: "Alterou um número",
  args: {
    kind: "budget",
    verb: "Alterou o orçamento da",
    object: "Campanha Natal 2026",
    objectIcon: undefined,
    status: "done",
    defaultOpen: true,
    tally: budget,
    title: budgetTitle("Alterou o orçamento da"),
    value: {
      label: "Orçamento diário",
      from: formatCurrency(1200),
      to: formatCurrency(1600),
      note: `por dia, a partir de ${formatDay("2026-12-10")}`,
    },
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvasElement.querySelector("s")).toHaveTextContent(
      "antes: R$ 1.200,00",
    )
    await expect(canvasElement.querySelector("b")).toHaveTextContent(
      "depois: R$ 1.600,00",
    )
    await expect(
      canvas.getByText("por dia, a partir de qui, 10 dez"),
    ).toBeVisible()
  },
}

export const Failed: Story = {
  name: "Falhou",
  args: {
    kind: "audience",
    verb: {
      running: "Alterando o público da",
      done: "Alterou o público da",
      failed: "Alterar o público da",
    },
    object: "Campanha Natal 2026",
    objectIcon: undefined,
    status: "error",
    reason:
      "O Meta Ads recusou a idade mínima de 16 anos para cosméticos. O público continua 25 a 44.",
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("falhou")).toHaveClass(
      "text-status-danger-text",
    )
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Alterar o público da Campanha Natal 2026: falhou",
    )
    const button = canvas.getByRole("button")
    await userEvent.click(button)
    await waitFor(() =>
      expect(canvas.getByText(/idade mínima de 16 anos/)).toBeVisible(),
    )
    await userEvent.click(button)
    button.blur()
  },
}

/* Proposta ainda sem efeito: força total e a moeda em âmbar, sem brilho. */
export const Waiting: Story = {
  name: "Aguardando aprovação",
  args: {
    kind: "budget",
    verb: "Aguardando aprovação para alterar o orçamento da",
    object: "Campanha Natal 2026",
    objectIcon: undefined,
    status: "waiting",
    tally: budget,
    title: budgetTitle("Aguardando aprovação para alterar o orçamento da"),
    value: {
      label: "Orçamento diário proposto",
      from: formatCurrency(1200),
      to: formatCurrency(1600),
      note: "por dia",
    },
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      budgetTitle("Aguardando aprovação para alterar o orçamento da"),
    )
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "strong")
    await expect(
      canvasElement.querySelector("[data-slot=icon-box]"),
    ).toHaveAttribute("data-tone", "warning")
    await expect(
      canvasElement.querySelector("[data-slot=shine-text][data-active]"),
    ).toBeNull()
    const button = canvas.getByRole("button")
    await userEvent.click(button)
    await waitFor(() =>
      expect(canvas.getByText("Orçamento diário proposto")).toBeVisible(),
    )
    await userEvent.click(button)
    button.blur()
  },
}

export const Refused: Story = {
  name: "Recusada",
  args: {
    kind: "schedule",
    verb: {
      running: "Alterando o horário do",
      done: "Alterou o horário do",
      failed: "Alterar o horário do",
    },
    object: "Reels Kit Natal",
    objectIcon: undefined,
    status: "refused",
    tally: `${formatDayTime("2026-12-10T18:00:00-03:00")} → ${formatDayTime("2026-12-11T12:00:00-03:00")}`,
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(canvas.getByText("recusada")).toHaveAttribute(
      "data-tone",
      "neutral",
    )
    await expect(header(canvasElement)).toHaveAttribute("data-tone", "finished")
    await expect(titleOf(canvasElement)).toHaveAttribute(
      "title",
      "Alterar o horário do Reels Kit Natal, qui, 10 dez, 18:00 → sex, 11 dez, 12:00: recusada",
    )
    await expect(
      canvas.getByText("qui, 10 dez, 18:00 → sex, 11 dez, 12:00"),
    ).toBeVisible()
  },
}

export const Unchanged: Story = {
  name: "Sem diferença",
  args: {
    verb: "Revisou a legenda do",
    object: "Reels Rotina da noite",
    objectIcon: undefined,
    status: "done",
    defaultOpen: true,
    unchanged: "Sem mudança: a legenda já seguia o guia da marca.",
  },
  play: async ({ canvas }) => {
    const note = canvas.getByText(
      "Sem mudança: a legenda já seguia o guia da marca.",
    )
    await expect(note).toHaveClass("bg-surface-recessed")
    await expect(getComputedStyle(note).fontSize).toBe("13px")
  },
}

/* O objeto em azul abre o painel lateral com o detalhe; a linha fica estática, sem botão dentro de botão. */
export const ObjectLink: Story = {
  name: "Objeto que abre o painel",
  args: {
    kind: "audience",
    verb: "Alterou o público do",
    object: "Conjunto Mulheres 25 a 44, SP",
    objectIcon: undefined,
    status: "done",
    duration: 4,
    onObjectClick: fn(),
  },
  play: async ({ args, canvas }) => {
    const object = canvas.getByRole("button")
    await expect(object).toHaveAccessibleName("Conjunto Mulheres 25 a 44, SP")
    await expect(object).toHaveClass("text-status-info-text")
    await expect(object).not.toHaveAttribute("aria-expanded")
    await userEvent.click(object)
    await expect(args.onObjectClick).toHaveBeenCalledOnce()
    object.blur()
  },
}

/* Com o objeto clicável a linha não abre, então o porquê da falha fica à vista embaixo, na linha aninhada. */
export const ObjectLinkFailed: Story = {
  name: "Objeto que abre o painel, com falha",
  args: {
    kind: "audience",
    verb: {
      running: "Alterando o público do",
      done: "Alterou o público do",
      failed: "Alterar o público do",
    },
    object: "Conjunto Mulheres 25 a 44, SP",
    objectIcon: undefined,
    status: "error",
    onObjectClick: fn(),
    reason:
      "O Meta Ads recusou a idade mínima de 16 anos para cosméticos. O público continua 25 a 44.",
  },
  play: async ({ args, canvas, canvasElement }) => {
    const object = canvas.getByRole("button")
    await expect(object).toHaveAccessibleName("Conjunto Mulheres 25 a 44, SP")
    await expect(object).not.toHaveAttribute("aria-expanded")
    await expect(canvas.getByText("falhou")).toHaveClass(
      "text-status-danger-text",
    )
    const reason = canvas.getByText(/idade mínima de 16 anos/)
    await expect(reason).toBeVisible()
    await expect(
      reason.closest("[data-slot=work-row-nested]"),
    ).toBeInTheDocument()
    await expect(
      canvasElement.querySelector("[data-slot=change-diff]"),
    ).toContainElement(reason)
    await userEvent.click(object)
    await expect(args.onObjectClick).toHaveBeenCalledOnce()
    await expect(reason).toBeVisible()
    object.blur()
  },
}

/* O porquê embaixo não leva o tempo junto: a duração fica no cabeçalho, e a raiz não ganha atributo solto. */
export const ObjectLinkFailedTimed: Story = {
  name: "Objeto que abre o painel, com falha e duração",
  args: { ...ObjectLinkFailed.args, duration: 4, id: "troca-publico" },
  play: async ({ canvasElement }) => {
    const root = canvasElement.querySelector("[data-slot=change-diff]")
    await expect(root).toHaveAttribute("id", "troca-publico")
    await expect(root).not.toHaveAttribute("duration")
    await expect(
      header(canvasElement)?.querySelector("[data-slot=duration]"),
    ).toHaveTextContent("4 s")
  },
}

/* Em 360px a troca corta antes do título, e a palavra do estado continua dentro do cartão. */
export const Mobile: Story = {
  name: "No celular",
  parameters: { narrow: true },
  render: () => (
    <div className="grid gap-2">
      <ChangeDiff
        data-testid="refused"
        kind="schedule"
        verb={{
          running: "Alterando o horário do",
          done: "Alterou o horário do",
          failed: "Alterar o horário do",
        }}
        object="Reels Kit Natal"
        status="refused"
        tally={`${formatDayTime("2026-12-10T18:00:00-03:00")} → ${formatDayTime("2026-12-11T12:00:00-03:00")}`}
      />
      <ChangeDiff
        data-testid="waiting"
        kind="budget"
        verb="Aguardando aprovação para alterar o orçamento da"
        object="Campanha Natal 2026"
        status="waiting"
        tally={budget}
        title={budgetTitle("Aguardando aprovação para alterar o orçamento da")}
        value={{
          label: "Orçamento diário proposto",
          from: formatCurrency(1200),
          to: formatCurrency(1600),
          note: "por dia",
        }}
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const frame = (
      canvasElement.firstElementChild as HTMLElement
    ).getBoundingClientRect()
    for (const id of ["refused", "waiting"]) {
      const row = canvas.getByTestId(id)
      const title = row.querySelector("[data-slot=work-row-title]")
      const tally = row.querySelector("[data-slot=work-row-tally]")
      await expect(title?.getBoundingClientRect().width).toBeGreaterThanOrEqual(
        96,
      )
      await expect(
        tally?.getBoundingClientRect().right ?? 0,
      ).toBeLessThanOrEqual(frame.right)
    }
    const word = within(canvas.getByTestId("refused")).getByText("recusada")
    await expect(word.getBoundingClientRect().right).toBeLessThanOrEqual(
      frame.right - 12,
    )
  },
}
