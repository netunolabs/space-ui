"use client"

import {
  type Icon,
  IconCircleCheck,
  IconPlugConnected,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { useAnnouncer } from "./announcer"
import { ChatCard, ChatCardBody } from "./chat-card"
import { useChange } from "./chat-hooks"
import { RequestButton } from "./request-frame"
import {
  WorkRowHeader,
  WorkRowIcon,
  WorkRowRoot,
  WorkRowTitle,
} from "./work-row"

type ConnectBrand = "meta" | "instagram"

type ConnectPlatform = {
  name: string
  icon: Icon
  /** The brand color in the 20px icon, the only place in the chat where it shows. */
  brand?: ConnectBrand
}

const brandTones: Record<ConnectBrand, string> = {
  meta: "text-brand-meta",
  instagram: "text-brand-instagram",
}

type ConnectAccountStatus = "idle" | "connecting" | "connected" | "dismissed"

type ConnectAccountProps = Omit<React.ComponentProps<"div">, "title"> & {
  platform: ConnectPlatform
  status?: ConnectAccountStatus
  title: React.ReactNode
  description?: React.ReactNode
  /** "Connect Meta Ads", "Reconnect", "Grant permission", "Use this account". */
  actionLabel: string
  actionIcon?: Icon
  /** The action becomes a link to a new tab, as with a blocked pop-up. */
  actionHref?: string
  /** Turns the action off but keeps it in the Tab order; the title or description says what is missing. */
  actionDisabled?: boolean
  onAction?: () => void
  /** "Not now" by default; `null` removes the button. */
  dismissLabel?: string | null
  onDismiss?: () => void
  /** What shows while the platform responds: "Waiting for Facebook…". */
  waitingLabel?: string
  /** The linked account, in the row that stays after connecting. */
  account?: string
  /** The row for someone who went on without connecting. */
  dismissedLabel?: React.ReactNode
  /** What the screen reader hears on connecting. */
  announcement?: string
}

function PlatformIcon({ platform }: { platform: ConnectPlatform }) {
  const Glyph = platform.icon
  return (
    <Glyph
      aria-hidden="true"
      stroke={1.75}
      className={cn(
        "size-5 shrink-0",
        platform.brand ? brandTones[platform.brand] : "text-icon",
      )}
    />
  )
}

type ResultRowProps = {
  ref: React.Ref<HTMLDivElement>
  icon: Icon
  tone: "success" | "inherit"
  children: React.ReactNode
  title: string
}

/* The row that takes the card's place: it gets focus so the screen reader knows what happened. */
function ResultRow({ ref, icon, tone, children, title }: ResultRowProps) {
  return (
    <div ref={ref} tabIndex={-1} className="outline-none">
      <WorkRowRoot
        status="done"
        tone={tone === "success" ? "strong" : "finished"}
      >
        <WorkRowHeader>
          <WorkRowIcon icon={icon} tone={tone} />
          <WorkRowTitle title={title}>{children}</WorkRowTitle>
        </WorkRowHeader>
      </WorkRowRoot>
    </div>
  )
}

type ActionsProps = Pick<
  ConnectAccountProps,
  | "actionLabel"
  | "actionIcon"
  | "actionHref"
  | "actionDisabled"
  | "onAction"
  | "dismissLabel"
  | "onDismiss"
  | "waitingLabel"
> & { busy: boolean }

function Actions({
  actionLabel,
  actionIcon,
  actionHref,
  actionDisabled,
  onAction,
  dismissLabel,
  onDismiss,
  waitingLabel,
  busy,
}: ActionsProps) {
  return (
    <div className="mt-3 ml-7.5 flex flex-wrap items-center gap-2">
      <RequestButton
        look="primary"
        icon={actionIcon}
        busy={busy}
        disabled={actionDisabled}
        onClick={onAction}
        render={
          actionHref ? (
            // biome-ignore lint/a11y/useAnchorContent: Button puts the label inside the <a>
            <a href={actionHref} target="_blank" rel="noreferrer" />
          ) : undefined
        }
      >
        {actionLabel}
        {actionHref && <span className="sr-only"> (opens in a new tab)</span>}
      </RequestButton>
      {dismissLabel && (
        <RequestButton look="ghost" disabled={busy} onClick={onDismiss}>
          {dismissLabel}
        </RequestButton>
      )}
      {busy && waitingLabel && (
        <span className="text-[13px] text-muted-foreground">
          {waitingLabel}
        </span>
      )}
    </div>
  )
}

type OutcomeOptions = {
  status: ConnectAccountStatus
  announce: (text: string) => void
  messages: Partial<Record<ConnectAccountStatus, string>>
}

/* Every state change is announced; after the platform window, focus returns to the card or the row. */
function useOutcome({ status, announce, messages }: OutcomeOptions) {
  const target = React.useRef<HTMLDivElement>(null)
  useChange(status, (next, from) => {
    const message = messages[next]
    if (message) announce(message)
    const settled = next === "connected" || next === "dismissed"
    if (from === "connecting" || settled) target.current?.focus()
  })
  return target
}

/* Asks for access to a platform; once connected or dismissed, it becomes a row and focus goes to it. */
function ConnectAccount({
  platform,
  status = "idle",
  title,
  description,
  dismissLabel = "Not now",
  account,
  dismissedLabel,
  announcement,
  actionLabel,
  actionIcon,
  actionHref,
  actionDisabled,
  onAction,
  onDismiss,
  waitingLabel,
  className,
  children,
  ...props
}: ConnectAccountProps) {
  const { announce, region } = useAnnouncer("request-announcer")
  const busy = status === "connecting"
  const connectedText = `${platform.name} connected`
  const skippedText = `Continuing without ${platform.name}`
  const target = useOutcome({
    status,
    announce,
    messages: {
      connecting: waitingLabel,
      connected: announcement ?? `${connectedText}.`,
      dismissed: `${skippedText}.`,
    },
  })
  return (
    <div
      data-slot="connect-account"
      data-status={status}
      className={cn("min-w-0", className)}
      {...props}
    >
      {status === "connected" && (
        <ResultRow
          ref={target}
          icon={IconCircleCheck}
          tone="success"
          title={account ? `${connectedText} · ${account}` : connectedText}
        >
          {connectedText}
          {account && (
            <span className="text-muted-foreground"> · {account}</span>
          )}
        </ResultRow>
      )}
      {status === "dismissed" && (
        <ResultRow
          ref={target}
          icon={IconPlugConnected}
          tone="inherit"
          title={
            typeof dismissedLabel === "string" ? dismissedLabel : skippedText
          }
        >
          {dismissedLabel ?? skippedText}
        </ResultRow>
      )}
      {(status === "idle" || busy) && (
        <ChatCard ref={target} tabIndex={-1} className="outline-none">
          <ChatCardBody aria-busy={busy || undefined}>
            <div className="flex items-start gap-2.5">
              <PlatformIcon platform={platform} />
              <div className="min-w-0">
                <p className="font-medium text-foreground">{title}</p>
                {description && (
                  <p className="mt-0.5 text-[13px] leading-[18px] text-muted-foreground">
                    {description}
                  </p>
                )}
              </div>
            </div>
            {children}
            <Actions
              {...{
                actionLabel,
                actionIcon,
                actionHref,
                actionDisabled,
                onAction,
              }}
              {...{ dismissLabel, onDismiss, waitingLabel, busy }}
            />
          </ChatCardBody>
        </ChatCard>
      )}
      {region}
    </div>
  )
}

export type {
  ConnectAccountBannerProps,
  ConnectAccountOption,
  ConnectAccountPickerProps,
  ConnectAccountTokenProps,
  ConnectPermission,
} from "./connect-account.parts"
export {
  ConnectAccountBanner,
  ConnectAccountPermissions,
  ConnectAccountPicker,
  ConnectAccountToken,
} from "./connect-account.parts"
export type {
  ConnectAccountProps,
  ConnectAccountStatus,
  ConnectBrand,
  ConnectPlatform,
}
export { ConnectAccount }
