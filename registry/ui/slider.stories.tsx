import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconPlayerPlayFilled } from "@tabler/icons-react"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import { Button } from "./button"
import { Field, FieldDescription, FieldLabel } from "./field"
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "./slider"

const meta = {
  title: "Componentes/Slider",
  component: Slider,
  tags: ["autodocs"],
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof Slider>

export default meta
type Story = StoryObj<typeof meta>

const reais = {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
} as const

const thumbValue = (thumb: HTMLElement) =>
  Number((thumb as HTMLInputElement).value)

/* Setas andam um passo, Shift+seta e PageUp/PageDown dez, Home e End vão às pontas. */
export const Default: Story = {
  render: () => (
    <Slider
      defaultValue={40}
      thumbLabels={["Volume das notificações"]}
      locale="pt-BR"
    />
  ),
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole("slider", {
      name: "Volume das notificações",
    })
    await userEvent.tab()
    await expect(thumb).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(thumbValue(thumb)).toBe(41)
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    await expect(thumbValue(thumb)).toBe(39)
    await userEvent.keyboard("{PageUp}")
    await expect(thumbValue(thumb)).toBe(49)
    await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}")
    await expect(thumbValue(thumb)).toBe(39)
    await userEvent.keyboard("{End}")
    await expect(thumbValue(thumb)).toBe(100)
    await userEvent.keyboard("{ArrowRight}")
    await expect(thumbValue(thumb)).toBe(100)
    await userEvent.keyboard("{Home}")
    await expect(thumbValue(thumb)).toBe(0)
  },
}

/* No Field, o rótulo nomeia o polegar e o SliderValue mostra o valor formatado. */
export const InField: Story = {
  render: () => (
    <Field>
      <Slider
        defaultValue={60}
        max={500}
        step={10}
        format={reais}
        locale="pt-BR"
      >
        <div className="flex items-center justify-between gap-3">
          <FieldLabel>Orçamento diário</FieldLabel>
          <SliderValue />
        </div>
        <SliderControl />
      </Slider>
      <FieldDescription>O agente nunca passa desse valor.</FieldDescription>
    </Field>
  ),
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole("slider", { name: "Orçamento diário" })
    await expect(canvas.getByText(/R\$\s?60/)).toBeVisible()
    await userEvent.click(canvas.getByText("Orçamento diário"))
    await expect(thumb).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(thumbValue(thumb)).toBe(70)
    await expect(canvas.getByText(/R\$\s?70/)).toBeVisible()
    await expect(thumb).toHaveAccessibleDescription(
      "O agente nunca passa desse valor.",
    )
  },
}

/* Uma faixa: um polegar por ponta, cada um com o próprio nome, e eles não se cruzam. */
export const Range: Story = {
  render: () => (
    <Field>
      <Slider
        defaultValue={[200, 800]}
        max={1000}
        step={50}
        format={reais}
        locale="pt-BR"
      >
        <div className="flex items-center justify-between gap-3">
          <FieldLabel>Verba da campanha</FieldLabel>
          <SliderValue />
        </div>
        <SliderControl thumbLabels={["Verba mínima", "Verba máxima"]} />
      </Slider>
    </Field>
  ),
  play: async ({ canvas }) => {
    const min = canvas.getByRole("slider", { name: "Verba mínima" })
    const max = canvas.getByRole("slider", { name: "Verba máxima" })
    await userEvent.tab()
    await expect(min).toHaveFocus()
    await userEvent.keyboard("{End}")
    await expect(thumbValue(min)).toBe(800)
    await userEvent.tab()
    await expect(max).toHaveFocus()
    await userEvent.keyboard("{Home}")
    await expect(thumbValue(max)).toBe(800)
    await userEvent.keyboard("{PageUp}")
    await expect(thumbValue(max)).toBe(1000)
    await expect(canvas.getByText(/R\$\s?800\s?–\s?R\$\s?1\.000/)).toBeVisible()
  },
}

export const Vertical: Story = {
  render: () => (
    <div className="flex h-48 gap-8">
      <Slider
        orientation="vertical"
        defaultValue={70}
        thumbLabels={["Grave"]}
      />
      <Slider
        orientation="vertical"
        defaultValue={30}
        thumbLabels={["Agudo"]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const grave = canvas.getByRole("slider", { name: "Grave" })
    await expect(grave).toHaveAttribute("aria-orientation", "vertical")
    await userEvent.tab()
    await userEvent.keyboard("{ArrowUp}")
    await expect(thumbValue(grave)).toBe(71)
    const track = grave.closest("[data-slot=slider-track]") as HTMLElement
    await expect(track.getBoundingClientRect().height).toBeGreaterThan(100)
  },
}

/* Desabilitado não recebe foco nem muda, e não vai no form. */
export const Disabled: Story = {
  // Texto de um controle desabilitado é isento de contraste (WCAG 1.4.3).
  parameters: {
    a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } },
  },
  render: () => (
    <Field>
      <Slider defaultValue={50} disabled locale="pt-BR">
        <div className="flex items-center justify-between gap-3">
          <FieldLabel>Brilho da marca d'água</FieldLabel>
          <SliderValue />
        </div>
        <SliderControl />
      </Slider>
      <FieldDescription>Definido pelo kit da marca.</FieldDescription>
    </Field>
  ),
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole("slider", { name: "Brilho da marca d'água" })
    await expect(thumb).toBeDisabled()
    await userEvent.tab()
    await expect(thumb).not.toHaveFocus()
  },
}

