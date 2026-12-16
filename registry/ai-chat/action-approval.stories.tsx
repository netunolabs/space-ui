import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrandInstagram,
  IconCircleCheck,
  IconLink,
  IconLock,
  IconPhoto,
  IconUserShare,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, spyOn, userEvent, waitFor, within } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import {
  ActionApproval,
  type ActionApprovalProps,
  type ApprovalChoice,
  ApprovalFacts,
  ApprovalPost,
  type ApprovalStatus,
} from "./action-approval"
import { WorkRow } from "./work-row"

const NOW = "2026-12-10T14:32:00-03:00"

/* The screenshot comes after the play: it waits for the layer to finish entering. */
const settle = (node: HTMLElement) =>
  waitFor(() => {
    expect(node).not.toHaveAttribute("data-starting-style")
    expect(node.getAnimations()).toHaveLength(0)
  })

const post = (
  <ApprovalPost
    images={[sampleImages[0], sampleImages[2], sampleImages[3]]}
    icon={IconBrandInstagram}
    meta="@lumicosmetics · Carousel with 3 images"
    caption="Treat the ones you love to the Lumi Holiday Kit: serum, moisturizer and face mask in an exclusive pouch. #LumiHolidayKit #HolidayGift"
    previewHref="#post-preview"
  />
)

const meta = {
  title: "AI Chat/Requests/Action approval",
  component: ActionApproval,
  tags: ["autodocs"],
  args: {
    summary: "Publish to Instagram @lumicosmetics",
    title: "Publish to Instagram @lumicosmetics now",
    audience: "Visible to 12.4K followers",
    approveLabel: "Publish 1 post",
    denyLabel: "Don't publish",
    reasonPrompt: "Don't publish. Want to tell the Community manager why?",
    reasonPlaceholder: "For example: I'd rather publish after tomorrow's Reel",
    children: post,
    onApprove: fn(),
    onSchedule: fn(),
    onDeny: fn(),
    onDelegate: fn(),
    onRemind: fn(),
    onCancelRequest: fn(),
    onDismiss: fn(),
    onRetry: fn(),
  },
  argTypes: {
    status: {
      control: "select",
      options: [
        "pending",
        "resolving",
        "waiting",
        "approved",
        "declined",
        "expired",
        "error",
      ],
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))] p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ActionApproval>

export default meta
type Story = StoryObj<typeof meta>

const delegates = [
  { id: "ana", label: "Ana Ribeiro, from your team", icon: IconUserShare },
  { id: "client", label: "Client, by link", icon: IconLink },
]

/* What stays in the conversation: the request record and the receipt come in through `resolution`. */
const approvedRecord = (
  <>
    <WorkRow icon={IconLock} verb="Approved by you: publish to Instagram" />
    <WorkRow
      icon={IconCircleCheck}
      iconTone="success"
      tone="strong"
      verb="Published to Instagram at 14:33"
    />
  </>
)

const declinedRecord = (reason?: string) => (
  <>
    <WorkRow icon={IconLock} verb="Declined: publish to Instagram" />
    {reason && (
      <p className="mr-2 mb-1 ml-[30px] border-l-2 border-border pl-2.5 text-[13px] leading-[18px] text-muted-foreground">
        {reason}
      </p>
    )}
  </>
)

/* The real conversation: the app changes the status when the answer comes back. */
function Flow(args: ActionApprovalProps) {
  const [status, setStatus] = React.useState<ApprovalStatus>("pending")
  const [choice, setChoice] = React.useState<ApprovalChoice>()
  const [reason, setReason] = React.useState<string>()
  const answer = (next: ApprovalChoice, done: ApprovalStatus) => {
    setChoice(next)
    setStatus("resolving")
    window.setTimeout(() => setStatus(done), 300)
  }
  return (
    <ActionApproval
      {...args}
      status={status}
      choice={choice}
      onApprove={() => {
        args.onApprove?.()
        answer("approve", "approved")
      }}
      onDeny={(text) => {
        args.onDeny?.(text)
        setReason(text)
        answer("deny", "declined")
      }}
      resolution={
        status === "approved" ? approvedRecord : declinedRecord(reason)
      }
      announcement={
        {
          approved: "Approved. The post was published to Instagram.",
          declined: "Declined. Nothing was published.",
        }[status as "approved" | "declined"]
      }
    />
  )
}

