"use client"

import { IconCornerDownRight, IconX } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { useAnnouncer } from "./announcer"
import { formatCount } from "./chat-format"
import { useControllableState, useMergedRef } from "./chat-hooks"
import { Chip } from "./chip"
import { IconAction } from "./icon-action"

type SuggestionSelect = (
  text: string,
  details: { edit: boolean },
) => unknown | Promise<unknown>

type NextStepSuggestionsProps = Omit<
  React.ComponentProps<"fieldset">,
  "children" | "onSelect"
> & {
  /** Up to three next steps taken from the reply; the rest does not show. */
  suggestions: string[]
  /** The turn is still writing: the row stays out and comes in when it ends. */
  streaming?: boolean
  /** A click sends; with Shift, `edit` asks for the text in the composer. A Promise shows the spinner. */
  onSelect?: SuggestionSelect
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Tells the screen reader how many suggestions came in. */
  announce?: boolean
  /** Where focus goes if the row leaves with focus inside. Without a value, the previous control. */
  finalFocus?: React.RefObject<HTMLElement | null>
}

const MAX = 3

const enter =
  "animate-rise reduced-motion:animate-none [animation-delay:calc(var(--i)*30ms)]"

/* The Promise keeps the chip `aria-busy`. It resolves even on failure, already announced: Button's `error` and the ui-sdk agent never see it. */
type ChooseHandler = (
  index: number,
  event: React.MouseEvent,
) => Promise<void> | undefined

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return typeof (value as PromiseLike<unknown> | null)?.then === "function"
}

function NextStepSuggestions({
  suggestions,
  streaming = false,
  onSelect,
  open: openProp,
  defaultOpen = true,
  onOpenChange,
  announce = true,
  ...props
}: NextStepSuggestionsProps) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const [sending, setSending] = React.useState<number | null>(null)
  const { announce: say, region } = useAnnouncer("next-step-announcer")
  const items = suggestions.slice(0, MAX)
  const visible = open && !streaming && items.length > 0

  React.useEffect(() => {
    if (visible && announce)
      say(
        formatCount(
          items.length,
          "next step suggestion",
          "next step suggestions",
        ),
      )
  }, [visible, announce, items.length, say])

  const dismiss = () => {
    setOpen(false)
    say("Suggestions dismissed")
  }
  const choose: ChooseHandler = (index, event) => {
    if (sending !== null) return undefined
    const text = items[index]
    const result = onSelect?.(text, { edit: event.shiftKey })
    if (event.shiftKey || !isThenable(result)) return undefined
    setSending(index)
    say(`Sending: ${text}`)
    return Promise.resolve(result).then(
      () => setSending(null),
      () => {
        setSending(null)
        say(`Couldn't send: ${text}`)
      },
    )
  }

  return (
    <>
      {region}
      {visible && (
        <SuggestionRow
          items={items}
          sending={sending}
          onChoose={choose}
          onDismiss={dismiss}
          {...props}
        />
      )}
    </>
  )
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'

function focusableBefore(node: Element) {
  return [...document.querySelectorAll<HTMLElement>(FOCUSABLE)]
    .filter(
      (element) =>
        !node.contains(element) &&
        element.compareDocumentPosition(node) &
          Node.DOCUMENT_POSITION_FOLLOWING &&
        (element.checkVisibility?.() ?? element.getClientRects().length > 0),
    )
    .at(-1)
}

/* The row can leave with focus inside (Esc, X, a new turn): focus does not fall to the `body`. */
function useKeepFocus(
  row: React.RefObject<HTMLElement | null>,
  finalFocus?: React.RefObject<HTMLElement | null>,
) {
  const target = React.useRef(finalFocus)
  React.useEffect(() => {
    target.current = finalFocus
  })
  React.useLayoutEffect(() => {
    const node = row.current
    return () => {
      if (!node?.contains(document.activeElement)) return
      ;(target.current?.current ?? focusableBefore(node))?.focus()
    }
  }, [row])
}

type SuggestionRowProps = Omit<
  NextStepSuggestionsProps,
  "suggestions" | "streaming" | "onSelect" | "open" | "defaultOpen"
> & {
  items: string[]
  sending: number | null
  onChoose: ChooseHandler
  onDismiss: () => void
}

function SuggestionRow({
  items,
  sending,
  onChoose,
  onDismiss,
  finalFocus,
  className,
  onKeyDown,
  ref,
  ...props
}: SuggestionRowProps) {
  const row = React.useRef<HTMLFieldSetElement>(null)
  const rowRef = useMergedRef(row, ref)
  useKeepFocus(row, finalFocus)
  return (
    <fieldset
      ref={rowRef}
      aria-label="Next step suggestions"
      data-slot="next-step-suggestions"
      className={cn(
        "mt-2 flex min-w-0 flex-wrap items-center gap-1.5 border-0 px-2",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.key !== "Escape" || event.defaultPrevented) return
        event.preventDefault()
        onDismiss()
      }}
      {...props}
    >
      {items.map((text, index) => {
        const busy = sending === index
        return (
          <Chip
            key={index}
            icon={IconCornerDownRight}
            pending={busy}
            data-suggestion={index}
            data-busy={busy || undefined}
            disabled={sending !== null && !busy}
            focusableWhenDisabled
            pendingAnnouncement=""
            className={enter}
            style={{ "--i": index } as React.CSSProperties}
            onClick={(event) => onChoose(index, event)}
          >
            {text}
          </Chip>
        )
      })}
      <IconAction
        size="xs"
        label="Dismiss suggestions"
        icon={IconX}
        className={cn("ml-0.5", enter)}
        style={{ "--i": items.length } as React.CSSProperties}
        onClick={onDismiss}
      />
    </fieldset>
  )
}

export type { NextStepSuggestionsProps, SuggestionSelect }
export { NextStepSuggestions }
