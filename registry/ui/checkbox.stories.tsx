import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent } from "storybook/test"

import { Button } from "./button"
import { Checkbox, CheckboxGroup } from "./checkbox"
import { Field, FieldDescription, FieldLabel } from "./field"

const meta = {
  title: "Components/Checkbox",
  component: Checkbox,
  tags: ["autodocs"],
  args: { "aria-label": "Select post" },
} satisfies Meta<typeof Checkbox>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Checked: Story = { args: { defaultChecked: true } }

export const Indeterminate: Story = {
  args: { defaultChecked: "indeterminate" },
}

const tokenColor = (root: HTMLElement, className: string) => {
  const probe = document.createElement("span")
  probe.className = className
  root.append(probe)
  const { color, backgroundColor } = getComputedStyle(probe)
  probe.remove()
  return { color, backgroundColor }
}

/* Checked in `--foreground`, with the check mark in the background color: the chat's checkboxes, without Aurora. */
export const Neutral: Story = {
  name: "Neutral",
  render: () => (
    <div className="flex flex-col gap-3">
      {/* biome-ignore lint/a11y/noLabelWithoutControl: the ui-sdk Checkbox/Switch is the control */}
      <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
        <Checkbox variant="neutral" defaultChecked />
        Don't ask again
      </label>
      {/* biome-ignore lint/a11y/noLabelWithoutControl: the ui-sdk Checkbox/Switch is the control */}
      <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
        <Checkbox variant="neutral" />
        Approve all suggested
      </label>
      {/* biome-ignore lint/a11y/noLabelWithoutControl: the ui-sdk Checkbox/Switch is the control */}
      <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
        <Checkbox variant="neutral" defaultChecked="indeterminate" />
        Some variations
      </label>
      {/* biome-ignore lint/a11y/noLabelWithoutControl: the ui-sdk Checkbox/Switch is the control */}
      <label className="flex items-center gap-2 text-[13px] text-muted-foreground">
        <Checkbox defaultChecked />
        Default, in Aurora
      </label>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const checked = canvas.getByRole("checkbox", {
      name: "Don't ask again",
    })
    const empty = canvas.getByRole("checkbox", {
      name: "Approve all suggested",
    })
    const mixed = canvas.getByRole("checkbox", { name: "Some variations" })
    const brand = canvas.getByRole("checkbox", { name: "Default, in Aurora" })
    const foreground = tokenColor(
      canvasElement,
      "bg-foreground text-background",
    )
    const primary = tokenColor(canvasElement, "bg-primary").backgroundColor
    await expect(checked).toHaveAttribute("data-variant", "neutral")
    for (const box of [checked, mixed]) {
      await expect(getComputedStyle(box).backgroundColor).toBe(
        foreground.backgroundColor,
      )
      await expect(getComputedStyle(box).color).toBe(foreground.color)
    }
    await expect(getComputedStyle(empty).backgroundColor).not.toBe(
      foreground.backgroundColor,
    )
    await userEvent.click(empty)
    await expect(empty).toBeChecked()
    await expect(getComputedStyle(empty).backgroundColor).toBe(
      foreground.backgroundColor,
    )
    await expect(brand).toHaveAttribute("data-variant", "default")
    await expect(getComputedStyle(brand).backgroundColor).toBe(primary)
    empty.blur()
  },
}

export const Disabled: Story = {
  render: () => (
    <div className="flex gap-3">
      <Checkbox disabled aria-label="Disabled" />
      <Checkbox disabled defaultChecked aria-label="Disabled and checked" />
    </div>
  ),
}

/* A label around it: clicking the text checks it. */
export const WithLabel: Story = {
  render: () => (
    // biome-ignore lint/a11y/noLabelWithoutControl: the ui-sdk Checkbox/Switch is the control
    <label className="flex items-center gap-2 text-sm">
      <Checkbox defaultChecked />
      Also publish to Stories
    </label>
  ),
}

export const InField: Story = {
  render: () => (
    <Field className="w-80">
      <Checkbox />
      <FieldLabel>Repost to Facebook</FieldLabel>
      <FieldDescription>
        The same post goes to the connected page.
      </FieldDescription>
    </Field>
  ),
}

const networks = [
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "tiktok", label: "TikTok" },
  { value: "linkedin", label: "LinkedIn" },
]

/* "All networks" is the `parent`: it checks and unchecks the group and turns indeterminate by itself. */
export const GroupWithParent: Story = {
  render: function GroupWithParent() {
    const [value, setValue] = React.useState<string[]>(["instagram"])
    return (
      <div className="flex flex-col gap-3">
        <CheckboxGroup
          aria-label="Networks"
          value={value}
          onValueChange={setValue}
          allValues={networks.map((network) => network.value)}
        >
          {/* biome-ignore lint/a11y/noLabelWithoutControl: the ui-sdk Checkbox/Switch is the control */}
          <label className="flex items-center gap-2 text-sm font-medium">
            <Checkbox parent />
            All networks
          </label>
          {networks.map((network) => (
            // biome-ignore lint/a11y/noLabelWithoutControl: the ui-sdk Checkbox/Switch is the control
            <label
              key={network.value}
              className="flex items-center gap-2 ps-6 text-sm"
            >
              <Checkbox value={network.value} />
              {network.label}
            </label>
          ))}
        </CheckboxGroup>
        <p className="text-sm text-muted-foreground">
          Checked: {value.join(", ") || "none"}
        </p>
      </div>
    )
  },
}

export const InNativeForm: Story = {
  render: function InNativeForm() {
    const [sent, setSent] = React.useState("")
    return (
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(
            new FormData(event.currentTarget).getAll("networks").join(", "),
          )
        }}
      >
        <CheckboxGroup
          name="networks"
          required
          defaultValue={["instagram"]}
          aria-label="Networks"
        >
          {networks.map((network) => (
            // biome-ignore lint/a11y/noLabelWithoutControl: the ui-sdk Checkbox/Switch is the control
            <label
              key={network.value}
              className="flex items-center gap-2 text-sm"
            >
              <Checkbox value={network.value} />
              {network.label}
            </label>
          ))}
        </CheckboxGroup>
        <div className="flex gap-2">
          <Button type="submit" size="sm">
            Save
          </Button>
          <Button type="reset" size="sm" variant="outline">
            Reset
          </Button>
        </div>
        {sent && <p className="text-sm">networks = {sent}</p>}
      </form>
    )
  },
}
