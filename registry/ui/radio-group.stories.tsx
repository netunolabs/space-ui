import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import { Button } from "./button"
import { Field, FieldDescription, FieldError, FieldLabel } from "./field"
import { Radio, RadioGroup, RadioOption } from "./radio-group"

const meta = {
  title: "Components/RadioGroup",
  component: RadioGroup,
  tags: ["autodocs"],
} satisfies Meta<typeof RadioGroup>

export default meta
type Story = StoryObj<typeof meta>

const formats = [
  { value: "feed", label: "Feed" },
  { value: "stories", label: "Stories" },
  { value: "reels", label: "Reels" },
]

function Formats({
  variant,
  disabled,
}: {
  variant?: "default" | "neutral"
  disabled?: string
}) {
  return formats.map((format) => (
    // biome-ignore lint/a11y/noLabelWithoutControl: the ui-sdk Radio is the control
    <label key={format.value} className="flex items-center gap-2 text-sm">
      <Radio
        value={format.value}
        variant={variant}
        disabled={format.value === disabled}
      />
      {format.label}
    </label>
  ))
}

/* A single Tab stop, on the selected one; the arrow keys move, select and wrap around. */
export const Default: Story = {
  render: () => (
    <RadioGroup aria-label="Post format" defaultValue="feed">
      <Formats />
    </RadioGroup>
  ),
  play: async ({ canvas }) => {
    const [feed, stories, reels] = canvas.getAllByRole("radio")
    await expect(feed).toBeChecked()
    await userEvent.tab()
    await expect(feed).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(stories).toHaveFocus()
    await expect(stories).toBeChecked()
    await expect(feed).not.toBeChecked()
    await userEvent.keyboard("{ArrowRight}")
    await expect(reels).toBeChecked()
    await userEvent.keyboard("{ArrowDown}")
    await expect(feed).toHaveFocus()
    await expect(feed).toBeChecked()
    await userEvent.keyboard("{ArrowUp}")
    await expect(reels).toBeChecked()
    await userEvent.tab({ shift: true })
    await userEvent.tab()
    await expect(reels).toHaveFocus()
    await expect(getComputedStyle(reels).width).toBe("16px")
  },
}

/* Without `defaultValue` nothing starts selected: Tab lands on the first one, and Space selects it. */
export const NothingChecked: Story = {
  render: () => (
    <RadioGroup aria-label="Post format">
      <Formats />
    </RadioGroup>
  ),
  play: async ({ canvas }) => {
    const [feed] = canvas.getAllByRole("radio")
    for (const radio of canvas.getAllByRole("radio"))
      await expect(radio).not.toBeChecked()
    await userEvent.tab()
    await expect(feed).toHaveFocus()
    await expect(feed).not.toBeChecked()
    await userEvent.keyboard(" ")
    await expect(feed).toBeChecked()
  },
}

/* The chat look: selected in `--foreground`, with the check. */
export const Neutral: Story = {
  render: () => (
    <RadioGroup aria-label="Post format" defaultValue="stories">
      <Formats variant="neutral" />
    </RadioGroup>
  ),
  play: async ({ canvas }) => {
    const checked = canvas.getByRole("radio", { name: "Stories" })
    await expect(checked).toHaveAttribute("data-variant", "neutral")
    await expect(checked.querySelector("svg")).not.toBeNull()
    await expect(
      canvas.getByRole("radio", { name: "Feed" }).querySelector("svg"),
    ).toBeNull()
  },
}

