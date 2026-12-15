"use client"

import {
  IconAlertCircle,
  IconArrowRight,
  IconThumbDown,
  IconThumbDownFilled,
  IconThumbUp,
  IconThumbUpFilled,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

import { Spinner } from "./activity-motion"
import { useAnnouncer } from "./announcer"
import { useControllableState } from "./chat-hooks"
import { textLink } from "./chat-prose"
import { Chip } from "./chip"
import { IconAction } from "./icon-action"
import { IconBox } from "./icon-box"

type FeedbackRating = "up" | "down"

type FeedbackReason = {
  value: string
  label: string
  /** Escolhido, mostra o link para o guia da marca. */
  brandGuide?: boolean
}

type FeedbackSubmission = { reasons: string[]; comment: string }

type FeedbackPhase = "closed" | "open" | "sending" | "failed" | "sent"

const feedbackReasons: FeedbackReason[] = [
  { value: "brand-tone", label: "Tom errado para a marca", brandGuide: true },
  { value: "wrong-info", label: "Informação errada" },
  { value: "ignored-request", label: "Não seguiu o pedido" },
  { value: "outdated", label: "Dados desatualizados" },
  { value: "too-long", label: "Muito longo" },
  { value: "other", label: "Outro" },
]

type FocusTarget = "chip" | "thumb" | "undo" | "retry" | null

type FeedbackContextValue = {
  id: string
  rating: FeedbackRating | null
  phase: FeedbackPhase
  /** O último envio falhou: o aviso fica, também durante a nova tentativa. */
  failed: boolean
  picked: string[]
  comment: string
  reasons: FeedbackReason[]
  brandGuideHref?: string
  rate: (rating: FeedbackRating) => void
  toggleReason: (value: string) => void
  setComment: (comment: string) => void
  submit: () => void
  close: () => void
  undo: () => void
}

const FeedbackContext = React.createContext<FeedbackContextValue | null>(null)

function useFeedback() {
  const context = React.useContext(FeedbackContext)
  if (!context)
    throw new Error(
      "FeedbackThumbs e FeedbackPanel vão dentro de ResponseFeedback",
    )
  return context
}

/* O foco segue a ação depois do render; depois de um envio, só vai ao "Desfazer" ou ao "Tentar de novo" se ficou perdido. */
function useFocusAfterRender(id: string) {
  const next = React.useRef<FocusTarget>(null)
  React.useEffect(() => {
    const target = next.current
    next.current = null
    if (!target) return
    const active = document.activeElement
    const settled = target === "retry" || target === "undo"
    if (settled && active && active !== document.body) return
    const element =
      target === "chip"
        ? document.getElementById(`${id}-panel`)?.querySelector("button")
        : document.getElementById(`${id}-${target}`)
    element?.focus()
  })
  return next
}

type PanelFlowOptions = {
  onSubmit?: (feedback: FeedbackSubmission) => unknown
  focusNext: React.RefObject<FocusTarget>
  say: (message: string) => void
}

/* Um envio por vez: Cmd+Enter, o clique e o "Tentar de novo" esperam o anterior. Fechar ou
   trocar a avaliação invalida a resposta de um envio que ainda corre. */
function usePanelFlow({ onSubmit, focusNext, say }: PanelFlowOptions) {
  const [phase, setPhase] = React.useState<FeedbackPhase>("closed")
  const [failed, setFailed] = React.useState(false)
  const [picked, setPicked] = React.useState<string[]>([])
  const [comment, setComment] = React.useState("")
  const attempt = React.useRef(0)
  const busy = React.useRef(false)

  /* Com `keep`, fecha sem perder os motivos nem o aviso de falha. */
  const reset = React.useCallback((next: FeedbackPhase, keep = false) => {
    attempt.current += 1
    busy.current = false
    setPhase(next)
    if (keep) return
    setFailed(false)
    setPicked([])
    setComment("")
  }, [])
  const finish = (ok: boolean, mine: number) => {
    if (attempt.current !== mine) return
    busy.current = false
    setPhase(ok ? "sent" : "failed")
    setFailed(!ok)
    focusNext.current = ok ? "undo" : "retry"
    say(ok ? "Feedback enviado" : "Não deu para enviar o feedback")
  }
  const submit = () => {
    if (busy.current) return
    busy.current = true
    const mine = attempt.current
    setPhase("sending")
    say("Enviando o feedback")
    /* Um onSubmit que lança erro na hora vira falha, e não deixa o painel enviando para sempre. */
    new Promise((resolve) =>
      resolve(onSubmit?.({ reasons: picked, comment: comment.trim() })),
    ).then(
      () => finish(true, mine),
      () => finish(false, mine),
    )
  }
  return {
    phase,
    failed,
    picked,
    setPicked,
    comment,
    setComment,
    reset,
    submit,
  }
}

type ResponseFeedbackProps = {
  value?: FeedbackRating | null
  defaultValue?: FeedbackRating | null
  onValueChange?: (rating: FeedbackRating | null) => void
  /** Os motivos do "Não gostei". Uma Promise rejeitada mostra "Não deu para enviar". */
  onSubmit?: (feedback: FeedbackSubmission) => unknown
  onUndo?: () => void
  reasons?: FeedbackReason[]
  /** O link "Atualizar o guia da marca", quando um motivo de marca é escolhido. */
  brandGuideHref?: string
  children: React.ReactNode
}

/* O estado da avaliação. `FeedbackThumbs` vai na barra de ações e `FeedbackPanel` abaixo da
   mensagem: no DOM eles ficam longe, por isso se ligam por contexto. */
function ResponseFeedback({
  value,
  defaultValue = null,
  onValueChange,
  onSubmit,
  onUndo,
  reasons = feedbackReasons,
  brandGuideHref,
  children,
}: ResponseFeedbackProps) {
  const id = React.useId()
  const [rating, setRating] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  })
  const { announce: say, region } = useAnnouncer("feedback-announcer")
  const focusNext = useFocusAfterRender(id)
  const flow = usePanelFlow({ onSubmit, focusNext, say })
  const { reset } = flow
  const down = rating === "down"
  React.useEffect(() => {
    if (!down && flow.phase !== "closed") reset("closed")
  }, [down, flow.phase, reset])

  const context: FeedbackContextValue = {
    id,
    rating,
    phase: down ? flow.phase : "closed",
    failed: flow.failed,
    picked: flow.picked,
    comment: flow.comment,
    reasons,
    brandGuideHref,
    setComment: flow.setComment,
    submit: flow.submit,
    rate: (next) => {
      const on = rating !== next
      setRating(on ? next : null)
      reset(on && next === "down" ? "open" : "closed")
      if (on && next === "down") focusNext.current = "chip"
      say(
        on
          ? `Marcada como ${next === "up" ? "útil" : "não útil"}`
          : "Avaliação removida",
      )
    },
    toggleReason: (reason) =>
      flow.setPicked((current) =>
        current.includes(reason)
          ? current.filter((item) => item !== reason)
          : [...current, reason],
      ),
    close: () => {
      reset("closed", true)
      focusNext.current = "thumb"
    },
    undo: () => {
      setRating(null)
      reset("closed")
      onUndo?.()
      focusNext.current = "thumb"
      say("Feedback desfeito")
    },
  }

  return (
    <FeedbackContext.Provider value={context}>
      {children}
      {region}
    </FeedbackContext.Provider>
  )
}

