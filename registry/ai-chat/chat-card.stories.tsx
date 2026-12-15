import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconCalendarTime,
  IconChartBar,
  IconClock,
  IconExternalLink,
  IconListCheck,
  IconPencil,
  IconPhoto,
} from "@tabler/icons-react"
import { cn } from "cn"
import { expect, fn, userEvent } from "storybook/test"

import { Button } from "@/components/ui/button"

import { Spinner, SweepBar } from "./activity-motion"
import {
  ChatCard,
  ChatCardActions,
  ChatCardBody,
  ChatCardFooter,
  ChatCardHeader,
  ChatCardMeta,
  ChatCardTitle,
} from "./chat-card"
import {
  formatCompact,
  formatCurrency,
  formatDateRange,
  formatPercent,
} from "./chat-format"
import { ChatTime } from "./chat-time"
import { CopyAction, IconAction } from "./icon-action"
import { IconBox } from "./icon-box"
import { PersonAvatar } from "./person-avatar"
import { StatusLabel } from "./status-label"

const meta = {
  title: "AI Chat/Base/Cartão",
  component: ChatCard,
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "raised", "attention"],
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChatCard>

export default meta
type Story = StoryObj<typeof meta>

const UPDATED = new Date("2026-12-10T14:32:00-03:00")
const WEEK = formatDateRange("2026-12-03", "2026-12-09", { now: UPDATED })

const metrics = [
  { label: "Alcance", value: formatCompact(48_200) },
  { label: "Gasto", value: formatCurrency(1234.56) },
  { label: "CTR", value: formatPercent(2.4) },
]

