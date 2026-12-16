import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconX } from "@tabler/icons-react"
import { Calendar } from "@ui-sdk/react/calendar"
import { Field, FieldError, FieldLabel } from "@ui-sdk/react/field"
import * as React from "react"
import { expect, userEvent, within } from "storybook/test"

import { Button } from "./button"
import {
  DatePicker,
  DatePickerCalendar,
  DatePickerClear,
  DatePickerContent,
  DatePickerField,
  DatePickerHint,
  DatePickerInput,
  DatePickerPreset,
  DatePickerTrigger,
} from "./date-picker"
import { TimeInput } from "./time-input"

const meta = {
  title: "Components/DatePicker",
  component: DatePicker,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof DatePicker>

export default meta
type Story = StoryObj<typeof meta>

const label = "text-sm font-medium"

export const Default: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-1.5">
      <DatePicker defaultValue="2026-11-20">
        <DatePickerField>
          <DatePickerInput aria-label="Publish date" />
          <DatePickerTrigger />
        </DatePickerField>
        <DatePickerHint>{(state) => `E.g. ${state.example}`}</DatePickerHint>
        <DatePickerContent />
      </DatePicker>
    </div>
  ),
}

export const SchedulePost: Story = {
  render: () => {
    const [submitted, setSubmitted] = React.useState<string | null>(null)
    return (
      <form
        className="flex w-fit flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          setSubmitted(JSON.stringify(Object.fromEntries(data.entries())))
        }}
      >
        <div className="flex items-start gap-3">
          <Field className="flex w-48 flex-col gap-1.5">
            <FieldLabel className={label}>Data</FieldLabel>
            <DatePicker
              name="data"
              required
              min="2026-11-13"
              unavailable={[{ weekday: [0, 6] }]}
              defaultMonth="2026-11"
            >
              <DatePickerField>
                <DatePickerInput placeholder="mm/dd/yyyy" />
                <DatePickerTrigger />
              </DatePickerField>
              <DatePickerContent />
            </DatePicker>
            <FieldError className="text-xs text-destructive" />
          </Field>
          <Field className="flex flex-col gap-1.5">
            <FieldLabel className={label}>Time</FieldLabel>
            <TimeInput name="hour" required defaultValue="09:00" />
          </Field>
        </div>
        <div className="flex gap-2">
          <Button type="submit">Schedule post</Button>
          <Button type="reset" variant="ghost">
            Clear
          </Button>
        </div>
        {submitted && (
          <output className="font-mono text-xs text-muted-foreground">
            {submitted}
          </output>
        )}
      </form>
    )
  },
}

/* Campaign period: a range with two months side by side. */
export const CampaignPeriod: Story = {
  render: () => {
    const [field, setField] = React.useState<HTMLElement | null>(null)
    return (
      <div className="flex w-80 flex-col gap-1.5">
        <span className={label} id="period">
          Campaign period
        </span>
        <DatePicker
          mode="range"
          months={2}
          pageBy="page"
          maxDays={90}
          startName="start"
          endName="end"
          defaultValue={["2026-11-20", "2026-11-30"]}
        >
          <DatePickerField ref={setField}>
            <DatePickerInput aria-label="Start" placeholder="Start" />
            <span className="text-muted-foreground">–</span>
            <DatePickerInput end aria-label="End" placeholder="End" />
            <DatePickerTrigger />
          </DatePickerField>
          <DatePickerContent anchor={field}>
            <DatePickerCalendar months={2} />
          </DatePickerContent>
        </DatePicker>
      </div>
    )
  },
}

/* Controlled, with presets and a clear button. */
export const ControlledWithPresets: Story = {
  render: () => {
    const [value, setValue] = React.useState<string | null>("2026-11-20")
    return (
      <div className="flex w-64 flex-col gap-2">
        <DatePicker
          value={value}
          onValueChange={(next) => setValue(next as string | null)}
        >
          <DatePickerField>
            <DatePickerInput aria-label="Publish date" />
            <DatePickerClear aria-label="Clear date">
              <IconX aria-hidden="true" />
            </DatePickerClear>
            <DatePickerTrigger />
          </DatePickerField>
          <DatePickerContent>
            <div className="flex w-32 flex-col gap-0.5 border-e pe-3">
              <DatePickerPreset value="2026-11-13">Today</DatePickerPreset>
              <DatePickerPreset value="2026-11-14">Tomorrow</DatePickerPreset>
              <DatePickerPreset value="2026-11-27">
                Black Friday
              </DatePickerPreset>
              <DatePickerPreset value="2026-12-24">
                Christmas Eve
              </DatePickerPreset>
            </div>
            <DatePickerCalendar />
          </DatePickerContent>
        </DatePicker>
        <p className="font-mono text-xs text-muted-foreground">
          value: {JSON.stringify(value)}
        </p>
      </div>
    )
  },
}

