import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrandGoogle,
  IconBrandInstagram,
  IconMessageCircle,
  IconPencil,
  IconSend,
} from "@tabler/icons-react"
import { expect, spyOn, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"

import { sampleImages } from "../.storybook/samples"
import { ActionApproval } from "./action-approval"
import { AgentAvatar } from "./agent-avatar"
import { AgentMessage, AgentMessageActions } from "./agent-message"
import { ChatCard } from "./chat-card"
import { ChatProseLink } from "./chat-prose"
import {
  CitationList,
  CitationMarker,
  type CitationSource,
  Citations,
} from "./citations"
import { IconBox } from "./icon-box"
import { type MetricStat, MetricsBlock } from "./metrics-block"
import {
  FeedbackPanel,
  FeedbackThumbs,
  ResponseFeedback,
} from "./response-feedback"
import { StatusLabel } from "./status-label"
import { TurnSummary } from "./turn-summary"
import { WorkRow, WorkRowPill } from "./work-row"

const meta = {
  title: "AI Chat/Messages/Agent message",
  component: AgentMessage,
  tags: ["autodocs"],
  args: { agentName: "Community manager", children: null },
  /* The bar's feedback ties the thumbs to the panel, which opens below the message. */
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <ResponseFeedback>
          <Story />
          <FeedbackPanel className="mx-2" />
        </ResponseFeedback>
      </div>
    ),
  ],
} satisfies Meta<typeof AgentMessage>

export default meta
type Story = StoryObj<typeof meta>

const NOW = "2026-12-10T14:40:00-03:00"
const SENT = "2026-12-10T14:32:00-03:00"

const OPTIONS = [
  "A gift that cares for the ones you love. The Lumi Holiday Kit arrives ready to gift. #holidaygift",
  "Free shipping on the Holiday Kit until Dec 20, and your gift arrives in up to 2 business days. #holidaygift",
  "The kits with a free gift are running out. Get yours before the 20th. #holidaygift",
]
const INTRO =
  "I made three options. The first leans on the gift, the second on shipping and the third on urgency:"
const CLOSING =
  "All three are under 150 characters. Do you want me to build the carousel with the first one?"
const PLAIN = [INTRO, ...OPTIONS.map((o, i) => `${i + 1}. ${o}`), CLOSING].join(
  "\n",
)

function Actions({
  text = PLAIN,
  reveal,
}: {
  text?: string
  reveal?: "hover" | "always"
}) {
  return (
    <AgentMessageActions
      text={text}
      time={SENT}
      now={NOW}
      reveal={reveal}
      onRetry={() => {}}
      onRetryWith={() => {}}
      feedback={<FeedbackThumbs />}
      link="https://example.com/c/holiday-kit#m-42"
      onQuote={() => {}}
      plainText={text}
    />
  )
}

function Options() {
  return (
    <>
      <p>{INTRO}</p>
      <ol>
        {OPTIONS.map((option) => (
          <li key={option}>{option}</li>
        ))}
      </ol>
      <p>{CLOSING}</p>
    </>
  )
}

const [, , , peak] = sampleImages

const stats: MetricStat[] = [
  {
    label: "Reach",
    value: 48_200,
    previous: 43_036,
    kind: "compact",
    better: "up",
    unit: "people",
  },
  {
    label: "Link clicks",
    value: 1284,
    previous: 1189,
    kind: "number",
    better: "up",
  },
  { label: "CTR", value: 2.4, previous: 2.7, kind: "percent", better: "up" },
  { label: "Spent", value: 1234.56, kind: "currency-cents" },
]

/* The compact post preview inside the reply: the feed one (PostPreview) is 400px wide and doesn't fit here. */
function PostCard() {
  return (
    <ChatCard data-testid="post-card">
      <div className="flex min-w-0 gap-3 p-3">
        <img
          src={peak.src}
          alt="Cover of the Holiday Kit carousel"
          className="h-32.5 w-26 shrink-0 rounded-lg object-cover"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex min-w-0 items-center gap-1.5 text-[13px]">
            <IconBox icon={IconBrandInstagram} />
            <span className="font-medium text-foreground">@lumicosmetics</span>
            <span className="truncate text-muted-foreground">
              · Carousel, 3 images
            </span>
            <StatusLabel status="draft" className="ml-auto" />
          </div>
          <p className="line-clamp-3 text-sm leading-[22px]">{OPTIONS[0]}</p>
          <div className="mt-auto flex items-center gap-1.5">
            <Button variant="raised" size="compact">
              Open
            </Button>
            <Button variant="quiet" size="compact">
              Schedule
            </Button>
            <span className="truncate text-[13px] text-muted-foreground">
              Suggestion: Fri, Dec 11, 18:00
            </span>
          </div>
        </div>
      </div>
    </ChatCard>
  )
}

