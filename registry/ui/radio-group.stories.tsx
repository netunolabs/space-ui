import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import { Button } from "./button"
import { Field, FieldDescription, FieldError, FieldLabel } from "./field"
import { Radio, RadioGroup, RadioOption } from "./radio-group"

const meta = {
  title: "Componentes/RadioGroup",
  component: RadioGroup,
  tags: ["autodocs"],
} satisfies Meta<typeof RadioGroup>

export default meta
type Story = StoryObj<typeof meta>

const formatos = [
  { value: "feed", label: "Feed" },
  { value: "stories", label: "Stories" },
  { value: "reels", label: "Reels" },
]

function Formatos({
  variant,
  disabled,
}: {
  variant?: "default" | "neutral"
  disabled?: string
}) {
  return formatos.map((formato) => (
    // biome-ignore lint/a11y/noLabelWithoutControl: o Radio do ui-sdk é o controle
    <label key={formato.value} className="flex items-center gap-2 text-sm">
      <Radio
        value={formato.value}
        variant={variant}
        disabled={formato.value === disabled}
      />
      {formato.label}
    </label>
  ))
}

/* Uma parada de Tab só, no marcado; as setas andam, marcam e dão a volta. */
export const Default: Story = {
  render: () => (
    <RadioGroup aria-label="Formato do post" defaultValue="feed">
      <Formatos />
    </RadioGroup>
  ),
  play: async ({ canvas }) => {
    const [feed, stories, reels] = canvas.getAllByRole("radio")
    await expect(feed).toBeChecked()
    await userEvent.tab()
    await expect(feed).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(stories).toHaveFocus()
    await expect(stories).toBeChecked()
    await expect(feed).not.toBeChecked()
    await userEvent.keyboard("{ArrowRight}")
    await expect(reels).toBeChecked()
    await userEvent.keyboard("{ArrowDown}")
    await expect(feed).toHaveFocus()
    await expect(feed).toBeChecked()
    await userEvent.keyboard("{ArrowUp}")
    await expect(reels).toBeChecked()
    await userEvent.tab({ shift: true })
    await userEvent.tab()
    await expect(reels).toHaveFocus()
    await expect(getComputedStyle(reels).width).toBe("16px")
  },
}

/* Sem `defaultValue` nada começa marcado: o Tab cai no primeiro, e o Espaço marca. */
export const NothingChecked: Story = {
  render: () => (
    <RadioGroup aria-label="Formato do post">
      <Formatos />
    </RadioGroup>
  ),
  play: async ({ canvas }) => {
    const [feed] = canvas.getAllByRole("radio")
    for (const radio of canvas.getAllByRole("radio"))
      await expect(radio).not.toBeChecked()
    await userEvent.tab()
    await expect(feed).toHaveFocus()
    await expect(feed).not.toBeChecked()
    await userEvent.keyboard(" ")
    await expect(feed).toBeChecked()
  },
}

/* O visual do chat: marcado em `--foreground`, com o check. */
export const Neutral: Story = {
  render: () => (
    <RadioGroup aria-label="Formato do post" defaultValue="stories">
      <Formatos variant="neutral" />
    </RadioGroup>
  ),
  play: async ({ canvas }) => {
    const checked = canvas.getByRole("radio", { name: "Stories" })
    await expect(checked).toHaveAttribute("data-variant", "neutral")
    await expect(checked.querySelector("svg")).not.toBeNull()
    await expect(
      canvas.getByRole("radio", { name: "Feed" }).querySelector("svg"),
    ).toBeNull()
  },
}

/* As setas pulam o desabilitado; o grupo desabilitado sai do Tab. */
export const Disabled: Story = {
  // Texto de um controle desabilitado é isento de contraste (WCAG 1.4.3).
  parameters: {
    a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } },
  },
  render: () => (
    <div className="flex gap-10">
      <RadioGroup aria-label="Formato (com Stories indisponível)">
        <Formatos disabled="stories" />
      </RadioGroup>
      <RadioGroup aria-label="Formato (bloqueado)" defaultValue="feed" disabled>
        <Formatos />
      </RadioGroup>
    </div>
  ),
  play: async ({ canvas }) => {
    const feed = canvas.getAllByRole("radio", { name: "Feed" })[0]
    const reels = canvas.getAllByRole("radio", { name: "Reels" })[0]
    await userEvent.tab()
    await expect(feed).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(reels).toHaveFocus()
    await expect(reels).toBeChecked()
    await userEvent.tab()
    await expect(document.activeElement?.closest("[role=radiogroup]")).toBe(
      null,
    )
    const locked = canvas.getByRole("radiogroup", {
      name: "Formato (bloqueado)",
    })
    await expect(locked).toHaveAttribute("data-disabled")
  },
}

