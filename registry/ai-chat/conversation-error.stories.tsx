import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  IconArrowUp,
  IconChevronDown,
  IconExternalLink,
  IconMessageCircle,
  IconMicrophone,
  IconPencil,
  IconPlugConnected,
  IconPlus,
  IconRefresh,
} from "@tabler/icons-react"
import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import { expect, fn, spyOn, userEvent, waitFor } from "storybook/test"

import { Button } from "@/components/ui/button"

import {
  ConversationError,
  ConversationErrorAction,
  ConversationErrorLink,
} from "./conversation-error"
import { TurnStoppedCard } from "./conversation-error.turn-stopped"
import { IconAction } from "./icon-action"

const retry = fn()
const retryDue = fn()

const meta = {
  title: "AI Chat/States/Conversation error",
  component: ConversationError,
  tags: ["autodocs"],
  args: {
    title: "Meta Ads still isn't responding",
    onDetailsOpenChange: fn(),
  },
  decorators: [
    (Story, { parameters }) => (
      <div
        className="rounded-xl bg-background p-4 ring-1 ring-border"
        style={{ width: `min(${parameters.width ?? 792}px, 100vw - 2rem)` }}
      >
        <Story />
      </div>
    ),
  ],
  beforeEach: () => {
    retry.mockClear()
    retryDue.mockClear()
  },
} satisfies Meta<typeof ConversationError>

export default meta
type Story = StoryObj<typeof meta>

const line = (canvasElement: HTMLElement) =>
  canvasElement.querySelector<HTMLElement>("[data-slot=conversation-error]")

const glyphWidth = (control: HTMLElement) =>
  control.querySelector("svg")?.getBoundingClientRect().width

const tryNow = (label = "Try now") => (
  <ConversationErrorAction icon={IconRefresh} onClick={retry}>
    {label}
  </ConversationErrorAction>
)

/* Starts at 3 s so the countdown reaches zero in the test; then goes back to 30 s. */
function AutoRetryDemo() {
  const [attempt, setAttempt] = React.useState(2)
  const [retryAt, setRetryAt] = React.useState(() => Date.now() + 3000)
  const [retrying, setRetrying] = React.useState(false)
  const timer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  const run = React.useCallback(() => {
    setRetrying(true)
    timer.current = window.setTimeout(() => {
      setAttempt((current) => (current >= 5 ? 2 : current + 1))
      setRetryAt(Date.now() + 30_000)
      setRetrying(false)
    }, 1200)
  }, [])
  const due = React.useCallback(() => {
    retryDue()
    run()
  }, [run])
  return (
    <ConversationError
      title="Reconnecting to Meta Ads…"
      attempt={{ current: attempt, total: 5 }}
      description="Meta Ads didn't respond. Nothing changed in the campaigns."
      retryAt={retryAt}
      onRetryDue={due}
      retrying={retrying}
      action={
        <ConversationErrorAction
          icon={IconRefresh}
          disabled={retrying}
          focusableWhenDisabled
          onClick={run}
        >
          Try now
        </ConversationErrorAction>
      }
      details="meta_api 503 · req 8f2c"
    />
  )
}

/* The title counts the attempts; the countdown sentence moves every second without being read again. */
export const AutoRetry: Story = {
  name: "Retrying on its own (with countdown)",
  render: () => <AutoRetryDemo />,
  play: async ({ canvas, canvasElement }) => {
    const row = canvas.getByRole("status")
    await expect(row).toHaveTextContent("Reconnecting to Meta Ads… 2 of 5")
    await expect(row).not.toContainElement(
      canvas.getByRole("button", { name: "Try now" }),
    )
    const countdown = canvasElement.querySelector("[data-slot=retry-countdown]")
    await expect(countdown).toHaveAttribute("aria-live", "off")
    await expect(countdown).toHaveTextContent(/in [23]\ss\.$/)
    await waitFor(() => expect(row).toHaveTextContent("Trying now…"), {
      timeout: 4000,
    })
    await expect(retryDue).toHaveBeenCalledTimes(1)
    await expect(
      line(canvasElement)?.querySelector("[data-slot=spinner]"),
    ).not.toBeNull()
    await waitFor(() => expect(row).toHaveTextContent("3 of 5"), {
      timeout: 3000,
    })
    await expect(row).toHaveTextContent(/in 30\ss\./)
    await userEvent.click(canvas.getByRole("button", { name: "Try now" }))
    await expect(row).toHaveTextContent("Trying now…")
    await expect(
      canvas.getByRole("button", { name: "Try now" }),
    ).toHaveAttribute("aria-disabled", "true")
    await waitFor(() => expect(row).toHaveTextContent("4 of 5"), {
      timeout: 3000,
    })
    await waitFor(() => expect(row).toHaveTextContent(/in 29\ss\./), {
      timeout: 2500,
    })
    await expect(retryDue).toHaveBeenCalledTimes(1)
    canvas.getByRole("button", { name: "Try now" }).blur()
  },
}

