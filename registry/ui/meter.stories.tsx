import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

import { Button } from "./button"
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "./meter"

const usd = { style: "currency", currency: "USD" } as const

const meta = {
  title: "Components/Meter",
  component: Meter,
  tags: ["autodocs"],
  args: { value: 6200, max: 10000 },
  decorators: [
    (Story) => (
      <div className="w-80">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Meter>

export default meta
type Story = StoryObj<typeof meta>

export const Budget: Story = {
  render: (args) => (
    <Meter {...args} format={usd} locale="en-US">
      <MeterLabel>Budget used</MeterLabel>
      <MeterValue />
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
    </Meter>
  ),
}

/* Above 90% the bar turns red. */
export const NearTheLimit: Story = {
  args: { value: 9450 },
  render: Budget.render,
}

/* The visible text stays compact and the screen reader hears the full sentence. */
export const VisibleAndSpokenValue: Story = {
  render: () => (
    <Meter
      value={18}
      max={30}
      locale="en-US"
      getValueLabel={(value, details) =>
        `${value} of ${details.max} posts scheduled, ${details.formatted}`
      }
    >
      <MeterLabel>Posts this month</MeterLabel>
      <MeterValue>18 / 30</MeterValue>
      <MeterTrack>
        <MeterIndicator />
      </MeterTrack>
    </Meter>
  ),
}

/* The Meter has no state of its own: it follows the `value` the app passes. */
export const LiveUpdates: Story = {
  render: () => {
    const [spent, setSpent] = React.useState(4000)
    return (
      <div className="flex flex-col gap-4">
        <Meter value={spent} max={10000} format={usd} locale="en-US">
          <MeterLabel>“Black Friday” campaign</MeterLabel>
          <MeterValue />
          <MeterTrack>
            <MeterIndicator />
          </MeterTrack>
        </Meter>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setSpent((v) => Math.min(v + 1500, 10000))}
          >
            Spend $1,500
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setSpent(0)}>
            Reset
          </Button>
        </div>
      </div>
    )
  },
}
