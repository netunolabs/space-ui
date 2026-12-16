import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { AutonomyPicker } from "./autonomy-picker"

const meta = {
  title: "AI Chat/Composer/Autonomy picker",
  component: AutonomyPicker,
  tags: ["autodocs"],
  args: {
    agentName: "Paid media",
    dailyLimit: 500,
    presentation: "popover",
    onValueChange: fn(),
  },
  /* The picker lives on the right of the composer footer; the space above is for the menu and the tooltip. */
  render: (args) => (
    <div className="flex w-85 justify-end px-2 pt-64 pb-3">
      <AutonomyPicker {...args} />
    </div>
  ),
} satisfies Meta<typeof AutonomyPicker>

export default meta
type Story = StoryObj<typeof meta>

const page = () => within(document.body)

/* The focus rests on the dialog itself: the screenshot comes out without a ring. */
const rest = (element: HTMLElement) => element.focus()

export const AsksApproval: Story = {
  name: "Asks for approval (default)",
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Autonomy: asks for approval",
    })
    await expect(trigger.getBoundingClientRect().height).toBe(24)
    await expect(trigger).toHaveAttribute("aria-haspopup", "menu")
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    await waitFor(() =>
      expect(
        within(menu).getByText("What the agent can do on its own"),
      ).toBeVisible(),
    )
    const options = within(menu).getAllByRole("menuitemradio")
    await expect(options).toHaveLength(3)
    await expect(options[0]).toHaveAttribute("aria-checked", "true")
    await expect(options[0]).toHaveTextContent(
      "Asks before it publishes, replies or spends",
    )
    await expect(options[2]).toHaveAttribute("aria-checked", "false")
  },
}

/* Picking by keyboard: the down arrow moves, Enter picks and the focus returns to the trigger. */
export const RepliesAlone: Story = {
  name: "Replies to comments on its own",
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Autonomy: asks for approval",
    })
    trigger.focus()
    await userEvent.keyboard("{Enter}")
    const menu = await page().findByRole("menu")
    await waitFor(() =>
      expect(within(menu).getAllByRole("menuitemradio")[0]).toHaveFocus(),
    )
    await userEvent.keyboard("{ArrowDown}{Enter}")
    await expect(args.onValueChange).toHaveBeenCalledWith("reply")
    const changed = canvas.getByRole("button", {
      name: "Autonomy: replies on its own",
    })
    await waitFor(() => expect(changed).toHaveFocus())
    await expect(changed).toHaveTextContent("Replies on its own")
    changed.blur()
  },
}

/* Switching to acting on its own asks for confirmation; once confirmed, the trigger turns amber with the alert. */
export const ActsAlone: Story = {
  name: "Acts on its own (warning)",
  play: async ({ args, canvas }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Autonomy: asks for approval" }),
    )
    await userEvent.click(
      await page().findByRole("menuitemradio", { name: /Acts on its own/ }),
    )
    const dialog = await page().findByRole("alertdialog", {
      name: "Let Paid media act without asking?",
    })
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Let it act without asking" }),
    )
    await expect(args.onValueChange).toHaveBeenCalledWith("solo")
    const trigger = canvas.getByRole("button", {
      name: "Autonomy: acts on its own",
    })
    await expect(trigger).toHaveClass("text-status-warning-text")
    await expect(
      trigger.querySelector(".tabler-icon-alert-triangle"),
    ).not.toBeNull()
    await expect(
      getComputedStyle(
        trigger.querySelector(".tabler-icon-chevron-down") as Element,
      ).color,
    ).toBe(getComputedStyle(trigger).color)
    await waitFor(() =>
      expect(page().queryByRole("alertdialog")).not.toBeInTheDocument(),
    )
    trigger.blur()
  },
}

