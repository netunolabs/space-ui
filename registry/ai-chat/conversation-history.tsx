"use client"

import { IconHistory, IconMessagePlus, IconSearch } from "@tabler/icons-react"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  type ListAnnouncement,
} from "@ui-sdk/react/command"
import { cn } from "cn"
import * as React from "react"

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

import {
  calendarDayDiff,
  type DateInput,
  type DateOptions,
  DEFAULT_TIME_ZONE,
  formatCount,
  formatDate,
  formatMonth,
  formatMonthName,
  formatTime,
  formatWeekday,
  isDateOnly,
  isValidDate,
  toDate,
} from "./chat-format"
import { useControllableState, useHydrated } from "./chat-hooks"
import { useNow } from "./chat-time"
import { IconAction } from "./icon-action"
import { StatusDot } from "./status-dot"

type ConversationSummary = {
  id: string
  title: string
  /** Quando a conversa andou pela última vez: decide o grupo e a hora da linha. */
  updatedAt: DateInput
  /** O que a conversa espera da pessoa, como "Aguardando sua aprovação": acende o ponto âmbar. */
  attention?: string
}

type ConversationGroup = {
  label: string
  items: { conversation: ConversationSummary; when: string }[]
}

type GroupOptions = { timeZone?: string }

/* Um domingo qualquer: a distância até ele, módulo 7, dá o dia da semana no fuso. */
const SUNDAY = "1970-01-04"

const yearOf = (date: DateInput, options: DateOptions) =>
  formatMonth(date, options).slice(-4)

function monthLabel(date: DateInput, now: DateInput, options: DateOptions) {
  const label =
    yearOf(date, options) === yearOf(now, options)
      ? formatMonthName(date, options)
      : formatMonth(date, options)
  return label.charAt(0).toUpperCase() + label.slice(1)
}

/* Semana começando no domingo; "Hoje" e "Ontem" valem mesmo quando cruzam a semana. */
function placeOf(date: DateInput, now: DateInput, timeZone: string) {
  const options = { timeZone }
  const ago = calendarDayDiff(now, date, timeZone)
  const weekday = ((calendarDayDiff(now, SUNDAY, timeZone) % 7) + 7) % 7
  const time = isDateOnly(date) ? "" : formatTime(date, options)
  if (ago <= 0) return { label: "Hoje", when: time }
  if (ago === 1) return { label: "Ontem", when: time }
  if (ago <= weekday)
    return { label: "Esta semana", when: formatWeekday(date, "short", options) }
  if (ago <= weekday + 7)
    return { label: "Semana passada", when: formatDate(date, options) }
  return {
    label: monthLabel(date, now, options),
    when: formatDate(date, options),
  }
}

const UNDATED = "Sem data"

const timeOf = (input: DateInput) =>
  isValidDate(input) ? toDate(input).getTime() : Number.NEGATIVE_INFINITY

/* Da mais nova para a mais antiga, em grupos de Hoje a mês; sem data válida, no fim. */
function groupConversations(
  conversations: ConversationSummary[],
  now: DateInput,
  { timeZone = DEFAULT_TIME_ZONE }: GroupOptions = {},
): ConversationGroup[] {
  const sorted = [...conversations].sort(
    (a, b) => timeOf(b.updatedAt) - timeOf(a.updatedAt) || 0,
  )
  const groups = new Map<string, ConversationGroup>()
  for (const conversation of sorted) {
    const { label, when } =
      isValidDate(conversation.updatedAt) && isValidDate(now)
        ? placeOf(conversation.updatedAt, now, timeZone)
        : { label: UNDATED, when: "" }
    const group = groups.get(label) ?? { label, items: [] }
    group.items.push({ conversation, when })
    groups.set(label, group)
  }
  return [...groups.values()]
}

const ROW =
  "flex h-8 w-full min-w-0 items-center gap-2 rounded-lg px-2 text-left whitespace-nowrap outline-none"

const EMPTY_LABEL = "Nenhuma conversa com esse nome"

/* O vazio já se anuncia sozinho quando aparece; aqui só a contagem. */
const announce = (change: ListAnnouncement) =>
  change.type === "results" && change.count > 0
    ? formatCount(change.count, "conversa", "conversas")
    : null

function Separator() {
  return <div className="-mx-1 my-1 h-px shrink-0 bg-border" />
}

type ConversationRowProps = {
  conversation: ConversationSummary
  when: string
  current: boolean
}

function ConversationRow({
  conversation,
  when,
  current,
}: ConversationRowProps) {
  const tipId = React.useId()
  const { id, title, attention } = conversation
  return (
    <CommandItem
      value={id}
      label={title}
      aria-current={current || undefined}
      aria-describedby={attention ? tipId : undefined}
      className={cn(
        ROW,
        "group/row relative cursor-default data-highlighted:bg-accent",
        current && "bg-state-active",
        attention && "data-highlighted:mb-7",
      )}
    >
      <span className="min-w-0 truncate">{title}</span>
      <span
        className={cn(
          "ml-auto shrink-0 text-xs font-normal tabular-nums",
          current
            ? "text-muted-foreground"
            : "text-faint-foreground group-data-highlighted/row:text-muted-foreground",
        )}
      >
        {when}
      </span>
      {attention && (
        <>
          <StatusDot tone="warning" className="ml-0.5" />
          <span
            id={tipId}
            aria-hidden="true"
            className="pointer-events-none absolute top-full right-0 z-10 mt-1 hidden rounded-lg bg-foreground px-2 py-1 text-xs font-medium text-background group-data-highlighted/row:block"
          >
            {attention}
          </span>
        </>
      )}
    </CommandItem>
  )
}

