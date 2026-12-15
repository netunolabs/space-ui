import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrandInstagram,
  IconCalendarClock,
  IconPhoto,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import { ApprovalPost } from "./action-approval.preview"
import { ChatCardFooter } from "./chat-card"
import { ChoiceQuestion } from "./choice-question"
import { SceneComposer } from "./fixtures/chat-scene"
import { RequestBanner } from "./request-banner"
import {
  RequestButton,
  RequestCard,
  RequestDescription,
  RequestTitle,
} from "./request-frame"

/* O composer de verdade, com o rodapé da marca, logo abaixo da faixa. */
const composer = (
  <SceneComposer
    label="Mensagem para o Community manager"
    placeholder="Peça algo ao Community manager…"
    agentName="o Community manager"
  />
)

const COMPOSER = "Mensagem para o Community manager"

function Stack({ children }: React.PropsWithChildren) {
  return <div className="flex flex-col gap-2">{children}</div>
}

const post = (
  <ApprovalPost
    images={[sampleImages[0], sampleImages[2], sampleImages[3]]}
    icon={IconBrandInstagram}
    meta="@lumicosmeticos · Carrossel com 3 imagens"
    caption="Presenteie quem você ama com o Kit Natal Lumi: sérum, hidratante e máscara facial numa nécessaire exclusiva. #KitNatalLumi #PresenteDeNatal"
    previewHref="#previa-do-post"
  />
)

const approvalBody = (actions: React.ReactNode, withPost = true) => (
  <>
    <RequestTitle>Publicar no Instagram @lumicosmeticos agora</RequestTitle>
    <RequestDescription>Visível para 12,4 mil seguidores</RequestDescription>
    {withPost && <RequestCard>{post}</RequestCard>}
    <ChatCardFooter variant="inline">{actions}</ChatCardFooter>
  </>
)

const publishActions = (
  <>
    <RequestButton look="ghost">Não publicar</RequestButton>
    <RequestButton look="raised" icon={IconCalendarClock} className="ml-auto">
      Agendar
    </RequestButton>
    <RequestButton look="primary">Publicar 1 post</RequestButton>
  </>
)

const meta = {
  title: "AI Chat/Pedidos/Faixa de pedido",
  component: RequestBanner,
  tags: ["autodocs"],
  args: {
    label: "Aprovação necessária",
    summary: "Publicar no Instagram @lumicosmeticos",
    onOpenChange: fn(),
    children: approvalBody(publishActions),
  },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))] p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RequestBanner>

export default meta
type Story = StoryObj<typeof meta>

const toggleOf = (canvasElement: HTMLElement, name: string) =>
  within(within(canvasElement).getByRole("region", { name })).getAllByRole(
    "button",
    { expanded: true },
  )[0] as HTMLElement

/* A primeira faixa abre logo acima do composer, que continua usável. */
export const Open: Story = {
  name: "Aberta (primeiro pedido)",
  render: (args) => (
    <Stack>
      <RequestBanner {...args} />
      {composer}
    </Stack>
  ),
  play: async ({ canvas, canvasElement, args }) => {
    const banner = canvas.getByRole("region", { name: "Aprovação necessária" })
    const toggle = toggleOf(canvasElement, "Aprovação necessária")
    const body = canvasElement.querySelector(
      `#${CSS.escape(toggle.getAttribute("aria-controls") ?? "")}`,
    )
    await expect(body).toBeVisible()
    await waitFor(() =>
      expect(
        banner.querySelector("[data-slot=request-banner-announcer]"),
      ).toHaveTextContent(
        "Aprovação necessária: Publicar no Instagram @lumicosmeticos",
      ),
    )

    await expect(toggle).not.toHaveAttribute("aria-keyshortcuts")

    canvas.getByRole("button", { name: "Agendar" }).focus()
    await userEvent.keyboard("{Escape}")
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(body).not.toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Mostrar detalhes" }),
    ).toHaveFocus()
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)

    await userEvent.keyboard("{Enter}")
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await expect(
      canvas.getByRole("button", { name: "Ocultar detalhes" }),
    ).toHaveFocus()
    await expect(body).toBeVisible()
  },
}

