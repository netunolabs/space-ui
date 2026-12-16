import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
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
import { MessageActions, MessageMoreMenu } from "./message-actions"
import { FeedbackThumbs, ResponseFeedback } from "./response-feedback"
import { UserMessage, UserMessageActions } from "./user-message"

const meta = {
  title: "AI Chat/Messages/Message action bar",
  component: MessageActions,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-[min(468px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MessageActions>

export default meta
type Story = StoryObj<typeof meta>

const NOW = "2026-12-10T14:40:00-03:00"
const SENT = "2026-12-10T14:32:00-03:00"
const REPLY =
  "I reviewed the three captions. I replaced “ready to gift” with “gift-wrapped” in the first one, which sounds more natural."
const LINK = "https://example.com/c/holiday-kit#m-42"
const quote = fn()
const retry = fn()

type ReplyProps = Partial<React.ComponentProps<typeof AgentMessageActions>>

/* The real thumbs (Response feedback): without the panel, the thumbs down only marks. */
function Reply(props: ReplyProps) {
  return (
    <ResponseFeedback>
      <AgentMessage
        agentName="Copy editor"
        actions={
          <AgentMessageActions
            text={REPLY}
            time={SENT}
            now={NOW}
            onRetry={() => {}}
            onRetryWith={() => {}}
            feedback={<FeedbackThumbs />}
            link={LINK}
            onQuote={() => {}}
            plainText={REPLY}
            {...props}
          />
        }
      >
        <p>{REPLY}</p>
      </AgentMessage>
    </ResponseFeedback>
  )
}

const barOf = (root: HTMLElement) =>
  root.querySelector("[data-slot=message-actions]") as HTMLElement

const opacityOf = (node: HTMLElement) => getComputedStyle(node).opacity

/* Outside hover and focus the bar hides, but its space stays: the conversation doesn't jump. */
export const Hidden: Story = {
  name: "Hidden",
  render: () => <Reply />,
  play: async ({ canvas, canvasElement }) => {
    const bar = barOf(canvasElement)
    await expect(opacityOf(bar)).toBe("0")
    await expect(bar.getBoundingClientRect().height).toBe(24)
    await userEvent.tab()
    await expect(canvas.getByRole("button", { name: "Copy" })).toHaveFocus()
    await waitFor(() => expect(opacityOf(bar)).toBe("1"))
    await userEvent.tab({ shift: true })
    await waitFor(() => expect(opacityOf(bar)).toBe("0"))
  },
}

/* The pointer waits 400 ms for the tooltip; keyboard focus reveals the bar as hover does, and the tooltip comes below. */
export const OnHover: Story = {
  name: "Visible on hover or focus",
  render: () => <Reply />,
  play: async ({ canvas, canvasElement }) => {
    const bar = barOf(canvasElement)
    const copy = canvas.getByRole("button", { name: "Copy" })
    /* Up to 400 ms after a tooltip closes (the previous story's), the next one opens at once: wait for it to cool down. */
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull())
    await new Promise((resolve) => setTimeout(resolve, 450))
    const start = performance.now()
    await userEvent.hover(copy)
    await new Promise((resolve) => setTimeout(resolve, 250))
    await expect(screen.queryByRole("tooltip")).toBeNull()
    const late = await screen.findByRole("tooltip", { name: "Copy" })
    await expect(performance.now() - start).toBeGreaterThanOrEqual(400)
    await expect(late).toHaveAttribute("data-open")
    await userEvent.unhover(copy)
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull())
    await userEvent.tab()
    await userEvent.tab()
    await expect(
      canvas.getByRole("button", { name: "Try again" }),
    ).toHaveFocus()
    await waitFor(() => expect(opacityOf(bar)).toBe("1"))
    const tip = await screen.findByRole("tooltip", { name: "Try again" })
    await waitFor(() => expect(tip).toBeVisible())
    await expect(tip.dataset.side).toBe("bottom")
  },
}

/* When marked, the thumb is filled in the text color with no background; the other stays outlined. */
export const Rated: Story = {
  name: "Rated (filled thumb, no background)",
  render: () => <Reply reveal="always" />,
  play: async ({ canvas }) => {
    const up = canvas.getByRole("button", { name: "Good reply" })
    await userEvent.click(up)
    await expect(up).toHaveAttribute("aria-pressed", "true")
    await expect(getComputedStyle(up).backgroundColor).toBe("rgba(0, 0, 0, 0)")
    await expect(up.querySelector(".tabler-icon-thumb-up-filled")).toBeTruthy()
    const down = canvas.getByRole("button", { name: "Bad reply" })
    await expect(down).toHaveAttribute("aria-pressed", "false")
    await userEvent.unhover(up)
    up.blur()
    await expect(getComputedStyle(up).backgroundColor).toBe("rgba(0, 0, 0, 0)")
  },
}

/* On the person's message the bar sits on the right and the time comes first. */
export const OnUserMessage: Story = {
  name: "On the person's message",
  render: () => (
    <UserMessage
      text="Can you schedule the carousel for Friday at 18:00?"
      actions={
        <UserMessageActions
          text="Can you schedule the carousel for Friday at 18:00?"
          time="2026-12-10T14:31:00-03:00"
          now={NOW}
          onEdit={() => {}}
          link={LINK}
          reveal="always"
        />
      }
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const bar = barOf(canvasElement)
    await expect(bar.firstElementChild?.tagName).toBe("TIME")
    await expect(bar.firstElementChild).toHaveTextContent("14:31")
    await expect(bar.firstElementChild).toHaveAttribute(
      "title",
      "Thursday, December 10, 2026, 14:31",
    )
    const names = within(bar)
      .getAllByRole("button")
      .map((button) => button.getAttribute("aria-label"))
    await expect(names).toEqual(["Copy", "Edit", "More actions"])
    const bubble = canvas
      .getByText(/Can you schedule/)
      .closest("[data-slot=long-message]") as HTMLElement
    await expect(bar.getBoundingClientRect().right).toBe(
      bubble.getBoundingClientRect().right - 12,
    )
  },
}

/* Touch has no hover: the bar is always in view, with 40 × 32 px targets and 20 px icons. */
export const Touch: Story = {
  name: "Always visible on touch",
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  render: () => <Reply touch />,
  play: async ({ canvas, canvasElement }) => {
    const bar = barOf(canvasElement)
    await expect(opacityOf(bar)).toBe("1")
    await expect(bar.getBoundingClientRect().height).toBe(32)
    const copy = canvas.getByRole("button", { name: "Copy" })
    await expect(copy.getBoundingClientRect().width).toBe(40)
    await expect(copy.getBoundingClientRect().height).toBe(32)
    await expect(copy.querySelector("svg")?.getBoundingClientRect().width).toBe(
      20,
    )
  },
}

/* Copying swaps the icon for the check for 2 s and the screen reader hears "Copied". */
export const Copied: Story = {
  name: "Copied (check for 2 s)",
  render: () => <Reply reveal="always" />,
  play: async ({ canvas, canvasElement }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const copy = canvas.getByRole("button", { name: "Copy" })
    await userEvent.click(copy)
    await expect(write).toHaveBeenCalledWith(REPLY)
    await waitFor(() => expect(copy).toHaveAccessibleName("Copied"))
    await expect(copy).toHaveAttribute("data-copy-state", "copied")
    await userEvent.hover(copy)
    const tip = await screen.findByRole("tooltip", { name: "Copied" })
    await waitFor(() => expect(tip).toBeVisible())
    await expect(
      canvasElement.querySelector("[data-slot=copy-announcer]"),
    ).toHaveTextContent("Copied")
    write.mockRestore()
  },
}

/* "More" opens the menu on the bar's side; Esc closes it and returns focus to the button. */
export const MoreMenuOpen: Story = {
  name: "“More” menu open",
  decorators: [
    (Story) => (
      <div className="pb-44">
        <Story />
      </div>
    ),
  ],
  render: () => <Reply reveal="always" />,
  play: async ({ canvas }) => {
    const more = canvas.getByRole("button", { name: "More actions" })
    await userEvent.hover(more)
    const tip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tip).toBeVisible())
    await expect(tip).toHaveTextContent(/^More$/)
    await expect(tip.dataset.align).toBe("start")
    await expect(more).toHaveAccessibleName("More actions")
    await userEvent.click(more)
    const menu = await screen.findByRole("menu")
    const items = within(menu).getAllByRole("menuitem")
    await expect(items.map((item) => item.textContent)).toEqual([
      "Copy message link",
      "Quote in the conversation",
      "Copy as plain text",
    ])
    await expect(menu).toHaveTextContent("Today, 14:32")
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(menu).not.toBeVisible())
    await expect(more).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    const reopened = await screen.findByRole("menu")
    await waitFor(() => expect(reopened).toBeVisible())
    await userEvent.keyboard("{ArrowDown}")
    await waitFor(() =>
      expect(
        within(reopened).getByRole("menuitem", {
          name: "Quote in the conversation",
        }),
      ).toHaveAttribute("data-highlighted"),
    )
  },
}

