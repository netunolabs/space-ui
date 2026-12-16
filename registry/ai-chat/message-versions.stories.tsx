import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, screen, userEvent, waitFor, within } from "storybook/test"

import { Textarea } from "@/components/ui/textarea"

import { AgentMessage, AgentMessageActions } from "./agent-message"
import { RetryAction, VersionSwitcher } from "./message-versions"
import { FeedbackThumbs, ResponseFeedback } from "./response-feedback"

const meta = {
  title: "AI Chat/Messages/Retry and versions",
  component: RetryAction,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))]">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof RetryAction>

export default meta
type Story = StoryObj<typeof meta>

const NOW = "2026-12-10T14:40:00-03:00"
const SENT = "2026-12-10T14:32:00-03:00"

type Version = readonly [title: string, caption: string]

const VERSIONS: Version[] = [
  [
    "Revised caption:",
    "Lumi Holiday Kit: a gift that takes care of the people you love, with free shipping and delivery within 2 business days. #holidaygift",
  ],
  [
    "Shorter version:",
    "Lumi Holiday Kit: a gift that cares, delivered in 2 days.",
  ],
  [
    "More casual version:",
    "Stuck on what to give? The Lumi Holiday Kit has you covered and still arrives in 2 days. #holidaygift",
  ],
]

const retry = fn()
const retryWith = fn()

type ReplyProps = Partial<React.ComponentProps<typeof AgentMessageActions>> & {
  version?: Version
  dimmed?: boolean
}

/* The prototype's full bar: real feedback and "More" with its three items. */
function Reply({ version = VERSIONS[0], dimmed, ...props }: ReplyProps) {
  const [title, caption] = version
  const text = `${title}\n\n${caption}`
  return (
    <ResponseFeedback>
      <AgentMessage
        agentName="Copy editor"
        dimmed={dimmed}
        actions={
          <AgentMessageActions
            text={text}
            time={SENT}
            now={NOW}
            reveal="always"
            onRetry={retry}
            onRetryWith={retryWith}
            feedback={<FeedbackThumbs />}
            link="https://example.com/c/holiday-kit#m-42"
            onQuote={() => {}}
            plainText={text}
            {...props}
          />
        }
      >
        <p>{title}</p>
        <p>{caption}</p>
      </AgentMessage>
    </ResponseFeedback>
  )
}

function Versions() {
  const [value, setValue] = React.useState(1)
  return (
    <Reply
      version={VERSIONS[value]}
      versions={{ value, count: VERSIONS.length, onValueChange: setValue }}
    />
  )
}

const announcer = (root: HTMLElement, slot: string) =>
  root.querySelector(`[data-slot=${slot}]`)

/* With a single version there is no switcher; "Try again" asks for another and tells the screen reader. */
export const OneVersion: Story = {
  name: "One version (no switcher)",
  render: () => <Reply />,
  play: async ({ canvas, canvasElement }) => {
    retry.mockClear()
    await expect(
      canvas.queryByRole("button", { name: "Previous version" }),
    ).toBeNull()
    await userEvent.tab()
    await userEvent.tab()
    const button = canvas.getByRole("button", { name: "Try again" })
    await expect(button).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(retry).toHaveBeenCalledOnce()
    const region = announcer(canvasElement, "retry-announcer") as HTMLElement
    await expect(region).toHaveTextContent("Generating another version")
    const said = region.firstElementChild
    await userEvent.keyboard("{Enter}")
    await expect(retry).toHaveBeenCalledTimes(2)
    await expect(region).toHaveTextContent("Generating another version")
    await expect(region.firstElementChild).not.toBe(said)
    button.blur()
  },
}

/* While the new one arrives, the old one fades, the counter spins and nothing switches the version. */
export const Generating: Story = {
  name: "Generating another (the old one at 60%)",
  render: () => (
    <Reply
      version={VERSIONS[1]}
      dimmed
      versions={{ value: 2, count: 3, generating: true }}
      retryDisabledReason="Generating another version"
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    retry.mockClear()
    const prose = canvasElement.querySelector("[data-slot=chat-prose]")
    await expect(getComputedStyle(prose as HTMLElement).opacity).toBe("0.6")
    const switcher = canvasElement.querySelector(
      "[data-slot=version-switcher]",
    ) as HTMLElement
    await expect(switcher.querySelector("[data-slot=spinner]")).toBeTruthy()
    await expect(switcher).toHaveTextContent("3/3")
    const back = canvas.getByRole("button", { name: "Previous version" })
    await expect(back).toHaveAttribute("aria-disabled", "true")
    await expect(
      canvas.getByRole("button", { name: "Next version" }),
    ).toHaveAttribute("aria-disabled", "true")
    await userEvent.tab()
    await expect(back).toHaveFocus()
    await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}")
    await expect(within(switcher).getByText("Version 3 of 3")).toBeTruthy()
    const again = canvas.getByRole("button", { name: "Try again" })
    await expect(again).toHaveAttribute("aria-disabled", "true")
    await expect(again).toHaveAccessibleDescription(
      "Generating another version",
    )
    await userEvent.click(again)
    await expect(retry).not.toHaveBeenCalled()
    await userEvent.unhover(again)
    again.blur()
  },
}

