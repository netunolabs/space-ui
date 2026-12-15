import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect } from "storybook/test"

import { Button } from "./button"
import { Checkbox } from "./checkbox"
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "./field"
import { Input } from "./input"
import { Radio, RadioGroup } from "./radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger } from "./select"
import { Switch } from "./switch"
import { Textarea } from "./textarea"

const meta = {
  title: "Componentes/Field",
  component: Field,
  tags: ["autodocs"],
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Field>
      <FieldLabel>Nome da campanha</FieldLabel>
      <Input placeholder="Black Friday 2026" />
      <FieldDescription>Aparece só para a sua equipe.</FieldDescription>
    </Field>
  ),
}

export const Disabled: Story = {
  // Texto de um controle desabilitado é isento de contraste (WCAG 1.4.3).
  parameters: {
    a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } },
  },
  render: () => (
    <Field disabled>
      <FieldLabel>Conta de anúncios</FieldLabel>
      <Input defaultValue="act_2093" />
      <FieldDescription>Conecte o Meta Business para trocar.</FieldDescription>
    </Field>
  ),
}

export const Invalid: Story = {
  render: () => (
    <Field invalid>
      <FieldLabel>Orçamento diário (R$)</FieldLabel>
      <Input type="number" defaultValue="2" />
      <FieldError match>O mínimo do Meta Ads é R$ 6 por dia.</FieldError>
    </Field>
  ),
}

/* Envie vazio para ver os erros nativos; preenchido, para ver o FormData de cada
   controle. "Limpar" é o reset nativo do form. */
export const CampaignForm: Story = {
  render: function CampaignForm() {
    const [sent, setSent] = React.useState<string[]>([])
    return (
      <form
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(
            [...new FormData(event.currentTarget)].map(
              ([name, value]) => `${name}=${value}`,
            ),
          )
        }}
        onReset={() => setSent([])}
      >
        <FieldSet>
          <FieldLegend>Nova campanha</FieldLegend>
          <FieldGroup>
            <Field name="nome">
              <FieldLabel>Nome</FieldLabel>
              <Input required placeholder="Black Friday 2026" />
              <FieldError match="valueMissing">
                Dê um nome à campanha.
              </FieldError>
            </Field>
            <Field name="objetivo">
              <FieldLabel>Objetivo</FieldLabel>
              <Select required placeholder="Escolha um objetivo">
                <SelectTrigger className="w-full" />
                <SelectContent>
                  <SelectItem value="alcance">Alcance</SelectItem>
                  <SelectItem value="trafego">Tráfego</SelectItem>
                  <SelectItem value="conversoes">Conversões</SelectItem>
                </SelectContent>
              </Select>
              <FieldError match="valueMissing">Escolha um objetivo.</FieldError>
            </Field>
            <Field name="orcamento">
              <FieldLabel>Orçamento diário (R$)</FieldLabel>
              <Input type="number" min={6} required defaultValue="50" />
              <FieldDescription>Mínimo de R$ 6.</FieldDescription>
              <FieldError match="rangeUnderflow">O mínimo é R$ 6.</FieldError>
              <FieldError match="valueMissing">Informe o orçamento.</FieldError>
            </Field>
            <Field name="briefing">
              <FieldLabel>Briefing para o agente</FieldLabel>
              <Textarea autoResize placeholder="Tom de voz, público, oferta…" />
            </Field>
            <Field name="moeda">
              <FieldLabel>Moeda (controle nativo via FieldControl)</FieldLabel>
              <FieldControl render={<select />} defaultValue="BRL">
                <option value="BRL">Real (BRL)</option>
                <option value="USD">Dólar (USD)</option>
              </FieldControl>
            </Field>
            <Field name="aprovacao">
              <Switch defaultChecked value="sim" />
              <FieldLabel>Pedir aprovação antes de publicar</FieldLabel>
              <FieldDescription>
                O agente prepara os posts e espera o seu ok.
              </FieldDescription>
            </Field>
            <Field name="termos">
              <Checkbox required value="aceito" />
              <FieldLabel>Li as políticas de anúncios do Meta</FieldLabel>
              <FieldError match="valueMissing">Obrigatório.</FieldError>
            </Field>
          </FieldGroup>
        </FieldSet>
        <div className="flex gap-2">
          <Button type="submit">Criar campanha</Button>
          <Button type="reset" variant="outline">
            Limpar
          </Button>
        </div>
        {sent.length > 0 && (
          <pre className="rounded-lg bg-muted p-3 text-xs">
            {sent.join("\n")}
          </pre>
        )}
      </form>
    )
  },
}