/* Blocking: the screen reader interrupts (role=alert) and the icon is the red circle. */
export const Exhausted: Story = {
  name: "Attempts exhausted",
  args: {
    severity: "blocking",
    title: "Meta Ads still isn't responding",
    description: "I tried 5 times in 4 min. Nothing changed in the campaigns.",
    action: tryNow("Try again"),
    details: "meta_api 503 · 5 attempts · req 8f2c",
  },
  play: async ({ canvas, canvasElement }) => {
    const alert = canvas.getByRole("alert")
    await expect(alert).toHaveTextContent(
      "Meta Ads still isn't respondingI tried 5 times in 4 min. Nothing changed in the campaigns.",
    )
    await expect(
      line(canvasElement)?.querySelector(
        "[data-slot=icon-box][data-tone=danger]",
      ),
    ).not.toBeNull()
    await expect(canvas.queryByRole("status")).toBeNull()
    await userEvent.click(canvas.getByRole("button", { name: "Try again" }))
    await expect(retry).toHaveBeenCalledTimes(1)
    canvas.getByRole("button", { name: "Try again" }).blur()
  },
}

/* Recoverable: it waits its turn (status) and the triangle is amber. Details open from the keyboard. */
export const RateLimit: Story = {
  name: "Platform limit",
  args: {
    title: "Instagram is limiting requests right now",
    description:
      "Nothing changed. I'll try again at 14:40, when the limit resets.",
    action: tryNow(),
    details: "instagram_graph 429 · req 3a91",
  },
  play: async ({ args, canvas, canvasElement }) => {
    const status = canvas.getByRole("status")
    const said = status.textContent
    await expect(
      line(canvasElement)?.querySelector(
        "[data-slot=icon-box][data-tone=warning]",
      ),
    ).not.toBeNull()
    const toggle = canvas.getByRole("button", { name: "Details" })
    await expect(toggle).toHaveAttribute("aria-expanded", "false")
    await expect(
      canvas.queryByText("instagram_graph 429 · req 3a91"),
    ).toBeNull()
    toggle.focus()
    await userEvent.keyboard("{Enter}")
    await expect(toggle).toHaveAttribute("aria-expanded", "true")
    await expect(
      canvas.getByText("instagram_graph 429 · req 3a91"),
    ).toBeVisible()
    await expect(args.onDetailsOpenChange).toHaveBeenCalledWith(true)
    await expect(status.textContent).toBe(said)
    await userEvent.keyboard("{Enter}")
    await waitFor(() =>
      expect(canvas.queryByText("instagram_graph 429 · req 3a91")).toBeNull(),
    )
    toggle.blur()
  },
}

export const Outage: Story = {
  name: "Platform down",
  args: {
    title: "Meta Ads has been down since 13:52",
    description:
      "Your ads are still running. I'll check again when Meta is back to normal.",
    action: (
      <ConversationErrorLink
        icon={IconExternalLink}
        href="https://metastatus.com"
      >
        See Meta status
      </ConversationErrorLink>
    ),
    details: "meta_api 502 · req 77d0",
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole("link", {
      name: "See Meta status (opens in a new tab)",
    })
    await expect(link).toHaveAttribute("target", "_blank")
    await expect(link).toHaveAttribute("rel", "noopener noreferrer")
    await expect(glyphWidth(link)).toBe(14)
    await expect(canvas.getByRole("status")).toBeVisible()
  },
}

export const Revoked: Story = {
  name: "Access revoked",
  args: {
    severity: "blocking",
    title: "Orbit lost access to Instagram @lumicosmetics",
    description:
      "The permission was removed in Meta Business. Nothing was published. Reconnect to continue.",
    action: (
      <ConversationErrorAction icon={IconPlugConnected} onClick={retry}>
        Reconnect account
      </ConversationErrorAction>
    ),
    details: "oauth 190 · token revoked",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent(
      "Orbit lost access to Instagram @lumicosmetics",
    )
    const reconnect = canvas.getByRole("button", { name: "Reconnect account" })
    await userEvent.click(reconnect)
    await expect(retry).toHaveBeenCalledTimes(1)
    reconnect.blur()
  },
}

