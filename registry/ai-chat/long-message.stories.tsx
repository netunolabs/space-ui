import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, userEvent, waitFor, within } from "storybook/test"

import { AgentMessage } from "./agent-message"
import { LongMessage } from "./long-message"
import { UserMessage } from "./user-message"

const meta = {
  title: "AI Chat/Messages/Long message",
  component: LongMessage,
  tags: ["autodocs"],
  args: { children: "" },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LongMessage>

export default meta
type Story = StoryObj<typeof meta>

const FITS =
  "Adjust the calendar: the launch moves to December 9, and free shipping runs until 12/21. Keep the rest as it is."
const BRIEFING = `Briefing: Holiday 2026 campaign, Lumi Cosmetics

Goal
Sell 1,200 Holiday Kits between December 1 and 24.
Revenue goal: $178,800.00.

Product
Lumi Holiday Kit: face serum, moisturizer and embroidered pouch.
Price: $149.00. Free shipping over $150.00 until 12/20.
Gift for the first 500 purchases: mini lip balm with SPF.

Audience
Women aged 25 to 44, state capitals in the Southeast and South.
People who bought from Lumi in the last 12 months.
People who follow skincare and gift profiles.

Tone
Light and welcoming, without too many emojis.
Talk about care and gifts, not discounts.
Avoid “unmissable” and “hurry”.

Channels
Instagram: feed, Reels and stories.
Meta Ads: conversion campaign with catalog.
TikTok: two unboxing videos with creators.

Calendar
Dec 1 – 7: warm-up and behind the scenes of production.
Dec 8 – 15: kit launch and testimonials.
Dec 16 – 20: free shipping and delivery times.
Dec 21 – 24: last call and in-store pickup.

Budget
Meta Ads: $12,000.00 for the month.
TikTok: $3,500.00 for the creators.
Reserve: $1,500.00 to boost what works.

Assets
3 carousels, 6 Reels, 12 stories and 4 ads.
Kit photos in the Holiday 2026 folder of the brand library.
Everything goes through Marina before publishing.`

const LINES = 15
const LINE = 22

const clampOf = (root: HTMLElement) =>
  root.querySelector("[data-slot=long-message] [id]") as HTMLElement

/* Up to 15 lines there is no button and no fade. */
export const Fits: Story = {
  name: "Fits (no button)",
  render: () => <UserMessage text={FITS} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("button")).toBeNull()
    const clamp = clampOf(canvasElement)
    await expect(clamp).not.toHaveAttribute("data-collapsed")
    await expect(getComputedStyle(clamp).maskImage).toBe("none")
  },
}

/* Folded at 15 lines with a faded end; the whole text stays available to screen readers. */
export const Collapsed: Story = {
  name: "Folded with a fade and “Show more”",
  render: () => <UserMessage text={BRIEFING} />,
  play: async ({ canvas, canvasElement }) => {
    const clamp = clampOf(canvasElement)
    await expect(clamp.getBoundingClientRect().height).toBe(LINES * LINE)
    await expect(clamp).toHaveAttribute("data-collapsed", "true")
    await expect(getComputedStyle(clamp).maskImage).toMatch(/linear-gradient/)
    await expect(clamp).toHaveTextContent("Everything goes through Marina")
    const more = canvas.getByRole("button", { name: "Show more" })
    await expect(more).toHaveAttribute("aria-expanded", "false")
    await expect(more).toHaveAttribute("aria-controls", clamp.id)
    const bubble = clamp.parentElement as HTMLElement
    await expect(more.getBoundingClientRect().right).toBe(
      bubble.getBoundingClientRect().right,
    )
    await expect(more.getBoundingClientRect().top).toBe(
      bubble.getBoundingClientRect().bottom + 4,
    )
  },
}

/* The start of the briefing: it goes past 15 lines and, when open, fits whole on the screen. */
const BRIEF_START = BRIEFING.split("\n").slice(0, 25).join("\n")

/* When open, it shows everything and the button becomes "Show less". */
export const Expanded: Story = {
  name: "Expanded with “Show less”",
  parameters: { layout: "padded" },
  render: () => <UserMessage text={BRIEF_START} />,
  play: async ({ canvas, canvasElement }) => {
    const clamp = clampOf(canvasElement)
    const top = clamp.getBoundingClientRect().top
    await userEvent.click(canvas.getByRole("button", { name: "Show more" }))
    const less = canvas.getByRole("button", { name: "Show less" })
    await expect(less).toHaveAttribute("aria-expanded", "true")
    await expect(clamp.getBoundingClientRect().height).toBeGreaterThan(
      LINES * LINE,
    )
    await expect(clamp.getBoundingClientRect().top).toBe(top)
    await expect(getComputedStyle(clamp).maskImage).toBe("none")
    await expect(clamp.getBoundingClientRect().top).toBeGreaterThanOrEqual(0)
    await expect(less.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      window.innerHeight,
    )
    less.blur()
  },
}

/* Folding with the top off screen keeps the end in place: the button doesn't slip away from the finger. */
export const KeepsBottom: Story = {
  name: "Fold with the top off screen",
  render: () => (
    <div
      data-testid="scroller"
      className="h-[480px] overflow-y-auto rounded-xl border p-4"
    >
      <UserMessage text={FITS} className="mb-[600px]" />
      <UserMessage text={BRIEFING} />
      <div className="h-[600px]" />
    </div>
  ),
  play: async ({ canvasElement }) => keepsBottom(canvasElement),
}

const rowRef = React.createRef<HTMLDivElement>()

