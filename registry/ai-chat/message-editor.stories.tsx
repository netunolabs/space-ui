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

import { Button } from "@/components/ui/button"
import { Toaster } from "@/components/ui/toast"

import { sampleImages } from "../.storybook/samples"
import { AgentMessage } from "./agent-message"
import { MessageAttachments } from "./message-attachments"
import { MessageEditor } from "./message-editor"
import { VersionSwitcher } from "./message-versions"
import { UserMessage, UserMessageActions } from "./user-message"

const meta = {
  title: "AI Chat/Messages/Edit message",
  component: MessageEditor,
  tags: ["autodocs"],
  args: { defaultValue: "", onResend: fn() },
  decorators: [
    (Story) => (
      <div className="w-[min(760px,calc(100vw-2rem))] pb-12">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MessageEditor>

export default meta
type Story = StoryObj<typeof meta>

const NOW = "2026-12-10T14:40:00-03:00"
const SENT = "2026-12-10T14:31:00-03:00"
const REQUEST =
  "Create 3 options for the @lumicosmetics Holiday Kit carousel caption, warm tone, up to 150 characters, with #holidaygift."
const EDITED = REQUEST.replace("warm tone", "playful tone")
const FREIGHT = "Include free shipping over $150.00 in all three."

const resend = fn()
const failing = fn(() => Promise.reject(new Error("network")))

/* The first attempt fails right away; the others stay pending until the play decides. */
const attempts = { count: 0, settle: (_ok: boolean) => {} }
const flaky = fn(() => {
  attempts.count += 1
  if (attempts.count === 1) return Promise.reject(new Error("network"))
  return new Promise<void>((resolve, reject) => {
    attempts.settle = (ok) => (ok ? resolve() : reject(new Error("network")))
  })
})

type FlowProps = {
  defaultEditing?: boolean
  defaultText?: string
  sending?: boolean
  onResend?: (value: string) => unknown
  editDisabledReason?: string
  /** The app keeps the draft (`value` and `onValueChange`). */
  controlled?: boolean
  attachments?: React.ReactNode
}

const REPLIES = [
  "I wrote three options. The first leans on the gift, the second on shipping and the third on urgency.",
  "I redid the three options with the new tone. The first one plays with doubt about the gift.",
]

/* The pencil opens the editor in place of the bubble, and the reply below fades. Resending keeps the old version. */
function EditFlow({
  defaultEditing = false,
  defaultText = REQUEST,
  sending,
  onResend = resend,
  editDisabledReason,
  controlled,
  attachments,
}: FlowProps) {
  const [editing, setEditing] = React.useState(defaultEditing)
  const [history, setHistory] = React.useState([defaultText])
  const [version, setVersion] = React.useState(0)
  const [draft, setDraft] = React.useState(defaultText)
  const text = history[version]
  return (
    <div className="flex flex-col gap-5">
      <UserMessage
        text={text}
        editing={editing}
        versions={
          <VersionSwitcher
            value={version}
            count={history.length}
            onValueChange={setVersion}
          />
        }
        editor={
          <MessageEditor
            {...(controlled
              ? { value: draft, onValueChange: setDraft }
              : { defaultValue: text })}
            sending={sending}
            attachments={attachments}
            onCancel={() => setEditing(false)}
            onResend={async (value) => {
              await onResend(value)
              setHistory((all) => [...all, value])
              setVersion(history.length)
              setEditing(false)
            }}
          />
        }
        actions={
          <UserMessageActions
            text={text}
            time={SENT}
            now={NOW}
            reveal="always"
            onEdit={() => setEditing(true)}
            editDisabledReason={editDisabledReason}
          />
        }
      />
      <AgentMessage agentName="Community manager" dimmed={editing}>
        <p>{REPLIES[Math.min(version, REPLIES.length - 1)]}</p>
      </AgentMessage>
    </div>
  )
}

const toasts = () =>
  within(screen.getByRole("region", { name: "Notifications", hidden: true }))

const FAILURE = "The message couldn't be edited"

const failureToast = () => {
  const region = screen.queryByRole("region", { name: "Notifications" })
  return region && within(region).queryByText(FAILURE)
}

const fieldOf = () =>
  screen.getByRole("textbox", {
    name: "Edit message",
  }) as HTMLTextAreaElement

/* The pencil opens the editor with the cursor at the end; Esc in the field or on the buttons closes it and returns focus to the pencil. */
export const Editable: Story = {
  name: "Editable",
  render: () => <EditFlow />,
  play: async ({ canvas }) => {
    await userEvent.tab()
    await userEvent.tab()
    const pencil = canvas.getByRole("button", { name: "Edit" })
    await expect(pencil).toHaveFocus()
    await userEvent.keyboard("{Enter}")
    const field = fieldOf()
    await waitFor(() => expect(field).toHaveFocus())
    await expect(field.selectionStart).toBe(REQUEST.length)
    await userEvent.keyboard("{Escape}")
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Edit" })).toHaveFocus(),
    )
    await expect(canvas.queryByRole("textbox")).toBeNull()
    await userEvent.keyboard("{Enter}")
    await waitFor(() => expect(fieldOf()).toHaveFocus())
    await userEvent.tab()
    await expect(canvas.getByRole("button", { name: "Cancel" })).toHaveFocus()
    await userEvent.keyboard("{Escape}")
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Edit" })).toHaveFocus(),
    )
    await expect(canvas.queryByRole("textbox")).toBeNull()
    const tip = await screen.findByRole("tooltip", { name: "Edit" })
    await waitFor(() => expect(tip).toBeVisible())
  },
}

/* Shift+Enter breaks the line; with the field empty, "Resend" is disabled. */
export const Editing: Story = {
  name: "Editing",
  render: () => <EditFlow defaultEditing controlled />,
  play: async ({ canvas, canvasElement }) => {
    const field = fieldOf()
    await waitFor(() => expect(field).toHaveFocus())
    await expect(
      canvas.getByText("Editing · the conversation restarts from here"),
    ).toBeVisible()
    const send = canvas.getByRole("button", { name: "Resend" })
    await userEvent.clear(field)
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await userEvent.paste(REQUEST)
    await expect(send).not.toHaveAttribute("aria-disabled")
    const start = REQUEST.indexOf("warm")
    field.setSelectionRange(start, start + 4)
    await userEvent.keyboard("playful")
    await expect(field).toHaveValue(EDITED)
    await userEvent.keyboard("{Shift>}{Enter}{/Shift}")
    await expect(field.value).toContain("playful\n")
    await userEvent.keyboard("{Backspace}")
    await expect(field).toHaveValue(EDITED)
    const prose = canvasElement.querySelectorAll("[data-slot=chat-prose]")
    await expect(getComputedStyle(prose[0] as HTMLElement).opacity).toBe("0.6")
    await expect(getComputedStyle(send).height).toBe("28px")
  },
}

/* Sending: the text is read-only, the button spins at 70% and Enter doesn't send again. */
export const Sending: Story = {
  name: "Sending the edit",
  render: () => (
    <EditFlow defaultEditing defaultText={EDITED} sending onResend={resend} />
  ),
  play: async ({ canvas }) => {
    resend.mockClear()
    const field = fieldOf()
    await expect(field).toHaveAttribute("readonly")
    const send = canvas.getByRole("button", { name: "Resending" })
    await expect(send).toHaveAttribute("aria-disabled", "true")
    await expect(getComputedStyle(send).opacity).toBe("0.7")
    await expect(send.querySelector("[data-slot=spinner]")).toBeTruthy()
    await userEvent.click(field)
    await userEvent.keyboard("{Enter}")
    send.focus()
    await userEvent.keyboard("{Enter}")
    await expect(resend).not.toHaveBeenCalled()
    field.focus()
  },
}

function LateEditor() {
  const [open, setOpen] = React.useState(false)
  return (
    <div className="flex flex-col items-end gap-3">
      <Button variant="raised" size="compact" onClick={() => setOpen(true)}>
        Show the editor
      </Button>
      {open ? (
        <MessageEditor
          defaultValue={REQUEST}
          autoFocus={false}
          onResend={resend}
        />
      ) : null}
    </div>
  )
}

const editorRef = React.createRef<HTMLDivElement>()

/* With the app's ref on the editor, Esc in the field still cancels. */
export const WithRef: Story = {
  name: "With the app's ref",
  args: { defaultValue: REQUEST, onCancel: fn() },
  render: (args) => <MessageEditor ref={editorRef} {...args} />,
  play: async ({ args, canvasElement }) => {
    await expect(editorRef.current).toBe(
      canvasElement.querySelector("[data-slot=message-editor]"),
    )
    const field = fieldOf()
    await waitFor(() => expect(field).toHaveFocus())
    await userEvent.keyboard("{Escape}")
    await expect(args.onCancel).toHaveBeenCalledOnce()
    field.blur()
  },
}

/* The Esc that closes the IME candidate window (Japanese, Chinese, Korean) doesn't cancel the edit. */
export const EscapeWhileComposing: Story = {
  name: "Esc during IME composition",
  args: { defaultValue: REQUEST, onCancel: fn() },
  play: async ({ args }) => {
    const field = fieldOf()
    await waitFor(() => expect(field).toHaveFocus())
    fireEvent.keyDown(field, { key: "Escape", isComposing: true })
    await expect(args.onCancel).not.toHaveBeenCalled()
    await userEvent.keyboard("{Escape}")
    await expect(args.onCancel).toHaveBeenCalledOnce()
    field.blur()
  },
}

const keptFailing = fn(() => Promise.reject(new Error("network")))

/* The app may keep the editor mounted after Cancel, as when asking to confirm: the next resend reports failure again. */
export const KeptAfterCancel: Story = {
  name: "Kept open after canceling",
  args: { defaultValue: REQUEST, onCancel: fn(), onResend: keptFailing },
  render: (args) => (
    <>
      <MessageEditor {...args} />
      <Toaster />
    </>
  ),
  play: async ({ args, canvas }) => {
    keptFailing.mockClear()
    await waitFor(() => expect(fieldOf()).toHaveFocus())
    await userEvent.keyboard("{Escape}")
    await expect(args.onCancel).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole("button", { name: "Resend" }))
    await expect(keptFailing).toHaveBeenCalledWith(REQUEST)
    await waitFor(() => expect(failureToast()).toBeVisible())
    await userEvent.click(
      await screen.findByRole("button", { name: "Try again" }),
    )
    await waitFor(() => expect(keptFailing).toHaveBeenCalledTimes(2))
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }))
    await waitFor(() => expect(failureToast()).toBeNull())
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* With autoFocus={false}, the editor that mounts doesn't take focus from whoever has it. */
export const WithoutFocus: Story = {
  name: "Open without taking focus",
  render: () => <LateEditor />,
  play: async ({ canvas }) => {
    const opener = canvas.getByRole("button", { name: "Show the editor" })
    await userEvent.click(opener)
    const field = await canvas.findByRole("textbox")
    await expect(field).toHaveValue(REQUEST)
    await expect(opener).toHaveFocus()
    await expect(field).not.toHaveFocus()
    opener.blur()
  },
}

