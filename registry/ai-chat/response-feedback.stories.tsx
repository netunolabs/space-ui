import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { expect, fn, userEvent, waitFor, within } from "storybook/test"

import { Button } from "@/components/ui/button"

import { AgentMessage, AgentMessageActions } from "./agent-message"
import {
  FeedbackPanel,
  type FeedbackRating,
  FeedbackThumbs,
  ResponseFeedback,
  type ResponseFeedbackProps,
} from "./response-feedback"

const CAPTION =
  "Lumi Holiday Kit: a gift that takes care of the people you love, with free shipping and delivery within 2 business days. #holidaygift"

const meta = {
  title: "AI Chat/Messages/Response feedback",
  component: ResponseFeedback,
  tags: ["autodocs"],
  args: {
    children: null,
    brandGuideHref: "#brand-guide",
    onValueChange: fn(),
    onSubmit: fn(),
    onUndo: fn(),
  },
  render: (args) => <Answer {...args} />,
} satisfies Meta<typeof ResponseFeedback>

export default meta
type Story = StoryObj<typeof meta>

/* The real message: the thumbs go in the bar and the panel opens below it. */
function Answer(args: ResponseFeedbackProps) {
  return (
    <div className="w-[min(792px,calc(100vw-2rem))] p-4">
      <ResponseFeedback {...args}>
        <AgentMessage
          agentName="Copy editor"
          actions={
            <AgentMessageActions
              text={CAPTION}
              reveal="always"
              time="2026-12-10T14:32:00-03:00"
              now="2026-12-10T14:40:00-03:00"
              onRetry={() => {}}
              onRetryWith={() => {}}
              feedback={<FeedbackThumbs />}
              link="https://example.com/c/holiday-kit#m-42"
              onQuote={() => {}}
              plainText={CAPTION}
            />
          }
        >
          <p>{CAPTION}</p>
        </AgentMessage>
        <FeedbackPanel className="mx-2" />
      </ResponseFeedback>
    </div>
  )
}

const announcer = () =>
  document.querySelector("[data-slot=feedback-announcer]") as HTMLElement

const announced = (text: string) =>
  waitFor(() => expect(announcer()).toHaveTextContent(text))

const blurActive = () => (document.activeElement as HTMLElement | null)?.blur()

export const Neutral: Story = {
  name: "Neutral",
  play: async ({ canvas }) => {
    for (const name of ["Good reply", "Bad reply"]) {
      const button = canvas.getByRole("button", { name })
      await expect(button).toHaveAttribute("aria-pressed", "false")
      await expect(button.getBoundingClientRect().height).toBe(24)
    }
    await expect(
      canvas.getByRole("button", { name: "Bad reply" }),
    ).toHaveAttribute("data-feedback", "down")
    await expect(canvas.queryByRole("region")).toBeNull()
  },
}

/* Clicking again undoes it; the screen reader hears each change. */
export const Liked: Story = {
  name: "Good reply pressed",
  play: async ({ args, canvas }) => {
    const up = canvas.getByRole("button", { name: "Good reply" })
    await userEvent.click(up)
    await expect(up).toHaveAttribute("aria-pressed", "true")
    await announced("Marked as helpful")
    await userEvent.click(up)
    await expect(up).toHaveAttribute("aria-pressed", "false")
    await announced("Rating removed")
    await userEvent.click(up)
    await expect(args.onValueChange).toHaveBeenNthCalledWith(1, "up")
    await expect(args.onValueChange).toHaveBeenNthCalledWith(2, null)
    await expect(up.querySelector("svg")).toHaveClass(
      "tabler-icon-thumb-up-filled",
    )
    await expect(canvas.queryByRole("region")).toBeNull()
    up.blur()
  },
}

/* The panel opens below the message with the focus on the first reason. The brand reason brings the link. */
export const DislikedWithReasons: Story = {
  name: "Bad reply with the reasons open",
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Bad reply" }))
    const panel = await canvas.findByRole("region", {
      name: "Why didn't this reply help?",
    })
    const brand = canvas.getByRole("button", {
      name: "Wrong tone for the brand",
    })
    await waitFor(() => expect(brand).toHaveFocus())
    await announced("Marked as not helpful")
    await expect(args.onValueChange).toHaveBeenLastCalledWith("down")
    await expect(canvas.queryByRole("link")).toBeNull()
    await userEvent.click(brand)
    await userEvent.click(canvas.getByRole("button", { name: "Too long" }))
    await expect(brand).toHaveAttribute("aria-pressed", "true")
    await expect(
      canvas.getByRole("button", { name: "Wrong information" }),
    ).toHaveAttribute("aria-pressed", "false")
    await expect(
      canvas.getByRole("link", { name: "Update the brand guide" }),
    ).toHaveAttribute("href", "#brand-guide")
    await expect(
      canvas.getByRole("textbox", { name: "Tell us more, if you like" }),
    ).toHaveAttribute("rows", "2")
    await expect(panel).toBeVisible()
    const check = brand.querySelector("svg") as SVGElement
    await expect(check.getBoundingClientRect().width).toBe(14)
    const send = canvas.getByRole("button", { name: "Send" })
    await expect(send.getBoundingClientRect().height).toBe(28)
    await expect(getComputedStyle(send).boxShadow).toContain("0px 0px 0px 1px")
    blurActive()
  },
}

