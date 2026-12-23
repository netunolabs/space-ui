import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import {
  expect,
  fireEvent,
  fn,
  screen,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { KitTextProvider, translate } from "@/components/ui/kit-text"

import { SendButton, sendButtonText } from "./send-button"

const meta = {
  title: "AI Chat/Composer/Send and stop button",
  component: SendButton,
  tags: ["autodocs"],
  args: {
    onSend: fn(),
    onStop: fn(),
    onOption: fn(),
    stopHint: "Stop Paid media",
  },
  decorators: [
    (Story) => (
      <div className="flex w-80 items-end justify-end rounded-xl bg-background px-2 pt-28 pb-2 shadow-composer">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SendButton>

export default meta
type Story = StoryObj<typeof meta>

const sendButton = (name: string | RegExp = "Send") =>
  screen.getByRole("button", { name })

const tooltip = async (name: string | RegExp) => {
  const tip = await screen.findByRole("tooltip", { name })
  await waitFor(() => expect(tip).toBeVisible())
  return tip
}

/* Without a draft the button is at 50%, but stays in the Tab order so the tooltip says what is missing. */
export const Empty: Story = {
  name: "Disabled (empty)",
  args: { hasDraft: false },
  play: async ({ args }) => {
    await userEvent.tab()
    const button = sendButton()
    await expect(button).toHaveFocus()
    await expect(button).toHaveAttribute("aria-disabled", "true")
    await tooltip("Write a message")
    await userEvent.click(button)
    await expect(args.onSend).not.toHaveBeenCalled()
    await expect(
      screen.getByRole("button", {
        name: "More send options",
        hidden: true,
      }),
    ).toHaveAttribute("inert")
  },
}

/* With text, the options segment grows on the right and a click sends. */
export const Ready: Story = {
  name: "Ready",
  args: { hasDraft: true },
  play: async ({ args }) => {
    const button = sendButton()
    await expect(button).not.toHaveAttribute("aria-disabled")
    await expect(button).toHaveAttribute("aria-keyshortcuts", "Enter")
    const options = screen.getByRole("button", { name: "More send options" })
    await expect(options).toHaveAttribute("data-slot", "send-options")
    await waitFor(() => expect(options.getBoundingClientRect().width).toBe(20))
    await userEvent.click(button)
    await expect(args.onSend).toHaveBeenCalledOnce()
  },
}

export const Hover: Story = {
  name: "Hover",
  args: { hasDraft: true },
  play: async () => {
    await userEvent.hover(sendButton())
    await tooltip("Send (Enter)")
  },
}

/* While sending, the spinner turns and the button says it is busy; another click doesn't send again. */
export const Sending: Story = {
  name: "Sending (spinner)",
  args: { hasDraft: true, sending: true },
  play: async ({ args }) => {
    const button = sendButton("Sending")
    await expect(button).toHaveAttribute("aria-busy", "true")
    await userEvent.click(button)
    await expect(args.onSend).not.toHaveBeenCalled()
  },
}

export const WaitingAttachments: Story = {
  name: "Waiting for attachments (disabled with a tooltip)",
  args: { hasDraft: true, uploading: true },
  play: async ({ args }) => {
    const button = sendButton("Send. Waiting for the attachments")
    await expect(button).toHaveAttribute("aria-disabled", "true")
    await userEvent.hover(button)
    await tooltip("Sending attachments…")
    await userEvent.click(button)
    await expect(args.onSend).not.toHaveBeenCalled()
  },
}

/* The agent works and the draft is empty: the raised button stops the work. */
export const Stop: Story = {
  name: "Stop (agent working, empty draft)",
  args: { working: true, hasDraft: false },
  play: async ({ args }) => {
    const button = sendButton("Stop")
    await userEvent.click(button)
    await expect(args.onStop).toHaveBeenCalledOnce()
    await expect(args.onSend).not.toHaveBeenCalled()
    await userEvent.unhover(button)
    await userEvent.hover(button)
    await tooltip("Stop Paid media")
  },
}

/* With text during the work, Enter queues it and ⌘↩ sends it into the running work. */
export const Queue: Story = {
  name: "Queue or send now (agent working, with text)",
  args: { working: true, hasDraft: true },
  play: async ({ args }) => {
    const button = sendButton("Send when it finishes")
    await expect(button.getAttribute("aria-keyshortcuts")).toMatch(
      /^Enter (Meta|Control)\+Enter$/,
    )
    await userEvent.click(button)
    await expect(args.onSend).toHaveBeenCalledOnce()
    await userEvent.unhover(button)
    await userEvent.hover(button)
    await tooltip(/^Send when it finishes \(Enter\) · .+ to send now$/)
  },
}

/* The chevron opens the options above, aligned right; arrows move, Enter picks and the focus returns. */
export const MenuOpen: Story = {
  name: "Send menu open",
  args: { working: true, hasDraft: true },
  decorators: [
    (Story) => (
      <div className="pt-16">
        <Story />
      </div>
    ),
  ],
  play: async ({ args }) => {
    const options = screen.getByRole("button", { name: "More send options" })
    options.focus()
    await userEvent.keyboard("{Enter}")
    const menu = await screen.findByRole("menu")
    const items = within(menu).getAllByRole("menuitem")
    await expect(items.map((item) => item.textContent)).toEqual([
      expect.stringContaining("Send now to the running work"),
      "Send later…",
      "Save as draft",
    ])
    await waitFor(() => expect(items[0]).toHaveFocus())
    await userEvent.keyboard("{ArrowDown}")
    await waitFor(() => expect(items[1]).toHaveFocus())
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(args.onOption).toHaveBeenCalledWith("later"))
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await waitFor(() => expect(options).toHaveFocus())
    await userEvent.click(options)
    const reopened = await screen.findByRole("menu")
    await waitFor(() =>
      expect(reopened.getAnimations({ subtree: true })).toHaveLength(0),
    )
  },
}

/* With no work running there is nothing to send now: only schedule and save. */
export const MenuIdle: Story = {
  name: "Send menu with no work running",
  args: { hasDraft: true },
  play: async ({ args }) => {
    const options = screen.getByRole("button", { name: "More send options" })
    await waitFor(() => expect(options.getBoundingClientRect().width).toBe(20))
    await userEvent.click(options)
    const menu = await screen.findByRole("menu")
    await expect(within(menu).getAllByRole("menuitem")).toHaveLength(2)
    await userEvent.click(
      within(menu).getByRole("menuitem", { name: "Save as draft" }),
    )
    await expect(args.onOption).toHaveBeenCalledWith("draft")
  },
}

/* On a phone the button is 40px, the options segment goes away and a short tap sends. */
export const Touch: Story = {
  name: "On a phone",
  args: { hasDraft: true, touch: true },
  play: async ({ args }) => {
    const button = sendButton()
    await expect(button.getBoundingClientRect().height).toBe(40)
    const options = screen.getByRole("button", {
      name: "More send options",
      hidden: true,
    })
    await expect(options).toHaveAttribute("inert")
    await expect(options.getBoundingClientRect().width).toBe(0)
    await userEvent.click(button)
    await expect(args.onSend).toHaveBeenCalledOnce()
  },
}

/* Holding send opens the options in a sheet; the touch that ends the gesture doesn't send. */
export const TouchHold: Story = {
  name: "Hold on a phone",
  args: { hasDraft: true, touch: true, working: true },
  play: async ({ args }) => {
    const button = sendButton("Send when it finishes")
    fireEvent.pointerDown(button, { clientX: 8, clientY: 8 })
    const sheet = await screen.findByRole("menu")
    await expect(sheet).toHaveAttribute("data-presentation", "sheet")
    fireEvent.pointerUp(button)
    fireEvent.click(button)
    await expect(args.onSend).not.toHaveBeenCalled()
    await waitFor(() =>
      expect(sheet.getAnimations({ subtree: true })).toHaveLength(0),
    )
    await userEvent.click(
      within(sheet).getByRole("menuitem", { name: "Save as draft" }),
    )
    await expect(args.onOption).toHaveBeenCalledWith("draft")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    await waitFor(() => expect(button).toHaveFocus())
    fireEvent.pointerDown(button, { clientX: 8, clientY: 8 })
    const again = await screen.findByRole("menu")
    fireEvent.pointerUp(button)
    await waitFor(() =>
      expect(again.getAnimations({ subtree: true })).toHaveLength(0),
    )
  },
}

/* A hold that doesn't end in a click swallows neither the next Enter nor the tap on stop after saving. */
export const HoldWithoutClick: Story = {
  name: "Hold without the final click",
  args: { touch: true, working: true },
  render: function Render(args) {
    const [hasDraft, setHasDraft] = React.useState(true)
    return (
      <SendButton
        {...args}
        hasDraft={hasDraft}
        onOption={(option) => {
          args.onOption?.(option)
          if (option === "draft") setHasDraft(false)
        }}
      />
    )
  },
  play: async ({ args }) => {
    const hold = async () => {
      const button = sendButton("Send when it finishes")
      fireEvent.pointerDown(button, { clientX: 8, clientY: 8 })
      const sheet = await screen.findByRole("menu")
      fireEvent.pointerUp(button)
      await waitFor(() =>
        expect(sheet.getAnimations({ subtree: true })).toHaveLength(0),
      )
      return sheet
    }
    await hold()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    sendButton("Send when it finishes").focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onSend).toHaveBeenCalledOnce()
    const sheet = await hold()
    await userEvent.click(
      within(sheet).getByRole("menuitem", { name: "Save as draft" }),
    )
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull())
    const stop = sendButton("Stop")
    fireEvent.pointerDown(stop, { clientX: 8, clientY: 8 })
    fireEvent.pointerUp(stop)
    fireEvent.click(stop)
    await expect(args.onStop).toHaveBeenCalledOnce()
    stop.blur()
  },
}

/* Two fingers that touch and lift leave no pending hold: the options don't open after sending. */
export const TwoFingerTap: Story = {
  name: "Two-finger tap",
  args: { hasDraft: true, touch: true },
  play: async ({ args }) => {
    const button = sendButton()
    fireEvent.pointerDown(button, { pointerId: 1, clientX: 8, clientY: 8 })
    fireEvent.pointerDown(button, { pointerId: 2, clientX: 12, clientY: 8 })
    fireEvent.pointerUp(button, { pointerId: 2 })
    fireEvent.click(button)
    await expect(args.onSend).toHaveBeenCalledOnce()
    await new Promise((resolve) => setTimeout(resolve, 700))
    await expect(screen.queryByRole("menu")).toBeNull()
  },
}

/* Clicking send keeps the cursor in the editor: the mousedown doesn't steal the focus, so typing goes on. */
export const KeepsEditorFocus: Story = {
  name: "Click keeps the focus in the editor",
  args: { hasDraft: true },
  render: (args) => (
    <div className="flex w-full flex-col gap-2">
      <textarea
        aria-label="Message"
        defaultValue="Pause remarketing"
        className="h-16 resize-none rounded-md border border-input bg-transparent px-2 py-1 text-sm"
      />
      <div className="flex justify-end">
        <SendButton {...args} />
      </div>
    </div>
  ),
  play: async ({ args }) => {
    const editor = screen.getByRole("textbox", { name: "Message" })
    await userEvent.click(editor)
    await userEvent.click(sendButton())
    await expect(args.onSend).toHaveBeenCalledOnce()
    await expect(editor).toHaveFocus()
    await userEvent.keyboard(" now")
    await expect(editor).toHaveValue("Pause remarketing now")
  },
}

/* Without options, the button keeps its four round corners in every state. */
export const NoOptions: Story = {
  name: "Without the options",
  args: { hasDraft: true, options: false },
  play: async ({ args }) => {
    const button = sendButton()
    await expect(
      screen.queryByRole("button", { name: "More send options", hidden: true }),
    ).toBeNull()
    const style = getComputedStyle(button)
    await expect(style.borderTopRightRadius).toBe(style.borderTopLeftRadius)
    await userEvent.click(button)
    await expect(args.onSend).toHaveBeenCalledOnce()
  },
}

const portuguese = [
  translate(sendButtonText, {
    send: "Enviar",
    sendHint: "Enviar (Enter)",
    options: "Mais opções de envio",
  }),
]

/* Every text of the button comes from the provider, and what is left out stays in English. */
export const Translated: Story = {
  name: "In another language",
  args: { hasDraft: true },
  decorators: [
    (Story) => (
      <KitTextProvider texts={portuguese}>
        <Story />
      </KitTextProvider>
    ),
  ],
  play: async () => {
    await userEvent.tab()
    await expect(sendButton("Enviar")).toHaveFocus()
    await tooltip("Enviar (Enter)")
    await userEvent.click(
      screen.getByRole("button", { name: "Mais opções de envio" }),
    )
    const draft = await screen.findByRole("menuitem", { name: "Save as draft" })
    await waitFor(() => expect(draft).toBeVisible())
  },
}
