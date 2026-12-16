import type { Meta, StoryObj } from "@storybook/react-vite"
import * as React from "react"
import { hydrateRoot } from "react-dom/client"
import { renderToString } from "react-dom/server"
import {
  expect,
  fireEvent,
  fn,
  userEvent,
  waitFor,
  within,
} from "storybook/test"

import { MentionPill } from "./mention-pill"

import {
  MessageQueue,
  type MessageQueueProps,
  type QueuedMessage,
} from "./message-queue"

const photo: QueuedMessage = {
  id: "photo",
  text: "Use photo 2 in the carousel",
  attachments: 1,
}
const friday: QueuedMessage = {
  id: "friday",
  text: "Then schedule it for Friday at 18:00",
}
const report: QueuedMessage = {
  id: "report",
  text: "Send the weekly report to Ana",
  status: "scheduled",
  scheduledAt: "2026-12-13T15:00:00-03:00",
}
const carla: QueuedMessage = {
  id: "carla",
  text: "Reply to Carla in the Reels comments",
  status: "failed",
}

type SceneProps = MessageQueueProps & {
  /** Like the app: sending now switches the message to "sending". */
  sendMarksSending?: boolean
  /** Like an app that waits for the server: a sent message only leaves the queue after this many ms. */
  sendDelay?: number
  /** A message that joins the queue right after mount. */
  arriving?: QueuedMessage[]
}

const leave = (id: string) => (list: QueuedMessage[]) =>
  list.filter((message) => message.id !== id)

/* The queue is controlled: the scene keeps the messages as the app would. */
function QueueScene({
  messages,
  onReorder,
  onDelete,
  onEdit,
  onSendNow,
  sendMarksSending,
  sendDelay,
  arriving,
  ...args
}: SceneProps) {
  const [list, setList] = React.useState(messages)
  const field = React.useRef<HTMLTextAreaElement>(null)
  const byId = new Map(list.map((message) => [message.id, message]))
  React.useEffect(() => {
    const timers = (arriving ?? []).map((message, index) =>
      window.setTimeout(
        () => setList((current) => [...current, message]),
        300 + index * 1800,
      ),
    )
    return () => {
      for (const timer of timers) window.clearTimeout(timer)
    }
  }, [arriving])
  return (
    <div className="w-[min(100%,46rem)] px-4 pt-10 pb-4">
      <MessageQueue
        finalFocus={() => field.current}
        {...args}
        messages={list}
        onSendNow={(message) => {
          if (sendDelay)
            window.setTimeout(() => setList(leave(message.id)), sendDelay)
          if (sendMarksSending)
            setList((current) =>
              current.map((m) =>
                m.id === message.id ? { ...m, status: "sending" } : m,
              ),
            )
          onSendNow?.(message)
        }}
        onReorder={(ids) => {
          setList(ids.flatMap((id) => byId.get(id) ?? []))
          onReorder?.(ids)
        }}
        onDelete={(message) => {
          setList(leave(message.id))
          onDelete?.(message)
        }}
        onEdit={(message, text) => {
          setList((current) =>
            current.map((m) => (m.id === message.id ? { ...m, text } : m)),
          )
          onEdit?.(message, text)
        }}
      />
      <textarea
        ref={field}
        aria-label="Message to Paid media"
        placeholder="Send more instructions or wait for it to finish"
        className="relative block h-28 w-full resize-none rounded-xl bg-background px-4 pt-3 text-sm shadow-composer ring-1 ring-border outline-none placeholder:text-faint-foreground"
      />
    </div>
  )
}

const meta = {
  title: "AI Chat/Composer/Message queue",
  component: MessageQueue,
  tags: ["autodocs"],
  args: {
    messages: [photo, friday],
    agentName: "Paid media",
    defaultOpen: true,
    now: "2026-12-13T14:48:00-03:00",
    onOpenChange: fn(),
    onReorder: fn(),
    onSendNow: fn(),
    onReschedule: fn(),
    onDelete: fn(),
    onEdit: fn(),
  },
  render: (args) => <QueueScene {...args} />,
  parameters: { a11y: { test: "error" } },
} satisfies Meta<typeof MessageQueue>

