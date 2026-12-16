import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

import { TimeInput } from "./time-input"

const meta = {
  title: "Components/TimeInput",
  component: TimeInput,
  tags: ["autodocs"],
  args: { "aria-label": "Publishing time", defaultValue: "09:30" },
} satisfies Meta<typeof TimeInput>

export default meta
type Story = StoryObj<typeof meta>

/* Click the hour and type 1430; arrows move each part up and down. */
export const Default: Story = {}

export const Empty: Story = { args: { defaultValue: null } }

/* Outside business hours it becomes invalid. */
export const OutOfRange: Story = {
  args: { min: "08:00", max: "20:00", defaultValue: "22:15" },
}

export const Clock12h: Story = { args: { hourCycle: 12, locale: "en-US" } }

export const Disabled: Story = { args: { disabled: true } }

export const Controlled: Story = {
  render: () => {
    const [time, setTime] = React.useState<string | null>("18:00")
    return (
      <div className="flex flex-col gap-2">
        <TimeInput
          aria-label="Publishing time"
          value={time}
          onValueChange={setTime}
        />
        <p className="font-mono text-xs text-muted-foreground">
          value: {JSON.stringify(time)}
        </p>
      </div>
    )
  },
}
