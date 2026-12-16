"use client"

import type { Icon } from "@tabler/icons-react"
import * as React from "react"

import type { DateInput } from "./chat-format"
import { DetailBox } from "./detail-box"
import {
  verbFor,
  WorkRowDuration,
  WorkRowHeader,
  WorkRowIcon,
  WorkRowNested,
  WorkRowObject,
  WorkRowPanel,
  WorkRowRoot,
  type WorkRowStatus,
  WorkRowStatusText,
  WorkRowTitle,
  WorkRowVerb,
  type WorkVerb,
} from "./work-row"
import {
  hasContent,
  useWorkOpen,
  type WorkOpenProps,
  type WorkRootAttrs,
  workTitle,
} from "./work-row.helpers"

type StepSegment = { verb: WorkVerb; object?: React.ReactNode }

type StepsSummaryStatus = "running" | "done" | "error" | "waiting"

type CurrentStep = {
  icon?: Icon
  verb: string
  object?: string
  startedAt?: DateInput
}

type StepsSummaryProps = WorkRootAttrs &
  WorkOpenProps & {
    /** The counted steps: { verb: { running: "Reading", done: "Read" }, object: "48 comments" }. */
    segments: StepSegment[]
    status?: StepsSummaryStatus
    /** How many steps failed: "(1 failed)". A summary with a failure doesn't fade. */
    failed?: number
    /** Live, the current step in place of the count: "Generating image 2 of 4". */
    current?: CurrentStep
    now?: DateInput
    /** The 240px box that follows the end; it goes away on its own when a step has its own detail. */
    scroll?: boolean
    /** The full text of the `title`; by default, the segments when they are text. */
    title?: string
    /** The rows of each step, without indent. */
    children?: React.ReactNode
  }

const upperFirst = (text: string) =>
  text.charAt(0).toLocaleUpperCase("en-US") + text.slice(1)

const lowerFirst = (text: string) =>
  text.charAt(0).toLocaleLowerCase("en-US") + text.slice(1)

function phrase(segments: StepSegment[], status: WorkRowStatus) {
  return segments.map(({ verb, object }, index) => {
    const word = verbFor(verb, status)
    return {
      verb: index === 0 ? upperFirst(word) : lowerFirst(word),
      object,
    }
  })
}

const failedText = (count: number) => `${count} failed`

function plainTitle(parts: ReturnType<typeof phrase>, failed: number) {
  const text = parts.map(({ verb, object }) => workTitle([verb, object]))
  return workTitle(text, failed > 0 ? failedText(failed) : undefined, ", ")
}

function Segments({ parts }: { parts: ReturnType<typeof phrase> }) {
  return parts.map(({ verb, object }, index) => (
    <React.Fragment key={`${index}:${verb}`}>
      {index > 0 && (
        <>
          <WorkRowVerb active={false}>,</WorkRowVerb>{" "}
        </>
      )}
      <WorkRowVerb>{verb}</WorkRowVerb>
      {object && (
        <>
          {" "}
          <WorkRowObject>{object}</WorkRowObject>
        </>
      )}
    </React.Fragment>
  ))
}

function CurrentHeader({ step, now }: { step: CurrentStep; now?: DateInput }) {
  return (
    <>
      {step.icon && <WorkRowIcon icon={step.icon} />}
      <WorkRowTitle title={workTitle([step.verb, step.object])}>
        <WorkRowVerb>{step.verb}</WorkRowVerb>
        {step.object && (
          <>
            {" "}
            <WorkRowObject>{step.object}</WorkRowObject>
          </>
        )}
      </WorkRowTitle>
      <WorkRowDuration startedAt={step.startedAt} now={now} />
    </>
  )
}

/* Joins similar steps in one counted line, without an icon. Live, it uses the present tense and opens on its own. */
function StepsSummary({
  segments,
  status = "done",
  failed = 0,
  current,
  now,
  scroll = true,
  title,
  open,
  defaultOpen,
  onOpenChange,
  children,
  ...props
}: StepsSummaryProps) {
  const running = status === "running"
  const detail = hasContent(children)
  const [isOpen, setOpen] = useWorkOpen(running, {
    open,
    defaultOpen,
    onOpenChange,
  })
  const parts = phrase(segments, status === "error" ? "done" : status)
  const body = <WorkRowNested variant="flush">{children}</WorkRowNested>
  return (
    <WorkRowRoot
      status={status}
      tone={failed > 0 && !running ? "live" : undefined}
      collapsible={detail}
      open={detail ? isOpen : undefined}
      onOpenChange={setOpen}
      {...props}
    >
      <WorkRowHeader>
        {current && running ? (
          <CurrentHeader step={current} now={now} />
        ) : (
          <WorkRowTitle title={title ?? plainTitle(parts, failed)}>
            <Segments parts={parts} />
          </WorkRowTitle>
        )}
        {failed > 0 && (
          <WorkRowStatusText tone="danger">
            ({failedText(failed)})
          </WorkRowStatusText>
        )}
      </WorkRowHeader>
      {detail && (
        <WorkRowPanel>
          {scroll ? (
            <DetailBox label="Steps" size="summary" follow={running} flatOnly>
              {body}
            </DetailBox>
          ) : (
            body
          )}
        </WorkRowPanel>
      )}
    </WorkRowRoot>
  )
}

export type { CurrentStep, StepSegment, StepsSummaryProps, StepsSummaryStatus }
export { StepsSummary }