/* Tab starts at the preview; the ⋯ asks someone else, and Esc closes only the menu. */
export const WaitingForYou: Story = {
  name: "Waiting for you",
  args: { delegates },
  play: async ({ canvas, args }) => {
    const banner = canvas.getByRole("region", { name: "Approval needed" })
    await expect(banner).toHaveAttribute("data-open")
    banner.tabIndex = -1
    banner.focus()
    await userEvent.keyboard("aps{Enter}y")
    banner.removeAttribute("tabindex")
    canvas.getByRole("button", { name: "Hide details" }).focus()
    await userEvent.keyboard("aps")
    await expect(args.onApprove).not.toHaveBeenCalled()
    await expect(args.onSchedule).not.toHaveBeenCalled()
    await expect(args.onDeny).not.toHaveBeenCalled()
    await expect(banner).toHaveAttribute("data-open")
    await userEvent.tab()
    await expect(
      canvas.getByRole("link", { name: "View preview" }),
    ).toHaveFocus()
    await expect(
      canvas.getByRole("img", { name: sampleImages[0].alt }),
    ).toBeVisible()

    await userEvent.click(canvas.getByRole("button", { name: "More options" }))
    const page = within(document.body)
    const menu = await page.findByRole("menu")
    await waitFor(() =>
      expect(within(menu).getByText("Ask for approval from…")).toBeVisible(),
    )
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(page.queryByRole("menu")).toBeNull())
    await expect(banner).toHaveAttribute("data-open")

    await userEvent.click(canvas.getByRole("button", { name: "More options" }))
    await userEvent.click(
      await page.findByRole("menuitem", {
        name: "Ana Ribeiro, from your team",
      }),
    )
    await expect(args.onDelegate).toHaveBeenCalledWith("ana")

    await userEvent.click(canvas.getByRole("button", { name: "Schedule" }))
    await expect(args.onSchedule).toHaveBeenCalledOnce()
    await userEvent.click(
      canvas.getByRole("button", { name: "Publish 1 post" }),
    )
    await expect(args.onApprove).toHaveBeenCalledOnce()
  },
}

const comment = (user: string, when: string, text: string, reply: string) => (
  <div className="grid gap-1 border-t border-border-subtle px-3 py-2.5 text-[13px] leading-[18px] first:border-t-0">
    <p className="text-foreground">
      {user} <span className="text-faint-foreground">· {when}</span>
    </p>
    <p className="text-muted-foreground">{text}</p>
    <p className="border-l-2 border-uranus pl-2.5 text-foreground">{reply}</p>
  </div>
)