const tokenColor = (root: HTMLElement, className: string) => {
  const probe = document.createElement("span")
  probe.className = className
  root.append(probe)
  const { color, backgroundColor } = getComputedStyle(probe)
  probe.remove()
  return { color, backgroundColor }
}

/* The button and the popup have English names by default, and the button's name also says the chosen date or range. */
export const DefaultLabels: Story = {
  name: "Default labels",
  render: () => (
    <div className="flex w-80 flex-col gap-4">
      <DatePicker defaultValue="2026-11-20" closeOnSelect>
        <DatePickerField>
          <DatePickerInput aria-label="Publish date" />
          <DatePickerTrigger />
        </DatePickerField>
        <DatePickerContent />
      </DatePicker>
      <DatePicker mode="range" defaultValue={["2026-11-20", "2026-11-30"]}>
        <DatePickerField>
          <DatePickerInput aria-label="Start" />
          <DatePickerInput end aria-label="End" />
          <DatePickerTrigger />
        </DatePickerField>
        <DatePickerContent />
      </DatePicker>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("button", {
        name: "Choose dates, Friday, November 20, 2026 to Monday, November 30, 2026",
      }),
    ).toBeVisible()
    const trigger = canvas.getByRole("button", {
      name: "Choose date, Friday, November 20, 2026",
    })
    await userEvent.click(trigger)
    const popup = await within(document.body).findByRole("dialog", {
      name: "Choose date",
    })
    await userEvent.click(
      within(popup).getByRole("gridcell", { name: /\b24\b/ }),
    )
    await expect(trigger).toHaveAccessibleName(
      "Choose date, Tuesday, November 24, 2026",
    )
    await expect(
      canvas.getByRole("textbox", { name: "Publish date" }),
    ).toHaveValue("11/24/2026")
  },
}

/* When onValueChange cancels the change, the button's name stays on the date that is still chosen. */
export const CanceledChange: Story = {
  name: "Canceled change",
  render: () => (
    <DatePicker
      defaultValue="2026-12-15"
      onValueChange={(next, details) => {
        if (next === "2026-12-19") details.cancel()
      }}
    >
      <DatePickerField className="w-64">
        <DatePickerInput aria-label="Publish date" />
        <DatePickerTrigger />
      </DatePickerField>
      <DatePickerContent />
    </DatePicker>
  ),
  play: async ({ canvas }) => {
    const name = "Choose date, Tuesday, December 15, 2026"
    const trigger = canvas.getByRole("button", { name })
    await userEvent.click(trigger)
    const popup = await within(document.body).findByRole("dialog")
    await userEvent.click(
      within(popup).getByRole("gridcell", { name: /\b19\b/ }),
    )
    await expect(trigger).toHaveAccessibleName(name)
    await expect(
      canvas.getByRole("textbox", { name: "Publish date" }),
    ).toHaveValue("12/15/2026")
    await userEvent.keyboard("{Escape}")
  },
}

