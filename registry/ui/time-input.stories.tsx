import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

import { TimeInput } from "./time-input"

const meta = {
  title: "Componentes/TimeInput",
  component: TimeInput,
  tags: ["autodocs"],
  args: { "aria-label": "Horário de publicação", defaultValue: "09:30" },
} satisfies Meta<typeof TimeInput>

export default meta
type Story = StoryObj<typeof meta>

/* Clique na hora e digite 1430; setas sobem e descem cada parte. */
export const Default: Story = {}

export const Vazio: Story = { args: { defaultValue: null } }

/* Fora do horário comercial fica inválido. */
export const ForaDoIntervalo: Story = {
  args: { min: "08:00", max: "20:00", defaultValue: "22:15" },
}

export const Relogio12h: Story = { args: { hourCycle: 12, locale: "en-US" } }

export const Desabilitado: Story = { args: { disabled: true } }

export const Controlado: Story = {
  render: () => {
    const [hora, setHora] = React.useState<string | null>("18:00")
    return (
      <div className="flex flex-col gap-2">
        <TimeInput
          aria-label="Horário de publicação"
          value={hora}
          onValueChange={setHora}
        />
        <p className="font-mono text-xs text-muted-foreground">
          value: {JSON.stringify(hora)}
        </p>
      </div>
    )
  },
}