/* Os pedidos seguintes chegam recolhidos; o corpo fica montado, escondido. */
export const Collapsed: Story = {
  name: "Recolhida em uma linha",
  args: { defaultOpen: false },
  play: async ({ canvas, canvasElement, args }) => {
    const toggle = canvas.getByRole("button", {
      expanded: false,
      name: /Aprovação necessária/,
    })
    await expect(toggle).toHaveTextContent(
      "Aprovação necessária · Publicar no Instagram @lumicosmeticos",
    )
    const body = canvasElement.querySelector("[data-slot=request-banner-body]")
    await expect(body).toBeInTheDocument()
    await expect(body).not.toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Publicar 1 post" }),
    ).not.toBeInTheDocument()

    await userEvent.click(
      canvas.getByRole("button", { name: "Mostrar detalhes" }),
    )
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await expect(toggle).toHaveTextContent(/^Aprovação necessária$/)
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true)
    await expect(
      canvas.getByRole("button", { name: "Publicar 1 post" }),
    ).toBeVisible()

    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(
      canvasElement.querySelector("[data-slot=request-banner-body]"),
    ).toBe(body)
  },
}

const onRetry = fn()

/* O erro fica embaixo, ligado ao rótulo, e é falado sem tirar o foco; recolhida, o cabeçalho diz "com erro". */
export const WithError: Story = {
  name: "Com erro",
  args: {
    error:
      "Não deu para publicar: o Instagram recusou a imagem 3, que passa de 8 MB. Troque a imagem ou tente de novo.",
    children: approvalBody(
      <>
        <RequestButton look="ghost">Não publicar</RequestButton>
        <RequestButton look="raised" icon={IconPhoto} className="ml-auto">
          Trocar imagem
        </RequestButton>
        <RequestButton look="primary" onClick={onRetry}>
          Tentar de novo
        </RequestButton>
      </>,
      false,
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    onRetry.mockClear()
    const banner = canvas.getByRole("region", { name: "Aprovação necessária" })
    await expect(
      banner.querySelector("[data-slot=status-dot]"),
    ).toHaveAttribute("data-tone", "danger")
    const toggle = toggleOf(canvasElement, "Aprovação necessária")
    await expect(toggle).toHaveAccessibleDescription(
      /o Instagram recusou a imagem 3/,
    )
    await expect(
      banner.querySelector("[data-slot=request-banner-error]"),
    ).toHaveAttribute("aria-live", "polite")
    await userEvent.click(
      canvas.getByRole("button", { name: "Tentar de novo" }),
    )
    await expect(onRetry).toHaveBeenCalledOnce()

    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(toggle).toHaveTextContent(
      "Aprovação necessária · com erro · Publicar no Instagram @lumicosmeticos",
    )
    await expect(toggle).toHaveAccessibleDescription(
      /o Instagram recusou a imagem 3/,
    )
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
  },
}

/* A resposta está indo para o agente: a faixa fica ocupada e trava as opções. */
export const Resolving: Story = {
  name: "Resolvendo",
  render: () => (
    <ChoiceQuestion
      questions={[
        {
          id: "objetivo",
          prompt: "Qual o objetivo da campanha de Natal?",
          options: [
            { value: "vendas", label: "Vendas no site" },
            { value: "whatsapp", label: "Mensagens no WhatsApp" },
            { value: "alcance", label: "Alcance" },
          ],
        },
      ]}
      status="sending"
      defaultValue={{ objetivo: { choices: ["vendas"] } }}
      onSubmit={fn()}
    />
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("region", { name: "Pergunta" }),
    ).toHaveAttribute("aria-busy", "true")
    await expect(
      canvas.getByRole("button", { name: /Vendas no site/ }),
    ).toBeDisabled()
    await expect(
      canvas.getByRole("button", { name: "Responder" }),
    ).toHaveAttribute("data-busy")
  },
}

