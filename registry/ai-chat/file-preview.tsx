"use client"

import {
  type Icon,
  IconDownload,
  IconExternalLink,
  IconFile,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

import { Skeleton } from "./activity-motion"
import { useControllableState, useOverflow, useRetryFocus } from "./chat-hooks"
import { type FileKind, fileKind, fileKindIcon } from "./file-kind"
import { FilePreviewProblem } from "./file-preview.content"
import { CopyAction, IconAction } from "./icon-action"
import { IconBox } from "./icon-box"

type FilePreviewKind = FileKind

type FilePreviewState =
  | "loading"
  | "ready"
  | "unsupported"
  | "not-found"
  | "error"

type FilePreviewMode = "preview" | "text"

/* A mesma regra do `fileKind`: o ponto inicial de ".gitignore" não abre extensão. */
function extensionOf(name: string) {
  const dot = name.lastIndexOf(".")
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : ""
}

const iconOf = (name: string, kind?: FilePreviewKind) =>
  fileKindIcon(kind ?? fileKind({ name }))

const skeletonWidths = ["w-3/4", "w-full", "w-5/6", "w-2/3", "w-full", "w-3/5"]

type FilePreviewProps = Omit<React.ComponentProps<"section">, "children"> & {
  name: string
  /** Sai da extensão do nome. */
  kind?: FilePreviewKind
  state?: FilePreviewState
  /** A prévia, com o arquivo aberto: FilePreviewImage, FilePreviewTable… */
  children?: React.ReactNode
  /** O texto extraído. Com ele, aparece o seletor Prévia / Texto. */
  text?: React.ReactNode
  mode?: FilePreviewMode
  defaultMode?: FilePreviewMode
  onModeChange?: (mode: FilePreviewMode) => void
  /** O conteúdo de um arquivo de texto ou planilha, para o botão de copiar. */
  copyText?: string | (() => string)
  /** "12 MB", no arquivo sem prévia. */
  size?: string
  /** A linha de baixo: dimensões, peso, "Mostrando 200 de 1.482 linhas". */
  note?: React.ReactNode
  /** Troca a frase padrão de não encontrado ou de erro. */
  message?: React.ReactNode
  onDownload?: () => void
  onOpenExternal?: () => void
  onRetry?: () => void
}

function ModeSwitch({
  mode,
  onChange,
}: {
  mode: FilePreviewMode
  onChange: (mode: FilePreviewMode) => void
}) {
  return (
    <SegmentedControl<FilePreviewMode>
      aria-label="Modo"
      value={mode}
      onValueChange={(next) => next && onChange(next)}
      size="compact"
      className="data-[orientation=horizontal]:h-6"
    >
      <SegmentedControlItem value="preview" className="text-xs">
        Prévia
      </SegmentedControlItem>
      <SegmentedControlItem value="text" className="text-xs">
        Texto
      </SegmentedControlItem>
    </SegmentedControl>
  )
}

function Unsupported({
  name,
  icon: Glyph,
  size,
  onDownload,
}: Pick<FilePreviewProps, "name" | "size" | "onDownload"> & { icon: Icon }) {
  const facts = [size, extensionOf(name).toUpperCase()].filter(Boolean)
  return (
    <div className="grid min-h-full content-center justify-items-center gap-0.5 p-4 text-center">
      <span className="mb-2 grid size-12 place-items-center rounded-lg bg-surface-recessed">
        <Glyph aria-hidden="true" stroke={1.75} className="size-6 text-icon" />
      </span>
      <span className="text-sm font-medium">{name}</span>
      <span className="text-[13px] text-muted-foreground tabular-nums">
        {facts.join(" · ")}
      </span>
      <span className="text-[13px] text-muted-foreground">
        Este tipo de arquivo não tem prévia
      </span>
      {onDownload && (
        <Button
          variant="raised"
          size="compact"
          className="mt-3 font-normal"
          onClick={onDownload}
        >
          <IconDownload aria-hidden="true" stroke={1.75} />
          Baixar
        </Button>
      )}
    </div>
  )
}

type BodyProps = Pick<
  FilePreviewProps,
  | "name"
  | "kind"
  | "text"
  | "children"
  | "size"
  | "message"
  | "onRetry"
  | "onDownload"
> & {
  state: FilePreviewState
  mode: FilePreviewMode
  retryRef: React.Ref<HTMLButtonElement>
}

function Body({ state, mode, ...props }: BodyProps) {
  if (state === "loading")
    return (
      <div
        role="status"
        aria-label="Carregando a prévia"
        className="grid gap-2 px-4 pt-4"
      >
        {skeletonWidths.map((width, index) => (
          <Skeleton key={index} className={cn("h-3", width)} />
        ))}
      </div>
    )
  if (state === "not-found" || state === "error")
    return <FilePreviewProblem state={state} {...props} />
  if (state === "unsupported")
    return <Unsupported icon={iconOf(props.name, props.kind)} {...props} />
  if (mode === "text" && props.text !== undefined)
    return (
      <div className="grid gap-2.5 p-4 text-[13px] leading-5">{props.text}</div>
    )
  return props.children
}

type HeaderProps = Pick<
  FilePreviewProps,
  "name" | "copyText" | "onDownload" | "onOpenExternal"
> & {
  icon: Icon
  state: FilePreviewState
  /** Sem modo, o arquivo não tem texto e o seletor some. */
  mode?: FilePreviewMode
  onModeChange: (mode: FilePreviewMode) => void
}

function Header({
  name,
  icon,
  state,
  mode,
  copyText,
  onDownload,
  onOpenExternal,
  onModeChange,
}: HeaderProps) {
  const ready = state === "ready"
  const missing = state === "not-found"
  return (
    <div className="flex min-h-10 shrink-0 items-center gap-1.5 border-b border-border-subtle bg-sidebar pr-2 pl-3">
      <IconBox icon={icon} />
      <span
        title={name}
        className="min-w-0 flex-1 truncate text-[13px] font-medium"
      >
        {name}
      </span>
      {ready && mode && <ModeSwitch mode={mode} onChange={onModeChange} />}
      {!missing && onDownload && (
        <IconAction
          size="xs"
          label="Baixar"
          icon={IconDownload}
          onClick={onDownload}
        />
      )}
      {ready && copyText !== undefined && (
        <CopyAction
          size="xs"
          text={copyText}
          label="Copiar conteúdo"
          announcement="Conteúdo copiado"
        />
      )}
      {!missing && onOpenExternal && (
        <IconAction
          size="xs"
          label="Abrir fora"
          icon={IconExternalLink}
          onClick={onOpenExternal}
        />
      )}
    </div>
  )
}

/* Fica no painel lateral: ocupa a altura que ele der, com o cabeçalho fixo e o corpo rolando. */
function FilePreview({
  name,
  kind,
  state = "ready",
  mode: modeProp,
  defaultMode = "preview",
  onModeChange,
  copyText,
  note,
  onDownload,
  onOpenExternal,
  text,
  children,
  size,
  message,
  onRetry,
  className,
  ...props
}: FilePreviewProps) {
  const [mode, setMode] = useControllableState({
    value: modeProp,
    defaultValue: defaultMode,
    onChange: onModeChange,
  })
  const [body, setBody] = React.useState<HTMLDivElement | null>(null)
  const scrolls = useOverflow(body, "both")
  const section = React.useRef<HTMLElement>(null)
  const retry = React.useRef<HTMLButtonElement>(null)
  const armRetry = useRetryFocus(state, {
    container: section,
    target: (now) => (now === "error" ? retry.current : section.current),
    settled: (now) => now !== "loading",
  })
  const missing = state === "not-found"
  const Glyph = missing ? IconFile : iconOf(name, kind)
  const ready = state === "ready"
  return (
    <section
      ref={section}
      tabIndex={-1}
      data-slot="file-preview"
      data-state={state}
      aria-label={`Prévia de ${name}`}
      className={cn(
        "flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-background text-sm outline-none",
        className,
      )}
      {...props}
    >
      <Header
        name={name}
        icon={Glyph}
        state={state}
        mode={text === undefined ? undefined : mode}
        copyText={copyText}
        onDownload={onDownload}
        onOpenExternal={onOpenExternal}
        onModeChange={setMode}
      />
      <div
        ref={setBody}
        {...(scrolls && {
          role: "region",
          "aria-label": `Conteúdo de ${name}`,
          tabIndex: 0,
        })}
        className="relative min-h-0 flex-1 overflow-auto outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2"
      >
        <Body
          name={name}
          kind={kind}
          state={state}
          mode={mode}
          text={text}
          size={size}
          message={message}
          retryRef={retry}
          onRetry={
            onRetry &&
            (() => {
              armRetry()
              onRetry()
            })
          }
          onDownload={onDownload}
        >
          {children}
        </Body>
      </div>
      {ready && note && (
        <div className="flex min-h-8 shrink-0 items-center gap-1.5 border-t border-border-subtle px-3 text-xs text-muted-foreground tabular-nums">
          {note}
        </div>
      )}
    </section>
  )
}

export type {
  FilePreviewDocumentProps,
  FilePreviewProblemProps,
  FilePreviewTableProps,
} from "./file-preview.content"
export {
  FilePreviewDocument,
  FilePreviewImage,
  FilePreviewPage,
  FilePreviewProblem,
  FilePreviewTable,
  FilePreviewVideo,
} from "./file-preview.content"
export type {
  FilePreviewKind,
  FilePreviewMode,
  FilePreviewProps,
  FilePreviewState,
}
export { FilePreview }