/* Só leitura: as setas movem o foco e nada muda, e o valor ainda vai no form. */
export const ReadOnly: Story = {
  render: () => (
    <RadioGroup aria-label="Plano da conta" defaultValue="pro" readOnly>
      {["Grátis", "Pro", "Agência"].map((plano) => (
        // biome-ignore lint/a11y/noLabelWithoutControl: o Radio do ui-sdk é o controle
        <label key={plano} className="flex items-center gap-2 text-sm">
          <Radio value={plano === "Pro" ? "pro" : plano} />
          {plano}
        </label>
      ))}
    </RadioGroup>
  ),
  play: async ({ canvas }) => {
    const pro = canvas.getByRole("radio", { name: "Pro" })
    const agencia = canvas.getByRole("radio", { name: "Agência" })
    await userEvent.tab()
    await expect(pro).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(agencia).toHaveFocus()
    await expect(agencia).not.toBeChecked()
    await expect(pro).toBeChecked()
  },
}

const contas = [
  { value: "lumi", label: "Lumi Cosméticos", detail: "act_2093" },
  { value: "lumi-outlet", label: "Lumi Outlet", detail: "act_4410" },
  { value: "studio", label: "Studio Aurora", detail: "act_7781" },
]

/* A linha inteira é o rádio: o conteúdo dá o nome, e um clique em qualquer ponto marca. */
export const Options: Story = {
  render: () => (
    <RadioGroup
      aria-label="Conta de anúncios"
      defaultValue="lumi"
      className="w-80 gap-0.5"
    >
      {contas.map((conta) => (
        <RadioOption key={conta.value} value={conta.value} variant="neutral">
          <span className="min-w-0 flex-1 truncate">{conta.label}</span>
          <span className="text-xs leading-5 text-muted-foreground tabular-nums">
            {conta.detail}
          </span>
        </RadioOption>
      ))}
    </RadioGroup>
  ),
  play: async ({ canvas }) => {
    const outlet = canvas.getByRole("radio", { name: "Lumi Outlet act_4410" })
    await userEvent.click(outlet)
    await expect(outlet).toBeChecked()
    await expect(outlet).toHaveAttribute("data-checked")
    await userEvent.keyboard("{ArrowDown}")
    const studio = canvas.getByRole("radio", { name: "Studio Aurora act_7781" })
    await expect(studio).toHaveFocus()
    await expect(studio).toBeChecked()
    await expect(
      studio.querySelector("[data-slot=radio-option-mark]"),
    ).toHaveAttribute("aria-hidden", "true")
  },
}

const horarios = [
  {
    value: "ter-18",
    label: "ter, 15 dez · 18:00",
    reason: "Pico do seu público",
  },
  {
    value: "qua-12",
    label: "qua, 16 dez · 12:00",
    reason: "Almoço, bom para Reels",
  },
  {
    value: "sex-19",
    label: "sex, 18 dez · 19:00",
    reason: "Melhor dia da semana",
  },
]

