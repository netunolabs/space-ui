"use client"

import * as React from "react"
import { useControllableState } from "./chat-hooks"
import {
  type ChoiceOption,
  fieldError,
  normalizeField,
  OTHER_CHOICE,
  type QuestionAnswer,
  type QuestionField,
} from "./choice-question.fields"

type ChoiceQuestionItem = {
  id: string
  /** The short tab name when there are several questions: "Goal". */
  title?: string
  prompt: string
  kind?: "single" | "multiple" | "text" | "fields"
  /** Required by default; an optional one gets the "Optional" mark. */
  required?: boolean
  options?: ChoiceOption[]
  /** Turns on "Other…", which opens a free text field. */
  other?: { label?: string; inputLabel: string; placeholder?: string }
  /** The free text's name for screen readers. */
  textLabel?: string
  placeholder?: string
  fields?: QuestionField[]
}

type ChoiceAnswers = Record<string, QuestionAnswer>

/* The function form reads the newest answer: two taps in the same tick are not lost. */
type AnswerPatch = QuestionAnswer | ((answer: QuestionAnswer) => QuestionAnswer)

type FlowOptions = {
  questions: ChoiceQuestionItem[]
  value?: ChoiceAnswers
  defaultValue?: ChoiceAnswers
  onValueChange?: (answers: ChoiceAnswers) => void
  defaultIndex?: number
  status?: "open" | "sending"
  onSubmit?: (answers: ChoiceAnswers) => void
}

function chosen(answer: QuestionAnswer = {}) {
  const choices = answer.choices ?? []
  if (choices.length === 0) return false
  return !choices.includes(OTHER_CHOICE) || Boolean(answer.other?.trim())
}

function fieldsOk(question: ChoiceQuestionItem, answer: QuestionAnswer = {}) {
  return (question.fields ?? []).every((field) => {
    const value = answer.fields?.[field.id] ?? ""
    if (fieldError(field, value)) return false
    return field.required === false || value.trim() !== ""
  })
}

function isAnswered(question: ChoiceQuestionItem, answer?: QuestionAnswer) {
  if (question.kind === "text") return Boolean(answer?.text?.trim())
  if (question.kind === "fields") return fieldsOk(question, answer)
  return chosen(answer)
}

/* Optional can be left blank, but not with a wrong field or an empty "Other…". */
function canContinue(question: ChoiceQuestionItem, answer?: QuestionAnswer) {
  if (isAnswered(question, answer)) return true
  if (question.required !== false) return false
  if (question.kind === "fields")
    return (question.fields ?? []).every(
      (field) => !fieldError(field, answer?.fields?.[field.id]),
    )
  return !answer?.choices?.includes(OTHER_CHOICE)
}

const tabName = (question: ChoiceQuestionItem, index: number) =>
  question.title ?? `Question ${index + 1}`

/* Amount and number always come out in the same format, with Enter or with a click. */
function normalized(questions: ChoiceQuestionItem[], answers: ChoiceAnswers) {
  const next = { ...answers }
  for (const question of questions) {
    const fields = answers[question.id]?.fields
    if (!fields) continue
    const clean = { ...fields }
    for (const field of question.fields ?? [])
      if (clean[field.id])
        clean[field.id] = normalizeField(field, clean[field.id])
    next[question.id] = { ...answers[question.id], fields: clean }
  }
  return next
}

const idsUpTo = (questions: ChoiceQuestionItem[], index: number) =>
  questions.slice(0, index + 1).map((item) => item.id)