/* O bloco dentro da conversa: cabeçalho, corpo e rodapé com as ações à direita. */
export const Default: Story = {
  name: "Na conversa",
  render: (args) => (
    <ChatCard {...args}>
      <ChatCardHeader icon={IconChartBar}>
        <ChatCardTitle>Desempenho do Kit Natal</ChatCardTitle>
        <ChatCardMeta>Meta Ads · {WEEK}</ChatCardMeta>
        <ChatCardActions>
          <CopyAction
            size="xs"
            label="Copiar números"
            text="Alcance 48,2 mil · Gasto R$ 1.234,56 · CTR 2,4%"
            announcement="Números copiados"
          />
          <IconAction
            size="xs"
            label="Abrir no Meta Ads"
            icon={IconExternalLink}
          />
        </ChatCardActions>
      </ChatCardHeader>
      <ChatCardBody>
        <dl className="grid grid-cols-3 gap-3">
          {metrics.map((metric) => (
            <div key={metric.label}>
              <dt className="text-xs text-muted-foreground">{metric.label}</dt>
              <dd className="text-base font-medium tabular-nums">
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>
      </ChatCardBody>
      <ChatCardFooter>
        <span>
          Atualizado às <ChatTime date={UPDATED} className="text-inherit" />
        </span>
        <ChatCardActions>
          <Button size="xs" variant="ghost">
            Ver por anúncio
          </Button>
        </ChatCardActions>
      </ChatCardFooter>
    </ChatCard>
  ),
  play: async ({ canvas, canvasElement }) => {
    const card = canvasElement.querySelector("[data-slot=chat-card]")
    await expect(card).toHaveAttribute("data-variant", "default")
    await expect(
      canvas.getByRole("button", { name: "Copiar números" }),
    ).toBeVisible()
    await expect(canvas.getByText("14:32")).toBeVisible()
    await expect(canvas.getByText("Meta Ads · 3 a 9 dez")).toBeVisible()
  },
}

/* Acima do composer: a superfície elevada. */
export const Raised: Story = {
  name: "Acima do composer",
  args: { variant: "raised" },
  render: (args) => (
    <ChatCard {...args}>
      <ChatCardHeader className="min-h-9 text-[13px]">
        <ChatCardTitle>Em segundo plano</ChatCardTitle>
        <ChatCardMeta>2 tarefas</ChatCardMeta>
      </ChatCardHeader>
      <ChatCardBody className="grid gap-2 px-3 pt-2 pb-3 text-[13px]">
        <div className="flex items-center gap-2">
          <IconBox>
            <Spinner />
          </IconBox>
          <span className="min-w-0 flex-1 truncate">
            Gerando 4 variações do criativo do Kit Natal
          </span>
          <span className="text-xs text-muted-foreground tabular-nums">
            2 de 4
          </span>
        </div>
        <SweepBar label="Gerando 4 variações do criativo" className="ml-5.5" />
        <div className="flex items-center gap-2">
          <IconBox icon={IconCalendarTime} />
          <span className="min-w-0 flex-1 truncate">
            Agendar 6 posts da semana
          </span>
          <StatusLabel status="queued" />
        </div>
      </ChatCardBody>
    </ChatCard>
  ),
  play: async ({ canvas, canvasElement }) => {
    const card = canvasElement.querySelector("[data-slot=chat-card]")
    await expect(card).toHaveAttribute("data-variant", "raised")
    await expect(card).toHaveClass("bg-surface-raised")
    await expect(
      canvas.getByRole("progressbar", {
        name: "Gerando 4 variações do criativo",
      }),
    ).toBeVisible()
    await expect(canvas.getByText("Na fila")).toBeVisible()
  },
}

/* O botão elevado do protótipo; o Button do kit ainda não tem essa variante. */
const raised =
  "border-0 bg-control shadow-control hover:bg-control hover:shadow-control-hover"

/* Pede uma ação: anel neutro, só o ponto com halo marca o pedido. Os botões ficam dentro do corpo. */
export const Attention: Story = {
  name: "Pede atenção",
  args: { variant: "attention" },
  render: (args) => (
    <ChatCard {...args}>
      <ChatCardHeader>
        <ChatCardTitle>Aprovação necessária</ChatCardTitle>
      </ChatCardHeader>
      <ChatCardBody>
        <p className="line-clamp-2 font-medium">
          Publicar no Instagram @lumicosmeticos agora
        </p>
        <p className="mt-0.5 text-[13px] leading-[18px] text-muted-foreground">
          Visível para 12,4 mil seguidores
        </p>
        <ChatCardFooter variant="inline">
          <Button
            size="sm"
            variant="ghost"
            className="mr-auto px-2.5"
            onClick={fn()}
          >
            Não publicar
          </Button>
          <Button size="sm" variant="outline" className={cn(raised, "px-2.5")}>
            <IconCalendarTime aria-hidden="true" /> Agendar
          </Button>
          <Button size="sm" className="px-2.5">
            Publicar 1 post
          </Button>
        </ChatCardFooter>
      </ChatCardBody>
    </ChatCard>
  ),
  play: async ({ canvas, canvasElement }) => {
    const card = canvasElement.querySelector<HTMLElement>(
      "[data-slot=chat-card]",
    )
    const probe = document.createElement("div")
    probe.className = "ring-1 ring-border"
    canvasElement.append(probe)
    await expect(getComputedStyle(card as HTMLElement).boxShadow).toBe(
      getComputedStyle(probe).boxShadow,
    )
    probe.remove()
    const dot = card?.querySelector("[data-slot=status-dot]")
    await expect(dot).toHaveAttribute("data-tone", "warning")
    await expect(dot).toHaveClass("ring-3")
    const body = card?.querySelector("[data-slot=chat-card-body]")
    const footer = body?.querySelector<HTMLElement>(
      "[data-slot=chat-card-footer]",
    )
    await expect(footer).toHaveAttribute("data-variant", "inline")
    await expect(getComputedStyle(footer as HTMLElement).borderTopWidth).toBe(
      "0px",
    )
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: "Não publicar" }),
    ).toHaveFocus()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Um erro ao aplicar: o ponto fica vermelho e a caixa do erro é anunciada. */
export const AttentionError: Story = {
  name: "Erro ao aplicar",
  args: { variant: "attention", attentionTone: "danger" },
  render: (args) => (
    <ChatCard {...args}>
      <ChatCardHeader>
        <ChatCardTitle>Aprovação necessária</ChatCardTitle>
      </ChatCardHeader>
      <ChatCardBody>
        <p className="font-medium">
          Publicar no Instagram @lumicosmeticos agora
        </p>
        <p className="mt-0.5 text-[13px] leading-[18px] text-muted-foreground">
          Visível para 12,4 mil seguidores
        </p>
        <ChatCardFooter variant="inline">
          <Button size="sm" variant="ghost" className="mr-auto px-2.5">
            Não publicar
          </Button>
          <Button size="sm" variant="outline" className={cn(raised, "px-2.5")}>
            <IconPhoto aria-hidden="true" /> Trocar imagem
          </Button>
          <Button size="sm" className="px-2.5">
            Tentar de novo
          </Button>
        </ChatCardFooter>
        <p
          aria-live="polite"
          className="mt-3 rounded-lg border border-status-danger/25 bg-status-danger/6 px-2.5 py-1.5 text-[13px] leading-[18px] text-status-danger-text"
        >
          Não deu para publicar: o Instagram recusou a imagem 3, que passa de 8
          MB. Troque a imagem ou tente de novo.
        </p>
      </ChatCardBody>
    </ChatCard>
  ),
  play: async ({ canvas, canvasElement }) => {
    const dot = canvasElement.querySelector("[data-slot=status-dot]")
    await expect(dot).toHaveAttribute("data-tone", "danger")
    await expect(canvas.getByText(/Não deu para publicar/)).toHaveAttribute(
      "aria-live",
      "polite",
    )
  },
}

/* O começo do cabeçalho pode ser outra coisa: o relógio de um agendamento, as iniciais de quem aprova. */
export const Leading: Story = {
  name: "Com outro começo",
  render: () => (
    <div className="grid gap-3">
      <ChatCard>
        <ChatCardHeader leading={<IconBox icon={IconClock} />}>
          <ChatCardTitle>Agendado</ChatCardTitle>
          <ChatCardMeta>
            <ChatTime
              date="2026-12-11T18:00:00-03:00"
              format="day-time"
              className="text-inherit"
            />
          </ChatCardMeta>
        </ChatCardHeader>
        <ChatCardBody className="text-[13px] text-muted-foreground">
          Carrossel do Kit Natal no Instagram, no horário do seu público mais
          ativo.
        </ChatCardBody>
      </ChatCard>
      <ChatCard variant="attention">
        <ChatCardHeader leading={<PersonAvatar name="Ana Ribeiro" size={20} />}>
          <ChatCardTitle>Aguardando Ana Ribeiro</ChatCardTitle>
          <ChatCardMeta>
            desde <ChatTime date={UPDATED} className="text-inherit" />
          </ChatCardMeta>
        </ChatCardHeader>
        <ChatCardBody className="text-[13px] text-muted-foreground">
          Aprovar o orçamento de dezembro: R$ 1.200 por dia, até 24 dez.
        </ChatCardBody>
      </ChatCard>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [clock, person] = canvasElement.querySelectorAll(
      "[data-slot=chat-card-header]",
    )
    await expect(clock?.firstElementChild).toHaveAttribute(
      "data-slot",
      "icon-box",
    )
    await expect(person?.firstElementChild).toHaveTextContent("AR")
    await expect(
      person?.querySelector("[data-slot=status-dot]"),
    ).not.toBeInTheDocument()
  },
}

/* Só o corpo, para um bloco simples como a lista de um plano. */
export const BodyOnly: Story = {
  name: "Só o corpo",
  render: () => (
    <ChatCard>
      <ChatCardBody>
        <ol className="grid list-decimal gap-1 pl-5 text-[13px] text-muted-foreground">
          <li>Ler os comentários do carrossel</li>
          <li>Separar as perguntas sobre entrega</li>
          <li>Escrever 3 respostas para aprovar</li>
        </ol>
      </ChatCardBody>
    </ChatCard>
  ),
  play: async ({ canvas, canvasElement }) => {
    const card = canvasElement.querySelector("[data-slot=chat-card]")
    await expect(card?.children).toHaveLength(1)
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3)
  },
}

/* Em 360px: o título trunca e as ações continuam à direita. */
export const Mobile: Story = {
  name: "No celular",
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <ChatCard>
      <ChatCardHeader icon={IconListCheck}>
        <ChatCardTitle>
          Plano da campanha de Natal da Lumi Cosméticos
        </ChatCardTitle>
        <ChatCardActions>
          <IconAction size="xs" label="Abrir plano" icon={IconExternalLink} />
        </ChatCardActions>
      </ChatCardHeader>
      <ChatCardBody className="text-[13px] text-muted-foreground">
        6 etapas, 2 precisam da sua aprovação.
      </ChatCardBody>
    </ChatCard>
  ),
  play: async ({ canvas }) => {
    const title = canvas.getByText(/Plano da campanha/)
    await expect(title.scrollWidth).toBeGreaterThan(title.clientWidth)
    await expect(
      canvas.getByRole("button", { name: "Abrir plano" }),
    ).toBeVisible()
  },
}

