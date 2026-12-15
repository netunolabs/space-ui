"use client"

import {
  IconAlertCircle,
  IconClock,
  IconWifi,
  IconWifiOff,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { Spinner } from "./activity-motion"
import { useAnnouncer } from "./announcer"
import {
  type DateInput,
  formatCount,
  formatRelative,
  toDate,
} from "./chat-format"
import { useHydrated, useMergedRef, useRetryFocus } from "./chat-hooks"
import { textLink } from "./chat-prose"
import { useNow } from "./chat-time"
import { IconBox } from "./icon-box"

type ConnectionStatus = "online" | "offline" | "reconnecting"

type OfflineBannerProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Online, a faixa fica fechada; ao voltar, mostra "Conectado de novo" por `backDuration`. */
  status: ConnectionStatus
  /** "Reconectando… tentativa 3" no `reconnecting` e no `retrying`; no `offline`, "Ainda sem conexão (tentativa 3)". */
  attempt?: number
  /** Uma tentativa em curso, como depois do "Tentar agora": o ícone gira e o botão fica desligado. */
  retrying?: boolean
  /** Desde quando está sem conexão. Sem ela, conta a partir de quando a faixa viu a queda. */
  offlineSince?: DateInput
  /** Relógio injetado (story, teste). */
  now?: DateInput
  /** O agente segue no servidor: a faixa diz "O agente continua trabalhando." */
  agentWorking?: boolean
  /** Mensagens da fila enviadas ao voltar: "1 mensagem enviada." */
  sentCount?: number
  onRetry?: () => void
  /** Quanto tempo "Conectado de novo" fica antes de a faixa fechar, em ms. */
  backDuration?: number
}

const LATE_MS = 30_000
const QUEUE = "Sua mensagem vai quando a internet voltar."
const OFFLINE = `Sem conexão. ${QUEUE}`
const OFFLINE_SPOKEN = "Sem conexão. O que você mandar fica na fila."

type Phase = "quiet" | "offline" | "back"

/* A primeira renderização conta como vinda de online: montar já sem conexão também avisa. Na
   volta, a frase acompanha o `sentCount` que chega depois. */
function useConnectionPhase(
  online: boolean,
  backDuration: number,
  backText: string,
) {
  const [phase, setPhase] = React.useState<Phase>("quiet")
  const [since, setSince] = React.useState<number>()
  const was = React.useRef(true)
  React.useEffect(() => {
    if (online !== was.current) {
      setPhase(online ? "back" : "offline")
      setSince(online ? undefined : Date.now())
    }
    was.current = online
  }, [online])
  const back = phase === "back"
  React.useEffect(() => {
    if (!back || !Number.isFinite(backDuration)) return
    const timer = window.setTimeout(() => setPhase("quiet"), backDuration)
    return () => window.clearTimeout(timer)
  }, [back, backDuration])
  const spoken = { quiet: "", offline: OFFLINE_SPOKEN, back: backText }[phase]
  return { back, spoken, since }
}

type MessageParts = Pick<
  OfflineBannerProps,
  "status" | "attempt" | "retrying"
> & { away: string; agentWorking: boolean }

function offlineMessage(parts: MessageParts) {
  const { status, attempt, retrying, away, agentWorking } = parts
  const tries = attempt === undefined ? "" : ` tentativa ${attempt}`
  if (retrying) return `Reconectando…${tries}`
  if (status === "reconnecting")
    return [
      tries ? `Reconectando…${tries}.` : "Reconectando…",
      away && `Sem conexão ${away}.`,
      QUEUE,
    ]
      .filter(Boolean)
      .join(" ")
  if (attempt !== undefined)
    return `Ainda sem conexão (tentativa ${attempt}). ${QUEUE}`
  return agentWorking ? `${OFFLINE} O agente continua trabalhando.` : OFFLINE
}

type ClockOptions = {
  online: boolean
  offlineSince?: DateInput
  now?: DateInput
  since?: number
}

/* Há quanto tempo caiu: o ícone fica âmbar em 30 s e o texto diz "há 2 min" a partir de 1 min. */
function useOfflineClock({ online, offlineSince, now, since }: ClockOptions) {
  const hydrated = useHydrated()
  const live = useNow(1000, !online && now === undefined)
  const current = toDate(now ?? live).getTime()
  const start =
    offlineSince === undefined ? since : toDate(offlineSince).getTime()
  if (start === undefined || (now === undefined && !hydrated))
    return { late: false, away: "" }
  const elapsed = current - start
  return {
    late: elapsed >= LATE_MS,
    away: elapsed >= 60_000 ? formatRelative(start, current) : "",
  }
}

const backMessage = (sent: number) =>
  sent
    ? `Conectado de novo. ${formatCount(sent, "mensagem enviada", "mensagens enviadas")}.`
    : "Conectado de novo."

