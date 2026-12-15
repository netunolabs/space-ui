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
  approved: "Aprovado por você",
  "approved-session": "Aprovado nesta conversa",
  rejected: "Recusado",
  stopped: "Interrompido",
}

type ApprovalRecordProps = RecordRootProps & {
  status: ApprovalRecordStatus
  /** O que foi pedido, no infinitivo: "publicar no Instagram". */
  action: string
  /** Por que parou, entre parênteses: "sessão expirou". */
  reason?: string
}

type QuietRowProps = RecordRootProps & {
  icon: Icon
  text: string
  waiting: boolean
}

/* Enquanto espera, a linha brilha na tinta viva; depois apaga como qualquer trabalho feito. */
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

/* Os controles ficam na faixa de pedido; aqui só o registro do que se pediu e do que se decidiu. */
function ApprovalRecord({
  status,
  action,
  reason,
  ...props
}: ApprovalRecordProps) {
  const text =
    status === "waiting"
      ? `Aguardando aprovação para ${action}`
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
  /** Várias escolhas saem juntas, separadas por vírgula. Sem resposta, "Sem resposta". */
  answer?: string | string[]
}

type QuestionRecordProps = RecordRootProps & {
  status: "waiting" | "answered"
  /** A pergunta curta da linha: "Qual o objetivo da campanha?". */
  question?: string
  /** Com várias perguntas, o resumo da linha: "4 perguntas do briefing". */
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
              {text ?? "Sem resposta"}
            </p>
          </div>
        )
      })}
    </WorkRowPanel>
  )
}

const NO_ANSWERS: QuestionAnswer[] = []

/* Respondida, a linha é um botão de abrir: o corpo mostra cada pergunta inteira e a resposta. */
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
        text={`Aguardando resposta: ${subject}`}
        waiting
        {...props}
      />
    )
  const single = answers.length <= 1
  const answer = answerText(answers[0]?.answer) ?? "Sem resposta"
  const lead = single
    ? `Respondeu: ${question ?? answers[0]?.question ?? ""}`
    : `Respondeu ${summary ?? formatCount(answers.length, "pergunta", "perguntas")}`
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