/* If the send fails, the editor stays open; "Try again" in the toast sends the text that is in the field. */
export const Failed: Story = {
  name: "Failed to send",
  render: () => (
    <>
      <EditFlow defaultEditing controlled onResend={failing} />
      <Toaster />
    </>
  ),
  play: async ({ canvas }) => {
    failing.mockClear()
    const field = fieldOf()
    await waitFor(() => expect(field).toHaveFocus())
    const start = REQUEST.indexOf("warm")
    field.setSelectionRange(start, start + 4)
    await userEvent.keyboard("playful")
    await userEvent.click(canvas.getByRole("button", { name: "Resend" }))
    await expect(failing).toHaveBeenCalledWith(EDITED)
    await expect(await toasts().findByText(FAILURE)).toBeVisible()
    await expect(fieldOf()).toHaveValue(EDITED)
    const changed = EDITED.replace("3 options", "4 options")
    await userEvent.clear(fieldOf())
    await userEvent.paste(changed)
    await userEvent.click(
      await screen.findByRole("button", { name: "Try again" }),
    )
    await waitFor(() => expect(failing).toHaveBeenCalledTimes(2))
    await expect(failing).toHaveBeenLastCalledWith(changed)
    await waitFor(() => expect(toasts().getAllByText(FAILURE)).toHaveLength(1))
    await expect(toasts().getByText(FAILURE)).toBeVisible()
    const send = await canvas.findByRole("button", { name: "Resend" })
    await expect(send).toBeVisible()
    send.blur()
  },
}