const withToaster: Story["decorators"] = [
  (Story) => (
    <>
      <Story />
      <Toaster />
    </>
  ),
]

const toasts = () => screen.getByRole("region", { name: "Notifications" })

/* Copying from the menu confirms in a toast; quoting hands the message to the app. */
export const CopyFromMenu: Story = {
  name: "Copy from the menu",
  decorators: withToaster,
  render: () => <Reply reveal="always" onQuote={quote} />,
  play: async ({ canvas }) => {
    quote.mockClear()
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const more = canvas.getByRole("button", { name: "More actions" })
    await userEvent.click(more)
    await userEvent.click(
      await screen.findByRole("menuitem", {
        name: "Quote in the conversation",
      }),
    )
    await expect(quote).toHaveBeenCalledOnce()
    await userEvent.click(more)
    await userEvent.click(
      await screen.findByRole("menuitem", {
        name: "Copy as plain text",
      }),
    )
    await expect(write).toHaveBeenLastCalledWith(REPLY)
    await expect(await within(toasts()).findByText("Copied")).toBeVisible()
    await userEvent.click(more)
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Copy message link" }),
    )
    await expect(write).toHaveBeenLastCalledWith(LINK)
    await expect(
      await within(toasts()).findByText("Message link copied"),
    ).toBeVisible()
    write.mockRestore()
  },
}

