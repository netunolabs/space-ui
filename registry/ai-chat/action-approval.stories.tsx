import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrandInstagram,
  IconCircleCheck,
  IconLink,
  IconLock,
  IconPhoto,
  IconUserShare,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import {
  ActionApproval,
  type ActionApprovalProps,
  type ApprovalChoice,
  ApprovalFacts,
  ApprovalPost,
  type ApprovalStatus,
} from "./action-approval"
import { WorkRow } from "./work-row"

const NOW = "2026-12-10T14:32:00-03:00"

/* A captura sai depois do play: espera a camada terminar de entrar. */
const settle = (node: HTMLElement) =>
  waitFor(() => {
    expect(node).not.toHaveAttribute("data-starting-style")
    expect(node.getAnimations()).toHaveLength(0)
  })

const post = (
  <ApprovalPost
    images={[sampleImages[0], sampleImages[2], sampleImages[3]]}
    icon={IconBrandInstagram}
    meta="@lumicosmeticos · Carrossel com 3 imagens"
    caption="Presenteie quem você ama com o Kit Natal Lumi: sérum, hidratante e máscara facial numa nécessaire exclusiva. #KitNatalLumi #PresenteDeNatal"
    previewHref="#previa-do-post"
  />
)

const meta = {
  title: "AI Chat/Pedidos/Aprovação de ação",
  component: ActionApproval,
  tags: ["autodocs"],
  args: {
    summary: "Publicar no Instagram @lumicosmeticos",
    title: "Publicar no Instagram @lumicosmeticos agora",
    audience: "Visível para 12,4 mil seguidores",
    approveLabel: "Publicar 1 post",
    denyLabel: "Não publicar",
    reasonPrompt: "Não publicar. Quer dizer o motivo ao Community manager?",
    reasonPlaceholder:
      "Por exemplo: prefiro publicar depois do Reels de amanhã",
    children: post,
    onApprove: fn(),
    onSchedule: fn(),
    onDeny: fn(),
    onDelegate: fn(),
    onRemind: fn(),
    onCancelRequest: fn(),
    onDismiss: fn(),
    onRetry: fn(),
  },
  argTypes: {
    status: {
      control: "select",
      options: [
        "pending",
        "resolving",
        "waiting",
        "approved",
        "declined",
        "expired",
        "error",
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
} satisfies Meta<typeof ActionApproval>

export default meta
type Story = StoryObj<typeof meta>

const delegates = [
  { id: "ana", label: "Ana Ribeiro, da sua equipe", icon: IconUserShare },
  { id: "cliente", label: "Cliente, por link", icon: IconLink },
]

/* O que fica na conversa: o registro do pedido e o recibo (de outros lotes) entram por `resolution`. */
const approvedRecord = (
  <>
    <WorkRow icon={IconLock} verb="Aprovado por você: publicar no Instagram" />
    <WorkRow
      icon={IconCircleCheck}
      iconTone="success"
      tone="strong"
      verb="Publicado no Instagram às 14:33"
    />
  </>
)

const declinedRecord = (reason?: string) => (
  <>
    <WorkRow icon={IconLock} verb="Recusado: publicar no Instagram" />
    {reason && (
      <p className="mr-2 mb-1 ml-[30px] border-l-2 border-border pl-2.5 text-[13px] leading-[18px] text-muted-foreground">
        {reason}
      </p>
    )}
  </>
)

/* A conversa de verdade: o app troca o status quando a resposta volta. */
function Flow(args: ActionApprovalProps) {
  const [status, setStatus] = React.useState<ApprovalStatus>("pending")
  const [choice, setChoice] = React.useState<ApprovalChoice>()
  const [reason, setReason] = React.useState<string>()
  const answer = (next: ApprovalChoice, done: ApprovalStatus) => {
    setChoice(next)
    setStatus("resolving")
    window.setTimeout(() => setStatus(done), 300)
  }
  return (
    <ActionApproval
      {...args}
      status={status}
      choice={choice}
      onApprove={() => {
        args.onApprove?.()
        answer("approve", "approved")
      }}
      onDeny={(text) => {
        args.onDeny?.(text)
        setReason(text)
        answer("deny", "declined")
      }}
      resolution={
        status === "approved" ? approvedRecord : declinedRecord(reason)
      }
      announcement={
        {
          approved: "Aprovado. O post foi publicado no Instagram.",
          declined: "Recusado. Nada foi publicado.",
        }[status as "approved" | "declined"]
      }
    />
  )
}

/* O Tab começa na prévia; o ⋯ pede a outra pessoa, e o Esc fecha só o menu. */
export const WaitingForYou: Story = {
  name: "Aguardando você",
  args: { delegates },
  play: async ({ canvas, args }) => {
    const banner = canvas.getByRole("region", { name: "Aprovação necessária" })
    await expect(banner).toHaveAttribute("data-open")
    banner.tabIndex = -1
    banner.focus()
    await userEvent.keyboard("aps{Enter}y")
    banner.removeAttribute("tabindex")
    canvas.getByRole("button", { name: "Ocultar detalhes" }).focus()
    await userEvent.keyboard("aps")
    await expect(args.onApprove).not.toHaveBeenCalled()
    await expect(args.onSchedule).not.toHaveBeenCalled()
    await expect(args.onDeny).not.toHaveBeenCalled()
    await expect(banner).toHaveAttribute("data-open")
    await userEvent.tab()
    await expect(canvas.getByRole("link", { name: "Ver prévia" })).toHaveFocus()
    await expect(
      canvas.getByRole("img", { name: sampleImages[0].alt }),
    ).toBeVisible()

    await userEvent.click(canvas.getByRole("button", { name: "Mais opções" }))
    const page = within(document.body)
    const menu = await page.findByRole("menu")
    await waitFor(() =>
      expect(within(menu).getByText("Pedir aprovação a…")).toBeVisible(),
    )
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(page.queryByRole("menu")).toBeNull())
    await expect(banner).toHaveAttribute("data-open")

    await userEvent.click(canvas.getByRole("button", { name: "Mais opções" }))
    await userEvent.click(
      await page.findByRole("menuitem", { name: "Ana Ribeiro, da sua equipe" }),
    )
    await expect(args.onDelegate).toHaveBeenCalledWith("ana")

    await userEvent.click(canvas.getByRole("button", { name: "Agendar" }))
    await expect(args.onSchedule).toHaveBeenCalledOnce()
    await userEvent.click(
      canvas.getByRole("button", { name: "Publicar 1 post" }),
    )
    await expect(args.onApprove).toHaveBeenCalledOnce()
  },
}

const comment = (user: string, when: string, text: string, reply: string) => (
  <div className="grid gap-1 border-t border-border-subtle px-3 py-2.5 text-[13px] leading-[18px] first:border-t-0">
    <p className="text-foreground">
      {user} <span className="text-faint-foreground">· {when}</span>
    </p>
    <p className="text-muted-foreground">{text}</p>
    <p className="border-l-2 border-netuno pl-2.5 text-foreground">{reply}</p>
  </div>
)

/* Risco baixo: a pessoa pode deixar de ser perguntada nesta conversa. */
export const LowRisk: Story = {
  name: "Risco baixo, com não perguntar de novo",
  args: {
    summary: "Responder 4 comentários no Instagram",
    title: "Responder 4 comentários no Instagram",
    audience: "Visível para quem abrir os comentários do post do Kit Natal",
    approveLabel: "Responder 4 comentários",
    denyLabel: "Não responder",
    extraAction: { label: "Revisar um por um", onClick: fn() },
    onSchedule: undefined,
    dontAskAgain: {
      label:
        "Não perguntar de novo para respostas a comentários nesta conversa",
      onCheckedChange: fn(),
    },
    children: (
      <>
        {comment(
          "@carol.lima",
          "há 20 min",
          "Quanto tá o kit? Vem com nécessaire?",
          "Oi, Carol! O Kit Natal sai por R$ 189,90 e já vem com a nécessaire. O link está na bio.",
        )}
        {comment(
          "@joao.pedro",
          "há 34 min",
          "Vocês testam em animais?",
          "Oi, João! Não testamos em animais, e todos os produtos Lumi são veganos.",
        )}
        <p className="border-t border-border-subtle px-3 py-2 text-[13px] text-muted-foreground">
          e mais 2 respostas
        </p>
      </>
    ),
  },
  play: async ({ canvas, args }) => {
    const box = canvas.getByRole("checkbox", { name: /Não perguntar de novo/ })
    await userEvent.click(canvas.getByText(/Não perguntar de novo/))
    await expect(box).toHaveAttribute("aria-checked", "true")
    await expect(box).toHaveAttribute("data-variant", "neutral")
    await expect(args.dontAskAgain?.onCheckedChange).toHaveBeenCalledWith(true)
    await userEvent.click(
      canvas.getByRole("button", { name: "Revisar um por um" }),
    )
    await expect(args.extraAction?.onClick).toHaveBeenCalledOnce()
  },
}

/* Quem aprova é a Ana: lembrar troca o botão e não deixa lembrar duas vezes. */
export const WaitingForSomeone: Story = {
  name: "Aguardando outra pessoa",
  args: {
    status: "waiting",
    audience:
      "Pedido enviado para Ana Ribeiro. Você recebe um aviso quando ela responder.",
    waitingFor: {
      name: "Ana Ribeiro",
      sentAt: "2026-12-10T12:32:00-03:00",
      now: NOW,
    },
    children: undefined,
  },
  render: function Render(args) {
    const [reminded, setReminded] = React.useState(false)
    return (
      <ActionApproval
        {...args}
        reminded={reminded}
        onRemind={() => {
          args.onRemind?.()
          setReminded(true)
        }}
      />
    )
  },
  play: async ({ canvas, canvasElement, args }) => {
    const toggle = canvas.getByRole("button", { name: /Aguardando Ana/ })
    await expect(toggle).toHaveTextContent("Aguardando Ana · enviado há 2 h")
    await expect(
      canvas.getByRole("region", { name: "Aguardando Ana" }),
    ).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Lembrar" }))
    await expect(args.onRemind).toHaveBeenCalledOnce()
    const sent = canvas.getByRole("button", { name: "Lembrete enviado" })
    await expect(sent).toHaveAttribute("aria-disabled", "true")
    await expect(
      canvasElement.querySelector("[data-slot=request-live]"),
    ).toHaveTextContent("Lembrete enviado para Ana.")
    await userEvent.click(
      canvas.getByRole("button", { name: "Cancelar pedido" }),
    )
    await expect(args.onCancelRequest).toHaveBeenCalledOnce()
  },
}

/* Pedir a outra pessoa e cancelar o pedido trocam os botões: o foco vai ao cabeçalho, que diz a etapa nova. */
export const StepKeepsFocus: Story = {
  name: "Trocar de etapa leva o foco ao cabeçalho",
  args: { delegates, children: undefined },
  render: function Render(args) {
    const [status, setStatus] = React.useState<ApprovalStatus>("pending")
    return (
      <ActionApproval
        {...args}
        status={status}
        waitingFor={{ name: "Ana Ribeiro", sentAt: NOW, now: NOW }}
        onDelegate={() => setStatus("waiting")}
        onCancelRequest={() => setStatus("pending")}
      />
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Mais opções" }))
    const page = within(document.body)
    await userEvent.click(
      await page.findByRole("menuitem", { name: "Ana Ribeiro, da sua equipe" }),
    )
    const waiting = await canvas.findByRole("button", {
      name: /Aguardando Ana/,
    })
    await waitFor(() => expect(waiting).toHaveFocus())

    canvas.getByRole("button", { name: "Cancelar pedido" }).focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Aprovação necessária" }),
      ).toHaveFocus(),
    )
  },
}

/* A volta fica no botão escolhido; os outros desligam, sem tirar o foco do lugar. */
export const Resolving: Story = {
  name: "Resolvendo",
  args: {
    status: "resolving",
    choice: "approve",
    delegates,
    children: undefined,
  },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("region", { name: "Aprovação necessária" }),
    ).toHaveAttribute("aria-busy", "true")
    const publish = canvas.getByRole("button", { name: "Publicar 1 post" })
    await expect(publish).toHaveAttribute("data-busy")
    await expect(publish.querySelector("[data-slot=spinner]")).not.toBeNull()
    for (const name of ["Não publicar", "Agendar", "Publicar 1 post"])
      await expect(canvas.getByRole("button", { name })).toHaveAttribute(
        "aria-disabled",
        "true",
      )
    publish.focus()
    await userEvent.keyboard("{Enter}")
    await expect(publish).toHaveFocus()
    await expect(args.onApprove).not.toHaveBeenCalled()
  },
}