/* Low risk: the person can stop being asked in this conversation. */
export const LowRisk: Story = {
  name: "Low risk, with don't ask again",
  args: {
    summary: "Reply to 4 comments on Instagram",
    title: "Reply to 4 comments on Instagram",
    audience:
      "Visible to anyone who opens the comments of the Holiday Kit post",
    approveLabel: "Reply to 4 comments",
    denyLabel: "Don't reply",
    extraAction: { label: "Review one by one", onClick: fn() },
    onSchedule: undefined,
    dontAskAgain: {
      label: "Don't ask again for replies to comments in this conversation",
      onCheckedChange: fn(),
    },
    children: (
      <>
        {comment(
          "@carol.lima",
          "20 min ago",
          "How much is the kit? Does it come with the pouch?",
          "Hi, Carol! The Holiday Kit is $189.90 and already comes with the pouch. The link is in the bio.",
        )}
        {comment(
          "@john.peter",
          "34 min ago",
          "Do you test on animals?",
          "Hi, John! We don't test on animals, and all Lumi products are vegan.",
        )}
        <p className="border-t border-border-subtle px-3 py-2 text-[13px] text-muted-foreground">
          and 2 more replies
        </p>
      </>
    ),
  },
  play: async ({ canvas, args }) => {
    const box = canvas.getByRole("checkbox", { name: /Don't ask again/ })
    await userEvent.click(canvas.getByText(/Don't ask again/))
    await expect(box).toHaveAttribute("aria-checked", "true")
    await expect(box).toHaveAttribute("data-variant", "neutral")
    await expect(args.dontAskAgain?.onCheckedChange).toHaveBeenCalledWith(true)
    await userEvent.click(
      canvas.getByRole("button", { name: "Review one by one" }),
    )
    await expect(args.extraAction?.onClick).toHaveBeenCalledOnce()
  },
}

/* Ana is the one who approves: reminding her swaps the button and can't be done twice. */
export const WaitingForSomeone: Story = {
  name: "Waiting for someone else",
  args: {
    status: "waiting",
    audience: "Request sent to Ana Ribeiro. You get a notice when she answers.",
    waitingFor: {
      name: "Ana Ribeiro",
      sentAt: "2026-12-10T12:32:00-03:00",
      now: NOW,
    },
    children: undefined,
  },
  render: function Render(args) {
    const [reminded, setReminded] = React.useState(false)
    return (
      <ActionApproval
        {...args}
        reminded={reminded}
        onRemind={() => {
          args.onRemind?.()
          setReminded(true)
        }}
      />
    )
  },
  play: async ({ canvas, canvasElement, args }) => {
    const toggle = canvas.getByRole("button", { name: /Waiting for Ana/ })
    await expect(toggle).toHaveTextContent("Waiting for Ana · sent 2 h ago")
    await expect(
      canvas.getByRole("region", { name: "Waiting for Ana" }),
    ).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Remind" }))
    await expect(args.onRemind).toHaveBeenCalledOnce()
    const sent = canvas.getByRole("button", { name: "Reminder sent" })
    await expect(sent).toHaveAttribute("aria-disabled", "true")
    await expect(
      canvasElement.querySelector("[data-slot=request-live]"),
    ).toHaveTextContent("Reminder sent to Ana.")
    await userEvent.click(
      canvas.getByRole("button", { name: "Cancel request" }),
    )
    await expect(args.onCancelRequest).toHaveBeenCalledOnce()
  },
}

/* Asking someone else and canceling the request swap the buttons: the focus goes to the header, which names the new step. */
export const StepKeepsFocus: Story = {
  name: "Changing steps moves the focus to the header",
  args: { delegates, children: undefined },
  render: function Render(args) {
    const [status, setStatus] = React.useState<ApprovalStatus>("pending")
    return (
      <ActionApproval
        {...args}
        status={status}
        waitingFor={{ name: "Ana Ribeiro", sentAt: NOW, now: NOW }}
        onDelegate={() => setStatus("waiting")}
        onCancelRequest={() => setStatus("pending")}
      />
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "More options" }))
    const page = within(document.body)
    await userEvent.click(
      await page.findByRole("menuitem", {
        name: "Ana Ribeiro, from your team",
      }),
    )
    const waiting = await canvas.findByRole("button", {
      name: /Waiting for Ana/,
    })
    await waitFor(() => expect(waiting).toHaveFocus())

    canvas.getByRole("button", { name: "Cancel request" }).focus()
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Approval needed" }),
      ).toHaveFocus(),
    )
  },
}

/* The spinner stays on the chosen button; the others turn off, without moving the focus. */
export const Resolving: Story = {
  name: "Resolving",
  args: {
    status: "resolving",
    choice: "approve",
    delegates,
    children: undefined,
  },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("region", { name: "Approval needed" }),
    ).toHaveAttribute("aria-busy", "true")
    const publish = canvas.getByRole("button", { name: "Publish 1 post" })
    await expect(publish).toHaveAttribute("data-busy")
    await expect(publish.querySelector("[data-slot=spinner]")).not.toBeNull()
    for (const name of ["Don't publish", "Schedule", "Publish 1 post"])
      await expect(canvas.getByRole("button", { name })).toHaveAttribute(
        "aria-disabled",
        "true",
      )
    publish.focus()
    await userEvent.keyboard("{Enter}")
    await expect(publish).toHaveFocus()
    await expect(args.onApprove).not.toHaveBeenCalled()
  },
}

