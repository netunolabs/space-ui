"use client"

import { IconCheck } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import {
  type ChoiceOption,
  FieldList,
  FreeText,
  OptionList,
  OTHER_CHOICE,
  type QuestionAnswer,
  type QuestionField,
} from "./choice-question.fields"
import {
  type AnswerPatch,
  type ChoiceAnswers,
  type ChoiceQuestionItem,
  isAnswered,
  useKeys,
  useQuestionFlow,
} from "./choice-question.flow"
import { QuestionFooter, QuestionTabs } from "./choice-question.parts"
import { RequestBanner, type RequestBannerProps } from "./request-banner"
import { useLiveText } from "./request-frame"

type ChoiceQuestionProps = Pick<
  RequestBannerProps,
  "open" | "defaultOpen" | "onOpenChange" | "className" | "error" | "announce"
> & {
  questions: ChoiceQuestionItem[]
  /** "Question" or "3 questions" by default. */
  label?: string
  /** The subject of the collapsed banner; with a single question, it's the question itself. */
  summary?: string
  /** The answers, which the app keeps as a draft of the conversation. */
  value?: ChoiceAnswers
  defaultValue?: ChoiceAnswers
  onValueChange?: (answers: ChoiceAnswers) => void
  defaultIndex?: number
  status?: "open" | "sending"
  /** The app already saved the draft: the banner shows "Draft saved, 1 of 3". */
  draftSaved?: boolean
  onSubmit?: (answers: ChoiceAnswers) => void
  onCancel?: () => void
  /** With it, the free text gets the microphone. */
  onDictate?: (questionId: string) => void
  announcement?: string
  /** `compact`: no banner around it and 13px, inside another card that already shows the question (active-agents). */
  density?: "default" | "compact"
}

type AnswerProps = {
  question: ChoiceQuestionItem
  answer: QuestionAnswer
  update: (patch: AnswerPatch) => void
  focusOther: boolean
  onDictate?: () => void
  promptId: string
  dense: boolean
}

function Answer({
  question,
  answer,
  update,
  focusOther,
  onDictate,
  promptId,
  dense,
}: AnswerProps) {
  if (question.kind === "text")
    return (
      <FreeText
        value={answer.text ?? ""}
        label={question.textLabel ?? "Your answer"}
        placeholder={question.placeholder}
        onChange={(text) => update({ text })}
        onDictate={onDictate}
      />
    )
  if (question.kind === "fields")
    return (
      <FieldList
        promptId={promptId}
        fields={question.fields ?? []}
        values={answer.fields ?? {}}
        onChange={(id, value) =>
          update((was) => ({ fields: { ...was.fields, [id]: value } }))
        }
      />
    )
  const choices = answer.choices ?? []
  const multiple = question.kind === "multiple"
  return (
    <>
      <OptionList
        options={question.options ?? []}
        multiple={multiple}
        dense={dense}
        selected={choices}
        otherLabel={question.other && (question.other.label ?? "Other…")}
        onToggle={(value) =>
          update((was) => {
            if (!multiple) return { choices: [value] }
            const list = was.choices ?? []
            return {
              choices: list.includes(value)
                ? list.filter((item) => item !== value)
                : [...list, value],
            }
          })
        }
      />
      {question.other && choices.includes(OTHER_CHOICE) && (
        <FreeText
          value={answer.other ?? ""}
          label={question.other.inputLabel}
          placeholder={question.other.placeholder}
          onChange={(other) => update({ other })}
          onDictate={onDictate}
          autoFocus={focusOther}
        />
      )}
    </>
  )
}

function promptHint(question: ChoiceQuestionItem) {
  if (question.required === false) return "Optional"
  return question.kind === "multiple" ? "Choose as many as you like" : undefined
}

type BodyProps = Pick<ChoiceQuestionProps, "questions" | "onCancel"> & {
  flow: ReturnType<typeof useQuestionFlow>
  sending: boolean
  compact: boolean
  onDictate?: () => void
}