const thumbs = [
  { value: "up", label: "Gostei", icon: IconThumbUp, on: IconThumbUpFilled },
  {
    value: "down",
    label: "Não gostei",
    icon: IconThumbDown,
    on: IconThumbDownFilled,
  },
] as const

/* Marcado, o polegar fica cheio na cor do texto, sem fundo: a cor não é o único sinal. */
function FeedbackThumbs() {
  const { id, rating, rate } = useFeedback()
  return thumbs.map(({ value, label, icon, on }) => (
    <IconAction
      key={value}
      id={value === "down" ? `${id}-thumb` : undefined}
      size="xs"
      side="bottom"
      label={label}
      icon={rating === value ? on : icon}
      pressed={rating === value}
      pressedStyle="icon"
      data-feedback={value}
      onClick={() => rate(value)}
    />
  ))
}

/* O link de texto no tom da frase (cinza ou vermelho): o sublinhado segue a cor do texto. */
const textButton = cn(
  textLink,
  "font-medium text-current decoration-current/35 aria-disabled:cursor-progress aria-disabled:opacity-50",
)

/* O painel fica dentro da mensagem: os botões têm 28px, menores que os 32px dos pedidos. */
const footButton = "px-2 text-sm has-[>svg]:px-2"

function SentNote({ className }: { className?: string }) {
  const { id, undo } = useFeedback()
  return (
    <p
      data-slot="feedback-sent"
      className={cn(
        "mt-0.5 flex items-center gap-1 text-xs leading-4 text-muted-foreground",
        className,
      )}
    >
      Feedback enviado ·{" "}
      <button
        id={`${id}-undo`}
        type="button"
        className={textButton}
        onClick={undo}
      >
        Desfazer
      </button>
    </p>
  )
}

