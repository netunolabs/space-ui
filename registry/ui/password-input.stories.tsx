import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconCheck, IconX } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import { Button } from "./button"
import { Field, FieldDescription, FieldError, FieldLabel } from "./field"
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "./password-input"

const meta = {
  title: "Componentes/PasswordInput",
  component: PasswordInput,
  tags: ["autodocs"],
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof PasswordInput>

export default meta
type Story = StoryObj<typeof meta>

/* O clique no olho mostra a senha sem tirar o foco do campo; o nome do botão não muda. */
export const Default: Story = {
  render: () => (
    <Field name="senha">
      <FieldLabel>Senha</FieldLabel>
      <PasswordInput />
      <FieldDescription>Pelo menos 8 caracteres.</FieldDescription>
    </Field>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText("Senha")
    const toggle = canvas.getByRole("button", { name: "Mostrar senha" })
    await expect(field).toHaveAttribute("type", "password")
    await expect(field).toHaveAccessibleDescription("Pelo menos 8 caracteres.")
    await expect(getComputedStyle(field, "::selection").backgroundColor).toBe(
      "rgb(86, 149, 113)",
    )
    await userEvent.type(field, "Lumi2026")
    await userEvent.click(toggle)
    await expect(field).toHaveAttribute("type", "text")
    await expect(toggle).toHaveAttribute("aria-pressed", "true")
    await expect(field).toHaveFocus()
    await userEvent.click(toggle)
    await expect(field).toHaveAttribute("type", "password")
  },
}

/* Tab vai do campo ao botão; Espaço e Enter mostram e escondem, e o foco fica no botão. */
export const Keyboard: Story = {
  render: () => (
    <Field name="senha">
      <FieldLabel>Senha da conta</FieldLabel>
      <PasswordInput defaultValue="Lumi2026" />
    </Field>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText("Senha da conta")
    const toggle = canvas.getByRole("button", { name: "Mostrar senha" })
    await userEvent.tab()
    await expect(field).toHaveFocus()
    await userEvent.tab()
    await expect(toggle).toHaveFocus()
    await userEvent.keyboard(" ")
    await expect(field).toHaveAttribute("type", "text")
    await expect(toggle).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(field).toHaveAttribute("type", "password")
    await expect(toggle).toHaveAttribute("aria-pressed", "false")
  },
}

/* Por partes, fora de um Field: o `aria-label` vai no campo e o botão ganha outro nome. */
export const ApiToken: Story = {
  render: () => (
    <PasswordInput autoComplete="off" defaultValue="exemplo-de-token-123">
      <PasswordInputControl
        aria-label="Token de acesso do Meta"
        spellCheck={false}
        className="font-mono text-[13px] md:text-[13px]"
      />
      <PasswordInputToggle aria-label="Mostrar token" />
    </PasswordInput>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText("Token de acesso do Meta")
    await expect(field).toHaveAttribute("autocomplete", "off")
    await userEvent.click(canvas.getByRole("button", { name: "Mostrar token" }))
    await expect(field).toHaveAttribute("type", "text")
    await expect(field).toHaveValue("exemplo-de-token-123")
  },
}

const regras = [
  {
    label: "Pelo menos 8 caracteres",
    test: (senha: string) => senha.length >= 8,
  },
  { label: "Um número", test: (senha: string) => /\d/.test(senha) },
  {
    label: "Uma letra maiúscula e uma minúscula",
    test: (senha: string) => /[a-z]/.test(senha) && /[A-Z]/.test(senha),
  },
]

/* `new-password` pede ao gerenciador de senhas uma senha nova; a lista sai do valor controlado. */
export const NewPassword: Story = {
  render: function NewPassword() {
    const [senha, setSenha] = React.useState("")
    return (
      <Field name="nova-senha">
        <FieldLabel>Crie uma senha</FieldLabel>
        <PasswordInput
          autoComplete="new-password"
          value={senha}
          onValueChange={setSenha}
        />
        <ul className="grid gap-1 text-sm">
          {regras.map((regra) => {
            const ok = regra.test(senha)
            const Glyph = ok ? IconCheck : IconX
            return (
              <li
                key={regra.label}
                className={cn(
                  "flex items-center gap-1.5",
                  ok ? "text-status-success-text" : "text-muted-foreground",
                )}
              >
                <Glyph aria-hidden="true" className="size-3.5" />
                {regra.label}
                <span className="sr-only">{ok ? ": ok" : ": falta"}</span>
              </li>
            )
          })}
        </ul>
      </Field>
    )
  },
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText("Crie uma senha")
    await expect(field).toHaveAttribute("autocomplete", "new-password")
    await userEvent.type(field, "verao2026")
    await expect(canvas.getByText("Um número")).toHaveClass(
      "text-status-success-text",
    )
    await expect(
      canvas.getByText("Uma letra maiúscula e uma minúscula"),
    ).toHaveClass("text-muted-foreground")
  },
}

/* Só leitura ainda mostra a senha; desabilitado desliga o campo e o botão. */
export const ReadOnlyAndDisabled: Story = {
  // Texto de um controle desabilitado é isento de contraste (WCAG 1.4.3).
  parameters: {
    a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } },
  },
  render: () => (
    <div className="grid gap-5">
      <Field>
        <FieldLabel>Senha do Wi-Fi da loja</FieldLabel>
        <PasswordInput readOnly defaultValue="lumi-loja-01" />
      </Field>
      <Field disabled>
        <FieldLabel>Senha antiga</FieldLabel>
        <PasswordInput defaultValue="verao2025" />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const wifi = canvas.getByLabelText("Senha do Wi-Fi da loja")
    await expect(wifi).toHaveAttribute("readonly")
    const [mostrar, desligado] = canvas.getAllByRole("button", {
      name: "Mostrar senha",
    })
    await userEvent.click(mostrar)
    await expect(wifi).toHaveAttribute("type", "text")
    await expect(canvas.getByLabelText("Senha antiga")).toBeDisabled()
    await expect(desligado).toBeDisabled()
  },
}

/* Enviar esconde a senha antes do handler, para o navegador oferecer salvar; vazio, o Field mostra o erro. */
export const InNativeForm: Story = {
  render: function InNativeForm() {
    const [sent, setSent] = React.useState("")
    return (
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          const senha = new FormData(event.currentTarget).get("senha")
          setSent(`senha com ${String(senha).length} caracteres`)
        }}
      >
        <Field name="senha">
          <FieldLabel>Senha</FieldLabel>
          <PasswordInput required />
          <FieldError>Digite a senha para entrar.</FieldError>
        </Field>
        <Button type="submit" size="sm" className="justify-self-start">
          Entrar
        </Button>
        {sent && <p className="text-sm">{sent}</p>}
      </form>
    )
  },
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText("Senha")
    await userEvent.click(canvas.getByRole("button", { name: "Entrar" }))
    await waitFor(() =>
      expect(canvas.getByText("Digite a senha para entrar.")).toBeVisible(),
    )
    await expect(field).toHaveFocus()
    await userEvent.type(field, "Lumi2026")
    await userEvent.click(canvas.getByRole("button", { name: "Mostrar senha" }))
    await expect(field).toHaveAttribute("type", "text")
    await userEvent.keyboard("{Enter}")
    await expect(canvas.getByText("senha com 8 caracteres")).toBeVisible()
    await expect(field).toHaveAttribute("type", "password")
  },
}