/* Compact and neutral: the calendar on its own, in a 300px popover with other pieces, like the chat's schedule post one. */
export const CompactNeutral: Story = {
  name: "Compact and neutral",
  render: () => {
    const [day, setDay] = React.useState<string | null>("2026-12-18")
    return (
      <div className="flex items-start gap-6">
        <div className="w-[300px] rounded-xl bg-popover p-1.5 text-sm text-popover-foreground shadow-popover">
          <Calendar
            value={day}
            onValueChange={(next) => typeof next === "string" && setDay(next)}
            defaultMonth="2026-12"
            min="2026-12-14"
            today="2026-12-14"
            locale="en-US"
            weekdayFormat="narrow"
            showOutsideDays={false}
          >
            <DatePickerCalendar size="compact" variant="neutral" />
          </Calendar>
        </div>
        <DatePicker defaultValue="2026-12-18" today="2026-12-14">
          <DatePickerField className="w-48">
            <DatePickerInput aria-label="Default date" />
            <DatePickerTrigger aria-label="Open calendar" />
          </DatePickerField>
          <DatePickerContent />
        </DatePicker>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const [compact] = within(canvasElement).getAllByRole("grid")
    const grid = within(compact)
    const selected = grid.getByRole("gridcell", { selected: true })
    const today = compact.querySelector("[data-today]") as HTMLElement
    const weekday = compact.querySelector("th") as HTMLElement
    const ink = tokenColor(canvasElement, "bg-foreground text-background")
    await expect(getComputedStyle(selected).height).toBe("32px")
    await expect(getComputedStyle(selected).fontSize).toBe("13px")
    await expect(getComputedStyle(selected).backgroundColor).toBe(
      ink.backgroundColor,
    )
    await expect(getComputedStyle(selected).color).toBe(ink.color)
    await expect(getComputedStyle(today).boxShadow).toMatch(/1px inset/)
    await expect(getComputedStyle(weekday).fontSize).toBe("11px")
    await expect(
      canvasElement.querySelector("[data-size=compact] h2"),
    ).toHaveTextContent(/^December 2026$/)
    const next = grid.getByRole("gridcell", { name: /\b22\b/ })
    await userEvent.click(next)
    await expect(next).toHaveAttribute("aria-selected", "true")
    await expect(getComputedStyle(next).backgroundColor).toBe(
      ink.backgroundColor,
    )
    await userEvent.click(today)
    await expect(today).toHaveAttribute("aria-selected", "true")
    await expect(getComputedStyle(today).boxShadow).not.toMatch(/inset/)
    const primary = tokenColor(canvasElement, "bg-primary").backgroundColor
    await userEvent.click(
      within(canvasElement).getByRole("button", { name: "Open calendar" }),
    )
    const popup = await within(document.body).findAllByRole("grid")
    const brand = within(popup[1]).getByRole("gridcell", { selected: true })
    await expect(getComputedStyle(brand).height).toBe("36px")
    await expect(getComputedStyle(brand).backgroundColor).toBe(primary)
    await userEvent.keyboard("{Escape}")
  },
}

/* In compact, a range is a row of pills: the columns have gaps and the continuous band would look broken. */
export const CompactRange: Story = {
  name: "Compact, range",
  render: () => (
    <div className="w-[300px] rounded-xl bg-popover p-1.5 text-sm text-popover-foreground shadow-popover">
      <Calendar
        mode="range"
        defaultValue={["2026-12-08", "2026-12-11"]}
        today="2026-12-14"
        locale="en-US"
        weekdayFormat="narrow"
        showOutsideDays={false}
      >
        <DatePickerCalendar size="compact" />
      </Calendar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const grid = within(within(canvasElement).getByRole("grid"))
    const start = grid.getByRole("gridcell", { name: /\b8\b/ })
    const middle = grid.getByRole("gridcell", { name: /\b9\b/ })
    const accent = tokenColor(canvasElement, "bg-accent").backgroundColor
    const primary = tokenColor(canvasElement, "bg-primary").backgroundColor
    await expect(start).toHaveAttribute("data-range-start")
    await expect(getComputedStyle(start).backgroundColor).toBe(primary)
    await expect(middle).toHaveAttribute("data-range-middle")
    await expect(getComputedStyle(middle).backgroundColor).toBe(accent)
    for (const day of [start, middle])
      await expect(getComputedStyle(day).borderRadius).toBe("10px")
  },
}

/* An impossible date with Enter leaves the field invalid and keeps the previous value. */
export const Invalid: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-1.5">
      <DatePicker defaultValue="2026-11-20" max="2026-12-31">
        <DatePickerField>
          <DatePickerInput aria-label="Publish date" />
          <DatePickerTrigger />
        </DatePickerField>
        <DatePickerContent />
      </DatePicker>
    </div>
  ),
}

export const Disabled: Story = {
  render: () => (
    <div className="flex w-64 flex-col gap-3">
      <DatePicker defaultValue="2026-11-20" disabled>
        <DatePickerField>
          <DatePickerInput aria-label="Publish date" />
          <DatePickerTrigger />
        </DatePickerField>
        <DatePickerContent />
      </DatePicker>
      <TimeInput aria-label="Time" defaultValue="18:30" disabled />
    </div>
  ),
}