/* Aprovar troca a faixa pelo registro e pelo recibo, e o leitor de tela ouve o resultado. */
export const Approved: Story = {
  name: "Aprovada",
  args: { children: undefined },
  render: (args) => <Flow {...args} />,
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Publicar 1 post" }),
    )
    await expect(args.onApprove).toHaveBeenCalledOnce()
    await expect(
      canvas.getByRole("button", { name: "Publicar 1 post" }),
    ).toHaveAttribute("data-busy")
    const receipt = await canvas.findByText("Publicado no Instagram às 14:33")
    await expect(receipt).toBeVisible()
    await expect(
      canvas.queryByRole("region", { name: "Aprovação necessária" }),
    ).toBeNull()
    await waitFor(() =>
      expect(document.activeElement).toHaveAttribute("data-status", "approved"),
    )
    await expect(
      canvas
        .getByText("Aprovado. O post foi publicado no Instagram.")
        .closest("[data-slot=request-live]"),
    ).toHaveAttribute("aria-live", "polite")
  },
}

const reasonPrompt = "Não publicar. Quer dizer o motivo ao Community manager?"
const reasonText = "Prefiro publicar depois do Reels de amanhã, às 18h."

/* O campo do motivo leva o nome da pergunta e fica com o foco; o Alt+A dentro dele não pula para a faixa. */
export const WritingReason: Story = {
  name: "Recusada: escrevendo o motivo",
  render: (args) => <Flow {...args} />,
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Não publicar" }))
    const field = canvas.getByRole("textbox", { name: reasonPrompt })
    await waitFor(() => expect(field).toHaveFocus())
    await expect(field).toHaveAccessibleDescription("Opcional")
    await userEvent.keyboard("{Alt>}a{/Alt}")
    await expect(field).toHaveFocus()
    await userEvent.clear(field)
    await userEvent.type(field, reasonText)
    await expect(args.onDeny).not.toHaveBeenCalled()
  },
}