function QuestionBody({
  questions,
  flow,
  sending,
  compact,
  ...props
}: BodyProps) {
  const promptId = React.useId()
  const hint = promptHint(flow.question)
  return (
    <>
      {questions.length > 1 && (
        <QuestionTabs
          questions={questions}
          answers={flow.answers}
          index={flow.index}
          seen={flow.seen}
          onPick={(position) => flow.go(position, false)}
        />
      )}
      <fieldset
        ref={flow.panel}
        key={flow.question.id}
        disabled={sending}
        className="min-w-0 border-0 p-0"
      >
        <legend
          id={promptId}
          className={cn(
            "p-0 text-sm leading-5 font-medium text-foreground",
            compact && "sr-only",
          )}
        >
          {flow.question.prompt}
          {hint && (
            <span className="ml-1.5 text-xs font-medium text-muted-foreground">
              {hint}
            </span>
          )}
        </legend>
        <Answer
          question={flow.question}
          answer={flow.answer}
          update={flow.update}
          focusOther={flow.focusOther}
          promptId={promptId}
          dense={compact}
          onDictate={props.onDictate}
        />
      </fieldset>
      <QuestionFooter
        flow={flow}
        sending={sending}
        onCancel={props.onCancel}
        compact={compact}
      />
    </>
  )
}

type CompactFrameProps = Pick<ChoiceQuestionProps, "error" | "className"> & {
  status: "open" | "sending"
  onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => void
  children: React.ReactNode
}

/* Without the banner, the error sits below the question, in its own live region. */
function CompactFrame({
  status,
  error,
  className,
  onKeyDown,
  children,
}: CompactFrameProps) {
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: keys 1 to 9 and Enter bubble up from any control in the question
    <div
      data-slot="choice-question"
      data-density="compact"
      data-status={status}
      aria-busy={status === "sending" || undefined}
      onKeyDown={onKeyDown}
      className={cn("min-w-0 text-[13px] leading-[18px]", className)}
    >
      {children}
      <div aria-live="polite" data-slot="choice-question-error">
        {error && (
          <p className="mt-2 rounded-md border border-status-danger/25 bg-status-danger/6 px-2.5 py-1.5 text-status-danger-text">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}

/* A briefing question: options, free text and fields, with several questions in tabs. */
function QuestionCard(props: ChoiceQuestionProps) {
  const { questions, status = "open", draftSaved } = props
  const flow = useQuestionFlow(props)
  const onKeyDown = useKeys(flow)
  const sending = status === "sending"
  const many = questions.length > 1
  const answered = questions.filter((item) =>
    isAnswered(item, flow.answers[item.id]),
  ).length
  const live = useLiveText(props.announcement)
  const compact = props.density === "compact"
  const body = (
    <QuestionBody
      questions={questions}
      flow={flow}
      sending={sending}
      compact={compact}
      onCancel={props.onCancel}
      onDictate={props.onDictate && (() => props.onDictate?.(flow.question.id))}
    />
  )
  if (compact)
    return (
      <CompactFrame
        status={status}
        error={props.error}
        className={props.className}
        onKeyDown={onKeyDown}
      >
        {body}
        {live}
      </CompactFrame>
    )
  return (
    <>
      <RequestBanner
        data-request="choice-question"
        data-status={status}
        label={
          props.label ?? (many ? `${questions.length} questions` : "Question")
        }
        summary={props.summary ?? (many ? undefined : flow.question.prompt)}
        note={
          draftSaved && (
            <>
              <IconCheck aria-hidden="true" stroke={1.75} />
              Draft saved, {answered} of {questions.length}
            </>
          )
        }
        error={props.error}
        busy={sending}
        open={props.open}
        defaultOpen={props.defaultOpen}
        onOpenChange={props.onOpenChange}
        announce={props.announce}
        onKeyDown={onKeyDown}
        className={props.className}
      >
        {body}
      </RequestBanner>
      {live}
    </>
  )
}

/* With no question in the list (the briefing is loading, the last one left), there is nothing to show. */
function ChoiceQuestion(props: ChoiceQuestionProps) {
  return props.questions.length > 0 ? <QuestionCard {...props} /> : null
}

export { OTHER_CHOICE } from "./choice-question.fields"
export type {
  ChoiceAnswers,
  ChoiceOption,
  ChoiceQuestionItem,
  ChoiceQuestionProps,
  QuestionAnswer,
  QuestionField,
}
export { ChoiceQuestion }
