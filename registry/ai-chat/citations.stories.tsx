import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconBrandGoogle,
  IconBrandInstagram,
  IconChevronDown,
  IconCopy,
  IconDots,
  IconListNumbers,
  IconRefresh,
  IconThumbDown,
  IconThumbUp,
} from "@tabler/icons-react"
import * as React from "react"
import {
  expect,
  fn,
  screen,
  spyOn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { Toaster } from "@/components/ui/toast"

import { AgentMessage, AgentMessageActions } from "./agent-message"
import { ChatProse } from "./chat-prose"
import { ChatTime } from "./chat-time"
import {
  CitationList,
  CitationMarker,
  type CitationSource,
  Citations,
  textWithSources,
} from "./citations"
import { IconAction } from "./icon-action"
import { MessageMenuCopyItem } from "./message-actions"

const sources: CitationSource[] = [
  {
    site: "trends.google.com",
    title: "Searches for skincare gift set",
    date: "2026-12-08",
    href: "https://trends.google.com/",
    icon: IconBrandGoogle,
    excerpt: (
      <>
        Search interest in <mark>skincare gift set</mark> in Brazil in the last
        7 days, up 340% from the previous week.
      </>
    ),
  },
  {
    kind: "social",
    site: "@beautyathome",
    origin: "Instagram · @beautyathome",
    title: "Holiday kit unboxing",
    metric: "1.2M views",
    date: "2026-12-05",
    href: "https://www.instagram.com/beautyathome/",
    icon: IconBrandInstagram,
    openLabel: "Open on Instagram",
    excerpt: (
      <>
        24 s Reel opening a skincare kit. <mark>Passed 1.2M views</mark> in 3
        days.
      </>
    ),
  },
  {
    kind: "internal",
    site: "Meta Ads",
    origin: "Meta Ads · Holiday 2026 campaign",
    title: "CTR of 2.4%, with an account average of 1.8%",
    summary: "Holiday 2026 campaign · CTR and clicks",
    date: "2026-12-03",
    excerpt: (
      <>
        Link CTR in the last 7 days: <mark>2.4%</mark>, with 1,284 clicks and
        53.5K impressions.
      </>
    ),
  },
  {
    site: "magazine.example.com",
    title: "Beauty kits top the gift list",
    date: "2026-12-02",
    href: "https://magazine.example.com/gifts",
    offline: true,
    excerpt: (
      <>
        Survey of 2,000 people: <mark>beauty kits top the gift list</mark> for
        the end of the year.
      </>
    ),
  },
]

const meta = {
  title: "AI Chat/Messages/Sources and citations",
  component: Citations,
  tags: ["autodocs"],
  args: {
    sources,
    children: null,
    onPinnedChange: fn(),
    onOpenSource: fn(),
  },
  /* The message and the action bar are only sketched here. The gap below is for the card. */
  render: (args) => (
    <div className="w-[min(792px,calc(100vw-2rem))] p-4 pb-36">
      <Citations {...args}>
        <article className="px-2">
          <ChatProse>
            <p>
              Searches for “skincare gift set” rose 340% in the last week
              <CitationMarker number={1} />. A holiday kit unboxing Reel passed
              1.2M views
              <CitationMarker number={2} />, and the CTR of your Holiday 2026
              campaign is 2.4%, above the account average
              <CitationMarker number={3} />. An article on beauty gifts points
              to the same trend
              <CitationMarker number={4} />.
            </p>
          </ChatProse>
          <CitationList />
          <div className="mt-1 -ml-1 flex h-6 items-center gap-0.5">
            <IconAction size="xs" label="Copy" icon={IconCopy} />
            <IconAction size="xs" label="Try again" icon={IconRefresh} />
            <IconAction
              size="xs"
              label="Try again with a change"
              icon={IconChevronDown}
              className="-ml-0.5 w-4"
            />
            <IconAction size="xs" label="Good reply" icon={IconThumbUp} />
            <IconAction size="xs" label="Bad reply" icon={IconThumbDown} />
            <IconAction size="xs" label="More actions" icon={IconDots} />
            <ChatTime date="2026-12-10T14:32:00-03:00" className="ml-1" />
          </div>
        </article>
      </Citations>
    </div>
  ),
} satisfies Meta<typeof Citations>

export default meta
type Story = StoryObj<typeof meta>

const marker = (n: number) =>
  document.querySelector(`[data-slot=citation-marker][data-citation="${n}"]`)
const cards = () => document.querySelectorAll("[data-slot=citation-card]")
const announcer = () =>
  document.querySelector("[data-slot=citations-announcer]") as HTMLElement

/* The repeated sentence enters a new node of the region: that is how the screen reader reads it again. */
async function announcedAgain(text: string, before: Element | null) {
  await waitFor(() => {
    expect(announcer().firstElementChild).not.toBe(before)
    expect(announcer()).toHaveTextContent(text)
  })
  await expect(before?.isConnected ?? false).toBe(false)
}

/* The card is only ready for the screenshot after its enter transition. */
async function settled(name: string) {
  const card = await within(document.body).findByRole("group", { name })
  await waitFor(() => expect(card).not.toHaveAttribute("data-starting-style"))
  await Promise.all(card.getAnimations().map((motion) => motion.finished))
  return card
}

export const Collapsed: Story = {
  name: "Collapsed sources",
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("button", { name: "Sources (4)" })
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(canvas.queryByRole("list")).toBeNull()
    const first = canvas.getByRole("link", {
      name: "Source 1: trends.google.com, Searches for skincare gift set",
    })
    await expect(first).toHaveTextContent("1")
    await expect(first.getBoundingClientRect().height).toBe(16)
    await expect(
      canvas.getByRole("link", {
        name: "Source 2: Instagram, @beautyathome, Holiday kit unboxing",
      }),
    ).toBeVisible()
    await expect(
      canvas.getByRole("link", { name: /^Source 3: account data, Meta Ads/ }),
    ).toBeVisible()
    await expect(cards()).toHaveLength(0)
  },
}

