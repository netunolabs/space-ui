import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandTiktok,
} from "@tabler/icons-react"
import * as React from "react"
import { expect } from "storybook/test"

import { Button } from "./button"
import { PlatformPicker, PlatformPickerItem } from "./platform-picker"

const redes = [
  { value: "instagram", label: "Instagram", Icon: IconBrandInstagram },
  { value: "facebook", label: "Facebook", Icon: IconBrandFacebook },
  { value: "tiktok", label: "TikTok", Icon: IconBrandTiktok },
  { value: "linkedin", label: "LinkedIn", Icon: IconBrandLinkedin },
]

function Chips({ semLinkedin = false }: { semLinkedin?: boolean }) {
  return redes.map(({ value, label, Icon }) => (
    <PlatformPickerItem
      key={value}
      value={value}
      disabled={semLinkedin && value === "linkedin"}
    >
      <Icon aria-hidden="true" />
      {label}
    </PlatformPickerItem>
  ))
}

const meta = {
  title: "Componentes/PlatformPicker",
  component: PlatformPicker,
  tags: ["autodocs"],
  args: { "aria-label": "Redes onde publicar" },
} satisfies Meta<typeof PlatformPicker>

export default meta
type Story = StoryObj<typeof meta>

/* Tab entra no grupo; ← → movem; Espaço alterna; Ctrl/⌘+A alterna todas. */
export const Default: Story = {
  args: { defaultValue: ["instagram"] },
  render: (args) => (
    <PlatformPicker {...args}>
      <Chips />
    </PlatformPicker>
  ),
}

/* LinkedIn indisponível: o foco ainda chega nele, mas não dá para escolher. */
export const ItemIndisponivel: Story = {
  args: { defaultValue: ["instagram", "facebook"] },
  render: (args) => (
    <PlatformPicker {...args}>
      <Chips semLinkedin />
    </PlatformPicker>
  ),
}

export const Controlado: Story = {
  render: (args) => {
    const [valor, setValor] = React.useState<string[]>(["tiktok"])
    const [ultimo, setUltimo] = React.useState("")
    return (
      <div className="flex flex-col gap-3">
        <PlatformPicker
          {...args}
          value={valor}
          onValueChange={(next, details) => {
            setValor(next)
            setUltimo(`${details.reason} via ${details.source}`)
          }}
        >
          <Chips />
        </PlatformPicker>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setValor(redes.map((r) => r.value))}
          >
            Todas
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setValor([])}>
            Nenhuma
          </Button>
        </div>
        <p className="font-mono text-xs text-muted-foreground">
          value: {JSON.stringify(valor)} {ultimo && `(${ultimo})`}
        </p>
      </div>
    )
  },
}

/* Com `name`, cada rede escolhida vira um campo do FormData. */
export const NoFormulario: Story = {
  render: (args) => {
    const [enviado, setEnviado] = React.useState<string | null>(null)
    return (
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          setEnviado(
            JSON.stringify(new FormData(event.currentTarget).getAll("redes")),
          )
        }}
      >
        <PlatformPicker {...args} name="redes" defaultValue={["instagram"]}>
          <Chips />
        </PlatformPicker>
        <Button type="submit" className="self-start">
          Salvar
        </Button>
        {enviado && (
          <output className="font-mono text-xs text-muted-foreground">
            FormData.redes: {enviado}
          </output>
        )}
      </form>
    )
  },
}

/* Só os chips esmaecem: o grupo inteiro a 50% por cima deles daria 25%. */
export const Desabilitado: Story = {
  args: { disabled: true, defaultValue: ["facebook"] },
  render: (args) => (
    <PlatformPicker {...args}>
      <Chips />
    </PlatformPicker>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole("listbox", { name: "Redes onde publicar" })
    await expect(getComputedStyle(group).opacity).toBe("1")
    const chip = canvas.getByRole("option", { name: "Facebook" })
    await expect(getComputedStyle(chip).opacity).toBe("0.5")
  },
}