export const Policy: Story = {
  name: "Blocked by policy",
  args: {
    severity: "blocking",
    title: "Meta doesn't accept this ad as it is",
    description:
      "The ad policy doesn't allow promises of results, such as “ends acne in 7 days”. Nothing was sent.",
    action: (
      <ConversationErrorAction icon={IconPencil} onClick={retry}>
        Rewrite the excerpt
      </ConversationErrorAction>
    ),
    details: "ad_policy · personal_health · req c41a",
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toBeVisible()
    await expect(
      canvas.getByRole("button", { name: "Rewrite the excerpt" }),
    ).toBeVisible()
  },
}

/* Without a technical code, there is no "Details": the way out is a new conversation with a summary. */
export const TooLong: Story = {
  name: "Conversation too long",
  args: {
    title: "This conversation got too long for me to continue",
    description:
      "Nothing was lost. I'll open a new conversation with a summary of what we agreed on.",
    action: (
      <ConversationErrorAction icon={IconMessageCircle} onClick={retry}>
        Continue in a new conversation with a summary
      </ConversationErrorAction>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.queryByRole("button", { name: "Details" })).toBeNull()
    const next = canvas.getByRole("button", {
      name: "Continue in a new conversation with a summary",
    })
    await expect(glyphWidth(next)).toBe(14)
    await userEvent.click(next)
    await expect(retry).toHaveBeenCalledTimes(1)
    next.blur()
  },
}

/* In place of the real composer, just the frame. */
function ComposerFrame() {
  return (
    <div className="mt-2 grid min-h-[88px] gap-1 rounded-[14px] bg-background p-2 shadow-composer">
      <textarea
        rows={1}
        aria-label="Message to Paid media"
        placeholder="Ask Paid media for something…"
        className="min-h-6.5 resize-none bg-transparent px-1.5 py-0.5 text-sm leading-[22px] outline-none placeholder:text-faint-foreground"
      />
      <div className="mt-auto flex items-center gap-0.5">
        <IconAction label="Attach and more" icon={IconPlus} />
        <Button
          variant="ghost"
          size="sm"
          className="h-7 gap-1 rounded-lg px-1.5 font-normal text-muted-foreground has-[>svg]:px-1.5"
        >
          <span className="sr-only">Model: </span>Opus 5.5 · Medium
          <IconChevronDown
            aria-hidden="true"
            stroke={1.75}
            className="size-3.5 text-faint-foreground"
          />
        </Button>
        <span className="flex-1" />
        <IconAction label="Dictate" icon={IconMicrophone} />
        <Button size="icon-sm" aria-label="Send" disabled className="ml-1">
          <IconArrowUp aria-hidden="true" stroke={2} />
        </Button>
      </div>
    </div>
  )
}

const STOP_REASON = "Meta Ads didn't respond after 5 attempts. Nothing changed."

export const TurnStopped: Story = {
  name: "Turn stopped (card above the composer)",
  decorators: [
    (Story) => (
      <div className="w-[min(728px,calc(100vw-4rem))]">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <>
      <TurnStoppedCard reason={STOP_REASON} onContinue={retry} />
      <ComposerFrame />
    </>
  ),
  play: async ({ canvas }) => {
    const message = canvas.getByRole("status")
    await expect(message).toHaveTextContent(`The work stopped${STOP_REASON}`)
    await expect(message).not.toContainElement(
      canvas.getByRole("button", { name: "Continue" }),
    )
    const reason = canvas.getByTitle(STOP_REASON)
    await expect(getComputedStyle(reason).whiteSpace).toBe("nowrap")
    await expect(getComputedStyle(reason).textOverflow).toBe("ellipsis")
    await userEvent.click(canvas.getByRole("button", { name: "Continue" }))
    await expect(retry).toHaveBeenCalledTimes(1)
    canvas.getByRole("button", { name: "Continue" }).blur()
  },
}

/* In a narrow card the reason drops to its own line and wraps, instead of getting cut off. */
export const TurnStoppedMobile: Story = {
  name: "Turn stopped on a phone",
  parameters: { width: 360 },
  render: () => (
    <>
      <TurnStoppedCard reason={STOP_REASON} onContinue={retry} />
      <ComposerFrame />
    </>
  ),
  play: async ({ canvas }) => {
    const reason = canvas.getByTitle(STOP_REASON)
    await expect(getComputedStyle(reason).whiteSpace).toBe("normal")
    await expect(reason.scrollHeight).toBeLessThanOrEqual(reason.clientHeight)
    const title = canvas.getByText("The work stopped").getBoundingClientRect()
    const below = reason.getBoundingClientRect()
    await expect(below.top).toBeGreaterThan(title.bottom - 1)
    await expect(below.left).toBe(title.left)
    const action = canvas.getByRole("button", { name: "Continue" })
    await expect(action.getBoundingClientRect().bottom).toBeLessThan(below.top)
    await expect(below.right).toBeGreaterThan(
      action.getBoundingClientRect().left,
    )
    await expect(canvas.getByRole("status")).not.toContainElement(action)
  },
}

/* On reopening the conversation, what was already read comes back without a live region; only the empty one for copying the code shows. */
export const Reopened: Story = {
  name: "On reopening the conversation (no live region)",
  render: () => (
    <div className="grid gap-3">
      <ConversationError
        live={false}
        title="Instagram is limiting requests right now"
        description="Nothing changed. I tried again at 14:40 and it worked."
      />
      <ConversationError
        live={false}
        severity="blocking"
        title="Meta Ads still isn't responding"
        description="I tried 5 times in 4 min. Nothing changed in the campaigns."
        action={tryNow("Try again")}
        details="meta_api 503 · 5 attempts · req 8f2c"
      />
      <TurnStoppedCard live={false} reason={STOP_REASON} onContinue={retry} />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvasElement.querySelectorAll("[data-slot=conversation-error]"),
    ).toHaveLength(2)
    await expect(canvas.getByText(STOP_REASON)).toBeVisible()
    const messages = canvasElement.querySelectorAll(
      "[data-slot=conversation-error-message], [data-slot=turn-stopped-message]",
    )
    await expect(messages).toHaveLength(3)
    for (const message of messages)
      await expect(message).not.toHaveAttribute("role")
    await expect(canvas.queryByRole("alert")).toBeNull()
    await expect(canvas.queryByRole("status")).toBeNull()
    await userEvent.click(canvas.getByRole("button", { name: "Details" }))
    await expect(canvas.queryByRole("alert")).toBeNull()
    const copyRegions = canvas.queryAllByRole("status")
    await expect(
      copyRegions.every(
        (node) => node.dataset.slot === "copy-announcer" && !node.textContent,
      ),
    ).toBe(true)
    await userEvent.click(canvas.getByRole("button", { name: "Details" }))
    canvas.getByRole("button", { name: "Details" }).blur()
  },
}