/* Tab and check mark follow the id, not the position. If the current one leaves, the position (or the last) stays and its new tab counts as seen. */
function usePicked(questions: ChoiceQuestionItem[], defaultIndex = 0) {
  const [picked, setPicked] = React.useState(() => ({
    id: questions[defaultIndex]?.id,
    index: defaultIndex,
  }))
  const found = questions.findIndex((item) => item.id === picked.id)
  const index = Math.max(
    0,
    Math.min(found < 0 ? picked.index : found, questions.length - 1),
  )
  const id = questions[index]?.id
  if (id !== picked.id || index !== picked.index) setPicked({ id, index })
  const [seen, setSeen] = React.useState<ReadonlySet<string>>(
    () => new Set(idsUpTo(questions, index)),
  )
  const pick = (next: number) => {
    setPicked({ id: questions[next]?.id, index: next })
    setSeen((was) => new Set([...was, id, ...idsUpTo(questions, next)]))
  }
  return { index, seen, pick }
}

function useQuestionFlow(props: FlowOptions) {
  const { questions } = props
  const [answers, setAnswers] = useControllableState({
    value: props.value,
    defaultValue: props.defaultValue ?? {},
    onChange: props.onValueChange,
  })
  const { index, seen, pick } = usePicked(questions, props.defaultIndex)
  const [focusOther, setFocusOther] = React.useState(false)
  const panel = React.useRef<HTMLFieldSetElement>(null)
  const question = questions[index]
  const answer = answers[question.id] ?? {}
  /* useControllableState runs the updater right away: `opened` is already valid after it. */
  const update = (patch: AnswerPatch) => {
    const id = question.id
    let opened = false
    setAnswers((all) => {
      const was = all[id] ?? {}
      const next = {
        ...was,
        ...(typeof patch === "function" ? patch(was) : patch),
      }
      opened =
        !was.choices?.includes(OTHER_CHOICE) &&
        Boolean(next.choices?.includes(OTHER_CHOICE))
      return { ...all, [id]: next }
    })
    setFocusOther(opened)
  }
  const go = (next: number, moveFocus = true) => {
    pick(next)
    if (!moveFocus) return
    window.requestAnimationFrame(() => {
      const box = panel.current
      const target =
        box?.querySelector<HTMLElement>("[aria-pressed=true]") ??
        box?.querySelector<HTMLElement>("button, input, textarea")
      target?.focus()
    })
  }
  const last = index === questions.length - 1
  const current = canContinue(question, answer)
  const pending = questions.filter(
    (item) => !canContinue(item, answers[item.id]),
  )
  const ready = current && (!last || pending.length === 0)
  const advance = () => {
    if (props.status === "sending" || !current) return
    if (!last) go(index + 1)
    else if (pending.length > 0) go(questions.indexOf(pending[0]))
    else props.onSubmit?.(normalized(questions, answers))
  }
  const missing = pending.map((item) => tabName(item, questions.indexOf(item)))
  return {
    ...{ answers, index, seen, question, answer, update, go, advance },
    ...{ last, ready, current, missing, panel, focusOther },
  }
}

type QuestionFlow = ReturnType<typeof useQuestionFlow>

const isTextField = (target: EventTarget) =>
  target instanceof HTMLElement &&
  target.matches("textarea, input, [contenteditable=true]")

/* Keys: 1 to 9 choose outside a text field; Enter in a field moves forward (Shift+Enter breaks the line). */
function useKeys(flow: QuestionFlow) {
  return (event: React.KeyboardEvent<HTMLElement>) => {
    const plain = !event.altKey && !event.ctrlKey && !event.metaKey
    if (!plain || event.defaultPrevented || event.nativeEvent.isComposing)
      return
    if (event.key === "Enter" && !event.shiftKey && isTextField(event.target)) {
      event.preventDefault()
      flow.advance()
      return
    }
    if (!/^[1-9]$/.test(event.key) || isTextField(event.target)) return
    const option = flow.panel.current?.querySelectorAll<HTMLButtonElement>(
      "[data-slot=choice-options] button",
    )[Number(event.key) - 1]
    if (!option || option.disabled) return
    event.preventDefault()
    option.click()
    if (option.dataset.value !== OTHER_CHOICE) option.focus()
  }
}

export type {
  AnswerPatch,
  ChoiceAnswers,
  ChoiceQuestionItem,
  FlowOptions,
  QuestionFlow,
}
export { isAnswered, tabName, useKeys, useQuestionFlow }