/* Approving swaps the banner for the record and the receipt, and screen readers hear the result. */
export const Approved: Story = {
  name: "Approved",
  args: { children: undefined },
  render: (args) => <Flow {...args} />,
  play: async ({ canvas, args }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Publish 1 post" }),
    )
    await expect(args.onApprove).toHaveBeenCalledOnce()
    await expect(
      canvas.getByRole("button", { name: "Publish 1 post" }),
    ).toHaveAttribute("data-busy")
    const receipt = await canvas.findByText("Published to Instagram at 14:33")
    await expect(receipt).toBeVisible()
    await expect(
      canvas.queryByRole("region", { name: "Approval needed" }),
    ).toBeNull()
    await waitFor(() =>
      expect(document.activeElement).toHaveAttribute("data-status", "approved"),
    )
    await expect(
      canvas
        .getByText("Approved. The post was published to Instagram.")
        .closest("[data-slot=request-live]"),
    ).toHaveAttribute("aria-live", "polite")
  },
}

const reasonPrompt = "Don't publish. Want to tell the Community manager why?"
const reasonText = "I'd rather publish after tomorrow's Reel, at 18:00."

/* The reason field is named by the question and keeps the focus; Alt+A inside it doesn't jump to the banner. */
export const WritingReason: Story = {
  name: "Declined: writing the reason",
  render: (args) => <Flow {...args} />,
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Don't publish" }))
    const field = canvas.getByRole("textbox", { name: reasonPrompt })
    await waitFor(() => expect(field).toHaveFocus())
    await expect(field).toHaveAccessibleDescription("Optional")
    await userEvent.keyboard("{Alt>}a{/Alt}")
    await expect(field).toHaveFocus()
    await userEvent.clear(field)
    await userEvent.type(field, reasonText)
    await expect(args.onDeny).not.toHaveBeenCalled()
  },
}

/* Declining opens the reason, with the focus on the field; the reason goes to the agent and is quoted in the record. */
export const DeclinedWithNote: Story = {
  name: "Declined with a note",
  render: (args) => <Flow {...args} />,
  play: async ({ canvas, args }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Don't publish" }))
    const field = canvas.getByRole("textbox", { name: reasonPrompt })
    await waitFor(() => expect(field).toHaveFocus())
    await userEvent.type(field, reasonText)
    await userEvent.click(canvas.getByRole("button", { name: "Send reason" }))
    await expect(args.onDeny).toHaveBeenCalledWith(reasonText)
    await expect(
      canvas.getByRole("button", { name: "Send reason" }),
    ).toHaveAttribute("data-busy")
    await expect(
      canvas.getByRole("button", { name: "Skip" }),
    ).not.toHaveAttribute("data-busy")
    await expect(
      await canvas.findByText("Declined: publish to Instagram"),
    ).toBeVisible()
    await expect(canvas.getByText(reasonText)).toBeVisible()
    await expect(
      canvas
        .getByText("Declined. Nothing was published.")
        .closest("[data-slot=request-live]"),
    ).toHaveAttribute("aria-live", "polite")
  },
}

