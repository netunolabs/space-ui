"use client"

import { IconChevronRight } from "@tabler/icons-react"
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible"
import {
  HoverCard,
  HoverCardContent,
  type HoverCardOpenChangeReason,
  HoverCardTrigger,
} from "@ui-sdk/react/hover-card"
import { cn } from "cn"
import * as React from "react"

import { useAnnouncer } from "./announcer"
import { safeHref } from "./chat-format"
import { useControllableState, useMergedRef } from "./chat-hooks"
import {
  type CitationKind,
  type CitationSource,
  describeSource,
  footnote,
  type OpenSourceHandler,
  SourceCard,
  SourceRow,
} from "./citations.parts"
import { clipboardText } from "./mention-pill"

type CitationsContextValue = {
  id: string
  sources: CitationSource[]
  pinned: number | null
  setPinned: (number: number | null) => void
  onOpenSource?: OpenSourceHandler
  announce: (message: string) => void
}

const CitationsContext = React.createContext<CitationsContextValue | null>(null)

function useCitations() {
  const context = React.useContext(CitationsContext)
  if (!context)
    throw new Error("CitationMarker e CitationList vão dentro de Citations")
  return context
}

type CitationsProps = {
  sources: CitationSource[]
  /** O número da fonte com o cartão fixado, contando de 1. */
  pinned?: number | null
  defaultPinned?: number | null
  onPinnedChange?: (number: number | null) => void
  onOpenSource?: OpenSourceHandler
  children: React.ReactNode
}

/* As fontes de uma resposta: os marcadores no texto e a lista no fim leem daqui. */
function Citations({
  sources,
  pinned,
  defaultPinned = null,
  onPinnedChange,
  onOpenSource,
  children,
}: CitationsProps) {
  const id = React.useId()
  const [current, setPinned] = useControllableState({
    value: pinned,
    defaultValue: defaultPinned,
    onChange: onPinnedChange,
  })
  const { announce, region } = useAnnouncer("citations-announcer")
  const context: CitationsContextValue = {
    id,
    sources,
    pinned: current,
    setPinned,
    onOpenSource,
    announce,
  }
  return (
    <CitationsContext.Provider value={context}>
      {children}
      {region}
    </CitationsContext.Provider>
  )
}

/* Fixado, o cartão só fecha pelo X, pelo Esc, por um clique fora ou por outro clique no número. */
const dismissals = new Set<HoverCardOpenChangeReason>([
  "escape-key",
  "outside-press",
  "close-press",
  "imperative",
])

const marker =
  "ml-0.5 inline-grid h-4 min-w-4 place-items-center rounded-sm bg-surface-recessed px-1 align-[2px] text-[11px] leading-4 font-medium text-muted-foreground tabular-nums no-underline outline-ring transition-colors duration-100 hover:bg-state-active hover:text-foreground focus-visible:outline-2 data-open:bg-state-active data-open:text-foreground reduced-motion:transition-none"

const card =
  "m-0 block w-80 max-w-[calc(100vw-16px)] whitespace-normal origin-(--transform-origin) rounded-xl bg-popover p-3 text-sm text-popover-foreground shadow-popover outline-none transition-[opacity,scale] duration-150 ease-out data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 reduced-motion:transition-none"

const hrefOf = (source: CitationSource, anchor: string) =>
  (!source.offline && safeHref(source.href)) || `#${anchor}`

type CitationMarkerProps = Omit<
  React.ComponentProps<"a">,
  "children" | "href"
> & {
  /** O número da fonte em `Citations`, contando de 1. */
  number: number
}