/* The arrow keys skip the disabled one; a disabled group leaves the Tab order. */
export const Disabled: Story = {
  // Text of a disabled control is exempt from contrast (WCAG 1.4.3).
  parameters: {
    a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } },
  },
  render: () => (
    <div className="flex gap-10">
      <RadioGroup aria-label="Format (Stories unavailable)">
        <Formats disabled="stories" />
      </RadioGroup>
      <RadioGroup aria-label="Format (locked)" defaultValue="feed" disabled>
        <Formats />
      </RadioGroup>
    </div>
  ),
  play: async ({ canvas }) => {
    const feed = canvas.getAllByRole("radio", { name: "Feed" })[0]
    const reels = canvas.getAllByRole("radio", { name: "Reels" })[0]
    await userEvent.tab()
    await expect(feed).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(reels).toHaveFocus()
    await expect(reels).toBeChecked()
    await userEvent.tab()
    await expect(document.activeElement?.closest("[role=radiogroup]")).toBe(
      null,
    )
    const locked = canvas.getByRole("radiogroup", {
      name: "Format (locked)",
    })
    await expect(locked).toHaveAttribute("data-disabled")
  },
}

/* Read-only: the arrow keys move the focus and nothing changes, and the value still goes in the form. */
export const ReadOnly: Story = {
  render: () => (
    <RadioGroup aria-label="Account plan" defaultValue="pro" readOnly>
      {["Free", "Pro", "Agency"].map((plan) => (
        // biome-ignore lint/a11y/noLabelWithoutControl: the ui-sdk Radio is the control
        <label key={plan} className="flex items-center gap-2 text-sm">
          <Radio value={plan === "Pro" ? "pro" : plan} />
          {plan}
        </label>
      ))}
    </RadioGroup>
  ),
  play: async ({ canvas }) => {
    const pro = canvas.getByRole("radio", { name: "Pro" })
    const agency = canvas.getByRole("radio", { name: "Agency" })
    await userEvent.tab()
    await expect(pro).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(agency).toHaveFocus()
    await expect(agency).not.toBeChecked()
    await expect(pro).toBeChecked()
  },
}

const accounts = [
  { value: "lumi", label: "Lumi Cosmetics", detail: "act_2093" },
  { value: "lumi-outlet", label: "Lumi Outlet", detail: "act_4410" },
  { value: "studio", label: "Studio Aurora", detail: "act_7781" },
]

/* The whole row is the radio: the content gives the name, and a click anywhere selects it. */
export const Options: Story = {
  render: () => (
    <RadioGroup
      aria-label="Ad account"
      defaultValue="lumi"
      className="w-80 gap-0.5"
    >
      {accounts.map((account) => (
        <RadioOption
          key={account.value}
          value={account.value}
          variant="neutral"
        >
          <span className="min-w-0 flex-1 truncate">{account.label}</span>
          <span className="text-xs leading-5 text-muted-foreground tabular-nums">
            {account.detail}
          </span>
        </RadioOption>
      ))}
    </RadioGroup>
  ),
  play: async ({ canvas }) => {
    const outlet = canvas.getByRole("radio", { name: "Lumi Outlet act_4410" })
    await userEvent.click(outlet)
    await expect(outlet).toBeChecked()
    await expect(outlet).toHaveAttribute("data-checked")
    await userEvent.keyboard("{ArrowDown}")
    const studio = canvas.getByRole("radio", { name: "Studio Aurora act_7781" })
    await expect(studio).toHaveFocus()
    await expect(studio).toBeChecked()
    await expect(
      studio.querySelector("[data-slot=radio-option-mark]"),
    ).toHaveAttribute("aria-hidden", "true")
  },
}

const times = [
  {
    value: "tue-18",
    label: "Tue, Dec 15 · 18:00",
    reason: "Your audience's peak",
  },
  {
    value: "wed-12",
    label: "Wed, Dec 16 · 12:00",
    reason: "Lunchtime, good for Reels",
  },
  {
    value: "fri-19",
    label: "Fri, Dec 18 · 19:00",
    reason: "Best day of the week",
  },
]

