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
  /** Por padrão "Pergunta" ou "3 perguntas". */
  label?: string
  /** O assunto da faixa recolhida; com uma pergunta só, é a própria pergunta. */
  summary?: string
  /** As respostas, que o app guarda como rascunho da conversa. */
  value?: ChoiceAnswers
  defaultValue?: ChoiceAnswers
  onValueChange?: (answers: ChoiceAnswers) => void
  defaultIndex?: number
  status?: "open" | "sending"
  /** O app já guardou o rascunho: a faixa mostra "Rascunho salvo, 1 de 3". */
  draftSaved?: boolean
  onSubmit?: (answers: ChoiceAnswers) => void
  onCancel?: () => void
  /** Com ele, o texto livre ganha o microfone. */
  onDictate?: (questionId: string) => void
  announcement?: string
  /** `compact`: sem a faixa em volta e com 13px, dentro de outro cartão que já mostra a pergunta (agentes-ativos). */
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
        label={question.textLabel ?? "Sua resposta"}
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
        otherLabel={question.other && (question.other.label ?? "Outra…")}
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
  if (question.required === false) return "Opcional"
  return question.kind === "multiple" ? "Escolha quantos quiser" : undefined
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

/* Sem a faixa, o erro fica embaixo da pergunta, numa região viva própria. */
function CompactFrame({
  status,
  error,
  className,
  onKeyDown,
  children,
}: CompactFrameProps) {
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: as teclas 1 a 9 e o Enter sobem de qualquer controle da pergunta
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

/* Pergunta de briefing: opções, texto livre e campos, com várias perguntas em abas. */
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
          props.label ?? (many ? `${questions.length} perguntas` : "Pergunta")
        }
        summary={props.summary ?? (many ? undefined : flow.question.prompt)}
        note={
          draftSaved && (
            <>
              <IconCheck aria-hidden="true" stroke={1.75} />
              Rascunho salvo, {answered} de {questions.length}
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

/* Sem pergunta na lista (o briefing ainda carrega, a última saiu), não há o que mostrar. */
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