export default meta
type Story = StoryObj<typeof meta>

const rows = (canvasElement: HTMLElement) =>
  within(canvasElement).queryAllByRole("listitem")

/* The screenshot has no focus ring, as in the prototype; focus is already checked before it. */
const blur = () => (document.activeElement as HTMLElement | null)?.blur()

export const Collapsed: Story = {
  name: "Collapsed (Queue · 2)",
  args: { defaultOpen: false },
  play: async ({ canvasElement, args }) => {
    const header = within(canvasElement).getByRole("button", {
      name: "Queue 2 messages",
    })
    await expect(header).toHaveAttribute("aria-expanded", "false")
    await expect(rows(canvasElement)).toHaveLength(0)
    await userEvent.click(header)
    await expect(args.onOpenChange).toHaveBeenCalledWith(true)
    await waitFor(() => expect(rows(canvasElement)).toHaveLength(2))
    await userEvent.keyboard("{Enter}")
    await expect(header).toHaveAttribute("aria-expanded", "false")
    blur()
  },
}

export const Open: Story = {
  name: "Open",
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [first, second] = rows(canvasElement)
    await expect(first).toHaveTextContent(
      "Use photo 2 in the carousel11 attachmentGoes out when Paid media finishes",
    )
    await expect(
      within(first).getByText("Use photo 2 in the carousel"),
    ).toHaveClass("truncate")
    await expect(second).toHaveTextContent("Goes out when Paid media finishes")
    await expect(
      canvas.getByRole("button", { name: "Move: Use photo 2 in the carousel" }),
    ).toHaveAccessibleDescription(/Space picks up the message/)
    await expect(canvas.getByRole("list")).toBeVisible()
  },
}

export const HoverActions: Story = {
  name: "Hover with actions",
  play: async ({ canvasElement }) => {
    const first = rows(canvasElement)[0]
    const row = within(first)
    const names = row
      .getAllByRole("button")
      .map((button) => button.getAttribute("aria-label"))
    await expect(names).toEqual([
      "Move: Use photo 2 in the carousel",
      "Send now: Use photo 2 in the carousel",
      "Edit: Use photo 2 in the carousel",
      "Change time: Use photo 2 in the carousel",
      "Delete: Use photo 2 in the carousel",
    ])
    await expect(
      within(rows(canvasElement)[1]).getByRole("button", {
        name: "Delete: Then schedule it for Friday at 18:00",
      }),
    ).toBeInTheDocument()
    await userEvent.hover(first)
    const send = row.getByRole("button", { name: /^Send now/ })
    const bar = send.parentElement as HTMLElement
    const handle = row.getByRole("button", { name: /^Move/ })
    await waitFor(() => expect(getComputedStyle(bar).opacity).toBe("1"))
    await waitFor(() => expect(getComputedStyle(handle).opacity).toBe("1"))
    await userEvent.hover(send)
    const tip = await within(document.body).findByRole("tooltip")
    await waitFor(() => expect(tip).toBeVisible())
    await expect(tip).toHaveTextContent(/^Send now$/)
    await userEvent.unhover(send)
    await userEvent.hover(first)
    await waitFor(() =>
      expect(within(document.body).queryByRole("tooltip")).toBeNull(),
    )
    await expect(document.activeElement).toBe(document.body)
  },
}

