import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconCalendarTime,
  IconChartBar,
  IconClock,
  IconExternalLink,
  IconListCheck,
  IconPencil,
  IconPhoto,
} from "@tabler/icons-react"
import { cn } from "cn"
import { expect, fn, userEvent } from "storybook/test"

import { Button } from "@/components/ui/button"

import { Spinner, SweepBar } from "./activity-motion"
import {
  ChatCard,
  ChatCardActions,
  ChatCardBody,
  ChatCardFooter,
  ChatCardHeader,
  ChatCardMeta,
  ChatCardTitle,
} from "./chat-card"
import {
  formatCompact,
  formatCurrency,
  formatDateRange,
  formatPercent,
} from "./chat-format"
import { ChatTime } from "./chat-time"
import { CopyAction, IconAction } from "./icon-action"
import { IconBox } from "./icon-box"
import { PersonAvatar } from "./person-avatar"
import { StatusLabel } from "./status-label"

const meta = {
  title: "AI Chat/Base/Card",
  component: ChatCard,
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "raised", "attention"],
    },
  },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ChatCard>

export default meta
type Story = StoryObj<typeof meta>

const UPDATED = new Date("2026-12-10T14:32:00-03:00")
const WEEK = formatDateRange("2026-12-03", "2026-12-09", { now: UPDATED })

const metrics = [
  { label: "Reach", value: formatCompact(48_200) },
  { label: "Spend", value: formatCurrency(1234.56) },
  { label: "CTR", value: formatPercent(2.4) },
]

/* The block inside the conversation: header, body and footer with the actions on the right. */
export const Default: Story = {
  name: "In the conversation",
  render: (args) => (
    <ChatCard {...args}>
      <ChatCardHeader icon={IconChartBar}>
        <ChatCardTitle>Holiday Kit performance</ChatCardTitle>
        <ChatCardMeta>Meta Ads · {WEEK}</ChatCardMeta>
        <ChatCardActions>
          <CopyAction
            size="xs"
            label="Copy numbers"
            text="Reach 48.2K · Spend $1,234.56 · CTR 2.4%"
            announcement="Numbers copied"
          />
          <IconAction
            size="xs"
            label="Open in Meta Ads"
            icon={IconExternalLink}
          />
        </ChatCardActions>
      </ChatCardHeader>
      <ChatCardBody>
        <dl className="grid grid-cols-3 gap-3">
          {metrics.map((metric) => (
            <div key={metric.label}>
              <dt className="text-xs text-muted-foreground">{metric.label}</dt>
              <dd className="text-base font-medium tabular-nums">
                {metric.value}
              </dd>
            </div>
          ))}
        </dl>
      </ChatCardBody>
      <ChatCardFooter>
        <span>
          Updated at <ChatTime date={UPDATED} className="text-inherit" />
        </span>
        <ChatCardActions>
          <Button size="xs" variant="ghost">
            View by ad
          </Button>
        </ChatCardActions>
      </ChatCardFooter>
    </ChatCard>
  ),
  play: async ({ canvas, canvasElement }) => {
    const card = canvasElement.querySelector("[data-slot=chat-card]")
    await expect(card).toHaveAttribute("data-variant", "default")
    await expect(
      canvas.getByRole("button", { name: "Copy numbers" }),
    ).toBeVisible()
    await expect(canvas.getByText("14:32")).toBeVisible()
    await expect(canvas.getByText("Meta Ads · Dec 3 – 9")).toBeVisible()
  },
}

/* Above the composer: the raised surface. */
export const Raised: Story = {
  name: "Above the composer",
  args: { variant: "raised" },
  render: (args) => (
    <ChatCard {...args}>
      <ChatCardHeader className="min-h-9 text-[13px]">
        <ChatCardTitle>In the background</ChatCardTitle>
        <ChatCardMeta>2 tasks</ChatCardMeta>
      </ChatCardHeader>
      <ChatCardBody className="grid gap-2 px-3 pt-2 pb-3 text-[13px]">
        <div className="flex items-center gap-2">
          <IconBox>
            <Spinner />
          </IconBox>
          <span className="min-w-0 flex-1 truncate">
            Generating 4 variations of the Holiday Kit creative
          </span>
          <span className="text-xs text-muted-foreground tabular-nums">
            2 of 4
          </span>
        </div>
        <SweepBar
          label="Generating 4 variations of the creative"
          className="ml-5.5"
        />
        <div className="flex items-center gap-2">
          <IconBox icon={IconCalendarTime} />
          <span className="min-w-0 flex-1 truncate">
            Schedule 6 posts for the week
          </span>
          <StatusLabel status="queued" />
        </div>
      </ChatCardBody>
    </ChatCard>
  ),
  play: async ({ canvas, canvasElement }) => {
    const card = canvasElement.querySelector("[data-slot=chat-card]")
    await expect(card).toHaveAttribute("data-variant", "raised")
    await expect(card).toHaveClass("bg-surface-raised")
    await expect(
      canvas.getByRole("progressbar", {
        name: "Generating 4 variations of the creative",
      }),
    ).toBeVisible()
    await expect(canvas.getByText("Queued")).toBeVisible()
  },
}

