import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBell,
  IconBrandGoogleFilled,
  IconBrandWindowsFilled,
  IconMail,
} from "@tabler/icons-react"
import { expect } from "storybook/test"

import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { SettingsList, SettingsRow } from "./settings-list"

const meta = {
  title: "App/Settings/Settings list",
  component: SettingsList,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-full max-w-lg">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SettingsList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <SettingsList aria-label="Linked accounts">
      <SettingsRow
        icon={<IconMail />}
        label="Email"
        description="maya@example.com"
      >
        <span className="text-[13px] text-muted-foreground">Always on</span>
      </SettingsRow>
      <SettingsRow
        icon={<IconBrandGoogleFilled />}
        label="Google"
        description="Linked on Nov 12, 2026"
      >
        <Button variant="outline" size="sm" aria-label="Unlink Google">
          Unlink
        </Button>
      </SettingsRow>
      <SettingsRow
        icon={<IconBrandWindowsFilled />}
        label="Microsoft"
        description="Not linked"
      >
        <Button variant="outline" size="sm" aria-label="Link Microsoft">
          Link
        </Button>
      </SettingsRow>
    </SettingsList>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3)
    const label = canvas.getByText("Google").getBoundingClientRect()
    const action = canvas
      .getByRole("button", { name: "Unlink Google" })
      .getBoundingClientRect()
    await expect(action.left).toBeGreaterThan(label.right)
  },
}

export const WithoutIcons: Story = {
  render: () => (
    <SettingsList aria-label="Notifications">
      <SettingsRow label="Approvals" description="When a post waits for you.">
        <Switch aria-label="Approvals" defaultChecked />
      </SettingsRow>
      <SettingsRow label="Weekly summary">
        <Switch aria-label="Weekly summary" />
      </SettingsRow>
    </SettingsList>
  ),
}

/* In a narrow column the control drops below the text, and nothing overflows. */
export const Narrow: Story = {
  decorators: [
    (Story) => (
      <div className="w-60">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <SettingsList aria-label="Notifications">
      <SettingsRow
        icon={<IconBell />}
        label="Mentions"
        description="maya.chen.with.a.long.address@example.com"
      >
        <Button variant="outline" size="sm">
          Change address
        </Button>
      </SettingsRow>
    </SettingsList>
  ),
  play: async ({ canvas }) => {
    const list = canvas.getByRole("list")
    await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth)
    const label = canvas.getByText("Mentions").getBoundingClientRect()
    const action = canvas.getByRole("button").getBoundingClientRect()
    await expect(action.top).toBeGreaterThan(label.bottom)
  },
}
