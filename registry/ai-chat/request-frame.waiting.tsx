"use client"

import * as React from "react"

import { ChatCardFooter } from "./chat-card"
import type { DateInput } from "./chat-format"
import { ChatTime } from "./chat-time"
import { PersonAvatar } from "./person-avatar"
import { RequestButton } from "./request-frame"

type RequestWaiting = {
  /** Quem vai aprovar, nas iniciais do cabeçalho. */
  name: string
  /** Como o cabeçalho chama: "Ana", "o cliente". Por padrão, o primeiro nome. */
  shortName?: string
  sentAt: DateInput
  /** Agora, para o "enviado há 2 h"; sem ele, o texto anda a cada minuto. */
  now?: DateInput
}

type RequestWaitingProps = {
  /** Quem decide, com `status="waiting"`: "Aguardando Carla · enviado agora". Sem ele, o cabeçalho diz "Aguardando aprovação". */
  waitingFor?: RequestWaiting
  onRemind?: () => void
  reminded?: boolean
  onCancelRequest?: () => void
}

const shortNameOf = (waiting?: RequestWaiting) =>
  waiting?.shortName?.trim() || waiting?.name.trim().split(/\s+/)[0]

function waitingHead(waiting?: RequestWaiting) {
  if (!waiting) return { label: "Aguardando aprovação" }
  const who = shortNameOf(waiting)
  return {
    label: who ? `Aguardando ${who}` : "Aguardando aprovação",
    meta: (
      <>
        enviado{" "}
        <ChatTime
          date={waiting.sentAt}
          format="relative"
          now={waiting.now}
          className="text-sm text-muted-foreground"
        />
      </>
    ),
    leading: waiting.name.trim() ? (
      <PersonAvatar name={waiting.name} size={16} />
    ) : undefined,
  }
}

function reminderAnnouncement(
  waiting: RequestWaiting | undefined,
  reminded: boolean | undefined,
) {
  if (!reminded) return undefined
  const who = shortNameOf(waiting)
  return who ? `Lembrete enviado para ${who}.` : "Lembrete enviado."
}

type WaitingActionsProps = {
  reminded?: boolean
  onRemind?: () => void
  onCancelRequest?: () => void
  ref?: React.Ref<HTMLDivElement>
}

function WaitingActions({
  reminded,
  onRemind,
  onCancelRequest,
  ref,
}: WaitingActionsProps) {
  return (
    <ChatCardFooter ref={ref} variant="inline">
      <RequestButton look="ghost" disabled={reminded} onClick={onRemind}>
        {reminded ? "Lembrete enviado" : "Lembrar"}
      </RequestButton>
      <RequestButton look="ghost" onClick={onCancelRequest}>
        Cancelar pedido
      </RequestButton>
    </ChatCardFooter>
  )
}

const BANNER = "[data-slot=request-banner]"
const TOGGLE = "[data-slot=request-banner-toggle]"

/* Pedir a outra pessoa ou cancelar o pedido troca os botões com o foco num deles, ou no ⋯ aberto: ele vai ao cabeçalho, que diz a etapa nova. */
function useStepFocus() {
  const moved = React.useRef(false)
  return React.useCallback((node: HTMLDivElement | null) => {
    if (!node) return
    if (moved.current) {
      moved.current = false
      node.closest(BANNER)?.querySelector<HTMLElement>(TOGGLE)?.focus()
    }
    return () => {
      const inside = node.contains(document.activeElement)
      if (!inside && !node.querySelector("[aria-expanded=true]")) return
      moved.current = true
      queueMicrotask(() => {
        moved.current = false
      })
    }
  }, [])
}

export type { RequestWaiting, RequestWaitingProps, WaitingActionsProps }
export { reminderAnnouncement, useStepFocus, WaitingActions, waitingHead }