/* The prototype's raised button; the kit's Button doesn't have this variant yet. */
const raised =
  "border-0 bg-control shadow-control hover:bg-control hover:shadow-control-hover"

/* Asks for an action: neutral ring, only the dot with a halo marks the request. The buttons sit inside the body. */
export const Attention: Story = {
  name: "Asks for attention",
  args: { variant: "attention" },
  render: (args) => (
    <ChatCard {...args}>
      <ChatCardHeader>
        <ChatCardTitle>Approval needed</ChatCardTitle>
      </ChatCardHeader>
      <ChatCardBody>
        <p className="line-clamp-2 font-medium">
          Publish to Instagram @lumicosmetics now
        </p>
        <p className="mt-0.5 text-[13px] leading-[18px] text-muted-foreground">
          Visible to 12.4K followers
        </p>
        <ChatCardFooter variant="inline">
          <Button
            size="sm"
            variant="ghost"
            className="mr-auto px-2.5"
            onClick={fn()}
          >
            Don't publish
          </Button>
          <Button size="sm" variant="outline" className={cn(raised, "px-2.5")}>
            <IconCalendarTime aria-hidden="true" /> Schedule
          </Button>
          <Button size="sm" className="px-2.5">
            Publish 1 post
          </Button>
        </ChatCardFooter>
      </ChatCardBody>
    </ChatCard>
  ),
  play: async ({ canvas, canvasElement }) => {
    const card = canvasElement.querySelector<HTMLElement>(
      "[data-slot=chat-card]",
    )
    const probe = document.createElement("div")
    probe.className = "ring-1 ring-border"
    canvasElement.append(probe)
    await expect(getComputedStyle(card as HTMLElement).boxShadow).toBe(
      getComputedStyle(probe).boxShadow,
    )
    probe.remove()
    const dot = card?.querySelector("[data-slot=status-dot]")
    await expect(dot).toHaveAttribute("data-tone", "warning")
    await expect(dot).toHaveClass("ring-3")
    const body = card?.querySelector("[data-slot=chat-card-body]")
    const footer = body?.querySelector<HTMLElement>(
      "[data-slot=chat-card-footer]",
    )
    await expect(footer).toHaveAttribute("data-variant", "inline")
    await expect(getComputedStyle(footer as HTMLElement).borderTopWidth).toBe(
      "0px",
    )
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: "Don't publish" }),
    ).toHaveFocus()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* An error while applying: the dot turns red and the error box is announced. */
export const AttentionError: Story = {
  name: "Error while applying",
  args: { variant: "attention", attentionTone: "danger" },
  render: (args) => (
    <ChatCard {...args}>
      <ChatCardHeader>
        <ChatCardTitle>Approval needed</ChatCardTitle>
      </ChatCardHeader>
      <ChatCardBody>
        <p className="font-medium">Publish to Instagram @lumicosmetics now</p>
        <p className="mt-0.5 text-[13px] leading-[18px] text-muted-foreground">
          Visible to 12.4K followers
        </p>
        <ChatCardFooter variant="inline">
          <Button size="sm" variant="ghost" className="mr-auto px-2.5">
            Don't publish
          </Button>
          <Button size="sm" variant="outline" className={cn(raised, "px-2.5")}>
            <IconPhoto aria-hidden="true" /> Change image
          </Button>
          <Button size="sm" className="px-2.5">
            Try again
          </Button>
        </ChatCardFooter>
        <p
          aria-live="polite"
          className="mt-3 rounded-lg border border-status-danger/25 bg-status-danger/6 px-2.5 py-1.5 text-[13px] leading-[18px] text-status-danger-text"
        >
          Couldn't publish: Instagram rejected image 3, which is over 8 MB.
          Change the image or try again.
        </p>
      </ChatCardBody>
    </ChatCard>
  ),
  play: async ({ canvas, canvasElement }) => {
    const dot = canvasElement.querySelector("[data-slot=status-dot]")
    await expect(dot).toHaveAttribute("data-tone", "danger")
    await expect(canvas.getByText(/Couldn't publish/)).toHaveAttribute(
      "aria-live",
      "polite",
    )
  },
}

/* The header can start with something else: the clock of a schedule, the initials of the approver. */
export const Leading: Story = {
  name: "With another start",
  render: () => (
    <div className="grid gap-3">
      <ChatCard>
        <ChatCardHeader leading={<IconBox icon={IconClock} />}>
          <ChatCardTitle>Scheduled</ChatCardTitle>
          <ChatCardMeta>
            <ChatTime
              date="2026-12-11T18:00:00-03:00"
              format="day-time"
              className="text-inherit"
            />
          </ChatCardMeta>
        </ChatCardHeader>
        <ChatCardBody className="text-[13px] text-muted-foreground">
          Holiday Kit carousel on Instagram, at your audience's most active
          time.
        </ChatCardBody>
      </ChatCard>
      <ChatCard variant="attention">
        <ChatCardHeader leading={<PersonAvatar name="Ana Ribeiro" size={20} />}>
          <ChatCardTitle>Waiting for Ana Ribeiro</ChatCardTitle>
          <ChatCardMeta>
            since <ChatTime date={UPDATED} className="text-inherit" />
          </ChatCardMeta>
        </ChatCardHeader>
        <ChatCardBody className="text-[13px] text-muted-foreground">
          Approve the December budget: $1,200 a day, until Dec 24.
        </ChatCardBody>
      </ChatCard>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [clock, person] = canvasElement.querySelectorAll(
      "[data-slot=chat-card-header]",
    )
    await expect(clock?.firstElementChild).toHaveAttribute(
      "data-slot",
      "icon-box",
    )
    await expect(person?.firstElementChild).toHaveTextContent("AR")
    await expect(
      person?.querySelector("[data-slot=status-dot]"),
    ).not.toBeInTheDocument()
  },
}

/* Just the body, for a simple block such as a plan's list. */
export const BodyOnly: Story = {
  name: "Body only",
  render: () => (
    <ChatCard>
      <ChatCardBody>
        <ol className="grid list-decimal gap-1 pl-5 text-[13px] text-muted-foreground">
          <li>Read the carousel comments</li>
          <li>Pick out the questions about delivery</li>
          <li>Write 3 replies to approve</li>
        </ol>
      </ChatCardBody>
    </ChatCard>
  ),
  play: async ({ canvas, canvasElement }) => {
    const card = canvasElement.querySelector("[data-slot=chat-card]")
    await expect(card?.children).toHaveLength(1)
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3)
  },
}

