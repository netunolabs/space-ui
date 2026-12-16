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
  title: "Components/PasswordInput",
  component: PasswordInput,
  tags: ["autodocs"],
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof PasswordInput>

export default meta
type Story = StoryObj<typeof meta>

/* Clicking the eye shows the password without taking focus from the field; the button name does not change. */
export const Default: Story = {
  render: () => (
    <Field name="password">
      <FieldLabel>Password</FieldLabel>
      <PasswordInput />
      <FieldDescription>At least 8 characters.</FieldDescription>
    </Field>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText("Password")
    const toggle = canvas.getByRole("button", { name: "Show password" })
    await expect(field).toHaveAttribute("type", "password")
    await expect(field).toHaveAccessibleDescription("At least 8 characters.")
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

/* Tab goes from the field to the button; Space and Enter show and hide, and focus stays on the button. */
export const Keyboard: Story = {
  render: () => (
    <Field name="password">
      <FieldLabel>Account password</FieldLabel>
      <PasswordInput defaultValue="Lumi2026" />
    </Field>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText("Account password")
    const toggle = canvas.getByRole("button", { name: "Show password" })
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

/* In parts, outside a Field: the `aria-label` goes on the field and the button gets another name. */
export const ApiToken: Story = {
  render: () => (
    <PasswordInput autoComplete="off" defaultValue="example-token-123">
      <PasswordInputControl
        aria-label="Meta access token"
        spellCheck={false}
        className="font-mono text-[13px] md:text-[13px]"
      />
      <PasswordInputToggle aria-label="Show token" />
    </PasswordInput>
  ),
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText("Meta access token")
    await expect(field).toHaveAttribute("autocomplete", "off")
    await userEvent.click(canvas.getByRole("button", { name: "Show token" }))
    await expect(field).toHaveAttribute("type", "text")
    await expect(field).toHaveValue("example-token-123")
  },
}

const rules = [
  {
    label: "At least 8 characters",
    test: (password: string) => password.length >= 8,
  },
  { label: "A number", test: (password: string) => /\d/.test(password) },
  {
    label: "One uppercase and one lowercase letter",
    test: (password: string) =>
      /[a-z]/.test(password) && /[A-Z]/.test(password),
  },
]

/* `new-password` asks the password manager for a new one; the list comes from the controlled value. */
export const NewPassword: Story = {
  render: function NewPassword() {
    const [password, setPassword] = React.useState("")
    return (
      <Field name="new-password">
        <FieldLabel>Create a password</FieldLabel>
        <PasswordInput
          autoComplete="new-password"
          value={password}
          onValueChange={setPassword}
        />
        <ul className="grid gap-1 text-sm">
          {rules.map((rule) => {
            const ok = rule.test(password)
            const Glyph = ok ? IconCheck : IconX
            return (
              <li
                key={rule.label}
                className={cn(
                  "flex items-center gap-1.5",
                  ok ? "text-status-success-text" : "text-muted-foreground",
                )}
              >
                <Glyph aria-hidden="true" className="size-3.5" />
                {rule.label}
                <span className="sr-only">{ok ? ": ok" : ": missing"}</span>
              </li>
            )
          })}
        </ul>
      </Field>
    )
  },
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText("Create a password")
    await expect(field).toHaveAttribute("autocomplete", "new-password")
    await userEvent.type(field, "summer2026")
    await expect(canvas.getByText("A number")).toHaveClass(
      "text-status-success-text",
    )
    await expect(
      canvas.getByText("One uppercase and one lowercase letter"),
    ).toHaveClass("text-muted-foreground")
  },
}

/* Read only still shows the password; disabled turns off the field and the button. */
export const ReadOnlyAndDisabled: Story = {
  // Text of a disabled control is exempt from contrast (WCAG 1.4.3).
  parameters: {
    a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } },
  },
  render: () => (
    <div className="grid gap-5">
      <Field>
        <FieldLabel>Store Wi-Fi password</FieldLabel>
        <PasswordInput readOnly defaultValue="lumi-store-01" />
      </Field>
      <Field disabled>
        <FieldLabel>Old password</FieldLabel>
        <PasswordInput defaultValue="summer2025" />
      </Field>
    </div>
  ),
  play: async ({ canvas }) => {
    const wifi = canvas.getByLabelText("Store Wi-Fi password")
    await expect(wifi).toHaveAttribute("readonly")
    const [show, disabled] = canvas.getAllByRole("button", {
      name: "Show password",
    })
    await userEvent.click(show)
    await expect(wifi).toHaveAttribute("type", "text")
    await expect(canvas.getByLabelText("Old password")).toBeDisabled()
    await expect(disabled).toBeDisabled()
  },
}

/* Submitting hides the password before the handler, so the browser offers to save it; when empty, the Field shows the error. */
export const InNativeForm: Story = {
  render: function InNativeForm() {
    const [sent, setSent] = React.useState("")
    return (
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          const password = new FormData(event.currentTarget).get("password")
          setSent(`password with ${String(password).length} characters`)
        }}
      >
        <Field name="password">
          <FieldLabel>Password</FieldLabel>
          <PasswordInput required />
          <FieldError>Enter your password to sign in.</FieldError>
        </Field>
        <Button type="submit" size="sm" className="justify-self-start">
          Sign in
        </Button>
        {sent && <p className="text-sm">{sent}</p>}
      </form>
    )
  },
  play: async ({ canvas }) => {
    const field = canvas.getByLabelText("Password")
    await userEvent.click(canvas.getByRole("button", { name: "Sign in" }))
    await waitFor(() =>
      expect(canvas.getByText("Enter your password to sign in.")).toBeVisible(),
    )
    await expect(field).toHaveFocus()
    await userEvent.type(field, "Lumi2026")
    await userEvent.click(canvas.getByRole("button", { name: "Show password" }))
    await expect(field).toHaveAttribute("type", "text")
    await userEvent.keyboard("{Enter}")
    await expect(canvas.getByText("password with 8 characters")).toBeVisible()
    await expect(field).toHaveAttribute("type", "password")
  },
}
