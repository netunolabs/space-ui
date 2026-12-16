import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandTiktok,
} from "@tabler/icons-react"
import * as React from "react"
import { expect } from "storybook/test"

import { Button } from "./button"
import { PlatformPicker, PlatformPickerItem } from "./platform-picker"

const networks = [
  { value: "instagram", label: "Instagram", Icon: IconBrandInstagram },
  { value: "facebook", label: "Facebook", Icon: IconBrandFacebook },
  { value: "tiktok", label: "TikTok", Icon: IconBrandTiktok },
  { value: "linkedin", label: "LinkedIn", Icon: IconBrandLinkedin },
]

function Chips({ noLinkedin = false }: { noLinkedin?: boolean }) {
  return networks.map(({ value, label, Icon }) => (
    <PlatformPickerItem
      key={value}
      value={value}
      disabled={noLinkedin && value === "linkedin"}
    >
      <Icon aria-hidden="true" />
      {label}
    </PlatformPickerItem>
  ))
}

const meta = {
  title: "Components/PlatformPicker",
  component: PlatformPicker,
  tags: ["autodocs"],
  args: { "aria-label": "Networks to publish on" },
} satisfies Meta<typeof PlatformPicker>

export default meta
type Story = StoryObj<typeof meta>

/* Tab enters the group; ← → move; Space toggles; Ctrl/⌘+A toggles all. */
export const Default: Story = {
  args: { defaultValue: ["instagram"] },
  render: (args) => (
    <PlatformPicker {...args}>
      <Chips />
    </PlatformPicker>
  ),
}

/* LinkedIn unavailable: focus still reaches it, but it can't be selected. */
export const UnavailableItem: Story = {
  args: { defaultValue: ["instagram", "facebook"] },
  render: (args) => (
    <PlatformPicker {...args}>
      <Chips noLinkedin />
    </PlatformPicker>
  ),
}

export const Controlled: Story = {
  render: (args) => {
    const [value, setValue] = React.useState<string[]>(["tiktok"])
    const [last, setLast] = React.useState("")
    return (
      <div className="flex flex-col gap-3">
        <PlatformPicker
          {...args}
          value={value}
          onValueChange={(next, details) => {
            setValue(next)
            setLast(`${details.reason} via ${details.source}`)
          }}
        >
          <Chips />
        </PlatformPicker>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setValue(networks.map((r) => r.value))}
          >
            All
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setValue([])}>
            None
          </Button>
        </div>
        <p className="font-mono text-xs text-muted-foreground">
          value: {JSON.stringify(value)} {last && `(${last})`}
        </p>
      </div>
    )
  },
}

/* With `name`, each selected network becomes a FormData field. */
export const InForm: Story = {
  render: (args) => {
    const [submitted, setSubmitted] = React.useState<string | null>(null)
    return (
      <form
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          setSubmitted(
            JSON.stringify(
              new FormData(event.currentTarget).getAll("networks"),
            ),
          )
        }}
      >
        <PlatformPicker {...args} name="networks" defaultValue={["instagram"]}>
          <Chips />
        </PlatformPicker>
        <Button type="submit" className="self-start">
          Save
        </Button>
        {submitted && (
          <output className="font-mono text-xs text-muted-foreground">
            FormData.networks: {submitted}
          </output>
        )}
      </form>
    )
  },
}

/* Only the chips fade: the whole group at 50% on top of them would give 25%. */
export const Disabled: Story = {
  args: { disabled: true, defaultValue: ["facebook"] },
  render: (args) => (
    <PlatformPicker {...args}>
      <Chips />
    </PlatformPicker>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole("listbox", {
      name: "Networks to publish on",
    })
    await expect(getComputedStyle(group).opacity).toBe("1")
    const chip = canvas.getByRole("option", { name: "Facebook" })
    await expect(getComputedStyle(chip).opacity).toBe("0.5")
  },
}