/* At 360px: the title truncates and the actions stay on the right. */
export const Mobile: Story = {
  name: "On a phone",
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <ChatCard>
      <ChatCardHeader icon={IconListCheck}>
        <ChatCardTitle>
          Plan for the Lumi Cosmetics Holiday 2026 campaign
        </ChatCardTitle>
        <ChatCardActions>
          <IconAction size="xs" label="Open plan" icon={IconExternalLink} />
        </ChatCardActions>
      </ChatCardHeader>
      <ChatCardBody className="text-[13px] text-muted-foreground">
        6 steps, 2 need your approval.
      </ChatCardBody>
    </ChatCard>
  ),
  play: async ({ canvas }) => {
    const title = canvas.getByText(/Plan for the Lumi/)
    await expect(title.scrollWidth).toBeGreaterThan(title.clientWidth)
    await expect(
      canvas.getByRole("button", { name: "Open plan" }),
    ).toBeVisible()
  },
}

const accept = fn()

/* With `overflow="visible"`, the bar anchored to the body leaves the card without being cut and stays clickable. */
export const OverflowVisible: Story = {
  name: "Content that leaves the card",
  render: () => (
    <div className="pb-12">
      <ChatCard overflow="visible">
        <ChatCardHeader icon={IconPencil}>
          <ChatCardTitle>Caption review</ChatCardTitle>
        </ChatCardHeader>
        <ChatCardBody className="relative text-[13px] text-muted-foreground">
          Lumi Holiday Kit: a gift that cares for the ones you love, with free
          shipping.
          <fieldset
            aria-label="Suggested change"
            className="absolute m-0 border-0 top-[calc(100%-0.75rem)] left-3 z-10 flex gap-1 rounded-lg bg-popover p-1 shadow-popover"
          >
            <Button size="xs" variant="ghost" onClick={accept}>
              Accept
            </Button>
            <Button size="xs" variant="ghost">
              Decline
            </Button>
          </fieldset>
        </ChatCardBody>
      </ChatCard>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const card = canvasElement.querySelector(
      "[data-slot=chat-card]",
    ) as HTMLElement
    await expect(card).toHaveAttribute("data-overflow", "visible")
    await expect(getComputedStyle(card).overflow).toBe("visible")
    const bar = canvas.getByRole("group", { name: "Suggested change" })
    const barBox = bar.getBoundingClientRect()
    await expect(barBox.bottom).toBeGreaterThan(
      card.getBoundingClientRect().bottom,
    )
    const outside = document.elementFromPoint(
      barBox.left + 12,
      barBox.bottom - 6,
    )
    await expect(bar.contains(outside)).toBe(true)
    const button = canvas.getByRole("button", { name: "Accept" })
    await userEvent.click(button)
    await expect(accept).toHaveBeenCalled()
    button.blur()
  },
}