/* The request changes from outside (expires, goes back to pending) with the reason open: the card follows the new status. */
export const ReasonThenExpired: Story = {
  name: "Expires while writing the reason",
  render: function Render(args) {
    const [status, setStatus] = React.useState<ApprovalStatus>("pending")
    return (
      <div className="grid gap-3">
        <ActionApproval {...args} status={status} />
        <div className="flex gap-2">
          <button type="button" onClick={() => setStatus("expired")}>
            Expire the request
          </button>
          <button type="button" onClick={() => setStatus("pending")}>
            Reopen the request
          </button>
        </div>
      </div>
    )
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Don't publish" }))
    await expect(
      canvas.getByRole("textbox", { name: reasonPrompt }),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Expire the request" }),
    )
    await expect(canvas.queryByRole("textbox")).toBeNull()
    await expect(
      canvas.getByRole("button", { name: "Pick another time" }),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Reopen the request" }),
    )
    await expect(canvas.queryByRole("textbox")).toBeNull()
    await expect(
      canvas.getByRole("button", { name: "Publish 1 post" }),
    ).toBeVisible()
  },
}

/* View preview scrolls the conversation to the preview block and focuses it, without touching the page URL. */
export const PreviewJump: Story = {
  name: "View preview goes to the block",
  render: (args) => (
    <div className="h-[420px] overflow-auto">
      <ActionApproval {...args} />
      <div className="h-[640px]" />
      <div
        id="post-preview"
        className="rounded-xl border border-border p-3 text-sm text-foreground"
      >
        Preview of the Holiday Kit carousel
      </div>
      <div className="h-[200px]" />
    </div>
  ),
  play: async ({ canvas }) => {
    const target = canvas.getByText("Preview of the Holiday Kit carousel")
    const scroller = target.parentElement as HTMLElement
    await expect(scroller.scrollTop).toBe(0)
    const hash = window.location.hash
    await userEvent.click(canvas.getByRole("link", { name: "View preview" }))
    await waitFor(() => {
      const box = target.getBoundingClientRect()
      const view = scroller.getBoundingClientRect()
      expect(box.top).toBeGreaterThanOrEqual(view.top)
      expect(box.bottom).toBeLessThanOrEqual(view.bottom)
    })
    await expect(target).toHaveFocus()
    await expect(window.location.hash).toBe(hash)
    target.blur()
  },
}

/* A lone `%` in the id is not a valid escape: the link still finds the block, and the tabindex goes away on blur. */
export const PreviewJumpPercent: Story = {
  name: "View preview with % in the block id",
  args: {
    children: (
      <ApprovalPost
        images={[sampleImages[0]]}
        icon={IconBrandInstagram}
        meta="@lumicosmetics · Single post"
        caption="Holiday Kit with 50% off the second one. #LumiHolidayKit"
        previewHref="#holiday-kit-50%"
      />
    ),
  },
  render: (args) => (
    <div className="grid gap-3">
      <ActionApproval {...args} />
      <div
        id="holiday-kit-50%"
        className="rounded-xl border border-border p-3 text-sm text-foreground"
      >
        Preview of the 50% post
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    const target = canvas.getByText("Preview of the 50% post")
    const hash = window.location.hash
    await userEvent.click(canvas.getByRole("link", { name: "View preview" }))
    await expect(target).toHaveFocus()
    await expect(window.location.hash).toBe(hash)
    target.blur()
    await expect(target).not.toHaveAttribute("tabindex")
  },
}

/* Expired: nothing went out, and another time can be picked. */
export const Expired: Story = {
  name: "Expired",
  args: {
    status: "expired",
    summary: "Publish to Instagram at 12:00",
    title: "Publish to Instagram @lumicosmetics at 12:00",
    audience: "The time passed without an answer, so nothing was published.",
    children: undefined,
  },
  play: async ({ canvas, args }) => {
    await expect(
      canvas.getByRole("region", { name: "Approval expired" }),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Pick another time" }),
    )
    await expect(args.onSchedule).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "Dismiss" }))
    await expect(args.onDismiss).toHaveBeenCalledOnce()
  },
}

