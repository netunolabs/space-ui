"use client"

import { type Icon, IconHelpCircle, IconLock } from "@tabler/icons-react"
import type * as React from "react"

import { formatCount } from "./chat-format"
import {
  WorkRowHeader,
  WorkRowIcon,
  WorkRowPanel,
  WorkRowRoot,
  WorkRowTitle,
} from "./work-row"

type RecordRootProps = Omit<
  React.ComponentProps<"div">,
  "ref" | "title" | "children"
>

type ApprovalRecordStatus =
  | "waiting"
  | "approved"
  | "approved-session"
  | "rejected"
  | "stopped"

const approvalLeads: Record<
  Exclude<ApprovalRecordStatus, "waiting">,
  string
> = {
  approved: "Approved by you",
  "approved-session": "Approved in this conversation",
  rejected: "Declined",
  stopped: "Interrupted",
}

type ApprovalRecordProps = RecordRootProps & {
  status: ApprovalRecordStatus
  /** What was requested, as a bare verb: "publish to Instagram". */
  action: string
  /** Why it stopped, in parentheses: "session expired". */
  reason?: string
}

type QuietRowProps = RecordRootProps & {
  icon: Icon
  text: string
  waiting: boolean
}

/* While it waits, the row shines in the bright ink; then it fades like any finished work. */
function QuietRow({ icon, text, waiting, ...props }: QuietRowProps) {
  return (
    <WorkRowRoot status={waiting ? "running" : "done"} {...props}>
      <WorkRowHeader>
        <WorkRowIcon icon={icon} />
        <WorkRowTitle title={text} shine={waiting}>
          {text}
        </WorkRowTitle>
      </WorkRowHeader>
    </WorkRowRoot>
  )
}

/* The controls are in the request banner; here is only the record of what was asked and what was decided. */
function ApprovalRecord({
  status,
  action,
  reason,
  ...props
}: ApprovalRecordProps) {
  const text =
    status === "waiting"
      ? `Waiting for approval to ${action}`
      : `${approvalLeads[status]}: ${action}${reason ? ` (${reason})` : ""}`
  return (
    <QuietRow
      data-slot="approval-record"
      data-status={status}
      icon={IconLock}
      text={text}
      waiting={status === "waiting"}
      {...props}
    />
  )
}

type QuestionAnswer = {
  question: string
  /** Several choices come out together, separated by commas. With no answer, "No answer". */
  answer?: string | string[]
}

type QuestionRecordProps = RecordRootProps & {
  status: "waiting" | "answered"
  /** The row's short question: "What is the campaign goal?". */
  question?: string
  /** With several questions, the row's summary: "4 questions from the briefing". */
  summary?: string
  answers?: QuestionAnswer[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

function answerText(answer: QuestionAnswer["answer"]) {
  const text = Array.isArray(answer) ? answer.join(", ") : answer
  return text?.trim() ? text : undefined
}

function Answers({ answers }: { answers: QuestionAnswer[] }) {
  return (
    <WorkRowPanel className="grid gap-3 pt-1 pb-2 pl-7 text-[13px] leading-[18px]">
      {answers.map((item, index) => {
        const text = answerText(item.answer)
        return (
          <div key={`${index}-${item.question}`}>
            <p className="text-muted-foreground">{item.question}</p>
            <p
              className={
                text ? "mt-0.5 text-foreground" : "mt-0.5 text-faint-foreground"
              }
            >
              {text ?? "No answer"}
            </p>
          </div>
        )
      })}
    </WorkRowPanel>
  )
}

const NO_ANSWERS: QuestionAnswer[] = []

/* Once answered, the row is a button that opens: the body shows each full question and its answer. */
function QuestionRecord({
  status,
  question,
  summary,
  answers = NO_ANSWERS,
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: QuestionRecordProps) {
  const subject = question ?? summary ?? answers[0]?.question ?? ""
  if (status === "waiting")
    return (
      <QuietRow
        data-slot="question-record"
        data-status={status}
        icon={IconHelpCircle}
        text={`Waiting for an answer: ${subject}`}
        waiting
        {...props}
      />
    )
  const single = answers.length <= 1
  const answer = answerText(answers[0]?.answer) ?? "No answer"
  const lead = single
    ? `Answered: ${question ?? answers[0]?.question ?? ""}`
    : `Answered ${summary ?? formatCount(answers.length, "question", "questions")}`
  return (
    <WorkRowRoot
      data-slot="question-record"
      data-status={status}
      status="done"
      collapsible
      {...{ open, defaultOpen, onOpenChange }}
      {...props}
    >
      <WorkRowHeader>
        <WorkRowIcon icon={IconHelpCircle} />
        <WorkRowTitle title={single ? `${lead} · ${answer}` : lead}>
          {lead}
          {single && (
            <>
              {" "}
              <span className="text-faint-foreground">·</span> {answer}
            </>
          )}
        </WorkRowTitle>
      </WorkRowHeader>
      <Answers answers={answers} />
    </WorkRowRoot>
  )
}

export type {
  ApprovalRecordProps,
  ApprovalRecordStatus,
  QuestionAnswer,
  QuestionRecordProps,
}
export { ApprovalRecord, QuestionRecord }
