import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"

import { Button } from "./button"
import { Field, FieldDescription, FieldError, FieldLabel } from "./field"
import {
  Select,
  SelectContent,
  SelectEmpty,
  SelectGroup,
  SelectGroupLabel,
  SelectInput,
  SelectItem,
  SelectList,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./select"

const meta = {
  title: "Components/Select",
  component: Select,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
} satisfies Meta<typeof Select>

export default meta
type Story = StoryObj<typeof meta>

const goals = [
  { value: "reach", label: "Reach" },
  { value: "traffic", label: "Traffic" },
  { value: "engagement", label: "Engagement" },
  { value: "leads", label: "Lead generation" },
  { value: "conversions", label: "Conversions" },
]

export const Default: Story = {
  render: () => (
    <Field className="w-72">
      <FieldLabel>Campaign goal</FieldLabel>
      <Select placeholder="Choose a goal">
        <SelectTrigger className="w-full" />
        <SelectContent>
          {goals.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  ),
}

export const Small: Story = {
  render: () => (
    <Select defaultValue="7d">
      <SelectTrigger size="sm" aria-label="Period" />
      <SelectContent>
        <SelectItem value="7d">Last 7 days</SelectItem>
        <SelectItem value="30d">Last 30 days</SelectItem>
        <SelectItem value="90d">Last 90 days</SelectItem>
      </SelectContent>
    </Select>
  ),
}

export const Groups: Story = {
  render: () => (
    <Field className="w-72">
      <FieldLabel>Publish to</FieldLabel>
      <Select placeholder="Choose an account">
        <SelectTrigger className="w-full" />
        <SelectContent>
          <SelectGroup>
            <SelectGroupLabel>Instagram</SelectGroupLabel>
            <SelectItem value="ig-lumi">@lumicosmetics</SelectItem>
            <SelectItem value="ig-store">@lumi.store</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectGroupLabel>Facebook</SelectGroupLabel>
            <SelectItem value="fb-lumi">Lumi Cosmetics</SelectItem>
            <SelectItem value="fb-store" disabled>
              Lumi Store (disconnected)
            </SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  ),
}

export const Multiple: Story = {
  render: function Multiple() {
    const [value, setValue] = React.useState<string[]>(["instagram"])
    return (
      <Field className="w-72">
        <FieldLabel>Networks</FieldLabel>
        <Select
          multiple
          value={value}
          onValueChange={setValue}
          placeholder="None"
        >
          <SelectTrigger className="w-full" />
          <SelectContent>
            <SelectItem value="instagram">Instagram</SelectItem>
            <SelectItem value="facebook">Facebook</SelectItem>
            <SelectItem value="tiktok">TikTok</SelectItem>
            <SelectItem value="linkedin">LinkedIn</SelectItem>
          </SelectContent>
        </Select>
        <FieldDescription>{value.length} selected</FieldDescription>
      </Field>
    )
  },
}

const countries = [
  "Argentina",
  "Brazil",
  "Chile",
  "Colombia",
  "Spain",
  "United States",
  "Mexico",
  "Portugal",
  "Uruguay",
]

/* Search inside the popup: the focus stays in the field and the arrows move through the list. */
export const WithSearch: Story = {
  render: () => (
    <Field className="w-72">
      <FieldLabel>Audience country</FieldLabel>
      <Select placeholder="Choose a country">
        <SelectTrigger className="w-full" />
        <SelectContent>
          <SelectInput aria-label="Search countries" placeholder="Search…" />
          <SelectList>
            {countries.map((country) => (
              <SelectItem key={country} value={country}>
                {country}
              </SelectItem>
            ))}
          </SelectList>
          <SelectEmpty className="px-2 py-1.5 text-sm text-muted-foreground">
            No country found.
          </SelectEmpty>
        </SelectContent>
      </Select>
    </Field>
  ),
}

export const Disabled: Story = {
  render: () => (
    <Select disabled defaultValue="reach">
      <SelectTrigger aria-label="Goal">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="reach">Reach</SelectItem>
      </SelectContent>
    </Select>
  ),
}

/* Submit without choosing: the error shows. Choose and submit to see the FormData. */
export const InNativeForm: Story = {
  render: function InNativeForm() {
    const [sent, setSent] = React.useState("")
    return (
      <form
        className="flex w-72 flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          setSent(String(new FormData(event.currentTarget).get("goal")))
        }}
      >
        <Field name="goal">
          <FieldLabel>Goal</FieldLabel>
          <Select required placeholder="Choose a goal">
            <SelectTrigger className="w-full" />
            <SelectContent>
              {goals.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError match="valueMissing">Choose a goal.</FieldError>
        </Field>
        <Button type="submit" className="self-start">
          Continue
        </Button>
        {sent && <p className="text-sm">goal = {sent}</p>}
      </form>
    )
  },
}