function Blocks() {
  return (
    <>
      <p>The carousel is ready to review. This is how it looks in the feed:</p>
      <PostCard />
      <p>And the campaign numbers so far, to compare after publishing:</p>
      <MetricsBlock
        title="Holiday Kit"
        stats={stats}
        now={NOW}
        updatedAt="2026-12-10T14:30:00-03:00"
        link={{
          label: "Open in Meta Ads",
          href: "https://adsmanager.facebook.com/",
        }}
      />
      <p>If everything looks right, just approve:</p>
      <ActionApproval
        summary="Publish to Instagram @lumicosmetics"
        title="Publish the carousel to Instagram @lumicosmetics now"
        audience="Visible to 12.4K followers"
        approveLabel="Publish 1 post"
        denyLabel="Don't publish"
        onApprove={() => {}}
        onDeny={() => {}}
      />
    </>
  )
}

const sources: CitationSource[] = [
  {
    site: "trends.google.com",
    title: "Searches for skincare gift set",
    href: "https://trends.google.com/",
    icon: IconBrandGoogle,
  },
  {
    kind: "social",
    site: "@beautyathome",
    origin: "Instagram · @beautyathome",
    title: "Holiday kit unboxing",
    href: "https://www.instagram.com/beautyathome/",
    icon: IconBrandInstagram,
  },
  {
    kind: "internal",
    site: "Meta Ads",
    title: "Holiday 2026 campaign",
  },
  {
    site: "magazine.example.com",
    title: "Beauty kits top the gift list",
    href: "https://magazine.example.com/gifts",
  },
]

const opacityOf = (root: HTMLElement) =>
  getComputedStyle(
    root.querySelector("[data-slot=message-actions]") as HTMLElement,
  ).opacity

/* No bubble or background: running text at the column's width; the actions show on hover or focus. */
export const Ready: Story = {
  name: "Ready",
  render: () => (
    <AgentMessage agentName="Community manager" actions={<Actions />}>
      <Options />
    </AgentMessage>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("heading", {
        level: 4,
        name: "Community manager said",
      }),
    ).toHaveClass("sr-only")
    await expect(canvas.getAllByRole("listitem")).toHaveLength(3)
    const article = canvasElement.querySelector("article") as HTMLElement
    await expect(getComputedStyle(article).backgroundColor).toBe(
      "rgba(0, 0, 0, 0)",
    )
    await expect(opacityOf(canvasElement)).toBe("0")
    await userEvent.tab()
    await waitFor(() => expect(opacityOf(canvasElement)).toBe("1"))
    await userEvent.tab({ shift: true })
  },
}

/* Writing: `aria-busy`, selectable text and the action strip reserved, empty. */
export const Streaming: Story = {
  name: "Writing",
  render: () => (
    <AgentMessage agentName="Community manager" streaming actions={<Actions />}>
      <p>{INTRO}</p>
      <ol>
        <li>A gift that cares for the ones you love. The Lumi Holiday Kit</li>
      </ol>
    </AgentMessage>
  ),
  play: async ({ canvas, canvasElement }) => {
    const article = canvasElement.querySelector("article") as HTMLElement
    await expect(article).toHaveAttribute("aria-busy", "true")
    await expect(canvas.queryByRole("button")).toBeNull()
    const slot = article.lastElementChild as HTMLElement
    await expect(slot).toHaveAttribute("aria-hidden", "true")
    await expect(slot.getBoundingClientRect().height).toBe(24)
    const intro = canvas.getByText(INTRO)
    await expect(getComputedStyle(intro).userSelect).not.toBe("none")
    await userEvent.tripleClick(intro)
    await expect(document.getSelection()?.toString()).toContain(
      "I made three options",
    )
    document.getSelection()?.removeAllRanges()
  },
}

/* Rich blocks stay in the flow, at the column's width, with 12px above and below. */
export const WithBlocks: Story = {
  name: "With blocks (post, metrics, approval)",
  render: () => (
    <AgentMessage agentName="Community manager" actions={<Actions />}>
      <Blocks />
    </AgentMessage>
  ),
  play: async ({ canvas, canvasElement }) => {
    const prose = canvasElement.querySelector(
      "[data-slot=chat-prose]",
    ) as HTMLElement
    const [post, metrics, approval] = [
      "[data-testid=post-card]",
      "[data-slot=metrics-block]",
      "[data-request=action-approval]",
    ].map((selector) => prose.querySelector(selector) as HTMLElement)
    for (const block of [post, metrics, approval]) {
      await expect(block.parentElement).toBe(prose)
      await expect(getComputedStyle(block).marginTop).toBe("12px")
      await expect(getComputedStyle(block).marginBottom).toBe("12px")
      await expect(block.getBoundingClientRect().width).toBe(
        prose.getBoundingClientRect().width,
      )
    }
    await expect(
      canvas.getByRole("button", { name: "Publish 1 post" }),
    ).toBeVisible()
    await expect(approval.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      window.innerHeight,
    )
    await expect(post.getBoundingClientRect().top).toBeGreaterThanOrEqual(0)
  },
}

