"use client"

import {
  IconAlertCircle,
  IconArrowRight,
  IconThumbDown,
  IconThumbDownFilled,
  IconThumbUp,
  IconThumbUpFilled,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

import { Spinner } from "./activity-motion"
import { useAnnouncer } from "./announcer"
import { useControllableState } from "./chat-hooks"
import { textLink } from "./chat-prose"
import { Chip } from "./chip"
import { IconAction } from "./icon-action"
import { IconBox } from "./icon-box"

type FeedbackRating = "up" | "down"

type FeedbackReason = {
  value: string
  label: string
  /** When picked, shows the link to the brand guide. */
  brandGuide?: boolean
}

type FeedbackSubmission = { reasons: string[]; comment: string }

type FeedbackPhase = "closed" | "open" | "sending" | "failed" | "sent"

const feedbackReasons: FeedbackReason[] = [
  { value: "brand-tone", label: "Wrong tone for the brand", brandGuide: true },
  { value: "wrong-info", label: "Wrong information" },
  { value: "ignored-request", label: "Didn't follow the request" },
  { value: "outdated", label: "Outdated data" },
  { value: "too-long", label: "Too long" },
  { value: "other", label: "Other" },
]

type FocusTarget = "chip" | "thumb" | "undo" | "retry" | null

type FeedbackContextValue = {
  id: string
  rating: FeedbackRating | null
  phase: FeedbackPhase
  /** The last send failed: the notice stays, also during the new attempt. */
  failed: boolean
  picked: string[]
  comment: string
  reasons: FeedbackReason[]
  brandGuideHref?: string
  rate: (rating: FeedbackRating) => void
  toggleReason: (value: string) => void
  setComment: (comment: string) => void
  submit: () => void
  close: () => void
  undo: () => void
}

const FeedbackContext = React.createContext<FeedbackContextValue | null>(null)

function useFeedback() {
  const context = React.useContext(FeedbackContext)
  if (!context)
    throw new Error(
      "FeedbackThumbs and FeedbackPanel go inside ResponseFeedback",
    )
  return context
}

/* The focus follows the action after the render; after a send, it only goes to "Undo" or "Try again" if it was lost. */
function useFocusAfterRender(id: string) {
  const next = React.useRef<FocusTarget>(null)
  React.useEffect(() => {
    const target = next.current
    next.current = null
    if (!target) return
    const active = document.activeElement
    const settled = target === "retry" || target === "undo"
    if (settled && active && active !== document.body) return
    const element =
      target === "chip"
        ? document.getElementById(`${id}-panel`)?.querySelector("button")
        : document.getElementById(`${id}-${target}`)
    element?.focus()
  })
  return next
}

type PanelFlowOptions = {
  onSubmit?: (feedback: FeedbackSubmission) => unknown
  focusNext: React.RefObject<FocusTarget>
  say: (message: string) => void
}

/* One send at a time: Cmd+Enter, the click and "Try again" wait for the previous one.
   Closing or changing the rating voids a send still running. */
function usePanelFlow({ onSubmit, focusNext, say }: PanelFlowOptions) {
  const [phase, setPhase] = React.useState<FeedbackPhase>("closed")
  const [failed, setFailed] = React.useState(false)
  const [picked, setPicked] = React.useState<string[]>([])
  const [comment, setComment] = React.useState("")
  const attempt = React.useRef(0)
  const busy = React.useRef(false)

  /* With `keep`, closes without losing the reasons or the failure notice. */
  const reset = React.useCallback((next: FeedbackPhase, keep = false) => {
    attempt.current += 1
    busy.current = false
    setPhase(next)
    if (keep) return
    setFailed(false)
    setPicked([])
    setComment("")
  }, [])
  const finish = (ok: boolean, mine: number) => {
    if (attempt.current !== mine) return
    busy.current = false
    setPhase(ok ? "sent" : "failed")
    setFailed(!ok)
    focusNext.current = ok ? "undo" : "retry"
    say(ok ? "Feedback sent" : "The feedback couldn't be sent")
  }
  const submit = () => {
    if (busy.current) return
    busy.current = true
    const mine = attempt.current
    setPhase("sending")
    say("Sending the feedback")
    /* An onSubmit that throws right away becomes a failure and doesn't leave the panel sending forever. */
    new Promise((resolve) =>
      resolve(onSubmit?.({ reasons: picked, comment: comment.trim() })),
    ).then(
      () => finish(true, mine),
      () => finish(false, mine),
    )
  }
  return {
    phase,
    failed,
    picked,
    setPicked,
    comment,
    setComment,
    reset,
    submit,
  }
}

type ResponseFeedbackProps = {
  value?: FeedbackRating | null
  defaultValue?: FeedbackRating | null
  onValueChange?: (rating: FeedbackRating | null) => void
  /** The reasons for "Bad reply". A rejected Promise shows "Couldn't send". */
  onSubmit?: (feedback: FeedbackSubmission) => unknown
  onUndo?: () => void
  reasons?: FeedbackReason[]
  /** The "Update the brand guide" link, when a brand reason is picked. */
  brandGuideHref?: string
  children: React.ReactNode
}

/* The rating state. `FeedbackThumbs` goes in the action bar and `FeedbackPanel` below the
   message: they sit far apart in the DOM, so context links them. */
function ResponseFeedback({
  value,
  defaultValue = null,
  onValueChange,
  onSubmit,
  onUndo,
  reasons = feedbackReasons,
  brandGuideHref,
  children,
}: ResponseFeedbackProps) {
  const id = React.useId()
  const [rating, setRating] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  })
  const { announce: say, region } = useAnnouncer("feedback-announcer")
  const focusNext = useFocusAfterRender(id)
  const flow = usePanelFlow({ onSubmit, focusNext, say })
  const { reset } = flow
  const down = rating === "down"
  React.useEffect(() => {
    if (!down && flow.phase !== "closed") reset("closed")
  }, [down, flow.phase, reset])

  const context: FeedbackContextValue = {
    id,
    rating,
    phase: down ? flow.phase : "closed",
    failed: flow.failed,
    picked: flow.picked,
    comment: flow.comment,
    reasons,
    brandGuideHref,
    setComment: flow.setComment,
    submit: flow.submit,
    rate: (next) => {
      const on = rating !== next
      setRating(on ? next : null)
      reset(on && next === "down" ? "open" : "closed")
      if (on && next === "down") focusNext.current = "chip"
      say(
        on
          ? `Marked as ${next === "up" ? "helpful" : "not helpful"}`
          : "Rating removed",
      )
    },
    toggleReason: (reason) =>
      flow.setPicked((current) =>
        current.includes(reason)
          ? current.filter((item) => item !== reason)
          : [...current, reason],
      ),
    close: () => {
      reset("closed", true)
      focusNext.current = "thumb"
    },
    undo: () => {
      setRating(null)
      reset("closed")
      onUndo?.()
      focusNext.current = "thumb"
      say("Feedback undone")
    },
  }

  return (
    <FeedbackContext.Provider value={context}>
      {children}
      {region}
    </FeedbackContext.Provider>
  )
}