/* The toast of an old failure doesn't resend over a pending send or after canceling. */
export const RetryGuard: Story = {
  name: "Try again without sending twice",
  render: () => (
    <>
      <EditFlow defaultEditing onResend={flaky} />
      <Toaster />
    </>
  ),
  play: async ({ canvas, canvasElement }) => {
    flaky.mockClear()
    attempts.count = 0
    await waitFor(() => expect(fieldOf()).toHaveFocus())
    await userEvent.click(canvas.getByRole("button", { name: "Resend" }))
    const first = await screen.findByRole("button", { name: "Try again" })
    await userEvent.click(canvas.getByRole("button", { name: "Resend" }))
    await expect(flaky).toHaveBeenCalledTimes(2)
    await expect(
      canvas.getByRole("button", { name: "Resending" }),
    ).toBeVisible()
    await expect(
      canvasElement.querySelector("[data-slot=user-message-announcer]"),
    ).toHaveTextContent("Resending the message")
    first.click()
    await expect(flaky).toHaveBeenCalledTimes(2)
    await waitFor(() => expect(failureToast()).toBeNull())
    attempts.settle(false)
    const second = await screen.findByRole("button", { name: "Try again" })
    await userEvent.click(canvas.getByRole("button", { name: "Cancel" }))
    await expect(canvas.queryByRole("textbox")).toBeNull()
    second.click()
    await expect(flaky).toHaveBeenCalledTimes(2)
    await waitFor(() => expect(failureToast()).toBeNull())
  },
}

