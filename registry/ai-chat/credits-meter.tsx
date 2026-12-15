"use client"

import { type Icon, IconSend } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Meter,
  MeterIndicator,
  MeterLabel,
  MeterTrack,
  MeterValue,
} from "@/components/ui/meter"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"

import {
  type DateInput,
  formatCount,
  formatDayMonthLong,
  formatNumber,
  formatPercent,
} from "./chat-format"
import { useChange, useControllableState } from "./chat-hooks"
import { textLink } from "./chat-prose"

type CreditUsage = {
  id: string
  /** O nome da linha: "Imagens". */
  label: string
  /** O que o crédito compra, no singular: "imagem" vira "Créditos de imagem". */
  unit: string
  used: number
  total: number
}

type BlockedAction = {
  /** O que a pessoa tentou: "Gerar 4 imagens". */
  label: string
  credits: number
  icon?: Icon
}

type CreditsMeterProps = {
  usage: CreditUsage[]
  /** Sai por extenso na nota: "Renova em 1º de janeiro." */
  renewsOn?: DateInput
  /** A frase do esgotado, com o ponto final, no lugar da genérica: "As imagens acabaram." */
  exhaustedNote?: string
  /** Esgotado: a ação que ficou sem crédito, com o custo, desabilitada acima do aumentar o plano. */
  blockedAction?: BlockedAction
  /** Sem permissão, o pedido vai ao administrador em vez de aumentar o plano. */
  canManageBilling?: boolean
  /** Abaixo disto (em %), o medidor some. */
  threshold?: number
  planHref?: string
  onUpgrade?: () => void
  onRequestUpgrade?: () => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Para onde vai o foco quando o medidor some com ele dentro; sem ele, o controle anterior ao anel. */
  finalFocus?: React.RefObject<HTMLElement | null>
  className?: string
}

const RING = 2 * Math.PI * 6.5

const percentOf = (item: CreditUsage) =>
  item.total > 0 ? Math.min(100, (item.used / item.total) * 100) : 100

const toneOf = (percent: number) =>
  percent >= 95 ? "danger" : percent >= 70 ? "warning" : "normal"

const fills = {
  danger: "bg-status-danger",
  warning: "bg-status-warning",
  normal: "bg-icon",
} as const

function Ring({ percent }: { percent: number }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4">
      <circle
        cx="8"
        cy="8"
        r="6.5"
        fill="none"
        strokeWidth="2.5"
        className="stroke-border"
      />
      <circle
        cx="8"
        cy="8"
        r="6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray={RING}
        strokeDashoffset={RING * (1 - percent / 100)}
        transform="rotate(-90 8 8)"
      />
    </svg>
  )
}

function UsageRow({ item }: { item: CreditUsage }) {
  const percent = percentOf(item)
  return (
    <Meter
      value={item.used}
      max={item.total}
      format={(value) =>
        `${formatNumber(value)} de ${formatNumber(item.total)}`
      }
      className="gap-x-2 gap-y-1.5"
    >
      <MeterLabel className="text-[0.8125rem] font-medium">
        {item.label}
      </MeterLabel>
      <MeterValue className="text-[0.8125rem]" />
      <MeterTrack className="h-1 bg-accent">
        <MeterIndicator className={fills[toneOf(percent)]} />
      </MeterTrack>
    </Meter>
  )
}

type Situation = { exhausted: CreditUsage | undefined; canManage: boolean }

type NoteTexts = { renews: string; exhaustedNote?: string }

function noteFor({ exhausted, canManage }: Situation, texts: NoteTexts) {
  const renews = texts.renews && ` Renova em ${texts.renews}.`
  const own = texts.exhaustedNote?.trim()
  if (!canManage) {
    const lead = exhausted ? own || "Acabou." : "Quase no fim."
    return `${lead} Só quem administra a conta pode aumentar o plano.${renews}`
  }
  if (exhausted)
    return `${own || `Os créditos de ${exhausted.unit} acabaram.`}${renews}`
  return renews.trim()
}

const button = "h-8 w-full text-[0.8125rem]"

/* Desabilitado de verdade (fora do Tab): o foco ao abrir vai para o aumentar o plano. */
function BlockedButton({ action }: { action: BlockedAction }) {
  const Glyph = action.icon
  return (
    <Button variant="raised" disabled className={button}>
      {Glyph && <Glyph aria-hidden="true" stroke={1.75} className="size-3.5" />}
      {action.label} · {formatCount(action.credits, "crédito", "créditos")}
    </Button>
  )
}

