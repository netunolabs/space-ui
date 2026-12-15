"use client"

import { IconTextWrap } from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { formatNumber } from "./chat-format"
import { useControllableState, useOverflow } from "./chat-hooks"
import { CopyAction, IconAction } from "./icon-action"

/* O fim da rolagem muda também quando o texto cresce: o filho entra no ResizeObserver. */
function useAtEnd(scroller: HTMLElement | null) {
  const [atEnd, setAtEnd] = React.useState(true)
  React.useEffect(() => {
    if (!scroller) return
    const read = () =>
      setAtEnd(
        scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1,
      )
    const sizes = new ResizeObserver(read)
    for (const node of [scroller, scroller.firstElementChild])
      if (node) sizes.observe(node)
    scroller.addEventListener("scroll", read, { passive: true })
    read()
    return () => {
      sizes.disconnect()
      scroller.removeEventListener("scroll", read)
    }
  }, [scroller])
  return atEnd
}

function Counter({ length, limit }: { length: number; limit: number }) {
  const over = length - limit
  return (
    <span
      data-slot="copy-block-counter"
      data-over={over > 0 || undefined}
      className="text-faint-foreground tabular-nums data-over:text-status-danger-text"
    >
      <span aria-hidden="true">
        {formatNumber(length)}/{formatNumber(limit)}
        {over > 0 && ` · passou ${formatNumber(over)}`}
      </span>
      <span className="sr-only">
        {`${formatNumber(length)} de ${formatNumber(limit)} caracteres`}
        {over > 0 && `, passou ${formatNumber(over)}`}
      </span>
    </span>
  )
}

type CopyBlockProps = Omit<
  React.ComponentProps<"div">,
  "children" | "onCopy"
> & {
  text: string
  /** O que é: "Legenda", "Hashtags", "Link com UTM", "Roteiro". */
  label?: string
  /** `code` (link, UTM, código) usa a mono, não quebra e ganha o botão "Quebrar linhas". */
  variant?: "prose" | "code"
  /** O limite da plataforma: mostra "98/2.200" e fica vermelho ao passar. */
  limit?: number
  wrap?: boolean
  defaultWrap?: boolean
  onWrapChange?: (wrap: boolean) => void
  /** O que o leitor de tela ouve ao copiar, como "Legenda copiada". */
  announcement?: string
  onCopy?: (text: string) => void
}

type HeaderProps = Pick<
  CopyBlockProps,
  "text" | "label" | "limit" | "announcement" | "onCopy"
> & {
  /** Sem valor, o bloco não tem o botão "Quebrar linhas". */
  wrapped?: boolean
  onWrapToggle: (wrap: boolean) => void
}

/* O cabeçalho não entra numa seleção: copiar à mão leva só o texto, também na cópia limpa (`copyCleanText`). */
function Header({
  text,
  label,
  limit,
  announcement,
  onCopy,
  wrapped,
  onWrapToggle,
}: HeaderProps) {
  return (
    <div
      data-clipboard-ignore=""
      className={cn(
        "flex h-8 items-center gap-2 pr-1.5 pl-3 text-xs select-none",
        !label && "absolute top-0 right-0 z-10 pl-0",
      )}
    >
      {label && (
        <span className="truncate font-medium text-muted-foreground">
          {label}
        </span>
      )}
      {limit !== undefined && (
        <Counter length={Array.from(text).length} limit={limit} />
      )}
      <span className="ml-auto flex shrink-0 gap-0.5">
        {wrapped !== undefined && (
          <IconAction
            size="xs"
            label="Quebrar linhas"
            icon={IconTextWrap}
            pressed={wrapped}
            onPressedChange={onWrapToggle}
          />
        )}
        <CopyAction
          size="xs"
          text={text}
          announcement={announcement}
          onCopy={onCopy}
        />
      </span>
    </div>
  )
}

function CopyBlock({
  text,
  label,
  variant = "prose",
  limit,
  wrap,
  defaultWrap = false,
  onWrapChange,
  announcement = "Copiado",
  onCopy,
  className,
  ...props
}: CopyBlockProps) {
  const [scroller, setScroller] = React.useState<HTMLDivElement | null>(null)
  const scrolls = useOverflow(scroller, "both")
  const down = useOverflow(scroller, "y")
  const atEnd = useAtEnd(scroller)
  const [wrapped, setWrapped] = useControllableState({
    value: wrap,
    defaultValue: defaultWrap,
    onChange: onWrapChange,
  })
  const code = variant === "code"
  return (
    <div
      data-slot="copy-block"
      data-variant={variant}
      data-wrap={(code && wrapped) || undefined}
      className={cn(
        "relative my-3 min-w-0 overflow-hidden rounded-lg border bg-surface-recessed text-foreground",
        className,
      )}
      {...props}
    >
      <Header
        text={text}
        label={label}
        limit={limit}
        announcement={announcement}
        onCopy={onCopy}
        wrapped={code ? wrapped : undefined}
        onWrapToggle={setWrapped}
      />
      <div
        ref={setScroller}
        {...(scrolls && {
          role: "region",
          tabIndex: 0,
          "aria-label": `${label ?? "Texto"}, role para ler`,
        })}
        className="relative max-h-[360px] overflow-auto outline-ring [scrollbar-width:thin] focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        <div
          className={cn(
            "px-3 pt-1 pb-3 text-sm leading-[22px] font-normal break-words whitespace-pre-wrap",
            !label && "py-2.5 pr-18",
            code &&
              "font-mono text-[12.5px] leading-5 tracking-normal break-normal",
            code && !wrapped && "w-max min-w-full whitespace-pre",
            code && wrapped && "[overflow-wrap:anywhere]",
          )}
        >
          {text}
        </div>
        {down && (
          <div
            aria-hidden="true"
            data-end={atEnd || undefined}
            className="pointer-events-none sticky bottom-0 -mt-6 h-6 bg-linear-to-b from-transparent to-surface-recessed transition-opacity duration-150 data-end:opacity-0 reduced-motion:transition-none"
          />
        )}
      </div>
    </div>
  )
}

export type { CopyBlockProps }
export { CopyBlock }