const textStart = (element: Element) => {
  const range = document.createRange()
  range.selectNodeContents(element)
  return Math.round(range.getBoundingClientRect().left)
}

/* Na linha de um Checkbox ou Switch, a descrição começa onde começa o texto do rótulo. */
export const ToggleRows: Story = {
  render: () => (
    <FieldGroup>
      <Field>
        <Checkbox />
        <FieldLabel>Repostar no Facebook</FieldLabel>
        <FieldDescription>
          O mesmo post vai para a página conectada.
        </FieldDescription>
      </Field>
      <Field>
        <Switch />
        <FieldLabel>Pedir aprovação antes de publicar</FieldLabel>
        <FieldDescription>
          O agente prepara os posts e espera o seu ok.
        </FieldDescription>
      </Field>
    </FieldGroup>
  ),
  play: async ({ canvasElement }) => {
    const fields = canvasElement.querySelectorAll("[data-slot=field]")
    await expect(fields).toHaveLength(2)
    for (const field of fields) {
      const label = field.querySelector("[data-slot=field-label]")
      const description = field.querySelector("[data-slot=field-description]")
      if (!label || !description) throw new Error("falta rótulo ou descrição")
      await expect(textStart(description)).toBe(textStart(label))
    }
  },
}

const frequencies = [
  {
    value: "na-hora",
    label: "Na hora",
    description: "Um e-mail a cada pedido.",
  },
  { value: "diario", label: "Resumo diário", description: "Um e-mail às 9h." },
]

/* Cada Radio no próprio Field, como no ui-sdk: o rádio fica na linha do rótulo, e a descrição sob o texto dele. */
export const RadioRows: Story = {
  render: () => (
    <Field>
      <FieldLabel>Avisos de aprovação</FieldLabel>
      <RadioGroup defaultValue="diario">
        {frequencies.map((frequency) => (
          <Field key={frequency.value}>
            <Radio value={frequency.value} />
            <FieldLabel>{frequency.label}</FieldLabel>
            <FieldDescription>{frequency.description}</FieldDescription>
          </Field>
        ))}
      </RadioGroup>
    </Field>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("radio", { name: "Resumo diário" }),
    ).toHaveAccessibleDescription("Um e-mail às 9h.")
    const rows = canvasElement.querySelectorAll(
      "[data-slot=radio-group] > [data-slot=field]",
    )
    await expect(rows).toHaveLength(2)
    for (const row of rows) {
      const radio = row.querySelector("[data-slot=radio]") as Element
      const label = row.querySelector("[data-slot=field-label]") as Element
      const description = row.querySelector(
        "[data-slot=field-description]",
      ) as Element
      const box = radio.getBoundingClientRect()
      const text = label.getBoundingClientRect()
      await expect(box.right).toBeLessThan(text.left)
      await expect(
        Math.abs(box.top + box.height / 2 - (text.top + text.height / 2)),
      ).toBeLessThanOrEqual(1)
      await expect(textStart(description)).toBe(textStart(label))
    }
  },
}

export const DisabledFieldSet: Story = {
  render: () => (
    <FieldSet disabled>
      <FieldLegend>Faturamento (só o dono da conta edita)</FieldLegend>
      <FieldGroup>
        <Field>
          <FieldLabel>CNPJ</FieldLabel>
          <Input defaultValue="12.345.678/0001-90" />
        </Field>
        <Field>
          <Switch defaultChecked />
          <FieldLabel>Nota fiscal automática</FieldLabel>
        </Field>
      </FieldGroup>
    </FieldSet>
  ),
}
