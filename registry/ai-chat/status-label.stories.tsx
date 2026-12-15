import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import {
  formatCompact,
  formatCurrency,
  formatDay,
  formatDayTime,
  formatPercent,
} from "./chat-format"
import { type PublishStatus, StatusLabel } from "./status-label"

const meta = {
  title: "AI Chat/Estados/Etiqueta de status",
  component: StatusLabel,
  tags: ["autodocs"],
  argTypes: {
    status: {
      control: "select",
      options: [
        "draft",
        "queued",
        "pending-approval",
        "approved",
        "scheduled",
        "published",
        "live",
        "paused",
        "failed",
        "needs-you",
      ],
    },
    tone: {
      control: "select",
      options: ["neutral", "info", "success", "warning", "danger"],
    },
  },
} satisfies Meta<typeof StatusLabel>

export default meta
type Story = StoryObj<typeof meta>

const checkWord = (word: string) =>
  async function play({ canvasElement }: { canvasElement: HTMLElement }) {
    const label = canvasElement.querySelector("[data-slot=status-label]")
    await expect(label).toHaveTextContent(word)
    for (const mark of label?.querySelectorAll("svg, [data-slot=status-dot]") ??
      [])
      await expect(mark).toHaveAttribute("aria-hidden", "true")
  }

export const Draft: Story = {
  name: "Rascunho",
  args: { status: "draft" },
  play: checkWord("Rascunho"),
}

export const Queued: Story = {
  name: "Na fila",
  args: { status: "queued" },
  play: checkWord("Na fila"),
}

const SCHEDULED_AT = "2026-12-11T18:00:00-03:00"
const SCHEDULED = `Agendado · ${formatDayTime(SCHEDULED_AT)}`

const markOf = (root: HTMLElement) =>
  root.querySelector("[data-slot=status-label] > svg")

/* O dia e a hora cabem inteiros. */
export const Scheduled: Story = {
  name: "Agendado",
  args: { status: "scheduled", children: SCHEDULED },
  play: async (context) => {
    await checkWord("Agendado · sex, 11 dez, 18:00")(context)
    const text = context.canvasElement.querySelector(
      "[data-slot=status-label] > span:last-child",
    )
    await expect(text?.scrollWidth).toBeLessThanOrEqual(text?.clientWidth ?? 0)
  },
}

/* Com `at`, o preset junta o dia e a hora à palavra. */
export const ScheduledAt: Story = {
  name: "Agendado com data",
  args: { status: "scheduled", at: SCHEDULED_AT },
  play: async (context) => {
    await checkWord("Agendado · sex, 11 dez, 18:00")(context)
    await expect(
      context.canvasElement.querySelector("[data-slot=status-label]"),
    ).toHaveAttribute("title", "Agendado · sex, 11 dez, 18:00")
  },
}

/* Âmbar com o relógio: o post espera alguém aprovar. */
export const PendingApproval: Story = {
  name: "Aguardando aprovação",
  args: { status: "pending-approval" },
  play: async (context) => {
    await checkWord("Aguardando aprovação")(context)
    const label = context.canvasElement.querySelector(
      "[data-slot=status-label]",
    )
    await expect(label).toHaveAttribute("data-tone", "warning")
    await expect(markOf(context.canvasElement)).toHaveClass("tabler-icon-clock")
  },
}

export const Approved: Story = {
  name: "Aprovado",
  args: { status: "approved" },
  play: async (context) => {
    await checkWord("Aprovado")(context)
    await expect(markOf(context.canvasElement)).toHaveClass("tabler-icon-check")
  },
}

export const Published: Story = {
  name: "Publicado",
  args: { status: "published" },
  play: checkWord("Publicado"),
}

/* O ponto pulsa enquanto o anúncio está no ar. */
export const Live: Story = {
  name: "Em veiculação",
  args: { status: "live" },
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelector("[data-slot=status-dot]"),
    ).toHaveClass("animate-pulse")
  },
}

export const Paused: Story = {
  name: "Pausado",
  args: { status: "paused" },
  play: checkWord("Pausado"),
}

/* O alerta, e não o X: o X parece o botão de fechar. */
export const Failed: Story = {
  name: "Falhou",
  args: { status: "failed" },
  play: async (context) => {
    await checkWord("Falhou")(context)
    await expect(markOf(context.canvasElement)).toHaveClass(
      "tabler-icon-alert-triangle",
    )
  },
}

export const NeedsYou: Story = {
  name: "Precisa de você",
  args: { status: "needs-you" },
  play: checkWord("Precisa de você"),
}

const LONG =
  "Agendado · sex, 11 dez, 18:00, no horário do seu público mais ativo"