const comments = [
  {
    author: "@carol.lima",
    when: "há 20 min",
    question: "Quanto tá o kit? Vem com nécessaire?",
    reply:
      "Oi, Carol! O Kit Natal sai por R$ 189,90 e já vem com a nécessaire. O link está na bio.",
  },
  {
    author: "@joao.pedro",
    when: "há 34 min",
    question: "Vocês testam em animais?",
    reply:
      "Oi, João! Não testamos em animais, e todos os produtos Lumi são veganos.",
  },
  {
    author: "@bia.santos",
    when: "há 1 h",
    question: "Entrega em Curitiba até o Natal?",
    reply: "Oi, Bia! Pedidos até 18/12 chegam a Curitiba antes do Natal.",
  },
  {
    author: "@marina.f",
    when: "há 2 h",
    question: "Tem para pele oleosa?",
    reply:
      "Oi, Marina! O sérum do kit é oil-free e funciona bem em pele oleosa.",
  },
]

const repliesBody = (
  <>
    <RequestTitle>Responder 6 comentários no Instagram</RequestTitle>
    <RequestDescription>
      Visível para quem abrir os comentários do post do Kit Natal
    </RequestDescription>
    <RequestCard className="divide-y divide-border-subtle">
      {comments.map((comment) => (
        <div
          key={comment.author}
          className="px-3 py-2.5 text-[13px] leading-[18px]"
        >
          <p>
            <span className="font-medium">{comment.author}</span>
            <span className="text-muted-foreground"> · {comment.when}</span>
          </p>
          <p className="mt-0.5 text-muted-foreground">{comment.question}</p>
          <p className="mt-1 border-l-2 border-netuno pl-2.5">
            {comment.reply}
          </p>
        </div>
      ))}
    </RequestCard>
    <ChatCardFooter variant="inline">
      <RequestButton look="ghost">Não responder</RequestButton>
      <RequestButton look="primary" className="ml-auto">
        Responder 6 comentários
      </RequestButton>
    </ChatCardFooter>
  </>
)

/* Janela baixa: o app passa o espaço que sobra acima do composer, e o corpo rola. */
export const LimitedHeight: Story = {
  name: "Altura limitada com rolagem",
  args: {
    style: { "--request-banner-max-height": "228px" } as React.CSSProperties,
    summary: "Responder 6 comentários no Instagram",
    children: repliesBody,
  },
  render: (args) => (
    <Stack>
      <RequestBanner {...args} />
      {composer}
    </Stack>
  ),
  play: async ({ canvas }) => {
    const scroller = await canvas.findByRole("region", {
      name: "Aprovação necessária: detalhes, com rolagem",
    })
    await expect(scroller).toHaveAttribute("tabindex", "0")
    await expect(scroller.clientHeight).toBeLessThanOrEqual(228)
    await expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight)
    canvas.getByRole("button", { name: "Ocultar detalhes" }).focus()
    await userEvent.tab()
    await expect(scroller).toHaveFocus()
  },
}

