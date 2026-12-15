"use client"

import {
  type Icon,
  IconClipboardText,
  IconDots,
  IconLink,
  IconQuote,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import {
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu"
import { toast } from "@/components/ui/toast"

import {
  calendarDayDiff,
  type DateInput,
  formatDayTime,
  formatTime,
} from "./chat-format"
import { useHydrated, useMediaQuery } from "./chat-hooks"
import { ChatTime } from "./chat-time"
import { IconAction, type IconActionProps } from "./icon-action"

type MessageSide = "start" | "end"

/* Sem hover (toque), a barra fica sempre à vista e com alvos maiores; `touch` decide à mão. */
function useTouch(forced?: boolean) {
  const hoverless = useMediaQuery("(hover: none)")
  return forced ?? hoverless
}

type TimeOptions = { now?: DateInput; timeZone?: string }

/* Sem `now`, saber se é hoje lê o relógio: a hora espera a hidratação, senão o HTML diverge na virada do dia. */
function useKnowsToday(now?: DateInput) {
  const hydrated = useHydrated()
  return now !== undefined || hydrated
}

function isToday(date: DateInput, { now = Date.now(), timeZone }: TimeOptions) {
  return calendarDayDiff(date, now, timeZone) === 0
}

/* "Hoje, 14:32" no rodapé do menu; outro dia, "qua, 9 dez, 14:32". */
function dayLabel(date: DateInput, options: TimeOptions) {
  return isToday(date, options)
    ? `Hoje, ${formatTime(date, options)}`
    : formatDayTime(date, options)
}

const MessageSideContext = React.createContext<MessageSide>("start")

type MessageActionsProps = React.ComponentProps<"div"> &
  TimeOptions & {
    /** `end` na mensagem da pessoa (à direita, hora primeiro); `start` na do agente (hora no fim). */
    side?: MessageSide
    /** `hover` aparece no hover ou no foco da mensagem; `always` fica à vista, como na última resposta. */
    reveal?: "hover" | "always"
    /** Alvos de 40px e barra sempre à vista. Sem valor, segue o `(hover: none)` do aparelho. */
    touch?: boolean
    time?: DateInput
  }

const touchTargets = cn(
  "data-touch:h-8 data-touch:gap-1",
  "data-touch:[&_[data-slot=icon-action]]:h-8 data-touch:[&_[data-slot=icon-action]]:w-10 data-touch:[&_[data-slot=icon-action]]:rounded-[10px]",
  "data-touch:[&_[data-slot=icon-action]>*]:size-5 data-touch:[&_[data-slot=icon-action]:active]:bg-accent",
  "data-touch:[&_[data-slot=icon-action][data-split=menu]]:w-7 data-touch:[&_[data-slot=icon-action][data-split=menu]>*]:size-3.5",
  "data-touch:[&_[data-slot=version-switcher]_[data-slot=icon-action]]:w-7 data-touch:[&_[data-slot=version-switcher]_[data-slot=icon-action]>*]:size-3.5",
)

/* No toque, com versões numa coluna estreita, a hora sai da barra: ela continua no rodapé do "Mais". */
const crowdedTime =
  "data-touch:has-data-[slot=version-switcher]:@max-[25rem]:[&>time]:hidden"

/* A faixa tem altura fixa embaixo de cada mensagem: aparecer não empurra a conversa. */
function MessageActions({
  side = "start",
  reveal = "hover",
  touch,
  time,
  now,
  timeZone,
  className,
  children,
  ...props
}: MessageActionsProps) {
  const touching = useTouch(touch)
  const hidden = reveal === "hover" && !touching
  const knowsToday = useKnowsToday(now)
  const clock = time !== undefined && knowsToday && (
    <ChatTime
      date={time}
      timeZone={timeZone}
      format={isToday(time, { now, timeZone }) ? "time" : "day-time"}
      className="px-1"
    />
  )
  return (
    <MessageSideContext value={side}>
      <div
        data-slot="message-actions"
        data-clipboard-ignore=""
        data-side={side}
        data-touch={touching || undefined}
        data-reveal={hidden ? "hover" : "always"}
        className={cn(
          "mt-1 flex h-6 min-w-0 items-center gap-0.5 transition-opacity duration-150 reduced-motion:transition-none",
          side === "end" ? "mr-3 justify-end self-end" : "-ml-1",
          hidden &&
            "opacity-0 group-hover/message:opacity-100 group-focus-within/message:opacity-100 focus-within:opacity-100 has-aria-expanded:opacity-100",
          touchTargets,
          crowdedTime,
          className,
        )}
        {...props}
      >
        {side === "end" && clock}
        {children}
        {side === "start" && clock}
      </div>
    </MessageSideContext>
  )
}

type MessageActionProps = Omit<
  IconActionProps,
  | "size"
  | "pressed"
  | "onPressedChange"
  | "pressedStyle"
  | "shortcut"
  | "closeOnPress"
>

/* O IconAction da barra: 24px, dica embaixo e alinhada à borda do lado da barra. */
function MessageAction({
  side = "bottom",
  align,
  ...props
}: MessageActionProps) {
  const barSide = React.useContext(MessageSideContext)
  return (
    <IconAction size="xs" side={side} align={align ?? barSide} {...props} />
  )
}

/* Sem nenhum item, o botão "Mais ações" não aparece: a hora sozinha não faz um menu. */
type MessageMoreMenuProps = TimeOptions & {
  /** Com valor, mostra "Copiar link da mensagem". */
  link?: string
  /** Com valor, mostra "Citar na conversa": o app põe a citação no composer. */
  onQuote?: () => void
  /** Com valor, mostra "Copiar como texto simples". */
  plainText?: string | (() => string)
  /** A hora da mensagem, no rodapé do menu. */
  time?: DateInput
  side?: MessageSide
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Itens a mais, entre os de cópia e o rodapé. */
  children?: React.ReactNode
}

/* A cópia pelo menu confirma num toast: o menu fecha e o botão não tem onde mostrar o check. */
async function copyFromMenu(text: string, done: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast(done)
  } catch {
    toast.error("Não deu para copiar")
  }
}

type MessageMenuCopyItemProps = {
  /** O texto copiado, ou uma função que o lê na hora da escolha. */
  text: string | (() => string)
  icon: Icon
  /** O toast de confirmação, como "Copiado com as fontes". */
  done?: string
  children: React.ReactNode
}

/* Um item de cópia do "Mais", para os extras do app (como "Copiar com fontes"). */
function MessageMenuCopyItem({
  text,
  icon: Glyph,
  done = "Copiado",
  children,
}: MessageMenuCopyItemProps) {
  return (
    <MenuItem
      onSelect={() =>
        copyFromMenu(typeof text === "function" ? text() : text, done)
      }
    >
      <MenuItemIcon>
        <Glyph stroke={1.75} />
      </MenuItemIcon>
      {children}
    </MenuItem>
  )
}

function MessageMoreMenu({
  link,
  onQuote,
  plainText,
  time,
  now,
  timeZone,
  side = "start",
  children,
  ...props
}: MessageMoreMenuProps) {
  const knowsToday = useKnowsToday(now)
  const empty =
    link === undefined && !onQuote && plainText === undefined && !children
  if (empty) return null
  return (
    <Menu {...props}>
      <MenuTrigger
        render={
          <MessageAction
            label="Mais ações"
            tooltip="Mais"
            align={side}
            icon={IconDots}
            className="aria-expanded:bg-accent aria-expanded:text-foreground"
          />
        }
      />
      <MenuContent
        align={side}
        className="min-w-56 border-0 font-medium shadow-popover"
      >
        {link !== undefined && (
          <MessageMenuCopyItem
            text={link}
            icon={IconLink}
            done="Link da mensagem copiado"
          >
            Copiar link da mensagem
          </MessageMenuCopyItem>
        )}
        {onQuote && (
          <MenuItem onSelect={onQuote}>
            <MenuItemIcon>
              <IconQuote stroke={1.75} />
            </MenuItemIcon>
            Citar na conversa
          </MenuItem>
        )}
        {plainText !== undefined && (
          <MessageMenuCopyItem text={plainText} icon={IconClipboardText}>
            Copiar como texto simples
          </MessageMenuCopyItem>
        )}
        {children}
        {time !== undefined && knowsToday && (
          <>
            <MenuSeparator />
            <div
              role="none"
              className="px-2 py-1 text-xs font-normal text-faint-foreground tabular-nums"
            >
              {dayLabel(time, { now, timeZone })}
            </div>
          </>
        )}
      </MenuContent>
    </Menu>
  )
}

export type {
  MessageActionProps,
  MessageActionsProps,
  MessageMenuCopyItemProps,
  MessageMoreMenuProps,
  MessageSide,
}
export { MessageAction, MessageActions, MessageMenuCopyItem, MessageMoreMenu }
