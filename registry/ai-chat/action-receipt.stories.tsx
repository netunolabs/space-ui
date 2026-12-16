import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { ActionReceipt, type ActionReceiptProps } from "./action-receipt"

const now = new Date("2026-12-10T10:14:00")
const inMinutes = (minutes: number) =>
  new Date(now.getTime() + minutes * 60_000)

const frame = (width: string) => `${width} rounded-xl p-3 ring-1 ring-border`

const postDetails = [
  { label: "Post", value: "Holiday Kit carousel, 5 images" },
  {
    label: "Caption",
    value:
      "A gift that cares for the ones you love. #holidaygift #lumicosmetics",
  },
  { label: "Published", value: "Thu, Dec 10, 18:02" },
  { label: "ID on Instagram", value: "17984 2231 0457 8812", mono: true },
]

const meta = {
  title: "AI Chat/Work/Action receipt",
  component: ActionReceipt,
  tags: ["autodocs"],
  args: {
    children: "Replied to 12 comments on Instagram at 15:40",
    now,
  },
  argTypes: {
    status: {
      control: "inline-radio",
      options: ["done", "pending", "failed", "undone"],
    },
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className={frame(
          parameters.narrow ? "w-[360px]" : "w-[min(784px,calc(100vw-2rem))]",
        )}
      >
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ActionReceipt>

export default meta
type Story = StoryObj<typeof meta>

const receipt = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=action-receipt]") as HTMLElement

const mark = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=icon-box]") as HTMLElement

/* The note exists twice, beside and below; the width decides which one shows. */
const shownNote = (root: HTMLElement, text: string) =>
  within(root)
    .getAllByText(text)
    .find((note) => note.checkVisibility())

const live = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[aria-live=polite]") as HTMLElement

/* The budget goes back right away, without confirmation: the app switches the receipt to `undone`. */
function UndoableBudget(
  props: Partial<React.ComponentProps<typeof ActionReceipt>>,
) {
  const [undone, setUndone] = React.useState(false)
  if (undone)
    return (
      <ActionReceipt
        {...props}
        status="undone"
        undoneAt={new Date("2026-12-10T10:15:00")}
      >
        Holiday 2026 campaign budget went back to $1,200/day
      </ActionReceipt>
    )
  return (
    <ActionReceipt
      {...props}
      meta="Approved by you"
      undoUntil={inMinutes(9)}
      onUndo={() => setUndone(true)}
    >
      Holiday 2026 campaign budget changed to $1,600/day at 10:14
    </ActionReceipt>
  )
}

/* The link opens in a new tab; the arrow opens the post, the replies and who approved. */
export const Done: Story = {
  name: "Done",
  args: {
    link: {
      href: "https://www.instagram.com/lumicosmetics/",
      label: "View replies",
    },
    meta: "Approved by you",
    details: [
      { label: "Post", value: "Holiday Kit carousel" },
      { label: "Replies", value: "12, all about delivery and coupons" },
      { label: "Approved", value: "by you, Thu, Dec 10, 15:38" },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(receipt(canvasElement)).toHaveAttribute("data-status", "done")
    const toggle = canvas.getByRole("button", {
      name: "Replied to 12 comments on Instagram at 15:40",
    })
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(toggle)
    await waitFor(() =>
      expect(
        canvas.getByText("12, all about delivery and coupons"),
      ).toBeVisible(),
    )
    await userEvent.click(toggle)
    await waitFor(() => expect(canvas.queryByText("Replies")).toBeNull())
    const link = canvas.getByRole("link", {
      name: "View replies (opens in a new tab)",
    })
    await expect(link).toHaveAttribute("target", "_blank")
    await expect(link).toHaveAttribute("rel", "noopener noreferrer")
    await expect(mark(canvasElement)).toHaveAttribute("data-tone", "success")
    await expect(shownNote(canvasElement, "Approved by you")).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=work-row-title]"),
    ).toHaveAttribute("title", "Replied to 12 comments on Instagram at 15:40")
    toggle.blur()
    await userEvent.tab()
    await expect(toggle).toHaveFocus()
    await userEvent.tab()
    await expect(link).toHaveFocus()
    link.blur()
  },
}

/* The button counts the minutes left, as a number on screen and spelled out in the name. */
export const UndoAvailable: Story = {
  name: "Undo available (with countdown)",
  args: {
    children: "Holiday 2026 campaign budget changed to $1,600/day at 10:14",
    meta: "Approved by you",
    undoUntil: inMinutes(9),
    onUndo: fn(),
    details: [
      { label: "Before", value: "$1,200.00 a day" },
      { label: "After", value: "$1,600.00 a day" },
      { label: "ID in Meta Ads", value: "120214 556 093 0417", mono: true },
    ],
  },
  play: async ({ args, canvas }) => {
    const undo = canvas.getByRole("button", {
      name: "Undo, 9 minutes left",
    })
    await expect(undo).toHaveTextContent("Undo (9 min)")
    await expect(undo.getBoundingClientRect().height).toBe(24)
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: /^Holiday 2026 campaign budget/ }),
    ).toHaveFocus()
    await userEvent.tab()
    await expect(undo).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onUndo).toHaveBeenCalledOnce()
    undo.blur()
  },
}

