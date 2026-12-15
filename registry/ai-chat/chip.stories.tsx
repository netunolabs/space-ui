import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconCornerDownRight } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent } from "storybook/test"

import { Chip } from "./chip"

const meta = {
  title: "AI Chat/Base/Chip",
  component: Chip,
  tags: ["autodocs"],
  args: { children: "Informação errada", onClick: fn() },
} satisfies Meta<typeof Chip>

export default meta
type Story = StoryObj<typeof meta>

const glyphOf = (chip: HTMLElement) =>
  chip.querySelector<SVGElement>("svg:not([data-slot=spinner])")

/* 28px, 13px/500 e a borda fina; o clique chama o `onClick`. */
export const Default: Story = {
  name: "Padrão",
  play: async ({ args, canvas }) => {
    const chip = canvas.getByRole("button", { name: "Informação errada" })
    await expect(chip.getBoundingClientRect().height).toBe(28)
    await expect(getComputedStyle(chip).fontSize).toBe("13px")
    await expect(getComputedStyle(chip).fontWeight).toBe("500")
    await expect(chip).not.toHaveAttribute("aria-pressed")
    await userEvent.click(chip)
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}

/* A seta de 14px no tom de ícone, como numa sugestão de próximo passo. */
export const WithIcon: Story = {
  name: "Com ícone",
  args: { icon: IconCornerDownRight, children: "Agendar para sexta às 18h" },
  play: async ({ canvas }) => {
    const chip = canvas.getByRole("button", {
      name: "Agendar para sexta às 18h",
    })
    const icon = glyphOf(chip)
    await expect(icon).toHaveAttribute("aria-hidden", "true")
    await expect(icon?.getBoundingClientRect().width).toBe(14)
    await expect(icon).toHaveClass("text-icon")
  },
}

const reasons = [
  "Tom errado para a marca",
  "Informação errada",
  "Não seguiu o pedido",
  "Dados desatualizados",
  "Muito longo",
  "Outro",
]

function Reasons({ initial }: { initial: string[] }) {
  const [picked, setPicked] = React.useState(initial)
  const toggle = (reason: string, on: boolean) =>
    setPicked((current) =>
      on ? [...current, reason] : current.filter((item) => item !== reason),
    )
  return (
    <fieldset className="flex max-w-[440px] flex-wrap gap-1.5 border-0">
      <legend className="mb-2 text-sm font-medium">O que não funcionou?</legend>
      {reasons.map((reason) => (
        <Chip
          key={reason}
          pressed={picked.includes(reason)}
          onPressedChange={(on) => toggle(reason, on)}
        >
          {reason}
        </Chip>
      ))}
    </fieldset>
  )
}

/* Interruptor: ligado, o fundo pressionado, a borda do campo e o check à esquerda. */
export const Pressed: Story = {
  name: "Marcado",
  render: () => (
    <Reasons initial={["Tom errado para a marca", "Muito longo"]} />
  ),
  play: async ({ canvas }) => {
    const on = canvas.getByRole("button", { name: "Tom errado para a marca" })
    const off = canvas.getByRole("button", { name: "Informação errada" })
    await expect(on).toHaveAttribute("aria-pressed", "true")
    await expect(glyphOf(on)).not.toBeNull()
    await expect(off).toHaveAttribute("aria-pressed", "false")
    await expect(glyphOf(off)).toBeNull()
    await expect(getComputedStyle(on).backgroundColor).not.toBe(
      getComputedStyle(off).backgroundColor,
    )
    await userEvent.click(off)
    await expect(off).toHaveAttribute("aria-pressed", "true")
    await expect(glyphOf(off)).not.toBeNull()
    off.focus()
    await userEvent.keyboard(" ")
    await expect(off).toHaveAttribute("aria-pressed", "false")
    off.blur()
  },
}

const suggestions = [
  "Gerar 3 variações da imagem",
  "Agendar para sexta às 18h",
  "Ver o resultado por público",
]

/* O escolhido gira e os outros ficam desabilitados, mas ainda no Tab. */
export const Pending: Story = {
  name: "Enviando",
  render: () => (
    <div className="flex flex-wrap gap-1.5">
      {suggestions.map((text, index) => (
        <Chip
          key={text}
          icon={IconCornerDownRight}
          pending={index === 1}
          disabled={index !== 1}
          focusableWhenDisabled
        >
          {text}
        </Chip>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const busy = canvas.getByRole("button", {
      name: "Agendar para sexta às 18h",
    })
    await expect(busy).toHaveAttribute("aria-busy", "true")
    await expect(busy.querySelector("[data-slot=spinner]")).not.toBeNull()
    await expect(glyphOf(busy)).toBeNull()
    const idle = canvas.getByRole("button", {
      name: "Gerar 3 variações da imagem",
    })
    await expect(idle).toHaveAttribute("aria-disabled", "true")
    await expect(idle.querySelector("[data-slot=spinner]")).toBeNull()
    await userEvent.tab()
    await expect(idle).toHaveFocus()
    idle.blur()
  },
}

/* Enquanto gira, o clique e o Enter não chegam ao `onClick`, mesmo sem `disabled`, e o leitor de tela ouve que está indisponível. */
export const PendingIgnoresPress: Story = {
  name: "Enviando ignora o clique",
  args: {
    icon: IconCornerDownRight,
    children: "Agendar para sexta às 18h",
    pending: true,
  },
  play: async ({ args, canvas }) => {
    const chip = canvas.getByRole("button", {
      name: "Agendar para sexta às 18h",
    })
    await expect(chip).toHaveAttribute("aria-disabled", "true")
    await expect(chip).toHaveAttribute("aria-busy", "true")
    await userEvent.click(chip)
    await userEvent.keyboard("{Enter}")
    await expect(args.onClick).not.toHaveBeenCalled()
    chip.blur()
  },
}

/* O `onClick` que chama `preventDefault` cancela a troca: o interruptor fica como estava. */
export const PressCanceled: Story = {
  name: "Clique cancelado não alterna",
  args: {
    pressed: false,
    onPressedChange: fn(),
    onClick: fn((event: React.MouseEvent) => event.preventDefault()),
  },
  play: async ({ args, canvas }) => {
    const chip = canvas.getByRole("button", { name: "Informação errada" })
    await userEvent.click(chip)
    await expect(args.onClick).toHaveBeenCalledOnce()
    await expect(args.onPressedChange).not.toHaveBeenCalled()
    chip.blur()
  },
}

/* O foco do teclado ganha o anel do kit; Enter escolhe. */
export const Focus: Story = {
  name: "Foco pelo teclado",
  args: { icon: IconCornerDownRight, children: "Ver o resultado por público" },
  play: async ({ args, canvas }) => {
    const chip = canvas.getByRole("button", {
      name: "Ver o resultado por público",
    })
    await userEvent.tab()
    await expect(chip).toHaveFocus()
    await expect(getComputedStyle(chip).boxShadow).not.toBe("none")
    await userEvent.keyboard("{Enter}")
    await expect(args.onClick).toHaveBeenCalledOnce()
  },
}

/* Em 360px as razões quebram em linhas; nenhum chip corta o texto. */
export const Mobile: Story = {
  name: "No celular",
  render: () => (
    <div className="w-[328px]">
      <Reasons initial={["Muito longo"]} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const chips = [
      ...canvasElement.querySelectorAll<HTMLElement>("button[aria-pressed]"),
    ]
    await expect(chips).toHaveLength(reasons.length)
    for (const chip of chips)
      await expect(chip.scrollWidth).toBeLessThanOrEqual(chip.clientWidth)
    const rows = new Set(chips.map((chip) => chip.offsetTop))
    await expect(rows.size).toBeGreaterThan(1)
  },
}
