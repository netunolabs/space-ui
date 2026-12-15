import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect } from "storybook/test"

import { Field, FieldDescription, FieldLabel } from "./field"
import { Switch } from "./switch"

const meta = {
  title: "Componentes/Switch",
  component: Switch,
  tags: ["autodocs"],
  args: { "aria-label": "Publicação automática" },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Checked: Story = { args: { defaultChecked: true } }

/* Com movimento reduzido no sistema, o trilho e o polegar trocam sem transição. */
export const MovimentoReduzido: Story = {
  args: { defaultChecked: true },
  play: async ({ canvas }) => {
    const control = canvas.getByRole("switch", {
      name: "Publicação automática",
    })
    await expect(control).toHaveClass("motion-reduce:transition-none")
    const thumb = control.querySelector("[data-slot=switch-thumb], span")
    await expect(thumb).toHaveClass("motion-reduce:transition-none")
  },
}

export const Disabled: Story = {
  render: () => (
    <div className="flex gap-3">
      <Switch disabled aria-label="Desligado e desabilitado" />
      <Switch disabled defaultChecked aria-label="Ligado e desabilitado" />
    </div>
  ),
}

export const InField: Story = {
  render: () => (
    <Field className="w-96">
      <Switch defaultChecked />
      <FieldLabel>Publicação automática</FieldLabel>
      <FieldDescription>
        O agente publica nos horários de maior alcance sem pedir aprovação.
      </FieldDescription>
    </Field>
  ),
}

/* `details.cancel()` desfaz a troca: aqui, desligar pede confirmação. */
export const ControlledWithCancel: Story = {
  render: function ControlledWithCancel() {
    const [on, setOn] = React.useState(true)
    return (
      <div className="flex flex-col gap-2">
        {/* biome-ignore lint/a11y/noLabelWithoutControl: o Checkbox/Switch do ui-sdk é o controle */}
        <label className="flex items-center gap-2 text-sm">
          <Switch
            checked={on}
            onCheckedChange={(checked, details) => {
              if (!checked && !window.confirm("Pausar todos os anúncios?")) {
                details.cancel()
                return
              }
              setOn(checked)
            }}
          />
          Anúncios ativos
        </label>
        <p className="text-sm text-muted-foreground">
          Estado: {on ? "ligado" : "pausado"}
        </p>
      </div>
    )
  },
}
