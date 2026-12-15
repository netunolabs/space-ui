"use client"

import { type Icon, IconClock } from "@tabler/icons-react"
import * as React from "react"

import {
  type ApprovalDelegate,
  type ApprovalDontAsk,
  DelegateMenu,
  DontAskAgain,
  ReasonStep,
} from "./action-approval.parts"
import { IconBox } from "./icon-box"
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

type ApprovalStatus =
  | "pending"
  | "resolving"
  | "waiting"
  | "approved"
  | "declined"
  | "expired"
  | "error"

type ApprovalChoice = "approve" | "schedule" | "deny"

type ApprovalExtraAction = { label: string; icon?: Icon; onClick: () => void }

type ActionApprovalProps = Pick<
  RequestBannerProps,
  "open" | "defaultOpen" | "onOpenChange" | "className" | "announce"
> &
  RequestWaitingProps & {
    /** O assunto da faixa recolhida: "Publicar no Instagram @lumicosmeticos". */
    summary: string
    /** A consequência em palavras simples: "Publicar no Instagram @lumicosmeticos agora". */
    title: React.ReactNode
    /** Quem vai ver, ou o que acontece: "Visível para 12,4 mil seguidores". */
    audience?: React.ReactNode
    /** A prévia do que vai acontecer (ApprovalPost, ApprovalFacts), num cartão. */
    children?: React.ReactNode
    status?: ApprovalStatus
    /** O botão escolhido enquanto a resposta vai (`resolving`): ele gira. */
    choice?: ApprovalChoice
    /** O sim nomeia a consequência: "Publicar 1 post", "Responder 4 comentários". */
    approveLabel: string
    denyLabel: string
    scheduleLabel?: string
    onApprove?: () => void
    /** Com ele, aparece o "Agendar" (e o "Escolher outro horário" de um pedido expirado). */
    onSchedule?: (value?: ScheduleValue) => void
    /** O seletor de dia e hora: o "Agendar" abre um popover e o `onSchedule` recebe o horário. */
    schedulePicker?: Omit<SchedulePickerProps, "onSchedule">
    onDeny?: (reason?: string) => void
    /** Um passo a mais entre o não e o sim: "Revisar um por um", "Trocar imagem". */
    extraAction?: ApprovalExtraAction
    /** Com ela, recusar abre o campo do motivo antes de responder. */
    reasonPrompt?: string
    reasonPlaceholder?: string
    /** O menu ⋯ "Pedir aprovação a…": colegas e o cliente, por link. */
    delegates?: ApprovalDelegate[]
    onDelegate?: (id: string) => void
    /** Só para ações de risco baixo, como responder comentários. */
    dontAskAgain?: ApprovalDontAsk
    onDismiss?: () => void
    /** Vai na faixa e troca o sim por Tentar de novo; com `status="error"` e sem ele, a faixa diz que não deu para concluir. */
    error?: React.ReactNode
    onRetry?: () => void
    /** Pede um segundo sim antes do `onApprove`, como acima de um valor. */
    confirmation?: RequestConfirmation
    /** O que fica na conversa quando aprovada ou recusada: o registro e o recibo. */
    resolution?: React.ReactNode
    /** O que o leitor de tela ouve quando o pedido muda, como "Aprovado. O post foi publicado." */
    announcement?: string
  }

type StepProps = ActionApprovalProps & {
  onAskReason: () => void
  stepRef: React.RefCallback<HTMLDivElement>
}

