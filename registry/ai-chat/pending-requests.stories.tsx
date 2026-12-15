import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconBrandInstagram, IconLock } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { ActionApproval } from "./action-approval"
import {
  PendingRequests,
  type PendingRequestsProps,
  type QueueFilter,
  type ReplyAction,
  type ReplyItem,
  type ReplyStatus,
} from "./pending-requests"
import { WorkRow } from "./work-row"

const NOW = new Date(2026, 11, 12, 15, 0)
const ago = (minutes: number) => new Date(NOW.getTime() - minutes * 60_000)
const INSTAGRAM = {
  name: "Instagram",
  icon: IconBrandInstagram,
  directLabel: "Mandar no direct",
}

const MARI: ReplyItem = {
  id: "mari",
  platform: INSTAGRAM,
  author: "@mari.souza",
  postedAt: ago(12),
  intent: "reclamação",
  intentTone: "negative",
  comment: "Meu kit chegou sem o sérum.",
  reply:
    "Oi, Mari! Sentimos muito. Já te chamamos no direct para enviar o sérum hoje.",
}

const CAROL: ReplyItem = {
  id: "carol",
  platform: INSTAGRAM,
  author: "@carol.lima",
  postedAt: ago(20),
  intent: "dúvida de preço",
  comment: "Quanto tá o kit? Vem com nécessaire?",
  reply:
    "Oi, Carol! O Kit Natal sai por R$ 189,90 e já vem com a nécessaire. O link está na bio.",
}

const BIA: ReplyItem = {
  id: "bia",
  platform: INSTAGRAM,
  author: "@bia.ferraz",
  postedAt: ago(34),
  intent: "reação ao produto",
  intentTone: "negative",
  comment: "Tive alergia com o sérum, meu rosto ficou todo vermelho.",
}

const JOAO: ReplyItem = {
  id: "joao",
  platform: INSTAGRAM,
  author: "@joao.pedro",
  postedAt: ago(60),
  intent: "dúvida",
  comment: "Vocês testam em animais?",
  reply:
    "Oi, João! Não testamos em animais, e todos os produtos Lumi são veganos.",
}

const FILTERS: QueueFilter[] = [
  { value: "all", label: "Todos" },
  {
    value: "negative",
    label: "Negativos",
    match: (item) => item.intentTone === "negative",
  },
  {
    value: "questions",
    label: "Perguntas",
    match: (item) => item.intent.startsWith("dúvida"),
  },
  {
    value: "open",
    label: "Sem resposta",
    match: (item) => !item.status || item.status === "suggested",
  },
]

const NEXT: Partial<Record<ReplyAction, ReplyStatus>> = {
  send: "queued",
  skip: "skipped",
  hide: "hidden",
  forward: "forwarded",
  undo: "suggested",
}

const approvable = (item: ReplyItem) =>
  item.reply !== undefined &&
  (!item.status || item.status === "suggested" || item.status === "queued")

/* O papel do app: guarda os itens e troca o status quando a fila pede. */
function Inbox(args: PendingRequestsProps) {
  const [items, setItems] = React.useState(args.items)
  const update = (id: string, patch: Partial<ReplyItem>) =>
    setItems((list) =>
      list.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    )
  const queued = items.filter((item) => item.status === "queued").length
  return (
    <PendingRequests
      {...args}
      items={items}
      approvedCount={
        args.approvedCount === undefined
          ? undefined
          : args.approvedCount + queued
      }
      onAction={(action, item) => {
        args.onAction?.(action, item)
        const status = NEXT[action]
        if (!status) return
        const note =
          action === "forward" ? "Júlia, do SAC, foi avisada" : item.note
        update(item.id, { status, note })
      }}
      onReplyChange={(id, reply) => {
        args.onReplyChange?.(id, reply)
        update(id, { reply })
      }}
      onApproveAll={
        args.onApproveAll &&
        ((checked) => {
          args.onApproveAll?.(checked)
          setItems((list) =>
            list.map((item) =>
              approvable(item)
                ? { ...item, status: checked ? "queued" : "suggested" }
                : item,
            ),
          )
        })
      }
    />
  )
}

