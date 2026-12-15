"use client"

import { cn } from "cn"
import * as React from "react"

import type { AgentHue } from "./agent-avatar"
import { useAnnouncer } from "./announcer"
import { ChatCard, ChatCardBody } from "./chat-card"
import { type DateInput, formatCount } from "./chat-format"
import { useChange, useControllableState } from "./chat-hooks"
import {
  Finish,
  ReviewHeader,
  STALE_TEXT,
  StaleNotice,
} from "./copy-review.parts"
import {
  type CopyDecision,
  type CopyDecisions,
  type CopyReviewMode,
  type CopySegment,
  ReviewText,
  resolveCopy,
  suggestionsOf,
} from "./copy-review.text"

type CopyReviewProps = Omit<
  React.ComponentProps<"section">,
  "ref" | "children" | "defaultValue" | "onKeyDown"
> & {
  /** O nome da região: "Revisão da legenda do Kit Natal". */
  label: string
  /** O texto em trechos: o que fica igual é texto; a sugestão traz o que sai, o que entra e o motivo. */
  segments: CopySegment[]
  value?: CopyDecisions
  defaultValue?: CopyDecisions
  onValueChange?: (value: CopyDecisions) => void
  mode?: CopyReviewMode
  defaultMode?: CopyReviewMode
  onModeChange?: (mode: CopyReviewMode) => void
  agentName?: string
  agentHue?: AgentHue
  /** Recebe o texto final. Uma Promise deixa o botão girando até terminar. */
  onApply?: (text: string) => unknown
  /** Quando o texto entrou no post; troca o botão pela confirmação. */
  appliedAt?: DateInput
  /** O post mudou depois da revisão. */
  stale?: boolean
  onReviewAgain?: () => void
}

function tally(ids: string[], decisions: CopyDecisions) {
  const accepted = ids.filter((id) => decisions[id] === "accepted").length
  const rejected = ids.filter((id) => decisions[id] === "rejected").length
  const pending = ids.filter((id) => !decisions[id])
  const done = [
    accepted && formatCount(accepted, "aceita", "aceitas"),
    rejected && formatCount(rejected, "recusada", "recusadas"),
  ].filter(Boolean)
  const head = pending.length
    ? formatCount(pending.length, "sugestão", "sugestões")
    : "Tudo revisado"
  return { pending, head, done: done.join(", ") }
}

const remaining = (count: number) =>
  count
    ? `${count === 1 ? "Falta" : "Faltam"} ${formatCount(count, "sugestão", "sugestões")}.`
    : "Todas as sugestões foram revisadas."

/* A próxima pendente na direção pedida, voltando ao começo (ou ao fim) da lista. */
function nextPending(ids: string[], open: string[], from: number, dir: 1 | -1) {
  const ahead = open.filter((id) =>
    dir > 0 ? ids.indexOf(id) > from : from >= 0 && ids.indexOf(id) < from,
  )
  return dir > 0 ? (ahead[0] ?? open[0]) : (ahead.at(-1) ?? open.at(-1))
}

type ReviewOptions = Pick<
  CopyReviewProps,
  "segments" | "value" | "defaultValue" | "onValueChange"
>

function useReview({
  segments,
  value,
  defaultValue,
  onValueChange,
}: ReviewOptions) {
  const [decisions, setDecisions] = useControllableState<CopyDecisions>({
    value,
    defaultValue: defaultValue ?? {},
    onChange: onValueChange,
  })
  const [active, setActive] = React.useState<string | null>(null)
  const quiet = React.useRef(false)
  const { announce, region } = useAnnouncer("request-announcer")
  const nodes = React.useRef(new Map<string, HTMLSpanElement>())
  const applyRef = React.useRef<HTMLButtonElement>(null)
  const focusNext = React.useRef<string | null>(null)
  const ids = suggestionsOf(segments).map((item) => item.id)
  const counts = tally(ids, decisions)

  React.useEffect(() => {
    const target = focusNext.current
    if (!target) return
    focusNext.current = null
    const node =
      target === "apply" ? applyRef.current : nodes.current.get(target)
    node?.focus()
  })

  const settle = (next: CopyDecisions, from: number) => {
    setDecisions(next)
    const left = ids.filter((id) => !next[id])
    const following = nextPending(ids, left, from, 1) ?? null
    setActive(following)
    focusNext.current = following ?? "apply"
    announce(remaining(left.length))
  }
  const decide = (id: string, decision: CopyDecision) =>
    settle({ ...decisions, [id]: decision }, ids.indexOf(id))
  const decideAll = (decision: CopyDecision) =>
    settle(
      Object.fromEntries(ids.map((id) => [id, decisions[id] ?? decision])),
      ids.length,
    )
  const step = (dir: 1 | -1) => {
    const focused = ids.find(
      (id) => nodes.current.get(id) === document.activeElement,
    )
    const at = ids.indexOf(active ?? focused ?? "")
    const target = nextPending(ids, counts.pending, at, dir)
    if (!target) return
    setActive(target)
    nodes.current.get(target)?.focus()
  }
  const open = (id: string) => {
    if (!quiet.current) setActive(id)
  }
  /* Fecha a barra e devolve o foco à mudança sem que o foco a reabra. */
  const close = () => {
    const node = active ? nodes.current.get(active) : undefined
    setActive(null)
    quiet.current = true
    node?.focus()
    quiet.current = false
  }
  const focusStart = () => {
    const first = counts.pending[0]
    const node = first ? nodes.current.get(first) : applyRef.current
    node?.focus()
  }
  const keys: Record<string, (() => void) | undefined> = {
    escape: active ? close : undefined,
    j: () => step(1),
    k: () => step(-1),
    a: active ? () => decide(active, "accepted") : undefined,
    r: active ? () => decide(active, "rejected") : undefined,
  }
  return {
    ...counts,
    decisions,
    active,
    open,
    decide,
    decideAll,
    focusStart,
    keys,
    nodes,
    applyRef,
    announce,
    region,
  }
}