type HistoryPanelProps = {
  conversations: ConversationSummary[]
  currentId?: string
  listLabel: string
  now?: DateInput
  timeZone?: string
  onPick: (id: string) => void
  onNew: () => void
}

function HistoryPanel({
  conversations,
  currentId,
  listLabel,
  now,
  timeZone,
  onPick,
  onNew,
}: HistoryPanelProps) {
  const [query, setQuery] = React.useState("")
  const hydrated = useHydrated()
  const clock = useNow(60_000, now === undefined)
  /* O popover aberto sai no HTML do servidor e os grupos dependem do dia: sem `now`, a lista espera a hidratação. */
  if (now === undefined && !hydrated) return null
  const groups = groupConversations(conversations, now ?? clock, { timeZone })
  return (
    <Command
      query={query}
      onQueryChange={setQuery}
      filter="contains"
      autoHighlight={query.trim() !== ""}
      announcement={announce}
      onAction={onPick}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex h-8 shrink-0 items-center gap-2 rounded-lg px-2">
        <IconSearch aria-hidden="true" className="size-4 shrink-0 text-icon" />
        <CommandInput
          aria-label="Buscar conversas"
          placeholder="Buscar conversas"
          className="min-w-0 flex-1 bg-transparent font-normal outline-none placeholder:text-faint-foreground"
        />
      </div>
      <Separator />
      <CommandEmpty className="px-2 pt-2 pb-2.5 empty:hidden text-[0.8125rem] leading-5 font-normal text-muted-foreground">
        {EMPTY_LABEL}
      </CommandEmpty>
      <CommandList
        aria-label={listLabel}
        className="min-h-0 flex-1 scroll-pb-7 overflow-y-auto [scrollbar-width:thin]"
      >
        {groups.map((group) => (
          <CommandGroup key={group.label}>
            <CommandGroupLabel className="px-2 pt-1.5 pb-1 text-xs text-muted-foreground">
              {group.label}
            </CommandGroupLabel>
            {group.items.map(({ conversation, when }) => (
              <ConversationRow
                key={conversation.id}
                conversation={conversation}
                when={when}
                current={conversation.id === currentId}
              />
            ))}
          </CommandGroup>
        ))}
      </CommandList>
      <Separator />
      <button
        type="button"
        onClick={onNew}
        className={cn(
          ROW,
          "shrink-0 hover:bg-accent focus-visible:inset-ring-2 focus-visible:inset-ring-ring",
        )}
      >
        <IconMessagePlus aria-hidden="true" className="size-4 text-icon" />
        Nova conversa
      </button>
    </Command>
  )
}

type ConversationHistoryProps = {
  conversations: ConversationSummary[]
  /** A conversa aberta agora: fica marcada na lista. */
  currentId?: string
  /** Nomeia a lista para o leitor de tela: "Conversas com Community manager". */
  agentName?: string
  /** O relógio dos grupos; sem ele, a hora do aparelho, revista a cada minuto. */
  now?: DateInput
  timeZone?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  onSelect?: (id: string) => void
  onNewConversation?: () => void
  align?: React.ComponentProps<typeof PopoverContent>["align"]
  alignOffset?: number
  className?: string
}

/* Abre do botão de histórico; escolher uma conversa ou começar outra fecha o menu e devolve o foco. */
function ConversationHistory({
  conversations,
  currentId,
  agentName,
  now,
  timeZone,
  open,
  defaultOpen = false,
  onOpenChange,
  onSelect,
  onNewConversation,
  align = "end",
  alignOffset,
  className,
}: ConversationHistoryProps) {
  const [shown, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  return (
    <Popover open={shown} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <IconAction
            label="Conversas anteriores"
            icon={IconHistory}
            side="bottom"
            className={cn(
              "aria-expanded:bg-accent aria-expanded:text-foreground",
              className,
            )}
          />
        }
      />
      <PopoverContent
        align={align}
        alignOffset={alignOffset}
        aria-label="Conversas anteriores"
        render={<div data-slot="conversation-history" />}
        className="max-h-[min(400px,var(--available-height))] w-80 gap-0 overflow-hidden border-0 p-1 font-medium shadow-popover"
      >
        <HistoryPanel
          conversations={conversations}
          currentId={currentId}
          listLabel={agentName ? `Conversas com ${agentName}` : "Conversas"}
          now={now}
          timeZone={timeZone}
          onPick={(id) => {
            onSelect?.(id)
            setOpen(false)
          }}
          onNew={() => {
            onNewConversation?.()
            setOpen(false)
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

export type { ConversationGroup, ConversationHistoryProps, ConversationSummary }
export { ConversationHistory, groupConversations }