/* Recusar abre o motivo, com o foco no campo; o motivo vai para o agente e fica citado no registro. */
export const DeclinedWithNote: Story = {
  name: "Recusada com nota",
  render: (args) => <Flow {...args} />,
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Não publicar" }))
    const field = canvas.getByRole("textbox", { name: reasonPrompt })
    await waitFor(() => expect(field).toHaveFocus())
    await userEvent.type(field, reasonText)
    await userEvent.click(canvas.getByRole("button", { name: "Enviar motivo" }))
    await expect(args.onDeny).toHaveBeenCalledWith(reasonText)
    await expect(
      canvas.getByRole("button", { name: "Enviar motivo" }),
    ).toHaveAttribute("data-busy")
    await expect(
      canvas.getByRole("button", { name: "Pular" }),
    ).not.toHaveAttribute("data-busy")
    await expect(
      await canvas.findByText("Recusado: publicar no Instagram"),
    ).toBeVisible()
    await expect(canvas.getByText(reasonText)).toBeVisible()
    await expect(
      canvas
        .getByText("Recusado. Nada foi publicado.")
        .closest("[data-slot=request-live]"),
    ).toHaveAttribute("aria-live", "polite")
  },
}

/* O pedido muda por fora (expira, volta a pendente) com o motivo aberto: o cartão segue o status novo. */
export const ReasonThenExpired: Story = {
  name: "Expira enquanto escreve o motivo",
  render: function Render(args) {
    const [status, setStatus] = React.useState<ApprovalStatus>("pending")
    return (
      <div className="grid gap-3">
        <ActionApproval {...args} status={status} />
        <div className="flex gap-2">
          <button type="button" onClick={() => setStatus("expired")}>
            Expirar o pedido
          </button>
          <button type="button" onClick={() => setStatus("pending")}>
            Reabrir o pedido
          </button>
        </div>
      </div>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Não publicar" }))
    await expect(
      canvas.getByRole("textbox", { name: reasonPrompt }),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Expirar o pedido" }),
    )
    await expect(canvas.queryByRole("textbox")).toBeNull()
    await expect(
      canvas.getByRole("button", { name: "Escolher outro horário" }),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Reabrir o pedido" }),
    )
    await expect(canvas.queryByRole("textbox")).toBeNull()
    await expect(
      canvas.getByRole("button", { name: "Publicar 1 post" }),
    ).toBeVisible()
  },
}

/* Ver prévia rola a conversa até o bloco da prévia e leva o foco para ele, sem mexer no endereço da página. */
export const PreviewJump: Story = {
  name: "Ver prévia leva ao bloco",
  render: (args) => (
    <div className="h-[420px] overflow-auto">
      <ActionApproval {...args} />
      <div className="h-[640px]" />
      <div
        id="previa-do-post"
        className="rounded-xl border border-border p-3 text-sm text-foreground"
      >
        Prévia do carrossel do Kit Natal
      </div>
      <div className="h-[200px]" />
    </div>
  ),
  play: async ({ canvas }) => {
    const target = canvas.getByText("Prévia do carrossel do Kit Natal")
    const scroller = target.parentElement as HTMLElement
    await expect(scroller.scrollTop).toBe(0)
    const hash = window.location.hash
    await userEvent.click(canvas.getByRole("link", { name: "Ver prévia" }))
    await waitFor(() => {
      const box = target.getBoundingClientRect()
      const view = scroller.getBoundingClientRect()
      expect(box.top).toBeGreaterThanOrEqual(view.top)
      expect(box.bottom).toBeLessThanOrEqual(view.bottom)
    })
    await expect(target).toHaveFocus()
    await expect(window.location.hash).toBe(hash)
    target.blur()
  },
}

/* Um `%` solto no id não é escape válido: o link acha o bloco assim mesmo, e o tabindex sai quando o foco vai embora. */
export const PreviewJumpPercent: Story = {
  name: "Ver prévia com % no id do bloco",
  args: {
    children: (
      <ApprovalPost
        images={[sampleImages[0]]}
        icon={IconBrandInstagram}
        meta="@lumicosmeticos · Post único"
        caption="Kit Natal com 50% na segunda unidade. #KitNatalLumi"
        previewHref="#kit-natal-50%"
      />
    ),
  },
  render: (args) => (
    <div className="grid gap-3">
      <ActionApproval {...args} />
      <div
        id="kit-natal-50%"
        className="rounded-xl border border-border p-3 text-sm text-foreground"
      >
        Prévia do post de 50%
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const target = canvas.getByText("Prévia do post de 50%")
    const hash = window.location.hash
    await userEvent.click(canvas.getByRole("link", { name: "Ver prévia" }))
    await expect(target).toHaveFocus()
    await expect(window.location.hash).toBe(hash)
    target.blur()
    await expect(target).not.toHaveAttribute("tabindex")
  },
}

/* Expirada: nada saiu, e dá para escolher outro horário. */
export const Expired: Story = {
  name: "Expirada",
  args: {
    status: "expired",
    summary: "Publicar no Instagram às 12:00",
    title: "Publicar no Instagram @lumicosmeticos às 12:00",
    audience: "O horário passou sem resposta, então nada foi publicado.",
    children: undefined,
  },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("region", { name: "Aprovação expirada" }),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Escolher outro horário" }),
    )
    await expect(args.onSchedule).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "Dispensar" }))
    await expect(args.onDismiss).toHaveBeenCalledOnce()
  },
}

