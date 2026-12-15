"use client"

import { cn } from "cn"
import * as React from "react"

import { Spinner } from "./activity-motion"
import { useChatScreenJump } from "./chat-screen"
import {
  type InitialScroll,
  type ScrollPosition,
  type ScrollToBottomOptions,
  useConversationScroll,
} from "./conversation-column.scroll"
import { IconBox } from "./icon-box"
import { ScrollToBottom } from "./scroll-to-bottom"

type ConversationColumnApi = {
  /** Volta ao fim e prende de novo; foca o log, a não ser com `{ focus: false }`. */
  scrollToBottom: (options?: ScrollToBottomOptions) => void
}

const viewportClass = cn(
  "@container relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain outline-none [overflow-anchor:none] focus-visible:inset-ring-2 focus-visible:inset-ring-ring",
  "[scrollbar-color:transparent_transparent] [scrollbar-gutter:stable_both-edges] [scrollbar-width:thin] pointer-coarse:[scrollbar-width:none]",
  "data-scrolling:[scrollbar-color:color-mix(in_oklab,var(--foreground)_20%,transparent)_transparent] data-scrolling:hover:[scrollbar-color:color-mix(in_oklab,var(--foreground)_40%,transparent)_transparent]",
)

type ConversationColumnProps = Omit<
  React.ComponentProps<"div">,
  "children" | "ref"
> & {
  /** O nome do log para o leitor de tela: "Conversa com Mídia paga". */
  label: string
  /** Cada linha é filha direta da lista: o pouso, a âncora e a contagem de novas olham só os filhos diretos. */
  children?: React.ReactNode
  /** Pousa ao montar, ou quando chega a primeira linha antes de um gesto. `anchor` põe o divisor "Novas" a 16px do topo. */
  initialScroll?: InitialScroll
  /** O agente está escrevendo: a seta do botão de ir para o fim brilha. */
  working?: boolean
  /** A contagem do botão. Sem ela, conta as linhas que chegaram com a conversa solta. */
  newCount?: number
  /** Reserva a linha do topo onde o carregamento aparece, para ele não empurrar a conversa. */
  hasOlder?: boolean
  loadingOlder?: boolean
  /** Chamado perto do topo, a até max(600px, 3 alturas da vista), enquanto houver mais antigas. */
  onLoadOlder?: () => void
  /** O que o leitor de tela ouve enquanto as mais antigas carregam. */
  olderLabel?: string
  onPinnedChange?: (pinned: boolean) => void
  /** A pessoa parou de rolar ou voltou ao fim (botão, End, Alt+End); a rolagem programática não chama. Guarde a posição para voltar a ela. */
  onScrollSettle?: (position: ScrollPosition) => void
  apiRef?: React.Ref<ConversationColumnApi>
  viewportClassName?: string
  listClassName?: string
}

/* Dentro da `ChatScreen`, o Alt+End da tela chama a mesma volta ao fim do botão. */
function ConversationColumn({
  label,
  children,
  initialScroll = "end",
  working = false,
  newCount,
  hasOlder = false,
  loadingOlder = false,
  onLoadOlder,
  olderLabel = "Carregando mensagens anteriores",
  onPinnedChange,
  onScrollSettle,
  apiRef,
  viewportClassName,
  listClassName,
  className,
  ...props
}: ConversationColumnProps) {
  const { viewportRef, listRef, pinned, unseen, scrollToBottom, onKeyDown } =
    useConversationScroll({
      initialScroll,
      hasOlder,
      loadingOlder,
      onLoadOlder,
      onPinnedChange,
      onScrollSettle,
    })
  React.useImperativeHandle(apiRef, () => ({ scrollToBottom }), [
    scrollToBottom,
  ])
  useChatScreenJump(scrollToBottom)
  return (
    <div
      data-slot="conversation-column"
      data-pinned={pinned || undefined}
      className={cn("relative flex min-h-0 flex-1 flex-col", className)}
      {...props}
    >
      <div
        ref={viewportRef}
        role="log"
        aria-live="off"
        aria-label={label}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: o log rola pelo teclado (Page Up/Down, Home/End), como pede o axe
        tabIndex={0}
        data-slot="conversation-viewport"
        className={cn(viewportClass, viewportClassName)}
        onKeyDown={onKeyDown}
      >
        <div
          ref={listRef}
          data-slot="conversation-list"
          className={cn(
            "mx-auto flex w-full max-w-190 min-w-0 flex-col gap-2 p-4 [--chat-breakout:min(1000px,calc(100cqw_-_2rem))] in-data-mobile:p-3",
            listClassName,
          )}
        >
          {(hasOlder || loadingOlder) && (
            <div
              role="status"
              data-older=""
              className="flex h-7 shrink-0 items-center justify-center text-muted-foreground"
            >
              {loadingOlder && (
                <>
                  <IconBox tone="inherit">
                    <Spinner />
                  </IconBox>
                  <span className="sr-only">{olderLabel}</span>
                </>
              )}
            </div>
          )}
          {children}
        </div>
      </div>
      <ScrollToBottom
        visible={!pinned}
        working={working}
        newCount={newCount ?? unseen}
        onClick={() => scrollToBottom()}
      />
    </div>
  )
}

export type {
  ConversationColumnApi,
  ConversationColumnProps,
  InitialScroll,
  ScrollPosition,
  ScrollToBottomOptions,
}
export { ConversationColumn }