/* Opções com descrição; sem o círculo, o fundo marca a escolha, como nos horários sugeridos. */
export const OptionsWithDescription: Story = {
  render: () => (
    <div className="grid w-80 gap-6">
      <RadioGroup
        aria-label="Horário sugerido"
        defaultValue="ter-18"
        className="gap-1"
      >
        {horarios.map((horario) => (
          <RadioOption key={horario.value} value={horario.value}>
            <span className="grid">
              <span className="tabular-nums">{horario.label}</span>
              <span className="text-xs text-muted-foreground">
                {horario.reason}
              </span>
            </span>
          </RadioOption>
        ))}
      </RadioGroup>
      <RadioGroup
        aria-label="Horário sugerido, sem círculo"
        defaultValue="qua-12"
        className="gap-0.5"
      >
        {horarios.map((horario) => (
          <RadioOption
            key={horario.value}
            value={horario.value}
            indicator={false}
          >
            <span className="tabular-nums">{horario.label}</span>
          </RadioOption>
        ))}
      </RadioGroup>
    </div>
  ),
  play: async ({ canvas }) => {
    const [, plain] = canvas.getAllByRole("radiogroup")
    await expect(
      plain.querySelector("[data-slot=radio-option-mark]"),
    ).toBeNull()
    const quarta = canvas.getAllByRole("radio", { name: /qua, 16 dez/ })[1]
    await expect(quarta).toBeChecked()
    await expect(getComputedStyle(quarta).backgroundColor).not.toBe(
      "rgba(0, 0, 0, 0)",
    )
  },
}

/* `details.cancel()` desfaz a troca: escolher Reels pede confirmação. */
export const ControlledWithCancel: Story = {
  render: function ControlledWithCancel() {
    const [value, setValue] = React.useState<string | null>("feed")
    const [blocked, setBlocked] = React.useState(false)
    return (
      <div className="flex flex-col gap-3">
        <RadioGroup
          aria-label="Formato do post"
          value={value}
          onValueChange={(next, details) => {
            if (next === "reels") {
              setBlocked(true)
              details.cancel()
              return
            }
            setBlocked(false)
            setValue(next)
          }}
        >
          <Formatos />
        </RadioGroup>
        <p className="text-sm text-muted-foreground">
          Formato: {value}
          {blocked && " · Reels pede um vídeo"}
        </p>
      </div>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "Reels" }))
    await expect(canvas.getByRole("radio", { name: "Reels" })).not.toBeChecked()
    await expect(
      canvas.getByText("Formato: feed · Reels pede um vídeo"),
    ).toBeVisible()
    await userEvent.click(canvas.getByRole("radio", { name: "Stories" }))
    await expect(canvas.getByText("Formato: stories")).toBeVisible()
  },
}

/* Num Field obrigatório: enviar sem escolha mostra o erro e leva o foco ao grupo. */
export const InField: Story = {
  render: function InField() {
    const [sent, setSent] = React.useState("")
    return (
      <form
        className="flex w-80 flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(String(new FormData(event.currentTarget).get("frequencia")))
        }}
      >
        <Field>
          <FieldLabel>Relatório de desempenho</FieldLabel>
          <FieldDescription>Quando o agente manda o resumo.</FieldDescription>
          <RadioGroup name="frequencia" required>
            {["Diário", "Semanal", "Mensal"].map((frequencia) => (
              // biome-ignore lint/a11y/noLabelWithoutControl: o Radio do ui-sdk é o controle
              <label
                key={frequencia}
                className="flex items-center gap-2 text-sm"
              >
                <Radio value={frequencia.toLowerCase()} />
                {frequencia}
              </label>
            ))}
          </RadioGroup>
          <FieldError>Escolha a frequência do relatório.</FieldError>
        </Field>
        <div className="flex gap-2">
          <Button type="submit" size="sm">
            Salvar
          </Button>
          <Button type="reset" size="sm" variant="outline">
            Restaurar
          </Button>
        </div>
        {sent && <p className="text-sm">frequencia = {sent}</p>}
      </form>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Salvar" }))
    await waitFor(() =>
      expect(
        canvas.getByText("Escolha a frequência do relatório."),
      ).toBeVisible(),
    )
    const diario = canvas.getByRole("radio", { name: "Diário" })
    await waitFor(() => expect(diario).toHaveFocus())
    await userEvent.keyboard("{ArrowDown}")
    await expect(canvas.getByRole("radio", { name: "Semanal" })).toBeChecked()
    await userEvent.click(canvas.getByRole("button", { name: "Salvar" }))
    await expect(canvas.getByText("frequencia = semanal")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Restaurar" }))
    await expect(
      canvas.getByRole("radio", { name: "Semanal" }),
    ).not.toBeChecked()
  },
}