/* O número depois da frase. Hover ou foco por 300 ms abre o cartão; o clique o fixa. */
function CitationMarker({
  number,
  className,
  onClick,
  onBlur,
  ref,
  ...props
}: CitationMarkerProps) {
  const citations = useCitations()
  const [hovered, setHovered] = React.useState(false)
  const trigger = React.useRef<HTMLAnchorElement>(null)
  const triggerRef = useMergedRef(trigger, ref)
  const quiet = React.useRef(false)
  const source = citations.sources[number - 1]
  if (!source) return null
  const pinned = citations.pinned === number

  const close = () => {
    setHovered(false)
    if (pinned) citations.setPinned(null)
  }
  const onOpenChange = (
    open: boolean,
    details: { reason: HoverCardOpenChangeReason },
  ) => {
    if (open && !(quiet.current && details.reason === "trigger-focus"))
      setHovered(true)
    if (open || details.reason === "trigger-press") return
    setHovered(false)
    if (pinned && dismissals.has(details.reason)) citations.setPinned(null)
  }

  return (
    <span className="whitespace-nowrap">
      <WordJoiner />
      <HoverCard
        delay={300}
        closeDelay={150}
        open={hovered || pinned}
        onOpenChange={onOpenChange}
      >
        <HoverCardTrigger
          ref={triggerRef}
          href={hrefOf(source, `${citations.id}-${number}`)}
          aria-label={describeSource(source, number)}
          render={(part) => <a {...part} data-slot="citation-marker" />}
          data-citation={number}
          data-clipboard-ignore=""
          data-pinned={pinned || undefined}
          className={cn(marker, className)}
          onClick={(event: React.MouseEvent<HTMLAnchorElement>) => {
            onClick?.(event)
            if (event.defaultPrevented) return
            event.preventDefault()
            if (pinned) return close()
            setHovered(true)
            citations.setPinned(number)
            citations.announce("Fonte fixada")
          }}
          onBlur={(event: React.FocusEvent<HTMLAnchorElement>) => {
            quiet.current = false
            onBlur?.(event)
          }}
          {...props}
        >
          {number}
        </HoverCardTrigger>
        <HoverCardContent
          side="bottom"
          align="start"
          alignOffset={-12}
          sideOffset={6}
          role="group"
          aria-label={`Fonte ${number}`}
          data-pinned={pinned || undefined}
          className={card}
          render={(part) => (
            <span
              {...part}
              data-slot="citation-card"
              data-clipboard-ignore=""
            />
          )}
        >
          <SourceCard
            source={source}
            number={number}
            onOpen={citations.onOpenSource}
            pinned={pinned}
            onClose={() => {
              quiet.current = true
              close()
              trigger.current?.focus()
            }}
          />
        </HoverCardContent>
      </HoverCard>
    </span>
  )
}

/* O número não quebra para a linha de baixo longe da frase; fora da cópia, o caractere some. */
function WordJoiner() {
  return (
    <span aria-hidden="true" data-clipboard-ignore="">
      {"\u2060"}
    </span>
  )
}

type CitationListProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

/* No fim da mensagem, recolhida: "Fontes (n)" abre a lista numerada, uma linha por fonte. */
function CitationList({
  open,
  defaultOpen = false,
  onOpenChange,
  className,
}: CitationListProps) {
  const { id, sources, onOpenSource } = useCitations()
  if (sources.length === 0) return null
  return (
    <Collapsible
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(next) => onOpenChange?.(next)}
      render={(part) => <div {...part} data-slot="citation-list" />}
      className={cn("mt-1.5 -ml-1", className)}
    >
      <CollapsibleTrigger className="group/sources inline-flex h-7 items-center gap-1 rounded-md pr-1.5 pl-1 text-[13px] text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:inset-ring-2 focus-visible:inset-ring-ring">
        <IconChevronRight
          aria-hidden="true"
          stroke={1.75}
          className="size-3 transition-[rotate] duration-150 ease-out group-data-open/sources:rotate-90 reduced-motion:transition-none"
        />
        Fontes ({sources.length})
      </CollapsibleTrigger>
      <CollapsiblePanel render={<ol />} className="mt-0.5">
        {sources.map((source, index) => (
          <li key={index} id={`${id}-${index + 1}`}>
            <SourceRow
              source={source}
              number={index + 1}
              onOpen={onOpenSource}
            />
          </li>
        ))}
      </CollapsiblePanel>
    </Collapsible>
  )
}

/* "Copiar com fontes": o texto da resposta com [n] no lugar dos marcadores e as notas no fim. */
function textWithSources(root: Element, sources: CitationSource[]) {
  const copy = root.cloneNode(true) as Element
  for (const node of copy.querySelectorAll("[data-slot=citation-card]"))
    node.remove()
  for (const node of copy.querySelectorAll<HTMLElement>("[data-citation]"))
    node.replaceWith(`[${node.dataset.citation}]`)
  const range = document.createRange()
  range.selectNodeContents(copy)
  const notes = sources.map((source, i) => `[${i + 1}] ${footnote(source)}`)
  return `${clipboardText(range)}\n\nFontes\n${notes.join("\n")}`
}

export type {
  CitationKind,
  CitationListProps,
  CitationMarkerProps,
  CitationSource,
  CitationsProps,
}
export { CitationList, CitationMarker, Citations, textWithSources }