/* Without the clipboard, the button and the menu toast say it didn't work. */
export const CopyFailed: Story = {
  name: "Couldn't copy",
  decorators: withToaster,
  render: () => <Reply reveal="always" />,
  play: async ({ canvas }) => {
    const write = spyOn(navigator.clipboard, "writeText").mockRejectedValue(
      new Error("denied"),
    )
    const copy = canvas.getByRole("button", { name: "Copy" })
    await userEvent.click(copy)
    await waitFor(() => expect(copy).toHaveAccessibleName("Couldn't copy"))
    await expect(copy).toHaveAttribute("data-copy-state", "failed")
    await userEvent.click(canvas.getByRole("button", { name: "More actions" }))
    await userEvent.click(
      await screen.findByRole("menuitem", {
        name: "Copy as plain text",
      }),
    )
    await expect(
      await within(toasts()).findByText("Couldn't copy"),
    ).toBeVisible()
    write.mockRestore()
  },
}

/* Each "More" item only exists with its prop; with none, the button goes away. Without `onRetryWith`, there is no arrow. */
export const OnlyGivenItems: Story = {
  name: "Only the items that exist",
  decorators: [
    (Story) => (
      <div className="pb-24">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <div className="flex flex-col gap-24">
      <Reply
        reveal="always"
        link={undefined}
        plainText={undefined}
        onRetryWith={undefined}
      />
      <Reply
        reveal="always"
        link={undefined}
        onQuote={undefined}
        plainText={undefined}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const [quoteOnly, none] = Array.from(
      canvasElement.querySelectorAll<HTMLElement>(
        "[data-slot=message-actions]",
      ),
    )
    const first = within(quoteOnly)
    await expect(
      first.queryByRole("button", { name: "Try again with a change" }),
    ).toBeNull()
    await expect(first.getByRole("button", { name: "Try again" })).toBeVisible()
    await expect(
      within(none).queryByRole("button", { name: "More actions" }),
    ).toBeNull()
    await userEvent.click(first.getByRole("button", { name: "More actions" }))
    const menu = await screen.findByRole("menu")
    await expect(
      within(menu)
        .getAllByRole("menuitem")
        .map((item) => item.textContent),
    ).toEqual(["Quote in the conversation"])
  },
}

/* Disabled without leaving the Tab order: the name is still "Try again" and the tooltip says why. */
export const DisabledItem: Story = {
  name: "Disabled item",
  render: () => (
    <Reply
      reveal="always"
      onRetry={retry}
      retryDisabledReason="Wait for the agent to finish"
    />
  ),
  play: async ({ canvas }) => {
    retry.mockClear()
    await userEvent.tab()
    await userEvent.tab()
    const button = canvas.getByRole("button", { name: "Try again" })
    await expect(button).toHaveFocus()
    await expect(button).toHaveAttribute("aria-disabled", "true")
    await expect(button).toHaveAccessibleDescription(
      "Wait for the agent to finish",
    )
    const tip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tip).toBeVisible())
    await expect(tip).toHaveTextContent("Wait for the agent to finish")
    await expect(tip.dataset.align).toBe("start")
    await expect(tip.getBoundingClientRect().left).toBe(
      button.getBoundingClientRect().left,
    )
    await userEvent.keyboard("{Enter}")
    await expect(retry).not.toHaveBeenCalled()
    const adjust = canvas.getByRole("button", {
      name: "Try again with a change",
    })
    await expect(adjust).toHaveAttribute("aria-disabled", "true")
    await userEvent.tab()
    await expect(adjust).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(screen.queryByRole("menu")).toBeNull()
    button.focus()
  },
}