/* O erro fica na caixa da faixa, ligado ao cabeçalho, e o sim vira "Tentar de novo". */
export const ApplyError: Story = {
  name: "Erro ao aplicar",
  args: {
    status: "error",
    summary: "Pausar o Alcance amplo",
    title: "Pausar a campanha Alcance amplo no Meta Ads agora",
    audience: "Os anúncios param de aparecer. Dá para retomar quando quiser.",
    approveLabel: "Pausar campanha",
    denyLabel: "Não pausar",
    error:
      "O Meta Ads não respondeu e nada foi pausado. Tente de novo em alguns minutos.",
    children: (
      <ApprovalFacts
        items={[
          { label: "Campanha", value: "Alcance amplo · Natal 2026" },
          { label: "Gasto hoje", value: "R$ 412,30 de R$ 600,00" },
          { label: "Atualizado", value: "hoje, 14:20" },
        ]}
      />
    ),
  },
  play: async ({ canvas, args }) => {
    const error = canvas.getByText(/O Meta Ads não respondeu/)
    await expect(error.parentElement).toHaveAttribute("aria-live", "polite")
    const toggle = canvas.getByRole("button", { name: "Aprovação necessária" })
    await expect(toggle).toHaveAttribute("aria-describedby", error.id)
    await expect(canvas.queryByRole("button", { name: "Agendar" })).toBeNull()
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await expect(args.onRetry).toHaveBeenCalledOnce()
  },
}

