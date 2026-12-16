import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

import { Field, FieldDescription, FieldLabel } from "./field"
import { Textarea } from "./textarea"

const meta = {
  title: "Components/Textarea",
  component: Textarea,
  tags: ["autodocs"],
  args: { placeholder: "Write the post caption…", "aria-label": "Caption" },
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
      "Write several lines: the field grows up to the limit and then scrolls.",
  },
}

/* Instagram limit: 2,200 characters. */
export const CharacterCount: Story = {
  render: function CharacterCount() {
    const [caption, setCaption] = React.useState("")
    return (
      <Field>
        <FieldLabel>Caption</FieldLabel>
        <Textarea
          autoResize
          maxLength={2200}
          value={caption}
          onValueChange={(value) => setCaption(value)}
          placeholder="New at Orbit ✨"
        />
        <FieldDescription>{caption.length} / 2,200</FieldDescription>
      </Field>
    )
  },
}

/* Enter sends, Shift+Enter breaks the line. */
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
          aria-label="Message to the agent"
          placeholder="Ask the agent for something and press Enter"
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
