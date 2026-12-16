import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconPhoto } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"

import { AutonomyPicker } from "./autonomy-picker"
import {
  CreditsMeter,
  type CreditsMeterProps,
  type CreditUsage,
} from "./credits-meter"
import { hoverValue } from "./fixtures/css-rules"

const usage = (images: number, videos: number): CreditUsage[] => [
  { id: "images", label: "Images", unit: "image", used: images, total: 100 },
  { id: "videos", label: "Videos", unit: "video", used: videos, total: 5 },
]

const meta = {
  title: "AI Chat/Composer/Credits meter",
  component: CreditsMeter,
  tags: ["autodocs"],
  args: {
    usage: usage(72, 2),
    renewsOn: "2027-01-01",
    planHref: "#plan",
    onUpgrade: fn(),
    onRequestUpgrade: fn(),
    onOpenChange: fn(),
  },
  render: (args) => (
    <div className="flex w-85 items-center justify-end gap-1 px-2 pt-72 pb-3">
      <AutonomyPicker />
      <CreditsMeter {...args} />
    </div>
  ),
  parameters: { a11y: { test: "error" } },
} satisfies Meta<typeof CreditsMeter>

export default meta
type Story = StoryObj<typeof meta>

/* Focus rests on the popover itself: the capture has no ring, as in the prototype. */
const rest = (canvasElement: HTMLElement) =>
  within(canvasElement.ownerDocument.body)
    .getByRole("dialog", { name: "Plan credits" })
    .focus()

async function openMeter(canvasElement: HTMLElement, name: string) {
  const trigger = within(canvasElement).getByRole("button", { name })
  await userEvent.click(trigger)
  const page = within(canvasElement.ownerDocument.body)
  const dialog = await page.findByRole("dialog", { name: "Plan credits" })
  await waitFor(() => expect(dialog).toBeVisible())
  return { trigger, dialog: within(dialog) }
}

export const Hidden: Story = {
  name: "Hidden (below 70%)",
  args: { usage: usage(40, 1) },
  play: async ({ canvasElement }) => {
    await expect(
      within(canvasElement).queryByRole("button", { name: /Credits/ }),
    ).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=credits-meter]"),
    ).toBeNull()
  },
}

export const Warning: Story = {
  name: "Warning (70% to 95%)",
  play: async ({ canvasElement, args, step }) => {
    const { trigger, dialog } = await openMeter(
      canvasElement,
      "Credits for image: 72% used",
    )
    await step("the ring is amber and 24px", async () => {
      await expect(trigger).toHaveAttribute("data-tone", "warning")
      await expect(hoverValue(trigger, "color")).toMatch(/status-warning/)
      await expect(trigger.getBoundingClientRect().width).toBe(24)
    })
    await step("the popover details each quota", async () => {
      const [images, videos] = dialog.getAllByRole("meter")
      await expect(images).toHaveAttribute("aria-valuetext", "72 of 100")
      await expect(videos).toHaveAccessibleName("Videos")
      await expect(dialog.getByText("Renews on January 1.")).toBeVisible()
      await expect(
        dialog.getByRole("link", { name: "View plan" }),
      ).toHaveAttribute("href", "#plan")
      await expect(args.onOpenChange).toHaveBeenCalledWith(true)
    })
    await step("Esc closes it and returns focus", async () => {
      await userEvent.keyboard("{Escape}")
      await waitFor(() => expect(trigger).toHaveFocus())
      await expect(trigger).toHaveAttribute("aria-expanded", "false")
      await userEvent.keyboard("{Enter}")
      await waitFor(() =>
        expect(trigger).toHaveAttribute("aria-expanded", "true"),
      )
    })
    rest(canvasElement)
  },
}

