import type { Meta, StoryObj } from "@storybook/react-vite"
import { IconChevronRight } from "@tabler/icons-react"
import * as React from "react"
import { expect, fn, userEvent, waitFor } from "storybook/test"

import {
  ComposerSkeleton,
  ConversationCatchUp,
  ConversationLoadError,
  ConversationSkeleton,
  OlderMessages,
} from "./conversation-skeleton"

function Surface({
  children,
  wide = 792,
  padded = true,
}: {
  children: React.ReactNode
  wide?: 760 | 792
  padded?: boolean
}) {
  return (
    <div
      className={`max-w-[calc(100vw-2rem)] rounded-xl bg-background text-sm ring-1 ring-border ${wide === 760 ? "w-[760px]" : "w-[792px]"} ${padded ? "p-4" : ""}`}
    >
      {children}
    </div>
  )
}

const onLoad = fn()

type TurnProps = {
  ask: string
  worked: string
  reply: string
  askRef?: React.Ref<HTMLParagraphElement>
}

function Turn({ ask, worked, reply, askRef }: TurnProps) {
  return (
    <div className="grid gap-3.5">
      <p
        ref={askRef}
        tabIndex={askRef ? -1 : undefined}
        className="ml-auto w-fit max-w-[75%] rounded-[14px] bg-surface-recessed px-3.5 py-2 leading-[22px]"
      >
        {ask}
      </p>
      <div className="grid gap-1">
        <span className="flex min-h-7 items-center gap-0.5 px-2 text-faint-foreground">
          {worked}
          <IconChevronRight aria-hidden="true" className="size-3.5" />
        </span>
        <p className="-mt-1.5 px-2 leading-[22px]">{reply}</p>
      </div>
    </div>
  )
}

const RECENT = {
  ask: "Give me 5 ideas for the week of the holidays",
  worked: "Worked for 1 min 4 s",
  reply:
    "I picked 5 ideas, from most saved to least. The first is a gift guide by price range.",
}

const meta = {
  title: "AI Chat/States/Loading the conversation",
  component: ConversationSkeleton,
  tags: ["autodocs"],
} satisfies Meta<typeof ConversationSkeleton>

export default meta
type Story = StoryObj<typeof meta>

/* Nothing in the first 200 ms; then the skeleton pulses and the screen reader hears "Loading the conversation". */
export const Skeleton: Story = {
  name: "Skeleton (after 200 ms)",
  render: () => (
    <Surface>
      <ConversationSkeleton />
    </Surface>
  ),
  play: async ({ canvas, canvasElement }) => {
    const status = canvas.getByRole("status", {
      name: "Loading the conversation",
    })
    const bones = () => canvasElement.querySelectorAll("[data-slot=skeleton]")
    await expect(bones()).toHaveLength(0)
    await waitFor(() => expect(bones()).toHaveLength(12))
    await expect(status.firstElementChild?.getBoundingClientRect().height).toBe(
      48,
    )
  },
}

/* The cached conversation appears at once; fetching the new messages is only announced after 1 s. */
export const CatchingUp: Story = {
  name: "Fetching the new messages (after 1 s)",
  render: () => (
    <Surface>
      <Turn
        ask="Which holiday ideas get the most saves?"
        worked="Worked for 52 s"
        reply="Gift ideas get 2.4 times more saves than behind-the-scenes ones. Last holiday season, the post “3 kits under $150” got 1,212 saves."
      />
      <ConversationCatchUp />
    </Surface>
  ),
  play: async ({ canvas }) => {
    const status = canvas.getByRole("status")
    await expect(status).toBeEmptyDOMElement()
    await waitFor(
      () => expect(status).toHaveTextContent("Fetching the newest messages…"),
      { timeout: 2000 },
    )
  },
}

/* On scrolling to the top, the fetch of older messages appears up there and is announced. */
export const LoadingOlder: Story = {
  name: "Loading older messages",
  render: () => (
    <Surface>
      <OlderMessages state="loading" />
      <div className="mt-2">
        <Turn {...RECENT} />
      </div>
    </Surface>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("status")).toHaveTextContent(
      "Fetching older messages…",
    )
    await expect(
      canvasElement.querySelector("[data-slot=spinner]"),
    ).toBeInTheDocument()
  },
}

