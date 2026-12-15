"use client"

import {
  type Icon,
  IconArrowRight,
  IconCalendarTime,
  IconCoin,
  IconPencil,
  IconTargetArrow,
} from "@tabler/icons-react"
import { cn } from "cn"
import type * as React from "react"

import { ChatCard, ChatCardBody } from "./chat-card"
import type { DateInput } from "./chat-format"
import {
  verbFor,
  WorkRow,
  WorkRowPill,
  type WorkRowStatus,
  type WorkVerb,
} from "./work-row"
import {
  hasContent,
  type WorkOpenProps,
  WorkReason,
  type WorkRootAttrs,
  workTitle,
} from "./work-row.helpers"

type ChangeKind = "text" | "budget" | "audience" | "schedule"

const kindIcons: Record<ChangeKind, Icon> = {
  text: IconPencil,
  budget: IconCoin,
  audience: IconTargetArrow,
  schedule: IconCalendarTime,
}

/* Um trecho do texto: igual, removido ou acrescentado. */
type DiffPart = string | { removed: string } | { added: string }

type ChangeValue = {
  label: string
  from: React.ReactNode
  to: React.ReactNode
  /** Depois do valor novo: "por dia, a partir de qui, 10 dez". */
  note?: React.ReactNode
}

type ChangeDiffStatus = WorkRowStatus | "refused"

type ChangeDiffProps = Omit<WorkRootAttrs, "children"> &
  WorkOpenProps & {
    /** Dá o ícone: texto, orçamento, público ou horário. */
    kind?: ChangeKind
    icon?: Icon
    /** "Alterando a legenda do", "Alterou a legenda do", "Alterar a legenda do". */
    verb: WorkVerb
    object?: React.ReactNode
    /** O objeto vira a pílula do post, com este ícone. */
    objectIcon?: Icon
    /** O objeto vira o botão que abre o painel lateral: a linha fica estática, sem `open`, `defaultOpen` e `onOpenChange`, e o detalhe vai no painel. */
    onObjectClick?: () => void
    /** A troca à direita: "+2 hashtags", "R$ 1.200 → R$ 1.600/dia". Corta antes do título. */
    tally?: React.ReactNode
    /** `refused` é a proposta que a pessoa recusou: apagada, com "recusada". */
    status?: ChangeDiffStatus
    duration?: number
    startedAt?: DateInput
    now?: DateInput
    /** O texto antes e depois, com os trechos removidos e acrescentados. */
    text?: { before: DiffPart[]; after: DiffPart[] }
    /** Um número: o antigo riscado, a seta e o novo. */
    value?: ChangeValue
    /** Revisou e não mudou nada; um texto troca o "Sem mudança". */
    unchanged?: boolean | React.ReactNode
    /** O porquê de uma falha, na linha aninhada. */
    reason?: React.ReactNode
    /** O texto inteiro do `title`: "Alterou a legenda do carrossel Kit Natal, mais 2 hashtags". */
    title?: string
  }

/* As palavras concordam com "a alteração". */
const changeWords: Partial<Record<ChangeDiffStatus, string>> = {
  error: "falhou",
  stopped: "interrompida",
  refused: "recusada",
}

const label = "text-xs leading-5 font-medium"

/* A troca vem em `del` e `ins` com a palavra para o leitor; na tela, o risco e o sublinhado não dependem da cor. */
function DiffText({ parts }: { parts: DiffPart[] }) {
  let offset = 0
  return (
    <p className="text-sm leading-[22px] text-foreground">
      {parts.map((part) => {
        const key = offset
        const content = typeof part === "string" ? part : Object.values(part)[0]
        offset += content.length + 1
        if (typeof part === "string") return <span key={key}>{part}</span>
        if ("removed" in part)
          return (
            <del
              key={key}
              className="rounded-[4px] bg-status-danger/12 px-0.5 text-status-danger-text line-through"
            >
              <span className="sr-only">removido: </span>
              {part.removed}
            </del>
          )
        return (
          <ins
            key={key}
            className="rounded-[4px] bg-status-success/14 px-0.5 text-status-success-text underline decoration-status-success-text/50 underline-offset-[3px]"
          >
            <span className="sr-only">acrescentado: </span>
            {part.added}
          </ins>
        )
      })}
    </p>
  )
}