export const Exhausted: Story = {
  name: "Used up",
  args: {
    usage: usage(100, 4),
    exhaustedNote: "You're out of images.",
    blockedAction: { label: "Generate 4 images", credits: 4, icon: IconPhoto },
  },
  play: async ({ canvasElement, args }) => {
    const { trigger, dialog } = await openMeter(
      canvasElement,
      "Credits for image: used up",
    )
    await expect(trigger).toHaveAttribute("data-tone", "danger")
    await expect(hoverValue(trigger, "color")).toMatch(/status-danger/)
    await expect(
      dialog.getByText("You're out of images. Renews on January 1."),
    ).toBeVisible()
    await expect(
      dialog.getByRole("button", { name: "Generate 4 images · 4 credits" }),
    ).toBeDisabled()
    const upgrade = dialog.getByRole("button", { name: "Upgrade the plan" })
    await expect(upgrade).toHaveFocus()
    await userEvent.click(upgrade)
    await expect(args.onUpgrade).toHaveBeenCalledOnce()
    await expect(dialog.queryByRole("link")).toBeNull()
    rest(canvasElement)
  },
}

export const NoBillingRights: Story = {
  name: "Person without billing permission",
  args: { usage: usage(97, 2), canManageBilling: false },
  play: async ({ canvasElement, args }) => {
    const { trigger, dialog } = await openMeter(
      canvasElement,
      "Credits for image: 97% used",
    )
    await expect(trigger).toHaveAttribute("data-tone", "danger")
    await expect(
      dialog.getByText(
        "Almost out. Only an account admin can upgrade the plan. Renews on January 1.",
      ),
    ).toBeVisible()
    await expect(
      dialog.queryByRole("button", { name: "Upgrade the plan" }),
    ).toBeNull()
    await userEvent.click(dialog.getByRole("button", { name: "Ask the admin" }))
    await expect(args.onRequestUpgrade).toHaveBeenCalledOnce()
    rest(canvasElement)
  },
}

/* Used up without permission: the app's own sentence applies here too, before the admin notice. */
export const ExhaustedNoBillingRights: Story = {
  name: "Used up, without billing permission",
  args: {
    usage: usage(100, 4),
    exhaustedNote: "You're out of images.",
    canManageBilling: false,
  },
  play: async ({ canvasElement }) => {
    const { dialog } = await openMeter(
      canvasElement,
      "Credits for image: used up",
    )
    await expect(
      dialog.getByText(
        "You're out of images. Only an account admin can upgrade the plan. Renews on January 1.",
      ),
    ).toBeVisible()
    await expect(
      dialog.getByRole("button", { name: "Ask the admin" }),
    ).toBeVisible()
    rest(canvasElement)
  },
}

/* An empty sentence from the app (a missing translation) falls back to the generic one, instead of the note starting at "Renews". */
export const EmptyExhaustedNote: Story = {
  name: "Used up, with its own sentence empty",
  args: { usage: usage(100, 4), exhaustedNote: "" },
  play: async ({ canvasElement }) => {
    const { dialog } = await openMeter(
      canvasElement,
      "Credits for image: used up",
    )
    await expect(
      dialog.getByText("You ran out of image credits. Renews on January 1."),
    ).toBeVisible()
    rest(canvasElement)
  },
}

type UpgradeFlowProps = CreditsMeterProps & {
  toComposer?: boolean
  richField?: boolean
}

/* `onUpgrade` upgrades the plan at once: usage drops below the threshold and the meter disappears with focus inside. */
function UpgradeFlow({ toComposer, richField, ...props }: UpgradeFlowProps) {
  const [used, setUsed] = React.useState(40)
  const [total, setTotal] = React.useState(40)
  const composer = React.useRef<HTMLTextAreaElement>(null)
  return (
    <div className="grid w-85 gap-2 px-2 pt-72 pb-3">
      <textarea
        ref={composer}
        aria-label="Message"
        className="h-10 rounded-md border px-2 text-sm"
      />
      <div className="flex items-center justify-end gap-1">
        {richField ? (
          <>
            {/* biome-ignore lint/a11y/useSemanticElements: imitates the rich editor, which is a contenteditable and not a textarea. */}
            {/* biome-ignore lint/a11y/useFocusableInteractive: the contenteditable already takes focus. */}
            <div
              contentEditable
              role="textbox"
              aria-label="Caption"
              className="h-7 min-w-24 rounded-md border px-2 text-sm"
            />
            <Button variant="ghost" size="compact" tabIndex={-1}>
              Clear
            </Button>
          </>
        ) : (
          <Button variant="outline" size="compact">
            Generate 4 images
          </Button>
        )}
        <span className="me-auto text-xs tabular-nums">
          {used} of {total}
        </span>
        <CreditsMeter
          {...props}
          usage={[
            { id: "images", label: "Images", unit: "image", used, total },
          ]}
          finalFocus={toComposer ? composer : undefined}
          onUpgrade={() => {
            props.onUpgrade?.()
            setTotal((current) => current + 100)
          }}
        />
      </div>
      <Button
        variant="outline"
        size="compact"
        onClick={() => setUsed((current) => current + 70)}
      >
        Spend 70 images
      </Button>
    </div>
  )
}

