import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconBrandMeta, IconListCheck } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { ChatProse } from "./chat-prose"
import { Composer, type ComposerApi } from "./composer"
import { ComposerMenu } from "./composer-menu"
import {
  PlanReview,
  type PlanReviewProps,
  type PlanStatus,
} from "./plan-review"
import { SendButton } from "./send-button"
import { VoiceButton } from "./voice-recorder"
import { WorkRow } from "./work-row"

const plan = (
  <ChatProse>
    <p>
      <strong>Plano da campanha Natal 2026</strong>
    </p>
    <ol>
      <li>Público de recompra: R$ 500/dia</li>
      <li>Semelhante a compradores: R$ 400/dia</li>
      <li>Remarketing de carrinho: R$ 300/dia</li>
    </ol>
    <p>
      Começa amanhã, sex, 11 dez, às 8h e vai até 24/12. Os anúncios usam o
      carrossel do Kit Natal e o Reels de lançamento.
    </p>
  </ChatProse>
)

/* O registro do pedido é de outro lote: entra por `resolution`. */
const approvedRecord = (
  <>
    <WorkRow
      icon={IconListCheck}
      verb="Plano aprovado por você: campanha Natal 2026"
    />
    <WorkRow
      icon={IconBrandMeta}
      status="running"
      verb="Criando 3 conjuntos de anúncios no Meta Ads"
    />
  </>
)

const longPlan = (
  <ChatProse>
    <p>
      <strong>Plano da campanha Natal 2026, por semana</strong>
    </p>
    <ol>
      <li>Público de recompra: R$ 500/dia, carrossel do Kit Natal</li>
      <li>Semelhante a compradores: R$ 400/dia, Reels de lançamento</li>
      <li>Remarketing de carrinho: R$ 300/dia, lembrete de frete</li>
      <li>Seg, 14 dez: troca o criativo que tiver o menor CTR</li>
      <li>Qua, 16 dez: sobe R$ 100/dia no conjunto com o menor CPA</li>
      <li>Sex, 18 dez: Stories com contagem regressiva para o frete</li>
      <li>Sáb, 19 dez: pausa o que passar de R$ 60 de CPA</li>
      <li>Seg, 21 dez: último dia de frete antes do Natal</li>
      <li>Qua, 23 dez: só remarketing, com entrega expressa</li>
      <li>Qui, 24 dez: encerra às 18h e manda o relatório</li>
    </ol>
    <p>
      Os anúncios usam o carrossel do Kit Natal e o Reels de lançamento. O
      orçamento total fica em até R$ 16.800 no período.
    </p>
  </ChatProse>
)

const meta = {
  title: "AI Chat/Pedidos/Revisão de plano",
  component: PlanReview,
  tags: ["autodocs"],
  args: {
    summary: "Campanha Natal 2026, 3 conjuntos",
    planLabel: "Plano da campanha",
    impact:
      "Vai criar 3 conjuntos de anúncios no Meta Ads e usar até R$ 1.200/dia",
    children: plan,
    onApprove: fn(),
    onAdjust: fn(),
    onRetry: fn(),
    onOpenChange: fn(),
  },
  argTypes: {
    status: {
      control: "select",
      options: ["pending", "resolving", "adjusting", "approved", "error"],
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))] p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PlanReview>

export default meta
type Story = StoryObj<typeof meta>

export const Open: Story = {
  name: "Aberta",
  play: async ({ canvas, args }) => {
    const region = canvas.getByRole("region", { name: "Plano da campanha" })
    canvas.getByRole("button", { name: "Ocultar detalhes" }).focus()
    await userEvent.tab()
    await expect(region).toHaveFocus()
    await expect(
      canvas.getByText(/Vai criar 3 conjuntos de anúncios/),
    ).toBeVisible()
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: "Ajustar o plano" }),
    ).toHaveFocus()
    await userEvent.click(canvas.getByRole("button", { name: "Aprovar plano" }))
    await expect(args.onApprove).toHaveBeenCalledOnce()
  },
}