/* Deleting or sending removes the row's buttons: focus goes to the neighbor, and the screen reader says what happened. */
export const FocusAfterLeaving: Story = {
  name: "Focus after deleting or sending",
  args: { messages: [photo, friday, report] },
  render: (args) => <QueueScene {...args} sendMarksSending />,
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement)
    const announcer = () => canvasElement.querySelector("[data-slot=announcer]")
    await step("Delete moves focus to Delete in the next row", async () => {
      canvas.getByRole("button", { name: `Delete: ${photo.text}` }).focus()
      await userEvent.keyboard("{Enter}")
      await expect(args.onDelete).toHaveBeenCalledWith(photo)
      await waitFor(() =>
        expect(
          canvas.getByRole("button", { name: `Delete: ${friday.text}` }),
        ).toHaveFocus(),
      )
      await expect(announcer()).toHaveTextContent(
        "Message deleted from the queue",
      )
    })
    await step(
      "Send now moves focus to the next one still waiting",
      async () => {
        canvas.getByRole("button", { name: `Send now: ${friday.text}` }).focus()
        await userEvent.keyboard("{Enter}")
        await expect(args.onSendNow).toHaveBeenCalledWith(friday)
        await waitFor(() =>
          expect(
            canvas.getByRole("button", {
              name: `Send now: ${report.text}`,
            }),
          ).toHaveFocus(),
        )
        await expect(announcer()).toHaveTextContent(`Sending: ${friday.text}`)
      },
    )
    await step("with no other row, focus goes to the header", async () => {
      await userEvent.keyboard("{Enter}")
      await waitFor(() =>
        expect(
          canvas.getByRole("button", { name: "Queue 2 messages" }),
        ).toHaveFocus(),
      )
    })
    blur()
  },
}

const settle = () => new Promise((resolve) => window.setTimeout(resolve, 150))

/* The last one leaves and focus returns to the field; a send waiting on the server does not steal focus from someone already there. */
export const QueueEmpties: Story = {
  name: "The queue empties: focus returns to the field",
  args: { messages: [photo, friday, report] },
  render: (args) => <QueueScene {...args} sendDelay={400} />,
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement)
    const field = canvas.getByRole("textbox", {
      name: "Message to Paid media",
    })
    const spoken = () =>
      canvasElement.querySelector("[data-slot=announcer]")?.lastElementChild
    await step(
      "a send waiting on the server does not steal focus",
      async () => {
        canvas.getByRole("button", { name: `Send now: ${photo.text}` }).focus()
        await userEvent.keyboard("{Enter}")
        await expect(args.onSendNow).toHaveBeenCalledWith(photo)
        await userEvent.click(field)
        await waitFor(() => expect(rows(canvasElement)).toHaveLength(2))
        await settle()
        await expect(field).toHaveFocus()
      },
    )
    await step("two deletions in a row are read twice", async () => {
      canvas.getByRole("button", { name: `Delete: ${friday.text}` }).focus()
      await userEvent.keyboard("{Enter}")
      await waitFor(() =>
        expect(
          canvas.getByRole("button", { name: `Delete: ${report.text}` }),
        ).toHaveFocus(),
      )
      const first = spoken()
      await expect(first).toHaveTextContent("Message deleted from the queue")
      await userEvent.keyboard("{Enter}")
      await waitFor(() => expect(spoken()).not.toBe(first))
      await expect(spoken()).toHaveTextContent("Message deleted from the queue")
    })
    await step("with no messages, focus goes to the field", async () => {
      await waitFor(() => expect(field).toHaveFocus())
      await expect(
        canvas.queryByRole("region", { name: "Message queue" }),
      ).toBeNull()
      await expect(args.onDelete).toHaveBeenCalledTimes(2)
    })
  },
}

const ARRIVALS = [friday, report]

/* The number flashes inverted for 1.2 s on each arrival; the capture is taken mid second flash, as in the prototype. */
export const Arrival: Story = {
  name: "One more arrived",
  args: { messages: [photo], defaultOpen: false },
  render: (args) => <QueueScene {...args} arriving={ARRIVALS} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const flash = (header: HTMLElement) => header.querySelector("[data-flash]")
    const first = await canvas.findByRole("button", {
      name: "Queue 2 messages",
    })
    await waitFor(() => expect(flash(first)).not.toBeNull())
    await waitFor(() => expect(flash(first)).toBeNull(), { timeout: 2000 })
    const second = await canvas.findByRole(
      "button",
      { name: "Queue 3 messages" },
      { timeout: 2500 },
    )
    await waitFor(() => expect(flash(second)).not.toBeNull())
  },
}