/* Um `error` vazio (null, false) vindo do app não é falha: o sim e o Agendar continuam no lugar. */
export const EmptyError: Story = {
  name: "Sem erro (error vazio)",
  args: { error: null, children: undefined },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.queryByRole("button", { name: "Tentar de novo" }),
    ).toBeNull()
    await expect(canvas.getByRole("button", { name: "Agendar" })).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Publicar 1 post" }),
    )
    await expect(args.onApprove).toHaveBeenCalledOnce()
    await expect(args.onRetry).not.toHaveBeenCalled()
  },
}

/* Acima de um valor, o sim abre a confirmação que repete a mudança; só o confirmar responde. */
export const Confirmation: Story = {
  name: "Confirmação acima do limite",
  args: {
    summary: "Trocar a imagem do Kit Natal",
    title: "Trocar a imagem dos 12 anúncios do Kit Natal",
    audience: "Os anúncios voltam para a revisão do Meta Ads",
    approveLabel: "Trocar em 12 anúncios",
    denyLabel: "Não trocar",
    onSchedule: undefined,
    extraAction: { label: "Ver anúncios", icon: IconPhoto, onClick: fn() },
    children: undefined,
    confirmation: {
      title: "Trocar a imagem em 12 anúncios?",
      description:
        "Vai alterar 12 anúncios no Meta Ads, que voltam para a revisão.",
      confirmLabel: "Trocar imagem",
    },
  },
  play: async ({ canvas, args }) => {
    const approve = canvas.getByRole("button", {
      name: "Trocar em 12 anúncios",
    })
    const page = within(document.body)
    const findDialog = () =>
      page.findByRole("alertdialog", {
        name: "Trocar a imagem em 12 anúncios?",
      })
    await userEvent.click(approve)
    await userEvent.click(
      within(await findDialog()).getByRole("button", { name: "Voltar" }),
    )
    await waitFor(() => expect(page.queryByRole("alertdialog")).toBeNull())
    await expect(args.onApprove).not.toHaveBeenCalled()

    await userEvent.click(approve)
    await userEvent.click(
      within(await findDialog()).getByRole("button", { name: "Trocar imagem" }),
    )
    await waitFor(() => expect(args.onApprove).toHaveBeenCalledOnce())
    await waitFor(() => expect(page.queryByRole("alertdialog")).toBeNull())

    await userEvent.click(approve)
    await settle(await findDialog())
  },
}

