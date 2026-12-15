"use client"

import { IconUserShare } from "@tabler/icons-react"
import * as React from "react"
import { useAnnouncer } from "./announcer"
import {
  type BudgetEffect,
  type BudgetLimit,
  BudgetNotes,
  type BudgetOverLimit,
  StaleNote,
} from "./budget-proposal.notes"
import {
  type BudgetLine,
  BudgetTable,
  type BudgetValues,
  budgetTotals,
  money,
  proposedOf,
} from "./budget-proposal.table"
import { formatCount } from "./chat-format"
import { useControllableState } from "./chat-hooks"
// jscpd:ignore-start -- as faixas de pedido importam as mesmas peças do request-frame, como a ActionApproval
import type { RequestBannerProps } from "./request-banner"
import {
  RequestActions,
  RequestButton,
  RequestCard,
  type RequestConfirmation,
  RequestDescription,
  RequestFrame,
  RequestTitle,
  useConfirmedAction,
} from "./request-frame"
import {
  type RequestWaitingProps,
  reminderAnnouncement,
  useStepFocus,
  WaitingActions,
  waitingHead,
} from "./request-frame.waiting"
import {
  ScheduleAction,
  type SchedulePickerProps,
  type ScheduleValue,
} from "./schedule-post"

// jscpd:ignore-end

type BudgetStatus =
  | "proposed"
  | "applying"
  | "waiting"
  | "applied"
  | "partial"
  | "declined"

type BudgetProposalProps = Pick<
  RequestBannerProps,
  "open" | "defaultOpen" | "onOpenChange" | "className" | "announce"
> &
  RequestWaitingProps & {
    /** O assunto da faixa recolhida: "Mover R$ 400/dia para o Remarketing de carrinho". */
    summary: string
    title: React.ReactNode
    /** O porquê, em uma ou duas linhas, com a fonte dos dados. */
    reason?: React.ReactNode
    lines: BudgetLine[]
    /** Só os valores que a pessoa ajustou (`id` → reais por dia); o resto segue o `proposed` da linha. */
    value?: BudgetValues
    defaultValue?: BudgetValues
    onValueChange?: (value: BudgetValues) => void
    adjusting?: boolean
    defaultAdjusting?: boolean
    onAdjustingChange?: (adjusting: boolean) => void
    /** Depois de "Total diário", como "+R$ 5.600 até 24/12". */
    totalNote?: React.ReactNode
    effect?: BudgetEffect
    limit?: BudgetLimit
    overLimit?: BudgetOverLimit
    /** Os valores mudaram desde a proposta: "Ana alterou o Remarketing às 14:28." */
    stale?: React.ReactNode
    onRefresh?: () => void
    status?: BudgetStatus
    /** Recebe o valor de cada linha, ajustado ou proposto. */
    onApprove?: (value: BudgetValues) => void
    onDecline?: () => void
    /** Com ele, aparece o "Agendar para…". */
    onSchedule?: (value?: ScheduleValue) => void
    /** O seletor de dia e hora: o "Agendar para…" abre um popover e o `onSchedule` recebe o horário. */
    schedulePicker?: Omit<SchedulePickerProps, "onSchedule">
    onRequestApproval?: () => void
    onUndo?: () => void
    onRetry?: () => void
    /** O que não entrou, na caixa de erro (aplicada em parte). */
    error?: React.ReactNode
    /** Pede um segundo sim acima de um valor: "Vai alterar 3 campanhas no Meta Ads." */
    confirmation?: RequestConfirmation
    /** O que fica na conversa depois de aplicada ou recusada: o recibo com desfazer, o registro. */
    resolution?: React.ReactNode
    announcement?: string
  }

const changedLines = (lines: BudgetLine[], values: BudgetValues) =>
  lines.filter((line) => proposedOf(line, values) !== line.current)

const allValues = (lines: BudgetLine[], values: BudgetValues) =>
  Object.fromEntries(lines.map((line) => [line.id, proposedOf(line, values)]))

type ActionsProps = BudgetProposalProps & {
  values: BudgetValues
  adjusting: boolean
  onToggleAdjust: () => void
  adjustRef: React.Ref<HTMLButtonElement>
  primaryRef: React.Ref<HTMLButtonElement>
  stepRef: React.Ref<HTMLDivElement>
}

function primaryAction(props: ActionsProps, approve: () => void) {
  if (props.status === "partial")
    return { label: "Tentar de novo", onClick: props.onRetry, disabled: false }
  const count = changedLines(props.lines, props.values).length
  if (count === 0) return { label: "Nada para aplicar", disabled: true }
  if (props.overLimit) {
    const first = props.overLimit.approver.trim().split(/\s+/)[0]
    return {
      label: `Pedir aprovação a ${first}`,
      icon: IconUserShare,
      onClick: props.onRequestApproval,
      title: props.stale
        ? "Atualize a proposta antes de pedir aprovação"
        : undefined,
      disabled: Boolean(props.stale),
    }
  }
  return {
    label: `Aprovar e aplicar ${formatCount(count, "alteração", "alterações")}`,
    onClick: approve,
    title: props.stale ? "Atualize a proposta antes de aprovar" : undefined,
    disabled: Boolean(props.stale),
  }
}