/* With the app's ref on the message, folding still keeps the end in place. */
export const KeepsBottomWithRef: Story = {
  name: "Fold with the top off screen, with the app's ref",
  render: () => (
    <div
      data-testid="scroller"
      className="h-[480px] overflow-y-auto rounded-xl border p-4"
    >
      <div className="h-[600px]" />
      <LongMessage
        ref={rowRef}
        side="end"
        bodyClassName="text-sm leading-[22px] whitespace-pre-wrap"
      >
        {BRIEFING}
      </LongMessage>
      <div className="h-[600px]" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    await expect(rowRef.current).toBe(
      canvasElement.querySelector("[data-slot=long-message]"),
    )
    await keepsBottom(canvasElement)
  },
}

async function keepsBottom(canvasElement: HTMLElement) {
  const canvas = within(canvasElement)
  const scroller = canvas.getByTestId("scroller")
  await userEvent.click(canvas.getByRole("button", { name: "Show more" }))
  const less = canvas.getByRole("button", { name: "Show less" })
  const clamp = canvas.getByText(/Briefing: Holiday/)
  const end = () => scroller.getBoundingClientRect().bottom - 40
  scroller.scrollTop += less.getBoundingClientRect().bottom - end()
  await waitFor(() =>
    expect(Math.round(less.getBoundingClientRect().bottom)).toBe(
      Math.round(end()),
    ),
  )
  await expect(clamp.getBoundingClientRect().top).toBeLessThan(
    scroller.getBoundingClientRect().top,
  )
  const before = less.getBoundingClientRect().top
  await userEvent.click(less)
  const after = canvas.getByRole("button", { name: "Show more" })
  await expect(Math.round(after.getBoundingClientRect().top)).toBe(
    Math.round(before),
  )
  await expect(after.getBoundingClientRect().bottom).toBeLessThan(
    scroller.getBoundingClientRect().bottom,
  )
  after.blur()
}

/* On the agent's reply the button sits on the left. */
export const AgentSide: Story = {
  name: "On the agent's reply",
  render: () => (
    <AgentMessage agentName="Planning" collapsible>
      {BRIEFING.split("\n\n").map((block) => (
        <p key={block} className="whitespace-pre-line">
          {block}
        </p>
      ))}
    </AgentMessage>
  ),
  play: async ({ canvas, canvasElement }) => {
    const more = canvas.getByRole("button", { name: "Show more" })
    const article = canvasElement.querySelector("article") as HTMLElement
    await expect(clampOf(canvasElement).getBoundingClientRect().height).toBe(
      LINES * LINE,
    )
    await expect(more.getBoundingClientRect().left).toBe(
      article.getBoundingClientRect().left + 8,
    )
  },
}

/* When folded, Tab on a link past line 15 opens the message instead of scrolling under the fade. */
export const FocusOpens: Story = {
  name: "Focus on a hidden link opens the message",
  render: () => (
    <AgentMessage agentName="Planning" collapsible>
      {BRIEFING.split("\n\n").map((block) => (
        <p key={block} className="whitespace-pre-line">
          {block}
        </p>
      ))}
      <p>
        The whole calendar is in <a href="#calendar">December calendar</a>.
      </p>
    </AgentMessage>
  ),
  play: async ({ canvas, canvasElement }) => {
    const clamp = clampOf(canvasElement)
    await expect(clamp).toHaveAttribute("data-collapsed", "true")
    await userEvent.tab()
    const link = canvas.getByRole("link", { name: "December calendar" })
    await expect(link).toHaveFocus()
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Show less" })).toHaveAttribute(
        "aria-expanded",
        "true",
      ),
    )
    await expect(clamp.scrollTop).toBe(0)
    await expect(clamp).not.toHaveAttribute("data-collapsed")
    link.blur()
  },
}

/* Above 4,000 characters, when folded it shows only the start, cut at a space; when open, all the text. */
export const HugePreview: Story = {
  name: "Huge text (only the start when folded)",
  render: () => (
    <LongMessage
      side="end"
      previewLength={4000}
      bodyClassName="text-sm leading-[22px] whitespace-pre-wrap"
    >
      {BRIEFING.repeat(6)}
    </LongMessage>
  ),
  play: async ({ canvas, canvasElement }) => {
    const clamp = clampOf(canvasElement)
    const shown = clamp.textContent ?? ""
    await expect(shown.length).toBeLessThanOrEqual(4001)
    await expect(shown.length).toBeGreaterThan(3900)
    await expect(shown).toMatch(/\S…$/)
    await expect(BRIEFING.repeat(6)[shown.length - 1]).toMatch(/\s/)
    await userEvent.click(canvas.getByRole("button", { name: "Show more" }))
    await expect(clamp.textContent?.length).toBe(BRIEFING.length * 6)
    await userEvent.click(canvas.getByRole("button", { name: "Show less" }))
  },
}

const MEDIUM = BRIEFING.slice(0, 400)

/* A short preview that fits the lines still gets the button: without it, the rest of the text would be unreachable. */
export const ShortPreview: Story = {
  name: "Short preview that fits the lines",
  render: () => (
    <LongMessage
      side="end"
      previewLength={200}
      bodyClassName="text-sm leading-[22px] whitespace-pre-wrap"
    >
      {MEDIUM}
    </LongMessage>
  ),
  play: async ({ canvas, canvasElement }) => {
    const clamp = clampOf(canvasElement)
    await expect(clamp.textContent?.length).toBeLessThanOrEqual(201)
    await expect(clamp).not.toHaveAttribute("data-collapsed")
    const more = canvas.getByRole("button", { name: "Show more" })
    await expect(more).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(more)
    await expect(clamp.textContent).toBe(MEDIUM)
    await userEvent.click(canvas.getByRole("button", { name: "Show less" }))
    await expect(clamp.textContent?.length).toBeLessThanOrEqual(201)
    canvas.getByRole("button", { name: "Show more" }).blur()
  },
}
