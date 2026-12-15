"use client"

import {
  type Icon,
  IconArrowBackUp,
  IconBell,
  IconBellRinging,
  IconCircleCheck,
  IconCircleX,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuTrigger,
} from "@/components/ui/menu"

import { Spinner } from "./activity-motion"
import { useAnnouncer } from "./announcer"
import { type DateInput, formatTime, toDate } from "./chat-format"
import { useControllableState, useHydrated, useMergedRef } from "./chat-hooks"
import { ChatProseLink, textLink } from "./chat-prose"
import { useNow } from "./chat-time"
import { type DetailItem, DetailList } from "./detail-box"
import { IconAction } from "./icon-action"
import type { IconBoxTone } from "./icon-box"
import {
  WorkRowHeader,
  WorkRowIcon,
  WorkRowPanel,
  WorkRowRoot,
  WorkRowTitle,
} from "./work-row"
import { useKeepFocus } from "./work-row.helpers"

/* A linha de recibo e de tarefa: só o cabeçalho trunca, o resto fica inteiro ao lado. */
function ReceiptLine({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="receipt-line"
      className={cn("flex min-h-7 min-w-0 items-center gap-2", className)}
      {...props}
    />
  )
}

function ReceiptMeta({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="receipt-meta"
      className={cn(
        "shrink-0 text-xs leading-5 whitespace-nowrap text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

type ReceiptLinkProps = React.ComponentProps<typeof ChatProseLink>

/* Um link http(s) abre numa aba nova com o ícone, pelo link da prosa. */
function ReceiptLink({ className, ...props }: ReceiptLinkProps) {
  return (
    <ChatProseLink
      data-slot="receipt-link"
      className={cn(
        textLink,
        "inline-flex shrink-0 items-center gap-0.5 text-sm leading-5 whitespace-nowrap transition-[text-decoration-color] reduced-motion:transition-none",
        className,
      )}
      {...props}
    />
  )
}

/* Botão de 24px no fim da linha: desfazer, excluir, reconectar. */
function ReceiptAction({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      variant="ghost"
      size="xs"
      data-slot="receipt-action"
      className={cn("ml-auto px-2 tabular-nums", className)}
      {...props}
    />
  )
}

/* Botão só de texto, 12px: "Tentar de novo"; com `stop`, "Cancelar" e "Parar". */
type ReceiptTextButtonProps = React.ComponentProps<"button"> & {
  /** `stop` fica vermelho e sublinhado no hover: Cancelar, Parar. */
  intent?: "stop" | "plain"
}

function ReceiptTextButton({
  intent = "plain",
  className,
  ...props
}: ReceiptTextButtonProps) {
  return (
    <button
      type="button"
      data-slot="receipt-text-button"
      className={cn(
        "inline-flex h-6 shrink-0 items-center text-xs leading-5 font-normal text-muted-foreground outline-ring transition-colors duration-150 hover:duration-0 focus-visible:outline-2 reduced-motion:transition-none",
        intent === "stop"
          ? "rounded-xs underline-offset-3 hover:text-status-danger-text hover:underline"
          : "rounded-md px-1.5 hover:text-foreground",
        className,
      )}
      {...props}
    />
  )
}

type NotifyChannel = { value: string; label: string }

type NotifyMenuOptions = {
  /** "no app", "no celular", "por e-mail". */
  channels: NotifyChannel[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
}

type NotifyProps = {
  notify?: boolean
  defaultNotify?: boolean
  onNotifyChange?: (notify: boolean) => void
  notifyLabel?: string
  /** Com canais, o sino abre um menu marcável em vez de ligar e desligar. */
  notifyMenu?: NotifyMenuOptions
}

function NotifyMenu({
  menu,
  label,
}: {
  menu: NotifyMenuOptions
  label: string
}) {
  const [chosen, setChosen] = useControllableState({
    value: menu.value,
    defaultValue: menu.defaultValue ?? [],
    onChange: menu.onValueChange,
  })
  const toggle = (channel: string, checked: boolean) =>
    setChosen((current) =>
      checked
        ? [...current, channel]
        : current.filter((value) => value !== channel),
    )
  return (
    <Menu>
      <MenuTrigger
        render={
          <IconAction
            size="xs"
            side="bottom"
            label={label}
            icon={chosen.length > 0 ? IconBellRinging : IconBell}
            iconClassName={cn(
              "size-3.5",
              chosen.length > 0 && "text-foreground",
            )}
            className="aria-expanded:bg-accent"
          />
        }
      />
      <MenuContent align="end" className="min-w-44">
        <MenuGroup>
          <MenuGroupLabel>Me avise</MenuGroupLabel>
          {menu.channels.map((channel) => (
            <MenuCheckboxItem
              key={channel.value}
              value={channel.value}
              checked={chosen.includes(channel.value)}
              onCheckedChange={(checked) => toggle(channel.value, checked)}
            >
              {channel.label}
            </MenuCheckboxItem>
          ))}
        </MenuGroup>
      </MenuContent>
    </Menu>
  )
}

/* O sino da tarefa: sem canais, liga e desliga (aria-pressed); ligado, só o ícone muda, sem fundo. */
function NotifyBell({
  notify,
  defaultNotify = false,
  onNotifyChange,
  notifyLabel = "Me avise quando ficar pronto",
  notifyMenu,
}: NotifyProps) {
  const [on, setOn] = useControllableState({
    value: notify,
    defaultValue: defaultNotify,
    onChange: onNotifyChange,
  })
  if (notifyMenu) return <NotifyMenu menu={notifyMenu} label={notifyLabel} />
  return (
    <IconAction
      size="xs"
      label={notifyLabel}
      icon={on ? IconBellRinging : IconBell}
      pressed={on}
      pressedStyle="icon"
      onPressedChange={setOn}
      iconClassName="size-3.5"
    />
  )
}

/* Os minutos que faltam para desfazer; sem prazo, zero. Sem `now`, o servidor e a hidratação não sabem a hora: `undefined`. */
function useMinutesLeft(until?: DateInput, now?: DateInput) {
  const hydrated = useHydrated()
  const clock = useNow(5000, until !== undefined && now === undefined)
  if (until === undefined) return 0
  if (now === undefined && !hydrated) return undefined
  const reference = now === undefined ? clock : toDate(now).getTime()
  return Math.ceil((toDate(until).getTime() - reference) / 60_000)
}

type ActionReceiptStatus = "done" | "pending" | "failed" | "undone"

const marks: Record<
  Exclude<ActionReceiptStatus, "pending">,
  { icon: Icon; tone: IconBoxTone }
> = {
  done: { icon: IconCircleCheck, tone: "success" },
  failed: { icon: IconCircleX, tone: "danger" },
  undone: { icon: IconArrowBackUp, tone: "inherit" },
}

function ReceiptMark({ status }: { status: ActionReceiptStatus }) {
  if (status === "pending")
    return (
      <WorkRowIcon tone="inherit">
        <Spinner />
      </WorkRowIcon>
    )
  return <WorkRowIcon icon={marks[status].icon} tone={marks[status].tone} />
}

type ActionReceiptProps = Omit<
  React.ComponentProps<"div">,
  "children" | "title"
> & {
  status?: ActionReceiptStatus
  /** O que saiu da Netuno, numa frase: "Publicado no Instagram às 18:02". */
  children: React.ReactNode
  /** O texto do `title` e do anúncio quando a frase não é texto puro. */
  title?: string
  link?: { href: string; label: string }
  /** "Aprovado por você", o motivo da falha, "esperando o Instagram confirmar". */
  meta?: React.ReactNode
  /** Até quando dá para desfazer: o botão conta os minutos e some no fim. */
  undoUntil?: DateInput
  onUndo?: () => void
  /** Quando foi desfeito: vira "Desfeito às 10:15". */
  undoneAt?: DateInput
  now?: DateInput
  /** A ação contrária quando não dá para desfazer: "Excluir post", "Reconectar conta". */
  action?: { label: string; onClick: () => void }
  /** Antes e depois e os IDs da plataforma, abertos pela seta. */
  details?: DetailItem[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Avisa o leitor de tela quando aparece e a cada troca de estado. */
  announce?: boolean
}

function noteOf({
  meta,
  status,
  undoneAt,
}: Pick<ActionReceiptProps, "meta" | "status" | "undoneAt">) {
  if (meta !== undefined) return meta
  if (status === "undone" && undoneAt !== undefined)
    return `Desfeito às ${formatTime(undoneAt)}`
  return undefined
}

type TrailingProps = Pick<ActionReceiptProps, "action"> & {
  undoLeft?: number
  onUndo?: () => void
  keep: React.RefCallback<HTMLElement>
}

/* Os minutos que faltam vão no nome, por extenso; o botão some quando o prazo acaba. */
function Trailing({ undoLeft, onUndo, action, keep }: TrailingProps) {
  if (undoLeft === undefined) return null
  if (undoLeft > 0 && onUndo) {
    const spoken =
      undoLeft === 1 ? "falta 1 minuto" : `faltam ${undoLeft} minutos`
    return (
      <ReceiptAction
        ref={keep}
        aria-label={`Desfazer, ${spoken}`}
        onClick={onUndo}
      >
        Desfazer ({undoLeft} min)
      </ReceiptAction>
    )
  }
  if (!action) return null
  return (
    <ReceiptAction ref={keep} onClick={action.onClick}>
      {action.label}
    </ReceiptAction>
  )
}

/* Nunca apaga. Desfazer roda na hora, sem confirmação: o app troca o recibo para `undone`. */
function ActionReceipt({
  status = "done",
  children,
  title,
  link,
  meta,
  undoUntil,
  onUndo,
  undoneAt,
  now,
  action,
  details,
  open,
  defaultOpen,
  onOpenChange,
  announce = false,
  className,
  ref,
  ...props
}: ActionReceiptProps) {
  const focus = useKeepFocus<HTMLDivElement>(status)
  const rootRef = useMergedRef(focus.ref, ref)
  const undoLeft = useMinutesLeft(
    status === "done" && onUndo ? undoUntil : undefined,
    now,
  )
  const { announce: say, region: announcer } = useAnnouncer()
  const undid = React.useRef(false)
  const text = title ?? (typeof children === "string" ? children : undefined)
  const note = noteOf({ meta, status, undoneAt })
  const spoken = [text, typeof note === "string" ? note : undefined]
    .filter(Boolean)
    .join(", ")
  /* O `status` entra nas dependências: virar `undone` com o mesmo texto também anuncia. */
  React.useEffect(() => {
    if (!announce && !undid.current) return
    undid.current = false
    say(spoken)
  }, [announce, spoken, say, status])
  const undo =
    onUndo &&
    (() => {
      undid.current = true
      focus.arm()
      onUndo()
    })
  const hasDetails = details !== undefined && details.length > 0
  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      data-slot="action-receipt"
      data-status={status}
      className={cn("@container min-w-0 outline-none", className)}
      {...props}
    >
      <WorkRowRoot
        status={status === "failed" ? "error" : "done"}
        tone="strong"
        collapsible={hasDetails}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
      >
        <ReceiptLine>
          <WorkRowHeader>
            <ReceiptMark status={status} />
            <WorkRowTitle title={text}>{children}</WorkRowTitle>
          </WorkRowHeader>
          {link && <ReceiptLink href={link.href}>{link.label}</ReceiptLink>}
          {note && (
            <ReceiptMeta className="hidden @md:inline">{note}</ReceiptMeta>
          )}
          <Trailing
            undoLeft={undoLeft}
            onUndo={undo}
            action={action}
            keep={focus.keep}
          />
        </ReceiptLine>
        {note && status === "failed" && (
          <ReceiptMeta className="block pb-0.5 pl-7 whitespace-normal @md:hidden">
            {note}
          </ReceiptMeta>
        )}
        {hasDetails && (
          <WorkRowPanel>
            <DetailList size="small" items={details} />
          </WorkRowPanel>
        )}
      </WorkRowRoot>
      {announcer}
    </div>
  )
}

export type {
  ActionReceiptProps,
  ActionReceiptStatus,
  NotifyChannel,
  NotifyMenuOptions,
  NotifyProps,
  ReceiptLinkProps,
  ReceiptTextButtonProps,
}
export {
  ActionReceipt,
  NotifyBell,
  ReceiptAction,
  ReceiptLine,
  ReceiptLink,
  ReceiptMeta,
  ReceiptTextButton,
}
