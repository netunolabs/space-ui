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
    throw new Error("CitationMarker and CitationList go inside Citations")
  return context
}

type CitationsProps = {
  sources: CitationSource[]
  /** The number of the source with the pinned card, counting from 1. */
  pinned?: number | null
  defaultPinned?: number | null
  onPinnedChange?: (number: number | null) => void
  onOpenSource?: OpenSourceHandler
  children: React.ReactNode
}

/* The sources of an answer: the markers in the text and the list at the end read from here. */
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

/* When pinned, the card only closes with the X, Esc, a click outside or another click on the number. */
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
  /** The source's number in `Citations`, counting from 1. */
  number: number
}

/* The number after the sentence. Hover or focus for 300 ms opens the card; a click pins it. */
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
            citations.announce("Pinned source")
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
          aria-label={`Source ${number}`}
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

/* The number never wraps to the next line away from its sentence; the character is left out of the copy. */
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

/* At the end of the message, collapsed: "Sources (n)" opens the numbered list, one row per source. */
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
        Sources ({sources.length})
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

/* "Copy with sources": the answer's text with [n] in place of the markers and the notes at the end. */
function textWithSources(root: Element, sources: CitationSource[]) {
  const copy = root.cloneNode(true) as Element
  for (const node of copy.querySelectorAll("[data-slot=citation-card]"))
    node.remove()
  for (const node of copy.querySelectorAll<HTMLElement>("[data-citation]"))
    node.replaceWith(`[${node.dataset.citation}]`)
  const range = document.createRange()
  range.selectNodeContents(copy)
  const notes = sources.map((source, i) => `[${i + 1}] ${footnote(source)}`)
  return `${clipboardText(range)}\n\nSources\n${notes.join("\n")}`
}

export type {
  CitationKind,
  CitationListProps,
  CitationMarkerProps,
  CitationSource,
  CitationsProps,
}
export { CitationList, CitationMarker, Citations, textWithSources }
