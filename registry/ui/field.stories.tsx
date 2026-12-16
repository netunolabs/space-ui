import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect } from "storybook/test"

import { Button } from "./button"
import { Checkbox } from "./checkbox"
import {
  Field,
  FieldControl,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "./field"
import { Input } from "./input"
import { Radio, RadioGroup } from "./radio-group"
import { Select, SelectContent, SelectItem, SelectTrigger } from "./select"
import { Switch } from "./switch"
import { Textarea } from "./textarea"

const meta = {
  title: "Components/Field",
  component: Field,
  tags: ["autodocs"],
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
} satisfies Meta<typeof Field>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Field>
      <FieldLabel>Campaign name</FieldLabel>
      <Input placeholder="Black Friday 2026" />
      <FieldDescription>Shown only to your team.</FieldDescription>
    </Field>
  ),
}

export const Disabled: Story = {
  // Text of a disabled control is exempt from contrast (WCAG 1.4.3).
  parameters: {
    a11y: { config: { rules: [{ id: "color-contrast", enabled: false }] } },
  },
  render: () => (
    <Field disabled>
      <FieldLabel>Ad account</FieldLabel>
      <Input defaultValue="act_2093" />
      <FieldDescription>Connect Meta Business to change it.</FieldDescription>
    </Field>
  ),
}

export const Invalid: Story = {
  render: () => (
    <Field invalid>
      <FieldLabel>Daily budget ($)</FieldLabel>
      <Input type="number" defaultValue="2" />
      <FieldError match>The Meta Ads minimum is $6 a day.</FieldError>
    </Field>
  ),
}

/* Submit it empty to see the native errors; filled in, to see each control's FormData.
   "Clear" is the form's native reset. */
export const CampaignForm: Story = {
  render: function CampaignForm() {
    const [sent, setSent] = React.useState<string[]>([])
    return (
      <form
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(
            [...new FormData(event.currentTarget)].map(
              ([name, value]) => `${name}=${value}`,
            ),
          )
        }}
        onReset={() => setSent([])}
      >
        <FieldSet>
          <FieldLegend>New campaign</FieldLegend>
          <FieldGroup>
            <Field name="name">
              <FieldLabel>Name</FieldLabel>
              <Input required placeholder="Black Friday 2026" />
              <FieldError match="valueMissing">
                Give the campaign a name.
              </FieldError>
            </Field>
            <Field name="goal">
              <FieldLabel>Goal</FieldLabel>
              <Select required placeholder="Choose a goal">
                <SelectTrigger className="w-full" />
                <SelectContent>
                  <SelectItem value="reach">Reach</SelectItem>
                  <SelectItem value="traffic">Traffic</SelectItem>
                  <SelectItem value="conversions">Conversions</SelectItem>
                </SelectContent>
              </Select>
              <FieldError match="valueMissing">Choose a goal.</FieldError>
            </Field>
            <Field name="budget">
              <FieldLabel>Daily budget ($)</FieldLabel>
              <Input type="number" min={6} required defaultValue="50" />
              <FieldDescription>Minimum of $6.</FieldDescription>
              <FieldError match="rangeUnderflow">The minimum is $6.</FieldError>
              <FieldError match="valueMissing">Enter the budget.</FieldError>
            </Field>
            <Field name="briefing">
              <FieldLabel>Briefing for the agent</FieldLabel>
              <Textarea
                autoResize
                placeholder="Tone of voice, audience, offer…"
              />
            </Field>
            <Field name="currency">
              <FieldLabel>
                Currency (native control through FieldControl)
              </FieldLabel>
              <FieldControl render={<select />} defaultValue="USD">
                <option value="USD">Dollar (USD)</option>
                <option value="EUR">Euro (EUR)</option>
              </FieldControl>
            </Field>
            <Field name="approval">
              <Switch defaultChecked value="yes" />
              <FieldLabel>Ask for approval before publishing</FieldLabel>
              <FieldDescription>
                The agent prepares the posts and waits for your OK.
              </FieldDescription>
            </Field>
            <Field name="terms">
              <Checkbox required value="accepted" />
              <FieldLabel>I have read Meta's ad policies</FieldLabel>
              <FieldError match="valueMissing">Required.</FieldError>
            </Field>
          </FieldGroup>
        </FieldSet>
        <div className="flex gap-2">
          <Button type="submit">Create campaign</Button>
          <Button type="reset" variant="outline">
            Clear
          </Button>
        </div>
        {sent.length > 0 && (
          <pre className="rounded-lg bg-muted p-3 text-xs">
            {sent.join("\n")}
          </pre>
        )}
      </form>
    )
  },
}