export const Collapsed: Story = {
  name: "Recolhida",
  args: { defaultOpen: false },
  play: async ({ canvas, args }) => {
    const toggle = canvas.getByRole("button", {
      name: /Plano para aprovar/,
      expanded: false,
    })
    await expect(toggle).toHaveTextContent(
      "Plano para aprovar · Campanha Natal 2026, 3 conjuntos",
    )
    await expect(
      canvas.queryByRole("region", { name: "Plano da campanha" }),
    ).not.toBeInTheDocument()
    toggle.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true)
    await expect(
      canvas.getByRole("region", { name: "Plano da campanha" }),
    ).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await expect(toggle).toHaveAttribute("aria-expanded", "false")

    await userEvent.click(toggle)
    await userEvent.click(
      canvas.getByRole("button", { name: "Ajustar o plano" }),
    )
    await expect(args.onAdjust).toHaveBeenCalledOnce()
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(
      canvas.getByRole("button", { name: "Mostrar detalhes" }),
    ).toHaveFocus()
    canvas.getByRole("button", { name: "Mostrar detalhes" }).blur()
  },
}

export const Resolving: Story = {
  name: "Resolvendo",
  args: { status: "resolving" },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("region", { name: "Plano para aprovar" }),
    ).toHaveAttribute("aria-busy", "true")
    const approve = canvas.getByRole("button", { name: "Aprovar plano" })
    await expect(approve).toHaveAttribute("data-busy")
    await expect(approve).toHaveAttribute("aria-disabled", "true")
    await expect(
      canvas.getByRole("button", { name: "Ajustar o plano" }),
    ).toHaveAttribute("aria-disabled", "true")
    approve.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onApprove).not.toHaveBeenCalled()
  },
}

/* A conversa de verdade: o app troca o status quando a resposta volta. */
function ApproveFlow(args: PlanReviewProps) {
  const [status, setStatus] = React.useState<PlanStatus>("pending")
  return (
    <PlanReview
      {...args}
      status={status}
      resolution={approvedRecord}
      announcement={
        status === "approved"
          ? "Plano aprovado. A Mídia paga começou a criar os conjuntos."
          : undefined
      }
      onApprove={() => {
        args.onApprove?.()
        setStatus("resolving")
        window.setTimeout(() => setStatus("approved"), 300)
      }}
    />
  )
}

export const Approved: Story = {
  name: "Aprovada",
  render: (args) => <ApproveFlow {...args} />,
  play: async ({ canvas, canvasElement, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Aprovar plano" }))
    await expect(args.onApprove).toHaveBeenCalledOnce()
    const record = await waitFor(() => {
      const node = canvasElement.querySelector<HTMLElement>(
        "[data-status=approved]",
      )
      if (!node) throw new Error("ainda resolvendo")
      return node
    })
    await expect(record).toHaveFocus()
    await expect(
      canvas.getByText("Plano aprovado por você: campanha Natal 2026"),
    ).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=request-live]"),
    ).toHaveTextContent(
      "Plano aprovado. A Mídia paga começou a criar os conjuntos.",
    )
  },
}

function AdjustFlow(args: PlanReviewProps) {
  const [status, setStatus] = React.useState<PlanStatus>("pending")
  const [draft, setDraft] = React.useState("")
  const composer = React.useRef<ComposerApi>(null)
  return (
    <div className="flex flex-col gap-2">
      <PlanReview
        {...args}
        status={status}
        announcement={
          status === "adjusting"
            ? "Escreva no campo de mensagem o que mudar no plano."
            : undefined
        }
        onAdjust={() => {
          args.onAdjust?.()
          setStatus("adjusting")
          setDraft("Mude no plano: ")
          composer.current?.focus()
        }}
      />
      <Composer
        label="Mensagem para a Mídia paga"
        placeholder="Peça algo à Mídia paga…"
        value={draft}
        onValueChange={setDraft}
        apiRef={composer}
        start={<ComposerMenu />}
        end={
          <>
            <VoiceButton />
            <SendButton
              hasDraft={draft.trim() !== ""}
              onSend={() => setDraft("")}
            />
          </>
        }
      />
    </div>
  )
}

