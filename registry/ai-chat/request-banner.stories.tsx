import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrandInstagram,
  IconCalendarClock,
  IconPhoto,
} from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { sampleImages } from "../.storybook/samples"
import { ApprovalPost } from "./action-approval.preview"
import { ChatCardFooter } from "./chat-card"
import { ChoiceQuestion } from "./choice-question"
import { SceneComposer } from "./fixtures/chat-scene"
import { RequestBanner } from "./request-banner"
import {
  RequestButton,
  RequestCard,
  RequestDescription,
  RequestTitle,
} from "./request-frame"

/* The real composer, with the brand footer, right below the banner. */
const composer = (
  <SceneComposer
    label="Message to the Community manager"
    placeholder="Ask the Community manager for something…"
    agentName="Community manager"
  />
)

const COMPOSER = "Message to the Community manager"

function Stack({ children }: React.PropsWithChildren) {
  return <div className="flex flex-col gap-2">{children}</div>
}

const post = (
  <ApprovalPost
    images={[sampleImages[0], sampleImages[2], sampleImages[3]]}
    icon={IconBrandInstagram}
    meta="@lumicosmetics · Carousel with 3 images"
    caption="Treat the ones you love to the Lumi Holiday Kit: serum, moisturizer and face mask in an exclusive pouch. #LumiHolidayKit #HolidayGift"
    previewHref="#post-preview"
  />
)

const approvalBody = (actions: React.ReactNode, withPost = true) => (
  <>
    <RequestTitle>Publish to Instagram @lumicosmetics now</RequestTitle>
    <RequestDescription>Visible to 12.4K followers</RequestDescription>
    {withPost && <RequestCard>{post}</RequestCard>}
    <ChatCardFooter variant="inline">{actions}</ChatCardFooter>
  </>
)

const publishActions = (
  <>
    <RequestButton look="ghost">Don't publish</RequestButton>
    <RequestButton look="raised" icon={IconCalendarClock} className="ml-auto">
      Schedule
    </RequestButton>
    <RequestButton look="primary">Publish 1 post</RequestButton>
  </>
)

const meta = {
  title: "AI Chat/Requests/Request banner",
  component: RequestBanner,
  tags: ["autodocs"],
  args: {
    label: "Approval needed",
    summary: "Publish to Instagram @lumicosmetics",
    onOpenChange: fn(),
    children: approvalBody(publishActions),
  },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))] p-4">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RequestBanner>

export default meta
type Story = StoryObj<typeof meta>

const toggleOf = (canvasElement: HTMLElement, name: string) =>
  within(within(canvasElement).getByRole("region", { name })).getAllByRole(
    "button",
    { expanded: true },
  )[0] as HTMLElement

/* The first banner opens right above the composer, which stays usable. */
export const Open: Story = {
  name: "Open (first request)",
  render: (args) => (
    <Stack>
      <RequestBanner {...args} />
      {composer}
    </Stack>
  ),
  play: async ({ canvas, canvasElement, args }) => {
    const banner = canvas.getByRole("region", { name: "Approval needed" })
    const toggle = toggleOf(canvasElement, "Approval needed")
    const body = canvasElement.querySelector(
      `#${CSS.escape(toggle.getAttribute("aria-controls") ?? "")}`,
    )
    await expect(body).toBeVisible()
    await waitFor(() =>
      expect(
        banner.querySelector("[data-slot=request-banner-announcer]"),
      ).toHaveTextContent(
        "Approval needed: Publish to Instagram @lumicosmetics",
      ),
    )

    await expect(toggle).not.toHaveAttribute("aria-keyshortcuts")

    canvas.getByRole("button", { name: "Schedule" }).focus()
    await userEvent.keyboard("{Escape}")
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(body).not.toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Show details" }),
    ).toHaveFocus()
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false)

    await userEvent.keyboard("{Enter}")
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await expect(
      canvas.getByRole("button", { name: "Hide details" }),
    ).toHaveFocus()
    await expect(body).toBeVisible()
  },
}

/* The next requests arrive collapsed; the body stays mounted, hidden. */
export const Collapsed: Story = {
  name: "Collapsed to one line",
  args: { defaultOpen: false },
  play: async ({ canvas, canvasElement, args }) => {
    const toggle = canvas.getByRole("button", {
      expanded: false,
      name: /Approval needed/,
    })
    await expect(toggle).toHaveTextContent(
      "Approval needed · Publish to Instagram @lumicosmetics",
    )
    const body = canvasElement.querySelector("[data-slot=request-banner-body]")
    await expect(body).toBeInTheDocument()
    await expect(body).not.toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Publish 1 post" }),
    ).not.toBeInTheDocument()

    await userEvent.click(canvas.getByRole("button", { name: "Show details" }))
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await expect(toggle).toHaveTextContent(/^Approval needed$/)
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(true)
    await expect(
      canvas.getByRole("button", { name: "Publish 1 post" }),
    ).toBeVisible()

    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(
      canvasElement.querySelector("[data-slot=request-banner-body]"),
    ).toBe(body)
  },
}

