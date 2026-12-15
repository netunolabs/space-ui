import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconArrowBackUp,
  IconCircleCheck,
  IconLock,
  IconTrendingDown,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import {
  BudgetProposal,
  type BudgetProposalProps,
  type BudgetStatus,
} from "./budget-proposal"
import { WorkRow } from "./work-row"

const lines = [
  {
    id: "remarketing",
    name: "Remarketing de carrinho",
    current: 300,
    proposed: 700,
  },
  { id: "alcance", name: "Alcance amplo", current: 600, proposed: 200 },
  { id: "recompra", name: "Público de recompra", current: 300, proposed: 300 },
]

/* O recibo com desfazer é de outro lote: aqui, um marcador com o mesmo papel. */
function ReceiptPlaceholder({ onUndo }: { onUndo?: () => void }) {
  return (
    <div className="grid gap-1.5 rounded-xl border border-border bg-card px-3 py-2.5 text-sm">
      <p className="flex items-center gap-2">
        <IconCircleCheck
          aria-hidden="true"
          stroke={1.75}
          className="size-3.5 text-status-success-text"
        />
        Orçamento alterado no Meta Ads
        <span className="text-faint-foreground">· 14:34</span>
      </p>
      <p className="text-[13px] leading-[18px] text-muted-foreground">
        Remarketing de carrinho R$ 300 → R$ 700 · Alcance amplo R$ 600 → R$ 200
      </p>
      <button
        type="button"
        onClick={onUndo}
        className="inline-flex h-7 w-fit items-center gap-1.5 rounded-md bg-control px-2 text-[13px] shadow-control outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
      >
        <IconArrowBackUp
          aria-hidden="true"
          stroke={1.75}
          className="size-3.5"
        />
        Desfazer <span className="text-muted-foreground">(9 min)</span>
      </button>
    </div>
  )
}

const declinedRecord = (
  <>
    <WorkRow
      icon={IconLock}
      verb="Recusado: mover R$ 400/dia para o Remarketing de carrinho"
    />
    <p className="mr-2 mb-1 ml-[30px] border-l-2 border-border pl-2.5 text-[13px] leading-[18px] text-muted-foreground">
      Nada mudou no Meta Ads. A Mídia paga mantém R$ 300 e R$ 600.
    </p>
  </>
)

const meta = {
  title: "AI Chat/Pedidos/Proposta de orçamento",
  component: BudgetProposal,
  tags: ["autodocs"],
  args: {
    summary: "Mover R$ 400/dia para o Remarketing de carrinho",
    title: "Mover R$ 400/dia do Alcance amplo para o Remarketing de carrinho",
    reason:
      "Nos últimos 7 dias, o remarketing teve CPA de R$ 18,40, contra R$ 52,10 no alcance amplo. Dados do Meta Ads de hoje, 14:20.",
    lines,
    effect: {
      label: "Efeito esperado: CPA médio −8% (estimativa)",
      icon: IconTrendingDown,
    },
    limit: { monthly: 40000, usedPercent: 78 },
    onApprove: fn(),
    onDecline: fn(),
    onSchedule: fn(),
    onValueChange: fn(),
    onAdjustingChange: fn(),
    onRequestApproval: fn(),
    onRefresh: fn(),
    onUndo: fn(),
    onRetry: fn(),
    onRemind: fn(),
    onCancelRequest: fn(),
  },
  argTypes: {
    status: {
      control: "select",
      options: [
        "proposed",
        "applying",
        "waiting",
        "applied",
        "partial",
        "declined",
      ],
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))] p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BudgetProposal>

export default meta
type Story = StoryObj<typeof meta>

/* A captura sai depois do play: espera a camada terminar de entrar. */
const settle = (node: HTMLElement) =>
  waitFor(() => {
    expect(node).not.toHaveAttribute("data-starting-style")
    expect(node.getAnimations()).toHaveLength(0)
  })

const blurActive = () =>
  document.activeElement instanceof HTMLElement && document.activeElement.blur()

