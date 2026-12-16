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
  "sale",
  "launch",
  "free-shipping",
  "fashion",
  "womensfashion",
  "summer2027",
]

const profiles = [
  { value: "orbit", label: "@orbit" },
  { value: "aurorastore", label: "@aurorastore" },
  { value: "mars.studio", label: "@mars.studio" },
  { value: "saturn_cafe", label: "@saturn_cafe" },
]

const triggers: TriggerDefinition[] = [
  hashtagTrigger(hashtags),
  { char: "@", type: "mention", items: profiles },
]

const draft: TokenInputValue = [
  "The summer collection is here with ",
  { type: "hashtag", value: "free-shipping", label: "#free-shipping" },
  " across Brazil! Made with ",
  { type: "mention", value: "mars.studio", label: "@mars.studio" },
  " ",
]

const meta = {
  title: "Components/TokenInput",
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

/* Type # for hashtags (or create a new one) and @ to tag profiles. */
export const Caption: Story = {
  render: () => (
    <Field className="flex flex-col gap-1.5">
      <FieldLabel className="text-sm font-medium">Caption</FieldLabel>
      <TokenInput defaultValue={draft}>
        <TokenInputEditor placeholder="Write the caption… use # and @" />
        <TokenInputSuggestions triggers={triggers} />
      </TokenInput>
    </Field>
  ),
}

/* The value is a list of text and tokens; the form gets the codec text. */
export const InForm: Story = {
  render: () => {
    const [value, setValue] = React.useState<TokenInputValue>(draft)
    const [submitted, setSubmitted] = React.useState<string | null>(null)
    return (
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          setSubmitted(String(new FormData(event.currentTarget).get("caption")))
        }}
      >
        <Field className="flex flex-col gap-1.5">
          <FieldLabel className="text-sm font-medium">Caption</FieldLabel>
          <TokenInput
            name="caption"
            required
            value={value}
            onValueChange={setValue}
            submitShortcut="mod+enter"
          >
            <TokenInputEditor placeholder="Write the caption…" />
            <TokenInputSuggestions triggers={triggers} />
          </TokenInput>
        </Field>
        <div className="flex items-center gap-2">
          <Button type="submit">Save caption</Button>
          <span className="text-xs text-muted-foreground">or ⌘/Ctrl+Enter</span>
        </div>
        <pre className="rounded-md whitespace-pre-wrap break-all bg-muted p-2 font-mono text-xs">
          {JSON.stringify(value, null, 1)}
        </pre>
        {submitted && (
          <output className="font-mono text-xs text-muted-foreground">
            FormData: {submitted}
          </output>
        )}
      </form>
    )
  },
}

/* Backspace on a token first selects it, and only deletes it on the second press. */
export const DeleteInTwoPresses: Story = {
  render: () => (
    <TokenInput defaultValue={draft} tokenDeletion="select">
      <TokenInputEditor aria-label="Caption" />
      <TokenInputSuggestions triggers={triggers} />
    </TokenInput>
  ),
}

/* The empty notice stays mounted as a live region: it only takes up space when no suggestion matches what was typed. */
export const EmptyNotice: Story = {
  render: () => (
    <TokenInput>
      <TokenInputEditor aria-label="Caption" />
      <TokenInputSuggestions triggers={triggers} />
    </TokenInput>
  ),
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("textbox", { name: "Caption" }))
    await userEvent.keyboard("@au")
    await waitFor(() =>
      expect(
        screen.getByRole("option", { name: "@aurorastore" }),
      ).toBeVisible(),
    )
    await expect(screen.queryByText("Nothing found.")).toBeNull()
    const empty = document.querySelector<HTMLElement>(
      "[data-slot=trigger-menu-empty]",
    )
    if (!empty) throw new Error("the TriggerMenuEmpty is not on the page")
    await expect(getComputedStyle(empty).display).not.toBe("none")
    await expect(empty.getBoundingClientRect().height).toBe(0)
    await userEvent.keyboard("zz")
    await waitFor(() =>
      expect(screen.getByText("Nothing found.")).toBeVisible(),
    )
    await expect(empty.getBoundingClientRect().height).toBeGreaterThan(0)
    await expect(screen.queryByRole("option")).toBeNull()
  },
}

export const ReadOnly: Story = {
  render: () => (
    <TokenInput defaultValue={draft} readOnly>
      <TokenInputEditor aria-label="Caption" />
    </TokenInput>
  ),
}

export const Disabled: Story = {
  render: () => (
    <TokenInput defaultValue={draft} disabled>
      <TokenInputEditor aria-label="Caption" />
    </TokenInput>
  ),
}