export const Dragging: Story = {
  name: "Dragging",
  args: { messages: [photo, friday, report] },
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement)
    const handle = canvas.getByRole("button", {
      name: "Move: Use photo 2 in the carousel",
    })
    await step(
      "Space picks up, the arrow moves down and Space drops",
      async () => {
        handle.focus()
        await userEvent.keyboard(" ")
        await expect(rows(canvasElement)[0]).toHaveAttribute("data-moving")
        await userEvent.keyboard("{ArrowDown}")
        await userEvent.keyboard(" ")
        await expect(args.onReorder).toHaveBeenCalledWith([
          "friday",
          "photo",
          "report",
        ])
        await expect(rows(canvasElement)[1]).toHaveTextContent(photo.text)
        await waitFor(() =>
          expect(
            canvas.getByRole("button", { name: `Move: ${photo.text}` }),
          ).toHaveFocus(),
        )
      },
    )
    await step("Esc cancels: the order returns and focus stays", async () => {
      await userEvent.keyboard(" ")
      await userEvent.keyboard("{ArrowDown}")
      await expect(rows(canvasElement)[2]).toHaveTextContent(photo.text)
      await userEvent.keyboard("{Escape}")
      await expect(rows(canvasElement)[1]).toHaveTextContent(photo.text)
      await expect(args.onReorder).toHaveBeenCalledOnce()
      await expect(
        canvas.getByRole("button", { name: `Move: ${photo.text}` }),
      ).toHaveFocus()
    })
    await step("dragging with the pointer also reorders", async () => {
      const grip = canvas.getByRole("button", { name: `Move: ${report.text}` })
      const box = grip.getBoundingClientRect()
      const at = (dy: number) => ({
        pointerId: 7,
        pointerType: "mouse",
        isPrimary: true,
        button: 0,
        buttons: 1,
        clientX: box.x + 4,
        clientY: box.y + 4 + dy,
      })
      fireEvent.pointerDown(grip, at(0))
      for (const dy of [-12, -40, -80])
        fireEvent.pointerMove(grip.ownerDocument, at(dy))
      await waitFor(() =>
        expect(rows(canvasElement)[0]).toHaveTextContent(report.text),
      )
      fireEvent.pointerUp(grip.ownerDocument, { ...at(-80), buttons: 0 })
      await waitFor(() =>
        expect(args.onReorder).toHaveBeenLastCalledWith([
          "report",
          "friday",
          "photo",
        ]),
      )
    })
    await step("picks it up again for the capture", async () => {
      canvas.getByRole("button", { name: `Move: ${photo.text}` }).focus()
      await userEvent.keyboard(" ")
      await expect(rows(canvasElement)[2]).toHaveAttribute("data-moving")
      await userEvent.keyboard("{ArrowUp}")
      await expect(rows(canvasElement)[1]).toHaveAttribute("data-moving")
    })
  },
}

export const Sending: Story = {
  name: "Sending",
  args: { messages: [{ ...photo, status: "sending" }, friday] },
  play: async ({ canvasElement }) => {
    const row = within(rows(canvasElement)[0])
    await expect(rows(canvasElement)[0]).toHaveTextContent("Sending…")
    await expect(row.queryAllByRole("button")).toEqual([])
    await expect(
      rows(canvasElement)[0].querySelector("[data-slot=spinner]"),
    ).not.toBeNull()
  },
}