/* The arrows and Alt + ← → switch the version; at the ends, the arrow stops. */
export const ManyVersions: Story = {
  name: "Several versions ‹ 2/3 ›",
  render: () => <Versions />,
  play: async ({ canvas, canvasElement }) => {
    const switcher = canvasElement.querySelector(
      "[data-slot=version-switcher]",
    ) as HTMLElement
    await expect(switcher).toHaveTextContent("2/3")
    await expect(canvas.getByText(VERSIONS[1][1])).toBeVisible()
    const next = canvas.getByRole("button", { name: "Next version" })
    await userEvent.click(next)
    await expect(canvas.getByText(VERSIONS[2][1])).toBeVisible()
    await expect(within(switcher).getByText("Version 3 of 3")).toBeTruthy()
    await expect(
      announcer(canvasElement, "version-announcer"),
    ).toHaveTextContent("Showing version 3 of 3")
    await expect(next).toHaveAttribute("aria-disabled", "true")
    await expect(next).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    await expect(switcher).toHaveTextContent("3/3")
    await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}")
    await expect(canvas.getByText(VERSIONS[1][1])).toBeVisible()
    await expect(switcher).toHaveTextContent("2/3")
    await expect(next).not.toHaveAttribute("aria-disabled")
    next.blur()
  },
}

/* The arrow next to it opens the changes; picking one asks for that version and tells the screen reader. */
export const AdjustMenuOpen: Story = {
  name: "Changes menu open",
  render: () => (
    <div className="pb-48">
      <Reply />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    retryWith.mockClear()
    await userEvent.tab()
    await userEvent.tab()
    await userEvent.tab()
    const chevron = canvas.getByRole("button", {
      name: "Try again with a change",
    })
    await expect(chevron).toHaveFocus()
    const tip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tip).toHaveTextContent(/^Changes$/))
    await expect(chevron).toHaveAccessibleName("Try again with a change")
    await userEvent.keyboard("{Enter}")
    const menu = await screen.findByRole("menu")
    const items = within(menu).getAllByRole("menuitem")
    await expect(items.map((item) => item.textContent)).toEqual([
      "Shorter",
      "Longer",
      "More formal",
      "More casual",
      "Another approach",
    ])
    await waitFor(() => expect(items[0]).toHaveAttribute("data-highlighted"))
    await userEvent.keyboard("{Enter}")
    await expect(retryWith).toHaveBeenCalledWith("shorter")
    await expect(announcer(canvasElement, "retry-announcer")).toHaveTextContent(
      "Generating a shorter version",
    )
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await expect(chevron).toHaveFocus()
    await expect(chevron).toHaveAttribute("aria-expanded", "false")
    await userEvent.keyboard("{Enter}")
    const reopened = await screen.findByRole("menu")
    await waitFor(() => expect(reopened).toBeVisible())
    await expect(chevron).toHaveAttribute("aria-expanded", "true")
  },
}

/* While the agent is busy, both buttons stay in the Tab order but do nothing: the tooltip says why. */
export const DisabledDuringWork: Story = {
  name: "Disabled during other work",
  render: () => <Reply retryDisabledReason="Wait for the agent to finish" />,
  play: async ({ canvas }) => {
    retry.mockClear()
    await userEvent.tab()
    await userEvent.tab()
    const again = canvas.getByRole("button", { name: "Try again" })
    await expect(again).toHaveFocus()
    await expect(again).toHaveAttribute("aria-disabled", "true")
    await expect(again).toHaveAccessibleDescription(
      "Wait for the agent to finish",
    )
    await userEvent.keyboard("{Enter}")
    await expect(retry).not.toHaveBeenCalled()
    const chevron = canvas.getByRole("button", {
      name: "Try again with a change",
    })
    await expect(chevron).toHaveAttribute("aria-disabled", "true")
    const tip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tip).toBeVisible())
    await expect(tip).toHaveTextContent("Wait for the agent to finish")
  },
}

