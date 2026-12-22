import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconFileText, IconLink, IconUserCircle } from "@tabler/icons-react"
import * as React from "react"
import { expect, screen, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  SettingsDialog,
  SettingsDialogContent,
  SettingsDialogItem,
  SettingsDialogMenu,
  SettingsDialogPanel,
  SettingsDialogTrigger,
} from "./settings-dialog"

const meta = {
  title: "App/Settings/Settings dialog",
  component: SettingsDialog,
  tags: ["autodocs"],
} satisfies Meta<typeof SettingsDialog>

export default meta
type Story = StoryObj<typeof meta>

function AccountSections() {
  return (
    <>
      <SettingsDialogMenu title="My account">
        <SettingsDialogItem value="general" icon={<IconUserCircle />}>
          General
        </SettingsDialogItem>
        <SettingsDialogItem value="accounts" icon={<IconLink />}>
          Linked accounts
        </SettingsDialogItem>
      </SettingsDialogMenu>
      <SettingsDialogPanel value="general" title="General">
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input defaultValue="Maya Chen" />
        </Field>
      </SettingsDialogPanel>
      <SettingsDialogPanel
        value="accounts"
        title="Linked accounts"
        description="The ways you sign in."
      >
        <p className="text-sm">Google and email.</p>
      </SettingsDialogPanel>
    </>
  )
}

const openDialog = async (name: string) => {
  await userEvent.click(screen.getByRole("button", { name }))
  const dialog = await screen.findByRole("dialog")
  await waitFor(() => expect(dialog).toBeVisible())
  return dialog
}

export const Default: Story = {
  render: () => (
    <SettingsDialog>
      <SettingsDialogTrigger render={<Button variant="outline" />}>
        My account
      </SettingsDialogTrigger>
      <SettingsDialogContent defaultSection="general">
        <AccountSections />
      </SettingsDialogContent>
    </SettingsDialog>
  ),
  play: async () => {
    const dialog = await openDialog("My account")
    await expect(dialog).toHaveAccessibleName("My account")
    const inside = within(dialog)
    await expect(
      inside.getByRole("tablist", { name: "My account" }),
    ).toHaveAttribute("aria-orientation", "vertical")
    const general = inside.getByRole("tab", { name: "General" })
    await waitFor(() => expect(general).toHaveFocus())
    await userEvent.keyboard("{ArrowDown}")
    await expect(
      inside.getByRole("tabpanel", { name: "Linked accounts" }),
    ).toBeVisible()
  },
}

/* The app can open the dialog straight in a section and hear about each change. */
export const ControlledSection: Story = {
  render: function Render() {
    const [section, setSection] = React.useState("accounts")
    return (
      <div className="flex flex-col items-center gap-3">
        <SettingsDialog>
          <SettingsDialogTrigger render={<Button variant="outline" />}>
            Manage accounts
          </SettingsDialogTrigger>
          <SettingsDialogContent section={section} onSectionChange={setSection}>
            <AccountSections />
          </SettingsDialogContent>
        </SettingsDialog>
        <p className="text-sm text-muted-foreground">Section: {section}</p>
      </div>
    )
  },
  play: async ({ canvas }) => {
    const inside = within(await openDialog("Manage accounts"))
    await expect(
      inside.getByRole("tab", { name: "Linked accounts" }),
    ).toHaveAttribute("aria-selected", "true")
    await userEvent.click(inside.getByRole("tab", { name: "General" }))
    await expect(canvas.getByText("Section: general")).toBeInTheDocument()
  },
}

/* Only the panel scrolls: the menu and the close button stay in place. */
export const LongPanel: Story = {
  render: () => (
    <SettingsDialog>
      <SettingsDialogTrigger render={<Button variant="outline" />}>
        Help
      </SettingsDialogTrigger>
      <SettingsDialogContent defaultSection="licenses" closeLabel="Close help">
        <SettingsDialogMenu title="Help">
          <SettingsDialogItem value="licenses" icon={<IconFileText />}>
            Licenses
          </SettingsDialogItem>
        </SettingsDialogMenu>
        <SettingsDialogPanel
          value="licenses"
          title="Licenses"
          description="The projects this app is built on."
        >
          {Array.from({ length: 30 }, (_, index) => (
            <p key={index} className="text-sm">
              Project {index + 1}
            </p>
          ))}
        </SettingsDialogPanel>
      </SettingsDialogContent>
    </SettingsDialog>
  ),
  play: async () => {
    const dialog = await openDialog("Help")
    const inside = within(dialog)
    const panel = inside.getByRole("tabpanel")
    await expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight)
    await expect(dialog.scrollHeight).toBeLessThanOrEqual(dialog.clientHeight)
    await userEvent.click(inside.getByRole("button", { name: "Close help" }))
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    )
  },
}
