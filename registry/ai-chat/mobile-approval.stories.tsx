import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconTriangleInvertedFilled } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import {
  formatCurrency,
  formatDate,
  formatDay,
  formatTime,
} from "./chat-format"
import {
  MobileApproval,
  type MobileApprovalProps,
  type MobileApprovalStatus,
} from "./mobile-approval"

const NOW = new Date(2026, 11, 12, 14, 32)
const UNTIL = new Date(2026, 11, 24)
const usd = (value: number) => formatCurrency(value, { cents: false })
/* Intl may put a fixed space in the amount; the text search normalizes that space. */
const plain = (text = "") => text.replace(/\s+/g, " ")
const TODAY = usd(1200)
const PROPOSED = usd(1600)

const OUTCOMES: Partial<Record<MobileApprovalStatus, string>> = {
  approved: `The Holiday 2026 budget goes to ${PROPOSED}/day within 15 min.`,
  rejected: `Paid media keeps ${TODAY}/day and is told in the conversation.`,
  expired: `Paid media asked at ${formatTime(new Date(2026, 11, 12, 9, 10))} and the deadline was ${formatTime(new Date(2026, 11, 12, 12, 0))}. Nothing changed in the budget.`,
  "needs-desktop":
    "There are many changes to check on a small screen. On the phone you can see the summary, but not edit.",
}

/* The app screen behind the sheet, only so the capture has something to dim. */
function AppBehind() {
  return (
    <div
      aria-hidden="true"
      className="grid gap-3.5 px-4 py-2.5 text-sm text-foreground"
    >
      <div className="flex justify-between px-1.5 pt-0.5 text-xs font-semibold tabular-nums">
        <span>{formatTime(NOW)}</span>
        <span>5G</span>
      </div>
      <div className="flex h-9 items-center gap-2 font-medium">
        <span className="grid size-5 place-items-center rounded-[5px] bg-foreground text-background">
          <IconTriangleInvertedFilled className="size-3" />
        </span>
        Orbit
      </div>
      <div className="h-2.5 w-[70%] rounded-full bg-accent" />
      <div className="h-2.5 w-[52%] rounded-full bg-accent" />
      <div className="ml-auto h-11 w-[62%] rounded-[14px] bg-surface-recessed" />
      <div className="h-2.5 w-4/5 rounded-full bg-accent" />
      <div className="h-2.5 w-[64%] rounded-full bg-accent" />
    </div>
  )
}

/* The app's role: Approve takes a moment and the next request changes the position. */
function Flow(args: MobileApprovalProps) {
  const [status, setStatus] = React.useState(args.status ?? "pending")
  const [position, setPosition] = React.useState(args.position ?? 1)
  const settle = (next: MobileApprovalStatus) =>
    new Promise<void>((resolve) =>
      window.setTimeout(() => {
        setStatus(next)
        resolve()
      }, 300),
    )
  return (
    <MobileApproval
      {...args}
      status={status}
      position={position}
      outcome={args.outcome ?? OUTCOMES[status]}
      onAction={(action) => {
        args.onAction?.(action)
        if (action === "approve") return settle("approved")
        if (action === "reject") return settle("rejected")
        if (action === "undo") setStatus("pending")
        if (action === "next" || action === "previous") {
          setStatus("pending")
          setPosition((at) => at + (action === "next" ? 1 : -1))
        }
        return undefined
      }}
    />
  )
}

const meta = {
  title: "AI Chat/Requests/Mobile approval",
  component: MobileApproval,
  tags: ["autodocs"],
  args: {
    agentName: "Paid media",
    agentHue: "tide",
    requestedAt: NOW,
    now: NOW,
    summary: `Paid media wants to raise the budget of the Holiday 2026 campaign from ${TODAY} to ${PROPOSED} a day until ${formatDate(UNTIL)}.`,
    details: [
      { label: "Today", value: `${TODAY}/day` },
      { label: "Proposed", value: `${PROPOSED}/day` },
      { label: "Until", value: formatDay(UNTIL) },
      {
        label: "Over the period",
        value: formatCurrency(5600, { signed: true, cents: false }),
      },
    ],
    biometricHint: `Above ${usd(1000)} a day, approval asks for your fingerprint.`,
    position: 2,
    total: 3,
    onAction: fn(),
    onOpenChange: fn(),
  },
  render: (args) => (
    <>
      <AppBehind />
      <Flow {...args} />
    </>
  ),
  parameters: {
    layout: "fullscreen",
    viewport: {
      options: {
        phone: {
          name: "Phone",
          styles: { width: "360px", height: "720px" },
          type: "mobile",
        },
      },
    },
  },
  globals: { viewport: { value: "phone", isRotated: false } },
} satisfies Meta<typeof MobileApproval>