function DiffValue({ value }: { value: ChangeValue }) {
  return (
    <ChatCardBody className="py-2.5">
      <p className={cn(label, "text-muted-foreground")}>{value.label}</p>
      <div className="flex flex-wrap items-center gap-x-2 text-sm leading-[22px] tabular-nums">
        <s className="text-muted-foreground">
          <span className="sr-only">antes: </span>
          {value.from}
        </s>
        <IconArrowRight
          aria-hidden="true"
          stroke={1.75}
          className="size-3 shrink-0 text-muted-foreground"
        />
        <b className="font-medium text-foreground">
          <span className="sr-only">depois: </span>
          {value.to}
        </b>
        {value.note && (
          <span className="text-xs leading-5 text-faint-foreground">
            {value.note}
          </span>
        )}
      </div>
    </ChatCardBody>
  )
}

type BodyProps = Pick<
  ChangeDiffProps,
  "text" | "value" | "unchanged" | "reason"
>

function Body({ text, value, unchanged, reason }: BodyProps) {
  if (hasContent(reason)) return <WorkReason>{reason}</WorkReason>
  if (unchanged)
    return (
      <p className="rounded-lg bg-surface-recessed px-3 py-2 text-[13px] leading-5 text-muted-foreground">
        {unchanged === true ? "Sem mudança" : unchanged}
      </p>
    )
  return (
    <ChatCard className="rounded-lg">
      {text && (
        <>
          <ChatCardBody className="py-2.5">
            <p className={cn(label, "text-muted-foreground")}>Antes</p>
            <DiffText parts={text.before} />
          </ChatCardBody>
          <ChatCardBody className="py-2.5">
            <p className={cn(label, "text-foreground")}>Depois</p>
            <DiffText parts={text.after} />
          </ChatCardBody>
        </>
      )}
      {value && <DiffValue value={value} />}
    </ChatCard>
  )
}

type ObjectProps = Pick<
  ChangeDiffProps,
  "object" | "objectIcon" | "onObjectClick"
>

function ChangeObject({
  object,
  objectIcon: ObjectIcon,
  onObjectClick,
}: ObjectProps) {
  if (onObjectClick)
    return (
      <button
        type="button"
        onClick={onObjectClick}
        className="rounded-xs font-medium text-status-info-text outline-ring hover:underline hover:underline-offset-3 focus-visible:outline-2"
      >
        {object}
      </button>
    )
  if (ObjectIcon)
    return (
      <WorkRowPill>
        <ObjectIcon aria-hidden="true" />
        {object}
      </WorkRowPill>
    )
  return object
}

type LooseReasonProps = Omit<WorkRootAttrs, "children"> & {
  row: React.ReactNode
  reason: React.ReactNode
}

/* A linha com o objeto clicável fica estática, então o porquê da falha não cabe num painel: fica à vista embaixo. */
function LooseReason({ row, reason, className, ...props }: LooseReasonProps) {
  return (
    <div
      data-slot="change-diff"
      className={cn("min-w-0", className)}
      {...props}
    >
      {row}
      <div className="px-2 pt-0.5 pb-1">
        <WorkReason>{reason}</WorkReason>
      </div>
    </div>
  )
}

/* Uma mudança feita ou proposta (legenda, orçamento, público, horário) como antes e depois. */
function ChangeDiff({
  kind = "text",
  icon,
  verb,
  object,
  objectIcon,
  onObjectClick,
  tally,
  status = "done",
  duration,
  startedAt,
  now,
  text,
  value,
  unchanged,
  reason,
  title,
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: ChangeDiffProps) {
  const rowStatus = status === "refused" ? "done" : status
  const verbText = verbFor(verb, status === "refused" ? "error" : rowStatus)
  const loose = onObjectClick !== undefined && hasContent(reason)
  const detail =
    !onObjectClick && Boolean(text || value || unchanged || hasContent(reason))
  const word = changeWords[status]
  const plain = workTitle([workTitle([verbText, object]), tally], word, ", ")
  const row = (
    <WorkRow
      icon={icon ?? kindIcons[kind]}
      verb={verbText}
      object={
        hasContent(object) ? (
          <ChangeObject
            object={object}
            objectIcon={objectIcon}
            onObjectClick={onObjectClick}
          />
        ) : undefined
      }
      tally={hasContent(tally) ? tally : undefined}
      status={rowStatus}
      duration={duration}
      startedAt={startedAt}
      now={now}
      statusText={word}
      nested={false}
      title={title ?? plain}
      {...(loose ? {} : { open, defaultOpen, onOpenChange, ...props })}
    >
      {detail ? (
        <Body text={text} value={value} unchanged={unchanged} reason={reason} />
      ) : undefined}
    </WorkRow>
  )
  return loose ? <LooseReason row={row} reason={reason} {...props} /> : row
}

export type {
  ChangeDiffProps,
  ChangeDiffStatus,
  ChangeKind,
  ChangeValue,
  DiffPart,
}
export { ChangeDiff }