export const Adjusting: Story = {
  name: "Pedindo ajuste",
  render: (args) => <AdjustFlow {...args} />,
  play: async ({ canvas, canvasElement, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Ajustar o plano" }),
    )
    await expect(args.onAdjust).toHaveBeenCalledOnce()
    await expect(
      canvasElement.querySelector("[data-slot=request-live]"),
    ).toHaveTextContent("Escreva no campo de mensagem o que mudar no plano.")
    const toggle = canvas.getByRole("button", { name: /Plano para aprovar/ })
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(toggle).toHaveTextContent(
      "Plano para aprovar · esperando seu ajuste",
    )
    const composer = canvas.getByRole("textbox", {
      name: "Mensagem para a Mídia paga",
    })
    await expect(composer).toHaveFocus()
    await userEvent.type(
      composer,
      "troque o remarketing de carrinho por quem curtiu o Reels do Kit Natal",
    )
    await expect(composer).toHaveValue(
      "Mude no plano: troque o remarketing de carrinho por quem curtiu o Reels do Kit Natal",
    )
    await expect(args.onApprove).not.toHaveBeenCalled()
  },
}

export const SendError: Story = {
  name: "Erro ao enviar",
  args: { status: "error" },
  play: async ({ canvas, args }) => {
    const toggle = canvas.getByRole("button", {
      name: /Plano para aprovar/,
      expanded: true,
    })
    await expect(toggle).toHaveAccessibleDescription(
      "Não deu para enviar a resposta ao plano.",
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await expect(args.onApprove).not.toHaveBeenCalled()
  },
}

/* Um `error` vazio (false, null) vindo do app não é falha: o sim continua sendo aprovar o plano. */
export const EmptyError: Story = {
  name: "Sem erro (error vazio)",
  args: { error: false },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.queryByRole("button", { name: "Tentar de novo" }),
    ).toBeNull()
    await userEvent.click(canvas.getByRole("button", { name: "Aprovar plano" }))
    await expect(args.onApprove).toHaveBeenCalledOnce()
    await expect(args.onRetry).not.toHaveBeenCalled()
  },
}

/* Plano comprido: a área para em 288px e rola; os números da lista ficam no tom fraco, com algarismos de largura fixa. */
export const LongPlan: Story = {
  name: "Plano comprido (rola)",
  args: { children: longPlan },
  play: async ({ canvas, canvasElement }) => {
    const region = canvas.getByRole("region", { name: "Plano da campanha" })
    await expect(region.clientHeight).toBeLessThanOrEqual(288)
    await expect(region.scrollHeight).toBeGreaterThan(region.clientHeight)
    region.scrollTop = region.scrollHeight
    await waitFor(() => expect(region.scrollTop).toBeGreaterThan(0))
    region.scrollTop = 0

    const probe = document.createElement("span")
    probe.className = "text-faint-foreground"
    canvasElement.append(probe)
    const faint = getComputedStyle(probe).color
    probe.remove()
    const marker = getComputedStyle(
      region.querySelector("ol > li") as Element,
      "::marker",
    )
    await expect(marker.color).toBe(faint)
    await expect(marker.fontVariantNumeric).toBe("tabular-nums")
  },
}

/* Um pedido que volta com a conversa passa `announce={false}` e não é lido de novo. */
export const Restored: Story = {
  name: "Restaurado com a conversa",
  args: { announce: false },
  play: async ({ canvas }) => {
    const banner = canvas.getByRole("region", { name: "Plano para aprovar" })
    await new Promise((resolve) => window.setTimeout(resolve, 400))
    await expect(
      banner.querySelector("[data-slot=request-banner-announcer]")?.textContent,
    ).toBe("")
  },
}