function Actions({
  situation,
  blockedAction,
  planHref,
  onUpgrade,
  onRequestUpgrade,
}: Pick<
  CreditsMeterProps,
  "blockedAction" | "planHref" | "onUpgrade" | "onRequestUpgrade"
> & {
  situation: Situation
}) {
  if (!situation.canManage)
    return onRequestUpgrade ? (
      <Button variant="raised" className={button} onClick={onRequestUpgrade}>
        <IconSend aria-hidden="true" stroke={1.75} className="size-3.5" />
        Pedir ao administrador
      </Button>
    ) : null
  if (situation.exhausted)
    return (
      <>
        {blockedAction && <BlockedButton action={blockedAction} />}
        {onUpgrade && (
          <Button className={button} onClick={onUpgrade}>
            Aumentar o plano
          </Button>
        )}
      </>
    )
  return planHref ? (
    <a
      href={planHref}
      className={cn(textLink, "self-start text-[0.8125rem] font-medium")}
    >
      Ver plano
    </a>
  ) : null
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [contenteditable]:not([contenteditable=false i]), [tabindex]:not([tabindex="-1"])'

function controlBefore(trigger: HTMLElement) {
  const controls = [
    ...document.querySelectorAll<HTMLElement>(FOCUSABLE),
  ].filter(
    (element) =>
      element === trigger ||
      (element.getAttribute("tabindex") !== "-1" &&
        element.getClientRects().length > 0),
  )
  return controls[controls.indexOf(trigger) - 1]
}

/* O uso pode cair com o foco no anel ou no popover (o `onUpgrade` aumentou o plano): o foco não cai no `body`. */
function useFocusOnLeave(
  trigger: React.RefObject<HTMLElement | null>,
  popup: React.RefObject<HTMLElement | null>,
  finalFocus?: React.RefObject<HTMLElement | null>,
) {
  const destination = React.useRef(finalFocus)
  const leaving = React.useRef(false)
  React.useEffect(() => {
    destination.current = finalFocus
  })
  React.useLayoutEffect(() => {
    const ring = trigger.current
    leaving.current = false
    return () => {
      leaving.current = true
      const active = document.activeElement
      const inside = ring?.contains(active) || popup.current?.contains(active)
      if (!ring || !inside) return
      ;(destination.current?.current ?? controlBefore(ring))?.focus()
    }
  }, [trigger, popup])
  return leaving
}

type MeterPopoverProps = Omit<
  CreditsMeterProps,
  "threshold" | "open" | "defaultOpen" | "onOpenChange"
> & {
  top: CreditUsage
  open: boolean
  onOpenChange: (open: boolean) => void
}

function MeterPopover({
  usage,
  top,
  renewsOn,
  exhaustedNote,
  blockedAction,
  canManageBilling = true,
  planHref,
  onUpgrade,
  onRequestUpgrade,
  open,
  onOpenChange,
  finalFocus,
  className,
}: MeterPopoverProps) {
  const trigger = React.useRef<HTMLButtonElement>(null)
  const popup = React.useRef<HTMLDivElement>(null)
  const leaving = useFocusOnLeave(trigger, popup, finalFocus)
  const percent = percentOf(top)
  const tone = toneOf(percent)
  const situation = {
    exhausted: usage.find((item) => percentOf(item) >= 100),
    canManage: canManageBilling,
  }
  const note = noteFor(situation, {
    renews: renewsOn ? formatDayMonthLong(renewsOn) : "",
    exhaustedNote,
  })
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        /* O foco que sai ao sumir fecharia de novo: quem avisa o `false` é o CreditsMeter, uma vez só. */
        if (!leaving.current) onOpenChange(next)
      }}
    >
      <PopoverTrigger
        render={
          <Button
            ref={trigger}
            variant="ghost"
            size="icon-xs"
            data-slot="credits-meter"
            data-tone={tone}
            aria-label={`Créditos de ${top.unit}: ${percent >= 100 ? "esgotados" : `${formatPercent(percent, { fractionDigits: 0 })} usados`}`}
            className={cn(
              "rounded-full hover:bg-accent aria-expanded:bg-state-active",
              tone === "danger"
                ? "text-status-danger hover:text-status-danger"
                : "text-status-warning hover:text-status-warning",
              className,
            )}
          />
        }
      >
        <Ring percent={percent} />
      </PopoverTrigger>
      <PopoverContent
        ref={popup}
        side="top"
        align="end"
        className="w-64 gap-2.5 border-0 p-3 text-[0.8125rem] shadow-popover"
      >
        <PopoverTitle className="text-[0.8125rem] leading-5 font-semibold">
          Créditos do plano
        </PopoverTitle>
        {usage.map((item) => (
          <UsageRow key={item.id} item={item} />
        ))}
        {note && (
          <PopoverDescription className="text-xs leading-4 text-muted-foreground">
            {note}
          </PopoverDescription>
        )}
        <Actions
          situation={situation}
          blockedAction={blockedAction}
          planHref={planHref}
          onUpgrade={onUpgrade}
          onRequestUpgrade={onRequestUpgrade}
        />
      </PopoverContent>
    </Popover>
  )
}

/* Some abaixo do limite, e fechado: ao voltar, não reabre sozinho. O anel mostra a cota mais gasta e o popover detalha todas. */
function CreditsMeter({
  usage,
  threshold = 70,
  open,
  defaultOpen = false,
  onOpenChange,
  ...props
}: CreditsMeterProps) {
  const [isOpen, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const top = usage.reduce<CreditUsage | undefined>(
    (best, item) => (!best || percentOf(item) > percentOf(best) ? item : best),
    undefined,
  )
  const visible = top !== undefined && percentOf(top) >= threshold
  useChange(visible, (shown) => {
    if (!shown) setOpen(false)
  })
  if (!top || !visible) return null
  return (
    <MeterPopover
      {...props}
      usage={usage}
      top={top}
      open={isOpen}
      onOpenChange={setOpen}
    />
  )
}

export type { BlockedAction, CreditsMeterProps, CreditUsage }
export { CreditsMeter }