const onRetry = fn()

/* The error sits at the bottom, linked to the label, and is read without taking the focus; collapsed, the header says "has an error". */
export const WithError: Story = {
  name: "With an error",
  args: {
    error:
      "Couldn't publish: Instagram rejected image 3, which is over 8 MB. Change the image or try again.",
    children: approvalBody(
      <>
        <RequestButton look="ghost">Don't publish</RequestButton>
        <RequestButton look="raised" icon={IconPhoto} className="ml-auto">
          Change image
        </RequestButton>
        <RequestButton look="primary" onClick={onRetry}>
          Try again
        </RequestButton>
      </>,
      false,
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    onRetry.mockClear()
    const banner = canvas.getByRole("region", { name: "Approval needed" })
    await expect(
      banner.querySelector("[data-slot=status-dot]"),
    ).toHaveAttribute("data-tone", "danger")
    const toggle = toggleOf(canvasElement, "Approval needed")
    await expect(toggle).toHaveAccessibleDescription(
      /Instagram rejected image 3/,
    )
    await expect(
      banner.querySelector("[data-slot=request-banner-error]"),
    ).toHaveAttribute("aria-live", "polite")
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }))
    await expect(onRetry).toHaveBeenCalledOnce()

    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(toggle).toHaveTextContent(
      "Approval needed · has an error · Publish to Instagram @lumicosmetics",
    )
    await expect(toggle).toHaveAccessibleDescription(
      /Instagram rejected image 3/,
    )
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
  },
}

/* The answer is on its way to the agent: the banner is busy and locks the options. */
export const Resolving: Story = {
  name: "Resolving",
  render: () => (
    <ChoiceQuestion
      questions={[
        {
          id: "goal",
          prompt: "What's the goal of the holiday campaign?",
          options: [
            { value: "sales", label: "Website sales" },
            { value: "whatsapp", label: "WhatsApp messages" },
            { value: "reach", label: "Reach" },
          ],
        },
      ]}
      status="sending"
      defaultValue={{ goal: { choices: ["sales"] } }}
      onSubmit={fn()}
    />
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("region", { name: "Question" }),
    ).toHaveAttribute("aria-busy", "true")
    await expect(
      canvas.getByRole("button", { name: /Website sales/ }),
    ).toBeDisabled()
    await expect(
      canvas.getByRole("button", { name: "Answer" }),
    ).toHaveAttribute("data-busy")
  },
}

const comments = [
  {
    author: "@carol.lima",
    when: "20 min ago",
    question: "How much is the kit? Does it come with the pouch?",
    reply:
      "Hi, Carol! The Holiday Kit is $189.90 and already comes with the pouch. The link is in the bio.",
  },
  {
    author: "@john.peter",
    when: "34 min ago",
    question: "Do you test on animals?",
    reply:
      "Hi, John! We don't test on animals, and all Lumi products are vegan.",
  },
  {
    author: "@bia.santos",
    when: "1 h ago",
    question: "Delivery to Curitiba before the holidays?",
    reply:
      "Hi, Bia! Orders placed by Dec 18 reach Curitiba before the holidays.",
  },
  {
    author: "@marina.f",
    when: "2 h ago",
    question: "Do you have anything for oily skin?",
    reply:
      "Hi, Marina! The kit's serum is oil-free and works well on oily skin.",
  },
]

const repliesBody = (
  <>
    <RequestTitle>Reply to 6 comments on Instagram</RequestTitle>
    <RequestDescription>
      Visible to anyone who opens the comments on the Holiday Kit post
    </RequestDescription>
    <RequestCard className="divide-y divide-border-subtle">
      {comments.map((comment) => (
        <div
          key={comment.author}
          className="px-3 py-2.5 text-[13px] leading-[18px]"
        >
          <p>
            <span className="font-medium">{comment.author}</span>
            <span className="text-muted-foreground"> · {comment.when}</span>
          </p>
          <p className="mt-0.5 text-muted-foreground">{comment.question}</p>
          <p className="mt-1 border-l-2 border-uranus pl-2.5">
            {comment.reply}
          </p>
        </div>
      ))}
    </RequestCard>
    <ChatCardFooter variant="inline">
      <RequestButton look="ghost">Don't reply</RequestButton>
      <RequestButton look="primary" className="ml-auto">
        Reply to 6 comments
      </RequestButton>
    </ChatCardFooter>
  </>
)

/* Short window: the app passes the space left above the composer, and the body scrolls. */
export const LimitedHeight: Story = {
  name: "Limited height with scroll",
  args: {
    style: { "--request-banner-max-height": "228px" } as React.CSSProperties,
    summary: "Reply to 6 comments on Instagram",
    children: repliesBody,
  },
  render: (args) => (
    <Stack>
      <RequestBanner {...args} />
      {composer}
    </Stack>
  ),
  play: async ({ canvas }) => {
    const scroller = await canvas.findByRole("region", {
      name: "Approval needed: details, scrollable",
    })
    await expect(scroller).toHaveAttribute("tabindex", "0")
    await expect(scroller.clientHeight).toBeLessThanOrEqual(228)
    await expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight)
    canvas.getByRole("button", { name: "Hide details" }).focus()
    await userEvent.tab()
    await expect(scroller).toHaveFocus()
  },
}

