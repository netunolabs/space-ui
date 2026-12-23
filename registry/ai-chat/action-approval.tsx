"use client"

import { type Icon, IconClock } from "@tabler/icons-react"
import * as React from "react"

import { useKitText } from "@/components/ui/kit-text"

import {
  type ApprovalDelegate,
  type ApprovalDontAsk,
  DelegateMenu,
  DontAskAgain,
  ReasonStep,
} from "./action-approval.parts"
import { actionApprovalText } from "./action-approval.text"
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
import { requestFrameText } from "./request-frame.text"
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
    /** The subject of the collapsed banner: "Publish to Instagram @lumicosmetics". */
    summary: string
    /** The consequence in plain words: "Publish to Instagram @lumicosmetics now". */
    title: React.ReactNode
    /** Who will see it, or what happens: "Visible to 12.4K followers". */
    audience?: React.ReactNode
    /** The preview of what will happen (ApprovalPost, ApprovalFacts), in a card. */
    children?: React.ReactNode
    status?: ApprovalStatus
    /** The chosen button while the answer is on its way (`resolving`): it spins. */
    choice?: ApprovalChoice
    /** The yes names the consequence: "Publish 1 post", "Reply to 4 comments". */
    approveLabel: string
    denyLabel: string
    scheduleLabel?: string
    onApprove?: () => void
    /** With it, "Schedule" shows up (and "Pick another time" on an expired request). */
    onSchedule?: (value?: ScheduleValue) => void
    /** The day and time picker: "Schedule" opens a popover and `onSchedule` gets the time. */
    schedulePicker?: Omit<SchedulePickerProps, "onSchedule">
    onDeny?: (reason?: string) => void
    /** A step between the no and the yes: "Review one by one", "Change image". */
    extraAction?: ApprovalExtraAction
    /** With it, declining opens the reason field before answering. */
    reasonPrompt?: string
    reasonPlaceholder?: string
    /** The ⋯ menu "Ask for approval from…": colleagues and the client, by link. */
    delegates?: ApprovalDelegate[]
    onDelegate?: (id: string) => void
    /** Only for low-risk actions, such as replying to comments. */
    dontAskAgain?: ApprovalDontAsk
    onDismiss?: () => void
    /** Goes in the banner and turns the yes into Try again; with `status="error"` and no `error`, the banner says it didn't go through. */
    error?: React.ReactNode
    onRetry?: () => void
    /** Asks for a second yes before `onApprove`, as above a certain amount. */
    confirmation?: RequestConfirmation
    /** What stays in the conversation once approved or declined: the record and the receipt. */
    resolution?: React.ReactNode
    /** What screen readers hear when the request changes, such as "Approved. The post was published." */
    announcement?: string
  }

type StepProps = ActionApprovalProps & {
  onAskReason: () => void
  stepRef: React.RefCallback<HTMLDivElement>
}

function DecisionActions(props: StepProps) {
  const words = useKitText(actionApprovalText)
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
          label={props.scheduleLabel ?? words.schedule}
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
        {failed ? words.retry : props.approveLabel}
      </RequestButton>
      {dialog}
    </RequestActions>
  )
}

function ExpiredActions(props: StepProps) {
  const words = useKitText(actionApprovalText)
  return (
    <RequestActions
      ref={props.stepRef}
      start={
        <RequestButton look="ghost" onClick={props.onDismiss}>
          {words.dismiss}
        </RequestButton>
      }
    >
      {props.onSchedule && (
        <ScheduleAction
          label={words.pickAnotherTime}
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

function useBannerHead({ status, waitingFor }: ActionApprovalProps) {
  const words = useKitText(actionApprovalText)
  const waiting = useKitText(requestFrameText)
  if (status === "waiting") return waitingHead(waitingFor, waiting)
  if (status === "expired")
    return {
      label: words.expired,
      leading: <IconBox icon={IconClock} />,
    }
  return { label: words.needed }
}

/* For everything that leaves the app: the title states the consequence and the yes is never a single key. */
function ActionApproval(props: ActionApprovalProps) {
  const { status = "pending", resolution } = props
  const words = useKitText(actionApprovalText)
  const waiting = useKitText(requestFrameText)
  const head = useBannerHead(props)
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
        reminderAnnouncement(props.waitingFor, props.reminded, waiting)
      }
      {...head}
      summary={props.summary}
      error={props.error || (status === "error" ? words.failed : undefined)}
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
export { ActionApproval, actionApprovalText }
