import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconTriangleInvertedFilled } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import {
  formatCurrency,
  formatDate,
  formatDay,
  formatTime,
} from "./chat-format"
import {
  MobileApproval,
  type MobileApprovalProps,
  type MobileApprovalStatus,
} from "./mobile-approval"

const NOW = new Date(2026, 11, 12, 14, 32)
const UNTIL = new Date(2026, 11, 24)
const brl = (value: number) => formatCurrency(value, { cents: false })
/* O Intl separa "R$" do valor com espaço fixo; a busca por texto normaliza esse espaço. */
const plain = (text = "") => text.replace(/\s+/g, " ")
const TODAY = brl(1200)
const PROPOSED = brl(1600)

const OUTCOMES: Partial<Record<MobileApprovalStatus, string>> = {
  approved: `O orçamento do Natal 2026 passa a ${PROPOSED}/dia em até 15 min.`,
  rejected: `A Mídia paga mantém ${TODAY}/dia e fica sabendo na conversa.`,
  expired: `A Mídia paga pediu às ${formatTime(new Date(2026, 11, 12, 9, 10))} e o prazo era ${formatTime(new Date(2026, 11, 12, 12, 0))}. Nada mudou no orçamento.`,
  "needs-desktop":
    "São muitas mudanças para conferir numa tela pequena. No celular dá para ver o resumo, mas não editar.",
}

/* A tela do app atrás da folha, só para a captura ter o que escurecer. */
function AppBehind() {
  return (
    <div
      aria-hidden="true"
      className="grid gap-3.5 px-4 py-2.5 text-sm text-foreground"
    >
      <div className="flex justify-between px-1.5 pt-0.5 text-xs font-semibold tabular-nums">
        <span>{formatTime(NOW)}</span>
        <span>5G</span>
      </div>
      <div className="flex h-9 items-center gap-2 font-medium">
        <span className="grid size-5 place-items-center rounded-[5px] bg-foreground text-background">
          <IconTriangleInvertedFilled className="size-3" />
        </span>
        Netuno
      </div>
      <div className="h-2.5 w-[70%] rounded-full bg-accent" />
      <div className="h-2.5 w-[52%] rounded-full bg-accent" />
      <div className="ml-auto h-11 w-[62%] rounded-[14px] bg-surface-recessed" />
      <div className="h-2.5 w-4/5 rounded-full bg-accent" />
      <div className="h-2.5 w-[64%] rounded-full bg-accent" />
    </div>
  )
}

/* O papel do app: o Aprovar demora um pouco e o pedido seguinte troca a posição. */
function Flow(args: MobileApprovalProps) {
  const [status, setStatus] = React.useState(args.status ?? "pending")
  const [position, setPosition] = React.useState(args.position ?? 1)
  const settle = (next: MobileApprovalStatus) =>
    new Promise<void>((resolve) =>
      window.setTimeout(() => {
        setStatus(next)
        resolve()
      }, 300),
    )
  return (
    <MobileApproval
      {...args}
      status={status}
      position={position}
      outcome={args.outcome ?? OUTCOMES[status]}
      onAction={(action) => {
        args.onAction?.(action)
        if (action === "approve") return settle("approved")
        if (action === "reject") return settle("rejected")
        if (action === "undo") setStatus("pending")
        if (action === "next" || action === "previous") {
          setStatus("pending")
          setPosition((at) => at + (action === "next" ? 1 : -1))
        }
        return undefined
      }}
    />
  )
}

const meta = {
  title: "AI Chat/Pedidos/Aprovação no celular",
  component: MobileApproval,
  tags: ["autodocs"],
  args: {
    agentName: "Mídia paga",
    agentHue: "mare",
    requestedAt: NOW,
    now: NOW,
    summary: `Mídia paga quer aumentar o orçamento da campanha Natal 2026 de ${TODAY} para ${PROPOSED} por dia até ${formatDate(UNTIL)}.`,
    details: [
      { label: "Hoje", value: `${TODAY}/dia` },
      { label: "Proposto", value: `${PROPOSED}/dia` },
      { label: "Até", value: formatDay(UNTIL) },
      {
        label: "No período",
        value: formatCurrency(5600, { signed: true, cents: false }),
      },
    ],
    biometricHint: `Acima de ${brl(1000)} por dia, a aprovação pede sua digital.`,
    position: 2,
    total: 3,
    onAction: fn(),
    onOpenChange: fn(),
  },
  render: (args) => (
    <>
      <AppBehind />
      <Flow {...args} />
    </>
  ),
  parameters: {
    layout: "fullscreen",
    viewport: {
      options: {
        celular: {
          name: "Celular",
          styles: { width: "360px", height: "720px" },
          type: "mobile",
        },
      },
    },
  },
  globals: { viewport: { value: "celular", isRotated: false } },
} satisfies Meta<typeof MobileApproval>