/* The list is a real list; the internal source opens in the panel and the offline one is not a link. */
export const Expanded: Story = {
  name: "Open sources",
  play: async ({ args, canvas, canvasElement }) => {
    const toggle = canvas.getByRole("button", { name: "Sources (4)" })
    await userEvent.click(toggle)
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    const list = canvas.getByRole("list")
    const items = within(list).getAllByRole("listitem")
    await expect(items).toHaveLength(4)
    const google = within(items[0]).getByRole("link")
    await expect(google).toHaveAttribute("href", "https://trends.google.com/")
    await expect(google).toHaveAttribute("target", "_blank")
    await expect(items[1]).toHaveTextContent(
      "Holiday kit unboxing · 1.2M views",
    )
    await userEvent.click(within(items[2]).getByRole("button"))
    await expect(args.onOpenSource).toHaveBeenCalledWith(sources[2], 3)
    await expect(within(items[3]).queryByRole("link")).toBeNull()
    await expect(items[3]).toHaveTextContent("Link offline")
    await expect(items[0].getBoundingClientRect().height).toBe(28)
    const answer = canvasElement.querySelector(
      "[data-slot=chat-prose]",
    ) as Element
    await expect(textWithSources(answer, sources)).toBe(
      [
        "Searches for “skincare gift set” rose 340% in the last week[1]. A holiday kit unboxing Reel passed 1.2M views[2], and the CTR of your Holiday 2026 campaign is 2.4%, above the account average[3]. An article on beauty gifts points to the same trend[4].",
        "",
        "Sources",
        "[1] Searches for skincare gift set · trends.google.com · Dec 8 · https://trends.google.com/",
        "[2] Holiday kit unboxing · Instagram · @beautyathome · Dec 5 · https://www.instagram.com/beautyathome/",
        "[3] CTR of 2.4%, with an account average of 1.8% · Meta Ads · Holiday 2026 campaign · Dec 3",
        "[4] Beauty kits top the gift list · magazine.example.com · Dec 2 · link offline",
      ].join("\n"),
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* The card waits 300 ms; keyboard focus opens it too. */
export const MarkerHover: Story = {
  name: "Marker on hover or focus (opens in 300 ms)",
  play: async ({ canvas }) => {
    const second = marker(2) as HTMLElement
    await userEvent.hover(second)
    await new Promise((resolve) => setTimeout(resolve, 120))
    await expect(cards()).toHaveLength(0)
    const social = await settled("Source 2")
    await expect(social).toHaveTextContent("1.2M views")
    await userEvent.unhover(second)
    await waitFor(() => expect(cards()).toHaveLength(0))
    await userEvent.tab()
    await expect(marker(1)).toHaveFocus()
    const card = await settled("Source 1")
    await expect(marker(1)).toHaveAttribute("data-open")
    await expect(card.querySelector("mark")).toHaveTextContent(
      "skincare gift set",
    )
    await expect(
      within(card).getByRole("link", { name: "Open (opens in a new tab)" }),
    ).toHaveAttribute("rel", "noopener noreferrer")
    await expect(card.getBoundingClientRect().width).toBe(320)
    await expect(canvas.queryByRole("list")).toBeNull()
  },
}

/* The click pins it: the card stays without the mouse over it, the X closes it and returns focus to the number. */
export const Pinned: Story = {
  name: "Pinned card (click on the number)",
  play: async ({ args }) => {
    const second = marker(2) as HTMLElement
    await userEvent.click(second)
    let card = await settled("Source 2")
    await expect(args.onPinnedChange).toHaveBeenLastCalledWith(2)
    await expect(card).toHaveAttribute("data-pinned")
    await waitFor(() => expect(announcer()).toHaveTextContent("Pinned source"))
    await userEvent.unhover(second)
    await userEvent.hover(document.body)
    await new Promise((resolve) => setTimeout(resolve, 300))
    await expect(card).toBeVisible()
    await userEvent.click(
      within(card).getByRole("button", { name: "Close the source" }),
    )
    await waitFor(() => expect(cards()).toHaveLength(0))
    await expect(args.onPinnedChange).toHaveBeenLastCalledWith(null)
    await expect(second).toHaveFocus()
    await new Promise((resolve) => setTimeout(resolve, 400))
    await expect(cards()).toHaveLength(0)
    const before = announcer().firstElementChild
    await userEvent.keyboard("{Enter}")
    card = await settled("Source 2")
    await expect(card).toHaveAttribute("data-pinned")
    await announcedAgain("Pinned source", before)
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(cards()).toHaveLength(0))
    await userEvent.click(second)
    await settled("Source 2")
    second.blur()
  },
}

const markerRef = React.createRef<HTMLAnchorElement>()

/* With the app's ref on the number, the pinned card's X still returns focus to it, even on a click that doesn't focus the button (Safari). */
export const PinnedWithRef: Story = {
  name: "Pinned card, with the app's ref on the number",
  render: (args) => (
    <div className="w-[min(792px,calc(100vw-2rem))] p-4 pb-36">
      <Citations {...args}>
        <ChatProse>
          <p>
            Searches for “skincare gift set” rose 340% in the last week
            <CitationMarker ref={markerRef} number={1} />.
          </p>
        </ChatProse>
      </Citations>
    </div>
  ),
  play: async () => {
    const first = marker(1) as HTMLElement
    await expect(markerRef.current).toBe(first)
    await userEvent.click(first)
    const card = await settled("Source 1")
    first.blur()
    within(card).getByRole("button", { name: "Close the source" }).click()
    await waitFor(() => expect(cards()).toHaveLength(0))
    await expect(first).toHaveFocus()
    first.blur()
  },
}

export const Offline: Story = {
  name: "Offline source",
  play: async () => {
    const dead = marker(4) as HTMLElement
    await expect(dead).toHaveAccessibleName(
      "Source 4: magazine.example.com, Beauty kits top the gift list, link offline",
    )
    await expect(dead.getAttribute("href")).toMatch(/^#.+-4$/)
    await userEvent.hover(dead)
    const card = await settled("Source 4")
    const title = within(card).getByText("Beauty kits top the gift list")
    await expect(title).toHaveClass("line-through")
    await expect(card).toHaveTextContent(
      "Link offline. The excerpt below was read on Dec 2.",
    )
    await expect(within(card).queryByRole("link")).toBeNull()
  },
}

const unsafe: CitationSource[] = [
  { ...sources[0], href: "javascript:alert(1)" },
  { ...sources[1], href: "data:text/html,oi" },
]

/* A source with `javascript:` or `data:` in its href doesn't become a link: the number points to the list and the row stays as text. */
export const UnsafeHref: Story = {
  name: "Source with an unsafe link",
  args: { sources: unsafe },
  play: async ({ canvas, canvasElement }) => {
    await expect(marker(1)?.getAttribute("href")).toMatch(/^#.+-1$/)
    await expect(marker(2)?.getAttribute("href")).toMatch(/^#.+-2$/)
    await userEvent.hover(marker(1) as HTMLElement)
    const card = await settled("Source 1")
    await expect(within(card).queryByRole("link")).toBeNull()
    await userEvent.unhover(marker(1) as HTMLElement)
    await waitFor(() => expect(cards()).toHaveLength(0))
    await userEvent.click(canvas.getByRole("button", { name: "Sources (2)" }))
    const items = within(canvas.getByRole("list")).getAllByRole("listitem")
    await expect(within(items[0]).queryByRole("link")).toBeNull()
    await expect(within(items[1]).queryByRole("link")).toBeNull()
    const answer = canvasElement.querySelector(
      "[data-slot=chat-prose]",
    ) as Element
    await expect(textWithSources(answer, unsafe)).not.toMatch(
      /javascript:|data:/,
    )
  },
}

const byHost: CitationSource[] = [
  {
    site: "Reports",
    title: "Holiday Kit December report",
    href: "/reports/december",
  },
  {
    kind: "internal",
    site: "Meta Ads",
    title: "Holiday 2026 campaign in Ads Manager",
    href: "https://adsmanager.facebook.com/",
  },
]

/* The new tab depends on the link's host, not the type: a relative path stays in the tab; an internal one with an outside link leaves it, as "Open". */
export const TabByHost: Story = {
  name: "New tab based on the link's host",
  args: { sources: byHost, onOpenSource: undefined },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Sources (2)" }))
    const items = within(canvas.getByRole("list")).getAllByRole("listitem")
    const report = within(items[0]).getByRole("link")
    await expect(report).toHaveAttribute("href", "/reports/december")
    await expect(report).not.toHaveAttribute("target")
    await expect(report).not.toHaveAccessibleName(/opens in a new tab/)
    const ads = within(items[1]).getByRole("link")
    await expect(ads).toHaveAttribute("target", "_blank")
    await expect(ads).toHaveAttribute("rel", "noopener noreferrer")
    await expect(ads).toHaveAccessibleName(/\(opens in a new tab\)$/)
    await userEvent.hover(marker(1) as HTMLElement)
    const card = await settled("Source 1")
    const open = within(card).getByRole("link", { name: "Open" })
    await expect(open).not.toHaveAttribute("target")
    await expect(
      open.querySelector(".tabler-icon-external-link"),
    ).not.toBeInTheDocument()
    await userEvent.unhover(marker(1) as HTMLElement)
    await waitFor(() => expect(cards()).toHaveLength(0))
    await userEvent.hover(marker(2) as HTMLElement)
    const panelless = await settled("Source 2")
    const away = within(panelless).getByRole("link", {
      name: "Open (opens in a new tab)",
    })
    await expect(
      away.querySelector(".tabler-icon-external-link"),
    ).toBeInTheDocument()
    await userEvent.unhover(marker(2) as HTMLElement)
    await waitFor(() => expect(cards()).toHaveLength(0))
  },
}

/* Account data: database icon and "Open in the panel", which calls the app. */
export const Internal: Story = {
  name: "Internal source (account data)",
  play: async ({ args }) => {
    await userEvent.hover(marker(3) as HTMLElement)
    const card = await settled("Source 3")
    await expect(card).toHaveTextContent(
      "Meta Ads · Holiday 2026 campaign· Dec 3",
    )
    await expect(
      card.querySelector(".tabler-icon-database"),
    ).toBeInTheDocument()
    await userEvent.click(
      within(card).getByRole("button", { name: "Open in the panel" }),
    )
    await expect(args.onOpenSource).toHaveBeenCalledWith(sources[2], 3)
    await expect(card).toBeVisible()
    const answer = document.querySelector("[data-slot=chat-prose]") as Element
    const copied = textWithSources(answer, sources)
    await expect(copied).toContain("above the account average[3]. An article")
    await expect(copied).not.toContain("Open in the panel")
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

const ANSWER =
  "Searches for “skincare gift set” rose 340% in the last week. An unboxing Reel passed 1.2M views."

/* The real message: "More" gets the app's item, which reads the text with the markers on the spot. */
function SourcedReply(args: React.ComponentProps<typeof Citations>) {
  const message = React.useRef<HTMLElement>(null)
  const withSources = () =>
    textWithSources(
      message.current?.querySelector("[data-slot=chat-prose]") as Element,
      sources.slice(0, 2),
    )
  return (
    <div className="w-[min(792px,calc(100vw-2rem))] p-4 pb-48">
      <Citations {...args} sources={sources.slice(0, 2)}>
        <AgentMessage
          ref={message}
          agentName="Topic research"
          sources={<CitationList className="m-0" />}
          actions={
            <AgentMessageActions
              text={ANSWER}
              reveal="always"
              time="2026-12-10T14:32:00-03:00"
              now="2026-12-10T14:40:00-03:00"
              plainText={ANSWER}
              moreItems={
                <MessageMenuCopyItem
                  text={withSources}
                  icon={IconListNumbers}
                  done="Copied with sources"
                >
                  Copy with sources
                </MessageMenuCopyItem>
              }
            />
          }
        >
          <p>
            Searches for “skincare gift set” rose 340% in the last week
            <CitationMarker number={1} />. An unboxing Reel passed 1.2M views
            <CitationMarker number={2} />.
          </p>
        </AgentMessage>
      </Citations>
      <Toaster />
    </div>
  )
}

export const CopyWithSources: Story = {
  name: "Copy with sources (in the “More” menu)",
  render: (args) => <SourcedReply {...args} />,
  play: async ({ canvas }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    await userEvent.click(canvas.getByRole("button", { name: "More actions" }))
    const menu = await screen.findByRole("menu")
    await expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((item) => item.textContent),
    ).toEqual(["Copy as plain text", "Copy with sources"])
    await userEvent.click(
      within(menu).getByRole("menuitem", { name: "Copy with sources" }),
    )
    await expect(write).toHaveBeenCalledWith(
      [
        "Searches for “skincare gift set” rose 340% in the last week[1]. An unboxing Reel passed 1.2M views[2].",
        "",
        "Sources",
        "[1] Searches for skincare gift set · trends.google.com · Dec 8 · https://trends.google.com/",
        "[2] Holiday kit unboxing · Instagram · @beautyathome · Dec 5 · https://www.instagram.com/beautyathome/",
      ].join("\n"),
    )
    await expect(await screen.findByText("Copied with sources")).toBeVisible()
    write.mockRestore()
    await userEvent.click(canvas.getByRole("button", { name: "More actions" }))
    await waitFor(async () =>
      expect(await screen.findByRole("menu")).toBeVisible(),
    )
  },
}
