"use client"

import {
  type Icon,
  IconArrowsShuffle,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconMoodSmile,
  IconRefresh,
  IconTextDecrease,
  IconTextIncrease,
  IconTie,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import {
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuTrigger,
} from "@/components/ui/menu"

import { Spinner } from "./activity-motion"
import { useAnnouncer } from "./announcer"
import { useMergedRef } from "./chat-hooks"
import { IconAction } from "./icon-action"
import { MessageAction } from "./message-actions"

type RetryModifier = {
  value: string
  label: string
  icon: Icon
  /** O que o leitor de tela ouve ao escolher, como "Gerando uma versão mais curta". */
  announcement: string
}

const retryModifiers: RetryModifier[] = [
  {
    value: "shorter",
    label: "Mais curto",
    icon: IconTextDecrease,
    announcement: "Gerando uma versão mais curta",
  },
  {
    value: "longer",
    label: "Mais longo",
    icon: IconTextIncrease,
    announcement: "Gerando uma versão mais longa",
  },
  {
    value: "formal",
    label: "Mais formal",
    icon: IconTie,
    announcement: "Gerando uma versão mais formal",
  },
  {
    value: "casual",
    label: "Mais descontraído",
    icon: IconMoodSmile,
    announcement: "Gerando uma versão mais descontraída",
  },
  {
    value: "different",
    label: "Outra abordagem",
    icon: IconArrowsShuffle,
    announcement: "Gerando outra abordagem",
  },
]

type RetryActionProps = {
  onRetry?: () => void
  /** Tentar de novo com um ajuste: recebe o `value` do item ("shorter", "formal"…). Sem ele, não há a seta dos ajustes. */
  onRetryWith?: (modifier: string) => void
  modifiers?: RetryModifier[]
  /** Bloqueia os dois botões com o motivo no tooltip: "Espere o agente terminar". */
  disabledReason?: string
  menuOpen?: boolean
  defaultMenuOpen?: boolean
  onMenuOpenChange?: (open: boolean) => void
  className?: string
}

/* Os dois segmentos acendem juntos no hover do par; o que está sob o cursor fica mais forte. */
const segment =
  "group-hover/split:not-aria-disabled:bg-accent group-hover/split:not-aria-disabled:text-foreground hover:not-aria-disabled:bg-state-active aria-expanded:bg-accent aria-expanded:text-foreground"

function RetryAction({
  onRetry,
  onRetryWith,
  modifiers = retryModifiers,
  disabledReason,
  menuOpen,
  defaultMenuOpen,
  onMenuOpenChange,
  className,
}: RetryActionProps) {
  const { announce, region } = useAnnouncer("retry-announcer")
  const retryWith = (value: string) => {
    const item = modifiers.find((modifier) => modifier.value === value)
    if (item) announce(item.announcement)
    onRetryWith?.(value)
  }
  return (
    <span
      data-slot="retry-action"
      className={cn("group/split inline-flex items-center", className)}
    >
      <MessageAction
        label="Tentar de novo"
        icon={IconRefresh}
        disabledReason={disabledReason}
        disabled={!onRetry}
        className={cn(onRetryWith && "rounded-r-none", segment)}
        onClick={() => {
          if (!onRetry) return
          announce("Gerando outra versão")
          onRetry()
        }}
      />
      {onRetryWith && (
        <Menu
          open={menuOpen}
          defaultOpen={defaultMenuOpen}
          onOpenChange={onMenuOpenChange}
          onAction={retryWith}
        >
          <MenuTrigger
            disabled={disabledReason !== undefined}
            focusableWhenDisabled
            render={
              <MessageAction
                label="Tentar de novo com ajuste"
                tooltip="Ajustes"
                icon={IconChevronDown}
                disabledReason={disabledReason}
                data-split="menu"
                className={cn("w-4 rounded-l-none", segment)}
                iconClassName="size-3"
              />
            }
          />
          <MenuContent
            align="start"
            className="min-w-56 border-0 font-medium shadow-popover"
          >
            {modifiers.map((item) => (
              <MenuItem key={item.value} value={item.value}>
                <MenuItemIcon>
                  <item.icon stroke={1.75} />
                </MenuItemIcon>
                {item.label}
              </MenuItem>
            ))}
          </MenuContent>
        </Menu>
      )}
      {region}
    </span>
  )
}

type VersionSwitcherProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** A versão à vista, contando de 0. */
  value: number
  count: number
  /** Sem ele, o seletor só mostra a versão: as setas ficam desligadas. */
  onValueChange?: (value: number) => void
  /** Uma versão nova está chegando: o contador gira e as setas param. */
  generating?: boolean
}

const editable =
  "input, textarea, select, [contenteditable]:not([contenteditable=false])"

function isPlainAlt(event: KeyboardEvent) {
  return event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey
}

/* Alt + ← → troca a versão com o foco na mensagem (o `article`); num campo, é andar por palavra.
   Na ponta, a tecla para aqui: no Windows, é Voltar. */
function useAltArrows(node: HTMLElement | null, step: (delta: number) => void) {
  React.useEffect(() => {
    const message = node?.closest("article")
    if (!message) return
    const onKeyDown = (event: KeyboardEvent) => {
      const delta = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
      if (!delta || !isPlainAlt(event) || event.defaultPrevented) return
      if (event.target instanceof Element && event.target.closest(editable))
        return
      event.preventDefault()
      step(delta)
    }
    message.addEventListener("keydown", onKeyDown)
    return () => message.removeEventListener("keydown", onKeyDown)
  }, [node, step])
}

function VersionSwitcher({
  value,
  count,
  onValueChange,
  generating,
  className,
  ref,
  ...props
}: VersionSwitcherProps) {
  const [node, setNode] = React.useState<HTMLSpanElement | null>(null)
  const nodeRef = useMergedRef(setNode, ref)
  const { announce, region } = useAnnouncer("version-announcer")
  const step = React.useCallback(
    (delta: number) => {
      const next = value + delta
      if (!onValueChange || generating || next < 0 || next >= count) return
      onValueChange(next)
      announce(`Mostrando a versão ${next + 1} de ${count}`)
    },
    [value, count, generating, onValueChange, announce],
  )
  useAltArrows(onValueChange ? node : null, step)
  if (count < 2) return null
  const arrow = "size-5 rounded-sm"
  const locked = !onValueChange || generating
  return (
    <span
      ref={nodeRef}
      data-slot="version-switcher"
      className={cn(
        "mr-0.5 inline-flex items-center text-xs text-muted-foreground tabular-nums",
        className,
      )}
      {...props}
    >
      <IconAction
        size="xs"
        side="bottom"
        label="Versão anterior"
        icon={IconChevronLeft}
        disabled={locked || value === 0}
        focusableWhenDisabled
        className={arrow}
        iconClassName="size-3.5"
        onClick={() => {
          step(-1)
        }}
      />
      <span
        aria-hidden="true"
        className="inline-flex min-w-6.5 items-center justify-center gap-0.75"
      >
        {generating && <Spinner className="size-3" />}
        {value + 1}/{count}
      </span>
      <span className="sr-only">
        Versão {value + 1} de {count}
      </span>
      <IconAction
        size="xs"
        side="bottom"
        label="Próxima versão"
        icon={IconChevronRight}
        disabled={locked || value === count - 1}
        focusableWhenDisabled
        className={arrow}
        iconClassName="size-3.5"
        onClick={() => {
          step(1)
        }}
      />
      {region}
    </span>
  )
}

export type { RetryActionProps, RetryModifier, VersionSwitcherProps }
export { RetryAction, retryModifiers, VersionSwitcher }
