import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

import { Field, FieldDescription, FieldLabel } from "./field"
import { Textarea } from "./textarea"

const meta = {
  title: "Componentes/Textarea",
  component: Textarea,
  tags: ["autodocs"],
  args: { placeholder: "Escreva a legenda do post…", "aria-label": "Legenda" },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
} satisfies Meta<typeof Textarea>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Disabled: Story = { args: { disabled: true } }

export const AutoResize: Story = {
  args: {
    autoResize: true,
    defaultValue:
      "Escreva várias linhas: o campo cresce até o limite e depois rola.",
  },
}

/* Limite do Instagram: 2.200 caracteres. */
export const CharacterCount: Story = {
  render: function CharacterCount() {
    const [caption, setCaption] = React.useState("")
    return (
      <Field>
        <FieldLabel>Legenda</FieldLabel>
        <Textarea
          autoResize
          maxLength={2200}
          value={caption}
          onValueChange={(value) => setCaption(value)}
          placeholder="Novidade na Órbita ✨"
        />
        <FieldDescription>{caption.length} / 2.200</FieldDescription>
      </Field>
    )
  },
}

/* Enter envia, Shift+Enter quebra a linha. */
export const SubmitOnEnter: Story = {
  render: function SubmitOnEnter() {
    const [messages, setMessages] = React.useState<
      { id: number; text: string }[]
    >([])
    return (
      <div className="flex flex-col gap-2">
        <ul className="text-sm">
          {messages.map((message) => (
            <li key={message.id}>{message.text}</li>
          ))}
        </ul>
        <Textarea
          aria-label="Mensagem para o agente"
          placeholder="Peça algo ao agente e aperte Enter"
          submitShortcut="enter"
          onSubmit={(value) => {
            if (value.trim())
              setMessages((all) => [...all, { id: Date.now(), text: value }])
          }}
        />
      </div>
    )
  },
}