export default meta
type Story = StoryObj<typeof meta>

const sheet = () => within(document.body).getByRole("dialog") as HTMLElement

/* The sheet touches the bottom of the screen again after its content shrinks. */
const anchored = () =>
  waitFor(
    () =>
      expect(Math.round(sheet().getBoundingClientRect().bottom)).toBe(
        window.innerHeight,
      ),
    { timeout: 3000 },
  )

const announcer = () => sheet().querySelector("[data-slot=request-announcer]")

/* Every target in the sheet is at least 44px on both sides. */
const targetsAreTall = async () => {
  for (const button of within(sheet()).getAllByRole("button")) {
    const box = button.getBoundingClientRect()
    await expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
  }
}

/* A finger drag straight on the request, as the browser delivers it with `touch-action: pan-y`. */
const drag = (dx: number, dy = 8, pointerType = "touch") => {
  const area = sheet().querySelector(
    "[data-slot=mobile-approval-request]",
  ) as HTMLElement
  const box = area.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + 40
  const init = { pointerId: 11, pointerType, isPrimary: true, bubbles: true }
  area.dispatchEvent(
    new PointerEvent("pointerdown", { ...init, clientX: x, clientY: y }),
  )
  area.dispatchEvent(
    new PointerEvent("pointerup", {
      ...init,
      clientX: x + dx,
      clientY: y + dy,
    }),
  )
}

/* 44px buttons, the arrows move between the pending ones and Tab does not leave the sheet. */
export const Pending: Story = {
  name: "Pending",
  play: async ({ args }) => {
    const dialog = await waitFor(sheet)
    await expect(dialog).toHaveAccessibleName("Paid media")
    await expect(dialog).toHaveAccessibleDescription(/from \$1,200 to/)
    await waitFor(() => expect(dialog).toHaveFocus())
    const view = within(dialog)
    await expect(view.getByText(plain(`${PROPOSED}/day`))).toBeVisible()
    const approve = view.getByRole("button", { name: "Approve" })
    await targetsAreTall()
    await expect(
      approve.querySelector('svg.tabler-icon-fingerprint[data-show="idle"]'),
    ).toHaveAttribute("aria-hidden", "true")
    await expect(
      view.getByText(/Above \$1,000 a day, approval asks for your fingerprint/),
    ).toBeVisible()
    await expect(view.getByText("2 of 3 pending")).toBeVisible()

    await userEvent.click(view.getByRole("button", { name: "Next request" }))
    await expect(args.onAction).toHaveBeenLastCalledWith("next")
    await expect(view.getByText("3 of 3 pending")).toBeVisible()
    await expect(
      view.getByRole("button", { name: "Next request" }),
    ).toHaveAttribute("aria-disabled", "true")
    await userEvent.click(
      view.getByRole("button", { name: "Previous request" }),
    )
    await expect(view.getByText("2 of 3 pending")).toBeVisible()

    for (let step = 0; step < 8; step += 1) await userEvent.tab()
    await expect(dialog.contains(document.activeElement)).toBe(true)
    dialog.focus()
  },
}

/* Undo returns to the request; Approve spins until the app answers and the result takes focus. */
export const Approved: Story = {
  name: "Approved",
  args: { status: "approved" },
  play: async ({ args }) => {
    const view = within(await waitFor(sheet))
    await expect(view.getByText("2 pending left")).toBeVisible()
    await userEvent.click(view.getByRole("button", { name: "Undo" }))
    await expect(args.onAction).toHaveBeenLastCalledWith("undo")
    await waitFor(() =>
      expect(view.getByText(/wants to raise the budget/)).toHaveFocus(),
    )

    const approve = await view.findByRole("button", { name: "Approve" })
    await userEvent.click(approve)
    await expect(args.onAction).toHaveBeenLastCalledWith("approve")
    const title = await view.findByRole("heading", { name: "Approved" })
    await expect(title).toBeVisible()
    await waitFor(() =>
      expect(
        sheet().querySelector("[data-slot=mobile-approval-result]"),
      ).toHaveFocus(),
    )
    await expect(announcer()).toHaveTextContent("Approved.")
    await expect(
      view.getByRole("button", { name: "Next pending" }),
    ).toBeVisible()
    await anchored()
    await targetsAreTall()
  },
}