/* Canceling keeps what was there; the confirmation stays open in the screenshot. */
export const ConfirmActsAlone: Story = {
  name: "Confirmation before acting on its own",
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Autonomy: asks for approval",
    })
    await userEvent.click(trigger)
    await userEvent.click(
      await page().findByRole("menuitemradio", { name: /Acts on its own/ }),
    )
    let dialog = await page().findByRole("alertdialog", {
      name: "Let Paid media act without asking?",
    })
    await expect(dialog).toHaveTextContent(
      "It will publish and adjust the budget up to $500.00 a day without asking.",
    )
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Cancel" }),
    )
    await expect(args.onValueChange).not.toHaveBeenCalled()
    await waitFor(() => expect(trigger).toHaveFocus())
    await userEvent.click(trigger)
    await userEvent.click(
      await page().findByRole("menuitemradio", { name: /Acts on its own/ }),
    )
    dialog = await page().findByRole("alertdialog")
    await waitFor(() =>
      expect(
        within(dialog).getByRole("button", { name: "Cancel" }),
      ).toHaveFocus(),
    )
    rest(dialog)
  },
}

export const Planning: Story = {
  name: "Locked by plan mode",
  args: { planning: true },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Autonomy locked: planning",
    })
    await expect(trigger).toHaveAttribute("aria-disabled", "true")
    await expect(trigger).toHaveTextContent("Planning")
    await userEvent.click(trigger)
    await expect(page().queryByRole("menu")).toBeNull()
    await userEvent.tab()
    await userEvent.tab({ shift: true })
    await expect(trigger).toHaveFocus()
    const tip = await page().findByRole("tooltip", {
      name: "Leave plan mode to change it",
    })
    await waitFor(() => expect(tip).toBeVisible())
    trigger.blur()
    await userEvent.hover(trigger)
    await waitFor(() => expect(tip).toBeVisible())
  },
}

export const Disabled: Story = {
  name: "Disabled",
  args: { disabledReason: "Only brand admins can change this" },
  play: async ({ canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Autonomy: asks for approval",
    })
    await expect(trigger).toHaveAttribute("aria-disabled", "true")
    await expect(trigger).toHaveAccessibleDescription(
      "Only brand admins can change this",
    )
    await userEvent.click(trigger)
    await expect(page().queryByRole("menu")).toBeNull()
    trigger.focus()
    const tip = await page().findByRole("tooltip")
    await waitFor(() => expect(tip).toBeVisible())
    trigger.blur()
    await userEvent.hover(trigger)
    await waitFor(() => expect(tip).toBeVisible())
  },
}

/* On a phone the menu slides up from the bottom of the screen; the frame and the sheet are 360px, the device width. */
export const MobileSheet: Story = {
  name: "Sheet on a phone",
  args: {
    presentation: "sheet",
    contentClassName:
      "data-[presentation=sheet]:mx-auto data-[presentation=sheet]:w-90",
  },
  render: (args) => (
    <div className="mx-auto flex h-dvh w-90 items-end justify-end bg-surface-recessed px-2 pb-3">
      <AutonomyPicker {...args} />
    </div>
  ),
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", {
      name: "Autonomy: asks for approval",
    })
    await userEvent.click(trigger)
    const menu = await page().findByRole("menu")
    await expect(menu).toHaveAttribute("data-presentation", "sheet")
    await expect(menu.offsetWidth).toBe(360)
    await expect(
      menu.querySelector('[data-slot="menu-grabber"]'),
    ).toBeInTheDocument()
    await waitFor(() =>
      expect(menu.getAnimations({ subtree: true })).toHaveLength(0),
    )
    const options = within(menu).getAllByRole("menuitemradio")
    await expect(options).toHaveLength(3)
    await expect(options[1].offsetHeight).toBeGreaterThanOrEqual(44)
    await userEvent.click(options[1])
    await expect(args.onValueChange).toHaveBeenCalledWith("reply")
    await waitFor(() => expect(page().queryByRole("menu")).toBeNull())
    await userEvent.click(
      canvas.getByRole("button", { name: "Autonomy: replies on its own" }),
    )
    const sheet = await page().findByRole("menu")
    await waitFor(() =>
      expect(sheet.getAnimations({ subtree: true })).toHaveLength(0),
    )
    rest(sheet)
  },
}
