import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

import { Button } from "./button"
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "./meter"

const brl = { style: "currency", currency: "BRL" } as const

const meta = {
  title: "Componentes/Meter",
  component: Meter,
  tags: ["autodocs"],
  args: { value: 6200, max: 10000 },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Meter>

export default meta
type Story = StoryObj<typeof meta>

export const Orcamento: Story = {
  render: (args) => (
    <Meter {...args} format={brl} locale="pt-BR">
      <MeterLabel>Orçamento usado</MeterLabel>
      <MeterValue />
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
    </Meter>
  ),
}

/* Acima de 90% a barra fica vermelha. */
export const QuaseNoLimite: Story = {
  args: { value: 9450 },
  render: Orcamento.render,
}

/* O visível fica compacto e o leitor de tela ouve a frase inteira. */
export const ValorVisivelEFalado: Story = {
  render: () => (
    <Meter
      value={18}
      max={30}
      locale="pt-BR"
      getValueLabel={(value, details) =>
        `${value} de ${details.max} posts agendados, ${details.formatted}`
      }
    >
      <MeterLabel>Posts do mês</MeterLabel>
      <MeterValue>18 / 30</MeterValue>
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
    </Meter>
  ),
}

/* O Meter não tem estado próprio: segue o `value` que o app passa. */
export const AtualizandoAoVivo: Story = {
  render: () => {
    const [gasto, setGasto] = React.useState(4000)
    return (
      <div className="flex flex-col gap-4">
        <Meter value={gasto} max={10000} format={brl} locale="pt-BR">
          <MeterLabel>Campanha “Black Friday”</MeterLabel>
          <MeterValue />
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setGasto((v) => Math.min(v + 1500, 10000))}
          >
            Gastar R$ 1.500
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setGasto(0)}>
            Zerar
          </Button>
        </div>
      </div>
    )
  },
}
