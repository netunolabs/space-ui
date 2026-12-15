"use client"

import { cn } from "cn"
import type * as React from "react"

import { AgentAvatar, type AgentHue } from "./agent-avatar"
import type { DateInput } from "./chat-format"
import { ChatProse } from "./chat-prose"
import { ChatTime } from "./chat-time"
import { CopyAction } from "./icon-action"
import { LongMessage } from "./long-message"
import { copyCleanText } from "./mention-pill"
import {
  MessageActions,
  type MessageActionsProps,
  MessageMoreMenu,
  type MessageMoreMenuProps,
} from "./message-actions"
import {
  RetryAction,
  type RetryActionProps,
  VersionSwitcher,
  type VersionSwitcherProps,
} from "./message-versions"

type AgentMessageProps = Omit<React.ComponentProps<"article">, "children"> & {
  /** Quem responde: vira o título "Mídia paga disse" para o leitor de tela. */
  agentName: string
  /** O nível desse título na hierarquia da página do app; padrão 4. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  hue?: AgentHue
  /** Mostra avatar, nome e hora acima do texto: quem fala mudou depois de uma delegação. */
  showSpeaker?: boolean
  time?: DateInput
  timeZone?: string
  /** A resposta ainda está chegando: `aria-busy` e a barra reservada, vazia. Outra versão é `dimmed` com `versions.generating`. */
  streaming?: boolean
  /** Esmaecida a 60% (o mínimo que passa no contraste AA): a versão antiga ou o que vem depois de uma edição. */
  dimmed?: boolean
  /** Recolhe em 15 linhas com "Mostrar mais", como uma mensagem longa. */
  collapsible?: boolean
  /** O texto da resposta (markdown já renderizado) e os blocos ricos no meio dele. */
  children: React.ReactNode
  /** As fontes, entre o texto e a barra. */
  sources?: React.ReactNode
  /** A barra de ações, como `<AgentMessageActions />`. Sem ela, nada fica reservado (dentro de um turno). */
  actions?: React.ReactNode
}

type HeadingTag = `h${NonNullable<AgentMessageProps["headingLevel"]>}`

/* A hora fica fora do título: o leitor de tela ouve só "Revisor de textos disse". */
function Speaker({
  agentName,
  heading: Heading,
  hue,
  time,
  timeZone,
}: Pick<AgentMessageProps, "agentName" | "hue" | "time" | "timeZone"> & {
  heading: HeadingTag
}) {
  return (
    <div
      data-clipboard-ignore=""
      className="mb-1 flex items-center gap-1.5 text-[13px] leading-5"
    >
      <AgentAvatar hue={hue} size={14} />
      <Heading className="font-medium text-foreground">
        {agentName}
        <span className="sr-only"> disse</span>
      </Heading>
      {time !== undefined && <ChatTime date={time} timeZone={timeZone} />}
    </div>
  )
}

/* O que o copyCleanText (mention-pill) deixa fora do texto puro, mais os ícones; a menção já virou texto. */
const IGNORED =
  "[data-clipboard-ignore], .sr-only, [hidden], button, [role=toolbar], svg"

/* O link, o negrito e o código em volta de uma seleção que cabe dentro deles, como na cópia nativa. */
const INLINE = "a, strong, b, em, i, code, s, del"

function selectionHtml(range: Range) {
  let html: Node = range.cloneContents()
  const common = range.commonAncestorContainer
  let parent = common instanceof Element ? common : common.parentElement
  while (parent?.matches(INLINE)) {
    const wrap = parent.cloneNode(false)
    wrap.appendChild(html)
    html = wrap
    parent = parent.parentElement
  }
  const box = document.createElement("div")
  box.append(html)
  for (const mention of box.querySelectorAll("[data-mention]"))
    mention.replaceWith(mention.getAttribute("data-mention") ?? "")
  for (const node of box.querySelectorAll(IGNORED)) node.remove()
  return box.innerHTML
}