/* Options with a description; without the circle, the background marks the choice, as in the suggested times. */
export const OptionsWithDescription: Story = {
  render: () => (
    <div className="grid w-80 gap-6">
      <RadioGroup
        aria-label="Suggested time"
        defaultValue="tue-18"
        className="gap-1"
      >
        {times.map((time) => (
          <RadioOption key={time.value} value={time.value}>
            <span className="grid">
              <span className="tabular-nums">{time.label}</span>
              <span className="text-xs text-muted-foreground">
                {time.reason}
              </span>
            </span>
          </RadioOption>
        ))}
      </RadioGroup>
      <RadioGroup
        aria-label="Suggested time, without the circle"
        defaultValue="wed-12"
        className="gap-0.5"
      >
        {times.map((time) => (
          <RadioOption key={time.value} value={time.value} indicator={false}>
            <span className="tabular-nums">{time.label}</span>
          </RadioOption>
        ))}
      </RadioGroup>
    </div>
  ),
  play: async ({ canvas }) => {
    const [, plain] = canvas.getAllByRole("radiogroup")
    await expect(
      plain.querySelector("[data-slot=radio-option-mark]"),
    ).toBeNull()
    const wednesday = canvas.getAllByRole("radio", { name: /Wed, Dec 16/ })[1]
    await expect(wednesday).toBeChecked()
    await expect(getComputedStyle(wednesday).backgroundColor).not.toBe(
      "rgba(0, 0, 0, 0)",
    )
  },
}

/* `details.cancel()` undoes the change: choosing Reels asks for confirmation. */
export const ControlledWithCancel: Story = {
  render: function ControlledWithCancel() {
    const [value, setValue] = React.useState<string | null>("feed")
    const [blocked, setBlocked] = React.useState(false)
    return (
      <div className="flex flex-col gap-3">
        <RadioGroup
          aria-label="Post format"
          value={value}
          onValueChange={(next, details) => {
            if (next === "reels") {
              setBlocked(true)
              details.cancel()
              return
            }
            setBlocked(false)
            setValue(next)
          }}
        >
          <Formats />
        </RadioGroup>
        <p className="text-sm text-muted-foreground">
          Format: {value}
          {blocked && " · Reels needs a video"}
        </p>
      </div>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "Reels" }))
    await expect(canvas.getByRole("radio", { name: "Reels" })).not.toBeChecked()
    await expect(
      canvas.getByText("Format: feed · Reels needs a video"),
    ).toBeVisible()
    await userEvent.click(canvas.getByRole("radio", { name: "Stories" }))
    await expect(canvas.getByText("Format: stories")).toBeVisible()
  },
}

/* In a required Field: submitting without a choice shows the error and moves the focus to the group. */
export const InField: Story = {
  render: function InField() {
    const [sent, setSent] = React.useState("")
    return (
      <form
        className="flex w-80 flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(String(new FormData(event.currentTarget).get("frequency")))
        }}
      >
        <Field>
          <FieldLabel>Performance report</FieldLabel>
          <FieldDescription>When the agent sends the summary.</FieldDescription>
          <RadioGroup name="frequency" required>
            {["Daily", "Weekly", "Monthly"].map((frequency) => (
              // biome-ignore lint/a11y/noLabelWithoutControl: the ui-sdk Radio is the control
              <label
                key={frequency}
                className="flex items-center gap-2 text-sm"
              >
                <Radio value={frequency.toLowerCase()} />
                {frequency}
              </label>
            ))}
          </RadioGroup>
          <FieldError>Choose the report frequency.</FieldError>
        </Field>
        <div className="flex gap-2">
          <Button type="submit" size="sm">
            Save
          </Button>
          <Button type="reset" size="sm" variant="outline">
            Reset
          </Button>
        </div>
        {sent && <p className="text-sm">frequency = {sent}</p>}
      </form>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Save" }))
    await waitFor(() =>
      expect(canvas.getByText("Choose the report frequency.")).toBeVisible(),
    )
    const daily = canvas.getByRole("radio", { name: "Daily" })
    await waitFor(() => expect(daily).toHaveFocus())
    await userEvent.keyboard("{ArrowDown}")
    await expect(canvas.getByRole("radio", { name: "Weekly" })).toBeChecked()
    await userEvent.click(canvas.getByRole("button", { name: "Save" }))
    await expect(canvas.getByText("frequency = weekly")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Reset" }))
    await expect(
      canvas.getByRole("radio", { name: "Weekly" }),
    ).not.toBeChecked()
  },
}
