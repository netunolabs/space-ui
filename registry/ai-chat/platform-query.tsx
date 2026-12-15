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
  STATUS_WORDS,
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
    /** Dá o ícone; outra plataforma usa IconTool ou o `icon`. */
    platform?: Platform
    icon?: Icon
    /** O título amigável nos tempos da linha: "Consultando métricas no Meta Ads". */
    verb: WorkVerb
    /** O que foi lido, depois do ponto: "Campanha Natal 2026, últimos 7 dias". */
    object?: string
    status?: WorkRowStatus
    duration?: number
    startedAt?: DateInput
    now?: DateInput
    /** Os parâmetros da leitura, numa lista de chave e valor. */
    params?: QueryParam[]
    /** O resultado: uma `PlatformQueryTable` ou uma frase, nunca o JSON cru. */
    result?: React.ReactNode
    /** O JSON da resposta, atrás de "Ver dados brutos". */
    raw?: string
    /** Um corte do resultado: "Mostrando 10 de 148 linhas". */
    partial?: { shown: number; total: number }
    /** "Ver todos" no rodapé de um resultado parcial. */
    onShowAll?: () => void
    /** O texto do rodapé: "Atualizado às 14:32", "4 conjuntos, R$ 3.479,76 gastos". */
    note?: React.ReactNode
    /** O nome da região que rola: "Resultado da consulta ao Meta Ads". */
    resultLabel?: string
    /** O texto inteiro do `title`; por padrão, verbo, objeto e estado. */
    title?: string
    /** O porquê de uma falha, em linhas de 13px no lugar do cartão. */
    reason?: React.ReactNode
  }

const textButton =
  "h-6 px-1.5 font-normal text-muted-foreground hover:bg-transparent hover:text-foreground"

function footerText(
  partial: PlatformQueryProps["partial"],
  note: React.ReactNode,
) {
  if (!partial) return note
  const cut = `Mostrando ${formatNumber(partial.shown)} de ${formatNumber(partial.total)} linhas`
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
  /* O "Ver todos" sai quando o resto chega: o foco passa ao cartão, e não cai na página. */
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
                {rawOpen ? "Esconder dados brutos" : "Ver dados brutos"}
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
                Ver todos
              </Button>
            )}
          </ChatCardActions>
        </ChatCardFooter>
      )}
    </ChatCard>
  )
}

/* Uma leitura numa plataforma: a linha com o ícone dela e, aberta, os parâmetros e o resultado. */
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
  resultLabel = "Resultado da consulta",
  title,
  reason,
  ...props
}: PlatformQueryProps) {
  const card = Boolean(params?.length || hasContent(result) || raw)
  const waiting = status === "waiting"
  const plain = workTitle(
    [verbFor(verb, status), object],
    STATUS_WORDS[status],
    " · ",
  )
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
  /** Números à direita. */
  align?: "start" | "end"
  /** Texto longo que quebra, em tinta secundária (um comentário). */
  wrap?: boolean
}

type PlatformQueryTableProps = {
  columns: QueryColumn[]
  rows: Array<{ id: string } & Record<string, React.ReactNode>>
  /** O nome da tabela quando ela rola de lado: "Tabela: conjuntos da campanha". */
  label?: string
}

/* No celular, o esmaecido da direita avisa a coluna cortada; a tabela entra no observer porque coluna nova não muda a caixa. */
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

/* O resultado compacto: linhas de 28px, cabeçalho no recuado e números tabulares. */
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