/* The error stays in the banner box, tied to the header, and the yes becomes "Try again". */
export const ApplyError: Story = {
  name: "Error while applying",
  args: {
    status: "error",
    summary: "Pause Broad reach",
    title: "Pause the Broad reach campaign on Meta Ads now",
    audience: "The ads stop showing. You can resume whenever you want.",
    approveLabel: "Pause campaign",
    denyLabel: "Don't pause",
    error:
      "Meta Ads didn't respond and nothing was paused. Try again in a few minutes.",
    children: (
      <ApprovalFacts
        items={[
          { label: "Campaign", value: "Broad reach · Holiday 2026" },
          { label: "Spent today", value: "$412.30 of $600.00" },
          { label: "Updated", value: "today, 14:20" },
        ]}
      />
    ),
  },
  play: async ({ canvas, args }) => {
    const error = canvas.getByText(/Meta Ads didn't respond/)
    await expect(error.parentElement).toHaveAttribute("aria-live", "polite")
    const toggle = canvas.getByRole("button", { name: "Approval needed" })
    await expect(toggle).toHaveAttribute("aria-describedby", error.id)
    await expect(canvas.queryByRole("button", { name: "Schedule" })).toBeNull()
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }))
    await expect(args.onRetry).toHaveBeenCalledOnce()
  },
}

/* An empty `error` (null, false) from the app is not a failure: the yes and Schedule stay in place. */
export const EmptyError: Story = {
  name: "No error (empty error)",
  args: { error: null, children: undefined },
  play: async ({ canvas, args }) => {
    await expect(canvas.queryByRole("button", { name: "Try again" })).toBeNull()
    await expect(canvas.getByRole("button", { name: "Schedule" })).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Publish 1 post" }),
    )
    await expect(args.onApprove).toHaveBeenCalledOnce()
    await expect(args.onRetry).not.toHaveBeenCalled()
  },
}

/* Above a certain amount, the yes opens a confirmation that repeats the change; only confirming answers. */
export const Confirmation: Story = {
  name: "Confirmation above the limit",
  args: {
    summary: "Change the Holiday Kit image",
    title: "Change the image of the 12 Holiday Kit ads",
    audience: "The ads go back to Meta Ads review",
    approveLabel: "Change in 12 ads",
    denyLabel: "Don't change",
    onSchedule: undefined,
    extraAction: { label: "View ads", icon: IconPhoto, onClick: fn() },
    children: undefined,
    confirmation: {
      title: "Change the image in 12 ads?",
      description: "This changes 12 ads on Meta Ads, which go back to review.",
      confirmLabel: "Change image",
    },
  },
  play: async ({ canvas, args }) => {
    const approve = canvas.getByRole("button", {
      name: "Change in 12 ads",
    })
    const page = within(document.body)
    const findDialog = () =>
      page.findByRole("alertdialog", {
        name: "Change the image in 12 ads?",
      })
    await userEvent.click(approve)
    await userEvent.click(
      within(await findDialog()).getByRole("button", { name: "Back" }),
    )
    await waitFor(() => expect(page.queryByRole("alertdialog")).toBeNull())
    await expect(args.onApprove).not.toHaveBeenCalled()

    await userEvent.click(approve)
    await userEvent.click(
      within(await findDialog()).getByRole("button", { name: "Change image" }),
    )
    await waitFor(() => expect(args.onApprove).toHaveBeenCalledOnce())
    await waitFor(() => expect(page.queryByRole("alertdialog")).toBeNull())

    await userEvent.click(approve)
    await settle(await findDialog())
  },
}

const suggestions = [
  {
    date: "2026-12-11",
    time: "18:00",
    reason: "your most active audience",
    activity: 1,
  },
  {
    date: "2026-12-12",
    time: "10:00",
    reason: "good reach on weekends",
    activity: 0.78,
  },
  {
    date: "2026-12-13",
    time: "19:30",
    reason: "lots of saves at night",
    activity: 0.64,
  },
]

