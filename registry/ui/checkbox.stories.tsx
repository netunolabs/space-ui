import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent } from "storybook/test"

import { Button } from "./button"
import { Checkbox, CheckboxGroup } from "./checkbox"
import { Field, FieldDescription, FieldLabel } from "./field"

const meta = {
  title: "Componentes/Checkbox",
  component: Checkbox,
  tags: ["autodocs"],
  args: { "aria-label": "Selecionar post" },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Checked: Story = { args: { defaultChecked: true } }

export const Indeterminate: Story = {
  args: { defaultChecked: "indeterminate" },
}

const tokenColor = (root: HTMLElement, className: string) => {
  const probe = document.createElement("span")
  probe.className = className
  root.append(probe)
  const { color, backgroundColor } = getComputedStyle(probe)
  probe.remove()
  return { color, backgroundColor }
}

/* Marcado em `--foreground`, com o visto na cor do fundo: as caixas do chat, sem a Aurora. */
export const Neutral: Story = {
  name: "Neutro",
  render: () => (
    <div className="flex flex-col gap-3">
      {/* biome-ignore lint/a11y/noLabelWithoutControl: o Checkbox/Switch do ui-sdk é o controle */}
      <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
        <Checkbox variant="neutral" defaultChecked />
        Não perguntar de novo
      </label>
      {/* biome-ignore lint/a11y/noLabelWithoutControl: o Checkbox/Switch do ui-sdk é o controle */}
      <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
        <Checkbox variant="neutral" />
        Aprovar todas as sugeridas
      </label>
      {/* biome-ignore lint/a11y/noLabelWithoutControl: o Checkbox/Switch do ui-sdk é o controle */}
      <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
        <Checkbox variant="neutral" defaultChecked="indeterminate" />
        Algumas variações
      </label>
      {/* biome-ignore lint/a11y/noLabelWithoutControl: o Checkbox/Switch do ui-sdk é o controle */}
      <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
        <Checkbox defaultChecked />
        Padrão, em Aurora
      </label>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const checked = canvas.getByRole("checkbox", {
      name: "Não perguntar de novo",
    })
    const empty = canvas.getByRole("checkbox", {
      name: "Aprovar todas as sugeridas",
    })
    const mixed = canvas.getByRole("checkbox", { name: "Algumas variações" })
    const brand = canvas.getByRole("checkbox", { name: "Padrão, em Aurora" })
    const foreground = tokenColor(
      canvasElement,
      "bg-foreground text-background",
    )
    const primary = tokenColor(canvasElement, "bg-primary").backgroundColor
    await expect(checked).toHaveAttribute("data-variant", "neutral")
    for (const box of [checked, mixed]) {
      await expect(getComputedStyle(box).backgroundColor).toBe(
        foreground.backgroundColor,
      )
      await expect(getComputedStyle(box).color).toBe(foreground.color)
    }
    await expect(getComputedStyle(empty).backgroundColor).not.toBe(
      foreground.backgroundColor,
    )
    await userEvent.click(empty)
    await expect(empty).toBeChecked()
    await expect(getComputedStyle(empty).backgroundColor).toBe(
      foreground.backgroundColor,
    )
    await expect(brand).toHaveAttribute("data-variant", "default")
    await expect(getComputedStyle(brand).backgroundColor).toBe(primary)
    empty.blur()
  },
}

export const Disabled: Story = {
  render: () => (
    <div className="flex gap-3">
      <Checkbox disabled aria-label="Desabilitado" />
      <Checkbox disabled defaultChecked aria-label="Desabilitado e marcado" />
    </div>
  ),
}

/* Um rótulo em volta: clicar no texto marca. */
export const WithLabel: Story = {
  render: () => (
    // biome-ignore lint/a11y/noLabelWithoutControl: o Checkbox/Switch do ui-sdk é o controle
    <label className="flex items-center gap-2 text-sm">
      <Checkbox defaultChecked />
      Publicar também nos Stories
    </label>
  ),
}

export const InField: Story = {
  render: () => (
    <Field className="w-80">
      <Checkbox />
      <FieldLabel>Repostar no Facebook</FieldLabel>
      <FieldDescription>
        O mesmo post vai para a página conectada.
      </FieldDescription>
    </Field>
  ),
}

const redes = [
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "tiktok", label: "TikTok" },
  { value: "linkedin", label: "LinkedIn" },
]

/* O "Todas" é `parent`: marca e desmarca o grupo e fica indeterminado sozinho. */
export const GroupWithParent: Story = {
  render: function GroupWithParent() {
    const [value, setValue] = React.useState<string[]>(["instagram"])
    return (
      <div className="flex flex-col gap-3">
        <CheckboxGroup
          aria-label="Redes"
          value={value}
          onValueChange={setValue}
          allValues={redes.map((rede) => rede.value)}
        >
          {/* biome-ignore lint/a11y/noLabelWithoutControl: o Checkbox/Switch do ui-sdk é o controle */}
          <label className="flex items-center gap-2 text-sm font-medium">
            <Checkbox parent />
            Todas as redes
          </label>
          {redes.map((rede) => (
            // biome-ignore lint/a11y/noLabelWithoutControl: o Checkbox/Switch do ui-sdk é o controle
            <label
              key={rede.value}
              className="flex items-center gap-2 ps-6 text-sm"
            >
              <Checkbox value={rede.value} />
              {rede.label}
            </label>
          ))}
        </CheckboxGroup>
        <p className="text-sm text-muted-foreground">
          Marcadas: {value.join(", ") || "nenhuma"}
        </p>
      </div>
    )
  },
}

export const InNativeForm: Story = {
  render: function InNativeForm() {
    const [sent, setSent] = React.useState("")
    return (
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(new FormData(event.currentTarget).getAll("redes").join(", "))
        }}
      >
        <CheckboxGroup
          name="redes"
          required
          defaultValue={["instagram"]}
          aria-label="Redes"
        >
          {redes.map((rede) => (
            // biome-ignore lint/a11y/noLabelWithoutControl: o Checkbox/Switch do ui-sdk é o controle
            <label key={rede.value} className="flex items-center gap-2 text-sm">
              <Checkbox value={rede.value} />
              {rede.label}
            </label>
          ))}
        </CheckboxGroup>
        <div className="flex gap-2">
          <Button type="submit" size="sm">
            Salvar
          </Button>
          <Button type="reset" size="sm" variant="outline">
            Restaurar
          </Button>
        </div>
        {sent && <p className="text-sm">redes = {sent}</p>}
      </form>
    )
  },
}