/* `onValueChange` corre a cada passo; `onValueCommit` só quando a tecla sobe ou o ponteiro solta. */
export const SaveOnCommit: Story = {
  render: function SaveOnCommit() {
    const [value, setValue] = React.useState(5)
    const [saved, setSaved] = React.useState<number[]>([])
    return (
      <div className="grid gap-3">
        <Slider
          value={value}
          onValueChange={(next) => setValue(next)}
          onValueCommit={(next) => setSaved((list) => [...list, next])}
          thumbLabels={["Frequência de posts por semana"]}
          max={21}
        />
        <p className="text-sm text-muted-foreground tabular-nums">
          {value} posts · salvo {saved.length}×
        </p>
        <Button size="sm" variant="outline" onClick={() => setValue(3)}>
          Voltar ao padrão
        </Button>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole("slider")
    await userEvent.tab()
    await userEvent.keyboard("{ArrowRight}{ArrowRight}")
    await expect(canvas.getByText("7 posts · salvo 2×")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Voltar ao padrão" }),
    )
    await expect(thumbValue(thumb)).toBe(3)
    await expect(canvas.getByText("3 posts · salvo 2×")).toBeVisible()
  },
}

/* Com `name`, um polegar envia o número e uma faixa envia "início/fim"; o reset volta ao padrão. */
export const InNativeForm: Story = {
  render: function InNativeForm() {
    const [sent, setSent] = React.useState("")
    return (
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(
            [...new FormData(event.currentTarget)]
              .map(([name, value]) => `${name}=${value}`)
              .join(", "),
          )
        }}
      >
        <Slider
          name="idade"
          defaultValue={[18, 34]}
          min={13}
          max={65}
          aria-label="Faixa de idade do público"
          thumbLabels={["Idade mínima", "Idade máxima"]}
        />
        <div className="flex gap-2">
          <Button type="submit" size="sm">
            Salvar público
          </Button>
          <Button type="reset" size="sm" variant="outline">
            Restaurar
          </Button>
        </div>
        {sent && <p className="text-sm">{sent}</p>}
      </form>
    )
  },
  play: async ({ canvas }) => {
    const min = canvas.getByRole("slider", { name: "Idade mínima" })
    await userEvent.tab()
    await userEvent.keyboard("{ArrowRight}{ArrowRight}")
    await userEvent.click(
      canvas.getByRole("button", { name: "Salvar público" }),
    )
    await expect(canvas.getByText("idade=20/34")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Restaurar" }))
    await waitFor(() => expect(thumbValue(min)).toBe(18))
  },
}

/* As partes aceitam outro visual: a barra de um vídeo, na cor do texto sobre o véu. */
export const MediaBar: Story = {
  render: () => (
    <div className="flex h-8 items-center gap-2.5 rounded-lg bg-video px-2.5 text-xs text-white">
      <IconPlayerPlayFilled aria-hidden="true" className="size-3.5" />
      <span className="tabular-nums">0:12 / 0:45</span>
      <Slider
        defaultValue={12}
        max={45}
        format={(seconds) => `${seconds} segundos`}
        className="min-w-0 flex-1"
      >
        <SliderControl className="h-4">
          <SliderTrack className="h-0.75 bg-current/30">
            <SliderIndicator className="bg-current" />
            <SliderThumb
              aria-label="Posição do vídeo"
              className="size-2.5 border-0 bg-current shadow-none"
            />
          </SliderTrack>
        </SliderControl>
      </Slider>
    </div>
  ),
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole("slider", { name: "Posição do vídeo" })
    await expect(thumb).toHaveAttribute("aria-valuetext", "12 segundos")
    const knob = thumb.closest("[data-slot=slider-thumb]") as HTMLElement
    await expect(knob.getBoundingClientRect().width).toBe(10)
    await userEvent.tab()
    await userEvent.keyboard("{End}")
    await expect(thumb).toHaveAttribute("aria-valuetext", "45 segundos")
  },
}
