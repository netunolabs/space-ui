import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconArrowBackUp, IconCommand } from "@tabler/icons-react"
import { expect } from "storybook/test"

import { Kbd, KbdGroup } from "./kbd"

const meta = {
  title: "Componentes/Kbd",
  component: Kbd,
  tags: ["autodocs"],
  args: { children: "Esc" },
  argTypes: {
    variant: { control: "select", options: ["default", "inverse"] },
  },
} satisfies Meta<typeof Kbd>

export default meta
type Story = StoryObj<typeof meta>

/* 20px de altura, 12px e o peso do texto em volta (400). */
export const Default: Story = {
  play: async ({ canvas }) => {
    const key = canvas.getByText("Esc")
    const style = getComputedStyle(key)
    await expect(key.tagName).toBe("KBD")
    await expect(key).toHaveAttribute("data-slot", "kbd")
    await expect(key.getBoundingClientRect().height).toBe(20)
    await expect(style.fontSize).toBe("12px")
    await expect(style.fontWeight).toBe("400")
  },
}

/* Uma combinação: o <kbd> de fora agrupa as teclas, como pede o HTML. */
export const Group: Story = {
  render: () => (
    <KbdGroup>
      <Kbd>⌘</Kbd>
      <Kbd>K</Kbd>
    </KbdGroup>
  ),
  play: async ({ canvasElement }) => {
    const group = canvasElement.querySelector("[data-slot=kbd-group]")
    await expect(group?.tagName).toBe("KBD")
    await expect(group?.querySelectorAll("kbd")).toHaveLength(2)
  },
}

export const WithIcon: Story = {
  render: () => (
    <div className="flex items-center gap-2">
      <Kbd>
        <IconCommand aria-hidden="true" />
        <span className="sr-only">Command</span>
      </Kbd>
      <Kbd>
        <IconArrowBackUp aria-hidden="true" /> Enter
      </Kbd>
      <Kbd>Shift</Kbd>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const icons = canvasElement.querySelectorAll("kbd svg")
    await expect(icons).toHaveLength(2)
    for (const icon of icons)
      await expect(icon.getBoundingClientRect().width).toBe(12)
  },
}

export const InText: Story = {
  render: () => (
    <p className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
      <KbdGroup>
        <Kbd>⌥</Kbd>
        <Kbd>End</Kbd>
      </KbdGroup>
      vai para a última resposta,
      <KbdGroup>
        <Kbd>⌥</Kbd>
        <Kbd>A</Kbd>
      </KbdGroup>
      vai para o pedido pendente.
    </p>
  ),
  play: async ({ canvasElement }) => {
    const groups = canvasElement.querySelectorAll("[data-slot=kbd-group]")
    await expect(groups).toHaveLength(2)
    for (const key of canvasElement.querySelectorAll("[data-slot=kbd]"))
      await expect(getComputedStyle(key).fontWeight).toBe("400")
  },
}

/* Sobre `--foreground`, como dentro do Tooltip. */
export const Inverse: Story = {
  render: () => (
    <div className="flex items-center gap-2 rounded-md bg-foreground px-3 py-1.5 text-xs text-background">
      Copiar resposta
      <KbdGroup>
        <Kbd variant="inverse">⌘</Kbd>
        <Kbd variant="inverse">C</Kbd>
      </KbdGroup>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const keys = canvasElement.querySelectorAll("[data-slot=kbd]")
    await expect(keys).toHaveLength(2)
    for (const key of keys)
      await expect(key).toHaveAttribute("data-variant", "inverse")
  },
}