type StaleOptions = {
  stale: boolean
  review: Pick<ReturnType<typeof useReview>, "announce" | "focusStart">
  root: React.RefObject<HTMLElement | null>
  onReviewAgain?: () => void
}

/* O aviso some com o Revisar de novo: o foco que caiu no body vai para o começo da revisão nova, ou para a região quando nada ali recebe foco. */
function useStaleNotice({ stale, review, root, onReviewAgain }: StaleOptions) {
  const pressed = React.useRef(false)
  useChange(stale, (now) => {
    if (now) review.announce(STALE_TEXT)
    else if (pressed.current && document.activeElement === document.body) {
      review.focusStart()
      if (document.activeElement === document.body)
        root.current?.focus({ preventScroll: true })
    }
    if (!now) pressed.current = false
  })
  return () => {
    pressed.current = true
    onReviewAgain?.()
  }
}

/* As sugestões do Revisor de textos: clique ou foco numa mudança abre Aceitar e Recusar; J, K, A e R no bloco. */
function CopyReview({
  label,
  segments,
  value,
  defaultValue,
  onValueChange,
  mode: modeProp,
  defaultMode = "changes",
  onModeChange,
  agentName = "Revisor de textos",
  agentHue = "aurora",
  onApply,
  appliedAt,
  stale,
  onReviewAgain,
  className,
  ...props
}: CopyReviewProps) {
  const review = useReview({ segments, value, defaultValue, onValueChange })
  const [mode, setMode] = useControllableState({
    value: modeProp,
    defaultValue: defaultMode,
    onChange: onModeChange,
  })
  const [frame, setFrame] = React.useState<HTMLElement | null>(null)
  const root = React.useRef<HTMLElement>(null)
  const reviewAgain = useStaleNotice({
    stale: Boolean(stale),
    review,
    root,
    onReviewAgain,
  })
  const onKeyDown = (event: React.KeyboardEvent) => {
    const typing = (event.target as HTMLElement).matches("input, textarea")
    if (typing || event.metaKey || event.ctrlKey || event.altKey) return
    const run = mode === "changes" && review.keys[event.key.toLowerCase()]
    if (!run) return
    event.preventDefault()
    run()
  }
  return (
    <section
      ref={root}
      tabIndex={-1}
      aria-label={label}
      data-slot="copy-review"
      onKeyDown={onKeyDown}
      className={cn("min-w-0 outline-none", className)}
      {...props}
    >
      <ChatCard ref={setFrame} overflow="visible" className="relative">
        <ReviewHeader
          {...{ agentName, agentHue, mode }}
          head={review.head}
          done={review.done}
          pending={review.pending.length}
          onModeChange={setMode}
          onDecideAll={review.decideAll}
        />
        {stale && <StaleNotice onReviewAgain={reviewAgain} />}
        <ChatCardBody className="text-sm leading-[22px] text-foreground">
          <ReviewText
            {...{ segments, mode, frame }}
            decisions={review.decisions}
            active={review.active}
            nodes={review.nodes}
            onOpen={review.open}
            onDecide={review.decide}
          />
          {review.pending.length === 0 && (
            <Finish
              text={resolveCopy(segments, review.decisions)}
              applyRef={review.applyRef}
              announce={review.announce}
              {...{ onApply, appliedAt }}
            />
          )}
        </ChatCardBody>
      </ChatCard>
      {review.region}
    </section>
  )
}

export type {
  CopyDecision,
  CopyDecisions,
  CopyReviewMode,
  CopySegment,
  CopySuggestion,
} from "./copy-review.text"
export type { CopyReviewProps }
export { CopyReview }