/* Resending replaces the text, closes the editor, returns focus to the pencil and the screen reader hears the success. */
export const Resent: Story = {
  name: "Resent",
  render: () => <EditFlow defaultEditing onResend={resend} />,
  play: async ({ canvas, canvasElement }) => {
    resend.mockClear()
    const field = fieldOf()
    await waitFor(() => expect(field).toHaveFocus())
    const start = REQUEST.indexOf("warm")
    field.setSelectionRange(start, start + 4)
    await userEvent.keyboard("playful{Enter}")
    await expect(resend).toHaveBeenCalledWith(EDITED)
    await waitFor(() => expect(canvas.getByText(EDITED)).toBeVisible())
    await waitFor(() =>
      expect(canvas.getByRole("button", { name: "Edit" })).toHaveFocus(),
    )
    await expect(
      canvasElement.querySelector("[data-slot=user-message-announcer]"),
    ).toHaveTextContent("Message resent")
    const switcher = canvasElement.querySelector(
      "[data-slot=version-switcher]",
    ) as HTMLElement
    await expect(switcher).toHaveTextContent("2/2")
    await expect(canvas.getByText(REPLIES[1])).toBeVisible()
    await userEvent.click(
      canvas.getByRole("button", { name: "Previous version" }),
    )
    await expect(canvas.getByText(REQUEST)).toBeVisible()
    await expect(canvas.getByText(REPLIES[0])).toBeVisible()
    await userEvent.click(canvas.getByRole("button", { name: "Next version" }))
    await expect(canvas.getByText(EDITED)).toBeVisible()
    ;(document.activeElement as HTMLElement).blur()
  },
}

/* The play decides when the app's send finishes and whether it worked. */
const appSend = { finish: (_ok: boolean) => {} }

