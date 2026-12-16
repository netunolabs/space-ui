import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, spyOn, userEvent, waitFor } from "storybook/test"

import {
  CopyReview,
  type CopyReviewProps,
  type CopySegment,
} from "./copy-review"

const CAPTION: CopySegment[] = [
  {
    id: "verb",
    remove: "Treats",
    insert: "Treat",
    reason: "Agreement",
  },
  " the people you love to the Lumi Holiday Kit: serum, moisturizer and face mask in an exclusive pouch. It comes with ",
  {
    id: "shipping",
    remove: "free shipping",
    insert: "shipping at no cost",
    reason: "Banned term: free",
  },
  " across Brazil until Dec 20. ",
  {
    id: "tone",
    remove: "Hurry, it won't last!",
    insert: "Only a few left.",
    reason: "Brand voice",
  },
]

const FINAL =
  "Treat the people you love to the Lumi Holiday Kit: serum, moisturizer and face mask in an exclusive pouch. It comes with shipping at no cost across Brazil until Dec 20. Hurry, it won't last!"

const meta = {
  title: "AI Chat/Requests/Copy review",
  component: CopyReview,
  tags: ["autodocs"],
  args: {
    label: "Holiday Kit caption review",
    segments: CAPTION,
    onValueChange: fn(),
    onModeChange: fn(),
    onApply: fn(),
    onReviewAgain: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-[min(744px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CopyReview>

export default meta
type Story = StoryObj<typeof meta>

const announcer = (root: HTMLElement) =>
  root.querySelector("[data-slot=request-announcer]")

const toolbar = (root: HTMLElement) =>
  root.querySelector("[data-slot=copy-change-toolbar]")

const KEYS =
  "Shortcuts: J and K move between suggestions, A accepts, R declines"

/* Click or focus opens Accept and Decline with the reason; J and K move, Esc closes. */
export const Pending: Story = {
  name: "Pending suggestion",
  play: async ({ canvas, canvasElement }) => {
    const first = canvas.getByRole("button", { name: /Treats/ })
    const second = canvas.getByRole("button", { name: /free shipping/ })
    await expect(first).toHaveAttribute(
      "aria-description",
      "Suggestion: Agreement",
    )
    await expect(canvas.getByText("3 suggestions")).toBeVisible()
    const hint = canvas.getByTitle(KEYS)
    await expect(hint.querySelector(".sr-only")).toHaveTextContent(KEYS)
    await expect(hint.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    )

    await userEvent.click(first)
    await expect(
      canvas.getByRole("group", { name: "Suggestion" }),
    ).toBeVisible()
    await expect(toolbar(canvasElement)).toHaveTextContent("Agreement")

    await userEvent.keyboard("j")
    await expect(second).toHaveFocus()
    await expect(toolbar(canvasElement)).toHaveTextContent("Banned term: free")

    await userEvent.keyboard("{Escape}")
    await expect(toolbar(canvasElement)).toBeNull()

    await userEvent.keyboard("k")
    await expect(first).toHaveFocus()
    await expect(toolbar(canvasElement)).toHaveTextContent("Agreement")

    await userEvent.tab()
    await expect(canvas.getByRole("button", { name: "Accept" })).toHaveFocus()
    await userEvent.keyboard("{Escape}")
    await expect(toolbar(canvasElement)).toBeNull()
    await expect(first).toHaveFocus()

    await userEvent.keyboard("{Enter}")
    await expect(toolbar(canvasElement)).toHaveTextContent("Agreement")
  },
}

/* The A key accepts the open suggestion and focus moves to the next pending one. */
export const Accepted: Story = {
  name: "Accepted",
  args: { defaultValue: { verb: "accepted" } },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(canvas.getByText("2 suggestions")).toBeVisible()
    await expect(canvas.getByText(/1 accepted/)).toBeVisible()
    await expect(canvas.queryByText("Treats")).toBeNull()

    const fee = canvas.getByRole("button", { name: /free shipping/ })
    await userEvent.click(fee)
    await userEvent.keyboard("a")
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      verb: "accepted",
      shipping: "accepted",
    })
    await expect(announcer(canvasElement)).toHaveTextContent(
      "1 suggestion left.",
    )
    await expect(
      canvas.getByRole("button", { name: /Hurry, it won't/ }),
    ).toHaveFocus()
    await expect(canvas.queryByText("free shipping")).toBeNull()
  },
}

/* Declining from the bar button or with the R key: the original excerpt comes back, unmarked. */
export const Rejected: Story = {
  name: "Declined",
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: /Treats/ }))
    await userEvent.click(canvas.getByRole("button", { name: "Decline" }))
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      verb: "rejected",
    })
    await expect(canvas.getByText("Treats")).toBeVisible()
    await expect(announcer(canvasElement)).toHaveTextContent(
      "2 suggestions left.",
    )

    await userEvent.click(
      canvas.getByRole("button", { name: /Hurry, it won't/ }),
    )
    await userEvent.keyboard("r")
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      verb: "rejected",
      tone: "rejected",
    })
    await expect(canvas.queryByText("Only a few left.")).toBeNull()
    await expect(canvas.getByText(/Hurry, it won't last!/)).toBeVisible()
    await expect(announcer(canvasElement)).toHaveTextContent(
      "1 suggestion left.",
    )
    await expect(canvas.getByText(/2 declined/)).toBeVisible()
    await userEvent.keyboard("{Escape}")
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

export const AllResolved: Story = {
  name: "All resolved",
  args: {
    defaultValue: { verb: "accepted", shipping: "accepted", tone: "rejected" },
  },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(canvas.getByText("All reviewed")).toBeVisible()
    await expect(
      canvas.queryByRole("button", { name: "Accept all" }),
    ).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=copy-review-text]"),
    ).toHaveTextContent(FINAL)

    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const copy = canvas.getByRole("button", { name: "Copy" })
    await userEvent.click(copy)
    await expect(write).toHaveBeenCalledWith(FINAL)
    await waitFor(() => expect(copy).toHaveAccessibleName("Copied"))
    await expect(
      canvasElement.querySelector("[data-slot=copy-announcer]"),
    ).toHaveTextContent("Text copied")
    write.mockRestore()

    await userEvent.click(
      canvas.getByRole("button", { name: "Apply to the post" }),
    )
    await expect(args.onApply).toHaveBeenCalledWith(FINAL)
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Accept all keeps what was already declined and moves focus to Apply to the post. */
export const AcceptAll: Story = {
  name: "Accept all at once",
  args: { defaultValue: { tone: "rejected" } },
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Accept all" }))
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      verb: "accepted",
      shipping: "accepted",
      tone: "rejected",
    })
    await expect(
      canvas.getByRole("button", { name: "Apply to the post" }),
    ).toHaveFocus()
    await expect(announcer(canvasElement)).toHaveTextContent(
      "All suggestions were reviewed.",
    )
  },
}