function FailedNote() {
  const { id, phase, submit } = useFeedback()
  return (
    <p className="mr-auto flex items-center gap-1 text-xs leading-4 text-status-danger-text">
      <IconAlertCircle aria-hidden="true" stroke={1.75} className="size-3" />
      Não deu para enviar ·{" "}
      <button
        id={`${id}-retry`}
        type="button"
        aria-disabled={phase === "sending" || undefined}
        className={textButton}
        onClick={submit}
      >
        Tentar de novo
      </button>
    </p>
  )
}

type FeedbackPanelProps = Omit<React.ComponentProps<"section">, "children">

/* Abre embaixo da mensagem, não num modal. Esc fecha e mantém o "Não gostei"; Cmd+Enter envia. */
function FeedbackPanel({ className, onKeyDown, ...props }: FeedbackPanelProps) {
  const feedback = useFeedback()
  const { id, phase, picked, reasons, brandGuideHref } = feedback
  if (phase === "sent") return <SentNote className={className} />
  if (phase === "closed") return null
  const sending = phase === "sending"
  const brand =
    brandGuideHref &&
    reasons.some((reason) => reason.brandGuide && picked.includes(reason.value))
  return (
    <section
      id={`${id}-panel`}
      aria-label="Por que esta resposta não ajudou?"
      data-slot="feedback-panel"
      data-phase={phase}
      className={cn("mt-2 rounded-xl border border-border p-3", className)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        if (event.key === "Escape") feedback.close()
        else if (event.key === "Enter" && (event.metaKey || event.ctrlKey))
          feedback.submit()
        else return
        event.preventDefault()
      }}
      {...props}
    >
      <p className="mb-2 text-sm leading-5 font-medium">O que não funcionou?</p>
      <div className="flex flex-wrap gap-1.5">
        {reasons.map((reason) => (
          <Chip
            key={reason.value}
            pressed={picked.includes(reason.value)}
            onPressedChange={() => feedback.toggleReason(reason.value)}
          >
            {reason.label}
          </Chip>
        ))}
      </div>
      {brand && (
        <a
          href={brandGuideHref}
          className={cn(
            textLink,
            "mt-2.5 inline-flex items-center gap-1 text-[13px] font-medium",
          )}
        >
          <IconBox icon={IconArrowRight} className="[&>svg]:size-3.5" />
          Atualizar o guia da marca
        </a>
      )}
      <Textarea
        rows={2}
        aria-label="Conte mais, se quiser"
        placeholder="Conte mais, se quiser"
        value={feedback.comment}
        onValueChange={feedback.setComment}
        className="mt-2.5 min-h-0 resize-none px-2.5 py-[7px] text-sm leading-5 placeholder:text-faint-foreground md:text-sm"
      />
      <div className="mt-2.5 flex flex-wrap items-center justify-end gap-1.5">
        {feedback.failed && <FailedNote />}
        <Button
          variant="quiet"
          size="compact"
          className={footButton}
          onClick={feedback.close}
        >
          Cancelar
        </Button>
        <Button
          variant="raised"
          size="compact"
          disabled={sending}
          focusableWhenDisabled
          aria-busy={sending || undefined}
          data-feedback="send"
          className={footButton}
          onClick={() => feedback.submit()}
        >
          {sending && <Spinner className="size-3.5" />}
          Enviar
        </Button>
      </div>
    </section>
  )
}

export type {
  FeedbackPanelProps,
  FeedbackPhase,
  FeedbackRating,
  FeedbackReason,
  FeedbackSubmission,
  ResponseFeedbackProps,
}
export { FeedbackPanel, FeedbackThumbs, feedbackReasons, ResponseFeedback }