const textStart = (element: Element) => {
  const range = document.createRange()
  range.selectNodeContents(element)
  return Math.round(range.getBoundingClientRect().left)
}

/* On the line of a Checkbox or Switch, the description starts where the label text starts. */
export const ToggleRows: Story = {
  render: () => (
    <FieldGroup>
      <Field>
        <Checkbox />
        <FieldLabel>Repost to Facebook</FieldLabel>
        <FieldDescription>
          The same post goes to the connected page.
        </FieldDescription>
      </Field>
      <Field>
        <Switch />
        <FieldLabel>Ask for approval before publishing</FieldLabel>
        <FieldDescription>
          The agent prepares the posts and waits for your OK.
        </FieldDescription>
      </Field>
    </FieldGroup>
  ),
  play: async ({ canvasElement }) => {
    const fields = canvasElement.querySelectorAll("[data-slot=field]")
    await expect(fields).toHaveLength(2)
    for (const field of fields) {
      const label = field.querySelector("[data-slot=field-label]")
      const description = field.querySelector("[data-slot=field-description]")
      if (!label || !description)
        throw new Error("missing label or description")
      await expect(textStart(description)).toBe(textStart(label))
    }
  },
}

const frequencies = [
  {
    value: "right-away",
    label: "Right away",
    description: "One email per request.",
  },
  { value: "daily", label: "Daily summary", description: "One email at 9:00." },
]

/* Each Radio in its own Field, as in the ui-sdk: the radio sits on the label's line, and the description under its text. */
export const RadioRows: Story = {
  render: () => (
    <Field>
      <FieldLabel>Approval notices</FieldLabel>
      <RadioGroup defaultValue="daily">
        {frequencies.map((frequency) => (
          <Field key={frequency.value}>
            <Radio value={frequency.value} />
            <FieldLabel>{frequency.label}</FieldLabel>
            <FieldDescription>{frequency.description}</FieldDescription>
          </Field>
        ))}
      </RadioGroup>
    </Field>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("radio", { name: "Daily summary" }),
    ).toHaveAccessibleDescription("One email at 9:00.")
    const rows = canvasElement.querySelectorAll(
      "[data-slot=radio-group] > [data-slot=field]",
    )
    await expect(rows).toHaveLength(2)
    for (const row of rows) {
      const radio = row.querySelector("[data-slot=radio]") as Element
      const label = row.querySelector("[data-slot=field-label]") as Element
      const description = row.querySelector(
        "[data-slot=field-description]",
      ) as Element
      const box = radio.getBoundingClientRect()
      const text = label.getBoundingClientRect()
      await expect(box.right).toBeLessThan(text.left)
      await expect(
        Math.abs(box.top + box.height / 2 - (text.top + text.height / 2)),
      ).toBeLessThanOrEqual(1)
      await expect(textStart(description)).toBe(textStart(label))
    }
  },
}

export const DisabledFieldSet: Story = {
  render: () => (
    <FieldSet disabled>
      <FieldLegend>Billing (only the account owner can edit)</FieldLegend>
      <FieldGroup>
        <Field>
          <FieldLabel>CNPJ</FieldLabel>
          <Input defaultValue="12.345.678/0001-90" />
        </Field>
        <Field>
          <Switch defaultChecked />
          <FieldLabel>Automatic invoice</FieldLabel>
        </Field>
      </FieldGroup>
    </FieldSet>
  ),
}