/* On touch at 360px, with versions: 28px arrows and the time only in the menu, so the bar fits the column. */
export const TouchWithVersions: Story = {
  name: "On touch with versions (360px)",
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <div className="flex flex-col gap-6">
      <Reply touch versions={{ value: 1, count: 3, onValueChange: () => {} }} />
      <Reply touch versions={{ value: 2, count: 3, generating: true }} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const bars = canvasElement.querySelectorAll<HTMLElement>(
      "[data-slot=message-actions]",
    )
    for (const bar of Array.from(bars)) {
      await expect(bar.scrollWidth).toBeLessThanOrEqual(bar.clientWidth)
      await expect(
        getComputedStyle(bar.querySelector("time") as HTMLElement).display,
      ).toBe("none")
      const back = within(bar).getByRole("button", { name: "Previous version" })
      await expect(back.getBoundingClientRect().width).toBe(28)
      await expect(back.getBoundingClientRect().height).toBe(32)
      await expect(
        within(bar)
          .getByRole("button", { name: "Copy" })
          .getBoundingClientRect().width,
      ).toBe(40)
    }
  },
}

/* The app shows and clears the reason with focus on the button: the same node stays focused. */
function BusyReply() {
  const [busy, setBusy] = React.useState(true)
  React.useEffect(() => {
    const flip = () => setBusy((was) => !was)
    window.addEventListener("story:busy", flip)
    return () => window.removeEventListener("story:busy", flip)
  }, [])
  return (
    <Reply
      reveal="always"
      onRetry={retry}
      retryDisabledReason={busy ? "Wait for the agent to finish" : undefined}
    />
  )
}

export const ReasonCleared: Story = {
  name: "Reason that goes away without losing focus",
  render: () => <BusyReply />,
  play: async ({ canvas }) => {
    retry.mockClear()
    await userEvent.tab()
    await userEvent.tab()
    const button = canvas.getByRole("button", { name: "Try again" })
    await expect(button).toHaveFocus()
    await expect(button).toHaveAttribute("aria-disabled", "true")
    window.dispatchEvent(new Event("story:busy"))
    await waitFor(() => expect(button).not.toHaveAttribute("aria-disabled"))
    await expect(button).toHaveFocus()
    await expect(button).toBe(canvas.getByRole("button", { name: "Try again" }))
    await expect(button).not.toHaveAccessibleDescription(
      "Wait for the agent to finish",
    )
    await userEvent.keyboard("{Enter}")
    await expect(retry).toHaveBeenCalledOnce()
    window.dispatchEvent(new Event("story:busy"))
    await waitFor(() => expect(button).toHaveAttribute("aria-disabled", "true"))
    await expect(button).toHaveFocus()
    await expect(button).toHaveAccessibleDescription(
      "Wait for the agent to finish",
    )
    button.blur()
  },
}

/* The HTML goes out at 23:59:59 and hydration comes after midnight: without `now`, the bar and menu times only enter on the client. */
export const Hydrated: Story = {
  name: "Hydrated after midnight",
  decorators: [
    (Story) => (
      <div className="pb-44">
        <Story />
      </div>
    ),
  ],
  render: () => <div data-testid="ssr" />,
  play: async ({ canvas }) => {
    const realNow = Date.now
    const offset = new Date("2026-12-10T23:59:59-03:00").getTime() - realNow()
    let shift = 0
    Date.now = () => realNow() + offset + shift
    const time = "2026-12-10T23:00:00-03:00"
    const tree = (
      <MessageActions reveal="always" time={time}>
        <MessageMoreMenu defaultOpen time={time} onQuote={() => {}} />
      </MessageActions>
    )
    const host = canvas.getByTestId("ssr")
    host.innerHTML = renderToString(tree)
    shift = 2_000
    const errors: unknown[] = []
    const root = hydrateRoot(host, tree, {
      onRecoverableError: (error) => errors.push(error),
    })
    try {
      await waitFor(() =>
        expect(host.querySelector("time")).toHaveTextContent(/Dec 10.*23:00/),
      )
      await expect(await screen.findByRole("menu")).toHaveTextContent(
        /Dec 10.*23:00/,
      )
      await expect(errors).toEqual([])
    } finally {
      Date.now = realNow
      root.unmount()
    }
  },
}