/* Aplicada em parte, os botões mudam de texto no mesmo lugar: o foco fica no sim, que vira Tentar de novo. */
function BudgetActions(props: ActionsProps) {
  const applying = props.status === "applying"
  const partial = props.status === "partial"
  const [approve, dialog] = useConfirmedAction(props.confirmation, () =>
    props.onApprove?.(allValues(props.lines, props.values)),
  )
  const { disabled, label, ...primary } = primaryAction(props, approve)
  const fresh = !props.stale && !partial
  if (props.status === "waiting")
    return (
      <WaitingActions
        ref={props.stepRef}
        reminded={props.reminded}
        onRemind={props.onRemind}
        onCancelRequest={props.onCancelRequest}
      />
    )
  return (
    <RequestActions
      ref={props.stepRef}
      start={
        <RequestButton
          look="ghost"
          disabled={applying}
          onClick={partial ? props.onUndo : props.onDecline}
        >
          {partial ? "Desfazer o que entrou" : "Recusar"}
        </RequestButton>
      }
    >
      {fresh && (
        <RequestButton
          ref={props.adjustRef}
          disabled={applying}
          onClick={props.onToggleAdjust}
        >
          {props.adjusting ? "Concluir ajuste" : "Ajustar"}
        </RequestButton>
      )}
      {props.onSchedule && !props.adjusting && fresh && (
        <ScheduleAction
          label="Agendar para…"
          picker={props.schedulePicker}
          onSchedule={props.onSchedule}
          disabled={applying}
        />
      )}
      <RequestButton
        ref={props.primaryRef}
        look="primary"
        disabled={applying || disabled}
        busy={applying}
        {...primary}
      >
        {label}
      </RequestButton>
      {dialog}
    </RequestActions>
  )
}

/* Atualizar sai junto com a nota: o foco passa ao sim, que liga com os valores novos. */
function useRefreshFocus() {
  const primaryRef = React.useRef<HTMLButtonElement>(null)
  const staleRef = React.useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    return () => {
      if (node.contains(document.activeElement))
        queueMicrotask(() => primaryRef.current?.focus())
    }
  }, [])
  return { primaryRef, staleRef }
}

const proposalLabel = "Proposta de orçamento"

function bannerHead(props: BudgetProposalProps) {
  const { status, stale, summary, waitingFor } = props
  if (status === "partial")
    return { label: proposalLabel, summary: "aplicada em parte" }
  if (status === "waiting") return { ...waitingHead(waitingFor), summary }
  if (stale) return { label: proposalLabel, summary: "desatualizada" }
  return { label: proposalLabel, summary }
}

function frameProps(props: BudgetProposalProps) {
  const { status = "proposed" } = props
  return {
    slot: "budget-proposal",
    status,
    resolved: status === "applied" || status === "declined",
    resolution: props.resolution,
    announcement:
      props.announcement ||
      reminderAnnouncement(props.waitingFor, props.reminded),
    ...bannerHead(props),
    error:
      status === "partial"
        ? props.error || "Parte das alterações não entrou."
        : undefined,
    errorPoliteness: "assertive" as const,
    busy: status === "applying",
    open: props.open,
    defaultOpen: props.defaultOpen,
    onOpenChange: props.onOpenChange,
    announce: props.announce,
    className: props.className,
  }
}

/* Mover verba entre campanhas: antes, depois, total e impacto. Aprovar sempre nomeia quantas mudanças. */
function BudgetProposal(props: BudgetProposalProps) {
  const { lines, status = "proposed" } = props
  const [values, setValues] = useControllableState({
    value: props.value,
    defaultValue: props.defaultValue ?? {},
    onChange: props.onValueChange,
  })
  const [adjusting, setAdjusting] = useControllableState({
    value: props.adjusting,
    defaultValue: props.defaultAdjusting ?? false,
    onChange: props.onAdjustingChange,
  })
  const { announce, region } = useAnnouncer("request-live")
  const adjustRef = React.useRef<HTMLButtonElement>(null)
  const { primaryRef, staleRef } = useRefreshFocus()
  const stepRef = useStepFocus()
  const changed = changedLines(lines, values)
  const applied = changed.filter((line) => line.result === "applied")
  const partial = status === "partial"

  const setAmount = (id: string, amount: number) =>
    setValues({ ...values, [id]: amount })
  const commit = (id: string, amount: number) => {
    const next = { ...values, [id]: amount }
    setValues(next)
    announce(`Total diário: ${money(budgetTotals(lines, next).proposed)}`)
  }
  const stopAdjusting = () => {
    setAdjusting(false)
    adjustRef.current?.focus()
    announce("Ajuste concluído.")
  }

  return (
    <RequestFrame {...frameProps(props)}>
      {props.stale ? (
        <StaleNote ref={staleRef} onRefresh={props.onRefresh}>
          {props.stale}
        </StaleNote>
      ) : null}
      <RequestTitle>
        {partial
          ? `Aplicada em parte: ${applied.length} de ${formatCount(changed.length, "alteração", "alterações")}`
          : props.title}
      </RequestTitle>
      {props.reason && !partial && (
        <RequestDescription>{props.reason}</RequestDescription>
      )}
      <RequestCard>
        <BudgetTable
          lines={lines}
          values={values}
          mode={partial ? "result" : "diff"}
          adjusting={adjusting && status === "proposed"}
          applying={status === "applying"}
          stale={Boolean(props.stale)}
          totalNote={props.totalNote}
          onAmount={setAmount}
          onCommit={commit}
          onEscape={stopAdjusting}
        />
      </RequestCard>
      <BudgetNotes
        lines={lines}
        values={values}
        partial={partial}
        adjusting={adjusting}
        effect={props.effect}
        limit={props.limit}
        overLimit={props.overLimit}
      />
      <BudgetActions
        {...props}
        values={values}
        adjusting={adjusting}
        onToggleAdjust={() =>
          adjusting ? stopAdjusting() : setAdjusting(true)
        }
        adjustRef={adjustRef}
        primaryRef={primaryRef}
        stepRef={stepRef}
      />
      {region}
    </RequestFrame>
  )
}

export type {
  BudgetLimit,
  BudgetLine,
  BudgetOverLimit,
  BudgetProposalProps,
  BudgetStatus,
  BudgetValues,
}
export { BudgetProposal }