/* Cmd or Ctrl+Enter sends; the panel becomes the line "Feedback sent · Undo". */
export const Sent: Story = {
  name: "Sent ('Feedback sent · Undo')",
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Bad reply" }))
    await userEvent.click(
      await canvas.findByRole("button", { name: "Wrong tone for the brand" }),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Too long" }))
    await userEvent.type(
      canvas.getByRole("textbox", { name: "Tell us more, if you like" }),
      "It came out too formal for Lumi. ",
    )
    await userEvent.keyboard("{Control>}{Enter}{/Control}")
    await expect(args.onSubmit).toHaveBeenCalledWith({
      reasons: ["brand-tone", "too-long"],
      comment: "It came out too formal for Lumi.",
    })
    await waitFor(() =>
      expect(
        document.querySelector("[data-slot=feedback-sent]"),
      ).toHaveTextContent("Feedback sent · Undo"),
    )
    await expect(canvas.queryByRole("region")).toBeNull()
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Undo" })).toHaveFocus(),
    )
    await announced("Feedback sent")
    await expect(
      canvas.getByRole("button", { name: "Bad reply" }),
    ).toHaveAttribute("aria-pressed", "true")
    blurActive()
  },
}

/* If the send fails, the panel stays open with the notice and "Try again". The second failure
   goes in a new node, so the screen reader hears it again. */
export const SendFailed: Story = {
  name: "Failed to send",
  args: {
    onSubmit: fn(() => Promise.reject(new Error("no connection"))),
  },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Bad reply" }))
    await userEvent.click(
      await canvas.findByRole("button", { name: "Wrong tone for the brand" }),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Too long" }))
    await userEvent.click(canvas.getByRole("button", { name: "Send" }))
    await expect(await canvas.findByText("Couldn't send ·")).toBeVisible()
    await announced("The feedback couldn't be sent")
    const before = announcer().firstElementChild
    const panel = canvas.getByRole("region", {
      name: "Why didn't this reply help?",
    })
    await userEvent.click(
      within(panel).getByRole("button", { name: "Try again" }),
    )
    await waitFor(() => expect(args.onSubmit).toHaveBeenCalledTimes(2))
    await waitFor(() => {
      expect(announcer().firstElementChild).not.toBe(before)
      expect(announcer()).toHaveTextContent("The feedback couldn't be sent")
    })
    await expect(before?.isConnected).toBe(false)
    await waitFor(() => expect(panel).toHaveAttribute("data-phase", "failed"))
    await waitFor(() =>
      expect(
        within(panel).getByRole("button", { name: "Try again" }),
      ).toHaveFocus(),
    )
    await expect(
      within(panel).getByRole("button", { name: "Too long" }),
    ).toHaveAttribute("aria-pressed", "true")
    blurActive()
  },
}

/* An onSubmit that throws before returning the Promise also ends in the failure notice. */
export const SendThrows: Story = {
  name: "Failed to send, with an immediate error",
  args: {
    onSubmit: fn(() => {
      throw new Error("no connection")
    }),
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Bad reply" }))
    await userEvent.click(
      await canvas.findByRole("button", { name: "Wrong tone for the brand" }),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Send" }))
    await expect(await canvas.findByText("Couldn't send ·")).toBeVisible()
    const panel = canvas.getByRole("region", {
      name: "Why didn't this reply help?",
    })
    await waitFor(() => expect(panel).toHaveAttribute("data-phase", "failed"))
    blurActive()
  },
}

/* While the app sends, Send shows the spinner and takes no other send: neither from a click
   nor from a second Cmd or Ctrl+Enter. */
export const Sending: Story = {
  name: "Sending",
  args: { onSubmit: fn(() => new Promise<void>(() => undefined)) },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Bad reply" }))
    await userEvent.click(
      await canvas.findByRole("button", { name: "Wrong tone for the brand" }),
    )
    await userEvent.keyboard("{Control>}{Enter}{/Control}")
    await userEvent.keyboard("{Control>}{Enter}{/Control}")
    const send = canvas.getByRole("button", { name: "Send" })
    send.click()
    await expect(args.onSubmit).toHaveBeenCalledOnce()
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await expect(send).toHaveAttribute("aria-busy", "true")
    await expect(send.querySelector("[data-slot=spinner]")).not.toBeNull()
    await expect(
      canvas.getByRole("region", { name: "Why didn't this reply help?" }),
    ).toHaveAttribute("data-phase", "sending")
    await announced("Sending the feedback")
    blurActive()
  },
}

