import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconAlertTriangle,
  IconCalendarTime,
  IconChartBar,
  IconCircleCheck,
  IconDatabase,
  IconLock,
  IconMessageCircle,
  IconPalette,
  IconPhoto,
  IconSearch,
  IconSend,
  IconWorld,
  IconX,
} from "@tabler/icons-react"
import { expect } from "storybook/test"

import { ShineIcon, Spinner } from "./activity-motion"
import { AgentAvatar } from "./agent-avatar"
import { IconBox } from "./icon-box"

const meta = {
  title: "AI Chat/Base/Caixa de ícone",
  component: IconBox,
  tags: ["autodocs"],
  args: { icon: IconChartBar },
  argTypes: {
    tone: {
      control: "select",
      options: [
        "default",
        "inherit",
        "faint",
        "foreground",
        "success",
        "warning",
        "danger",
      ],
    },
  },
} satisfies Meta<typeof IconBox>

export default meta
type Story = StoryObj<typeof meta>

/* A caixa tem 14px e o glifo 16px, traço 1,75, na cor `--icon`. */
export const Default: Story = {
  name: "Padrão",
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector<HTMLElement>("[data-slot=icon-box]")
    const glyph = box?.querySelector("svg")
    await expect(box).toHaveAttribute("aria-hidden", "true")
    await expect(box?.getBoundingClientRect().width).toBe(14)
    await expect(glyph?.getBoundingClientRect().width).toBe(16)
    await expect(glyph).toHaveAttribute("stroke-width", "1.75")
  },
}

const tools = [
  { icon: IconDatabase, label: "dados" },
  { icon: IconChartBar, label: "métricas" },
  { icon: IconMessageCircle, label: "comentários" },
  { icon: IconPhoto, label: "post" },
  { icon: IconPalette, label: "imagem gerada" },
  { icon: IconSearch, label: "pesquisa" },
  { icon: IconWorld, label: "página" },
  { icon: IconCalendarTime, label: "agendar" },
  { icon: IconSend, label: "publicar" },
  { icon: IconLock, label: "aprovação" },
]

export const ToolIcons: Story = {
  name: "Ícones das ferramentas",
  render: () => (
    <ul className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm text-muted-foreground">
      {tools.map((tool) => (
        <li key={tool.label} className="flex h-7 items-center gap-1.5 px-2">
          <IconBox icon={tool.icon} />
          {tool.label}
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const boxes = canvasElement.querySelectorAll("[data-slot=icon-box]")
    await expect(boxes).toHaveLength(tools.length)
    for (const box of boxes) {
      await expect(box).toHaveAttribute("data-tone", "default")
      await expect(box.getBoundingClientRect().width).toBe(14)
    }
  },
}

const tones = [
  { tone: "default", icon: IconChartBar, label: "Padrão (--icon)" },
  { tone: "faint", icon: IconChartBar, label: "Apagado (etapa terminada)" },
  { tone: "foreground", icon: IconChartBar, label: "Cabeçalho de cartão" },
  { tone: "success", icon: IconCircleCheck, label: "Concluído" },
  { tone: "warning", icon: IconAlertTriangle, label: "Aviso" },
  { tone: "danger", icon: IconX, label: "Erro" },
] as const

/* O tom nunca é o único sinal: a palavra vem ao lado. */
export const Tones: Story = {
  name: "Tons",
  render: () => (
    <ul className="grid gap-1 text-sm">
      {tones.map((item) => (
        <li key={item.tone} className="flex h-7 items-center gap-1.5 px-2">
          <IconBox icon={item.icon} tone={item.tone} />
          {item.label}
        </li>
      ))}
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const boxes = [...canvasElement.querySelectorAll("[data-slot=icon-box]")]
    await expect(boxes.map((box) => box.getAttribute("data-tone"))).toEqual(
      tones.map((item) => item.tone),
    )
    const [plain, , , success] = boxes
    await expect(getComputedStyle(success).color).not.toBe(
      getComputedStyle(plain).color,
    )
  },
}

/* Sem `icon`, o filho ocupa a caixa: brilho, giro ou o planeta do agente. */
export const WithChildren: Story = {
  name: "Com filho",
  render: () => (
    <ul className="grid gap-1 text-sm text-muted-foreground">
      <li className="flex h-7 items-center gap-1.5 px-2">
        <IconBox tone="inherit">
          <ShineIcon icon={IconWorld} />
        </IconBox>
        Pesquisando tendências de skincare no Natal
      </li>
      <li className="flex h-7 items-center gap-1.5 px-2">
        <IconBox>
          <Spinner />
        </IconBox>
        Gerando vídeo de 15 s para os Reels
      </li>
      <li className="flex h-7 items-center gap-1.5 px-2">
        <IconBox>
          <AgentAvatar hue="mare" />
        </IconBox>
        Mídia paga
      </li>
    </ul>
  ),
  play: async ({ canvasElement }) => {
    const boxes = canvasElement.querySelectorAll("[data-slot=icon-box]")
    await expect(
      boxes[0].querySelector("[data-slot=shine-icon]"),
    ).not.toBeNull()
    await expect(boxes[1].querySelector("[data-slot=spinner]")).not.toBeNull()
    await expect(
      boxes[2].querySelector("[data-slot=agent-avatar]"),
    ).not.toBeNull()
    for (const box of boxes)
      await expect(box).toHaveAttribute("aria-hidden", "true")
  },
}