function DecisionActions(props: StepProps) {
  const { status = "pending", choice, error, extraAction } = props
  const resolving = status === "resolving"
  const failed = status === "error" || Boolean(error)
  const [approve, dialog] = useConfirmedAction(props.confirmation, () =>
    props.onApprove?.(),
  )
  const deny = () =>
    props.reasonPrompt ? props.onAskReason() : props.onDeny?.()
  return (
    <RequestActions
      ref={props.stepRef}
      start={
        <RequestButton
          look="ghost"
          disabled={resolving}
          busy={resolving && choice === "deny"}
          onClick={deny}
        >
          {props.denyLabel}
        </RequestButton>
      }
    >
      {props.delegates && props.delegates.length > 0 && (
        <DelegateMenu
          delegates={props.delegates}
          onDelegate={props.onDelegate}
          disabled={resolving}
        />
      )}
      {extraAction && (
        <RequestButton
          icon={extraAction.icon}
          disabled={resolving}
          onClick={extraAction.onClick}
        >
          {extraAction.label}
        </RequestButton>
      )}
      {props.onSchedule && !failed && (
        <ScheduleAction
          label={props.scheduleLabel ?? "Agendar"}
          picker={props.schedulePicker}
          onSchedule={props.onSchedule}
          disabled={resolving}
          busy={resolving && choice === "schedule"}
        />
      )}
      <RequestButton
        look="primary"
        disabled={resolving}
        busy={resolving && choice !== "deny" && choice !== "schedule"}
        onClick={failed ? props.onRetry : approve}
      >
        {failed ? "Tentar de novo" : props.approveLabel}
      </RequestButton>
      {dialog}
    </RequestActions>
  )
}

function ExpiredActions(props: StepProps) {
  return (
    <RequestActions
      ref={props.stepRef}
      start={
        <RequestButton look="ghost" onClick={props.onDismiss}>
          Dispensar
        </RequestButton>
      }
    >
      {props.onSchedule && (
        <ScheduleAction
          label="Escolher outro horário"
          picker={props.schedulePicker}
          onSchedule={props.onSchedule}
        />
      )}
    </RequestActions>
  )
}

function Decision(props: StepProps) {
  const { status = "pending" } = props
  let actions = <DecisionActions {...props} />
  if (status === "waiting")
    actions = (
      <WaitingActions
        ref={props.stepRef}
        reminded={props.reminded}
        onRemind={props.onRemind}
        onCancelRequest={props.onCancelRequest}
      />
    )
  if (status === "expired") actions = <ExpiredActions {...props} />
  return (
    <>
      <RequestTitle>{props.title}</RequestTitle>
      {props.audience && (
        <RequestDescription>{props.audience}</RequestDescription>
      )}
      {props.children && <RequestCard>{props.children}</RequestCard>}
      {props.dontAskAgain && status !== "waiting" && (
        <DontAskAgain {...props.dontAskAgain} />
      )}
      {actions}
    </>
  )
}

function bannerHead({ status, waitingFor }: ActionApprovalProps) {
  if (status === "waiting") return waitingHead(waitingFor)
  if (status === "expired")
    return {
      label: "Aprovação expirada",
      leading: <IconBox icon={IconClock} />,
    }
  return { label: "Aprovação necessária" }
}

/* Para tudo o que sai da Netuno: o título diz a consequência e o sim nunca é uma tecla só. */
function ActionApproval(props: ActionApprovalProps) {
  const { status = "pending", resolution } = props
  const [askingReason, setAskingReason] = React.useState(false)
  const stepRef = useStepFocus()
  const deciding =
    status === "pending" || status === "resolving" || status === "error"
  if (askingReason && !deciding) setAskingReason(false)
  const step = { ...props, onAskReason: () => setAskingReason(true), stepRef }
  return (
    <RequestFrame
      slot="action-approval"
      status={status}
      resolved={status === "approved" || status === "declined"}
      resolution={resolution}
      announcement={
        props.announcement ||
        reminderAnnouncement(props.waitingFor, props.reminded)
      }
      {...bannerHead(props)}
      summary={props.summary}
      error={
        props.error ||
        (status === "error"
          ? "Não deu para concluir. Tente de novo."
          : undefined)
      }
      busy={status === "resolving"}
      open={props.open}
      defaultOpen={props.defaultOpen}
      onOpenChange={props.onOpenChange}
      announce={props.announce}
      className={props.className}
    >
      {askingReason && props.reasonPrompt ? (
        <ReasonStep
          prompt={props.reasonPrompt}
          placeholder={props.reasonPlaceholder}
          resolving={status === "resolving"}
          onDeny={props.onDeny}
        />
      ) : (
        <Decision {...step} />
      )}
    </RequestFrame>
  )
}

export type {
  ApprovalFactsProps,
  ApprovalPostProps,
} from "./action-approval.preview"
export { ApprovalFacts, ApprovalPost } from "./action-approval.preview"
export type {
  ActionApprovalProps,
  ApprovalChoice,
  ApprovalDelegate,
  ApprovalStatus,
}
export { ActionApproval }