const tableOf = (canvasElement: HTMLElement, caption: RegExp | string) =>
  within(canvasElement).getByRole("table", { name: caption })

export const Proposal: Story = {
  name: "Proposta",
  play: async ({ canvas, canvasElement, args }) => {
    const table = tableOf(
      canvasElement,
      "Orçamento diário por campanha: atual, proposto e variação",
    )
    const rows = within(table).getAllByRole("row")
    await expect(rows[1]).toHaveTextContent(
      /Remarketing de carrinhoR\$ 300R\$ 700\+R\$ 400, aumenta 400 reais por dia/,
    )
    await expect(rows[2]).toHaveTextContent(/diminui 400 reais por dia/)
    await expect(rows[3]).toHaveTextContent("sem mudança")
    await expect(rows[4]).toHaveTextContent(
      /Total diárioR\$ 1\.200R\$ 1\.200igual/,
    )
    await expect(
      canvas.getByText("Dentro do limite mensal de R$ 40.000 (usado 78%)"),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Aprovar e aplicar 2 alterações" }),
    )
    await expect(args.onApprove).toHaveBeenCalledWith({
      remarketing: 700,
      alcance: 200,
      recompra: 300,
    })
    await userEvent.click(canvas.getByRole("button", { name: "Agendar para…" }))
    await expect(args.onSchedule).toHaveBeenCalledOnce()
  },
}

export const Adjusting: Story = {
  name: "Ajustando valores",
  args: {
    defaultAdjusting: true,
    defaultValue: { remarketing: 650, alcance: 200, recompra: 300 },
  },
  play: async ({ canvas, canvasElement, args }) => {
    const table = tableOf(canvasElement, /atual, proposto e variação/)
    const footer = within(table).getAllByRole("row").at(-1) as HTMLElement
    await expect(footer).toHaveTextContent(
      /R\$ 1\.150.*diminui 50 reais por dia/,
    )
    await expect(
      canvas.getByRole("button", { name: "Concluir ajuste" }),
    ).not.toHaveAttribute("aria-pressed")

    const remarketing = canvas.getByRole("textbox", {
      name: "Proposto para Remarketing de carrinho, em reais por dia",
    })
    await userEvent.clear(remarketing)
    await userEvent.type(remarketing, "700,4")
    await expect(footer).toHaveTextContent(/igual|aumenta/)
    await userEvent.keyboard("{Enter}")
    await expect(remarketing).toHaveValue("700")
    await expect(footer).toHaveTextContent(
      /Total diárioR\$ 1\.200R\$ 1\.200igual/,
    )
    const alcance = canvas.getByRole("textbox", {
      name: "Proposto para Alcance amplo, em reais por dia",
    })
    await expect(alcance).toHaveFocus()
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      remarketing: 700,
      alcance: 200,
      recompra: 300,
    })
    const live = canvasElement.querySelectorAll("[data-slot=request-live]")
    await expect(live[0]).toHaveTextContent("Total diário: R$ 1.200")
    const said = live[0].firstElementChild
    await userEvent.keyboard("{Enter}")
    await expect(live[0]).toHaveTextContent("Total diário: R$ 1.200")
    await expect(live[0].firstElementChild).not.toBe(said)

    await userEvent.keyboard("{Escape}")
    const toggle = canvas.getByRole("button", { name: "Ajustar" })
    await expect(toggle).toHaveFocus()
    await expect(live[0]).toHaveTextContent("Ajuste concluído.")
    await expect(
      canvas.getByRole("region", { name: "Proposta de orçamento" }),
    ).toHaveAttribute("data-open")

    await userEvent.keyboard("{Enter}")
    await expect(args.onAdjustingChange).toHaveBeenLastCalledWith(true)
    const again = canvas.getByRole("textbox", { name: /Remarketing/ })
    await userEvent.clear(again)
    await userEvent.type(again, "650,4")
    await userEvent.tab()
    await expect(again).toHaveValue("650")
    await expect(footer).toHaveTextContent(/R\$ 1\.150/)
    blurActive()
  },
}