const meta = {
  title: "AI Chat/Pedidos/Fila de respostas",
  component: PendingRequests,
  tags: ["autodocs"],
  args: {
    items: [CAROL],
    now: NOW,
    onAction: fn(),
    onReplyChange: fn(),
    onEditingChange: fn(),
  },
  render: (args) => <Inbox {...args} />,
  decorators: [
    (Story) => (
      <div className="w-[min(744px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PendingRequests>

export default meta
type Story = StoryObj<typeof meta>

const announcer = (root: HTMLElement) =>
  root.querySelector("[data-slot=request-announcer]")

/* A fila inteira: filtros, J e K entre os itens, Enter manda para a fila e Desfazer volta. */
export const Suggested: Story = {
  name: "Sugerida",
  args: {
    title: "32 comentários novos",
    summary: "5 precisam de atenção",
    filters: FILTERS,
    items: [MARI, CAROL, BIA, JOAO],
    approvedCount: 12,
    onApproveAll: fn(),
    onSendApproved: fn(),
    onFilterChange: fn(),
  },
  play: async ({ args, canvas, canvasElement }) => {
    const mari = canvas.getByRole("article", {
      name: "@mari.souza, reclamação",
    })
    const bia = canvas.getByRole("article", { name: /@bia.ferraz/ })
    await expect(
      within(bia).getByRole("button", { name: "Pular" }),
    ).toBeVisible()
    await expect(within(bia).queryByText(/não sugere resposta/)).toBeNull()
    const carol = canvas.getByRole("article", {
      name: "@carol.lima, dúvida de preço",
    })
    mari.focus()
    await userEvent.keyboard("j")
    await expect(carol).toHaveFocus()
    await userEvent.keyboard("k")
    await expect(mari).toHaveFocus()

    await userEvent.click(canvas.getByRole("radio", { name: "Negativos" }))
    await expect(args.onFilterChange).toHaveBeenLastCalledWith("negative")
    await expect(canvas.getAllByRole("article")).toHaveLength(2)
    await userEvent.click(canvas.getByRole("radio", { name: "Todos" }))
    await expect(canvas.getAllByRole("article")).toHaveLength(4)

    const item = canvas.getByRole("article", {
      name: "@carol.lima, dúvida de preço",
    })
    item.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onAction).toHaveBeenLastCalledWith(
      "send",
      expect.objectContaining({ id: "carol" }),
    )
    await expect(within(item).getByText("Na fila para enviar")).toBeVisible()
    await expect(announcer(canvasElement)).toHaveTextContent(
      "@carol.lima: na fila para enviar.",
    )
    await expect(item).toHaveFocus()
    await expect(
      canvas.getByRole("button", { name: "Enviar 13 aprovadas" }),
    ).toBeVisible()

    await userEvent.click(
      within(item).getByRole("button", { name: "Desfazer" }),
    )
    await expect(announcer(canvasElement)).toHaveTextContent(
      "@carol.lima voltou para a fila.",
    )
    await expect(
      within(item).getByRole("button", { name: "Enviar" }),
    ).toBeVisible()

    const all = canvas.getByRole("checkbox", {
      name: "Aprovar todas as sugeridas",
    })
    await expect(all).toHaveAttribute("data-variant", "neutral")
    await userEvent.click(all)
    await expect(args.onApproveAll).toHaveBeenLastCalledWith(true)
    await expect(announcer(canvasElement)).toHaveTextContent(
      "3 respostas na fila para enviar.",
    )
    await expect(
      canvas.getByRole("button", { name: "Enviar 15 aprovadas" }),
    ).toBeVisible()
    await userEvent.click(all)
    await expect(args.onApproveAll).toHaveBeenLastCalledWith(false)
    await expect(announcer(canvasElement)).toHaveTextContent(
      "3 comentários voltaram para a fila.",
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Enviar 12 aprovadas" }),
    )
    await expect(args.onSendApproved).toHaveBeenCalledOnce()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* O onKeyDown do app roda antes e não tira as teclas da fila: J anda e Enter manda para a fila. */
export const OwnKeyDown: Story = {
  name: "Com onKeyDown do app",
  args: { items: [MARI, CAROL], onKeyDown: fn() },
  play: async ({ args, canvas }) => {
    const mari = canvas.getByRole("article", { name: /@mari.souza/ })
    const carol = canvas.getByRole("article", { name: /@carol.lima/ })
    mari.focus()
    await userEvent.keyboard("j")
    await expect(args.onKeyDown).toHaveBeenCalled()
    await expect(carol).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onAction).toHaveBeenLastCalledWith(
      "send",
      expect.objectContaining({ id: "carol" }),
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Esc fecha sem salvar; E reabre pelo teclado e Salvar troca a resposta. */
export const Editing: Story = {
  name: "Editando",
  args: { defaultEditing: "carol" },
  play: async ({ args, canvas, canvasElement }) => {
    const field = canvas.getByRole("textbox", {
      name: "Editar resposta para @carol.lima",
    })
    await waitFor(() => expect(field).toHaveFocus())
    await expect(field).toHaveValue(CAROL.reply)

    await userEvent.keyboard("{Escape}")
    await expect(args.onEditingChange).toHaveBeenLastCalledWith(null)
    const item = canvas.getByRole("article")
    await waitFor(() => expect(item).toHaveFocus())

    await userEvent.keyboard("e")
    const again = await canvas.findByRole("textbox")
    await userEvent.clear(again)
    await userEvent.type(
      again,
      "Oi, Carol! O Kit Natal sai por R$ 189,90, já vem com a nécessaire e tem frete sem custo até 20/12. O link está na bio.",
    )
    await userEvent.click(canvas.getByRole("button", { name: "Salvar" }))
    await expect(args.onReplyChange).toHaveBeenLastCalledWith(
      "carol",
      expect.stringContaining("frete sem custo"),
    )
    await expect(announcer(canvasElement)).toHaveTextContent(
      "Resposta para @carol.lima salva.",
    )
    await expect(canvas.getByText(/frete sem custo/)).toBeVisible()
    await waitFor(() => expect(item).toHaveFocus())
    await userEvent.keyboard("e")
    const reopened = (await canvas.findByRole("textbox")) as HTMLTextAreaElement
    await expect(reopened.value).toContain("frete sem custo")
  },
}

/* Desfazer devolve as ações; Enter no item manda de novo para a fila. */
export const Queued: Story = {
  name: "Aprovada (na fila)",
  args: { items: [{ ...JOAO, status: "queued" }] },
  play: async ({ args, canvas }) => {
    const item = canvas.getByRole("article", {
      name: "@joao.pedro, dúvida, na fila para enviar",
    })
    await expect(within(item).getByText("Na fila para enviar")).toBeVisible()
    await expect(canvas.queryByRole("button", { name: "Enviar" })).toBeNull()

    await userEvent.click(canvas.getByRole("button", { name: "Desfazer" }))
    await expect(args.onAction).toHaveBeenLastCalledWith(
      "undo",
      expect.objectContaining({ id: "joao" }),
    )
    await expect(canvas.getByRole("button", { name: "Enviar" })).toBeVisible()
    item.focus()
    await userEvent.keyboard("{Enter}")
    await expect(canvas.getByText("Na fila para enviar")).toBeVisible()
    item.blur()
  },
}

export const Sent: Story = {
  name: "Enviada (com link)",
  args: {
    items: [
      {
        ...CAROL,
        status: "sent",
        sentAt: new Date(2026, 11, 12, 14, 41),
        href: "https://www.instagram.com/lumicosmeticos/",
      },
    ],
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("article", {
        name: "@carol.lima, dúvida de preço, respondido",
      }),
    ).toBeVisible()
    await expect(canvas.getByText(/Respondido às/)).toHaveTextContent(
      "Respondido às 14:41",
    )
    const link = canvas.getByRole("link", { name: /Ver no Instagram/ })
    await expect(link).toHaveAttribute("target", "_blank")
    await expect(canvas.queryByRole("button", { name: "Desfazer" })).toBeNull()
  },
}

/* Pulado fica apagado; S no item pula de novo depois do Desfazer. */
export const Skipped: Story = {
  name: "Pulada",
  args: {
    items: [
      {
        ...JOAO,
        id: "lu",
        author: "@lu.andrade",
        intent: "elogio",
        comment: "Amei a nécessaire!",
        reply: "Que bom, Lu! Ela foi feita só para o Natal.",
        status: "skipped",
      },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("Amei a nécessaire!")).toHaveClass(
      "text-muted-foreground",
    )
    await userEvent.click(canvas.getByRole("button", { name: "Desfazer" }))
    const item = canvas.getByRole("article")
    item.focus()
    await userEvent.keyboard("s")
    await expect(canvas.getByText("Pulado, sem resposta")).toBeVisible()
    await expect(item).toHaveAccessibleName("@lu.andrade, elogio, pulado")
    item.blur()
  },
}

export const Forwarded: Story = {
  name: "Encaminhada ao atendimento",
  args: { items: [MARI] },
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Encaminhar ao atendimento" }),
    )
    await expect(args.onAction).toHaveBeenLastCalledWith(
      "forward",
      expect.objectContaining({ id: "mari" }),
    )
    await expect(
      canvas.getByText(
        "Encaminhado ao atendimento: Júlia, do SAC, foi avisada",
      ),
    ).toBeVisible()
    await expect(announcer(canvasElement)).toHaveTextContent(
      "encaminhado ao atendimento: Júlia, do SAC, foi avisada.",
    )
    await expect(canvas.queryByText(/Sentimos muito/)).toBeNull()
    await expect(canvas.getByRole("button", { name: "Desfazer" })).toBeVisible()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Ocultar marca o comentário para sumir quando a fila for enviada; Desfazer volta. */
export const Hidden: Story = {
  name: "Ocultada",
  args: { items: [JOAO] },
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Ocultar" }))
    await expect(args.onAction).toHaveBeenLastCalledWith(
      "hide",
      expect.objectContaining({ id: "joao" }),
    )
    await expect(
      canvas.getByText("Vai ser ocultado ao enviar a fila"),
    ).toBeVisible()
    await expect(announcer(canvasElement)).toHaveTextContent(
      "@joao.pedro: vai ser ocultado ao enviar a fila.",
    )
    await expect(canvas.getByRole("button", { name: "Desfazer" })).toBeVisible()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Numa autonomia que não deixa enviar, o Enter no item não manda nada; o S ainda pula. */
export const NoSendAutonomy: Story = {
  name: "Autonomia sem envio",
  args: {
    items: [{ ...CAROL, actions: ["edit", "skip", "hide", "forward"] }],
  },
  play: async ({ args, canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Enviar" })).toBeNull()
    const item = canvas.getByRole("article")
    item.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onAction).not.toHaveBeenCalled()
    await expect(canvas.queryByText("Na fila para enviar")).toBeNull()
    await userEvent.keyboard("s")
    await expect(args.onAction).toHaveBeenLastCalledWith(
      "skip",
      expect.objectContaining({ id: "carol" }),
    )
    await expect(canvas.getByText("Pulado, sem resposta")).toBeVisible()
    item.blur()
  },
}

export const Failed: Story = {
  name: "Falhou ao enviar",
  args: {
    items: [
      {
        ...JOAO,
        id: "tati",
        author: "@tati.gomes",
        postedAt: ago(180),
        comment: "Tem na loja de Pinheiros?",
        reply: "Oi, Tati! Tem sim, e dá para retirar no mesmo dia.",
        status: "failed",
        note: "o comentário foi apagado.",
      },
    ],
  },
  play: async ({ args, canvas }) => {
    await expect(
      within(canvas.getByRole("article")).getByRole("status"),
    ).toHaveTextContent("Não deu para enviar: o comentário foi apagado.")
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await expect(args.onAction).toHaveBeenLastCalledWith(
      "retry",
      expect.objectContaining({ id: "tati" }),
    )
    await expect(
      canvas.getByRole("button", { name: "Mandar no direct" }),
    ).toBeVisible()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Sem sugestão: só alguém da equipe responde, e o Cancelar devolve o foco ao item. */
export const Sensitive: Story = {
  name: "Sensível (precisa de humano)",
  args: {
    items: [{ ...BIA, actions: ["forward", "edit"] }],
    sensitiveHint:
      "O Community manager não sugere resposta para saúde, ameaça ou dado pessoal.",
  },
  play: async ({ canvas }) => {
    const item = canvas.getByRole("article", {
      name: "@bia.ferraz, reação ao produto, precisa de humano",
    })
    await expect(within(item).getByText("Precisa de humano")).toBeVisible()
    await expect(canvas.queryByRole("button", { name: "Enviar" })).toBeNull()
    await expect(canvas.queryByRole("button", { name: "Pular" })).toBeNull()

    await userEvent.click(
      canvas.getByRole("button", { name: "Escrever resposta" }),
    )
    const field = canvas.getByRole("textbox", {
      name: "Escrever resposta para @bia.ferraz",
    })
    await waitFor(() => expect(field).toHaveFocus())
    await expect(canvas.getByRole("button", { name: "Salvar" })).toBeDisabled()
    await userEvent.click(canvas.getByRole("button", { name: "Cancelar" }))
    await waitFor(() => expect(item).toHaveFocus())
    await expect(
      canvas.getByText(
        "O Community manager não sugere resposta para saúde, ameaça ou dado pessoal.",
      ),
    ).toBeVisible()
    item.blur()
  },
}

const batchApproved = fn()

/* O envio em lote: o app pede a aprovação do lote uma vez, responde por item, e o leitor de tela ouve o resumo por status. */
function BatchInbox(args: PendingRequestsProps) {
  const [items, setItems] = React.useState(args.items)
  const [asking, setAsking] = React.useState<"pending" | "approved">()
  const approved = React.useRef<() => void>(undefined)
  const settle = (next: (item: ReplyItem) => Partial<ReplyItem>) =>
    new Promise<void>((resolve) =>
      window.setTimeout(() => {
        setItems((list) => list.map((item) => ({ ...item, ...next(item) })))
        resolve()
      }, 300),
    )
  const asked = () =>
    new Promise<void>((resolve) => {
      approved.current = resolve
      setAsking("pending")
    })
  return (
    <div className="grid gap-3">
      <PendingRequests
        {...args}
        items={items}
        onSendApproved={async () => {
          args.onSendApproved?.()
          await asked()
          return settle((item) => {
            if (item.status !== "queued") return {}
            return item.id === "mari"
              ? { status: "failed", note: "o comentário foi apagado." }
              : { status: "sent", sentAt: new Date(2026, 11, 12, 14, 41) }
          })
        }}
        onAction={(action, item) => {
          args.onAction?.(action, item)
          if (action !== "retry") return undefined
          return settle((other) =>
            other.id === item.id ? { status: "sent", sentAt: NOW } : {},
          )
        }}
      />
      {asking && (
        <ActionApproval
          summary="Responder 2 comentários no Instagram"
          title="Responder 2 comentários no Instagram"
          approveLabel="Responder 2 comentários"
          denyLabel="Não responder"
          status={asking}
          resolution={
            <WorkRow
              icon={IconLock}
              verb="Aprovado por você: responder 2 comentários"
            />
          }
          onApprove={() => {
            batchApproved()
            setAsking("approved")
            approved.current?.()
          }}
        />
      )}
    </div>
  )
}

/* Uma enviada e uma que falhou no mesmo lote; Tentar de novo devolve o foco ao item. */
export const SendBatch: Story = {
  name: "Envio em lote (enviada e falha)",
  args: {
    title: "32 comentários novos",
    items: [
      { ...MARI, status: "queued" },
      { ...CAROL, status: "queued" },
    ],
    onSendApproved: fn(),
  },
  render: (args) => <BatchInbox {...args} />,
  play: async ({ args, canvas, canvasElement }) => {
    batchApproved.mockClear()
    const send = canvas.getByRole("button", { name: "Enviar 2 aprovadas" })
    await userEvent.click(send)
    await expect(args.onSendApproved).toHaveBeenCalledOnce()
    const approve = await canvas.findByRole("button", {
      name: "Responder 2 comentários",
    })
    await expect(canvas.queryByText(/Respondido/)).toBeNull()
    await userEvent.click(approve)
    await expect(batchApproved).toHaveBeenCalledOnce()
    await waitFor(() =>
      expect(announcer(canvasElement)).toHaveTextContent(
        "1 resposta não foi enviada, 1 resposta enviada.",
      ),
    )
    await expect(batchApproved).toHaveBeenCalledOnce()
    const sent = canvas.getByRole("button", {
      name: "Nada aprovado para enviar",
    })
    await expect(sent).toHaveAttribute("aria-disabled", "true")
    await expect(
      canvas.getByText("Aprovado por você: responder 2 comentários"),
    ).toBeVisible()

    const mari = canvas.getByRole("article", { name: /@mari.souza/ })
    await userEvent.click(
      within(mari).getByRole("button", { name: "Tentar de novo" }),
    )
    await expect(args.onAction).toHaveBeenLastCalledWith(
      "retry",
      expect.objectContaining({ id: "mari" }),
    )
    await waitFor(() =>
      expect(announcer(canvasElement)).toHaveTextContent(
        "@mari.souza: respondido.",
      ),
    )
    await waitFor(() => expect(mari).toHaveFocus())
    mari.blur()
  },
}

const within360 = (inner: Element, outer: Element) => {
  const a = inner.getBoundingClientRect()
  const b = outer.getBoundingClientRect()
  return a.left >= b.left && a.right <= b.right
}

/* Numa tela de 360px os filtros descem para uma linha própria e as etiquetas quebram sem cortar o autor. */
export const Narrow: Story = {
  name: "Celular (360px)",
  args: {
    title: "32 comentários novos",
    summary: "5 precisam de atenção",
    filters: FILTERS,
    items: [BIA],
  },
  decorators: [
    (Story) => (
      <div className="w-[328px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const card = canvasElement.querySelector("[data-slot=chat-card]") as Element
    const group = canvas.getByRole("radiogroup", { name: "Filtrar" })
    await expect(within360(group.parentElement as Element, card)).toBe(true)
    await expect(
      canvas.getByText("32 comentários novos").getBoundingClientRect().width,
    ).toBeGreaterThan(100)
    await expect(
      canvas.getByText("@bia.ferraz").getBoundingClientRect().width,
    ).toBeGreaterThan(40)
    await expect(within360(canvas.getByText("Precisa de humano"), card)).toBe(
      true,
    )
    await userEvent.click(canvas.getByRole("radio", { name: "Sem resposta" }))
    await expect(
      canvas.getByRole("radio", { name: "Sem resposta" }),
    ).toBeChecked()
    await userEvent.click(canvas.getByRole("radio", { name: "Todos" }))
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}