export const Failed: Story = {
  name: "Failed",
  args: { messages: [carla, friday] },
  play: async ({ canvasElement, args }) => {
    const row = within(rows(canvasElement)[0])
    await expect(rows(canvasElement)[0]).toHaveTextContent(
      "Couldn't send. Try again",
    )
    await expect(
      rows(canvasElement)[0].querySelector("[data-slot=queue-row-status]"),
    ).toHaveClass("group-data-[status=failed]/row:text-status-danger-text")
    await userEvent.click(
      row.getByRole("button", { name: `Send now: ${carla.text}` }),
    )
    await expect(args.onSendNow).toHaveBeenCalledWith(carla)
    await userEvent.unhover(rows(canvasElement)[0])
    await waitFor(() =>
      expect(rows(canvasElement)[0]).not.toHaveAttribute("data-hovered"),
    )
    blur()
  },
}

export const Scheduled: Story = {
  name: "Scheduled",
  args: { messages: [photo, report] },
  play: async ({ canvasElement, args }) => {
    const row = within(rows(canvasElement)[1])
    await expect(rows(canvasElement)[1]).toHaveTextContent(
      "Scheduled for 15:00 · in 12 min",
    )
    await userEvent.click(row.getByRole("button", { name: /^Change time/ }))
    await expect(args.onReschedule).toHaveBeenCalledWith(report)
    blur()
  },
}

export const Editing: Story = {
  name: "Editing one",
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement)
    const edit = () =>
      within(rows(canvasElement)[0]).getByRole("button", { name: /^Edit/ })
    const field = () =>
      canvas.getByRole("textbox", {
        name: "Edit queued message",
      }) as HTMLTextAreaElement
    await step("Esc cancels, does not leak out and returns focus", async () => {
      const outside = fn()
      canvasElement.ownerDocument.addEventListener("keydown", (event) => {
        if (event.key === "Escape") outside()
      })
      await userEvent.click(edit())
      await expect(field()).toHaveFocus()
      await expect(field()).toHaveValue(photo.text)
      await expect(field().selectionStart).toBe(photo.text.length)
      await expect(field().selectionEnd).toBe(photo.text.length)
      await userEvent.keyboard("{Escape}")
      await waitFor(() => expect(edit()).toHaveFocus())
      await expect(outside).not.toHaveBeenCalled()
    })
    await step("Shift+Enter breaks the line and Enter saves", async () => {
      await userEvent.click(edit())
      await userEvent.keyboard(", and photo 4 instead of 3")
      await userEvent.keyboard("{Shift>}{Enter}{/Shift}")
      await expect(field().value.endsWith("\n")).toBe(true)
      await userEvent.keyboard("{Backspace}{Enter}")
      await expect(args.onEdit).toHaveBeenCalledWith(
        photo,
        "Use photo 2 in the carousel, and photo 4 instead of 3",
      )
      await waitFor(() => expect(edit()).toHaveFocus())
    })
    await step("Save also saves", async () => {
      await userEvent.click(edit())
      await userEvent.click(canvas.getByRole("button", { name: "Save" }))
      await expect(args.onEdit).toHaveBeenCalledTimes(2)
      await waitFor(() => expect(edit()).toHaveFocus())
    })
    await step("opens again for the screenshot", async () => {
      await userEvent.click(edit())
      await expect(field()).toHaveValue(
        "Use photo 2 in the carousel, and photo 4 instead of 3",
      )
    })
  },
}