/* Corta em 240px e o `title` guarda o texto inteiro. */
export const Truncated: Story = {
  name: "Texto longo corta em 240px",
  args: { status: "scheduled", children: LONG },
  play: async ({ canvasElement }) => {
    const label = canvasElement.querySelector<HTMLElement>(
      "[data-slot=status-label]",
    )
    await expect(label?.getBoundingClientRect().width).toBe(240)
    await expect(label).toHaveAttribute("title", LONG)
  },
}

/* O texto montado em pedaços, como `Agendado · {dia}, {hora}`, também guarda o inteiro no `title`. */
export const TruncatedParts: Story = {
  name: "Texto em pedaços guarda o title",
  render: () => (
    <StatusLabel status="scheduled">
      Agendado · {formatDayTime(SCHEDULED_AT)},{" "}
      {"no horário do seu público mais ativo"}
    </StatusLabel>
  ),
  play: async ({ canvasElement }) => {
    const label = canvasElement.querySelector("[data-slot=status-label]")
    await expect(label).toHaveAttribute("title", LONG)
  },
}

/* Com tom e marca à mão, para estados fora da lista. */
export const CustomTone: Story = {
  name: "Tom à mão",
  render: () => (
    <div className="flex flex-wrap gap-2">
      <StatusLabel tone="danger" mark="dot">
        Acesso expirado
      </StatusLabel>
      <StatusLabel tone="info" mark={null}>
        Consultando o Meta Ads
      </StatusLabel>
      <StatusLabel tone="success" mark="dot">
        Conectado
      </StatusLabel>
    </div>
  ),
}

const warnings = [
  { status: "needs-you", text: "Precisa de você" },
  { status: "pending-approval", text: "Aguardando aprovação" },
] as const

/* O âmbar passa em 4,5:1 também no cartão elevado, o fundo acima do composer. */
export const OnRaised: Story = {
  name: "Âmbar no cartão elevado",
  render: () => (
    <div className="flex flex-wrap gap-2 rounded-xl bg-surface-raised p-3 ring-1 ring-border">
      {warnings.map((item) => (
        <StatusLabel key={item.status} status={item.status} />
      ))}
      <StatusLabel tone="warning" mark={null}>
        Interrompe
      </StatusLabel>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const labels = canvasElement.querySelectorAll("[data-slot=status-label]")
    await expect(labels).toHaveLength(warnings.length + 1)
    for (const label of labels)
      await expect(label).toHaveAttribute("data-tone", "warning")
  },
}

const DAY = (iso: string) => formatDay(`${iso}T12:00:00-03:00`)

const posts: {
  title: string
  meta: string
  status: PublishStatus
  label?: string
}[] = [
  {
    title: "Carrossel do Kit Natal",
    meta: `Instagram · 5 imagens · ${DAY("2026-12-10")}`,
    status: "needs-you",
  },
  {
    title: "Carrossel Presente em 3 passos",
    meta: `Instagram · 4 imagens · ${DAY("2026-12-14")}`,
    status: "pending-approval",
  },
  {
    title: "Reels Kit Natal, 15 s",
    meta: `Instagram · ${DAY("2026-12-11")}`,
    status: "scheduled",
    label: "Agendado · sex 18:00",
  },
  {
    title: "Anúncio Kit Natal, público quente",
    meta: `Meta Ads · ${formatCurrency(800)} por dia · ${formatPercent(2.4)} de CTR`,
    status: "live",
  },
  {
    title: "Bastidores da embalagem",
    meta: `Instagram · ${DAY("2026-12-09")} · ${formatCompact(48_200)} de alcance`,
    status: "published",
  },
  {
    title: "Story contagem regressiva",
    meta: `Instagram · ${DAY("2026-12-12")}`,
    status: "draft",
  },
  {
    title: "Anúncio Black Friday",
    meta: `Meta Ads · ${formatCurrency(1234.56)} gastos`,
    status: "paused",
  },
  {
    title: "Story com depoimento",
    meta: "Instagram · a imagem passou de 30 MB",
    status: "failed",
  },
  {
    title: "Respostas para 32 comentários",
    meta: "Instagram · esperando a conexão voltar",
    status: "queued",
  },
]

export const InList: Story = {
  name: "Em uso numa lista",
  render: () => (
    <ul className="grid w-[min(792px,calc(100vw-2rem))] rounded-xl p-2 ring-1 ring-border">
      {posts.map((post) => (
        <li
          key={post.title}
          className="flex min-h-14 items-center gap-3 rounded-lg p-2 not-first:shadow-[0_-1px_0_var(--border-subtle)] hover:bg-accent"
        >
          <div className="size-10 shrink-0 rounded-lg bg-surface-recessed" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{post.title}</p>
            <p className="truncate text-xs text-muted-foreground">
              {post.meta}
            </p>
          </div>
          <StatusLabel status={post.status}>{post.label}</StatusLabel>
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    await expect(
      canvasElement.querySelectorAll("[data-slot=status-label]"),
    ).toHaveLength(posts.length)
  },
}