/* With the picker, "Schedule" opens the schedule-post popover; picking answers with the time. */
export const ScheduleFromRequest: Story = {
  name: "Schedule from the request",
  args: { schedulePicker: { now: NOW, suggestions } },
  play: async ({ canvas, args }) => {
    const trigger = canvas.getByRole("button", { name: "Schedule" })
    await userEvent.click(trigger)
    const page = within(document.body)
    const dialog = await page.findByRole("dialog", {
      name: "Schedule post",
    })
    await userEvent.click(within(dialog).getAllByRole("radio")[0])
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Schedule" }),
    )
    await expect(args.onSchedule).toHaveBeenCalledWith({
      date: "2026-12-11",
      time: "18:00",
    })
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    await settle(await page.findByRole("dialog", { name: "Schedule post" }))
  },
}

/* The ⋯ opens "Ask for approval from…", with the team and the client by link. */
export const DelegateMenuOpen: Story = {
  name: "Ask someone else for approval",
  args: { delegates },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "More options" }))
    const menu = await within(document.body).findByRole("menu")
    await settle(menu)
    await expect(
      within(menu).getByRole("menuitem", { name: "Client, by link" }),
    ).toBeVisible()
  },
}

/* When a conversation opens with requests already answered, the record stays in place and doesn't pull the focus. */
export const AlreadyApproved: Story = {
  name: "Approved, on opening the conversation",
  args: {
    status: "approved",
    resolution: approvedRecord,
    children: undefined,
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByText("Published to Instagram at 14:33"),
    ).toBeVisible()
    const record = canvasElement.querySelector("[data-status=approved]")
    await new Promise((done) => window.setTimeout(done, 100))
    await expect(record).not.toHaveFocus()
  },
}

/* On a phone, the buttons on the right wrap together and the primary stays on the right; the post shows 1 image. */
export const Phone: Story = {
  name: "On a phone (360px)",
  args: { delegates },
  render: (args) => (
    <div className="w-[296px]">
      <ActionApproval {...args} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const banner = canvas.getByRole("region", { name: "Approval needed" })
    await expect(banner.scrollWidth).toBeLessThanOrEqual(banner.clientWidth)
    const publish = canvas.getByRole("button", { name: "Publish 1 post" })
    const footer = publish.closest(
      "[data-slot=chat-card-footer]",
    ) as HTMLElement
    const edge = (node: Element) => node.getBoundingClientRect().right
    await expect(Math.abs(edge(publish) - edge(footer))).toBeLessThan(1)
    await expect(
      canvas.getByRole("img", { name: sampleImages[0].alt }),
    ).toBeVisible()
    await expect(
      canvasElement.querySelector(`img[alt="${sampleImages[2].alt}"]`),
    ).not.toBeVisible()
  },
}

let consoleError: ReturnType<typeof spyOn> | undefined

/* The carousel can repeat an image: each thumbnail is its own, with no repeated key for React. */
export const RepeatedImage: Story = {
  name: "Carousel with a repeated image",
  args: {
    children: (
      <ApprovalPost
        images={[sampleImages[0], sampleImages[0], sampleImages[3]]}
        icon={IconBrandInstagram}
        meta="@lumicosmetics · Carousel with 3 images"
        caption="The cover comes back at the end of the carousel. #LumiHolidayKit"
      />
    ),
  },
  beforeEach: () => {
    consoleError = spyOn(console, "error")
    return () => consoleError?.mockRestore()
  },
  play: async ({ canvasElement }) => {
    const thumbs = canvasElement.querySelectorAll(
      "[data-slot=approval-post] img",
    )
    await expect(thumbs).toHaveLength(3)
    const repeated = (consoleError?.mock.calls ?? []).filter(([message]) =>
      String(message).includes("same key"),
    )
    await expect(repeated).toHaveLength(0)
  },
}

/* A request that comes back with the conversation passes `announce={false}` and is not read again. */
export const Restored: Story = {
  name: "Restored with the conversation",
  args: { announce: false },
  play: async ({ canvas }) => {
    const banner = canvas.getByRole("region", { name: "Approval needed" })
    await new Promise((resolve) => window.setTimeout(resolve, 400))
    await expect(
      banner.querySelector("[data-slot=request-banner-announcer]")?.textContent,
    ).toBe("")
  },
}
