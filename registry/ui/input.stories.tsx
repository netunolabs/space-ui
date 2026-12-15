import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconSearch } from "@tabler/icons-react"
import * as React from "react"

import { Button } from "./button"
import { Field, FieldDescription, FieldError, FieldLabel } from "./field"
import { Input, InputClear, InputGroup } from "./input"

const meta = {
  title: "Componentes/Input",
  component: Input,
  tags: ["autodocs"],
  args: { placeholder: "Nome da campanha", "aria-label": "Nome da campanha" },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithField: Story = {
  render: () => (
    <Field>
      <FieldLabel>Nome da campanha</FieldLabel>
      <Input placeholder="Black Friday 2026" />
      <FieldDescription>Aparece só para a sua equipe.</FieldDescription>
    </Field>
  ),
}

export const Controlled: Story = {
  render: function Controlled() {
    const [value, setValue] = React.useState("Lançamento Aurora")
    const [reason, setReason] = React.useState("—")
    return (
      <div className="flex flex-col gap-2">
        <Field>
          <FieldLabel>Nome da campanha</FieldLabel>
          <InputGroup>
            <Input
              value={value}
              onValueChange={(next, details) => {
                setValue(next)
                setReason(details.reason)
              }}
            />
            <InputClear aria-label="Limpar nome" />
          </InputGroup>
        </Field>
        <p className="text-sm text-muted-foreground">
          Valor: <code>{value || "(vazio)"}</code> · motivo:{" "}
          <code>{reason}</code>
        </p>
      </div>
    )
  },
}

export const SearchWithClear: Story = {
  render: () => (
    <InputGroup>
      <IconSearch aria-hidden="true" />
      <Input
        type="search"
        placeholder="Buscar posts"
        aria-label="Buscar posts"
      />
      <InputClear aria-label="Limpar busca" />
    </InputGroup>
  ),
}

export const Disabled: Story = { args: { disabled: true } }

export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: "ID: cmp_0142" },
}

/* Envie vazio ou com um e-mail inválido: o erro aparece e o foco volta ao campo. */
export const NativeValidation: Story = {
  render: function NativeValidation() {
    const [sent, setSent] = React.useState<string | null>(null)
    return (
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(String(new FormData(event.currentTarget).get("email")))
        }}
      >
        <Field name="email">
          <FieldLabel>E-mail para o relatório</FieldLabel>
          <Input type="email" required placeholder="time@example.com" />
          <FieldError match="valueMissing">Informe um e-mail.</FieldError>
          <FieldError match="typeMismatch">
            Use um e-mail como time@example.com.
          </FieldError>
        </Field>
        <Button type="submit" className="self-start">
          Agendar relatório
        </Button>
        {sent && <p className="text-sm">Enviado: {sent}</p>}
      </form>
    )
  },
}

export const InvalidFromServer: Story = {
  render: () => (
    <Field invalid>
      <FieldLabel>Nome da campanha</FieldLabel>
      <Input defaultValue="Black Friday" />
      <FieldError match>Já existe uma campanha com esse nome.</FieldError>
    </Field>
  ),
}