export const Applying: Story = {
  name: "Aplicando",
  args: { status: "applying" },
  play: async ({ canvas, canvasElement, args }) => {
    await expect(
      canvas.getByRole("region", { name: "Proposta de orçamento" }),
    ).toHaveAttribute("aria-busy", "true")
    const table = tableOf(canvasElement, /atual, proposto e variação/)
    const spinners = Array.from(
      table.querySelectorAll<HTMLElement>("tbody [data-slot=spinner]"),
    )
    await expect(
      spinners.filter((node) => node.checkVisibility()),
    ).toHaveLength(2)
    for (const name of ["Recusar", "Ajustar", "Agendar para…"])
      await expect(canvas.getByRole("button", { name })).toHaveAttribute(
        "aria-disabled",
        "true",
      )
    const apply = canvas.getByRole("button", {
      name: "Aprovar e aplicar 2 alterações",
    })
    await expect(apply).toHaveAttribute("data-busy")
    apply.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onApprove).not.toHaveBeenCalled()
  },
}

/* A conversa de verdade: o app troca o status quando o Meta Ads responde. */
function Flow(args: BudgetProposalProps) {
  const [status, setStatus] = React.useState<BudgetStatus>("proposed")
  const announcements: Partial<Record<BudgetStatus, string>> = {
    applied: "Orçamento alterado no Meta Ads. Dá para desfazer por 10 minutos.",
    declined: "Proposta recusada. Nada mudou no Meta Ads.",
  }
  return (
    <BudgetProposal
      {...args}
      status={status}
      announcement={announcements[status]}
      resolution={
        status === "applied" ? (
          <ReceiptPlaceholder onUndo={args.onUndo} />
        ) : (
          declinedRecord
        )
      }
      onApprove={(value) => {
        args.onApprove?.(value)
        setStatus("applying")
        window.setTimeout(() => setStatus("applied"), 300)
      }}
      onDecline={() => {
        args.onDecline?.()
        setStatus("declined")
      }}
    />
  )
}

export const Applied: Story = {
  name: "Aplicada com desfazer",
  render: (args) => <Flow {...args} />,
  play: async ({ canvas, canvasElement, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Aprovar e aplicar 2 alterações" }),
    )
    const receipt = await waitFor(() => {
      const node = canvasElement.querySelector<HTMLElement>(
        "[data-status=applied]",
      )
      if (!node) throw new Error("ainda aplicando")
      return node
    })
    await expect(receipt).toHaveFocus()
    await expect(
      canvasElement.querySelector("[data-slot=request-live]"),
    ).toHaveTextContent("Dá para desfazer por 10 minutos.")
    await userEvent.click(canvas.getByRole("button", { name: /Desfazer/ }))
    await expect(args.onUndo).toHaveBeenCalledOnce()
  },
}

export const Partial: Story = {
  name: "Aplicada em parte",
  args: {
    status: "partial",
    lines: [
      { ...lines[0], result: "applied" },
      {
        ...lines[1],
        result: "failed",
        reason: "O Meta Ads recusou: a campanha está em revisão.",
      },
      lines[2],
    ],
    error: "O corte no Alcance amplo não entrou. O resto foi aplicado.",
  },
  play: async ({ canvas, canvasElement, args }) => {
    const table = tableOf(canvasElement, "Resultado por campanha")
    await expect(
      within(table)
        .getAllByRole("columnheader")
        .map((head) => head.textContent),
    ).toEqual(["Campanha", "Antes", "Agora", "Resultado"])
    const rows = within(table).getAllByRole("row")
    await expect(rows).toHaveLength(4)
    await expect(rows[2]).toHaveTextContent(
      /Alcance amploO Meta Ads recusou: a campanha está em revisão\.R\$ 600R\$ 600não aplicado/,
    )
    await expect(
      table.querySelector("tfoot [data-dir=up]:not(.hidden *)"),
    ).toHaveClass("text-status-warning-text")
    await expect(
      canvas.getByText("Aplicada em parte: 1 de 2 alterações"),
    ).toBeVisible()
    await expect(
      canvas.getByText(
        "Até o corte entrar, o total fica R$ 400 acima do planejado.",
      ),
    ).toBeVisible()
    const banner = canvas.getByRole("region", { name: "Proposta de orçamento" })
    await expect(
      banner.querySelector("[data-slot=request-banner-error]"),
    ).toHaveAttribute("aria-live", "assertive")
    await expect(
      within(banner).getAllByRole("button", { expanded: true })[0],
    ).toHaveAccessibleDescription(/O corte no Alcance amplo não entrou/)
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await userEvent.click(
      canvas.getByRole("button", { name: "Desfazer o que entrou" }),
    )
    await expect(args.onUndo).toHaveBeenCalledOnce()
  },
}

