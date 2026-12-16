"use client"

import { IconPencil } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"

import { Spinner } from "./activity-motion"
import { useAnnouncer } from "./announcer"
import { useChange, useControllableState, useMergedRef } from "./chat-hooks"
import { IconBox } from "./icon-box"

type MessageEditorProps = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onSubmit"
> & {
  /** The message text, loaded into the editor with the cursor at the end. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** A Promise keeps the editor on "Resending"; if it fails, a toast offers to try again. */
  onResend: (value: string) => unknown
  onCancel?: () => void
  /** Forces "Resending", for sends tracked elsewhere. With it and no Promise from `onResend`, success is the editor closing without Cancel. */
  sending?: boolean
  /** The message attachments, between the text and the buttons. */
  attachments?: React.ReactNode
  /** Moves focus to the end of the text when the editor mounts. `false` leaves focus where it is: an editor that starts open. */
  autoFocus?: boolean
}

function useFailureToast() {
  const id = React.useRef<string | undefined>(undefined)
  const dismiss = React.useCallback(() => {
    if (id.current !== undefined) toast.dismiss(id.current)
    id.current = undefined
  }, [])
  React.useEffect(() => dismiss, [dismiss])
  const show = (onRetry: () => void) => {
    id.current = toast.error("The message couldn't be edited", {
      action: { label: "Try again", onAction: onRetry },
    })
  }
  return { show, dismiss }
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return typeof (value as PromiseLike<unknown> | null)?.then === "function"
}

/* When the app sends, an editor that leaves without Cancel is success; `sending` dropping while it's open may be a failure and is silent. */
function useAppSendDone(
  sending: boolean | undefined,
  closed: React.RefObject<boolean>,
  announce: (text: string) => void,
) {
  const sendingNow = React.useRef(sending)
  const waiting = React.useRef(false)
  const left = React.useRef(false)
  const say = React.useRef(announce)
  React.useLayoutEffect(() => {
    sendingNow.current = sending
    say.current = announce
  })
  React.useEffect(() => {
    left.current = false
    return () => {
      left.current = true
      if (waiting.current && !closed.current) say.current("Message resent")
    }
  }, [closed])
  /* The app's `sending` may arrive after `onResend` returns, as in React Query: without a Promise, passing the prop is enough. */
  const tracks = (result: unknown) =>
    sendingNow.current === true ||
    (sendingNow.current !== undefined && !isThenable(result))
  /* Marks before the `await`: the app may close the editor in the same tick as `onResend`. */
  const start = (result: unknown) => {
    waiting.current = tracks(result)
  }
  const settle = (result: unknown) => {
    if (left.current) {
      if (!waiting.current) say.current("Message resent")
      return
    }
    waiting.current = tracks(result)
    if (!waiting.current) say.current("Message resent")
  }
  const reset = () => {
    waiting.current = false
  }
  return { start, settle, reset }
}

/* The toast keeps the function from when it failed: everything it reads comes from the field and refs, never from the render. */
function useResend({
  field,
  onResend,
  onCancel,
  sending,
}: Pick<MessageEditorProps, "onResend" | "onCancel" | "sending"> & {
  field: React.RefObject<HTMLTextAreaElement | null>
}) {
  const [pending, setPending] = React.useState(false)
  const inFlight = React.useRef(false)
  const closed = React.useRef(false)
  const latest = React.useRef(onResend)
  React.useEffect(() => {
    latest.current = onResend
  })
  const failure = useFailureToast()
  /* Inside UserMessage the announcement goes through its region: the editor leaves the DOM on resend. */
  const { announce, region } = useAnnouncer()
  const appSend = useAppSendDone(sending, closed, announce)

  const resend = async () => {
    const node = field.current
    const text = node?.value.trim()
    if (!node || !text || node.readOnly || inFlight.current) return
    failure.dismiss()
    closed.current = false
    appSend.reset()
    inFlight.current = true
    setPending(true)
    try {
      const result = latest.current(text)
      appSend.start(result)
      await result
      appSend.settle(result)
    } catch {
      appSend.reset()
      if (!closed.current && field.current)
        failure.show(() => {
          if (!closed.current) void resend()
        })
    } finally {
      inFlight.current = false
      if (field.current) setPending(false)
    }
  }

  const cancel = () => {
    closed.current = true
    failure.dismiss()
    onCancel?.()
  }
  return { pending, resend, cancel, announce, region }
}

