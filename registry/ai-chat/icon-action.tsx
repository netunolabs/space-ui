"use client"

import {
  type Icon,
  IconAlertCircle,
  IconCheck,
  IconCopy,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button, type ButtonProps } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipShortcut,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { useAnnouncer } from "./announcer"

type IconActionSize = "xs" | "sm"

type IconActionPressedStyle = "background" | "icon"

const sizes: Record<IconActionSize, string> = {
  xs: "size-6 rounded-md",
  sm: "size-7 rounded-lg",
}

const pressedStyles: Record<IconActionPressedStyle, string> = {
  background: "aria-pressed:bg-state-active aria-pressed:text-foreground",
  icon: "aria-pressed:text-foreground",
}

type IconActionProps = Omit<
  ButtonProps,
  "children" | "size" | "variant" | "aria-label" | "aria-pressed" | "data-slot"
> & {
  /** O nome do botão: vira o `aria-label` e, sem `tooltip`, o texto do tooltip. */
  label: string
  /** O texto curto do tooltip, quando o nome é mais longo: "Mais" para "Mais ações da mensagem". */
  tooltip?: string
  icon: Icon
  size?: IconActionSize
  /** Atalho mostrado no tooltip, como "mod+c". Não registra a tecla. */
  shortcut?: string
  /** Com valor, o botão alterna e anuncia `aria-pressed`. */
  pressed?: boolean
  onPressedChange?: (pressed: boolean) => void
  /** `icon` não pinta o fundo: só o ícone vai para `--foreground`. */
  pressedStyle?: IconActionPressedStyle
  /** Desliga com `aria-disabled`: o botão fica no Tab e o tooltip diz o motivo como descrição. */
  disabledReason?: string
  /** Em ms, até o tooltip abrir no hover. */
  delay?: number
  strokeWidth?: number
  side?: React.ComponentProps<typeof TooltipContent>["side"]
  align?: React.ComponentProps<typeof TooltipContent>["align"]
  closeOnPress?: boolean
  iconClassName?: string
}

function withToggle(
  onClick: ButtonProps["onClick"],
  pressed?: boolean,
  onPressedChange?: (pressed: boolean) => void,
): ButtonProps["onClick"] {
  if (pressed === undefined || !onPressedChange) return onClick
  return (event, details) => {
    onPressedChange(!pressed)
    return onClick?.(event, details)
  }
}

/* Um tooltip "label" nomeia pelo aria-labelledby, que vence o aria-label: com `tooltip`, o botão aponta para si e o nome fica o `label`. */
function useOwnName(tooltip: string | undefined, id: string | undefined) {
  const own = React.useId()
  if (tooltip === undefined) return {}
  const resolved = id ?? own
  return { id: resolved, "aria-labelledby": resolved }
}

/* O data-slot vem depois do spread: a parte que renderiza o IconAction, como um MenuTrigger, manda o dela pelas props. */
function IconAction({
  label,
  tooltip,
  icon: Glyph,
  size = "sm",
  shortcut,
  pressed,
  onPressedChange,
  pressedStyle = "background",
  disabledReason,
  disabled,
  focusableWhenDisabled,
  delay = 400,
  strokeWidth = 1.75,
  side = "top",
  align,
  closeOnPress,
  iconClassName,
  className,
  onClick,
  ...props
}: IconActionProps) {
  const explained = disabledReason !== undefined
  const named = useOwnName(explained ? undefined : tooltip, props.id)
  return (
    <Tooltip
      delay={delay}
      shortcut={shortcut}
      type={explained ? "description" : "label"}
      closeOnPress={closeOnPress}
    >
      <TooltipTrigger
        render={
          <Button
            variant="quiet"
            size={size === "xs" ? "icon-xs" : "icon-sm"}
            aria-label={label}
            {...named}
            aria-pressed={pressed}
            disabled={explained || disabled}
            focusableWhenDisabled={focusableWhenDisabled}
            hoverableWhenDisabled={explained}
            className={cn(
              pressedStyles[pressedStyle],
              explained && "data-disabled:opacity-100",
              sizes[size],
              className,
            )}
            onClick={withToggle(onClick, pressed, onPressedChange)}
            {...props}
            data-slot="icon-action"
          />
        }
      >
        <Glyph
          aria-hidden="true"
          stroke={strokeWidth}
          className={cn("size-4", explained && "opacity-40", iconClassName)}
        />
      </TooltipTrigger>
      <TooltipContent
        side={side}
        align={align}
        className="px-2 py-1 font-medium"
      >
        {disabledReason ?? tooltip ?? label}
        {shortcut && !explained && <TooltipShortcut />}
      </TooltipContent>
    </Tooltip>
  )
}