/* Decline all keeps what was already accepted and moves focus to Apply to the post. */
export const RejectAll: Story = {
  name: "Decline all at once",
  args: { defaultValue: { verb: "accepted" } },
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Decline all" }))
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      verb: "accepted",
      shipping: "rejected",
      tone: "rejected",
    })
    await expect(canvas.getByText("All reviewed")).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=copy-review-text]"),
    ).toHaveTextContent(/free shipping across Brazil/)
    await expect(
      canvas.getByRole("button", { name: "Apply to the post" }),
    ).toHaveFocus()
    await expect(announcer(canvasElement)).toHaveTextContent(
      "All suggestions were reviewed.",
    )
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* The last line's bar goes past the card's edge: the ChatCard with visible overflow doesn't clip it and it takes the click. */
export const ToolbarPastEdge: Story = {
  name: "Bar near the bottom edge",
  args: { defaultValue: { verb: "accepted" } },
  decorators: [
    (Story) => (
      <div className="pb-12">
        <Story />
      </div>
    ),
  ],
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: /Hurry, it won't/ }),
    )
    const bar = toolbar(canvasElement) as HTMLElement
    const card = canvasElement.querySelector("[data-slot=chat-card]")
    await expect(bar.getBoundingClientRect().bottom).toBeGreaterThan(
      (card as HTMLElement).getBoundingClientRect().bottom,
    )
    const accept = canvas.getByRole("button", { name: "Accept" })
    const box = accept.getBoundingClientRect()
    const hit = document.elementFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2,
    )
    await expect(accept.contains(hit)).toBe(true)
    await userEvent.click(accept)
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      verb: "accepted",
      tone: "accepted",
    })
    await expect(canvas.getByText("Only a few left.")).toBeVisible()
  },
}

