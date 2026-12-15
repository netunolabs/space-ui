"use client"

import {
  IconAlertCircle,
  IconAlertTriangle,
  IconBell,
  IconCircleCheck,
  IconInfoCircle,
  IconTrash,
  IconX,
} from "@tabler/icons-react"
import {
  createToaster,
  Toast,
  ToastAction,
  ToastClose,
  type ToastData,
  ToastDescription,
  ToastRegion,
  type ToastRegionProps,
  ToastTitle,
  type ToastType,
} from "@ui-sdk/react/toast"
import { cn } from "cn"
import * as React from "react"

import { buttonVariants } from "@/components/ui/button"
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useToastShortcut } from "@/components/ui/toast"
import { partClass } from "@/lib/part-class"

import { Spinner } from "./activity-motion"
import type { DateInput } from "./chat-format"
import { useMediaQuery, useOverflow } from "./chat-hooks"
import { textLink } from "./chat-prose"
import { ChatTime } from "./chat-time"
import { CopyAction, IconAction } from "./icon-action"
import { IconBox } from "./icon-box"

const NOTICE_MS = 4000

/* A fila própria dos avisos: o `toast` do kit tem a dele, e cada região mostra só a sua fila. */
const notices = createToaster({ duration: NOTICE_MS })

type NoticesToaster = typeof notices

const createNotices = (duration = NOTICE_MS): NoticesToaster =>
  createToaster({ duration })

type Notice = ToastData<React.ReactNode>

type NoticeType = ToastType

const icons: Record<NoticeType, React.ReactNode> = {
  default: null,
  info: <IconBox icon={IconInfoCircle} />,
  success: <IconBox icon={IconCircleCheck} tone="success" />,
  warning: <IconBox icon={IconAlertTriangle} tone="warning" />,
  error: <IconBox icon={IconAlertCircle} tone="danger" />,
  loading: (
    <IconBox>
      <Spinner />
    </IconBox>
  ),
}

function NoticeIcon({ type }: { type: NoticeType }) {
  if (!icons[type]) return null
  return (
    <span
      data-slot="notice-icon"
      data-type={type}
      className="flex h-5 w-4 shrink-0 items-center justify-center"
    >
      {icons[type]}
    </span>
  )
}

const textAction = cn(
  textLink,
  "text-[13px] leading-[18px] font-medium underline-offset-4",
)

/* A pilha é uma coluna de 8px entre os avisos; entra subindo 8px e apagando em 150ms. */
const card = cn(
  "absolute inset-x-0 flex h-(--toast-height) gap-2.5 overflow-hidden rounded-xl bg-popover py-3 pr-10 pl-4 text-sm leading-5 text-popover-foreground shadow-popover select-none",
  "[--rise:0px] [translate:var(--toast-swipe-x,0px)_calc(var(--y)+var(--rise)+var(--toast-swipe-y,0px))]",
  "group-data-[side=bottom]/notices:bottom-0 group-data-[side=bottom]/notices:[--y:calc(-1*(var(--toast-offset)+var(--toast-index)*0.5rem))] group-data-[side=bottom]/notices:data-starting-style:[--rise:0.5rem]",
  "group-data-[side=top]/notices:top-0 group-data-[side=top]/notices:[--y:calc(var(--toast-offset)+var(--toast-index)*0.5rem)] group-data-[side=top]/notices:data-starting-style:[--rise:-0.5rem]",
  "transition-[translate,opacity,height] duration-150 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:transition-none reduced-motion:transition-[opacity]",
)