/* O composer segue ligado e manda para a fila. Só a queda e a volta são lidas, pelo
   useAnnouncer, fora da faixa: fechada, ela não é lida de novo. */
function OfflineBanner({
  status,
  attempt,
  retrying = false,
  offlineSince,
  now,
  agentWorking = true,
  sentCount = 0,
  onRetry,
  backDuration = 2000,
  className,
  ref,
  ...props
}: OfflineBannerProps) {
  const online = status === "online"
  const backText = backMessage(sentCount)
  const { back, spoken, since } = useConnectionPhase(
    online,
    backDuration,
    backText,
  )
  const { late, away } = useOfflineClock({ online, offlineSince, now, since })
  const { announce, region } = useAnnouncer()
  React.useEffect(() => {
    if (spoken) announce(spoken)
  }, [spoken, announce])
  const root = React.useRef<HTMLDivElement>(null)
  const rootRef = useMergedRef(root, ref)
  /* O "Tentar agora" com o foco some quando a conexão volta: o foco fica na faixa, não no body. */
  const keepFocus = useRetryFocus(online, { container: root })
  const open = !online || back
  const tone = back ? "success" : late ? "warning" : "default"
  const spinning = retrying && !online
  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      data-slot="offline-banner"
      data-status={status}
      data-open={open || undefined}
      className={cn("outline-none", className)}
      {...props}
    >
      <div
        aria-hidden={!open || undefined}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows] duration-180 ease-out reduced-motion:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="flex min-h-8 items-center gap-2 border-b border-border-subtle bg-surface-recessed py-1 pr-2 pl-4 text-[13px] leading-[18px] text-muted-foreground">
            <IconBox
              icon={spinning ? undefined : online ? IconWifi : IconWifiOff}
              tone={tone}
              className="[&>svg]:size-3.5"
            >
              <Spinner />
            </IconBox>
            <span className="min-w-0 flex-1 py-[3px]">
              {online
                ? backText
                : offlineMessage({
                    status,
                    attempt,
                    retrying,
                    away,
                    agentWorking,
                  })}
            </span>
            {!online && onRetry && (
              <Button
                variant="ghost"
                size="xs"
                disabled={spinning}
                focusableWhenDisabled
                onFocus={keepFocus}
                onClick={onRetry}
                className="h-6 shrink-0 rounded-lg px-2 text-[13px] text-foreground"
              >
                Tentar agora
              </Button>
            )}
          </div>
        </div>
      </div>
      {region}
    </div>
  )
}

type OutboxStatus = "queued" | "failed"

type OutboxMessageProps = React.ComponentProps<"div"> & {
  /** `queued` esmaece o balão a 60% com "Na fila"; `failed` diz "Não enviada" em vermelho. */
  status: OutboxStatus
  onEdit?: () => void
  onRemove?: () => void
  onRetry?: () => void
}

const lineButton = "h-6 rounded-lg px-1.5 text-xs font-normal"

/* O balão da pessoa vem como filho; a linha embaixo diz se ele está na fila ou não foi. */
function OutboxMessage({
  status,
  onEdit,
  onRemove,
  onRetry,
  className,
  children,
  ...props
}: OutboxMessageProps) {
  const queued = status === "queued"
  return (
    <div
      data-slot="outbox-message"
      data-status={status}
      className={cn("grid gap-1", className)}
      {...props}
    >
      <div
        className={cn(
          "transition-opacity duration-150 reduced-motion:transition-none",
          queued && "opacity-60",
        )}
      >
        {children}
      </div>
      {queued ? (
        <p className="flex items-center justify-end gap-1 text-xs leading-4 text-muted-foreground">
          <IconClock aria-hidden="true" stroke={1.75} className="size-3" />
          <span className="mr-1">Na fila</span>
          {onEdit && (
            <Button
              variant="ghost"
              size="xs"
              aria-label="Editar mensagem na fila"
              onClick={onEdit}
              className={lineButton}
            >
              Editar
            </Button>
          )}
          {onRemove && (
            <Button
              variant="ghost"
              size="xs"
              aria-label="Remover mensagem da fila"
              onClick={onRemove}
              className={lineButton}
            >
              Remover
            </Button>
          )}
        </p>
      ) : (
        <p className="flex items-center justify-end gap-1 text-xs leading-4 text-status-danger-text">
          <IconAlertCircle
            aria-hidden="true"
            stroke={1.75}
            className="size-3"
          />
          Não enviada ·
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className={cn(textLink, "text-current decoration-current")}
            >
              Tentar de novo
            </button>
          )}
        </p>
      )}
    </div>
  )
}

export type {
  ConnectionStatus,
  OfflineBannerProps,
  OutboxMessageProps,
  OutboxStatus,
}
export { OfflineBanner, OutboxMessage }