export default meta
type Story = StoryObj<typeof meta>

const sheet = () => within(document.body).getByRole("dialog") as HTMLElement

/* A folha volta a encostar no pé da tela depois que o conteúdo encolhe. */
const anchored = () =>
  waitFor(
    () =>
      expect(Math.round(sheet().getBoundingClientRect().bottom)).toBe(
        window.innerHeight,
      ),
    { timeout: 3000 },
  )

const announcer = () => sheet().querySelector("[data-slot=request-announcer]")

/* Todo alvo da folha tem pelo menos 44px nos dois lados. */
const targetsAreTall = async () => {
  for (const button of within(sheet()).getAllByRole("button")) {
    const box = button.getBoundingClientRect()
    await expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
  }
}

/* Um arrasto de dedo direto no pedido, como o navegador entrega com `touch-action: pan-y`. */
const drag = (dx: number, dy = 8, pointerType = "touch") => {
  const area = sheet().querySelector(
    "[data-slot=mobile-approval-request]",
  ) as HTMLElement
  const box = area.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + 40
  const init = { pointerId: 11, pointerType, isPrimary: true, bubbles: true }
  area.dispatchEvent(
    new PointerEvent("pointerdown", { ...init, clientX: x, clientY: y }),
  )
  area.dispatchEvent(
    new PointerEvent("pointerup", {
      ...init,
      clientX: x + dx,
      clientY: y + dy,
    }),
  )
}

/* Botões de 44px, as setas passam entre os pendentes e o Tab não sai da folha. */
export const Pending: Story = {
  name: "Pendente",
  play: async ({ args }) => {
    const dialog = await waitFor(sheet)
    await expect(dialog).toHaveAccessibleName("Mídia paga")
    await expect(dialog).toHaveAccessibleDescription(/de R\$\s1\.200 para/)
    await waitFor(() => expect(dialog).toHaveFocus())
    const view = within(dialog)
    await expect(view.getByText(plain(`${PROPOSED}/dia`))).toBeVisible()
    const approve = view.getByRole("button", { name: "Aprovar" })
    await targetsAreTall()
    await expect(
      approve.querySelector('svg.tabler-icon-fingerprint[data-show="idle"]'),
    ).toHaveAttribute("aria-hidden", "true")
    await expect(
      view.getByText(
        /Acima de R\$\s1\.000 por dia, a aprovação pede sua digital/,
      ),
    ).toBeVisible()
    await expect(view.getByText("2 de 3 pendentes")).toBeVisible()

    await userEvent.click(view.getByRole("button", { name: "Próximo pedido" }))
    await expect(args.onAction).toHaveBeenLastCalledWith("next")
    await expect(view.getByText("3 de 3 pendentes")).toBeVisible()
    await expect(
      view.getByRole("button", { name: "Próximo pedido" }),
    ).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(view.getByRole("button", { name: "Pedido anterior" }))
    await expect(view.getByText("2 de 3 pendentes")).toBeVisible()

    for (let step = 0; step < 8; step += 1) await userEvent.tab()
    await expect(dialog.contains(document.activeElement)).toBe(true)
    dialog.focus()
  },
}

/* Desfazer volta ao pedido; o Aprovar gira até o app responder e o resultado ganha o foco. */
export const Approved: Story = {
  name: "Aprovada",
  args: { status: "approved" },
  play: async ({ args }) => {
    const view = within(await waitFor(sheet))
    await expect(view.getByText("Faltam 2 pendentes")).toBeVisible()
    await userEvent.click(view.getByRole("button", { name: "Desfazer" }))
    await expect(args.onAction).toHaveBeenLastCalledWith("undo")
    await waitFor(() =>
      expect(view.getByText(/quer aumentar o orçamento/)).toHaveFocus(),
    )

    const approve = await view.findByRole("button", { name: "Aprovar" })
    await userEvent.click(approve)
    await expect(args.onAction).toHaveBeenLastCalledWith("approve")
    const title = await view.findByRole("heading", { name: "Aprovado" })
    await expect(title).toBeVisible()
    await waitFor(() =>
      expect(
        sheet().querySelector("[data-slot=mobile-approval-result]"),
      ).toHaveFocus(),
    )
    await expect(announcer()).toHaveTextContent("Aprovado.")
    await expect(
      view.getByRole("button", { name: "Próximo pendente" }),
    ).toBeVisible()
    await anchored()
    await targetsAreTall()
  },
}