const accept = fn()

/* Com `overflow="visible"`, a barra ancorada no corpo sai do cartão sem ser cortada e continua clicável. */
export const OverflowVisible: Story = {
  name: "Conteúdo que sai do cartão",
  render: () => (
    <div className="pb-12">
      <ChatCard overflow="visible">
        <ChatCardHeader icon={IconPencil}>
          <ChatCardTitle>Revisão da legenda</ChatCardTitle>
        </ChatCardHeader>
        <ChatCardBody className="relative text-[13px] text-muted-foreground">
          Kit Natal Lumi: presente que cuida de quem você ama, com frete grátis.
          <fieldset
            aria-label="Sugestão de troca"
            className="absolute m-0 border-0 top-[calc(100%-0.75rem)] left-3 z-10 flex gap-1 rounded-lg bg-popover p-1 shadow-popover"
          >
            <Button size="xs" variant="ghost" onClick={accept}>
              Aceitar
            </Button>
            <Button size="xs" variant="ghost">
              Recusar
            </Button>
          </fieldset>
        </ChatCardBody>
      </ChatCard>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const card = canvasElement.querySelector(
      "[data-slot=chat-card]",
    ) as HTMLElement
    await expect(card).toHaveAttribute("data-overflow", "visible")
    await expect(getComputedStyle(card).overflow).toBe("visible")
    const bar = canvas.getByRole("group", { name: "Sugestão de troca" })
    const barBox = bar.getBoundingClientRect()
    await expect(barBox.bottom).toBeGreaterThan(
      card.getBoundingClientRect().bottom,
    )
    const outside = document.elementFromPoint(
      barBox.left + 12,
      barBox.bottom - 6,
    )
    await expect(bar.contains(outside)).toBe(true)
    const button = canvas.getByRole("button", { name: "Aceitar" })
    await userEvent.click(button)
    await expect(accept).toHaveBeenCalled()
    button.blur()
  },
}