/* Só o primeiro pedido abre; os outros esperam numa linha cada. Sem a `ChatScreen`, o Alt+A não tira o foco do composer. */
export const Stacked: Story = {
  name: "Vários empilhados",
  render: () => (
    <Stack>
      <RequestBanner
        label="Aprovação necessária"
        summary="Ativar a campanha Natal 2026"
      >
        <RequestTitle>
          Ativar a campanha Natal 2026 no Meta Ads amanhã às 8h
        </RequestTitle>
        <RequestDescription>
          Até R$ 1.200 por dia, para 3 públicos, até 24/12
        </RequestDescription>
        <ChatCardFooter variant="inline">
          <RequestButton look="ghost">Não ativar</RequestButton>
          <RequestButton look="primary" className="ml-auto">
            Ativar campanha
          </RequestButton>
        </ChatCardFooter>
      </RequestBanner>
      <RequestBanner
        label="Pergunta"
        summary="Qual o objetivo da campanha de Natal?"
        defaultOpen={false}
      >
        <RequestTitle>Qual o objetivo da campanha de Natal?</RequestTitle>
      </RequestBanner>
      <RequestBanner
        label="Proposta de orçamento"
        summary="Mover R$ 400/dia para o Remarketing de carrinho"
        defaultOpen={false}
      >
        <RequestTitle>
          Mover R$ 400/dia para o Remarketing de carrinho
        </RequestTitle>
      </RequestBanner>
      <SceneComposer
        label="Mensagem para a Mídia paga"
        placeholder="Peça algo à Mídia paga…"
        agentName="a Mídia paga"
      />
    </Stack>
  ),
  play: async ({ canvas }) => {
    const toggles = canvas
      .getAllByRole("button")
      .filter((button) => button.dataset.slot === "request-banner-toggle")
    await expect(
      toggles.map((button) => button.getAttribute("aria-expanded")),
    ).toEqual(["true", "false", "false"])
    await expect(toggles[2]).toHaveTextContent(
      "Proposta de orçamento · Mover R$ 400/dia para o Remarketing de carrinho",
    )
    const field = canvas.getByRole("textbox", {
      name: "Mensagem para a Mídia paga",
    })
    await userEvent.click(field)
    await userEvent.keyboard("{Alt>}a{/Alt}")
    await expect(field).toHaveFocus()

    await userEvent.click(toggles[1])
    await expect(toggles[1]).toHaveAttribute("aria-expanded", "true")
    await expect(toggles[0]).toHaveAttribute("aria-expanded", "true")
    await userEvent.keyboard("{Escape}")
    await expect(toggles[1]).toHaveAttribute("aria-expanded", "false")
    await expect(toggles[0]).toHaveAttribute("aria-expanded", "true")
  },
}

/* O app pode passar menos espaço do que cabe: o corpo nunca fica abaixo de 160px. */
export const MinimumHeight: Story = {
  name: "Altura mínima de 160px",
  args: {
    style: { "--request-banner-max-height": "80px" } as React.CSSProperties,
    summary: "Responder 6 comentários no Instagram",
    children: repliesBody,
  },
  render: (args) => (
    <Stack>
      <RequestBanner {...args} />
      {composer}
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const body = canvasElement.querySelector(
      "[data-slot=request-banner-body]",
    ) as HTMLElement
    await waitFor(() => expect(body.scrollHeight).toBeGreaterThan(160))
    await expect(Math.round(body.getBoundingClientRect().height)).toBe(160)
  },
}

/* O pedido chega com a pessoa digitando: a faixa abre e se anuncia, mas o foco e o texto ficam no composer. */
function ArrivesWhileTyping(args: React.ComponentProps<typeof RequestBanner>) {
  const [arrived, setArrived] = React.useState(false)
  React.useEffect(() => {
    const timer = window.setTimeout(() => setArrived(true), 400)
    return () => window.clearTimeout(timer)
  }, [])
  return (
    <Stack>
      {arrived && <RequestBanner {...args} />}
      {composer}
    </Stack>
  )
}

export const ArrivesMidTyping: Story = {
  name: "Chega no meio da digitação",
  render: (args) => <ArrivesWhileTyping {...args} />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("textbox", { name: COMPOSER })
    await userEvent.click(field)
    await userEvent.keyboard("Pode publicar")
    const banner = await canvas.findByRole("region", {
      name: "Aprovação necessária",
    })
    await waitFor(() =>
      expect(
        banner.querySelector("[data-slot=request-banner-announcer]"),
      ).toHaveTextContent("Aprovação necessária"),
    )
    await expect(field).toHaveFocus()
    await userEvent.keyboard(" amanhã")
    await expect(field).toHaveValue("Pode publicar amanhã")
    field.blur()
  },
}