/* Aplicar em parte troca o sim por Tentar de novo no mesmo botão: o foco não cai na página. */
export const PartialKeepsFocus: Story = {
  name: "Aplicada em parte, com o foco no botão",
  render: function Render(args) {
    const [status, setStatus] = React.useState<BudgetStatus>("proposed")
    return (
      <BudgetProposal
        {...args}
        status={status}
        lines={
          status === "partial"
            ? [
                { ...lines[0], result: "applied" },
                { ...lines[1], result: "failed" },
                lines[2],
              ]
            : lines
        }
        onApprove={() => {
          setStatus("applying")
          window.setTimeout(() => setStatus("partial"), 200)
        }}
      />
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Aprovar e aplicar 2 alterações" }),
    )
    const retry = await canvas.findByRole("button", { name: "Tentar de novo" })
    await waitFor(() => expect(retry).toHaveFocus())
    blurActive()
  },
}

export const Declined: Story = {
  name: "Recusada",
  render: (args) => <Flow {...args} />,
  play: async ({ canvas, canvasElement, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Recusar" }))
    await expect(args.onDecline).toHaveBeenCalledOnce()
    const record = canvasElement.querySelector("[data-status=declined]")
    await expect(record).toHaveFocus()
    await expect(
      canvas.getByText(/Nada mudou no Meta Ads\. A Mídia paga mantém/),
    ).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=request-live]"),
    ).toHaveTextContent("Proposta recusada. Nada mudou no Meta Ads.")
  },
}

export const Stale: Story = {
  name: "Desatualizada",
  args: {
    lines: [{ ...lines[0], current: 350, previous: 300 }, lines[1]],
    reason: undefined,
    effect: undefined,
    limit: undefined,
    stale: "Ana alterou o Remarketing às 14:28.",
  },
  play: async ({ canvas, canvasElement, args }) => {
    const table = tableOf(canvasElement, /com valores desatualizados/)
    await expect(within(table).getAllByRole("row")).toHaveLength(3)
    await expect(within(table).getAllByRole("row")[1]).toHaveTextContent(
      /R\$ 350, era R\$ 300R\$ 700\+R\$ 350/,
    )
    const apply = canvas.getByRole("button", {
      name: "Aprovar e aplicar 2 alterações",
    })
    await expect(apply).toHaveAttribute("aria-disabled", "true")
    await expect(apply).toHaveAttribute(
      "title",
      "Atualize a proposta antes de aprovar",
    )
    apply.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onApprove).not.toHaveBeenCalled()
    await expect(
      canvas.queryByRole("button", { name: "Ajustar" }),
    ).not.toBeInTheDocument()
    await userEvent.click(canvas.getByRole("button", { name: "Atualizar" }))
    await expect(args.onRefresh).toHaveBeenCalledOnce()
  },
}