/* The app turns `sending` on in onResend, with no Promise, and closes on success. `late` does it a task later; `closeAtOnce` closes in onResend. */
function AppSendFlow({
  late = false,
  closeAtOnce = false,
}: {
  late?: boolean
  closeAtOnce?: boolean
}) {
  const [editing, setEditing] = React.useState(true)
  const [sending, setSending] = React.useState(false)
  const [text, setText] = React.useState(REQUEST)
  const draft = React.useRef(text)
  const timer = React.useRef(0)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  React.useEffect(() => {
    appSend.finish = (ok) => {
      setSending(false)
      if (!ok) return
      setText(draft.current)
      setEditing(false)
    }
  })
  return (
    <UserMessage
      text={text}
      editing={editing}
      editor={
        <MessageEditor
          defaultValue={text}
          sending={sending}
          onCancel={() => setEditing(false)}
          onResend={(value) => {
            draft.current = value
            if (late) timer.current = window.setTimeout(() => setSending(true))
            else setSending(true)
            if (!closeAtOnce) return
            setText(value)
            setEditing(false)
          }}
        />
      }
      actions={
        <UserMessageActions
          text={text}
          time={SENT}
          now={NOW}
          reveal="always"
          onEdit={() => setEditing(true)}
        />
      }
    />
  )
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 100))

/* Keeps everything that went through the region: an announcement replaced right after isn't missed by the test. */
function listen(region: Element) {
  const heard: string[] = []
  const observer = new MutationObserver(() => {
    if (region.textContent) heard.push(region.textContent)
  })
  observer.observe(region, { childList: true, subtree: true })
  return { heard, stop: () => observer.disconnect() }
}

async function playAppSend({
  canvas,
  canvasElement,
}: {
  canvas: ReturnType<typeof within>
  canvasElement: HTMLElement
}) {
  const region = canvasElement.querySelector(
    "[data-slot=user-message-announcer]",
  ) as Element
  const { heard, stop } = listen(region)
  await waitFor(() => expect(fieldOf()).toHaveFocus())
  await userEvent.keyboard("{Enter}")
  await expect(
    await canvas.findByRole("button", { name: "Resending" }),
  ).toBeVisible()
  await settle()
  await expect(heard).toContain("Resending the message")
  appSend.finish(false)
  await expect(
    await canvas.findByRole("button", { name: "Resend" }),
  ).toBeVisible()
  await userEvent.click(canvas.getByRole("button", { name: "Cancel" }))
  await expect(canvas.queryByRole("textbox")).toBeNull()
  await settle()
  await expect(heard).not.toContain("Message resent")
  await userEvent.click(canvas.getByRole("button", { name: "Edit" }))
  const field = await waitFor(() => fieldOf())
  await waitFor(() => expect(field).toHaveFocus())
  const start = REQUEST.indexOf("warm")
  field.setSelectionRange(start, start + 4)
  await userEvent.keyboard("playful{Enter}")
  await expect(
    await canvas.findByRole("button", { name: "Resending" }),
  ).toBeVisible()
  await settle()
  await expect(heard).not.toContain("Message resent")
  appSend.finish(true)
  await waitFor(() => expect(canvas.getByText(EDITED)).toBeVisible())
  await waitFor(() => expect(heard.at(-1)).toBe("Message resent"))
  stop()
  ;(document.activeElement as HTMLElement).blur()
}

/* When the app sends, "Message resent" only goes out when the editor closes without Cancel; failure and Cancel are silent. */
export const AppTrackedSend: Story = {
  name: "Send tracked by the app",
  render: () => <AppSendFlow />,
  play: playAppSend,
}

/* `sending` arrives after onResend returns: passing the prop is enough for the editor to wait. */
export const AppTrackedSendLate: Story = {
  name: "Send tracked by the app, with a late sending",
  render: () => <AppSendFlow late />,
  play: playAppSend,
}