type CopyState = "idle" | "copied" | "failed"

type UseCopyOptions = {
  /** O texto copiado, ou uma função que o lê na hora do clique. */
  text: string | (() => string)
  /** O que o leitor de tela ouve depois de copiar, como "Legenda copiada". */
  announcement?: string
  errorAnnouncement?: string
  onCopy?: (text: string) => void
}

const SETTLE_MS = 2000

/* A cópia de qualquer botão: o estado dura 2 s, e `announcer` é a região do useAnnouncer (null dentro do AnnouncerContext). */
function useCopy({
  text,
  announcement = "Copiado",
  errorAnnouncement = "Não deu para copiar",
  onCopy,
}: UseCopyOptions) {
  const [state, setState] = React.useState<CopyState>("idle")
  const { announce, region } = useAnnouncer("copy-announcer")
  const timer = React.useRef<number | undefined>(undefined)
  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const settle = (next: CopyState, spoken: string) => {
    setState(next)
    announce(spoken)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState("idle"), SETTLE_MS)
  }

  const copy = () => {
    void new Promise<string>((resolve) =>
      resolve(typeof text === "function" ? text() : text),
    )
      .then((value) => navigator.clipboard.writeText(value).then(() => value))
      .then(
        (value) => {
          settle("copied", announcement)
          onCopy?.(value)
        },
        () => settle("failed", errorAnnouncement),
      )
  }

  return { copy, state, announcer: region }
}

type CopyActionProps = Omit<
  IconActionProps,
  | "icon"
  | "label"
  | "pressed"
  | "onPressedChange"
  | "onClick"
  | "closeOnPress"
  | "onCopy"
> &
  UseCopyOptions & {
    label?: string
    copiedLabel?: string
    icon?: Icon
  }

/* A falha também se vê: o ícone de alerta e o nome trocam por 2 s, como no sucesso. */
function CopyAction({
  text,
  label = "Copiar",
  tooltip,
  copiedLabel = "Copiado",
  announcement,
  errorAnnouncement = "Não deu para copiar",
  icon = IconCopy,
  onCopy,
  iconClassName,
  ...props
}: CopyActionProps) {
  const { copy, state, announcer } = useCopy({
    text,
    announcement: announcement ?? copiedLabel,
    errorAnnouncement,
    onCopy,
  })
  const look = {
    idle: { name: label, glyph: icon, tone: undefined },
    copied: {
      name: copiedLabel,
      glyph: IconCheck,
      tone: "text-status-success-text",
    },
    failed: {
      name: errorAnnouncement,
      glyph: IconAlertCircle,
      tone: "text-status-danger-text",
    },
  }[state]
  return (
    <>
      <IconAction
        {...props}
        label={look.name}
        tooltip={state === "idle" ? tooltip : undefined}
        icon={look.glyph}
        iconClassName={cn(look.tone, iconClassName)}
        closeOnPress={false}
        data-copy-state={state}
        onClick={copy}
      />
      {announcer}
    </>
  )
}

export type {
  CopyActionProps,
  CopyState,
  IconActionPressedStyle,
  IconActionProps,
  IconActionSize,
  UseCopyOptions,
}
export { CopyAction, IconAction, useCopy }
