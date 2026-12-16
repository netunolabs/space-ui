import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect } from "storybook/test"

import { Field, FieldDescription, FieldLabel } from "./field"
import { Switch } from "./switch"

const meta = {
  title: "Components/Switch",
  component: Switch,
  tags: ["autodocs"],
  args: { "aria-label": "Automatic publishing" },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Checked: Story = { args: { defaultChecked: true } }

/* With reduced motion in the system, the track and the thumb change without a transition. */
export const ReducedMotion: Story = {
  args: { defaultChecked: true },
  play: async ({ canvas }) => {
    const control = canvas.getByRole("switch", {
      name: "Automatic publishing",
    })
    await expect(control).toHaveClass("motion-reduce:transition-none")
    const thumb = control.querySelector("[data-slot=switch-thumb], span")
    await expect(thumb).toHaveClass("motion-reduce:transition-none")
  },
}

export const Disabled: Story = {
  render: () => (
    <div className="flex gap-3">
      <Switch disabled aria-label="Off and disabled" />
      <Switch disabled defaultChecked aria-label="On and disabled" />
    </div>
  ),
}

export const InField: Story = {
  render: () => (
    <Field className="w-96">
      <Switch defaultChecked />
      <FieldLabel>Automatic publishing</FieldLabel>
      <FieldDescription>
        The agent publishes at the times with the most reach without asking for
        approval.
      </FieldDescription>
    </Field>
  ),
}

/* `details.cancel()` undoes the change: here, turning it off asks for confirmation. */
export const ControlledWithCancel: Story = {
  render: function ControlledWithCancel() {
    const [on, setOn] = React.useState(true)
    return (
      <div className="flex flex-col gap-2">
        {/* biome-ignore lint/a11y/noLabelWithoutControl: the ui-sdk Checkbox/Switch is the control */}
        <label className="flex items-center gap-2 text-sm">
          <Switch
            checked={on}
            onCheckedChange={(checked, details) => {
              if (!checked && !window.confirm("Pause all ads?")) {
                details.cancel()
                return
              }
              setOn(checked)
            }}
          />
          Active ads
        </label>
        <p className="text-sm text-muted-foreground">
          State: {on ? "on" : "paused"}
        </p>
      </div>
    )
  },
}