/* Recusado, o próximo pendente abre; recusar de novo volta ao resultado e fala o que houve. */
export const Rejected: Story = {
  name: "Recusada",
  args: { status: "rejected" },
  play: async ({ args }) => {
    const view = within(await waitFor(sheet))
    await expect(sheet()).toHaveAccessibleName("Recusado")
    await expect(view.getByText(plain(OUTCOMES.rejected))).toBeVisible()
    await userEvent.click(
      view.getByRole("button", { name: "Próximo pendente" }),
    )
    await expect(args.onAction).toHaveBeenLastCalledWith("next")
    await expect(await view.findByText("3 de 3 pendentes")).toBeVisible()
    await waitFor(() =>
      expect(view.getByText(/quer aumentar o orçamento/)).toHaveFocus(),
    )

    await userEvent.click(view.getByRole("button", { name: "Recusar" }))
    await expect(
      await view.findByRole("heading", { name: "Recusado" }),
    ).toBeVisible()
    await expect(announcer()).toHaveTextContent("Recusado.")
    await anchored()
    await expect(
      view.getByRole("button", { name: "Dizer o motivo" }),
    ).toBeVisible()
    await targetsAreTall()
  },
}

export const Expired: Story = {
  name: "Expirada",
  args: { status: "expired" },
  play: async () => {
    const view = within(await waitFor(sheet))
    await expect(sheet()).toHaveAccessibleName("Este pedido expirou")
    await expect(view.getByText(/o prazo era 12:00/)).toBeVisible()
    await expect(view.getByRole("button", { name: "Dispensar" })).toBeVisible()
    await expect(
      view.getByRole("button", { name: "Abrir conversa" }),
    ).toBeVisible()
    await targetsAreTall()
  },
}

/* Arrastar de lado com o dedo passa entre os pendentes; o mouse, o arrasto curto e o vertical não trocam. */
export const Swipe: Story = {
  name: "Arrastar para o lado entre os pendentes",
  play: async ({ args }) => {
    const view = within(await waitFor(sheet))
    await expect(
      sheet().querySelector("[data-slot=mobile-approval-request]"),
    ).toHaveClass("touch-pan-y")
    drag(-120, 8, "mouse")
    drag(-30)
    drag(-60, 90)
    await expect(args.onAction).not.toHaveBeenCalled()

    drag(-120)
    await expect(args.onAction).toHaveBeenLastCalledWith("next")
    await expect(await view.findByText("3 de 3 pendentes")).toBeVisible()
    drag(-120)
    await expect(args.onAction).toHaveBeenCalledTimes(1)

    drag(120)
    await expect(args.onAction).toHaveBeenLastCalledWith("previous")
    await expect(await view.findByText("2 de 3 pendentes")).toBeVisible()
    sheet().focus()
  },
}

/* Dispensar avisa o app e fecha a folha, mesmo sem o app controlar o `open`. */
export const Dismissed: Story = {
  name: "Expirada e dispensada (a folha fecha)",
  args: { status: "expired" },
  play: async ({ args }) => {
    const view = within(await waitFor(sheet))
    await userEvent.click(view.getByRole("button", { name: "Dispensar" }))
    await expect(args.onAction).toHaveBeenLastCalledWith("dismiss")
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    await waitFor(
      () => expect(within(document.body).queryByRole("dialog")).toBeNull(),
      { timeout: 3000 },
    )
  },
}

/* Mudança grande demais para o celular: o resumo fica, a dica explica e o pedido abre no computador. */
export const NeedsDesktop: Story = {
  name: "Precisa do computador",
  args: {
    status: "needs-desktop",
    requestedAt: new Date(NOW.getTime() - 5 * 60_000),
    summary:
      "Mídia paga quer trocar os públicos de 3 conjuntos e pausar 12 anúncios da campanha Natal 2026.",
    details: undefined,
    biometricHint: undefined,
  },
  play: async ({ args }) => {
    const view = within(await waitFor(sheet))
    await expect(sheet()).toHaveAccessibleName("Mídia paga")
    await expect(view.getByText(/trocar os públicos/)).toBeVisible()
    await expect(view.getByText("Melhor revisar no computador")).toBeVisible()
    await expect(
      view.getByText(/na próxima vez que você entrar pelo computador/),
    ).toBeVisible()
    await userEvent.click(
      view.getByRole("button", { name: "Abrir no computador" }),
    )
    await expect(args.onAction).toHaveBeenLastCalledWith("open-desktop")
    await targetsAreTall()
    sheet().focus()
  },
}