/* O copyCleanText grava só o texto puro: sem o HTML ao lado, colar num editor rico perderia links, negrito e listas. */
function copyAnswer(event: React.ClipboardEvent<HTMLElement>) {
  copyCleanText(event)
  const selection = document.getSelection()
  if (!event.defaultPrevented || !selection?.rangeCount) return
  event.clipboardData.setData(
    "text/html",
    selectionHtml(selection.getRangeAt(0)),
  )
}

/* Sem balão: a resposta lê como um documento, e os blocos ricos ocupam a largura da coluna. */
function AgentMessage({
  agentName,
  headingLevel = 4,
  hue,
  showSpeaker,
  time,
  timeZone,
  streaming,
  dimmed,
  collapsible,
  children,
  sources,
  actions,
  className,
  onCopy,
  ...props
}: AgentMessageProps) {
  const Heading: HeadingTag = `h${headingLevel}`
  const prose = (
    <ChatProse
      className={cn(
        "transition-opacity duration-150 *:data-slot:my-3 reduced-motion:transition-none",
        dimmed && "opacity-60",
      )}
    >
      {children}
    </ChatProse>
  )
  return (
    <article
      data-slot="agent-message"
      data-streaming={streaming || undefined}
      aria-busy={streaming || undefined}
      className={cn("group/message @container min-w-0 px-2", className)}
      onCopy={(event) => {
        copyAnswer(event)
        onCopy?.(event)
      }}
      {...props}
    >
      {showSpeaker ? (
        <Speaker
          agentName={agentName}
          heading={Heading}
          hue={hue}
          time={time}
          timeZone={timeZone}
        />
      ) : (
        <Heading className="sr-only">{agentName} disse</Heading>
      )}
      {collapsible ? (
        <LongMessage bodyClassName="leading-[22px]">{prose}</LongMessage>
      ) : (
        prose
      )}
      {sources && <div className="mt-1.5 -ml-1">{sources}</div>}
      {actions &&
        (streaming ? <div aria-hidden="true" className="mt-1 h-6" /> : actions)}
    </article>
  )
}

type AgentMessageActionsProps = Omit<MessageActionsProps, "side" | "children"> &
  Pick<MessageMoreMenuProps, "link" | "onQuote" | "plainText"> &
  Pick<RetryActionProps, "onRetry" | "onRetryWith"> & {
    /** O que o "Copiar" leva. */
    text: string | (() => string)
    /** Bloqueia o "Tentar de novo" com o motivo: "Espere o agente terminar". */
    retryDisabledReason?: string
    /** Com duas versões ou mais, o seletor ‹ 2/3 › abre a barra. */
    versions?: Pick<
      VersionSwitcherProps,
      "value" | "count" | "onValueChange" | "generating"
    >
    /** A avaliação (gostei e não gostei), entre o tentar de novo e o "Mais". */
    feedback?: React.ReactNode
    /** Itens a mais no "Mais", como `<MessageMenuCopyItem>` com "Copiar com fontes". */
    moreItems?: React.ReactNode
  }

/* A ordem do agente: versões, copiar, tentar de novo, avaliação, mais e a hora no fim. */
function AgentMessageActions({
  text,
  onRetry,
  onRetryWith,
  retryDisabledReason,
  versions,
  feedback,
  moreItems,
  link,
  onQuote,
  plainText,
  time,
  now,
  timeZone,
  ...props
}: AgentMessageActionsProps) {
  const retries = onRetry || onRetryWith || retryDisabledReason !== undefined
  return (
    <MessageActions
      side="start"
      time={time}
      now={now}
      timeZone={timeZone}
      {...props}
    >
      {versions && <VersionSwitcher {...versions} />}
      <CopyAction size="xs" side="bottom" text={text} />
      {retries && (
        <RetryAction
          onRetry={onRetry}
          onRetryWith={onRetryWith}
          disabledReason={retryDisabledReason}
        />
      )}
      {feedback}
      <MessageMoreMenu
        link={link}
        onQuote={onQuote}
        plainText={plainText}
        time={time}
        now={now}
        timeZone={timeZone}
      >
        {moreItems}
      </MessageMoreMenu>
    </MessageActions>
  )
}

export type { AgentMessageActionsProps, AgentMessageProps }
export { AgentMessage, AgentMessageActions }
