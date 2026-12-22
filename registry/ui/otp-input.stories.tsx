import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { Button } from "./button"
import { Field, FieldDescription, FieldError, FieldLabel } from "./field"
import {
  createOTPInputController,
  OTPInput,
  OTPInputGroup,
  OTPInputSeparator,
  OTPInputSlot,
} from "./otp-input"

const meta = {
  title: "Components/OTPInput",
  component: OTPInput,
  tags: ["autodocs"],
  decorators: [(Story) => <div className="w-88">{Story()}</div>],
} satisfies Meta<typeof OTPInput>

export default meta
type Story = StoryObj<typeof meta>

const slots = (root: HTMLElement) =>
  Array.from(root.querySelectorAll<HTMLElement>("[data-slot=otp-input-slot]"))

const onComplete = fn()

/* One real input under six slots: the label names it, and letters are ignored. */
export const Default: Story = {
  render: () => (
    <Field name="code">
      <FieldLabel>Verification code</FieldLabel>
      <OTPInput onValueCommit={(value) => onComplete(value)} />
      <FieldDescription>
        We sent it to <strong>marina@example.com</strong>.
      </FieldDescription>
    </Field>
  ),
  play: async ({ canvas, canvasElement }) => {
    onComplete.mockClear()
    const input = canvas.getByLabelText("Verification code")
    await expect(input).toHaveAttribute("autocomplete", "one-time-code")
    await expect(slots(canvasElement)).toHaveLength(6)
    await userEvent.click(input)
    await userEvent.keyboard("48a2")
    await expect(input).toHaveValue("482")
    const active = slots(canvasElement)[3]
    await expect(active).toHaveAttribute("data-active")
    await expect(getComputedStyle(active, "::after").width).toBe("1px")
    await expect(onComplete).not.toHaveBeenCalled()
    await userEvent.keyboard("913")
    await expect(onComplete.mock.calls).toEqual([["482913"]])
  },
}

/* A pasted code fills every slot, without its dash. */
export const Grouped: Story = {
  render: () => (
    <OTPInput aria-label="Verification code">
      <OTPInputGroup>
        <OTPInputSlot index={0} />
        <OTPInputSlot index={1} />
        <OTPInputSlot index={2} />
      </OTPInputGroup>
      <OTPInputSeparator />
      <OTPInputGroup>
        <OTPInputSlot index={3} />
        <OTPInputSlot index={4} />
        <OTPInputSlot index={5} />
      </OTPInputGroup>
    </OTPInput>
  ),
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByLabelText("Verification code")
    await userEvent.click(input)
    await userEvent.paste("731-204")
    await expect(input).toHaveValue("731204")
    await expect(
      slots(canvasElement)
        .map((slot) => slot.textContent)
        .join(""),
    ).toBe("731204")
  },
}

/* The server refuses the code: every slot turns red, and the error describes the input. */
export const Invalid: Story = {
  render: function Invalid() {
    const [invalid, setInvalid] = React.useState(true)
    return (
      <Field invalid={invalid}>
        <FieldLabel>Verification code</FieldLabel>
        <OTPInput
          defaultValue="482913"
          onValueChange={() => setInvalid(false)}
        />
        <FieldError>That code is wrong. Check it and try again.</FieldError>
      </Field>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    const input = canvas.getByLabelText("Verification code")
    const border = () =>
      getComputedStyle(slots(canvasElement)[0]).borderTopColor
    await expect(input).toHaveAttribute("aria-invalid", "true")
    await expect(border()).toBe("rgb(192, 59, 43)")
    await expect(input).toHaveAccessibleDescription(
      "That code is wrong. Check it and try again.",
    )
  },
}

/* An empty or partial code does not leave the form. */
export const InNativeForm: Story = {
  render: function InNativeForm() {
    const [sent, setSent] = React.useState("")
    return (
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(String(new FormData(event.currentTarget).get("pin")))
        }}
      >
        <Field name="pin">
          <FieldLabel>PIN</FieldLabel>
          <OTPInput maxLength={4} required />
          <FieldError>Enter the 4 digits.</FieldError>
        </Field>
        <Button type="submit" size="sm" className="justify-self-start">
          Unlock
        </Button>
        {sent && <p className="text-sm">Sent {sent}</p>}
      </form>
    )
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(slots(canvasElement)).toHaveLength(4)
    await userEvent.click(canvas.getByRole("button", { name: "Unlock" }))
    await waitFor(() =>
      expect(canvas.getByText("Enter the 4 digits.")).toBeVisible(),
    )
    await userEvent.type(canvas.getByLabelText("PIN"), "2046")
    await userEvent.click(canvas.getByRole("button", { name: "Unlock" }))
    await expect(canvas.getByText("Sent 2046")).toBeVisible()
  },
}

/* The controller clears and focuses the code from outside, such as after asking for another one. */
export const Controller: Story = {
  render: function Controller() {
    const [code] = React.useState(() => createOTPInputController())
    return (
      <div className="grid gap-3">
        <OTPInput
          controller={code}
          defaultValue="482913"
          aria-label="Verification code"
        />
        <Button
          size="sm"
          variant="outline"
          className="justify-self-start"
          onClick={() => {
            code.clear()
            code.focus()
          }}
        >
          Send another code
        </Button>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const input = canvas.getByLabelText("Verification code")
    await expect(input).toHaveValue("482913")
    await userEvent.click(
      canvas.getByRole("button", { name: "Send another code" }),
    )
    await expect(input).toHaveValue("")
    await expect(input).toHaveFocus()
  },
}

export const ReadOnlyAndDisabled: Story = {
  // Text of a disabled control is exempt from contrast (WCAG 1.4.3).
  parameters: {
    a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } },
  },
  render: () => (
    <div className="grid gap-5">
      <OTPInput readOnly defaultValue="482913" aria-label="Read-only code" />
      <OTPInput disabled defaultValue="482913" aria-label="Disabled code" />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText("Read-only code")).toHaveAttribute(
      "readonly",
    )
    await expect(canvas.getByLabelText("Disabled code")).toBeDisabled()
  },
}