/* Undoing switches the receipt right away: the back arrow, the time, the focus on the receipt and the announcement. */
export const Undone: Story = {
  name: "Undone",
  render: (args) => <UndoableBudget now={args.now} />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Undo, 9 minutes left" }),
    )
    await waitFor(() =>
      expect(receipt(canvasElement)).toHaveAttribute("data-status", "undone"),
    )
    await expect(receipt(canvasElement)).toHaveFocus()
    await expect(canvas.queryByRole("button")).toBeNull()
    await expect(shownNote(canvasElement, "Undone at 10:15")).toBeVisible()
    await expect(mark(canvasElement)).toHaveAttribute("data-tone", "inherit")
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent(
        "Holiday 2026 campaign budget went back to $1,200/day, Undone at 10:15",
      ),
    )
    receipt(canvasElement).blur()
  },
}

const appRef = React.createRef<HTMLDivElement>()

/* An app `ref` goes along with the receipt's own: the focus still returns to it after Undo. */
export const UndoWithAppRef: Story = {
  name: "Undone with an app ref",
  render: (args) => <UndoableBudget now={args.now} ref={appRef} />,
  play: async ({ canvas, canvasElement }) => {
    await expect(appRef.current).toBe(receipt(canvasElement))
    await userEvent.click(
      canvas.getByRole("button", { name: "Undo, 9 minutes left" }),
    )
    await waitFor(() =>
      expect(receipt(canvasElement)).toHaveAttribute("data-status", "undone"),
    )
    await expect(receipt(canvasElement)).toHaveFocus()
    receipt(canvasElement).blur()
  },
}

/* The app only changes `status`, with no `undoneAt` and the same text: it is announced anyway. */
function UndoSameText({ now: clock }: Pick<ActionReceiptProps, "now">) {
  const [undone, setUndone] = React.useState(false)
  return (
    <ActionReceipt
      now={clock}
      status={undone ? "undone" : "done"}
      undoUntil={inMinutes(9)}
      onUndo={() => setUndone(true)}
    >
      Holiday Kit carousel caption changed
    </ActionReceipt>
  )
}

export const UndoneSameText: Story = {
  name: "Undone without a time, with the same text",
  render: (args) => <UndoSameText now={args.now} />,
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(
      canvas.getByRole("button", { name: "Undo, 9 minutes left" }),
    )
    await waitFor(() =>
      expect(receipt(canvasElement)).toHaveAttribute("data-status", "undone"),
    )
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent(
        "Holiday Kit carousel caption changed",
      ),
    )
    receipt(canvasElement).blur()
  },
}

/* Without undo, the opposite action sits at the end; the arrow opens before and after and the ID. */
export const Irreversible: Story = {
  name: "Irreversible",
  args: {
    children: "Published to Instagram at 18:02",
    link: {
      href: "https://www.instagram.com/p/holiday-kit/",
      label: "View post",
    },
    meta: "Approved by you",
    action: { label: "Delete post", onClick: fn() },
    details: postDetails,
  },
  play: async ({ args, canvas }) => {
    const remove = canvas.getByRole("button", { name: "Delete post" })
    await userEvent.click(remove)
    await expect(args.action?.onClick).toHaveBeenCalledOnce()
    const toggle = canvas.getByRole("button", {
      name: "Published to Instagram at 18:02",
    })
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(canvas.queryByText("ID on Instagram")).toBeNull()
    toggle.focus()
    await userEvent.keyboard("{Enter}")
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await waitFor(() =>
      expect(canvas.getByText("17984 2231 0457 8812")).toBeVisible(),
    )
    await expect(canvas.getByText("17984 2231 0457 8812")).toHaveClass(
      "font-mono",
    )
    await expect(canvas.getByText("ID on Instagram").tagName).toBe("DT")
    toggle.blur()
  },
}

/* Failed: the red X, the reason beside it and the action that fixes it. */
export const Failed: Story = {
  name: "Failed with a reason",
  args: {
    status: "failed",
    children: "Not published to Instagram",
    meta: "the account lost permission to publish",
    action: { label: "Reconnect account", onClick: fn() },
    announce: true,
  },
  play: async ({ args, canvas, canvasElement }) => {
    await expect(mark(canvasElement)).toHaveAttribute("data-tone", "danger")
    await expect(
      canvasElement.querySelector("[data-slot=work-row-header]"),
    ).toHaveAttribute("data-tone", "strong")
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent(
        "Not published to Instagram, the account lost permission to publish",
      ),
    )
    await userEvent.click(
      canvas.getByRole("button", { name: "Reconnect account" }),
    )
    await expect(args.action?.onClick).toHaveBeenCalledOnce()
    canvas.getByRole("button", { name: "Reconnect account" }).blur()
  },
}