export const OverLimit: Story = {
  name: "Acima do seu limite",
  args: {
    summary: "Aumentar R$ 400/dia",
    title: "Aumentar o Natal 2026 em R$ 400/dia até 24/12",
    reason:
      "As duas campanhas estão vendendo bem e limitadas pela verba desde terça.",
    lines: [
      { ...lines[0], proposed: 500 },
      { ...lines[1], proposed: 600 },
      { ...lines[2], proposed: 500 },
    ],
    totalNote: "+R$ 5.600 até 24/12",
    effect: undefined,
    onSchedule: undefined,
    overLimit: {
      approver: "Ana Ribeiro",
      message:
        "Passa do seu limite de aprovação, de até R$ 300/dia a mais. Acima disso, quem aprova é a Ana Ribeiro.",
    },
    limit: { monthly: 40000, usedPercent: 92 },
  },
  play: async ({ canvas, args }) => {
    const limit = canvas.getByText(
      "Limite mensal de R$ 40.000: vai a 92% usado",
    )
    await expect(limit.closest("[data-slot=request-note]")).toHaveAttribute(
      "data-tone",
      "warning",
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Pedir aprovação a Ana" }),
    )
    await expect(args.onRequestApproval).toHaveBeenCalledOnce()
    await expect(args.onApprove).not.toHaveBeenCalled()
  },
}

/* Acima do limite, a proposta velha também trava o pedido de aprovação, como trava o sim. */
export const OverLimitStale: Story = {
  name: "Acima do seu limite, desatualizada",
  args: {
    ...OverLimit.args,
    stale: "Ana alterou o Remarketing às 14:28.",
  },
  play: async ({ canvas, args }) => {
    const ask = canvas.getByRole("button", { name: "Pedir aprovação a Ana" })
    await expect(ask).toHaveAttribute("aria-disabled", "true")
    await expect(ask).toHaveAttribute(
      "title",
      "Atualize a proposta antes de pedir aprovação",
    )
    ask.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onRequestApproval).not.toHaveBeenCalled()
    ask.blur()
  },
}

/* Sem nenhuma alteração, não há o que pedir: o limite não troca o "Nada para aplicar". */
export const OverLimitNothing: Story = {
  name: "Acima do seu limite, sem alteração",
  args: {
    ...OverLimit.args,
    lines: lines.map((line) => ({ ...line, proposed: line.current })),
  },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.queryByRole("button", { name: "Pedir aprovação a Ana" }),
    ).toBeNull()
    const nothing = canvas.getByRole("button", { name: "Nada para aplicar" })
    await expect(nothing).toHaveAttribute("aria-disabled", "true")
    nothing.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onRequestApproval).not.toHaveBeenCalled()
    nothing.blur()
  },
}

const NOW = "2026-12-10T14:32:00-03:00"

/* Pedir a aprovação passa a esperar quem decide: o cabeçalho diz quem e desde quando, e o pedido não sai duas vezes. */
export const OverLimitWaiting: Story = {
  name: "Acima do seu limite, aguardando quem decide",
  args: OverLimit.args,
  render: function Render(args) {
    const [status, setStatus] = React.useState<BudgetStatus>("proposed")
    const [reminded, setReminded] = React.useState(false)
    return (
      <BudgetProposal
        {...args}
        status={status}
        waitingFor={{ name: "Ana Ribeiro", sentAt: NOW, now: NOW }}
        reminded={reminded}
        onRequestApproval={() => {
          args.onRequestApproval?.()
          setStatus("waiting")
        }}
        onRemind={() => {
          args.onRemind?.()
          setReminded(true)
        }}
        onCancelRequest={() => {
          args.onCancelRequest?.()
          setReminded(false)
          setStatus("proposed")
        }}
      />
    )
  },
  play: async ({ canvas, canvasElement, args }) => {
    canvas.getByRole("button", { name: "Pedir aprovação a Ana" }).focus()
    await userEvent.keyboard("{Enter}")
    const waiting = await canvas.findByRole("button", {
      name: /Aguardando Ana/,
    })
    await expect(waiting).toHaveTextContent("Aguardando Ana · enviado agora")
    await waitFor(() => expect(waiting).toHaveFocus())
    const banner = canvas.getByRole("region", { name: "Aguardando Ana" })
    await waitFor(() =>
      expect(
        banner.querySelector("[data-slot=request-banner-announcer]"),
      ).toHaveTextContent("Aguardando Ana: Aumentar R$ 400/dia"),
    )
    await expect(
      canvas.queryByRole("button", { name: "Pedir aprovação a Ana" }),
    ).toBeNull()
    await expect(args.onRequestApproval).toHaveBeenCalledOnce()

    await userEvent.click(canvas.getByRole("button", { name: "Lembrar" }))
    await expect(args.onRemind).toHaveBeenCalledOnce()
    await expect(
      canvas.getByRole("button", { name: "Lembrete enviado" }),
    ).toHaveAttribute("aria-disabled", "true")
    const live = [...canvasElement.querySelectorAll("[data-slot=request-live]")]
    await waitFor(() =>
      expect(live.map((region) => region.textContent)).toContain(
        "Lembrete enviado para Ana.",
      ),
    )

    canvas.getByRole("button", { name: "Cancelar pedido" }).focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onCancelRequest).toHaveBeenCalledOnce()
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Proposta de orçamento" }),
      ).toHaveFocus(),
    )
    await expect(
      canvas.getByRole("button", { name: "Pedir aprovação a Ana" }),
    ).not.toHaveAttribute("aria-disabled")
  },
}