function useFocusAtEnd(
  field: React.RefObject<HTMLTextAreaElement | null>,
  enabled: boolean,
) {
  const focus = React.useEffectEvent(() => {
    const node = field.current
    if (!node || !enabled) return
    node.focus()
    node.setSelectionRange(node.value.length, node.value.length)
  })
  React.useEffect(() => focus(), [])
}

function useCancelOnEscape(
  root: React.RefObject<HTMLDivElement | null>,
  busy: boolean,
  cancel: () => void,
) {
  const onEscape = React.useEffectEvent(cancel)
  React.useEffect(() => {
    const node = root.current
    if (!node || busy) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return
      if (event.isComposing) return
      event.preventDefault()
      onEscape()
    }
    node.addEventListener("keydown", onKeyDown)
    return () => node.removeEventListener("keydown", onKeyDown)
  }, [root, busy])
}

/* Takes the place of the bubble: same width, aligned right. Enter resends and Esc cancels. */
function MessageEditor({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onResend,
  onCancel,
  sending,
  attachments,
  autoFocus = true,
  className,
  ref,
  ...props
}: MessageEditorProps) {
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  })
  const root = React.useRef<HTMLDivElement>(null)
  const rootRef = useMergedRef(root, ref)
  const field = React.useRef<HTMLTextAreaElement>(null)
  const { pending, resend, cancel, announce, region } = useResend({
    field,
    onResend,
    onCancel,
    sending,
  })
  const busy = sending || pending
  const empty = !value.trim()
  useChange(busy, (next) => {
    if (next) announce("Resending the message")
  })

  useFocusAtEnd(field, autoFocus)
  useCancelOnEscape(root, busy, cancel)

  return (
    <div
      ref={rootRef}
      data-slot="message-editor"
      data-busy={busy || undefined}
      className={cn("@container w-full", className)}
      {...props}
    >
      <div className="ml-auto flex w-[75%] flex-col items-end @max-[30rem]:w-full">
        <p className="mb-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
          <IconBox
            icon={IconPencil}
            tone="inherit"
            className="size-3 [&>svg]:size-3"
          />
          Editing · the conversation restarts from here
        </p>
        <div className="self-stretch rounded-xl bg-background pt-2.5 pr-2.5 pb-2 pl-3.5 shadow-composer">
          <Textarea
            ref={field}
            aria-label="Edit message"
            autoResize
            value={value}
            onValueChange={setValue}
            readOnly={busy}
            submitShortcut="enter"
            onSubmit={() => void resend()}
            className="min-h-11 resize-none rounded-none border-0 bg-transparent p-0 text-sm leading-[22px] shadow-none focus-visible:ring-0 data-readonly:bg-transparent data-readonly:text-muted-foreground md:text-sm dark:bg-transparent"
          />
          {attachments}
          <div className="mt-1.5 flex justify-end gap-1.5">
            <Button
              variant="quiet"
              size="compact"
              className="text-sm"
              onClick={cancel}
            >
              Cancel
            </Button>
            <Button
              size="compact"
              className={cn("text-sm", busy && "data-disabled:opacity-70")}
              disabled={busy || empty}
              focusableWhenDisabled
              onClick={() => void resend()}
            >
              {busy && <Spinner className="size-3.5" />}
              {busy ? "Resending" : "Resend"}
            </Button>
          </div>
        </div>
      </div>
      {region}
    </div>
  )
}

export type { MessageEditorProps }
export { MessageEditor }
