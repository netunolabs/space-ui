import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBold,
  IconDeviceFloppy,
  IconItalic,
  IconMoodSmile,
  IconPhoto,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, screen, userEvent, waitFor } from "storybook/test"

import { Button } from "./button"
import {
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
} from "./tooltip"

const meta = {
  title: "Componentes/Tooltip",
  component: Tooltip,
  tags: ["autodocs"],
} satisfies Meta<typeof Tooltip>

export default meta
type Story = StoryObj<typeof meta>

/* Gatilho só com ícone: o tooltip vira o nome acessível do botão. */
export const Default: Story = {
  render: () => (
    <Tooltip>
      <TooltipTrigger render={<Button variant="outline" size="icon" />}>
        <IconPhoto />
      </TooltipTrigger>
      <TooltipContent>Adicionar mídia</TooltipContent>
    </Tooltip>
  ),
}

/* Uma barra de ferramentas: com um aberto, o próximo abre na hora (sem provider). */
export const Toolbar: Story = {
  render: () => (
    <div className="flex gap-1 rounded-lg border p-1">
      {[
        { label: "Negrito", icon: <IconBold />, shortcut: "mod+b" },
        { label: "Itálico", icon: <IconItalic />, shortcut: "mod+i" },
        { label: "Emoji", icon: <IconMoodSmile />, shortcut: undefined },
      ].map((tool) => (
        <Tooltip key={tool.label} shortcut={tool.shortcut}>
          <TooltipTrigger render={<Button variant="ghost" size="icon-sm" />}>
            {tool.icon}
          </TooltipTrigger>
          <TooltipContent side="bottom">
            {tool.label}
            {tool.shortcut && <TooltipShortcut />}
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  ),
}

/* Com `hoverableWhenDisabled`, o botão desligado fica focável e recebe o hover; o tooltip some quando a legenda é preenchida. */
export const DisabledReason: Story = {
  render: function Render() {
    const [legenda, setLegenda] = React.useState("")
    const bloqueado = !legenda.trim()
    return (
      <div className="flex flex-col items-start gap-3">
        <input
          aria-label="Legenda"
          placeholder="Escreva a legenda"
          className="h-9 w-64 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring"
          value={legenda}
          onChange={(event) => setLegenda(event.target.value)}
        />
        <Tooltip disabled={!bloqueado}>
          <TooltipTrigger
            render={
              <Button disabled={bloqueado} hoverableWhenDisabled>
                <IconDeviceFloppy /> Publicar
              </Button>
            }
          />
          <TooltipContent side="right">
            Adicione uma legenda para publicar
          </TooltipContent>
        </Tooltip>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", { name: "Publicar" })
    await expect(button).toHaveAttribute("aria-disabled", "true")
    await userEvent.hover(button)
    const tooltip = await screen.findByRole("tooltip")
    await waitFor(() =>
      expect(tooltip).toHaveTextContent("Adicione uma legenda para publicar"),
    )
    await userEvent.unhover(button)
  },
}