const UNKNOWN_CODE = "internal_error · turn 4b1e · 14:32:08"

/* The code goes to support with one click; the screen reader hears "Details copied". */
export const Unknown: Story = {
  name: "Unknown with details",
  args: {
    severity: "blocking",
    title: "Something went wrong on our side",
    description:
      "I don't know if the caption was saved. Check the draft before you try again.",
    action: tryNow("Try again"),
    details: UNKNOWN_CODE,
    defaultDetailsOpen: true,
  },
  play: async ({ canvas, canvasElement }) => {
    const alert = canvas.getByRole("alert")
    const said = alert.textContent
    await expect(canvas.getByText(UNKNOWN_CODE)).toBeVisible()
    await expect(alert).not.toContainElement(canvas.getByText(UNKNOWN_CODE))
    await expect(
      canvas.getByRole("button", { name: "Details" }),
    ).toHaveAttribute("aria-expanded", "true")
    const write = spyOn(navigator.clipboard, "writeText").mockResolvedValue()
    const copy = canvas.getByRole("button", { name: "Copy for support" })
    await userEvent.click(copy)
    await expect(write).toHaveBeenCalledWith(UNKNOWN_CODE)
    await waitFor(() => expect(copy).toHaveTextContent("Copied"))
    await expect(
      canvasElement.querySelector("[data-slot=copy-announcer]"),
    ).toHaveTextContent("Details copied")
    await expect(alert.textContent).toBe(said)
    write.mockRestore()
    await waitFor(() => expect(copy).toHaveTextContent("Copy for support"), {
      timeout: 3000,
    })
    copy.blur()
  },
}

/* The server HTML hydrates 2 s later: the countdown only starts on the client, without React reporting a mismatch. */
export const Hydrated: Story = {
  name: "Hydrated after the server",
  render: () => <div data-testid="ssr" />,
  play: async ({ canvas }) => {
    const realNow = Date.now
    const start = realNow()
    let shift = 0
    Date.now = () => realNow() + shift
    const tree = (
      <ConversationError
        title="Meta Ads still isn't responding"
        retryAt={start + 30_000}
      />
    )
    const host = canvas.getByTestId("ssr")
    host.innerHTML = renderToString(tree)
    await expect(host).toHaveTextContent("Meta Ads still isn't responding")
    await expect(host).not.toHaveTextContent("Trying again")
    shift = 2_000
    const errors: unknown[] = []
    const root = hydrateRoot(host, tree, {
      onRecoverableError: (error) => errors.push(error),
    })
    try {
      await waitFor(() => expect(host).toHaveTextContent(/in 2[78] s/))
      await expect(errors).toEqual([])
    } finally {
      Date.now = realNow
      root.unmount()
    }
  },
}
