"use client"

import * as React from "react"

import { type DateInput, formatDuration } from "./chat-format"
import { Duration } from "./chat-time"
import {
  STATUS_WORDS,
  WorkRowDuration,
  WorkRowLines,
  WorkRowNested,
  type WorkRowStatus,
  WorkRowStatusText,
  WorkRowVerb,
} from "./work-row"
import { hasContent } from "./work-row.parts"

/* Os atributos da raiz (id, data-*, aria-*), repassados ao WorkRowRoot. */
type WorkRootAttrs = Omit<React.ComponentProps<"div">, "ref" | "title">

type WorkOpenProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

type WorkOpenMode = "follow" | "reset" | "stay"

type WorkOpenOptions = WorkOpenProps & {
  /** `follow` segue `live` até a pessoa escolher; `reset` volta a seguir a cada troca; `stay` abre com `live` e não recolhe. */
  mode?: WorkOpenMode
}

/* Sem escolha da pessoa, a linha abre com `live`. Quem passa `open` manda. */
function useWorkOpen(
  live: boolean,
  { open, defaultOpen, onOpenChange, mode = "follow" }: WorkOpenOptions = {},
) {
  const [chosen, setChosen] = React.useState(defaultOpen)
  const [wasLive, setWasLive] = React.useState(live)
  if (live !== wasLive) {
    setWasLive(live)
    if (mode === "stay" && !live) setChosen((prev) => prev ?? true)
    else if (mode !== "follow") setChosen(undefined)
  }
  const change = React.useCallback(
    (next: boolean) => {
      setChosen(next)
      onOpenChange?.(next)
    },
    [onOpenChange],
  )
  return [open ?? chosen ?? live, change] as const
}

/* O botão que some não leva o foco junto: `arm` antes da troca, ou `keep` no botão, devolvem o foco à raiz (tabIndex -1). */
function useKeepFocus<T extends HTMLElement>(state: string) {
  const ref = React.useRef<T>(null)
  const armed = React.useRef(false)
  const last = React.useRef(state)
  React.useEffect(() => {
    if (last.current === state) return
    last.current = state
    if (!armed.current) return
    armed.current = false
    ref.current?.focus({ preventScroll: true })
  }, [state])
  const arm = React.useCallback(() => {
    armed.current = true
  }, [])
  /* A limpeza do ref roda antes de o nó sair do DOM: ainda dá para ver se ele tinha o foco. */
  const keep = React.useCallback((node: HTMLElement | null) => {
    if (!node) return undefined
    return () => {
      if (node !== document.activeElement) return
      queueMicrotask(() => ref.current?.focus({ preventScroll: true }))
    }
  }, [])
  return { ref, arm, keep }
}

/* O `title` no formato do WorkRow, "Verbo objeto: palavra"; só as partes de texto entram. */
function workTitle(parts: React.ReactNode[], word?: string, separator = " ") {
  const text = parts
    .filter((part): part is string => typeof part === "string" && part !== "")
    .join(separator)
  return word ? `${text}: ${word}` : text
}

const MIN_SHOWN = 2

type SpentVerbProps = {
  verb: { running: string; done: string }
  running: boolean
  /** Segundos gastos; até 1 s, o verbo fica sem tempo. */
  duration?: number
}

const shown = (duration?: number): duration is number =>
  duration !== undefined && duration >= MIN_SHOWN

/* O tempo dentro do verbo terminado: "Pensou por 4 s", "Trabalhou por 1 min 28 s". */
function SpentVerb({ verb, running, duration }: SpentVerbProps) {
  return (
    <WorkRowVerb>
      {running ? verb.running : verb.done}
      {!running && shown(duration) && (
        <>
          {" por "}
          <Duration seconds={duration} />
        </>
      )}
    </WorkRowVerb>
  )
}

/* O mesmo texto por extenso, para o `title`: "Pensou por 4 segundos". */
function spentTitle({ verb, running, duration }: SpentVerbProps) {
  if (running) return verb.running.replace(/…$/, "")
  return shown(duration)
    ? `${verb.done} por ${formatDuration(duration, { style: "long" })}`
    : verb.done
}

type WorkMetaProps = {
  status: WorkRowStatus
  duration?: number
  startedAt?: DateInput
  now?: DateInput
  /** Troca "falhou" e "interrompido". */
  word?: string
}

/* O fim do cabeçalho: o tempo (corre enquanto a linha corre) e a palavra do estado. */
function WorkMeta({ status, duration, startedAt, now, word }: WorkMetaProps) {
  const running = status === "running"
  const text = word ?? STATUS_WORDS[status]
  return (
    <>
      <WorkRowDuration
        seconds={running ? undefined : duration}
        startedAt={running ? startedAt : undefined}
        now={now}
      />
      {text && (
        <WorkRowStatusText tone={status === "error" ? "danger" : "neutral"}>
          {text}
        </WorkRowStatusText>
      )}
    </>
  )
}

/* O porquê de uma falha, na linha aninhada. */
function WorkReason({ children }: { children: React.ReactNode }) {
  return (
    <WorkRowNested>
      <WorkRowLines>
        <p>{children}</p>
      </WorkRowLines>
    </WorkRowNested>
  )
}

export type {
  SpentVerbProps,
  WorkMetaProps,
  WorkOpenMode,
  WorkOpenOptions,
  WorkOpenProps,
  WorkRootAttrs,
}
export {
  hasContent,
  SpentVerb,
  spentTitle,
  useKeepFocus,
  useWorkOpen,
  WorkMeta,
  WorkReason,
  workTitle,
}
