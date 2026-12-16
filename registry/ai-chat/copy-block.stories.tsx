import type { Meta, StoryObj } from "@storybook/react-vite"
import { expect, fn, spyOn, userEvent, waitFor } from "storybook/test"

import { AgentMessage } from "./agent-message"
import { CopyBlock } from "./copy-block"
import { clipboardText } from "./mention-pill"

const CAPTION =
  "A gift that cares for those you love. Get the Lumi Holiday Kit in two business days. #holidaygift #skincare"
const HASHTAGS =
  "#holidaygift #skincare #holidaykit #lumicosmetics #selfcare #holidaygifts"
const UTM =
  "https://example.com/holiday-kit?utm_source=instagram&utm_medium=bio&utm_campaign=holiday_kit_2026&utm_content=carousel_1"
const SCRIPT = `Scene 1 (0 to 3 s)
Hands open the Holiday Kit box on a light table.
On-screen text: “The gift that cares”

Scene 2 (3 to 7 s)
Close-up on the serum, the moisturizer and the embroidered pouch.
Voice-over: “Three kinds of care in a single kit.”

Scene 3 (7 to 12 s)
Someone hands the wrapped kit to their mother.
Voice-over: “For the one who cares for you all year long.”

Scene 4 (12 to 16 s)
Screen with price and delivery time.
On-screen text: “$149.00 · free shipping over $150.00 until Dec 20”

Scene 5 (16 to 20 s)
Lumi logo and call to action.
Voice-over: “Lumi Holiday Kit. Arrives in up to 2 business days.”
On-screen text: “Link in bio”

Audio
Light music, no lyrics, low volume during the voice-over.

Reels caption
A gift that cares for those you love. #holidaygift`

const meta = {
  title: "AI Chat/Messages/Copy block",
  component: CopyBlock,
  tags: ["autodocs"],
  args: {
    text: CAPTION,
    label: "Caption",
    limit: 2200,
    announcement: "Caption copied",
    onCopy: fn(),
  },
  argTypes: { variant: { control: "select", options: ["prose", "code"] } },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <AgentMessage agentName="Community manager">
          <Story />
        </AgentMessage>
      </div>
    ),
  ],
} satisfies Meta<typeof CopyBlock>

export default meta
type Story = StoryObj<typeof meta>

const blockOf = (root: HTMLElement) =>
  root.querySelector("[data-slot=copy-block]") as HTMLElement

/* The label comes from the markdown fence; the counter is the platform's limit. */
export const WithLabel: Story = {
  name: "With label",
  play: async ({ canvas, canvasElement }) => {
    const block = blockOf(canvasElement)
    await expect(getComputedStyle(block).borderTopLeftRadius).toBe("10px")
    const header = block.firstElementChild as HTMLElement
    await expect(header.getBoundingClientRect().height).toBe(32)
    await expect(header).toHaveClass("select-none")
    await expect(canvas.getByText("Caption")).toHaveClass("font-medium")
    await expect(canvas.getByText("107/2,200")).toBeVisible()
    await expect(canvas.getByText("107 of 2,200 characters")).toHaveClass(
      "sr-only",
    )
  },
}

/* Without a label, the button floats in the corner and the text leaves room for it. */
export const NoLabel: Story = {
  name: "Without label",
  args: { text: HASHTAGS, label: undefined, limit: undefined },
  play: async ({ canvas }) => {
    const copy = canvas.getByRole("button", { name: "Copy" })
    const text = canvas.getByText(HASHTAGS)
    await expect(copy.getBoundingClientRect().top).toBeLessThan(
      text.getBoundingClientRect().top + 8,
    )
    await expect(getComputedStyle(text).paddingRight).toBe("72px")
  },
}

/* Links and code use mono and don't wrap: the block scrolls sideways and joins the Tab order. */
export const CodeNoWrap: Story = {
  name: "UTM link, no wrapping",
  args: {
    text: UTM,
    label: "UTM link",
    variant: "code",
    limit: undefined,
    announcement: "Link copied",
  },
  play: async ({ canvas }) => {
    const wrap = canvas.getByRole("button", { name: "Wrap lines" })
    await expect(wrap).toHaveAttribute("aria-pressed", "false")
    const region = await canvas.findByRole("region", {
      name: "UTM link, scroll to read",
    })
    await expect(region).toHaveAttribute("tabindex", "0")
    await expect(region.scrollWidth).toBeGreaterThan(region.clientWidth)
    await expect(getComputedStyle(canvas.getByText(UTM)).fontFamily).toMatch(
      /Geist Mono|monospace/,
    )
  },
}