/* Sem `waitingFor`, ou com o nome vazio, o cabeçalho ainda diz que espera e o lembrete é anunciado. */
export const WaitingWithoutName: Story = {
  name: "Aguardando, sem saber quem decide",
  args: { ...OverLimit.args, status: "waiting" },
  render: function Render(args) {
    const [reminded, setReminded] = React.useState(false)
    const [named, setNamed] = React.useState(false)
    return (
      <>
        <BudgetProposal
          {...args}
          waitingFor={named ? { name: "  ", sentAt: NOW, now: NOW } : undefined}
          reminded={reminded}
          onRemind={() => setReminded(true)}
        />
        <button type="button" onClick={() => setNamed(true)}>
          Nome vazio
        </button>
      </>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const head = canvas.getByRole("button", { name: /Aguardando aprovação/ })
    await expect(head).not.toHaveTextContent("Proposta de orçamento")
    await userEvent.click(canvas.getByRole("button", { name: "Lembrar" }))
    const live = [...canvasElement.querySelectorAll("[data-slot=request-live]")]
    await waitFor(() =>
      expect(live.map((region) => region.textContent)).toContain(
        "Lembrete enviado.",
      ),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Nome vazio" }))
    await expect(
      canvas.getByRole("button", { name: /Aguardando aprovação/ }),
    ).toHaveTextContent("Aguardando aprovação · enviado agora")
    await expect(live.map((region) => region.textContent)).toContain(
      "Lembrete enviado.",
    )
  },
}

/* Atualizar traz as linhas novas: a tabela e o sim mostram os valores de agora, não os da proposta velha. */
export const Refreshed: Story = {
  name: "Desatualizada, depois de atualizar",
  args: {
    reason: undefined,
    effect: undefined,
    limit: undefined,
  },
  render: function Render(args) {
    const [fresh, setFresh] = React.useState(false)
    return (
      <BudgetProposal
        {...args}
        lines={
          fresh
            ? [{ ...lines[0], current: 350, proposed: 750 }, lines[1]]
            : [{ ...lines[0], current: 350, previous: 300 }, lines[1]]
        }
        stale={fresh ? undefined : "Ana alterou o Remarketing às 14:28."}
        onRefresh={() => {
          args.onRefresh?.()
          setFresh(true)
        }}
      />
    )
  },
  play: async ({ canvas, canvasElement, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Atualizar" }))
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Aprovar e aplicar 2 alterações" }),
      ).toHaveFocus(),
    )
    const table = tableOf(canvasElement, /atual, proposto e variação/)
    await expect(within(table).getAllByRole("row")[1]).toHaveTextContent(
      /Remarketing de carrinhoR\$ 350R\$ 750\+R\$ 400/,
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Aprovar e aplicar 2 alterações" }),
    )
    await expect(args.onApprove).toHaveBeenCalledWith({
      remarketing: 750,
      alcance: 200,
    })
  },
}

/* Um `stale` vazio (null, false) vindo do app não desatualiza a proposta: o sim continua ligado. */
export const StaleEmpty: Story = {
  name: "Sem mudança desde a proposta (stale vazio)",
  args: { stale: null, reason: undefined, effect: undefined, limit: undefined },
  play: async ({ canvas, canvasElement, args }) => {
    await expect(
      canvas.queryByText(/Os valores mudaram desde a proposta/),
    ).toBeNull()
    await expect(
      tableOf(canvasElement, /atual, proposto e variação/),
    ).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Ajustar" }))
    await userEvent.click(
      canvas.getByRole("button", { name: "Concluir ajuste" }),
    )
    const apply = canvas.getByRole("button", {
      name: "Aprovar e aplicar 2 alterações",
    })
    await expect(apply).not.toHaveAttribute("aria-disabled")
    await userEvent.click(apply)
    await expect(args.onApprove).toHaveBeenCalledOnce()
  },
}

/* Um valor com centavos vai ao campo com vírgula: o Enter sem editar arredonda, não multiplica por 10. */
export const AdjustingCents: Story = {
  name: "Ajustando um valor com centavos",
  args: {
    defaultAdjusting: true,
    lines: [
      { ...lines[0], current: 30, proposed: 37.5 },
      { ...lines[1], current: 60, proposed: 52.5 },
    ],
    reason: undefined,
    effect: undefined,
    limit: undefined,
  },
  play: async ({ canvas, args }) => {
    const remarketing = canvas.getByRole("textbox", { name: /Remarketing/ })
    await expect(remarketing).toHaveValue("37,5")
    remarketing.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      remarketing: 38,
    })
    const alcance = canvas.getByRole("textbox", { name: /Alcance/ })
    await expect(alcance).toHaveFocus()
    await userEvent.type(alcance, "0")
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      remarketing: 38,
      alcance: 52.5,
    })
    blurActive()
  },
}