function NoticeToast({
  notice,
  onSeeMore,
}: {
  notice: Notice
  onSeeMore?: (notice: Notice) => void
}) {
  const [description, setDescription] = React.useState<HTMLDivElement | null>(
    null,
  )
  const clamped = useOverflow(description, "y")
  const seeMore = clamped && onSeeMore !== undefined
  return (
    <Toast
      className={card}
      render={(partProps, state) => (
        <li {...partProps} inert={state.leaving || undefined} />
      )}
    >
      <NoticeIcon type={notice.type} />
      <div className="min-w-0 flex-1">
        <ToastTitle className="font-medium" />
        <ToastDescription
          ref={setDescription}
          className="mt-0.5 line-clamp-4 text-[13px] leading-[18px] text-muted-foreground"
        />
        {(notice.action || notice.cancel || seeMore) && (
          <div className="mt-1.5 flex flex-wrap gap-x-3.5 gap-y-1">
            {notice.action && <ToastAction className={textAction} />}
            {notice.cancel && (
              <ToastClose
                action={notice.cancel.onCancel}
                className={textAction}
              >
                {notice.cancel.label}
              </ToastClose>
            )}
            {seeMore && (
              <button
                type="button"
                className={textAction}
                onClick={() => onSeeMore(notice)}
              >
                Ver mais
              </button>
            )}
          </div>
        )}
      </div>
      {notice.dismissible !== false && (
        <ToastClose
          aria-label="Fechar aviso"
          className={cn(
            buttonVariants({ variant: "quiet", size: "icon-xs" }),
            "absolute top-2 right-2 rounded-lg",
          )}
        >
          <IconX aria-hidden="true" stroke={1.75} className="size-3.5" />
        </ToastClose>
      )}
    </Toast>
  )
}

type NoticePlacement = "auto" | "bottom-end" | "top-center"

type QuickNoticesProps = Omit<
  ToastRegionProps,
  "children" | "toaster" | "side" | "align" | "expanded"
> & {
  /** A fila que mostra; por padrão, `notices`. */
  toaster?: NoticesToaster
  /** `auto` fica embaixo à direita e, abaixo de 640px, no topo, embaixo da barra de 48px. */
  placement?: NoticePlacement
  /** O "Ver mais" de um aviso cortado em 4 linhas, que abre a central. */
  onSeeMore?: (notice: Notice) => void
}

/* Só para o que acontece fora da conversa; o que é da conversa fica nela. */
function QuickNotices({
  toaster = notices,
  placement = "auto",
  onSeeMore,
  maxVisible = 3,
  shortcut,
  className,
  ...props
}: QuickNoticesProps) {
  const narrow = useMediaQuery("(max-width: 639px)")
  const top = placement === "top-center" || (placement === "auto" && narrow)
  const shared = useToastShortcut(toaster, shortcut)
  return (
    <ToastRegion
      toaster={toaster}
      shortcut={shared.shortcut}
      {...shared.claim}
      side={top ? "top" : "bottom"}
      align={top ? "center" : "end"}
      expanded
      maxVisible={maxVisible}
      aria-label="Avisos"
      pendingAnnouncement="Processando"
      className={partClass(
        cn(
          "group/notices fixed inset-auto m-0 h-[calc(var(--toast-stack-height)+(var(--toast-count)-1)*0.5rem)] w-[356px] max-w-[calc(100vw-2rem)] overflow-visible border-0 bg-transparent p-0",
          top ? "top-14 left-1/2 -translate-x-1/2" : "right-6 bottom-6",
        ),
        className,
      )}
      {...props}
    >
      {(notice) => <NoticeToast notice={notice} onSeeMore={onSeeMore} />}
    </ToastRegion>
  )
}

type NoticeItem = {
  id: string
  type: Exclude<NoticeType, "default" | "loading">
  title: string
  description?: string
  createdAt: DateInput
}

type NoticeRowProps = {
  notice: NoticeItem
  now?: DateInput
  onDismiss?: () => void
}

function NoticeRow({ notice, now, onDismiss }: NoticeRowProps) {
  const text = [notice.title, notice.description].filter(Boolean).join("\n")
  return (
    <li className="group/notice relative flex gap-2.5 rounded-[10px] px-2.5 py-2 hover:bg-accent has-focus-visible:bg-accent">
      <NoticeIcon type={notice.type} />
      <div className="min-w-0 flex-1 text-sm leading-5">
        <p className="text-foreground">{notice.title}</p>
        {notice.description && (
          <p className="text-[13px] leading-[18px] text-muted-foreground">
            {notice.description}
          </p>
        )}
        <ChatTime
          date={notice.createdAt}
          format="relative"
          now={now}
          className="mt-0.5 block leading-4 group-hover/notice:text-muted-foreground"
        />
      </div>
      <div className="absolute top-1.5 right-1.5 flex gap-0.5 opacity-0 group-hover/notice:opacity-100 group-has-focus-visible/notice:opacity-100 [@media(hover:none)]:opacity-100">
        <CopyAction
          size="xs"
          text={text}
          label="Copiar aviso"
          announcement="Aviso copiado"
          className="hover:bg-state-active"
        />
        {onDismiss && (
          <IconAction
            size="xs"
            label="Dispensar aviso"
            icon={IconX}
            data-notice-dismiss=""
            onClick={onDismiss}
            className="hover:bg-state-active"
          />
        )}
      </div>
    </li>
  )
}

