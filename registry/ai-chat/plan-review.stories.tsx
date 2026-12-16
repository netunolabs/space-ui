import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconBrandMeta, IconListCheck } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import { ChatProse } from "./chat-prose"
import { Composer, type ComposerApi } from "./composer"
import { ComposerMenu } from "./composer-menu"
import {
  PlanReview,
  type PlanReviewProps,
  type PlanStatus,
} from "./plan-review"
import { SendButton } from "./send-button"
import { VoiceButton } from "./voice-recorder"
import { WorkRow } from "./work-row"

const plan = (
  <ChatProse>
    <p>
      <strong>Holiday 2026 campaign plan</strong>
    </p>
    <ol>
      <li>Repeat buyers audience: $500/day</li>
      <li>Buyer lookalike: $400/day</li>
      <li>Cart remarketing: $300/day</li>
    </ol>
    <p>
      Starts tomorrow, Fri, Dec 11, at 8:00 and runs until Dec 24. The ads use
      the Holiday Kit carousel and the launch Reel.
    </p>
  </ChatProse>
)

/* The request record comes from another batch: it goes in through `resolution`. */
const approvedRecord = (
  <>
    <WorkRow
      icon={IconListCheck}
      verb="Plan approved by you: Holiday 2026 campaign"
    />
    <WorkRow
      icon={IconBrandMeta}
      status="running"
      verb="Creating 3 ad sets in Meta Ads"
    />
  </>
)

const longPlan = (
  <ChatProse>
    <p>
      <strong>Holiday 2026 campaign plan, by week</strong>
    </p>
    <ol>
      <li>Repeat buyers audience: $500/day, Holiday Kit carousel</li>
      <li>Buyer lookalike: $400/day, launch Reel</li>
      <li>Cart remarketing: $300/day, shipping reminder</li>
      <li>Mon, Dec 14: swaps the creative with the lowest CTR</li>
      <li>Wed, Dec 16: adds $100/day to the ad set with the lowest CPA</li>
      <li>Fri, Dec 18: Stories with a countdown for shipping</li>
      <li>Sat, Dec 19: pauses anything above a $60 CPA</li>
      <li>Mon, Dec 21: last shipping day before the holidays</li>
      <li>Wed, Dec 23: remarketing only, with express delivery</li>
      <li>Thu, Dec 24: ends at 18:00 and sends the report</li>
    </ol>
    <p>
      The ads use the Holiday Kit carousel and the launch Reel. The total budget
      stays within $16,800 for the period.
    </p>
  </ChatProse>
)

const meta = {
  title: "AI Chat/Requests/Plan review",
  component: PlanReview,
  tags: ["autodocs"],
  args: {
    summary: "Holiday 2026 campaign, 3 ad sets",
    planLabel: "Campaign plan",
    impact: "Will create 3 ad sets in Meta Ads and use up to $1,200/day",
    children: plan,
    onApprove: fn(),
    onAdjust: fn(),
    onRetry: fn(),
    onOpenChange: fn(),
  },
  argTypes: {
    status: {
      control: "select",
      options: ["pending", "resolving", "adjusting", "approved", "error"],
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))] p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof PlanReview>

export default meta
type Story = StoryObj<typeof meta>

export const Open: Story = {
  name: "Open",
  play: async ({ canvas, args }) => {
    const region = canvas.getByRole("region", { name: "Campaign plan" })
    canvas.getByRole("button", { name: "Hide details" }).focus()
    await userEvent.tab()
    await expect(region).toHaveFocus()
    await expect(canvas.getByText(/Will create 3 ad sets/)).toBeVisible()
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: "Adjust the plan" }),
    ).toHaveFocus()
    await userEvent.click(canvas.getByRole("button", { name: "Approve plan" }))
    await expect(args.onApprove).toHaveBeenCalledOnce()
  },
}

export const Collapsed: Story = {
  name: "Collapsed",
  args: { defaultOpen: false },
  play: async ({ canvas, args }) => {
    const toggle = canvas.getByRole("button", {
      name: /Plan to approve/,
      expanded: false,
    })
    await expect(toggle).toHaveTextContent(
      "Plan to approve · Holiday 2026 campaign, 3 ad sets",
    )
    await expect(
      canvas.queryByRole("region", { name: "Campaign plan" }),
    ).not.toBeInTheDocument()
    toggle.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true)
    await expect(
      canvas.getByRole("region", { name: "Campaign plan" }),
    ).toBeVisible()
    await userEvent.keyboard("{Escape}")
    await expect(toggle).toHaveAttribute("aria-expanded", "false")

    await userEvent.click(toggle)
    await userEvent.click(
      canvas.getByRole("button", { name: "Adjust the plan" }),
    )
    await expect(args.onAdjust).toHaveBeenCalledOnce()
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(
      canvas.getByRole("button", { name: "Show details" }),
    ).toHaveFocus()
    canvas.getByRole("button", { name: "Show details" }).blur()
  },
}

export const Resolving: Story = {
  name: "Resolving",
  args: { status: "resolving" },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("region", { name: "Plan to approve" }),
    ).toHaveAttribute("aria-busy", "true")
    const approve = canvas.getByRole("button", { name: "Approve plan" })
    await expect(approve).toHaveAttribute("data-busy")
    await expect(approve).toHaveAttribute("aria-disabled", "true")
    await expect(
      canvas.getByRole("button", { name: "Adjust the plan" }),
    ).toHaveAttribute("aria-disabled", "true")
    approve.focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onApprove).not.toHaveBeenCalled()
  },
}

