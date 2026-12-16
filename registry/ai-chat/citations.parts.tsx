import {
  type Icon,
  IconChevronRight,
  IconDatabase,
  IconExternalLink,
  IconEye,
  IconLinkOff,
  IconPinFilled,
  IconWorld,
  IconX,
} from "@tabler/icons-react"
import { cn } from "cn"
import type * as React from "react"

import { Button } from "@/components/ui/button"

import { formatDate, isExternalHref, safeHref } from "./chat-format"
import { textLink } from "./chat-prose"
import { IconBox } from "./icon-box"

type CitationKind = "web" | "social" | "internal"

type CitationSource = {
  /** `internal` is the account's own data: it opens in the side panel through `onOpenSource`. */
  kind?: CitationKind
  /** Domain, profile or tool, as in the list: "trends.google.com", "@beautyathome". */
  site: string
  /** The card's header when it differs from the site: "Instagram · @beautyathome". */
  origin?: string
  title: string
  /** The list row when it differs from the title (with the metric). */
  summary?: string
  /** A social network metric: "1.2M views". */
  metric?: string
  /** The quoted excerpt; the piece that supports the sentence goes in `<mark>`. */
  excerpt?: React.ReactNode
  date?: string | number | Date
  href?: string
  icon?: Icon
  openLabel?: string
  /** The link went down: the title is struck through and the excerpt stays as read on `readAt`. */
  offline?: boolean
  readAt?: string | number | Date
}

type OpenSourceHandler = (source: CitationSource, number: number) => void

const glyphFor = (source: CitationSource) =>
  source.icon ?? (source.kind === "internal" ? IconDatabase : IconWorld)

function describeSource(source: CitationSource, number: number) {
  const parts = [
    source.kind === "internal" ? "account data" : "",
    ...(source.origin ?? source.site).split(" · "),
    source.title,
  ]
  const down = source.offline ? ", link offline" : ""
  return `Source ${number}: ${parts.filter(Boolean).join(", ")}${down}`
}

const dead = "text-faint-foreground line-through"

const cardLink = cn(
  textLink,
  "mt-2 flex w-fit items-center gap-1 text-[13px] leading-5 font-medium",
)

type SourceProps = {
  source: CitationSource
  number: number
  onOpen?: OpenSourceHandler
}

const opens = (source: CitationSource, inApp: boolean) =>
  !source.offline &&
  Boolean(safeHref(source.href) || (inApp && source.kind === "internal"))

function leaves(source: CitationSource) {
  const href = safeHref(source.href)
  return href !== undefined && isExternalHref(href)
}

/* An internal one opens in the app's side panel. The new tab depends on the link's host, not the type: a relative path stays in the tab. */
function OpenSource({
  source,
  number,
  onOpen,
  className,
  children,
}: SourceProps & { className: string; children: React.ReactNode }) {
  if (source.kind === "internal" && onOpen)
    return (
      <button
        type="button"
        className={className}
        onClick={() => onOpen(source, number)}
      >
        {children}
      </button>
    )
  const external = leaves(source)
  return (
    <a
      href={safeHref(source.href)}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={className}
    >
      {children}
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  )
}

function CardLink({ source, number, onOpen }: SourceProps) {
  if (!opens(source, Boolean(onOpen))) return null
  const panel = source.kind === "internal" && Boolean(onOpen)
  const Glyph = !panel && leaves(source) ? IconExternalLink : IconChevronRight
  return (
    <OpenSource
      source={source}
      number={number}
      onOpen={onOpen}
      className={cardLink}
    >
      {source.openLabel ?? (panel ? "Open in the panel" : "Open")}
      <Glyph aria-hidden="true" stroke={1.75} className="size-3" />
    </OpenSource>
  )
}

const note =
  "mt-0.5 flex items-center gap-1 text-xs leading-4 text-muted-foreground [&>svg]:size-3 [&>svg]:shrink-0"

type SourceCardProps = SourceProps & { pinned: boolean; onClose: () => void }