/* With only the changes, "Try again" is off: without `onRetry` it would have nothing to do. */
export const OnlyAdjustments: Story = {
  name: "Changes only (no onRetry)",
  render: () => <Reply onRetry={undefined} />,
  play: async ({ canvas }) => {
    const again = canvas.getByRole("button", { name: "Try again" })
    await expect(again).toBeDisabled()
    const chevron = canvas.getByRole("button", {
      name: "Try again with a change",
    })
    await expect(chevron).toBeEnabled()
    await expect(chevron).not.toHaveAttribute("aria-disabled")
  },
}

/* Once the reply has published, trying again does not undo it: the click does nothing. */
export const BlockedPublished: Story = {
  name: "Blocked (the reply already published)",
  render: () => (
    <Reply retryDisabledReason="This reply already published a post" />
  ),
  play: async ({ canvas }) => {
    retry.mockClear()
    const again = canvas.getByRole("button", { name: "Try again" })
    await userEvent.click(again)
    await expect(retry).not.toHaveBeenCalled()
    const chevron = canvas.getByRole("button", {
      name: "Try again with a change",
    })
    await userEvent.click(chevron)
    await expect(screen.queryByRole("menu")).toBeNull()
    chevron.blur()
    await userEvent.hover(again)
    const tip = document.getElementById(
      again.getAttribute("aria-describedby") ?? "",
    )
    await expect(tip).toHaveTextContent("This reply already published a post")
    await waitFor(() => expect(tip).toBeVisible())
  },
}

/* The feedback's "Tell us more" field belongs to another component: here it is just a Textarea inside the message. */
function VersionsWithField() {
  const [value, setValue] = React.useState(1)
  const [title, caption] = VERSIONS[value]
  return (
    <AgentMessage
      agentName="Copy editor"
      actions={
        <AgentMessageActions
          text={caption}
          time={SENT}
          now={NOW}
          reveal="always"
          onRetry={retry}
          versions={{ value, count: VERSIONS.length, onValueChange: setValue }}
        />
      }
    >
      <p>{title}</p>
      <p>{caption}</p>
      <div data-slot="feedback-placeholder">
        <Textarea
          aria-label="Tell us more"
          defaultValue="It came out too long"
        />
      </div>
    </AgentMessage>
  )
}

/* In a message field, Alt + ← moves by word: the version does not switch and the caret moves. */
export const AltInField: Story = {
  name: "Alt + arrow inside a field",
  render: () => <VersionsWithField />,
  play: async ({ canvas, canvasElement }) => {
    const switcher = canvasElement.querySelector(
      "[data-slot=version-switcher]",
    ) as HTMLElement
    const field = canvas.getByRole("textbox", {
      name: "Tell us more",
    }) as HTMLTextAreaElement
    await userEvent.click(field)
    field.setSelectionRange(field.value.length, field.value.length)
    await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}")
    await expect(switcher).toHaveTextContent("2/3")
    await expect(field.selectionStart).toBeLessThan(field.value.length)
    canvas.getByRole("button", { name: "Copy" }).focus()
    await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}")
    await expect(switcher).toHaveTextContent("1/3")
    await expect(canvas.getByText(VERSIONS[0][1])).toBeVisible()
    canvas.getByRole("button", { name: "Copy" }).blur()
  },
}

const switcherRef = React.createRef<HTMLSpanElement>()

function FirstVersion() {
  const [value, setValue] = React.useState(0)
  return (
    <AgentMessage
      agentName="Copy editor"
      actions={
        <VersionSwitcher
          ref={switcherRef}
          value={value}
          count={VERSIONS.length}
          onValueChange={setValue}
        />
      }
    >
      <p>{VERSIONS[value][1]}</p>
    </AgentMessage>
  )
}

/* At the end, Alt + arrow switches nothing and the message keeps the key: on Windows, Alt + ← is Back. The app's ref reaches the switcher. */
export const AltAtEnds: Story = {
  name: "Alt + arrow on the first version",
  render: () => <FirstVersion />,
  play: async ({ canvasElement }) => {
    const switcher = canvasElement.querySelector(
      "[data-slot=version-switcher]",
    ) as HTMLElement
    await expect(switcherRef.current).toBe(switcher)
    const prevented: boolean[] = []
    const record = (event: KeyboardEvent) => {
      if (event.key.startsWith("Arrow")) prevented.push(event.defaultPrevented)
    }
    window.addEventListener("keydown", record)
    const next = within(switcher).getByRole("button", {
      name: "Next version",
    })
    next.focus()
    await userEvent.keyboard("{Alt>}{ArrowLeft}{/Alt}")
    await expect(switcher).toHaveTextContent("1/3")
    await userEvent.keyboard("{Alt>}{ArrowRight}{/Alt}")
    await expect(switcher).toHaveTextContent("2/3")
    window.removeEventListener("keydown", record)
    await expect(prevented).toEqual([true, true])
    next.blur()
  },
}
