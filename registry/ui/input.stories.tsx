import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconSearch } from "@tabler/icons-react"
import * as React from "react"

import { Button } from "./button"
import { Field, FieldDescription, FieldError, FieldLabel } from "./field"
import { Input, InputClear, InputGroup } from "./input"

const meta = {
  title: "Components/Input",
  component: Input,
  tags: ["autodocs"],
  args: { placeholder: "Campaign name", "aria-label": "Campaign name" },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithField: Story = {
  render: () => (
    <Field>
      <FieldLabel>Campaign name</FieldLabel>
      <Input placeholder="Black Friday 2026" />
      <FieldDescription>Shown only to your team.</FieldDescription>
    </Field>
  ),
}

export const Controlled: Story = {
  render: function Controlled() {
    const [value, setValue] = React.useState("Aurora launch")
    const [reason, setReason] = React.useState("—")
    return (
      <div className="flex flex-col gap-2">
        <Field>
          <FieldLabel>Campaign name</FieldLabel>
          <InputGroup>
            <Input
              value={value}
              onValueChange={(next, details) => {
                setValue(next)
                setReason(details.reason)
              }}
            />
            <InputClear aria-label="Clear name" />
          </InputGroup>
        </Field>
        <p className="text-sm text-muted-foreground">
          Value: <code>{value || "(empty)"}</code> · reason:{" "}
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
        placeholder="Search posts"
        aria-label="Search posts"
      />
      <InputClear aria-label="Clear search" />
    </InputGroup>
  ),
}

export const Disabled: Story = { args: { disabled: true } }

export const ReadOnly: Story = {
  args: { readOnly: true, defaultValue: "ID: cmp_0142" },
}

/* Submit it empty or with an invalid email: the error shows and focus goes back to the field. */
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
          <FieldLabel>Email for the report</FieldLabel>
          <Input type="email" required placeholder="team@example.com" />
          <FieldError match="valueMissing">Enter an email.</FieldError>
          <FieldError match="typeMismatch">
            Use an email such as team@example.com.
          </FieldError>
        </Field>
        <Button type="submit" className="self-start">
          Schedule report
        </Button>
        {sent && <p className="text-sm">Sent: {sent}</p>}
      </form>
    )
  },
}

export const InvalidFromServer: Story = {
  render: () => (
    <Field invalid>
      <FieldLabel>Campaign name</FieldLabel>
      <Input defaultValue="Black Friday" />
      <FieldError match>There is already a campaign with this name.</FieldError>
    </Field>
  ),
}