type NoticeCenterProps = {
  notices: NoticeItem[]
  /** Relógio do "há 2 min" (story, teste). */
  now?: DateInput
  onDismiss?: (id: string) => void
  onClear?: () => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

type Removal = { index: number; id?: string }

const SEPARATOR = "\u0000"

/* Dispensar leva o foco ao próximo aviso; sem nenhum, ao "Fechar". Só move quando o aviso saiu
   da lista: uma remoção recusada não rouba o foco na próxima mudança. */
function useFocusAfterRemove(ids: string[]) {
  const list = React.useRef<HTMLDivElement>(null)
  const pending = React.useRef<Removal | undefined>(undefined)
  const key = ids.join(SEPARATOR)
  React.useLayoutEffect(() => {
    const removal = pending.current
    pending.current = undefined
    if (!removal || !list.current) return
    const left = key ? key.split(SEPARATOR) : []
    const stayed =
      removal.id === undefined ? left.length > 0 : left.includes(removal.id)
    if (stayed) return
    const targets = list.current.querySelectorAll<HTMLElement>(
      "[data-notice-dismiss]",
    )
    const target =
      targets[Math.min(removal.index, targets.length - 1)] ??
      list.current.querySelector<HTMLElement>("[data-notice-close]")
    target?.focus()
  }, [key])
  const focusAt = (removal: Removal) => {
    pending.current = removal
  }
  return { list, focusAt }
}

/* A central do sino na barra do topo: o histórico dos avisos, mais novo primeiro. */
function NoticeCenter({
  notices: items,
  now,
  onDismiss,
  onClear,
  ...props
}: NoticeCenterProps) {
  const { list, focusAt } = useFocusAfterRemove(
    items.map((notice) => notice.id),
  )
  return (
    <Popover {...props}>
      <PopoverTrigger
        render={
          <IconAction
            label="Avisos"
            icon={IconBell}
            side="bottom"
            className="aria-expanded:bg-accent aria-expanded:text-foreground"
          />
        }
      />
      <PopoverContent
        align="end"
        className="w-96 max-w-[calc(100vw-2rem)] gap-0 overflow-hidden border-0 p-0 shadow-popover"
      >
        <div ref={list} className="flex min-h-0 flex-col">
          <div className="flex h-11 shrink-0 items-center gap-0.5 border-b border-border-subtle pr-2 pl-3.5">
            <PopoverTitle className="flex-1 text-sm leading-5 font-semibold">
              Avisos
            </PopoverTitle>
            {onClear && (
              <IconAction
                label="Limpar tudo"
                icon={IconTrash}
                disabled={items.length === 0}
                onClick={() => {
                  focusAt({ index: 0 })
                  onClear()
                }}
              />
            )}
            <PopoverClose
              render={
                <IconAction label="Fechar" icon={IconX} data-notice-close="" />
              }
            />
          </div>
          {items.length > 0 ? (
            <ul className="max-h-[340px] overflow-y-auto p-1">
              {items.map((notice, index) => (
                <NoticeRow
                  key={notice.id}
                  notice={notice}
                  now={now}
                  onDismiss={
                    onDismiss &&
                    (() => {
                      focusAt({ index, id: notice.id })
                      onDismiss(notice.id)
                    })
                  }
                />
              ))}
            </ul>
          ) : (
            <div className="grid justify-items-center gap-1 px-4 pt-9 pb-10 text-center text-sm text-muted-foreground">
              <IconBell
                aria-hidden="true"
                stroke={1.75}
                className="mb-1 size-5 text-faint-foreground"
              />
              <p>Nenhum aviso ainda</p>
              <p className="text-[13px] leading-[18px] text-faint-foreground">
                O que acontecer fora da conversa aparece aqui.
              </p>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}

export type {
  Notice,
  NoticeCenterProps,
  NoticeItem,
  NoticePlacement,
  NoticesToaster,
  NoticeType,
  QuickNoticesProps,
}
export { createNotices, NoticeCenter, notices, QuickNotices }
