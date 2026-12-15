import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

import { Button, buttonVariants } from "./button"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "./popover"

const meta = {
  title: "Componentes/Popover",
  component: Popover,
  tags: ["autodocs"],
} satisfies Meta<typeof Popover>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        Métricas do post
      </PopoverTrigger>
      <PopoverContent>
        <PopoverTitle>Últimas 24 horas</PopoverTitle>
        <PopoverDescription>
          3.240 impressões, 412 curtidas e 38 comentários.
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  ),
}

/* Um formulário curto: o foco entra no campo e Esc volta para o gatilho. */
export const WithForm: Story = {
  render: function Render() {
    const [orcamento, setOrcamento] = React.useState("50")
    return (
      <Popover>
        <PopoverTrigger className={buttonVariants({ variant: "outline" })}>
          Orçamento diário: R$ {orcamento}
        </PopoverTrigger>
        <PopoverContent side="bottom" align="start">
          <PopoverTitle>Orçamento diário</PopoverTitle>
          <label className="grid gap-2 text-sm">
            Valor em reais
            <input
              type="number"
              min={1}
              className="h-9 rounded-lg border border-input bg-background px-3 outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring"
              value={orcamento}
              onChange={(event) => setOrcamento(event.target.value)}
            />
          </label>
          <PopoverClose className={buttonVariants({ size: "sm" })}>
            Aplicar
          </PopoverClose>
        </PopoverContent>
      </Popover>
    )
  },
}

export const Sides: Story = {
  render: () => (
    <div className="grid grid-cols-2 gap-2">
      {(["top", "right", "bottom", "left"] as const).map((side) => (
        <Popover key={side}>
          <PopoverTrigger className={buttonVariants({ variant: "outline" })}>
            {side}
          </PopoverTrigger>
          <PopoverContent side={side} className="w-48">
            <PopoverDescription>Abre em “{side}”.</PopoverDescription>
          </PopoverContent>
        </Popover>
      ))}
    </div>
  ),
}

export const Controlled: Story = {
  render: function Render() {
    const [open, setOpen] = React.useState(false)
    return (
      <div className="flex flex-col items-center gap-3">
        <Popover open={open} onOpenChange={(next) => setOpen(next)}>
          <PopoverTrigger className={buttonVariants({ variant: "outline" })}>
            Dica de horário
          </PopoverTrigger>
          <PopoverContent>
            <PopoverTitle>Melhor horário</PopoverTitle>
            <PopoverDescription>
              Seu público engaja mais às terças, entre 19h e 21h.
            </PopoverDescription>
          </PopoverContent>
        </Popover>
        <p className="text-sm text-muted-foreground">open = {String(open)}</p>
      </div>
    )
  },
}
