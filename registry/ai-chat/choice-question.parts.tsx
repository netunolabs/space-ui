"use client"

import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { Spinner } from "./activity-motion"
import {
  type ChoiceAnswers,
  type ChoiceQuestionItem,
  isAnswered,
  type QuestionFlow,
  tabName,
} from "./choice-question.flow"
import { RequestActions, RequestButton } from "./request-frame"

type Edges = { start: boolean; end: boolean }

const flat: Edges = { start: false, end: false }

/* The 24px fades only show on the side with a hidden tab; the current tab scrolls into view. */
function useTabStrip(index: number) {
  const [strip, setStrip] = React.useState<HTMLDivElement | null>(null)
  const [edges, setEdges] = React.useState(flat)
  React.useEffect(() => {
    if (!strip) return
    const read = () => {
      const start = strip.scrollLeft > 1
      const end = strip.scrollWidth - strip.clientWidth - strip.scrollLeft > 1
      setEdges((was) =>
        was.start === start && was.end === end ? was : { start, end },
      )
    }
    const sizes = new ResizeObserver(read)
    sizes.observe(strip)
    strip.addEventListener("scroll", read, { passive: true })
    read()
    return () => {
      sizes.disconnect()
      strip.removeEventListener("scroll", read)
    }
  }, [strip])
  React.useEffect(() => {
    const tab = strip?.children[index]
    if (!strip || !tab) return
    const box = strip.getBoundingClientRect()
    const own = tab.getBoundingClientRect()
    if (own.left < box.left) strip.scrollLeft -= box.left - own.left + 24
    else if (own.right > box.right)
      strip.scrollLeft += own.right - box.right + 24
  }, [strip, index])
  return { ref: setStrip, edges }
}

const fades =
  "[--fade-e:0px] [--fade-s:0px] data-fade-end:[--fade-e:1.5rem] data-fade-start:[--fade-s:1.5rem] [mask-image:linear-gradient(to_right,transparent,var(--foreground)_var(--fade-s),var(--foreground)_calc(100%-var(--fade-e)),transparent)]"

type TabsProps = {
  questions: ChoiceQuestionItem[]
  answers: ChoiceAnswers
  index: number
  seen: ReadonlySet<string>
  onPick: (index: number) => void
}

function QuestionTabs({ questions, answers, index, seen, onPick }: TabsProps) {
  const strip = useTabStrip(index)
  return (
    <fieldset
      aria-label="Questions"
      className="m-0 mb-2.5 flex min-w-0 items-center gap-2 border-0 p-0"
    >
      <div
        ref={strip.ref}
        data-slot="choice-question-tabs"
        data-fade-start={strip.edges.start || undefined}
        data-fade-end={strip.edges.end || undefined}
        className={cn(
          "-m-[3px] flex min-w-0 gap-0.5 overflow-x-auto p-[3px] [scrollbar-width:none]",
          fades,
        )}
      >
        {questions.map((question, position) => {
          const done =
            position !== index &&
            seen.has(question.id) &&
            isAnswered(question, answers[question.id])
          return (
            <button
              key={question.id}
              type="button"
              aria-pressed={position === index}
              title={question.prompt}
              data-done={done || undefined}
              onClick={() => onPick(position)}
              className="h-7 shrink-0 rounded-lg px-2 text-[13px] whitespace-nowrap text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring aria-pressed:bg-state-active aria-pressed:text-foreground data-done:text-faint-foreground data-done:line-through"
            >
              {tabName(question, position)}
              {done && <span className="sr-only">, answered</span>}
            </button>
          )
        })}
      </div>
      <span className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums">
        {index + 1} of {questions.length}
      </span>
    </fieldset>
  )
}

function blockedReason(flow: QuestionFlow) {
  if (flow.current) return `Still to answer: ${flow.missing.join(", ")}`
  return flow.question.options
    ? "Pick an option to answer"
    : "Answer to continue"
}

type FooterProps = {
  flow: QuestionFlow
  sending: boolean
  onCancel?: () => void
  /** Without the banner's frame: 28px buttons. In both densities, Cancel only shows with `onCancel`. */
  compact?: boolean
}

/* When off, the reason is in `title` for the pointer and in a text linked by aria-describedby for screen readers. */
function QuestionFooter({ flow, sending, onCancel, compact }: FooterProps) {
  const reasonId = React.useId()
  const blocked = !flow.ready && !sending
  const why = blocked ? blockedReason(flow) : undefined
  const submit = {
    title: why,
    "aria-describedby": blocked ? reasonId : undefined,
    onClick: flow.advance,
    children: flow.last ? "Answer" : "Next",
  }
  const reason = why && (
    <span id={reasonId} className="sr-only">
      {why}
    </span>
  )
  const back = () => flow.go(flow.index - 1)
  if (compact)
    return (
      <div className="mt-2 flex flex-wrap items-center justify-end gap-2">
        {onCancel && (
          <Button
            variant="quiet"
            size="compact"
            disabled={sending}
            className="mr-auto"
            onClick={onCancel}
          >
            Cancel
          </Button>
        )}
        {flow.index > 0 && (
          <Button
            variant="raised"
            size="compact"
            disabled={sending}
            onClick={back}
          >
            Back
          </Button>
        )}
        <Button
          size="compact"
          disabled={!flow.ready || sending}
          focusableWhenDisabled
          data-busy={sending || undefined}
          {...submit}
        >
          {sending && <Spinner className="size-3" />}
          {submit.children}
        </Button>
        {reason}
      </div>
    )
  return (
    <RequestActions
      start={
        onCancel && (
          <RequestButton look="ghost" disabled={sending} onClick={onCancel}>
            Cancel
          </RequestButton>
        )
      }
    >
      {flow.index > 0 && (
        <RequestButton disabled={sending} onClick={back}>
          Back
        </RequestButton>
      )}
      <RequestButton
        look="primary"
        disabled={!flow.ready}
        busy={sending}
        {...submit}
      />
      {reason}
    </RequestActions>
  )
}

export { QuestionFooter, QuestionTabs }