/* On touch, each row only has the "Actions" button, which reveals all four; Esc hides them and returns focus to it. */
export const Touch: Story = {
  name: "On a phone (actions behind the button)",
  args: { touch: true, messages: [photo, friday, report] },
  play: async ({ canvasElement, args, step }) => {
    const canvas = within(canvasElement)
    const more = (message: QueuedMessage) =>
      canvas.getByRole("button", { name: `Actions: ${message.text}` })
    await step("the actions stay hidden behind the button", async () => {
      await expect(
        canvas.queryByRole("button", { name: /^Send now/ }),
      ).toBeNull()
      await expect(
        getComputedStyle(more(photo).parentElement as HTMLElement).opacity,
      ).toBe("1")
      await userEvent.click(more(photo))
      await expect(more(photo)).toHaveAttribute("aria-expanded", "true")
      await expect(
        within(rows(canvasElement)[0])
          .getAllByRole("button")
          .map((button) => button.getAttribute("aria-label")),
      ).toEqual([
        `Move: ${photo.text}`,
        `Send now: ${photo.text}`,
        `Edit: ${photo.text}`,
        `Change time: ${photo.text}`,
        `Delete: ${photo.text}`,
        `Actions: ${photo.text}`,
      ])
    })
    await step("Esc hides them and focus returns to the button", async () => {
      canvas.getByRole("button", { name: `Edit: ${photo.text}` }).focus()
      await userEvent.keyboard("{Escape}")
      await expect(more(photo)).toHaveAttribute("aria-expanded", "false")
      await expect(more(photo)).toHaveFocus()
    })
    await step("deleting moves focus to the neighbor's button", async () => {
      await userEvent.click(more(photo))
      await userEvent.click(
        canvas.getByRole("button", { name: `Delete: ${photo.text}` }),
      )
      await expect(args.onDelete).toHaveBeenCalledWith(photo)
      await waitFor(() => expect(more(friday)).toHaveFocus())
    })
    await step("opens the neighbor for the capture", async () => {
      await userEvent.click(more(friday))
      await expect(
        canvas.getByRole("button", { name: `Send now: ${friday.text}` }),
      ).toBeVisible()
    })
  },
}

/* A send that waits on the server for over 3 s disarms the exit: when the row goes, focus does not jump to the neighbor. */
export const DepartureExpires: Story = {
  name: "The armed exit expires in 3 s",
  args: { messages: [photo, friday] },
  render: (args) => <QueueScene {...args} sendDelay={3400} />,
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    canvas.getByRole("button", { name: `Send now: ${photo.text}` }).focus()
    await userEvent.keyboard("{Enter}")
    await expect(args.onSendNow).toHaveBeenCalledWith(photo)
    await waitFor(() => expect(rows(canvasElement)).toHaveLength(1), {
      timeout: 5000,
    })
    await expect(
      canvas.getByRole("button", { name: `Send now: ${friday.text}` }),
    ).not.toHaveFocus()
    await expect(document.activeElement).toBe(document.body)
  },
}

/* The preview keeps the mention pills; the action names still use the plain text. */
export const MentionPreview: Story = {
  name: "Preview with a mention",
  args: {
    messages: [
      {
        id: "holiday",
        text: "Compare @Holiday 2026 with last month",
        preview: (
          <>
            Compare{" "}
            <MentionPill kind="campaign" label="Holiday 2026" status="active" />{" "}
            with last month
          </>
        ),
      },
      friday,
    ],
  },
  play: async ({ canvasElement }) => {
    const first = rows(canvasElement)[0]
    await expect(first.querySelector("[data-slot=mention-pill]")).not.toBeNull()
    await expect(
      within(first).getByRole("button", {
        name: "Delete: Compare @Holiday 2026 with last month",
      }),
    ).toBeInTheDocument()
  },
}

/* The server HTML hydrates 1 min later: the time to the scheduled one only shows after mount, with no mismatch. */
export const Hydrated: Story = {
  name: "Scheduled, hydrated after the server",
  render: () => <div data-testid="ssr" />,
  play: async ({ canvas }) => {
    const scheduledAt = Date.now() + 30 * 60_000 + 30_000
    const queue = (
      <MessageQueue defaultOpen messages={[{ ...report, scheduledAt }]} />
    )
    const host = canvas.getByTestId("ssr")
    host.innerHTML = renderToString(queue)
    const later = Date.now() + 60_000
    const realNow = Date.now
    Date.now = () => later
    const errors: unknown[] = []
    const root = hydrateRoot(host, queue, {
      onRecoverableError: (error) => errors.push(error),
    })
    try {
      await waitFor(() =>
        expect(
          host.querySelector("[data-slot=queue-row-status]"),
        ).toHaveTextContent(/· in 29 min$/),
      )
      await expect(errors).toEqual([])
    } finally {
      Date.now = realNow
      root.unmount()
    }
  },
}
