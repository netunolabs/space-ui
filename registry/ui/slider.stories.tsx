import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconPlayerPlayFilled } from "@tabler/icons-react"
import * as React from "react"
import { expect, userEvent, waitFor } from "storybook/test"

import { Button } from "./button"
import { Field, FieldDescription, FieldLabel } from "./field"
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValue,
} from "./slider"

const meta = {
  title: "Components/Slider",
  component: Slider,
  tags: ["autodocs"],
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof Slider>

export default meta
type Story = StoryObj<typeof meta>

const dollars = {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
} as const

const thumbValue = (thumb: HTMLElement) =>
  Number((thumb as HTMLInputElement).value)

/* Arrows move one step, Shift+arrow and PageUp/PageDown ten, Home and End go to the ends. */
export const Default: Story = {
  render: () => (
    <Slider
      defaultValue={40}
      thumbLabels={["Notification volume"]}
      locale="en-US"
    />
  ),
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole("slider", {
      name: "Notification volume",
    })
    await userEvent.tab()
    await expect(thumb).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(thumbValue(thumb)).toBe(41)
    await userEvent.keyboard("{ArrowDown}{ArrowDown}")
    await expect(thumbValue(thumb)).toBe(39)
    await userEvent.keyboard("{PageUp}")
    await expect(thumbValue(thumb)).toBe(49)
    await userEvent.keyboard("{Shift>}{ArrowLeft}{/Shift}")
    await expect(thumbValue(thumb)).toBe(39)
    await userEvent.keyboard("{End}")
    await expect(thumbValue(thumb)).toBe(100)
    await userEvent.keyboard("{ArrowRight}")
    await expect(thumbValue(thumb)).toBe(100)
    await userEvent.keyboard("{Home}")
    await expect(thumbValue(thumb)).toBe(0)
  },
}

/* In a Field, the label names the thumb and SliderValue shows the formatted value. */
export const InField: Story = {
  render: () => (
    <Field>
      <Slider
        defaultValue={60}
        max={500}
        step={10}
        format={dollars}
        locale="en-US"
      >
        <div className="flex items-center justify-between gap-3">
          <FieldLabel>Daily budget</FieldLabel>
          <SliderValue />
        </div>
        <SliderControl />
      </Slider>
      <FieldDescription>
        The agent never goes over this amount.
      </FieldDescription>
    </Field>
  ),
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole("slider", { name: "Daily budget" })
    await expect(canvas.getByText(/^\$60$/)).toBeVisible()
    await userEvent.click(canvas.getByText("Daily budget"))
    await expect(thumb).toHaveFocus()
    await userEvent.keyboard("{ArrowRight}")
    await expect(thumbValue(thumb)).toBe(70)
    await expect(canvas.getByText(/^\$70$/)).toBeVisible()
    await expect(thumb).toHaveAccessibleDescription(
      "The agent never goes over this amount.",
    )
  },
}

/* A range: one thumb per end, each with its own name, and they don't cross. */
export const Range: Story = {
  render: () => (
    <Field>
      <Slider
        defaultValue={[200, 800]}
        max={1000}
        step={50}
        format={dollars}
        locale="en-US"
      >
        <div className="flex items-center justify-between gap-3">
          <FieldLabel>Campaign budget</FieldLabel>
          <SliderValue />
        </div>
        <SliderControl thumbLabels={["Minimum budget", "Maximum budget"]} />
      </Slider>
    </Field>
  ),
  play: async ({ canvas }) => {
    const min = canvas.getByRole("slider", { name: "Minimum budget" })
    const max = canvas.getByRole("slider", { name: "Maximum budget" })
    await userEvent.tab()
    await expect(min).toHaveFocus()
    await userEvent.keyboard("{End}")
    await expect(thumbValue(min)).toBe(800)
    await userEvent.tab()
    await expect(max).toHaveFocus()
    await userEvent.keyboard("{Home}")
    await expect(thumbValue(max)).toBe(800)
    await userEvent.keyboard("{PageUp}")
    await expect(thumbValue(max)).toBe(1000)
    await expect(canvas.getByText(/\$800\s?–\s?\$1,000/)).toBeVisible()
  },
}