/* The sources go between the text and the bar. */
export const WithSources: Story = {
  name: "With sources",
  render: () => (
    <Citations sources={sources}>
      <AgentMessage
        agentName="Topic research"
        actions={<Actions />}
        sources={<CitationList className="m-0" />}
      >
        <p>
          Searches for “skincare gift set” rose 340% in the last week
          <CitationMarker number={1} />. A holiday kit unboxing Reel passed 1.2M
          views
          <CitationMarker number={2} />, and the CTR of your Holiday 2026
          campaign is 2.4%, above the account average
          <CitationMarker number={3} />. An article on beauty gifts points to
          the same trend
          <CitationMarker number={4} />.
        </p>
      </AgentMessage>
    </Citations>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", { name: "Topic research said" }),
    ).toBeInTheDocument()
    await expect(
      canvas.getByRole("link", { name: /^Source 1: trends\.google\.com/ }),
    ).toBeVisible()
    const toggle = canvas.getByRole("button", { name: "Sources (4)" })
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await expect(canvas.getAllByRole("listitem")).toHaveLength(4)
    await userEvent.click(toggle)
    toggle.blur()
  },
}

function copySelection(node: Node) {
  const range = document.createRange()
  range.selectNodeContents(node)
  const selection = document.getSelection() as Selection
  selection.removeAllRanges()
  selection.addRange(range)
  const clipboard = new DataTransfer()
  const target = node instanceof Element ? node : node.parentElement
  target?.dispatchEvent(
    new ClipboardEvent("copy", {
      clipboardData: clipboard,
      bubbles: true,
      cancelable: true,
    }),
  )
  selection.removeAllRanges()
  return clipboard
}

/* Cmd+C on a reply with sources takes only the text: no U+2060 and no numbers stuck to the words. */
export const CopyWithSources: Story = {
  ...WithSources,
  name: "Copy a reply with sources",
  play: async ({ canvasElement }) => {
    const text = canvasElement.querySelector(
      '[data-slot="agent-message"] p',
    ) as HTMLElement
    const copied = copySelection(text).getData("text/plain")
    await expect(copied).not.toContain("\u2060")
    await expect(copied).toContain("in the last week.")
    await expect(copied).toContain("views, and the CTR")
  },
}

/* Pasting into a rich editor keeps the link, the bold and the list, even with only the link's word selected. */
export const CopyRichText: Story = {
  name: "Copy a reply with a link and a list",
  render: () => (
    <Citations sources={sources}>
      <AgentMessage agentName="Topic research">
        <p>
          See the{" "}
          <ChatProseLink href="https://example.com/report">
            report
          </ChatProseLink>{" "}
          for the <strong>week</strong>
          <CitationMarker number={1} />.
        </p>
        <ul>
          <li>Unboxing Reel</li>
          <li>Holiday kits</li>
        </ul>
      </AgentMessage>
    </Citations>
  ),
  play: async ({ canvas, canvasElement }) => {
    const prose = canvasElement.querySelector(
      "[data-slot=chat-prose]",
    ) as HTMLElement
    const copied = copySelection(prose)
    await expect(copied.getData("text/plain")).toContain("- Holiday kits")
    const html = copied.getData("text/html")
    await expect(html).toContain('href="https://example.com/report"')
    await expect(html).toContain("<strong>week</strong>")
    await expect(html).toContain("<li>Holiday kits</li>")
    await expect(html).not.toMatch(
      /\u2060|data-citation|<svg|opens in a new tab/,
    )
    const word = canvas.getByText("report").firstChild as Node
    await expect(copySelection(word).getData("text/html")).toMatch(
      /^<a [^>]*href="https:\/\/example\.com\/report"[^>]*>report<\/a>$/,
    )
  },
}