/* The real conversation: the app changes the status when the answer comes back. */
function ApproveFlow(args: PlanReviewProps) {
  const [status, setStatus] = React.useState<PlanStatus>("pending")
  return (
    <PlanReview
      {...args}
      status={status}
      resolution={approvedRecord}
      announcement={
        status === "approved"
          ? "Plan approved. Paid media started creating the ad sets."
          : undefined
      }
      onApprove={() => {
        args.onApprove?.()
        setStatus("resolving")
        window.setTimeout(() => setStatus("approved"), 300)
      }}
    />
  )
}

export const Approved: Story = {
  name: "Approved",
  render: (args) => <ApproveFlow {...args} />,
  play: async ({ canvas, canvasElement, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Approve plan" }))
    await expect(args.onApprove).toHaveBeenCalledOnce()
    const record = await waitFor(() => {
      const node = canvasElement.querySelector<HTMLElement>(
        "[data-status=approved]",
      )
      if (!node) throw new Error("still resolving")
      return node
    })
    await expect(record).toHaveFocus()
    await expect(
      canvas.getByText("Plan approved by you: Holiday 2026 campaign"),
    ).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=request-live]"),
    ).toHaveTextContent(
      "Plan approved. Paid media started creating the ad sets.",
    )
  },
}

function AdjustFlow(args: PlanReviewProps) {
  const [status, setStatus] = React.useState<PlanStatus>("pending")
  const [draft, setDraft] = React.useState("")
  const composer = React.useRef<ComposerApi>(null)
  return (
    <div className="flex flex-col gap-2">
      <PlanReview
        {...args}
        status={status}
        announcement={
          status === "adjusting"
            ? "Write what to change in the plan in the message field."
            : undefined
        }
        onAdjust={() => {
          args.onAdjust?.()
          setStatus("adjusting")
          setDraft("Change in the plan: ")
          composer.current?.focus()
        }}
      />
      <Composer
        label="Message to Paid media"
        placeholder="Ask Paid media for something…"
        value={draft}
        onValueChange={setDraft}
        apiRef={composer}
        start={<ComposerMenu />}
        end={
          <>
            <VoiceButton />
            <SendButton
              hasDraft={draft.trim() !== ""}
              onSend={() => setDraft("")}
            />
          </>
        }
      />
    </div>
  )
}

export const Adjusting: Story = {
  name: "Asking for a change",
  render: (args) => <AdjustFlow {...args} />,
  play: async ({ canvas, canvasElement, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Adjust the plan" }),
    )
    await expect(args.onAdjust).toHaveBeenCalledOnce()
    await expect(
      canvasElement.querySelector("[data-slot=request-live]"),
    ).toHaveTextContent(
      "Write what to change in the plan in the message field.",
    )
    const toggle = canvas.getByRole("button", { name: /Plan to approve/ })
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(toggle).toHaveTextContent(
      "Plan to approve · waiting for your change",
    )
    const composer = canvas.getByRole("textbox", {
      name: "Message to Paid media",
    })
    await expect(composer).toHaveFocus()
    await userEvent.type(
      composer,
      "swap the cart remarketing for people who liked the Holiday Kit Reel",
    )
    await expect(composer).toHaveValue(
      "Change in the plan: swap the cart remarketing for people who liked the Holiday Kit Reel",
    )
    await expect(args.onApprove).not.toHaveBeenCalled()
  },
}

export const SendError: Story = {
  name: "Error while sending",
  args: { status: "error" },
  play: async ({ canvas, args }) => {
    const toggle = canvas.getByRole("button", {
      name: /Plan to approve/,
      expanded: true,
    })
    await expect(toggle).toHaveAccessibleDescription(
      "The answer to the plan couldn't be sent.",
    )
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }))
    await expect(args.onRetry).toHaveBeenCalledOnce()
    await expect(args.onApprove).not.toHaveBeenCalled()
  },
}

/* An empty `error` (false, null) from the app is not a failure: the yes still approves the plan. */
export const EmptyError: Story = {
  name: "No error (empty error)",
  args: { error: false },
  play: async ({ canvas, args }) => {
    await expect(canvas.queryByRole("button", { name: "Try again" })).toBeNull()
    await userEvent.click(canvas.getByRole("button", { name: "Approve plan" }))
    await expect(args.onApprove).toHaveBeenCalledOnce()
    await expect(args.onRetry).not.toHaveBeenCalled()
  },
}

/* Long plan: the area stops at 288px and scrolls; the list numbers stay in the faint tone, with fixed-width digits. */
export const LongPlan: Story = {
  name: "Long plan (scrolls)",
  args: { children: longPlan },
  play: async ({ canvas, canvasElement }) => {
    const region = canvas.getByRole("region", { name: "Campaign plan" })
    await expect(region.clientHeight).toBeLessThanOrEqual(288)
    await expect(region.scrollHeight).toBeGreaterThan(region.clientHeight)
    region.scrollTop = region.scrollHeight
    await waitFor(() => expect(region.scrollTop).toBeGreaterThan(0))
    region.scrollTop = 0

    const probe = document.createElement("span")
    probe.className = "text-faint-foreground"
    canvasElement.append(probe)
    const faint = getComputedStyle(probe).color
    probe.remove()
    const marker = getComputedStyle(
      region.querySelector("ol > li") as Element,
      "::marker",
    )
    await expect(marker.color).toBe(faint)
    await expect(marker.fontVariantNumeric).toBe("tabular-nums")
  },
}

/* A request that comes back with the conversation passes `announce={false}` and is not read again. */
export const Restored: Story = {
  name: "Restored with the conversation",
  args: { announce: false },
  play: async ({ canvas }) => {
    const banner = canvas.getByRole("region", { name: "Plan to approve" })
    await new Promise((resolve) => window.setTimeout(resolve, 400))
    await expect(
      banner.querySelector("[data-slot=request-banner-announcer]")?.textContent,
    ).toBe("")
  },
}