/* The editor leaves in the same tick as onResend, before it returns: the announcement goes out all the same. */
export const AppTrackedSendClosedAtOnce: Story = {
  name: "Send tracked by the app, with the editor closed in onResend",
  render: () => <AppSendFlow closeAtOnce />,
  play: async ({ canvas, canvasElement }) => {
    const region = canvasElement.querySelector(
      "[data-slot=user-message-announcer]",
    ) as Element
    const { heard, stop } = listen(region)
    const field = fieldOf()
    await waitFor(() => expect(field).toHaveFocus())
    const start = REQUEST.indexOf("warm")
    field.setSelectionRange(start, start + 4)
    await userEvent.keyboard("playful{Enter}")
    await waitFor(() => expect(canvas.getByText(EDITED)).toBeVisible())
    await waitFor(() => expect(heard).toContain("Message resent"))
    stop()
    ;(document.activeElement as HTMLElement).blur()
  },
}

const [canyon] = sampleImages

/* On a phone the editor fills the column and shows the message attachments between the text and the buttons. */
export const Mobile: Story = {
  name: "On a phone, with attachments (360px)",
  decorators: [
    (Story) => (
      <div className="w-[360px]">
        <Story />
      </div>
    ),
  ],
  render: () => (
    <EditFlow
      defaultEditing
      attachments={
        <MessageAttachments
          from="agent"
          media={[
            { ...canyon, name: "holiday-kit-1.jpg", width: 560, height: 384 },
          ]}
          files={[
            {
              name: "holiday-2026-briefing.pdf",
              size: Math.round(2.4 * 1024 * 1024),
              type: "application/pdf",
            },
          ]}
        />
      }
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const editor = canvasElement.querySelector(
      "[data-slot=message-editor]",
    ) as HTMLElement
    const box = editor.firstElementChild as HTMLElement
    await expect(box.getBoundingClientRect().width).toBe(360)
    const field = fieldOf()
    await waitFor(() => expect(field).toHaveFocus())
    const files = editor.querySelector(
      "[data-slot=message-attachments]",
    ) as HTMLElement
    const send = canvas.getByRole("button", { name: "Resend" })
    await expect(files.getBoundingClientRect().top).toBeGreaterThanOrEqual(
      field.getBoundingClientRect().bottom,
    )
    await expect(files.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      send.getBoundingClientRect().top,
    )
    await expect(
      canvas.getByText("holiday-2026-briefing.pdf · 2.4 MB"),
    ).toBeVisible()
    await expect(editor.scrollWidth).toBeLessThanOrEqual(360)
  },
}

/* With the previous send still going out, the pencil stays in the Tab order but doesn't open: the tooltip says why. */
export const PendingSend: Story = {
  name: "Locked while another send is pending",
  render: () => (
    <div className="flex flex-col gap-5">
      <EditFlow editDisabledReason="Wait for the next message to finish sending" />
      <UserMessage text={FREIGHT} delivery="sending" />
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.tab()
    await userEvent.tab()
    const pencil = canvas.getByRole("button", { name: "Edit" })
    await expect(pencil).toHaveFocus()
    await expect(pencil).toHaveAttribute("aria-disabled", "true")
    await expect(pencil).toHaveAccessibleDescription(
      "Wait for the next message to finish sending",
    )
    await userEvent.keyboard("{Enter}")
    await expect(canvas.queryByRole("textbox")).toBeNull()
    pencil.blur()
  },
}

/* After the agent published, the pencil stays in the Tab order but doesn't open: the tooltip says why, aligned right. */
export const Blocked: Story = {
  name: "Locked",
  render: () => (
    <EditFlow editDisabledReason="After this message the agent published a post" />
  ),
  play: async ({ canvas }) => {
    await userEvent.tab()
    await userEvent.tab()
    const pencil = canvas.getByRole("button", { name: "Edit" })
    await expect(pencil).toHaveFocus()
    await expect(pencil).toHaveAttribute("aria-disabled", "true")
    await expect(pencil).toHaveAccessibleDescription(
      "After this message the agent published a post",
    )
    await userEvent.keyboard("{Enter}")
    await expect(canvas.queryByRole("textbox")).toBeNull()
    const tip = await screen.findByRole("tooltip")
    await waitFor(() => expect(tip).toBeVisible())
    await expect(tip.dataset.align).toBe("end")
    await expect(tip.getBoundingClientRect().right).toBeCloseTo(
      pencil.getBoundingClientRect().right,
      0,
    )
  },
}
