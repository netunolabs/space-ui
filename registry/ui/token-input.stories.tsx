import type { Meta, StoryObj } from "@storybook/react-vite"
import { Field, FieldLabel } from "@ui-sdk/react/field"
import type { TriggerDefinition } from "@ui-sdk/react/trigger-menu"
import * as React from "react"
import { expect, screen, userEvent, waitFor } from "storybook/test"

import { Button } from "./button"
import {
  hashtagTrigger,
  TokenInput,
  TokenInputEditor,
  TokenInputSuggestions,
  type TokenInputValue,
} from "./token-input"

const hashtags = [
  "blackfriday",
  "promocao",
  "lancamento",
  "frete-gratis",
  "moda",
  "modafeminina",
  "verao2027",
]

const perfis = [
  { value: "netuno", label: "@netuno" },
  { value: "lojaaurora", label: "@lojaaurora" },
  { value: "marte.studio", label: "@marte.studio" },
  { value: "saturno_cafe", label: "@saturno_cafe" },
]

const triggers: TriggerDefinition[] = [
  hashtagTrigger(hashtags),
  { char: "@", type: "mention", items: perfis },
]

const rascunho: TokenInputValue = [
  "Chegou a coleção de verão com ",
  { type: "hashtag", value: "frete-gratis", label: "#frete-gratis" },
  " para todo o Brasil! Feito com ",
  { type: "mention", value: "marte.studio", label: "@marte.studio" },
  " ",
]

const meta = {
  title: "Componentes/TokenInput",
  component: TokenInput,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div className="w-[28rem]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof TokenInput>

export default meta
type Story = StoryObj<typeof meta>

/* Digite # para hashtags (ou crie uma nova) e @ para marcar perfis. */
export const Legenda: Story = {
  render: () => (
    <Field className="flex flex-col gap-1.5">
      <FieldLabel className="text-sm font-medium">Legenda</FieldLabel>
      <TokenInput defaultValue={rascunho}>
        <TokenInputEditor placeholder="Escreva a legenda… use # e @" />
        <TokenInputSuggestions triggers={triggers} />
      </TokenInput>
    </Field>
  ),
}

/* O valor é uma lista de texto e tokens; o form recebe o texto do codec. */
export const NoFormulario: Story = {
  render: () => {
    const [valor, setValor] = React.useState<TokenInputValue>(rascunho)
    const [enviado, setEnviado] = React.useState<string | null>(null)
    return (
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          setEnviado(String(new FormData(event.currentTarget).get("legenda")))
        }}
      >
        <Field className="flex flex-col gap-1.5">
          <FieldLabel className="text-sm font-medium">Legenda</FieldLabel>
          <TokenInput
            name="legenda"
            required
            value={valor}
            onValueChange={setValor}
            submitShortcut="mod+enter"
          >
            <TokenInputEditor placeholder="Escreva a legenda…" />
            <TokenInputSuggestions triggers={triggers} />
          </TokenInput>
        </Field>
        <div className="flex items-center gap-2">
          <Button type="submit">Salvar legenda</Button>
          <span className="text-xs text-muted-foreground">ou ⌘/Ctrl+Enter</span>
        </div>
        <pre className="rounded-md whitespace-pre-wrap break-all bg-muted p-2 font-mono text-xs">
          {JSON.stringify(valor, null, 1)}
        </pre>
        {enviado && (
          <output className="font-mono text-xs text-muted-foreground">
            FormData: {enviado}
          </output>
        )}
      </form>
    )
  },
}

/* Backspace num token primeiro o seleciona, e só apaga no segundo toque. */
export const ApagarEmDoisToques: Story = {
  render: () => (
    <TokenInput defaultValue={rascunho} tokenDeletion="select">
      <TokenInputEditor aria-label="Legenda" />
      <TokenInputSuggestions triggers={triggers} />
    </TokenInput>
  ),
}

/* O aviso de vazio fica montado como região viva: só ocupa espaço quando nenhuma sugestão casa com o que foi digitado. */
export const AvisoDeVazio: Story = {
  render: () => (
    <TokenInput>
      <TokenInputEditor aria-label="Legenda" />
      <TokenInputSuggestions triggers={triggers} />
    </TokenInput>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("textbox", { name: "Legenda" }))
    await userEvent.keyboard("@lo")
    await waitFor(() =>
      expect(screen.getByRole("option", { name: "@lojaaurora" })).toBeVisible(),
    )
    await expect(screen.queryByText("Nada encontrado.")).toBeNull()
    const empty = document.querySelector<HTMLElement>(
      "[data-slot=trigger-menu-empty]",
    )
    if (!empty) throw new Error("o TriggerMenuEmpty não está na página")
    await expect(getComputedStyle(empty).display).not.toBe("none")
    await expect(empty.getBoundingClientRect().height).toBe(0)
    await userEvent.keyboard("zz")
    await waitFor(() =>
      expect(screen.getByText("Nada encontrado.")).toBeVisible(),
    )
    await expect(empty.getBoundingClientRect().height).toBeGreaterThan(0)
    await expect(screen.queryByRole("option")).toBeNull()
  },
}

export const SomenteLeitura: Story = {
  render: () => (
    <TokenInput defaultValue={rascunho} readOnly>
      <TokenInputEditor aria-label="Legenda" />
    </TokenInput>
  ),
}

export const Desabilitado: Story = {
  render: () => (
    <TokenInput defaultValue={rascunho} disabled>
      <TokenInputEditor aria-label="Legenda" />
    </TokenInput>
  ),
}