/* Acima do valor combinado, aprovar abre a confirmação que repete o total; só o confirmar aplica. */
export const Confirmation: Story = {
  name: "Confirmação acima do valor",
  args: {
    summary: "Aumentar R$ 400/dia",
    title: "Aumentar o Natal 2026 em R$ 400/dia até 24/12",
    reason:
      "As três campanhas estão vendendo bem e limitadas pela verba desde terça.",
    lines: [
      { ...lines[0], proposed: 500 },
      { ...lines[1], proposed: 650 },
      { ...lines[2], proposed: 450 },
    ],
    totalNote: "+R$ 5.600 até 24/12",
    effect: undefined,
    onSchedule: undefined,
    confirmation: {
      title: "Aplicar 3 alterações no Meta Ads?",
      description: "Vai alterar 3 campanhas no Meta Ads. Total +R$ 400/dia.",
      confirmLabel: "Aplicar agora",
    },
  },
  play: async ({ canvas, canvasElement, args }) => {
    const approve = canvas.getByRole("button", {
      name: "Aprovar e aplicar 3 alterações",
    })
    const body = within(canvasElement.ownerDocument.body)
    await userEvent.click(approve)
    await userEvent.click(
      within(await body.findByRole("alertdialog")).getByRole("button", {
        name: "Voltar",
      }),
    )
    await waitFor(() => expect(body.queryByRole("alertdialog")).toBeNull())
    await expect(args.onApprove).not.toHaveBeenCalled()

    await userEvent.click(approve)
    const dialog = await body.findByRole("alertdialog", {
      name: "Aplicar 3 alterações no Meta Ads?",
    })
    await expect(dialog).toHaveAccessibleDescription(
      "Vai alterar 3 campanhas no Meta Ads. Total +R$ 400/dia.",
    )
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Aplicar agora" }),
    )
    await waitFor(() =>
      expect(args.onApprove).toHaveBeenCalledWith({
        remarketing: 500,
        alcance: 650,
        recompra: 450,
      }),
    )
    await waitFor(() => expect(body.queryByRole("alertdialog")).toBeNull())
    await userEvent.click(approve)
    await settle(await body.findByRole("alertdialog"))
  },
}

const noSideScroll = (node: HTMLElement) =>
  expect(node.scrollWidth).toBeLessThanOrEqual(node.clientWidth + 1)

