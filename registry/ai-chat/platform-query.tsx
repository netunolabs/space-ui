"use client"

import {
  type Icon,
  IconBrandGoogle,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconBrandMeta,
  IconBrandTiktok,
  IconTool,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"

import { ChatCard, ChatCardActions, ChatCardFooter } from "./chat-card"
import { type DateInput, formatNumber } from "./chat-format"
import { ChatProseTable } from "./chat-prose"
import { DetailBox, DetailFade, DetailList } from "./detail-box"
import {
  useStatusWord,
  verbFor,
  WorkRow,
  type WorkRowStatus,
  type WorkVerb,
} from "./work-row"
import {
  hasContent,
  useKeepFocus,
  type WorkOpenProps,
  WorkReason,
  type WorkRootAttrs,
  workTitle,
} from "./work-row.helpers"

type Platform = "meta" | "google" | "instagram" | "tiktok" | "linkedin"

const platformIcons: Record<Platform, Icon> = {
  meta: IconBrandMeta,
  google: IconBrandGoogle,
  instagram: IconBrandInstagram,
  tiktok: IconBrandTiktok,
  linkedin: IconBrandLinkedin,
}

type QueryParam = { label: string; value: React.ReactNode }

type PlatformQueryProps = Omit<WorkRootAttrs, "children"> &
  WorkOpenProps & {
    /** Gives the icon; another platform uses IconTool or `icon`. */
    platform?: Platform
    icon?: Icon
    /** The friendly title in the row's tenses: "Checking metrics on Meta Ads". */
    verb: WorkVerb
    /** What was read, after the dot: "Holiday 2026 campaign, last 7 days". */
    object?: string
    status?: WorkRowStatus
    duration?: number
    startedAt?: DateInput
    now?: DateInput
    /** The parameters of the read, as a key and value list. */
    params?: QueryParam[]
    /** The result: a `PlatformQueryTable` or a sentence, never the raw JSON. */
    result?: React.ReactNode
    /** The JSON of the response, behind "View raw data". */
    raw?: string
    /** A cut of the result: "Showing 10 of 148 rows". */
    partial?: { shown: number; total: number }
    /** "View all" in the footer of a partial result. */
    onShowAll?: () => void
    /** The footer text: "Updated at 14:32", "4 ad sets, $3,479.76 spent". */
    note?: React.ReactNode
    /** The name of the scrolling region: "Meta Ads query result". */
    resultLabel?: string
    /** The full text of the `title`; by default, verb, object and status. */
    title?: string
    /** Why it failed, in 13px lines in place of the card. */
    reason?: React.ReactNode
  }

const textButton =
  "h-6 px-1.5 font-normal text-muted-foreground hover:bg-transparent hover:text-foreground"

function footerText(
  partial: PlatformQueryProps["partial"],
  note: React.ReactNode,
) {
  if (!partial) return note
  const cut = `Showing ${formatNumber(partial.shown)} of ${formatNumber(partial.total)} rows`
  return note ? (
    <>
      {cut} · {note}
    </>
  ) : (
    cut
  )
}

type DetailCardProps = Pick<
  PlatformQueryProps,
  "params" | "result" | "raw" | "partial" | "onShowAll" | "note"
> & { label: string }

function DetailCard({
  params,
  result,
  raw,
  partial,
  onShowAll,
  note,
  label,
}: DetailCardProps) {
  const [rawOpen, setRawOpen] = React.useState(false)
  const rawId = React.useId()
  const text = footerText(partial, note)
  /* "View all" goes away once the rest arrives: the focus moves to the card instead of falling to the page. */
  const focus = useKeepFocus<HTMLDivElement>("card")
  return (
    <ChatCard
      ref={focus.ref}
      tabIndex={-1}
      className="rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <DetailBox label={label}>
        {params && params.length > 0 && (
          <DetailList items={params} framed={false} />
        )}
        {result}
        {raw && rawOpen && (
          <pre
            id={rawId}
            className="m-0 border-t border-border-subtle bg-surface-recessed px-3 py-2.5 font-mono text-xs leading-[18px] tracking-normal break-words whitespace-pre-wrap text-foreground"
          >
            {raw}
          </pre>
        )}
      </DetailBox>
      {(text || raw || onShowAll) && (
        <ChatCardFooter className="min-h-8 py-1">
          {text && <span className="min-w-0">{text}</span>}
          <ChatCardActions>
            {raw && (
              <Button
                variant="ghost"
                size="xs"
                className={textButton}
                aria-expanded={rawOpen}
                aria-controls={rawOpen ? rawId : undefined}
                onClick={() => setRawOpen(!rawOpen)}
              >
                {rawOpen ? "Hide raw data" : "View raw data"}
              </Button>
            )}
            {onShowAll && (
              <Button
                ref={focus.keep}
                variant="ghost"
                size="xs"
                className={textButton}
                onClick={onShowAll}
              >
                View all
              </Button>
            )}
          </ChatCardActions>
        </ChatCardFooter>
      )}
    </ChatCard>
  )
}

/* A read on a platform: the row with its icon and, when open, the parameters and the result. */
function PlatformQuery({
  platform,
  icon,
  verb,
  object,
  status = "done",
  params,
  result,
  raw,
  partial,
  onShowAll,
  note,
  resultLabel = "Query result",
  title,
  reason,
  ...props
}: PlatformQueryProps) {
  const card = Boolean(params?.length || hasContent(result) || raw)
  const waiting = status === "waiting"
  const word = useStatusWord(status)
  const plain = workTitle([verbFor(verb, status), object], word, " · ")
  return (
    <WorkRow
      icon={icon ?? (platform ? platformIcons[platform] : IconTool)}
      iconTone={waiting ? "inherit" : undefined}
      verb={verb}
      object={
        object && (
          <>
            <span className="font-normal text-(--wr-meta)">·</span> {object}
          </>
        )
      }
      status={status}
      shine={waiting || undefined}
      nested={false}
      title={title ?? plain}
      {...props}
    >
      {hasContent(reason) ? (
        <WorkReason>{reason}</WorkReason>
      ) : (
        card && (
          <DetailCard
            params={params}
            result={result}
            raw={raw}
            partial={partial}
            onShowAll={onShowAll}
            note={note}
            label={resultLabel}
          />
        )
      )}
    </WorkRow>
  )
}

type QueryColumn = {
  key: string
  label: string
  /** Numbers on the right. */
  align?: "start" | "end"
  /** Long text that wraps, in secondary ink (a comment). */
  wrap?: boolean
}

type PlatformQueryTableProps = {
  columns: QueryColumn[]
  rows: Array<{ id: string } & Record<string, React.ReactNode>>
  /** The name of the table when it scrolls sideways: "Table: ad sets in the campaign". */
  label?: string
}

/* On mobile, the fade on the right signals the cut column; the table is observed because a new column doesn't change the box. */
function useCutAtEnd(box: HTMLElement | null) {
  const [cut, setCut] = React.useState(false)
  React.useEffect(() => {
    const scroller = box?.querySelector<HTMLElement>("[data-chat-prose=table]")
    if (!scroller) return
    const check = () =>
      setCut(
        scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 1,
      )
    const sizes = new ResizeObserver(check)
    sizes.observe(scroller)
    const table = scroller.querySelector("table")
    if (table) sizes.observe(table)
    scroller.addEventListener("scroll", check, { passive: true })
    check()
    return () => {
      sizes.disconnect()
      scroller.removeEventListener("scroll", check)
    }
  }, [box])
  return cut
}

const cell = "h-7 px-3 @max-sm:px-2"

/* The compact result: 28px rows, header on the recessed surface and tabular numbers. */
function PlatformQueryTable({ columns, rows, label }: PlatformQueryTableProps) {
  const [box, setBox] = React.useState<HTMLDivElement | null>(null)
  const cut = useCutAtEnd(box)
  return (
    <div
      ref={setBox}
      className="@container relative *:data-[chat-prose=table]:my-0"
    >
      <ChatProseTable
        label={label}
        className="w-full border-collapse text-[13px] leading-5 tabular-nums"
      >
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  cell,
                  "bg-surface-recessed text-left text-xs font-medium whitespace-nowrap text-muted-foreground",
                  column.align === "end" && "text-right",
                )}
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cn(
                    cell,
                    "border-t border-border-subtle whitespace-nowrap text-foreground",
                    column.align === "end" && "text-right",
                    column.wrap && "whitespace-normal text-muted-foreground",
                  )}
                >
                  {row[column.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </ChatProseTable>
      <DetailFade side="end" shown={cut} />
    </div>
  )
}

export type {
  Platform,
  PlatformQueryProps,
  PlatformQueryTableProps,
  QueryColumn,
  QueryParam,
}
export { PlatformQuery, PlatformQueryTable }