function OlderButtonDemo({
  regionRef,
}: {
  regionRef?: React.Ref<HTMLDivElement>
}) {
  const [state, setState] = React.useState<"idle" | "loading" | "start">("idle")
  const first = React.useRef<HTMLParagraphElement>(null)
  React.useEffect(() => {
    if (state === "start") first.current?.focus()
  }, [state])
  const load = () => {
    setState("loading")
    window.setTimeout(() => setState("start"), 600)
  }
  return (
    <Surface>
      <OlderMessages
        ref={regionRef}
        state={state}
        onLoad={load}
        startedAt="2026-12-03T22:12:00-03:00"
        timeZone="Europe/Lisbon"
      />
      {state === "start" && (
        <div className="mt-3.5">
          <Turn
            askRef={first}
            ask="I want holiday ideas for Lumi's Instagram"
            worked="Worked for 41 s"
            reply="Got it. I'll look at what worked last holiday season and bring ideas with a reason and an example."
          />
        </div>
      )}
      <div className="mt-3.5">
        <Turn {...RECENT} />
      </div>
    </Surface>
  )
}

/* Without automatic scrolling, the button fetches the older ones: 28px, raised, with the arrow pointing up. */
export const LoadOlderButton: Story = {
  name: "'Load older messages' button",
  render: () => (
    <Surface>
      <OlderMessages onLoad={onLoad} />
      <div className="mt-3.5">
        <Turn {...RECENT} />
      </div>
    </Surface>
  ),
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Load older messages",
    })
    await expect(button.getBoundingClientRect().height).toBe(28)
    await userEvent.click(button)
    await expect(onLoad).toHaveBeenCalled()
    button.blur()
  },
}

/* The live region swaps the button for the fetch and the start, on Lisbon's day; focus passes through it to the first message. */
export const LoadOlderFlow: Story = {
  name: "Load up to the start of the conversation",
  render: () => <OlderButtonDemo />,
  play: async ({ canvas }) => {
    const button = canvas.getByRole("button", {
      name: "Load older messages",
    })
    const region = canvas.getByRole("status")
    await expect(region).toContainElement(button)
    button.focus()
    await userEvent.keyboard("{Enter}")
    await expect(canvas.getByRole("status")).toBe(region)
    await expect(region).toHaveTextContent("Fetching older messages…")
    await expect(region).toHaveFocus()
    const first = await canvas.findByText(
      "I want holiday ideas for Lumi's Instagram",
    )
    await waitFor(() => expect(first).toHaveFocus())
    await expect(region).toHaveTextContent(
      "Start of the conversation · Fri, Dec 4",
    )
    await expect(canvas.getByRole("status")).toBe(region)
  },
}

const olderRef = React.createRef<HTMLDivElement>()

/* With the app's ref on the region, focus from the button that disappears still passes through it. */
export const LoadOlderWithRef: Story = {
  name: "Load up to the start, with the app's ref",
  render: () => <OlderButtonDemo regionRef={olderRef} />,
  play: async (context) => {
    await expect(olderRef.current).toBe(
      context.canvasElement.querySelector("[data-slot=older-messages]"),
    )
    await LoadOlderFlow.play?.(context)
  },
}

const onRetry = fn()

/* A red alert, what happened and the button to try again. */
export const Failed: Story = {
  name: "Failed to open",
  render: () => (
    <Surface padded={false}>
      <ConversationLoadError
        description="The connection to Orbit dropped halfway. Nothing was lost."
        onRetry={onRetry}
      />
    </Surface>
  ),
  play: async ({ canvas }) => {
    const alert = canvas.getByRole("alert")
    await expect(alert).toHaveTextContent("The conversation couldn't open")
    await expect(alert).toHaveTextContent("Nothing was lost.")
    const retry = canvas.getByRole("button", { name: "Try again" })
    await userEvent.click(retry)
    await expect(onRetry).toHaveBeenCalled()
    retry.blur()
  },
}

/* The composer's place, at 124px, while it loads. */
export const ComposerLoading: Story = {
  name: "Composer loading",
  render: () => (
    <Surface wide={760}>
      <ComposerSkeleton />
    </Surface>
  ),
  play: async ({ canvas }) => {
    const status = canvas.getByRole("status", {
      name: "Loading the message box",
    })
    await expect(status.getBoundingClientRect().height).toBe(124)
  },
}
