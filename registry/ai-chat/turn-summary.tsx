"use client"

import { IconHistory } from "@tabler/icons-react"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { Spinner } from "./activity-motion"
import { useAnnouncer } from "./announcer"
import type { DateInput } from "./chat-format"
import { useChange } from "./chat-hooks"
import { DetailError, DetailSkeleton } from "./detail-box"
import {
  WorkRowDuration,
  WorkRowHeader,
  WorkRowNested,
  WorkRowPanel,
  WorkRowRoot,
  WorkRowTitle,
} from "./work-row"
import {
  hasContent,
  SpentVerb,
  spentTitle,
  useKeepFocus,
  useWorkOpen,
  type WorkOpenProps,
  type WorkRootAttrs,
} from "./work-row.helpers"

type TurnDetail = "idle" | "loading" | "error" | "ready"

type TurnSummaryProps = Omit<WorkRootAttrs, "onLoad"> &
  WorkOpenProps & {
    status?: "running" | "done"
    /** Segundos do turno terminado; sem ele, a linha diz só "Trabalhou". */
    duration?: number
    /** Início do turno em andamento: o tempo corre na tinta do objeto. */
    startedAt?: DateInput
    now?: DateInput
    /** O detalhe sob demanda: `idle` até abrir, então `loading` e `ready` ou `error`. */
    detail?: TurnDetail
    /** Pede o detalhe ainda `idle`: ao abrir e depois de 80 ms de hover. */
    onLoad?: () => void
    /** "Tentar de novo" depois de uma falha; sem ele, chama `onLoad`. */
    onRetry?: () => void
    /** Com valor, "Carregar atividade anterior" fica no topo. Uma Promise deixa o botão ocupado. */
    onLoadOlder?: () => unknown
    /** Os resumos e as linhas do turno. */
    children?: React.ReactNode
  }

const PRELOAD_MS = 80

const VERB = { running: "Trabalhando", done: "Trabalhou" }

const LOADING_LABEL = "Carregando os detalhes"

const focusRing =
  "rounded-lg outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring"

/* Pré-carrega com o mouse parado 80 ms sobre o cabeçalho, como no hover de um link. */
function usePreload(load: () => void) {
  const timer = React.useRef<number | undefined>(undefined)
  const latest = React.useRef(load)
  React.useEffect(() => {
    latest.current = load
  })
  React.useEffect(() => () => window.clearTimeout(timer.current), [])
  return {
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType !== "mouse") return
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => latest.current(), PRELOAD_MS)
    },
    onPointerLeave: () => window.clearTimeout(timer.current),
  }
}

/* O nó que recebe o foco e o que o devolve quando some: o esqueleto, o "Tentar de novo" e a lista. */
function useFocusTarget(detail: TurnDetail) {
  const { ref, keep } = useKeepFocus<HTMLElement>(detail)
  const target = React.useCallback(
    (node: HTMLElement | null) => {
      ref.current = node
      const release = keep(node)
      return () => {
        release?.()
        if (ref.current === node) ref.current = null
      }
    },
    [ref, keep],
  )
  return { target, keep }
}

/* Só com a linha aberta: o pré-carregamento do hover fica mudo, e o erro já é um alerta. */
function useDetailAnnouncer(detail: TurnDetail, open: boolean) {
  const { announce, region } = useAnnouncer("turn-summary-announcer")
  useChange(detail, (next, previous) => {
    if (!open) return
    if (next === "loading" && previous === "idle") announce(LOADING_LABEL)
    if (next === "ready" && previous === "loading")
      announce("Detalhes carregados")
  })
  return region
}

type OlderProps = {
  onLoad: () => unknown
  keep: React.RefCallback<HTMLElement>
}

function Older({ onLoad, keep }: OlderProps) {
  return (
    <div className="flex">
      <Button
        ref={keep}
        variant="ghost"
        size="xs"
        className="font-normal text-muted-foreground hover:bg-transparent hover:text-foreground"
        pendingAnnouncement="Buscando a atividade anterior"
        onClick={() => onLoad()}
      >
        <IconHistory
          data-show="idle"
          aria-hidden="true"
          stroke={1.75}
          className="size-3.5"
        />
        <span data-show="pending">
          <Spinner className="size-3.5" />
        </span>
        Carregar atividade anterior
      </Button>
    </div>
  )
}

/* Recolhe o trabalho de um turno numa linha discreta, sem ícone, para a resposta ficar sozinha. */
function TurnSummary({
  status = "done",
  duration,
  startedAt,
  now,
  detail = "ready",
  onLoad,
  onRetry,
  onLoadOlder,
  open,
  defaultOpen,
  onOpenChange,
  children,
  ...props
}: TurnSummaryProps) {
  const running = status === "running"
  const spent = { verb: VERB, running, duration }
  const lazy = detail !== "ready" || onLoad !== undefined
  const expandable = lazy || hasContent(children)
  const [isOpen, setOpen] = useWorkOpen(false, {
    open,
    defaultOpen,
    onOpenChange,
  })
  const load = () => {
    if (detail === "idle") onLoad?.()
  }
  const loadOnOpen = React.useEffectEvent(load)
  React.useEffect(() => {
    if (isOpen) loadOnOpen()
  }, [isOpen])
  const preload = usePreload(load)
  const focus = useFocusTarget(detail)
  const announcer = useDetailAnnouncer(detail, expandable && isOpen)
  return (
    <WorkRowRoot
      status={status}
      collapsible={expandable}
      open={expandable ? isOpen : undefined}
      onOpenChange={setOpen}
      {...props}
    >
      <WorkRowHeader {...(lazy ? preload : {})}>
        <WorkRowTitle title={spentTitle(spent)}>
          <SpentVerb {...spent} />
        </WorkRowTitle>
        {running && <WorkRowDuration startedAt={startedAt} now={now} strong />}
      </WorkRowHeader>
      {expandable && (
        <WorkRowPanel>
          {detail === "error" && (
            <DetailError retryRef={focus.target} onRetry={onRetry ?? onLoad} />
          )}
          {(detail === "idle" || detail === "loading") && (
            <DetailSkeleton
              ref={focus.target}
              tabIndex={-1}
              label={LOADING_LABEL}
              className="outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-ring"
            />
          )}
          {detail === "ready" && (
            <WorkRowNested
              ref={focus.target}
              tabIndex={-1}
              className={`grid gap-2 ${focusRing}`}
            >
              {onLoadOlder && <Older onLoad={onLoadOlder} keep={focus.keep} />}
              {children}
            </WorkRowNested>
          )}
        </WorkRowPanel>
      )}
      {announcer}
    </WorkRowRoot>
  )
}

export type { TurnDetail, TurnSummaryProps }
export { TurnSummary }