async function upgradeFromRing(canvasElement: HTMLElement) {
  const { dialog } = await openMeter(
    canvasElement,
    "Credits for image: used up",
  )
  const upgrade = dialog.getByRole("button", { name: "Upgrade the plan" })
  await expect(upgrade).toHaveFocus()
  await userEvent.keyboard("{Enter}")
  const canvas = within(canvasElement)
  await waitFor(() =>
    expect(canvas.queryByRole("button", { name: /Credits/ })).toBeNull(),
  )
  await expect(canvas.getByText("40 of 140")).toBeVisible()
}

/* Without `finalFocus`, focus goes to the control before the ring; `false` fires once and the popover doesn't come back open. */
export const HidesWithFocusInside: Story = {
  name: "Disappears with focus inside",
  render: (args) => <UpgradeFlow {...args} />,
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement)
    await step("focus goes to the previous control", async () => {
      await upgradeFromRing(canvasElement)
      await expect(args.onUpgrade).toHaveBeenCalledOnce()
      await waitFor(() =>
        expect(
          canvas.getByRole("button", { name: "Generate 4 images" }),
        ).toHaveFocus(),
      )
      await expect(args.onOpenChange).toHaveBeenCalledTimes(2)
      await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    })
    await step(
      "back above the threshold, the popover stays closed",
      async () => {
        await userEvent.click(
          canvas.getByRole("button", { name: "Spend 70 images" }),
        )
        const ring = await canvas.findByRole("button", {
          name: "Credits for image: 79% used",
        })
        await expect(ring).toHaveAttribute("aria-expanded", "false")
        await expect(
          within(canvasElement.ownerDocument.body).queryByRole("dialog"),
        ).toBeNull()
      },
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* With `finalFocus`, focus goes where the app asked, here the message field. */
export const HidesWithFinalFocus: Story = {
  name: "Disappears with focus inside, with finalFocus",
  render: (args) => <UpgradeFlow {...args} toComposer />,
  play: async ({ canvasElement }) => {
    await upgradeFromRing(canvasElement)
    await waitFor(() =>
      expect(within(canvasElement).getByLabelText("Message")).toHaveFocus(),
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* With a rich field before the ring, such as `contenteditable` editors, focus goes to it and skips the button outside the Tab order. */
export const HidesAfterRichField: Story = {
  name: "Disappears with focus inside, after a rich field",
  render: (args) => <UpgradeFlow {...args} richField />,
  play: async ({ canvasElement }) => {
    await upgradeFromRing(canvasElement)
    await waitFor(() =>
      expect(
        within(canvasElement).getByRole("textbox", { name: "Caption" }),
      ).toHaveFocus(),
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Disappears open with focus outside: focus stays where it is, and the popover doesn't come back open either. */
export const HidesOpenWithFocusOutside: Story = {
  name: "Disappears open, with focus outside",
  render: (args) => <UpgradeFlow {...args} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const { dialog } = await openMeter(
      canvasElement,
      "Credits for image: used up",
    )
    const upgrade = dialog.getByRole("button", { name: "Upgrade the plan" })
    /* Native `click()` doesn't focus the button, like a click in Safari: so focus is outside when the meter disappears. */
    upgrade.blur()
    upgrade.click()
    await waitFor(() =>
      expect(canvas.queryByRole("button", { name: /Credits/ })).toBeNull(),
    )
    await expect(document.activeElement).toBe(document.body)
    await expect(args.onOpenChange).toHaveBeenCalledTimes(2)
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    canvas.getByRole("button", { name: "Spend 70 images" }).click()
    const ring = await canvas.findByRole("button", {
      name: "Credits for image: 79% used",
    })
    await expect(ring).toHaveAttribute("aria-expanded", "false")
    await expect(
      within(canvasElement.ownerDocument.body).queryByRole("dialog"),
    ).toBeNull()
  },
}