const thumbs = [
  {
    value: "up",
    label: "Good reply",
    icon: IconThumbUp,
    on: IconThumbUpFilled,
  },
  {
    value: "down",
    label: "Bad reply",
    icon: IconThumbDown,
    on: IconThumbDownFilled,
  },
] as const

/* When pressed, the thumb is filled in the text color, with no background: color isn't the only cue. */
function FeedbackThumbs() {
  const { id, rating, rate } = useFeedback()
  return thumbs.map(({ value, label, icon, on }) => (
    <IconAction
      key={value}
      id={value === "down" ? `${id}-thumb` : undefined}
      size="xs"
      side="bottom"
      label={label}
      icon={rating === value ? on : icon}
      pressed={rating === value}
      pressedStyle="icon"
      data-feedback={value}
      onClick={() => rate(value)}
    />
  ))
}

/* The text link in the tone of the sentence (gray or red): the underline follows the text color. */
const textButton = cn(
  textLink,
  "font-medium text-current decoration-current/35 aria-disabled:cursor-progress aria-disabled:opacity-50",
)

/* The panel sits inside the message: the buttons are 28px, smaller than the 32px of the requests. */
const footButton = "px-2 text-sm has-[>svg]:px-2"

function SentNote({ className }: { className?: string }) {
  const { id, undo } = useFeedback()
  return (
    <p
      data-slot="feedback-sent"
      className={cn(
        "mt-0.5 flex items-center gap-1 text-xs leading-4 text-muted-foreground",
        className,
      )}
    >
      Feedback sent ·{" "}
      <button
        id={`${id}-undo`}
        type="button"
        className={textButton}
        onClick={undo}
      >
        Undo
      </button>
    </p>
  )
}

