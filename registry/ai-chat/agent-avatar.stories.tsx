import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect } from "storybook/test"

import { AgentAvatar, type AgentHue, agentHueStyle } from "./agent-avatar"

const meta = {
  title: "AI Chat/Base/Avatar do agente",
  component: AgentAvatar,
  tags: ["autodocs"],
  args: { hue: "netuno", size: 32 },
  argTypes: {
    hue: {
      control: "select",
      options: ["netuno", "mare", "nebulosa", "saturno", "aurora", "marte"],
    },
    size: { control: "select", options: [14, 16, 20, 24, 32, 40] },
    status: {
      control: "select",
      options: [undefined, "info", "success", "warning", "danger", "neutral"],
    },
  },
} satisfies Meta<typeof AgentAvatar>

export default meta
type Story = StoryObj<typeof meta>

const avatarsIn = (root: HTMLElement) => [
  ...root.querySelectorAll<HTMLElement>("[data-slot=agent-avatar]"),
]

const fills = (avatar: HTMLElement) =>
  [...avatar.querySelectorAll("circle, path")].map(
    (shape) => getComputedStyle(shape).fill,
  )

/* Decorativo: o nome do agente sempre vem ao lado. Os três tons saem da cor do agente. */
export const Default: Story = {
  name: "Padrão",
  play: async ({ canvasElement }) => {
    const [avatar] = avatarsIn(canvasElement)
    await expect(avatar).toHaveAttribute("aria-hidden", "true")
    await expect(avatar.style.getPropertyValue("--agent")).toBe("var(--netuno)")
    await expect(avatar.getBoundingClientRect().width).toBe(32)
    const [lit, shade, crater] = fills(avatar)
    await expect(new Set([lit, shade, crater]).size).toBe(3)
  },
}

const agents: { hue: AgentHue; name: string }[] = [
  { hue: "netuno", name: "Community manager" },
  { hue: "mare", name: "Mídia paga" },
  { hue: "nebulosa", name: "Controle de verba" },
  { hue: "saturno", name: "Pesquisa de pauta" },
  { hue: "aurora", name: "Revisor de textos" },
  { hue: "marte", name: "Exportação de dados" },
]

/* A cor do agente só no planeta, em linhas de 2px e em fundos de 12%; nunca no texto. */
export const Hues: Story = {
  name: "Cores dos agentes",
  render: () => (
    <ul className="grid w-[30rem] grid-cols-2 gap-2 text-sm font-medium">
      {agents.map((agent) => (
        <li
          key={agent.hue}
          className="flex h-8 items-center gap-2 rounded-lg bg-(--agent)/12 px-2.5 shadow-[inset_2px_0_0_var(--agent)]"
          style={agentHueStyle(agent.hue)}
        >
          <AgentAvatar hue={agent.hue} />
          <span className="truncate">{agent.name}</span>
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const lit = avatarsIn(canvasElement).map((avatar) => fills(avatar)[0])
    await expect(new Set(lit).size).toBe(agents.length)
  },
}

const sizes = [14, 16, 20, 24, 32, 40] as const

export const Sizes: Story = {
  name: "Tamanhos",
  render: () => (
    <div className="flex items-end gap-4">
      {sizes.map((size) => (
        <div
          key={size}
          className="grid justify-items-center gap-1 text-xs text-muted-foreground"
        >
          <AgentAvatar hue="saturno" size={size} />
          {size}px
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const widths = avatarsIn(canvasElement).map(
      (avatar) => avatar.getBoundingClientRect().width,
    )
    await expect(widths).toEqual([...sizes])
  },
}

/* O ponto no canto, com o estado dito em texto ao lado. */
export const WithStatus: Story = {
  name: "Com ponto de status",
  render: () => (
    <ul className="grid gap-3 text-sm">
      <li className="flex items-center gap-2">
        <AgentAvatar hue="mare" size={20} status="info" pulse />
        <span className="font-medium">Mídia paga</span>
        <span className="text-muted-foreground">trabalhando</span>
      </li>
      <li className="flex items-center gap-2">
        <AgentAvatar hue="netuno" size={32} status="warning" />
        <span className="font-medium">Community manager</span>
        <span className="text-muted-foreground">espera você</span>
      </li>
      <li className="flex items-center gap-2">
        <AgentAvatar hue="aurora" size={40} status="success" />
        <span className="font-medium">Revisor de textos</span>
        <span className="text-muted-foreground">terminou</span>
      </li>
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const dots = canvasElement.querySelectorAll<HTMLElement>(
      "[data-slot=agent-avatar] [data-slot=status-dot]",
    )
    await expect(dots).toHaveLength(3)
    await expect(getComputedStyle(dots[0]).animationName).toBe("pulse")
  },
}

/* Numa linha de trabalho, do tamanho do ícone (14px). */
export const InRow: Story = {
  name: "Numa linha",
  render: () => (
    <p className="flex h-7 items-center gap-1.5 px-2 text-sm text-muted-foreground">
      <AgentAvatar hue="nebulosa" />
      Pediu ao{" "}
      <span className="font-medium text-foreground/80">Controle de verba</span>
      para revisar o orçamento
    </p>
  ),
  play: async ({ canvasElement }) => {
    const [avatar] = avatarsIn(canvasElement)
    await expect(avatar.getBoundingClientRect().width).toBe(14)
    await expect(avatar).toHaveAttribute("data-hue", "nebulosa")
  },
}