/* Until the platform confirms, the icon spins and the note says what is missing. */
export const Pending: Story = {
  name: "Waiting for the platform to confirm",
  args: {
    status: "pending",
    children: "Publishing to Instagram",
    meta: "waiting for Instagram to confirm",
    announce: true,
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(receipt(canvasElement)).toHaveAttribute(
      "data-status",
      "pending",
    )
    const spinner = canvasElement.querySelector("[data-slot=spinner]")
    await expect(spinner).toHaveAttribute("aria-hidden", "true")
    await expect(canvas.queryByRole("button")).toBeNull()
    await waitFor(() =>
      expect(live(canvasElement)).toHaveTextContent(
        "Publishing to Instagram, waiting for Instagram to confirm",
      ),
    )
  },
}

/* At 360px the sentence truncates and the note goes away; Undo stays. */
export const Mobile: Story = {
  name: "On a phone",
  parameters: { narrow: true },
  render: (args) => <UndoableBudget now={args.now} />,
  play: async ({ canvas, canvasElement }) => {
    const title = canvasElement.querySelector(
      "[data-slot=work-row-title]",
    ) as HTMLElement
    await expect(title.scrollWidth).toBeGreaterThan(title.clientWidth)
    await expect(title).toHaveAttribute(
      "title",
      "Holiday 2026 campaign budget changed to $1,600/day at 10:14",
    )
    await expect(
      within(receipt(canvasElement)).getByText("Approved by you"),
    ).not.toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Undo, 9 minutes left" }),
    ).toBeVisible()
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
      canvasElement.clientWidth + 1,
    )
  },
}

/* The story clock moves with the `clock` event (minutes passed), without a timer. */
function CountingDown(
  props: Partial<React.ComponentProps<typeof ActionReceipt>>,
) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [passed, setPassed] = React.useState(0)
  React.useEffect(() => {
    const node = ref.current
    const advance = (event: Event) =>
      setPassed((event as CustomEvent<number>).detail)
    node?.addEventListener("clock", advance)
    return () => node?.removeEventListener("clock", advance)
  }, [])
  return (
    <div ref={ref} data-clock>
      <ActionReceipt
        {...props}
        now={inMinutes(passed)}
        undoUntil={inMinutes(9)}
        meta="Approved by you"
      >
        Holiday 2026 campaign budget changed to $1,600/day at 10:14
      </ActionReceipt>
    </div>
  )
}

/* The countdown drops in the text and in the name; at the end the button goes away and the focus stays on the receipt. */
export const UndoExpires: Story = {
  name: "Undo deadline ends",
  render: () => <CountingDown onUndo={fn()} />,
  play: async ({ canvas, canvasElement }) => {
    const clock = (minutes: number) =>
      canvasElement
        .querySelector("[data-clock]")
        ?.dispatchEvent(new CustomEvent("clock", { detail: minutes }))
    const undo = canvas.getByRole("button", {
      name: "Undo, 9 minutes left",
    })
    clock(1)
    await waitFor(() =>
      expect(undo).toHaveAccessibleName("Undo, 8 minutes left"),
    )
    await expect(undo).toHaveTextContent("Undo (8 min)")
    clock(8)
    await waitFor(() =>
      expect(undo).toHaveAccessibleName("Undo, 1 minute left"),
    )
    undo.focus()
    clock(9)
    await waitFor(() =>
      expect(canvas.queryByRole("button", { name: /^Undo/ })).toBeNull(),
    )
    await waitFor(() => expect(receipt(canvasElement)).toHaveFocus())
    receipt(canvasElement).blur()
  },
}

/* Without `now`, server and client each count on their own clock: a minute that turns in between can't diverge from the HTML. */
export const Hydrated: Story = {
  name: "Undo, hydrated after the server",
  render: () => <div data-testid="ssr" />,
  play: async ({ canvas }) => {
    const receipt = (
      <ActionReceipt
        undoUntil={Date.now() + 8 * 60_000 + 1000}
        onUndo={() => undefined}
      >
        Holiday 2026 campaign budget changed to $1,600/day
      </ActionReceipt>
    )
    const host = canvas.getByTestId("ssr")
    host.innerHTML = renderToString(receipt)
    const realNow = Date.now
    Date.now = () => realNow() + 2000
    const errors: string[] = []
    const root = hydrateRoot(host, receipt, {
      onRecoverableError: (error) => errors.push(String(error)),
    })
    try {
      const undo = await within(host).findByRole("button", {
        name: "Undo, 8 minutes left",
      })
      await expect(undo).toHaveTextContent("Undo (8 min)")
      await new Promise((resolve) => setTimeout(resolve, 100))
      await expect(errors).toEqual([])
    } finally {
      Date.now = realNow
      root.unmount()
    }
  },
}