/* A slow send ends with the person somewhere else: the focus stays where they are and doesn't jump to "Undo". */
export const SlowSendKeepsFocus: Story = {
  name: "A slow send doesn't take the focus",
  args: {
    onSubmit: fn(
      () => new Promise<void>((resolve) => window.setTimeout(resolve, 300)),
    ),
  },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Bad reply" }))
    await userEvent.click(
      await canvas.findByRole("button", { name: "Too long" }),
    )
    await userEvent.click(canvas.getByRole("button", { name: "Send" }))
    const copy = canvas.getByRole("button", { name: "Copy" })
    copy.focus()
    await canvas.findByRole("button", { name: "Undo" })
    await announced("Feedback sent")
    await expect(copy).toHaveFocus()
    blurActive()
  },
}

/* The app owns `value`: clearing the rating from outside closes the panel too. */
export const Controlled: Story = {
  name: "Rating controlled by the app",
  render: function Render(args) {
    const [value, setValue] = React.useState<FeedbackRating | null>(null)
    return (
      <>
        <Answer
          {...args}
          value={value}
          onValueChange={(next) => {
            args.onValueChange?.(next)
            setValue(next)
          }}
        />
        <Button
          variant="ghost"
          size="sm"
          className="ml-5"
          onClick={() => setValue(null)}
        >
          Clear on the other device
        </Button>
      </>
    )
  },
  play: async ({ canvas }) => {
    const down = canvas.getByRole("button", { name: "Bad reply" })
    await userEvent.click(down)
    await expect(
      await canvas.findByRole("region", {
        name: "Why didn't this reply help?",
      }),
    ).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Clear on the other device" }),
    )
    await expect(canvas.queryByRole("region")).toBeNull()
    await expect(down).toHaveAttribute("aria-pressed", "false")
    await userEvent.click(down)
    const panel = await canvas.findByRole("region", {
      name: "Why didn't this reply help?",
    })
    await expect(
      within(panel).getByRole("button", { name: "Too long" }),
    ).toHaveAttribute("aria-pressed", "false")
    blurActive()
  },
}

/* Esc closes the panel, keeps "Bad reply" and returns the focus to the thumb. */
export const CloseWithEscape: Story = {
  name: "Close with Esc",
  play: async ({ args, canvas }) => {
    const down = canvas.getByRole("button", { name: "Bad reply" })
    await userEvent.click(down)
    await waitFor(() =>
      expect(
        canvas.getByRole("button", { name: "Wrong tone for the brand" }),
      ).toHaveFocus(),
    )
    await userEvent.keyboard("{Escape}")
    await expect(canvas.queryByRole("region")).toBeNull()
    await expect(down).toHaveAttribute("aria-pressed", "true")
    await waitFor(() => expect(down).toHaveFocus())
    await expect(args.onSubmit).not.toHaveBeenCalled()
    down.blur()
  },
}

/* The panel's "Cancel" does the same as Esc: closes, keeps "Bad reply" and returns the focus to the thumb. */
export const CloseWithCancel: Story = {
  name: "Close with Cancel",
  play: async ({ args, canvas }) => {
    const down = canvas.getByRole("button", { name: "Bad reply" })
    await userEvent.click(down)
    const cancel = await canvas.findByRole("button", { name: "Cancel" })
    await expect(cancel.getBoundingClientRect().height).toBe(28)
    await userEvent.click(cancel)
    await expect(canvas.queryByRole("region")).toBeNull()
    await expect(down).toHaveAttribute("aria-pressed", "true")
    await waitFor(() => expect(down).toHaveFocus())
    await expect(args.onSubmit).not.toHaveBeenCalled()
    down.blur()
  },
}

/* Undo removes the whole rating and tells the app. */
export const Undo: Story = {
  name: "Undo the send",
  play: async ({ args, canvas }) => {
    const down = canvas.getByRole("button", { name: "Bad reply" })
    await userEvent.click(down)
    await userEvent.click(await canvas.findByRole("button", { name: "Other" }))
    await userEvent.click(canvas.getByRole("button", { name: "Send" }))
    await userEvent.click(await canvas.findByRole("button", { name: "Undo" }))
    await expect(args.onUndo).toHaveBeenCalledOnce()
    await expect(args.onValueChange).toHaveBeenLastCalledWith(null)
    await expect(down).toHaveAttribute("aria-pressed", "false")
    await expect(document.querySelector("[data-slot=feedback-sent]")).toBeNull()
    await waitFor(() => expect(down).toHaveFocus())
    await announced("Feedback undone")
    down.blur()
  },
}