/* When on, wrapping fits the link to the width and the button stays pressed. */
export const Wrapped: Story = {
  name: "Line wrapping on",
  args: {
    text: UTM,
    label: "UTM link",
    variant: "code",
    limit: undefined,
    announcement: "Link copied",
  },
  play: async ({ canvas, canvasElement }) => {
    const wrap = canvas.getByRole("button", { name: "Wrap lines" })
    await userEvent.click(wrap)
    await expect(wrap).toHaveAttribute("aria-pressed", "true")
    await expect(blockOf(canvasElement)).toHaveAttribute("data-wrap", "true")
    await waitFor(() => expect(canvas.queryByRole("region")).toBeNull())
    await userEvent.unhover(wrap)
    wrap.blur()
  },
}

/* Copying swaps the icon for the check for 2 s and the screen reader hears "Caption copied". */
export const Copied: Story = {
  name: "Copied",
  play: async ({ args, canvas, canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const copy = canvas.getByRole("button", { name: "Copy" })
    await userEvent.click(copy)
    await expect(write).toHaveBeenCalledWith(CAPTION)
    await waitFor(() => expect(copy).toHaveAccessibleName("Copied"))
    await expect(args.onCopy).toHaveBeenCalledWith(CAPTION)
    await expect(
      canvasElement.querySelector("[data-slot=copy-announcer]"),
    ).toHaveTextContent("Caption copied")
    write.mockRestore()
    copy.blur()
  },
}

/* Up to 360px, with scrolling and a faded end; at the end of the scroll the fade disappears. */
export const LongScroll: Story = {
  name: "Long with scrolling",
  args: {
    text: SCRIPT,
    label: "Script",
    limit: undefined,
    announcement: "Script copied",
  },
  play: async ({ canvas, canvasElement }) => {
    const region = await canvas.findByRole("region", {
      name: "Script, scroll to read",
    })
    await expect(region.getBoundingClientRect().height).toBe(360)
    const fade = region.querySelector("[aria-hidden=true]") as HTMLElement
    await expect(fade).not.toHaveAttribute("data-end")
    region.scrollTop = region.scrollHeight
    await waitFor(() => expect(fade).toHaveAttribute("data-end", "true"))
    region.scrollTop = 0
    await waitFor(() => expect(fade).not.toHaveAttribute("data-end"))
    await expect(blockOf(canvasElement)).toBeVisible()
  },
}

/* The script still arriving: as it grows in place, the block becomes a scrollable region and the end fades again. */
export const Growing: Story = {
  name: "Text that grows",
  args: {
    text: SCRIPT.split("\n\n").slice(0, 2).join("\n\n"),
    label: "Script",
    limit: undefined,
    announcement: "Script copied",
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.queryByRole("region")).toBeNull()
    const text = canvas.getByText(/Scene 1/)
    ;(text.firstChild as Text).data = SCRIPT
    const region = await canvas.findByRole("region", {
      name: "Script, scroll to read",
    })
    await expect(region.getBoundingClientRect().height).toBe(360)
    const fadeOf = () => region.querySelector("[aria-hidden=true]")
    await waitFor(() => expect(fadeOf()).toBeTruthy())
    await waitFor(() => expect(fadeOf()).not.toHaveAttribute("data-end"))
    await expect(blockOf(canvasElement)).toBeVisible()
  },
}

/* Over the limit: the counter turns red and says by how much. */
export const OverLimit: Story = {
  name: "With character counter",
  args: {
    text: "Lumi Holiday Kit with free shipping and bonus gift",
    label: "Ad headline",
    limit: 40,
    announcement: "Headline copied",
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText("50/40 · over by 10")).toBeVisible()
    const counter = canvasElement.querySelector(
      "[data-slot=copy-block-counter]",
    )
    await expect(counter).toHaveAttribute("data-over", "true")
    await expect(counter).toHaveClass("data-over:text-status-danger-text")
  },
}

/* A selection over the block takes only the text in the clean copy too: the label and the counter stay out, as in the native one. */
export const SelectedWithHeader: Story = {
  name: "Selected along with the header",
  render: (args) => (
    <>
      <p data-testid="intro">I wrote the carousel caption:</p>
      <CopyBlock {...args} />
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    const range = document.createRange()
    range.setStartBefore(canvas.getByTestId("intro"))
    range.setEndAfter(blockOf(canvasElement))
    await expect(clipboardText(range)).toBe(
      `I wrote the carousel caption:\n\n${CAPTION}`,
    )
  },
}