const suggestions = [
  {
    date: "2026-12-11",
    time: "18:00",
    reason: "seu público mais ativo",
    activity: 1,
  },
  {
    date: "2026-12-12",
    time: "10:00",
    reason: "bom alcance no fim de semana",
    activity: 0.78,
  },
  {
    date: "2026-12-13",
    time: "19:30",
    reason: "muitos salvamentos à noite",
    activity: 0.64,
  },
]

/* Com o seletor, o "Agendar" abre o popover de agendar-publicacao; escolher responde com o horário. */
export const ScheduleFromRequest: Story = {
  name: "Agendar a partir do pedido",
  args: { schedulePicker: { now: NOW, suggestions } },
  play: async ({ canvas, args }) => {
    const trigger = canvas.getByRole("button", { name: "Agendar" })
    await userEvent.click(trigger)
    const page = within(document.body)
    const dialog = await page.findByRole("dialog", {
      name: "Agendar publicação",
    })
    await userEvent.click(within(dialog).getAllByRole("radio")[0])
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Agendar" }),
    )
    await expect(args.onSchedule).toHaveBeenCalledWith({
      date: "2026-12-11",
      time: "18:00",
    })
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    await settle(
      await page.findByRole("dialog", { name: "Agendar publicação" }),
    )
  },
}