const phone = (node: React.ReactNode) => (
  <div
    className="w-[296px]"
    style={{ "--request-banner-max-height": "32rem" } as React.CSSProperties}
  >
    {node}
  </div>
)

const tableBox = (canvasElement: HTMLElement) =>
  canvasElement.querySelector("[data-slot=budget-table]")
    ?.parentElement as HTMLElement

/* Num celular, a variação desce para baixo do valor e nada rola de lado, nem com o foco num campo. */
export const Phone: Story = {
  name: "No celular (360px)",
  args: { reason: undefined, effect: undefined, limit: undefined },
  render: (args) => phone(<BudgetProposal {...args} />),
  play: async ({ canvas, canvasElement }) => {
    const box = tableBox(canvasElement)
    await noSideScroll(box)
    await expect(box).not.toHaveAttribute("role")
    await expect(box.querySelector("thead th:last-child")).not.toBeVisible()
    await expect(within(box).getAllByText("+R$ 400")[0]).toBeVisible()

    await userEvent.click(canvas.getByRole("button", { name: "Ajustar" }))
    canvas
      .getByRole("textbox", {
        name: "Proposto para Remarketing de carrinho, em reais por dia",
      })
      .focus()
    const banner = canvas.getByRole("region", { name: "Proposta de orçamento" })
    const body = banner.querySelector(
      "[data-slot=request-banner-body]",
    ) as HTMLElement
    for (const node of [box, banner, body]) await noSideScroll(node)
    await expect(banner.scrollLeft).toBe(0)
    await expect(body.scrollLeft).toBe(0)
    blurActive()
  },
}

/* Aplicada em parte, no celular: o resultado desce para baixo do valor de agora. */
export const PhonePartial: Story = {
  name: "No celular, aplicada em parte",
  args: {
    status: "partial",
    lines: [
      { ...lines[0], result: "applied" },
      {
        ...lines[1],
        result: "failed",
        reason: "O Meta Ads recusou: a campanha está em revisão.",
      },
      lines[2],
    ],
    error: "O corte no Alcance amplo não entrou. O resto foi aplicado.",
  },
  render: (args) => phone(<BudgetProposal {...args} />),
  play: async ({ canvasElement }) => {
    const box = tableBox(canvasElement)
    await noSideScroll(box)
    await expect(within(box).getAllByText("não aplicado")[0]).toBeVisible()
  },
}

/* Ajustando, entre o cartão largo e o estreito (perto de 416px), a tabela com os campos cabe sem rolar de lado. */
export const AdjustingInBetween: Story = {
  name: "Ajustando em larguras intermediárias",
  args: {
    defaultAdjusting: true,
    reason: undefined,
    effect: undefined,
    limit: undefined,
  },
  render: (args) => (
    <div
      data-frame=""
      style={{ "--request-banner-max-height": "32rem" } as React.CSSProperties}
    >
      <BudgetProposal {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = tableBox(canvasElement)
    const frame = box.closest("[data-frame]") as HTMLElement
    const overflowing: string[] = []
    for (let width = 392; width <= 520; width += 4) {
      frame.style.width = `${width}px`
      await new Promise(requestAnimationFrame)
      if (box.scrollWidth > box.clientWidth + 1)
        overflowing.push(`${box.clientWidth}px: ${box.scrollWidth}px`)
    }
    await expect(overflowing).toEqual([])
    frame.style.width = "464px"
    await new Promise(requestAnimationFrame)
    await noSideScroll(box)
  },
}

/* Um pedido que volta com a conversa passa `announce={false}` e não é lido de novo. */
export const Restored: Story = {
  name: "Restaurado com a conversa",
  args: { announce: false },
  play: async ({ canvas }) => {
    const banner = canvas.getByRole("region", { name: "Proposta de orçamento" })
    await new Promise((resolve) => window.setTimeout(resolve, 400))
    await expect(
      banner.querySelector("[data-slot=request-banner-announcer]")?.textContent,
    ).toBe("")
  },
}