/* Once declined, the next pending one opens; declining again returns to the result and says what happened. */
export const Rejected: Story = {
  name: "Declined",
  args: { status: "rejected" },
  play: async ({ args }) => {
    const view = within(await waitFor(sheet))
    await expect(sheet()).toHaveAccessibleName("Declined")
    await expect(view.getByText(plain(OUTCOMES.rejected))).toBeVisible()
    await userEvent.click(view.getByRole("button", { name: "Next pending" }))
    await expect(args.onAction).toHaveBeenLastCalledWith("next")
    await expect(await view.findByText("3 of 3 pending")).toBeVisible()
    await waitFor(() =>
      expect(view.getByText(/wants to raise the budget/)).toHaveFocus(),
    )

    await userEvent.click(view.getByRole("button", { name: "Decline" }))
    await expect(
      await view.findByRole("heading", { name: "Declined" }),
    ).toBeVisible()
    await expect(announcer()).toHaveTextContent("Declined.")
    await anchored()
    await expect(
      view.getByRole("button", { name: "Give the reason" }),
    ).toBeVisible()
    await targetsAreTall()
  },
}

export const Expired: Story = {
  name: "Expired",
  args: { status: "expired" },
  play: async () => {
    const view = within(await waitFor(sheet))
    await expect(sheet()).toHaveAccessibleName("This request expired")
    await expect(view.getByText(/the deadline was 12:00/)).toBeVisible()
    await expect(view.getByRole("button", { name: "Dismiss" })).toBeVisible()
    await expect(
      view.getByRole("button", { name: "Open conversation" }),
    ).toBeVisible()
    await targetsAreTall()
  },
}

/* A sideways finger swipe moves between the pending ones; the mouse, a short drag and a vertical one do not. */
export const Swipe: Story = {
  name: "Swipe sideways between the pending ones",
  play: async ({ args }) => {
    const view = within(await waitFor(sheet))
    await expect(
      sheet().querySelector("[data-slot=mobile-approval-request]"),
    ).toHaveClass("touch-pan-y")
    drag(-120, 8, "mouse")
    drag(-30)
    drag(-60, 90)
    await expect(args.onAction).not.toHaveBeenCalled()

    drag(-120)
    await expect(args.onAction).toHaveBeenLastCalledWith("next")
    await expect(await view.findByText("3 of 3 pending")).toBeVisible()
    drag(-120)
    await expect(args.onAction).toHaveBeenCalledTimes(1)

    drag(120)
    await expect(args.onAction).toHaveBeenLastCalledWith("previous")
    await expect(await view.findByText("2 of 3 pending")).toBeVisible()
    sheet().focus()
  },
}

/* Dismiss tells the app and closes the sheet, even when the app does not control `open`. */
export const Dismissed: Story = {
  name: "Expired and dismissed (the sheet closes)",
  args: { status: "expired" },
  play: async ({ args }) => {
    const view = within(await waitFor(sheet))
    await userEvent.click(view.getByRole("button", { name: "Dismiss" }))
    await expect(args.onAction).toHaveBeenLastCalledWith("dismiss")
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)
    await waitFor(
      () => expect(within(document.body).queryByRole("dialog")).toBeNull(),
      { timeout: 3000 },
    )
  },
}

/* Too big a change for the phone: the summary stays, the hint explains and the request opens on the computer. */
export const NeedsDesktop: Story = {
  name: "Needs the computer",
  args: {
    status: "needs-desktop",
    requestedAt: new Date(NOW.getTime() - 5 * 60_000),
    summary:
      "Paid media wants to change the audiences of 3 ad sets and pause 12 ads in the Holiday 2026 campaign.",
    details: undefined,
    biometricHint: undefined,
  },
  play: async ({ args }) => {
    const view = within(await waitFor(sheet))
    await expect(sheet()).toHaveAccessibleName("Paid media")
    await expect(view.getByText(/change the audiences/)).toBeVisible()
    await expect(
      view.getByText("Better reviewed on the computer"),
    ).toBeVisible()
    await expect(
      view.getByText(/the next time you sign in on the computer/),
    ).toBeVisible()
    await userEvent.click(
      view.getByRole("button", { name: "Open on the computer" }),
    )
    await expect(args.onAction).toHaveBeenLastCalledWith("open-desktop")
    await targetsAreTall()
    sheet().focus()
  },
}