function FailedNote() {
  const { id, phase, submit } = useFeedback()
  return (
    <p className="mr-auto flex items-center gap-1 text-xs leading-4 text-status-danger-text">
      <IconAlertCircle aria-hidden="true" stroke={1.75} className="size-3" />
      Couldn't send ·{" "}
      <button
        id={`${id}-retry`}
        type="button"
        aria-disabled={phase === "sending" || undefined}
        className={textButton}
        onClick={submit}
      >
        Try again
      </button>
    </p>
  )
}

type FeedbackPanelProps = Omit<React.ComponentProps<"section">, "children">

/* Opens below the message, not in a modal. Esc closes it and keeps "Bad reply"; Cmd+Enter sends. */
function FeedbackPanel({ className, onKeyDown, ...props }: FeedbackPanelProps) {
  const feedback = useFeedback()
  const { id, phase, picked, reasons, brandGuideHref } = feedback
  if (phase === "sent") return <SentNote className={className} />
  if (phase === "closed") return null
  const sending = phase === "sending"
  const brand =
    brandGuideHref &&
    reasons.some((reason) => reason.brandGuide && picked.includes(reason.value))
  return (
    <section
      id={`${id}-panel`}
      aria-label="Why didn't this reply help?"
      data-slot="feedback-panel"
      data-phase={phase}
      className={cn("mt-2 rounded-xl border border-border p-3", className)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        if (event.key === "Escape") feedback.close()
        else if (event.key === "Enter" && (event.metaKey || event.ctrlKey))
          feedback.submit()
        else return
        event.preventDefault()
      }}
      {...props}
    >
      <p className="mb-2 text-sm leading-5 font-medium">What didn't work?</p>
      <div className="flex flex-wrap gap-1.5">
        {reasons.map((reason) => (
          <Chip
            key={reason.value}
            pressed={picked.includes(reason.value)}
            onPressedChange={() => feedback.toggleReason(reason.value)}
          >
            {reason.label}
          </Chip>
        ))}
      </div>
      {brand && (
        <a
          href={brandGuideHref}
          className={cn(
            textLink,
            "mt-2.5 inline-flex items-center gap-1 text-[13px] font-medium",
          )}
        >
          <IconBox icon={IconArrowRight} className="[&>svg]:size-3.5" />
          Update the brand guide
        </a>
      )}
      <Textarea
        rows={2}
        aria-label="Tell us more, if you like"
        placeholder="Tell us more, if you like"
        value={feedback.comment}
        onValueChange={feedback.setComment}
        className="mt-2.5 min-h-0 resize-none px-2.5 py-[7px] text-sm leading-5 placeholder:text-faint-foreground md:text-sm"
      />
      <div className="mt-2.5 flex flex-wrap items-center justify-end gap-1.5">
        {feedback.failed && <FailedNote />}
        <Button
          variant="quiet"
          size="compact"
          className={footButton}
          onClick={feedback.close}
        >
          Cancel
        </Button>
        <Button
          variant="raised"
          size="compact"
          disabled={sending}
          focusableWhenDisabled
          aria-busy={sending || undefined}
          data-feedback="send"
          className={footButton}
          onClick={() => feedback.submit()}
        >
          {sending && <Spinner className="size-3.5" />}
          Send
        </Button>
      </div>
    </section>
  )
}

export type {
  FeedbackPanelProps,
  FeedbackPhase,
  FeedbackRating,
  FeedbackReason,
  FeedbackSubmission,
  ResponseFeedbackProps,
}
export { FeedbackPanel, FeedbackThumbs, feedbackReasons, ResponseFeedback }