/* It sits inside the marker's paragraph, so it only uses `span`. */
function SourceCard({
  source,
  number,
  onOpen,
  pinned,
  onClose,
}: SourceCardProps) {
  const read = source.readAt ?? source.date
  return (
    <>
      <span className="flex min-h-5 items-center gap-1.5 text-xs leading-4 font-medium text-muted-foreground">
        <IconBox icon={glyphFor(source)} />
        <span className="min-w-0 truncate">{source.origin ?? source.site}</span>
        {source.date && (
          <span className="shrink-0 text-faint-foreground">
            · {formatDate(source.date)}
          </span>
        )}
        {pinned && (
          <>
            <IconBox
              icon={IconPinFilled}
              tone="faint"
              className="ml-auto [&>svg]:size-3.5"
            />
            <Button
              variant="quiet"
              size="icon-xs"
              aria-label="Close the source"
              className="-my-0.5 -mr-1 size-5 rounded-sm"
              onClick={onClose}
            >
              <IconX aria-hidden="true" stroke={1.75} className="size-3.5" />
            </Button>
          </>
        )}
      </span>
      <span
        className={cn(
          "mt-1.5 block text-sm leading-5 font-medium",
          source.offline && dead,
        )}
      >
        {source.title}
      </span>
      {source.metric && (
        <span className={note}>
          <IconEye aria-hidden="true" stroke={1.75} />
          {source.metric}
        </span>
      )}
      {source.offline && (
        <span className={note}>
          <IconLinkOff aria-hidden="true" stroke={1.75} />
          {read
            ? `Link offline. The excerpt below was read on ${formatDate(read)}.`
            : "Link offline."}
        </span>
      )}
      {source.excerpt && (
        <span className="mt-1 line-clamp-3 text-[13px] leading-5 text-muted-foreground [&_mark]:rounded-[3px] [&_mark]:bg-status-warning/18 [&_mark]:px-px [&_mark]:text-foreground">
          {source.excerpt}
        </span>
      )}
      <CardLink source={source} number={number} onOpen={onOpen} />
    </>
  )
}

const row =
  "flex h-7 w-full min-w-0 items-center gap-2 rounded-lg pr-2 pl-1 text-left text-[13px] leading-5"

const rowAction =
  "outline-none hover:bg-accent focus-visible:inset-ring-2 focus-visible:inset-ring-ring"

function SourceRow({ source, number, onOpen }: SourceProps) {
  const summary =
    source.summary ?? [source.title, source.metric].filter(Boolean).join(" · ")
  const content = (
    <>
      <span className="min-w-3.5 text-right text-[11px] text-faint-foreground tabular-nums">
        {number}
      </span>
      <IconBox icon={glyphFor(source)} className="[&>svg]:size-3.5" />
      <span className="min-w-12 shrink truncate font-medium">
        {source.site}
      </span>
      <span
        className={cn(
          "min-w-0 truncate text-muted-foreground",
          source.offline && dead,
        )}
      >
        {summary}
      </span>
      {source.offline && (
        <span className="text-xs whitespace-nowrap text-muted-foreground">
          Link offline
        </span>
      )}
      {source.date && (
        <span className="ml-auto pl-2 text-xs whitespace-nowrap text-faint-foreground">
          {formatDate(source.date)}
        </span>
      )}
    </>
  )
  if (!opens(source, Boolean(onOpen)))
    return <div className={row}>{content}</div>
  return (
    <OpenSource
      source={source}
      number={number}
      onOpen={onOpen}
      className={cn(row, rowAction)}
    >
      {content}
    </OpenSource>
  )
}

function footnote(source: CitationSource) {
  return [
    source.title,
    source.origin ?? source.site,
    source.date && formatDate(source.date),
    source.offline ? "link offline" : safeHref(source.href),
  ]
    .filter(Boolean)
    .join(" · ")
}

export type { CitationKind, CitationSource, OpenSourceHandler }
export { describeSource, footnote, SourceCard, SourceRow }
