"use client"

import type { Icon } from "@tabler/icons-react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import * as React from "react"

import { IconBox } from "./icon-box"
import { StatusDot } from "./status-dot"

/* `attention` só troca o começo do cabeçalho pelo ponto com halo: o título diz o que falta.
   `raised` é o cartão acima do composer. */
const chatCardVariants = cva(
  "flex min-w-0 flex-col divide-y divide-border-subtle rounded-xl text-sm text-foreground ring-1 ring-border",
  {
    variants: {
      variant: {
        default: "bg-background",
        raised: "bg-surface-raised",
        attention: "bg-surface-raised",
      },
      overflow: {
        hidden: "overflow-hidden",
        visible: "overflow-visible",
      },
    },
    defaultVariants: { variant: "default", overflow: "hidden" },
  },
)

type ChatCardVariant = NonNullable<
  VariantProps<typeof chatCardVariants>["variant"]
>

type AttentionTone = "warning" | "danger"

const ChatCardContext = React.createContext<{
  variant: ChatCardVariant
  attentionTone: AttentionTone
}>({ variant: "default", attentionTone: "warning" })

type ChatCardProps = React.ComponentProps<"div"> & {
  variant?: ChatCardVariant
  /** O tom do ponto do `attention`: âmbar para um pedido, vermelho para um erro. */
  attentionTone?: AttentionTone
  /** `visible` deixa sair o que se ancora no corpo (a barra de uma sugestão); o fundo do conteúdo não pode passar dos cantos. */
  overflow?: "hidden" | "visible"
}

function ChatCard({
  variant = "default",
  attentionTone = "warning",
  overflow = "hidden",
  className,
  ...props
}: ChatCardProps) {
  const context = React.useMemo(
    () => ({ variant, attentionTone }),
    [variant, attentionTone],
  )
  return (
    <ChatCardContext.Provider value={context}>
      <div
        data-slot="chat-card"
        data-variant={variant}
        data-overflow={overflow}
        className={cn(chatCardVariants({ variant, overflow }), className)}
        {...props}
      />
    </ChatCardContext.Provider>
  )
}

type ChatCardHeaderProps = React.ComponentProps<"div"> & {
  /** Ícone à esquerda do título, na cor do texto. */
  icon?: Icon
  /** O começo do cabeçalho quando não é um ícone: relógio, iniciais, avatar do agente. */
  leading?: React.ReactNode
}

function Leading({
  icon,
  leading,
}: Pick<ChatCardHeaderProps, "icon" | "leading">) {
  const { variant, attentionTone } = React.useContext(ChatCardContext)
  if (leading !== undefined) return leading
  if (variant === "attention")
    return <StatusDot tone={attentionTone} halo className="mx-0.5" />
  return icon ? <IconBox icon={icon} tone="foreground" /> : null
}

function ChatCardHeader({
  icon,
  leading,
  className,
  children,
  ...props
}: ChatCardHeaderProps) {
  /* O cabeçalho é moldura: o `clipboardText` da mention-pill o deixa fora do texto copiado. */
  return (
    <div
      data-slot="chat-card-header"
      data-clipboard-ignore=""
      className={cn(
        "flex min-h-10 min-w-0 items-center gap-2 py-1.5 pr-1.5 pl-3",
        className,
      )}
      {...props}
    >
      <Leading icon={icon} leading={leading} />
      {children}
    </div>
  )
}

function ChatCardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-card-title"
      className={cn("min-w-0 truncate font-medium text-foreground", className)}
      {...props}
    />
  )
}

function ChatCardMeta({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-card-meta"
      className={cn(
        "flex min-w-0 shrink-0 items-center gap-1 text-xs whitespace-nowrap text-faint-foreground tabular-nums",
        className,
      )}
      {...props}
    />
  )
}

/* Empurra as ações para a direita, no cabeçalho e no rodapé. */
function ChatCardActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-card-actions"
      className={cn("ml-auto flex shrink-0 items-center gap-1", className)}
      {...props}
    />
  )
}

function ChatCardBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="chat-card-body"
      className={cn("min-w-0 p-3", className)}
      {...props}
    />
  )
}

const footerVariants = cva("flex min-w-0 flex-wrap items-center gap-2", {
  variants: {
    variant: {
      bar: "min-h-9 py-1.5 pr-1.5 pl-3 text-xs text-muted-foreground",
      inline: "mt-3",
    },
  },
  defaultVariants: { variant: "bar" },
})

type ChatCardFooterProps = React.ComponentProps<"div"> & {
  /** `bar` é a faixa com a linha acima; `inline` fica dentro do corpo, sem linha (os botões de um pedido). */
  variant?: "bar" | "inline"
}

function ChatCardFooter({
  variant = "bar",
  className,
  ...props
}: ChatCardFooterProps) {
  return (
    <div
      data-slot="chat-card-footer"
      data-variant={variant}
      className={cn(footerVariants({ variant }), className)}
      {...props}
    />
  )
}

export type {
  AttentionTone,
  ChatCardFooterProps,
  ChatCardHeaderProps,
  ChatCardProps,
  ChatCardVariant,
}
export {
  ChatCard,
  ChatCardActions,
  ChatCardBody,
  ChatCardFooter,
  ChatCardHeader,
  ChatCardMeta,
  ChatCardTitle,
  chatCardVariants,
}