/* The app receives the text, updates the post and records the time: the confirmation takes the button's place. */
function ApplyFlow(props: CopyReviewProps) {
  const [appliedAt, setAppliedAt] = React.useState<Date>()
  return (
    <CopyReview
      {...props}
      appliedAt={appliedAt}
      onApply={(text) => {
        props.onApply?.(text)
        return new Promise<void>((resolve) =>
          window.setTimeout(() => {
            setAppliedAt(new Date(2026, 11, 12, 14, 36))
            resolve()
          }, 300),
        )
      }}
    />
  )
}

/* Apply spins until the app finishes; the confirmation is announced and focus goes to Copy. */
export const Applied: Story = {
  name: "Applied to the post",
  args: {
    defaultValue: { verb: "accepted", shipping: "accepted", tone: "rejected" },
  },
  render: (args) => <ApplyFlow {...args} />,
  play: async ({ args, canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Apply to the post" }),
    )
    await expect(args.onApply).toHaveBeenCalledWith(FINAL)
    const done = await canvas.findByText(/Applied to the post at/)
    await expect(done).toHaveTextContent("Applied to the post at 14:36")
    await expect(
      canvas.queryByRole("button", { name: "Apply to the post" }),
    ).toBeNull()
    await waitFor(() =>
      expect(announcer(canvasElement)).toHaveTextContent(
        "Applied to the post.",
      ),
    )
    await expect(canvas.getByRole("button", { name: "Copy" })).toHaveFocus()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* Final text shows the clean result; the review keys are off. */
export const FinalText: Story = {
  name: "Final text",
  args: { defaultValue: { tone: "rejected" }, defaultMode: "final" },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(
      canvas.getByRole("radio", { name: "Final text" }),
    ).toBeChecked()
    await expect(canvasElement.querySelector("del")).toBeNull()
    await expect(
      canvasElement.querySelector("[data-slot=copy-review-text]"),
    ).toHaveTextContent(FINAL)

    await userEvent.click(canvas.getByRole("radio", { name: "Changes" }))
    await expect(args.onModeChange).toHaveBeenCalledWith("changes")
    await expect(canvas.getByRole("button", { name: /Treats/ })).toBeVisible()

    await userEvent.click(canvas.getByRole("radio", { name: "Final text" }))
    await expect(args.onModeChange).toHaveBeenLastCalledWith("final")
    await expect(canvasElement.querySelector("del")).toBeNull()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

/* The post changes while the review is open: the banner appears and the screen reader hears the notice. */
function StaleFlow(props: CopyReviewProps) {
  const [stale, setStale] = React.useState(false)
  React.useEffect(() => {
    const timer = window.setTimeout(() => setStale(true), 200)
    return () => window.clearTimeout(timer)
  }, [])
  return <CopyReview {...props} stale={stale} />
}

export const Stale: Story = {
  name: "Post text changed midway",
  render: (args) => <StaleFlow {...args} />,
  play: async ({ args, canvas, canvasElement }) => {
    await expect(
      await canvas.findByText("The post text changed after this review.", {
        ignore: "script, style, [aria-live], [aria-live] *",
      }),
    ).toBeVisible()
    await waitFor(() =>
      expect(announcer(canvasElement)).toHaveTextContent(
        "The post text changed after this review.",
      ),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Review again" }))
    await expect(args.onReviewAgain).toHaveBeenCalledOnce()
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

const REVISED: CopySegment[] = [
  "Treat the people you love to the Lumi Holiday Kit. It comes with ",
  {
    id: "new-shipping",
    remove: "free shipping",
    insert: "shipping at no cost",
    reason: "Banned term: free",
  },
  " until Dec 20.",
]

/* The app swaps the text and turns off `stale` when the person asks for another review. */
function ReviewAgainFlow(props: CopyReviewProps) {
  const [stale, setStale] = React.useState(true)
  const [segments, setSegments] = React.useState(props.segments)
  return (
    <CopyReview
      {...props}
      segments={segments}
      stale={stale}
      onReviewAgain={() => {
        props.onReviewAgain?.()
        setSegments(REVISED)
        setStale(false)
      }}
    />
  )
}

/* The notice leaves with the button: focus goes to the first suggestion of the new review, not to the body. */
export const ReviewAgain: Story = {
  name: "Review again (focus stays in the review)",
  render: (args) => <ReviewAgainFlow {...args} />,
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Review again" }))
    await expect(args.onReviewAgain).toHaveBeenCalledOnce()
    await expect(canvas.queryByText(/The post text changed/)).toBeNull()
    await expect(
      canvas.getByRole("button", { name: /free shipping/ }),
    ).toHaveFocus()
    await userEvent.keyboard("{Escape}")
    ;(document.activeElement as HTMLElement | null)?.blur()
  },
}

const focusOnRegion: NonNullable<Story["play"]> = async ({ args, canvas }) => {
  await userEvent.click(canvas.getByRole("button", { name: "Review again" }))
  await expect(canvas.queryByText(/The post text changed/)).toBeNull()
  await expect(canvas.getByRole("region", { name: args.label })).toHaveFocus()
  ;(document.activeElement as HTMLElement | null)?.blur()
}

/* In Final text no change takes focus: it goes to the review region, not to the body. */
export const ReviewAgainFinal: Story = {
  name: "Review again in Final text",
  args: { defaultMode: "final" },
  render: (args) => <ReviewAgainFlow {...args} />,
  play: focusOnRegion,
}

/* Nothing pending and the text already applied: without Apply to the post, focus also goes to the region. */
export const ReviewAgainApplied: Story = {
  name: "Review again with the text already applied",
  args: {
    defaultValue: { "new-shipping": "accepted" },
    appliedAt: new Date(2026, 11, 12, 14, 36),
  },
  render: (args) => <ReviewAgainFlow {...args} />,
  play: focusOnRegion,
}

const inside = (inner: Element, outer: Element) => {
  const a = inner.getBoundingClientRect()
  const b = outer.getBoundingClientRect()
  return a.left >= b.left && a.right <= b.right && a.bottom <= b.bottom
}

/* On a 360px screen the header wraps: no control is clipped by the card. */
export const Narrow: Story = {
  name: "Mobile (360px)",
  decorators: [
    (Story) => (
      <div className="w-[328px]">
        <Story />
      </div>
    ),
  ],
  play: async ({ canvas, canvasElement }) => {
    const card = canvasElement.querySelector("[data-slot=chat-card]") as Element
    const controls = [
      canvas.getByText("3 suggestions"),
      canvas.getByRole("button", { name: "Accept all" }),
      canvas.getByRole("button", { name: "Decline all" }),
      canvas.getByRole("radio", { name: "Changes" }),
      canvas.getByRole("radio", { name: "Final text" }),
    ]
    for (const control of controls)
      await expect(inside(control, card)).toBe(true)
    await expect(
      canvas.getByText("3 suggestions").getBoundingClientRect().width,
    ).toBeGreaterThan(40)
  },
}
