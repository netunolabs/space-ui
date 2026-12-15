"use client"

import { cn } from "cn"
import * as React from "react"

import { ShineText } from "./activity-motion"

/* Entra na hora e sai em 150ms, como a tinta da sidebar. */
const ink =
  "transition-colors duration-150 ease-out group-hover/wr:duration-0 reduced-motion:transition-none"

type WorkRowTextProps = React.HTMLAttributes<HTMLElement>

/* As partes só de texto: um elemento com `data-slot` e as classes de base. */
function textPart(Tag: "span" | "div" | "p", slot: string, base: string) {
  function Part({ className, ...props }: WorkRowTextProps) {
    return <Tag data-slot={slot} className={cn(base, className)} {...props} />
  }
  return Part
}

const TitleShineContext = React.createContext(false)

/* `{cond && linhas}` falso, [] e texto vazio ou só de espaços não contam: o Children.count conta booleanos e abriria um painel vazio. */
const hasContent = (node: React.ReactNode) =>
  React.Children.toArray(node).some(
    (child) => typeof child !== "string" || child.trim() !== "",
  )

type WorkRowTitleProps = WorkRowTextProps & {
  /** O título inteiro brilha, e não só o verbo: verbo, objeto e o resto herdam a mesma faixa. */
  shine?: boolean
}

/* A única parte que trunca. O `title` vai aqui, e não no botão: o leitor não ouve o texto duas vezes. */
function WorkRowTitle({
  shine = false,
  className,
  ...props
}: WorkRowTitleProps) {
  return (
    <TitleShineContext.Provider value={shine}>
      <ShineText
        active={shine}
        data-slot="work-row-title"
        className={cn(
          "min-w-0 truncate",
          shine ? "[&_*]:text-inherit!" : "text-(--wr-obj)",
          ink,
          className,
        )}
        {...props}
      />
    </TitleShineContext.Provider>
  )
}

const WorkRowObject = textPart(
  "span",
  "work-row-object",
  cn("font-medium text-(--wr-obj)", ink),
)

/* O objeto em pílula, com o ícone do post ou o AgentAvatar do agente chamado como primeiro filho. */
const WorkRowPill = textPart(
  "span",
  "work-row-pill",
  "inline-flex h-5 items-center gap-[5px] rounded-sm bg-surface-recessed pr-1.5 pl-1 align-top font-medium text-(--wr-obj) [&>svg]:size-3.5 [&>svg]:shrink-0 [&>svg]:stroke-[1.75] [&>svg]:text-(--wr-icon)",
)

/* Uma contagem ou troca de valor: "+2 hashtags", "R$ 1.200 → R$ 1.600/dia". */
const WorkRowTally = textPart(
  "span",
  "work-row-tally",
  "shrink-0 text-[13px] whitespace-nowrap text-(--wr-meta) tabular-nums",
)

/* O detalhe mais comum: linhas de 13px, com o nome em negrito. */
const WorkRowLines = textPart(
  "div",
  "work-row-lines",
  "grid gap-0.5 py-0.5 text-[13px] leading-5 font-normal text-muted-foreground [&_b]:font-medium [&_b]:text-foreground [&_strong]:font-medium [&_strong]:text-foreground",
)

const WorkRowNote = textPart(
  "p",
  "work-row-note",
  "text-xs leading-5 text-faint-foreground",
)

export type { WorkRowTextProps, WorkRowTitleProps }
export {
  hasContent,
  ink,
  TitleShineContext,
  WorkRowLines,
  WorkRowNote,
  WorkRowObject,
  WorkRowPill,
  WorkRowTally,
  WorkRowTitle,
}