/* O ⋯ abre "Pedir aprovação a…", com a equipe e o cliente por link. */
export const DelegateMenuOpen: Story = {
  name: "Pedir aprovação a outra pessoa",
  args: { delegates },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Mais opções" }))
    const menu = await within(document.body).findByRole("menu")
    await settle(menu)
    await expect(
      within(menu).getByRole("menuitem", { name: "Cliente, por link" }),
    ).toBeVisible()
  },
}

/* Ao abrir uma conversa com pedidos já respondidos, o registro fica no lugar e não puxa o foco. */
export const AlreadyApproved: Story = {
  name: "Aprovada, ao abrir a conversa",
  args: {
    status: "approved",
    resolution: approvedRecord,
    children: undefined,
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByText("Publicado no Instagram às 14:33"),
    ).toBeVisible()
    const record = canvasElement.querySelector("[data-status=approved]")
    await new Promise((done) => window.setTimeout(done, 100))
    await expect(record).not.toHaveFocus()
  },
}

/* Num celular, os botões da direita quebram juntos e o primário fica à direita; o post mostra 1 imagem. */
export const Phone: Story = {
  name: "No celular (360px)",
  args: { delegates },
  render: (args) => (
    <div className="w-[296px]">
      <ActionApproval {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const banner = canvas.getByRole("region", { name: "Aprovação necessária" })
    await expect(banner.scrollWidth).toBeLessThanOrEqual(banner.clientWidth)
    const publish = canvas.getByRole("button", { name: "Publicar 1 post" })
    const footer = publish.closest(
      "[data-slot=chat-card-footer]",
    ) as HTMLElement
    const edge = (node: Element) => node.getBoundingClientRect().right
    await expect(Math.abs(edge(publish) - edge(footer))).toBeLessThan(1)
    await expect(
      canvas.getByRole("img", { name: sampleImages[0].alt }),
    ).toBeVisible()
    await expect(
      canvasElement.querySelector(`img[alt="${sampleImages[2].alt}"]`),
    ).not.toBeVisible()
  },
}

let consoleError: ReturnType<typeof spyOn> | undefined

/* O carrossel pode repetir uma imagem: cada miniatura é uma, sem chave repetida para o React. */
export const RepeatedImage: Story = {
  name: "Carrossel com imagem repetida",
  args: {
    children: (
      <ApprovalPost
        images={[sampleImages[0], sampleImages[0], sampleImages[3]]}
        icon={IconBrandInstagram}
        meta="@lumicosmeticos · Carrossel com 3 imagens"
        caption="A capa volta no fim do carrossel. #KitNatalLumi"
      />
    ),
  },
  beforeEach: () => {
    consoleError = spyOn(console, "error")
    return () => consoleError?.mockRestore()
  },
  play: async ({ canvasElement }) => {
    const thumbs = canvasElement.querySelectorAll(
      "[data-slot=approval-post] img",
    )
    await expect(thumbs).toHaveLength(3)
    const repeated = (consoleError?.mock.calls ?? []).filter(([message]) =>
      String(message).includes("same key"),
    )
    await expect(repeated).toHaveLength(0)
  },
}

/* Um pedido que volta com a conversa passa `announce={false}` e não é lido de novo. */
export const Restored: Story = {
  name: "Restaurado com a conversa",
  args: { announce: false },
  play: async ({ canvas }) => {
    const banner = canvas.getByRole("region", { name: "Aprovação necessária" })
    await new Promise((resolve) => window.setTimeout(resolve, 400))
    await expect(
      banner.querySelector("[data-slot=request-banner-announcer]")?.textContent,
    ).toBe("")
  },
}