/* Only the first request opens; the others wait on one line each. Without `ChatScreen`, Alt+A doesn't take the focus from the composer. */
export const Stacked: Story = {
  name: "Several stacked",
  render: () => (
    <Stack>
      <RequestBanner
        label="Approval needed"
        summary="Activate the Holiday 2026 campaign"
      >
        <RequestTitle>
          Activate the Holiday 2026 campaign in Meta Ads tomorrow at 8:00
        </RequestTitle>
        <RequestDescription>
          Up to $1,200 a day, for 3 audiences, until Dec 24
        </RequestDescription>
        <ChatCardFooter variant="inline">
          <RequestButton look="ghost">Don't activate</RequestButton>
          <RequestButton look="primary" className="ml-auto">
            Activate campaign
          </RequestButton>
        </ChatCardFooter>
      </RequestBanner>
      <RequestBanner
        label="Question"
        summary="What's the goal of the holiday campaign?"
        defaultOpen={false}
      >
        <RequestTitle>What is the goal of the holiday campaign?</RequestTitle>
      </RequestBanner>
      <RequestBanner
        label="Budget proposal"
        summary="Move $400/day to Cart remarketing"
        defaultOpen={false}
      >
        <RequestTitle>Move $400/day to Cart remarketing</RequestTitle>
      </RequestBanner>
      <SceneComposer
        label="Message to Paid media"
        placeholder="Ask Paid media for something…"
        agentName="Paid media"
      />
    </Stack>
  ),
  play: async ({ canvas }) => {
    const toggles = canvas
      .getAllByRole("button")
      .filter((button) => button.dataset.slot === "request-banner-toggle")
    await expect(
      toggles.map((button) => button.getAttribute("aria-expanded")),
    ).toEqual(["true", "false", "false"])
    await expect(toggles[2]).toHaveTextContent(
      "Budget proposal · Move $400/day to Cart remarketing",
    )
    const field = canvas.getByRole("textbox", {
      name: "Message to Paid media",
    })
    await userEvent.click(field)
    await userEvent.keyboard("{Alt>}a{/Alt}")
    await expect(field).toHaveFocus()

    await userEvent.click(toggles[1])
    await expect(toggles[1]).toHaveAttribute("aria-expanded", "true")
    await expect(toggles[0]).toHaveAttribute("aria-expanded", "true")
    await userEvent.keyboard("{Escape}")
    await expect(toggles[1]).toHaveAttribute("aria-expanded", "false")
    await expect(toggles[0]).toHaveAttribute("aria-expanded", "true")
  },
}

/* The app can pass less space than fits: the body never goes below 160px. */
export const MinimumHeight: Story = {
  name: "Minimum height of 160px",
  args: {
    style: { "--request-banner-max-height": "80px" } as React.CSSProperties,
    summary: "Reply to 6 comments on Instagram",
    children: repliesBody,
  },
  render: (args) => (
    <Stack>
      <RequestBanner {...args} />
      {composer}
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const body = canvasElement.querySelector(
      "[data-slot=request-banner-body]",
    ) as HTMLElement
    await waitFor(() => expect(body.scrollHeight).toBeGreaterThan(160))
    await expect(Math.round(body.getBoundingClientRect().height)).toBe(160)
  },
}

/* The request arrives while the person types: the banner opens and is announced, but the focus and the text stay in the composer. */
function ArrivesWhileTyping(args: React.ComponentProps<typeof RequestBanner>) {
  const [arrived, setArrived] = React.useState(false)
  React.useEffect(() => {
    const timer = window.setTimeout(() => setArrived(true), 400)
    return () => window.clearTimeout(timer)
  }, [])
  return (
    <Stack>
      {arrived && <RequestBanner {...args} />}
      {composer}
    </Stack>
  )
}

export const ArrivesMidTyping: Story = {
  name: "Arrives while typing",
  render: (args) => <ArrivesWhileTyping {...args} />,
  play: async ({ canvas }) => {
    const field = canvas.getByRole("textbox", { name: COMPOSER })
    await userEvent.click(field)
    await userEvent.keyboard("Go ahead and publish")
    const banner = await canvas.findByRole("region", {
      name: "Approval needed",
    })
    await waitFor(() =>
      expect(
        banner.querySelector("[data-slot=request-banner-announcer]"),
      ).toHaveTextContent("Approval needed"),
    )
    await expect(field).toHaveFocus()
    await userEvent.keyboard(" tomorrow")
    await expect(field).toHaveValue("Go ahead and publish tomorrow")
    field.blur()
  },
}
