"use client"

import * as React from "react"

import { useKitText } from "@/components/ui/kit-text"

import type { DateInput } from "./chat-format"
import { Duration } from "./chat-time"
import { chatTimeText } from "./chat-time.text"
import {
  useStatusWord,
  WorkRowDuration,
  WorkRowLines,
  WorkRowNested,
  type WorkRowStatus,
  WorkRowStatusText,
  WorkRowVerb,
} from "./work-row"
import { hasContent } from "./work-row.parts"
import { workRowText } from "./work-row.text"

/* The root attributes (id, data-*, aria-*), passed on to WorkRowRoot. */
type WorkRootAttrs = Omit<React.ComponentProps<"div">, "ref" | "title">

type WorkOpenProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

type WorkOpenMode = "follow" | "reset" | "stay"

type WorkOpenOptions = WorkOpenProps & {
  /** `follow` tracks `live` until the person chooses; `reset` tracks again on each change; `stay` opens with `live` and never folds. */
  mode?: WorkOpenMode
}

/* With no choice from the person, the row opens with `live`. Whoever passes `open` decides. */
function useWorkOpen(
  live: boolean,
  { open, defaultOpen, onOpenChange, mode = "follow" }: WorkOpenOptions = {},
) {
  const [chosen, setChosen] = React.useState(defaultOpen)
  const [wasLive, setWasLive] = React.useState(live)
  if (live !== wasLive) {
    setWasLive(live)
    if (mode === "stay" && !live) setChosen((prev) => prev ?? true)
    else if (mode !== "follow") setChosen(undefined)
  }
  const change = React.useCallback(
    (next: boolean) => {
      setChosen(next)
      onOpenChange?.(next)
    },
    [onOpenChange],
  )
  return [open ?? chosen ?? live, change] as const
}

/* A button that goes away doesn't take focus with it: `arm` before the change, or `keep` on the button, return focus to the root (tabIndex -1). */
function useKeepFocus<T extends HTMLElement>(state: string) {
  const ref = React.useRef<T>(null)
  const armed = React.useRef(false)
  const last = React.useRef(state)
  React.useEffect(() => {
    if (last.current === state) return
    last.current = state
    if (!armed.current) return
    armed.current = false
    ref.current?.focus({ preventScroll: true })
  }, [state])
  const arm = React.useCallback(() => {
    armed.current = true
  }, [])
  /* The ref cleanup runs before the node leaves the DOM: it can still tell whether the node had focus. */
  const keep = React.useCallback((node: HTMLElement | null) => {
    if (!node) return undefined
    return () => {
      if (node !== document.activeElement) return
      queueMicrotask(() => ref.current?.focus({ preventScroll: true }))
    }
  }, [])
  return { ref, arm, keep }
}

/* The `title` in the WorkRow format, "Verb object: word"; only the text parts go in. */
function workTitle(parts: React.ReactNode[], word?: string, separator = " ") {
  const text = parts
    .filter((part): part is string => typeof part === "string" && part !== "")
    .join(separator)
  return word ? `${text}: ${word}` : text
}

const MIN_SHOWN = 2

type SpentVerbProps = {
  verb: { running: string; done: string }
  running: boolean
  /** Seconds spent; up to 1 s, the verb has no time. */
  duration?: number
}

const shown = (duration?: number): duration is number =>
  duration !== undefined && duration >= MIN_SHOWN

/* The time inside the finished verb: "Thought for 4 s", "Worked for 1 min 28 s". */
function SpentVerb({ verb, running, duration }: SpentVerbProps) {
  const words = useKitText(workRowText)
  return (
    <WorkRowVerb>
      {running ? verb.running : verb.done}
      {!running && shown(duration) && (
        <>
          {` ${words.spent} `}
          <Duration seconds={duration} />
        </>
      )}
    </WorkRowVerb>
  )
}

/* The same text in full, for the `title`: "Thought for 4 seconds". */
function useSpentTitle({ verb, running, duration }: SpentVerbProps) {
  const words = useKitText(workRowText)
  const formats = useKitText(chatTimeText)
  if (running) return verb.running.replace(/…$/, "")
  return shown(duration)
    ? `${verb.done} ${words.spent} ${formats.duration(duration, { style: "long" })}`
    : verb.done
}

type WorkMetaProps = {
  status: WorkRowStatus
  duration?: number
  startedAt?: DateInput
  now?: DateInput
  /** Replaces "failed" and "interrupted". */
  word?: string
}

/* The end of the header: the time (runs while the row runs) and the status word. */
function WorkMeta({ status, duration, startedAt, now, word }: WorkMetaProps) {
  const running = status === "running"
  const statusWord = useStatusWord(status)
  const text = word ?? statusWord
  return (
    <>
      <WorkRowDuration
        seconds={running ? undefined : duration}
        startedAt={running ? startedAt : undefined}
        now={now}
      />
      {text && (
        <WorkRowStatusText tone={status === "error" ? "danger" : "neutral"}>
          {text}
        </WorkRowStatusText>
      )}
    </>
  )
}

/* The reason for a failure, in the nested line. */
function WorkReason({ children }: { children: React.ReactNode }) {
  return (
    <WorkRowNested>
      <WorkRowLines>
        <p>{children}</p>
      </WorkRowLines>
    </WorkRowNested>
  )
}

export type {
  SpentVerbProps,
  WorkMetaProps,
  WorkOpenMode,
  WorkOpenOptions,
  WorkOpenProps,
  WorkRootAttrs,
}
export {
  hasContent,
  SpentVerb,
  useKeepFocus,
  useSpentTitle,
  useWorkOpen,
  WorkMeta,
  WorkReason,
  workTitle,
}
