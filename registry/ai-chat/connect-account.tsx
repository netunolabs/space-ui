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
  /** A cor da marca no ícone de 20px, o único lugar do chat onde ela aparece. */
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
  /** "Conectar Meta Ads", "Reconectar", "Dar permissão", "Usar esta conta". */
  actionLabel: string
  actionIcon?: Icon
  /** A ação vira um link para uma aba nova, como no pop-up bloqueado. */
  actionHref?: string
  /** Desliga a ação, mas a deixa no Tab; o título ou a descrição dizem o que falta. */
  actionDisabled?: boolean
  onAction?: () => void
  /** "Agora não" por padrão; `null` tira o botão. */
  dismissLabel?: string | null
  onDismiss?: () => void
  /** O que aparece enquanto a plataforma responde: "Aguardando o Facebook…". */
  waitingLabel?: string
  /** A conta ligada, na linha que fica depois de conectar. */
  account?: string
  /** A linha de quem seguiu sem conectar. */
  dismissedLabel?: React.ReactNode
  /** O que o leitor de tela ouve ao conectar. */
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

/* A linha que fica no lugar do cartão: recebe o foco para o leitor saber o que aconteceu. */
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
            // biome-ignore lint/a11y/useAnchorContent: o Button põe o rótulo dentro do <a>
            <a href={actionHref} target="_blank" rel="noreferrer" />
          ) : undefined
        }
      >
        {actionLabel}
        {actionHref && <span className="sr-only"> (abre numa aba nova)</span>}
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

/* Cada troca de estado é anunciada; depois da janela da plataforma, o foco volta ao cartão ou à linha. */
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

/* Pede acesso a uma plataforma; conectada ou dispensada, vira uma linha e o foco vai para ela. */
function ConnectAccount({
  platform,
  status = "idle",
  title,
  description,
  dismissLabel = "Agora não",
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
  const connectedText = `${platform.name} conectado`
  const skippedText = `Seguindo sem o ${platform.name}`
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