export const Vertical: Story = {
  render: () => (
    <div className="flex h-48 gap-8">
      <Slider orientation="vertical" defaultValue={70} thumbLabels={["Low"]} />
      <Slider
        orientation="vertical"
        defaultValue={30}
        thumbLabels={["Treble"]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const low = canvas.getByRole("slider", { name: "Low" })
    await expect(low).toHaveAttribute("aria-orientation", "vertical")
    await userEvent.tab()
    await userEvent.keyboard("{ArrowUp}")
    await expect(thumbValue(low)).toBe(71)
    const track = low.closest("[data-slot=slider-track]") as HTMLElement
    await expect(track.getBoundingClientRect().height).toBeGreaterThan(100)
  },
}

/* Disabled, it takes no focus, doesn't change and stays out of the form. */
export const Disabled: Story = {
  // Text of a disabled control is exempt from contrast (WCAG 1.4.3).
  parameters: {
    a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } },
  },
  render: () => (
    <Field>
      <Slider defaultValue={50} disabled locale="en-US">
        <div className="flex items-center justify-between gap-3">
          <FieldLabel>Watermark brightness</FieldLabel>
          <SliderValue />
        </div>
        <SliderControl />
      </Slider>
      <FieldDescription>Set by the brand kit.</FieldDescription>
    </Field>
  ),
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole("slider", { name: "Watermark brightness" })
    await expect(thumb).toBeDisabled()
    await userEvent.tab()
    await expect(thumb).not.toHaveFocus()
  },
}

/* `onValueChange` runs on every step; `onValueCommit` only when the key goes up or the pointer lets go. */
export const SaveOnCommit: Story = {
  render: function SaveOnCommit() {
    const [value, setValue] = React.useState(5)
    const [saved, setSaved] = React.useState<number[]>([])
    return (
      <div className="grid gap-3">
        <Slider
          value={value}
          onValueChange={(next) => setValue(next)}
          onValueCommit={(next) => setSaved((list) => [...list, next])}
          thumbLabels={["Posts per week"]}
          max={21}
        />
        <p className="text-sm text-muted-foreground tabular-nums">
          {value} posts · saved {saved.length}×
        </p>
        <Button size="sm" variant="outline" onClick={() => setValue(3)}>
          Reset to default
        </Button>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole("slider")
    await userEvent.tab()
    await userEvent.keyboard("{ArrowRight}{ArrowRight}")
    await expect(canvas.getByText("7 posts · saved 2×")).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Reset to default" }),
    )
    await expect(thumbValue(thumb)).toBe(3)
    await expect(canvas.getByText("3 posts · saved 2×")).toBeVisible()
  },
}

/* With `name`, one thumb sends the number and a range sends "start/end"; reset goes back to the default. */
export const InNativeForm: Story = {
  render: function InNativeForm() {
    const [sent, setSent] = React.useState("")
    return (
      <form
        className="grid gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(
            [...new FormData(event.currentTarget)]
              .map(([name, value]) => `${name}=${value}`)
              .join(", "),
          )
        }}
      >
        <Slider
          name="age"
          defaultValue={[18, 34]}
          min={13}
          max={65}
          aria-label="Audience age range"
          thumbLabels={["Minimum age", "Maximum age"]}
        />
        <div className="flex gap-2">
          <Button type="submit" size="sm">
            Save audience
          </Button>
          <Button type="reset" size="sm" variant="outline">
            Reset
          </Button>
        </div>
        {sent && <p className="text-sm">{sent}</p>}
      </form>
    )
  },
  play: async ({ canvas }) => {
    const min = canvas.getByRole("slider", { name: "Minimum age" })
    await userEvent.tab()
    await userEvent.keyboard("{ArrowRight}{ArrowRight}")
    await userEvent.click(canvas.getByRole("button", { name: "Save audience" }))
    await expect(canvas.getByText("age=20/34")).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Reset" }))
    await waitFor(() => expect(thumbValue(min)).toBe(18))
  },
}

/* The parts take another look: a video's bar, in the text color over the scrim. */
export const MediaBar: Story = {
  render: () => (
    <div className="flex h-8 items-center gap-2.5 rounded-lg bg-video px-2.5 text-xs text-white">
      <IconPlayerPlayFilled aria-hidden="true" className="size-3.5" />
      <span className="tabular-nums">0:12 / 0:45</span>
      <Slider
        defaultValue={12}
        max={45}
        format={(seconds) => `${seconds} seconds`}
        className="min-w-0 flex-1"
      >
        <SliderControl className="h-4">
          <SliderTrack className="h-0.75 bg-current/30">
            <SliderIndicator className="bg-current" />
            <SliderThumb
              aria-label="Video position"
              className="size-2.5 border-0 bg-current shadow-none"
            />
          </SliderTrack>
        </SliderControl>
      </Slider>
    </div>
  ),
  play: async ({ canvas }) => {
    const thumb = canvas.getByRole("slider", { name: "Video position" })
    await expect(thumb).toHaveAttribute("aria-valuetext", "12 seconds")
    const knob = thumb.closest("[data-slot=slider-thumb]") as HTMLElement
    await expect(knob.getBoundingClientRect().width).toBe(10)
    await userEvent.tab()
    await userEvent.keyboard("{End}")
    await expect(thumb).toHaveAttribute("aria-valuetext", "45 seconds")
  },
}
