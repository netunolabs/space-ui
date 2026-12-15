import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { StatusDot } from "./status-dot"

const meta = {
  title: "AI Chat/Base/Ponto de status",
  component: StatusDot,
  tags: ["autodocs"],
  args: { tone: "info" },
  argTypes: {
    tone: {
      control: "select",
      options: ["info", "success", "warning", "danger", "neutral"],
    },
  },
} satisfies Meta<typeof StatusDot>

export default meta
type Story = StoryObj<typeof meta>

const dotsIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("[data-slot=status-dot]"),
]

/* Some do leitor de tela: o sentido está sempre no texto ao lado. */
export const Default: Story = {
  name: "Padrão",
  play: async ({ canvasElement }) => {
    const [dot] = dotsIn(canvasElement)
    await expect(dot).toHaveAttribute("aria-hidden", "true")
    await expect(dot.getBoundingClientRect().width).toBe(8)
  },
}

const tones = [
  { tone: "info", label: "Trabalhando agora" },
  { tone: "success", label: "Conectado" },
  { tone: "warning", label: "Aguardando sua aprovação" },
  { tone: "danger", label: "Falhou" },
  { tone: "neutral", label: "Rascunho" },
] as const

export const Tones: Story = {
  name: "Tons com texto",
  render: () => (
    <ul className="grid gap-2 text-sm">
      {tones.map((item) => (
        <li key={item.tone} className="flex items-center gap-2">
          <StatusDot tone={item.tone} />
          {item.label}
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const dots = dotsIn(canvasElement)
    await expect(dots.map((dot) => dot.dataset.tone)).toEqual(
      tones.map((item) => item.tone),
    )
    const colors = new Set(
      dots.map((dot) => getComputedStyle(dot).backgroundColor),
    )
    await expect(colors.size).toBe(tones.length)
  },
}

/* Pulsa enquanto algo acontece; com movimento reduzido, fica parado. */
export const Pulse: Story = {
  name: "Pulsando",
  render: () => (
    <div className="grid gap-3 text-sm">
      <div className="flex items-center gap-2">
        <StatusDot tone="info" pulse />
        <span>Mídia paga está trabalhando</span>
      </div>
      <div className="flex items-center gap-2" data-motion="reduce">
        <StatusDot tone="info" pulse />
        <span>Com movimento reduzido: parado</span>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [moving, still] = dotsIn(canvasElement)
    await expect(getComputedStyle(moving).animationName).toBe("pulse")
    await expect(getComputedStyle(still).animationName).toBe("none")
  },
}

/* O halo marca o que pede atenção, como na faixa de pedido. */
export const Halo: Story = {
  name: "Com halo",
  render: () => (
    <div className="grid gap-3 text-sm">
      <div className="flex items-center gap-2">
        <StatusDot tone="warning" halo />
        <span className="font-medium">Aprovação necessária</span>
      </div>
      <div className="flex items-center gap-2">
        <StatusDot tone="danger" halo />
        <span className="font-medium">Erro ao aplicar</span>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const dot of dotsIn(canvasElement))
      await expect(getComputedStyle(dot).boxShadow).toContain("3px")
  },
}

/* Num item da sidebar: o ponto à direita e o estado em `sr-only`. */
export const InSidebar: Story = {
  name: "Na sidebar",
  render: () => (
    <div className="flex h-8 w-64 items-center gap-2 rounded-lg bg-sidebar-accent pr-2.5 pl-2 text-sm">
      <span className="min-w-0 flex-1 truncate font-medium">Mídia paga</span>
      <StatusDot tone="info" pulse />
      <span className="sr-only">Trabalhando</span>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("Trabalhando")).toHaveClass("sr-only")
    await expect(dotsIn(canvasElement)[0]).toHaveAttribute(
      "aria-hidden",
      "true",
    )
  },
}