/* On the last reply the bar is always in view; copying takes the whole text. */
export const HoverWithActions: Story = {
  name: "Hover with actions",
  render: () => (
    <AgentMessage
      agentName="Community manager"
      actions={<Actions reveal="always" />}
    >
      <Options />
    </AgentMessage>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(opacityOf(canvasElement)).toBe("1")
    const bar = canvasElement.querySelector(
      "[data-slot=message-actions]",
    ) as HTMLElement
    const names = within(bar)
      .getAllByRole("button")
      .map((button) => button.getAttribute("aria-label"))
    await expect(names).toEqual([
      "Copy",
      "Try again",
      "Try again with a change",
      "Good reply",
      "Bad reply",
      "More actions",
    ])
    await expect(bar.lastElementChild).toHaveTextContent("14:32")
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const copy = canvas.getByRole("button", { name: "Copy" })
    await userEvent.click(copy)
    await expect(write).toHaveBeenCalledWith(PLAIN)
    write.mockRestore()
    await userEvent.unhover(copy)
    copy.blur()
    await expect(copy).toHaveAccessibleName("Copied")
    await waitFor(() => expect(copy).toHaveAccessibleName("Copy"), {
      timeout: 3000,
    })
  },
}

/* Inside a collapsed turn the message has no bar; the one at the end of the turn does. */
export const InsideTurn: Story = {
  name: "Inside a collapsed turn (no actions)",
  render: () => (
    <div className="flex flex-col gap-1">
      <TurnSummary duration={88} defaultOpen>
        <WorkRow
          icon={IconMessageCircle}
          verb="Read"
          object="48 comments on the last post"
        />
        <AgentMessage agentName="Community manager" className="my-1">
          <p>
            The comments ask for gift options up to $150.00. I'll use that in
            the captions.
          </p>
        </AgentMessage>
        <WorkRow icon={IconPencil} verb="Wrote" object="3 captions" />
      </TurnSummary>
      <AgentMessage
        agentName="Community manager"
        className="mt-4"
        actions={<Actions reveal="always" />}
      >
        <p>
          Done: the 3 captions are in the carousel draft, with free shipping in
          the second one.
        </p>
      </AgentMessage>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("button", {
        name: "Worked for 1 minute and 28 seconds",
      }),
    ).toHaveAttribute("aria-expanded", "true")
    const [inner, last] = canvasElement.querySelectorAll<HTMLElement>(
      "article[data-slot=agent-message]",
    )
    await expect(inner.querySelector("[data-slot=message-actions]")).toBeNull()
    await expect(inner.lastElementChild?.getAttribute("aria-hidden")).toBeNull()
    await expect(
      last.querySelector("[data-slot=message-actions]"),
    ).toBeVisible()
  },
}

/* After a delegation, the speaker changed: avatar, name and time above the text. */
export const WithSpeaker: Story = {
  name: "With the agent's name (the speaker changed)",
  render: () => (
    <div className="flex flex-col gap-4">
      <WorkRow
        icon={IconSend}
        verb="Asked for a review from"
        object={
          <WorkRowPill>
            <AgentAvatar hue="aurora" size={14} />
            Copy editor
          </WorkRowPill>
        }
      />
      <AgentMessage
        agentName="Copy editor"
        hue="aurora"
        showSpeaker
        time="2026-12-10T14:35:00-03:00"
        actions={<Actions />}
      >
        <p>
          I reviewed the three captions. I changed “ready to gift” to
          “gift-wrapped” in the first one, which sounds more natural.
        </p>
      </AgentMessage>
    </div>
  ),
  play: async ({ canvas }) => {
    const speaker = canvas.getByRole("heading", {
      name: "Copy editor said",
    })
    await expect(speaker).toBeVisible()
    await expect(speaker.querySelector("time")).toBeNull()
    const line = speaker.parentElement as HTMLElement
    await expect(line.querySelector("time")).toHaveTextContent("14:35")
    await expect(line.querySelector("[data-hue=aurora]")).toBeTruthy()
    await expect(getComputedStyle(speaker).fontSize).toBe("13px")
  },
}

/* The heading takes the level the app page asks for, hidden or with the name in view. */
export const HeadingLevel: Story = {
  name: "Heading at the page's level",
  render: () => (
    <div className="flex flex-col gap-4">
      <AgentMessage agentName="Community manager" headingLevel={3}>
        <p>I left the three captions ready for you to choose.</p>
      </AgentMessage>
      <AgentMessage
        agentName="Copy editor"
        hue="aurora"
        showSpeaker
        headingLevel={3}
      >
        <p>I reviewed all three and changed one word in the first.</p>
      </AgentMessage>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole("heading", {
        level: 3,
        name: "Community manager said",
      }),
    ).toHaveClass("sr-only")
    await expect(
      canvas.getByRole("heading", {
        level: 3,
        name: "Copy editor said",
      }),
    ).toBeVisible()
    await expect(canvas.queryByRole("heading", { level: 4 })).toBeNull()
  },
}
