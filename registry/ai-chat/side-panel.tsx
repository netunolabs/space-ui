"use client"

import { type Icon, IconLayoutSidebarRight, IconX } from "@tabler/icons-react"
import {
  Resizable,
  ResizableHandle,
  ResizablePanel,
  type ResizableSize,
} from "@ui-sdk/react/resizable"
import { cn } from "cn"
import * as React from "react"

import { Drawer, DrawerContent } from "@/components/ui/drawer"
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs"

import { useControllableState, useMediaQuery, useMergedRef } from "./chat-hooks"
import { IconAction, type IconActionProps } from "./icon-action"
import { useInMotion, useWidth } from "./side-panel.hooks"

type SidePanelPresentation = "auto" | "inline" | "drawer"

type SidePanelContextValue = {
  open: boolean
  setOpen: (open: boolean) => void
  /** Abre e leva o foco à aba selecionada: é o que usa um "Abrir" no meio da conversa. */
  show: () => void
  /** Fecha o painel e devolve o foco ao botão do topo. */
  close: () => void
  /** O id do painel enquanto ele está no DOM, para o `aria-controls` de quem o abre. */
  panelId?: string
  toggleRef: React.RefObject<HTMLButtonElement | null>
}

const SidePanelContext = React.createContext<SidePanelContextValue | null>(null)

function useSidePanel() {
  const context = React.useContext(SidePanelContext)
  if (!context)
    throw new Error("useSidePanel precisa de um <SidePanelLayout> em volta.")
  return context
}

/* Fora de um `SidePanelLayout`, `null`: o topo da conversa decide sozinho se mostra o botão. */
function useOptionalSidePanel() {
  return React.useContext(SidePanelContext)
}

function useDrawerMode(presentation: SidePanelPresentation) {
  const compact = useMediaQuery("(max-width: 767px)")
  return presentation === "drawer" || (presentation === "auto" && compact)
}

function percentOf(size: ResizableSize, width: number) {
  if (typeof size === "number" || size.endsWith("%"))
    return Number.parseFloat(`${size}`)
  const pixels = Number.parseFloat(size) * (size.endsWith("rem") ? 16 : 1)
  return width > 0 ? (pixels / width) * 100 : 0
}

const FOCUS_TARGET =
  '[role="tab"][aria-selected="true"], [data-slot="icon-action"]'

const focusInto = (panel: HTMLElement | null) =>
  panel?.querySelector<HTMLElement>(FOCUS_TARGET)?.focus()

/* O painel sai do `inert` no quadro seguinte à abertura; aberto, o foco espera a aba que o app acabou de escolher. */
function useFocusOnOpen(
  ref: React.RefObject<HTMLElement | null>,
  open: boolean,
) {
  const pending = React.useRef(false)
  React.useEffect(() => {
    if (!open || !pending.current) return
    pending.current = false
    const frame = requestAnimationFrame(() => focusInto(ref.current))
    return () => cancelAnimationFrame(frame)
  }, [open, ref])
  return React.useCallback(() => {
    if (open) requestAnimationFrame(() => focusInto(ref.current))
    else pending.current = true
  }, [open, ref])
}

/* Acompanha o `duration-200` do PANEL_MOTION. */
const MOTION_MS = 200

const PANEL_MOTION =
  "transition-[flex-basis] duration-200 ease-out in-data-dragging:transition-none reduced-motion:transition-none"

type InlineSplitProps = {
  open: boolean
  size: number
  minSize: ResizableSize
  main: React.ReactNode
  panel?: React.ReactNode
  panelId?: string
  panelRef: React.RefObject<HTMLElement | null>
  onResize: (size: number) => void
  onCommit?: (size: number) => void
  onEscape: () => void
}

function InlineSplit({
  open,
  size,
  minSize,
  main,
  panel,
  panelId,
  panelRef,
  onResize,
  onCommit,
  onEscape,
}: InlineSplitProps) {
  const ref = React.useRef<HTMLDivElement>(null)
  const groupWidth = useWidth(ref)
  const min = Math.min(50, percentOf(minSize, groupWidth))
  const panelWidth = useWidth(panelRef)
  /* Abrindo ou fechando, o conteúdo fica na largura do painel aberto e a borda o corta: o texto não se espreme a cada quadro. */
  const contentWidth = open ? (groupWidth * size) / 100 : panelWidth
  const pinned = useInMotion(open, MOTION_MS) ? contentWidth : 0
  /* O ui-sdk mede Home e End pela conversa, o primeiro painel; aqui eles vão aos limites do painel lateral. */
  const edges: Record<string, number> = { Home: min, End: 100 - min }
  return (
    <div ref={ref} className="flex min-h-0 min-w-0 flex-1">
      <Resizable
        layout={open ? [100 - size, size] : [100, 0]}
        step={groupWidth > 0 ? (16 / groupWidth) * 100 : 2}
        onLayoutChange={(next, details) => {
          const panelSize = next[1] ?? 0
          if (!open) return
          if (details.reason === "collapse" || panelSize < 1) details.cancel()
          else onResize(panelSize)
        }}
        onLayoutCommit={(next) => open && onCommit?.(next[1] ?? 0)}
        className="flex min-h-0 min-w-0 flex-1"
      >
        <ResizablePanel
          minSize={minSize}
          className={cn("flex min-w-0 flex-col", PANEL_MOTION)}
        >
          {main}
        </ResizablePanel>
        <ResizableHandle
          aria-label="Largura do painel lateral"
          aria-valuetext={`Painel com ${Math.round(size)}% da largura`}
          onKeyDown={(event) => {
            const edge = edges[event.key]
            if (edge === undefined) return
            event.preventDefault()
            onResize(edge)
            onCommit?.(edge)
          }}
          className={cn(
            "relative z-10 -mx-1 w-2 shrink-0 cursor-col-resize outline-none",
            "before:absolute before:inset-y-0 before:left-1/2 before:w-px before:-translate-x-1/2 before:bg-border before:transition-colors reduced-motion:before:transition-none",
            "focus-visible:before:bg-ring data-dragging:before:bg-ring data-hovering:before:bg-ring",
            !open && "hidden",
          )}
        />
        <ResizablePanel
          collapsible={!open}
          collapsedSize={0}
          minSize={minSize}
          className={cn("min-w-0 overflow-hidden", PANEL_MOTION)}
        >
          <aside
            ref={panelRef}
            id={panelId}
            aria-label="Painel lateral"
            data-slot="side-panel"
            className="flex h-full w-full flex-col bg-sidebar text-sm"
            style={pinned > 0 ? { width: pinned } : undefined}
            onKeyDown={(event) => {
              if (event.key !== "Escape" || event.defaultPrevented) return
              event.preventDefault()
              onEscape()
            }}
          >
            {panel}
          </aside>
        </ResizablePanel>
      </Resizable>
    </div>
  )
}

type SidePanelLayoutProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** A conversa, à esquerda. */
  children: React.ReactNode
  /** O conteúdo do painel, em geral um `SidePanel`. */
  panel?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** A largura do painel em porcentagem, aberto ao lado. */
  size?: number
  defaultSize?: number
  /** A cada quadro do arraste e a cada tecla. */
  onSizeChange?: (size: number) => void
  /** Uma vez, quando o arraste ou a tecla terminam: a hora de guardar a largura. */
  onSizeCommit?: (size: number) => void
  /** O mínimo de cada lado, como "320px". */
  minSize?: ResizableSize
  /** "auto" vira gaveta abaixo de 768 px. */
  presentation?: SidePanelPresentation
}

/* A conversa fica sempre na mesma árvore: trocar entre gaveta e ao lado não a remonta. */
function SidePanelLayout({
  children,
  panel,
  open,
  defaultOpen = false,
  onOpenChange,
  size,
  defaultSize = 50,
  onSizeChange,
  onSizeCommit,
  minSize = "320px",
  presentation = "auto",
  className,
  ...props
}: SidePanelLayoutProps) {
  const [shown, setOpen] = useControllableState({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const [shownSize, resize] = useControllableState({
    value: size,
    defaultValue: defaultSize,
    onChange: onSizeChange,
  })
  const drawer = useDrawerMode(presentation)
  const panelId = React.useId()
  const toggleRef = React.useRef<HTMLButtonElement>(null)
  const panelRef = React.useRef<HTMLElement>(null)
  const focusPanel = useFocusOnOpen(panelRef, shown && !drawer)
  const context = React.useMemo(
    () => ({
      open: shown,
      setOpen,
      toggleRef,
      panelId: drawer && !shown ? undefined : panelId,
      show: () => {
        if (!drawer) focusPanel()
        setOpen(true)
      },
      close: () => {
        setOpen(false)
        toggleRef.current?.focus()
      },
    }),
    [shown, setOpen, drawer, panelId, focusPanel],
  )
  return (
    <SidePanelContext.Provider value={context}>
      <div
        data-slot="side-panel-layout"
        data-presentation={drawer ? "drawer" : "inline"}
        className={cn("flex min-h-0 min-w-0 flex-1", className)}
        {...props}
      >
        <InlineSplit
          open={shown && !drawer}
          size={shownSize}
          minSize={minSize}
          main={children}
          panel={drawer ? undefined : panel}
          panelId={drawer ? undefined : panelId}
          panelRef={panelRef}
          onResize={resize}
          onCommit={onSizeCommit}
          onEscape={context.close}
        />
        {drawer && (
          <Drawer side="right" open={shown} onOpenChange={setOpen}>
            <DrawerContent
              id={panelId}
              aria-label="Painel lateral"
              render={<div data-slot="side-panel" />}
              finalFocus={() => toggleRef.current}
              className="gap-0 bg-sidebar p-0 text-sm data-[side=right]:w-[min(85vw,420px)]"
            >
              {panel}
            </DrawerContent>
          </Drawer>
        )}
      </div>
    </SidePanelContext.Provider>
  )
}

type SidePanelItem = {
  value: string
  label: string
  icon?: Icon
  content: React.ReactNode
}

type SidePanelProps = {
  items?: SidePanelItem[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** O título do painel vazio. */
  title?: string
  emptyLabel?: string
  className?: string
}

const NO_ITEMS: SidePanelItem[] = []

const HEAD =
  "flex h-12 shrink-0 items-center gap-0.5 border-b pr-[11.5px] pl-2.5"

function CloseAction() {
  const { close } = useSidePanel()
  return (
    <IconAction
      label="Fechar painel"
      icon={IconX}
      side="bottom"
      className="ml-auto"
      onClick={close}
    />
  )
}

/* As abas do que está aberto no painel; sem itens, um vazio tracejado. */
function SidePanel({
  items = NO_ITEMS,
  value,
  defaultValue,
  onValueChange,
  title = "Painel lateral",
  emptyLabel = "Nada aberto aqui",
  className,
}: SidePanelProps) {
  if (items.length === 0)
    return (
      <div className={cn("flex h-full min-h-0 flex-col", className)}>
        <div className={HEAD}>
          <span className="truncate pl-1.5 font-medium">{title}</span>
          <CloseAction />
        </div>
        <div className="m-4 grid flex-1 place-items-center rounded-xl border border-dashed text-center text-muted-foreground">
          {emptyLabel}
        </div>
      </div>
    )
  return (
    <Tabs
      value={value}
      defaultValue={
        value === undefined ? (defaultValue ?? items[0]?.value) : undefined
      }
      onValueChange={(next) => onValueChange?.(String(next))}
      className={cn("h-full min-h-0 gap-0", className)}
    >
      <div className={HEAD}>
        <TabsList
          aria-label="Aberto no painel"
          className="h-auto min-w-0 gap-0.5 bg-transparent p-0"
        >
          {() =>
            items.map(({ value: tab, label, icon: Glyph }) => (
              <TabsTab
                key={tab}
                value={tab}
                className="h-7 flex-none rounded-lg border-0 px-2 py-0 hover:bg-accent data-selected:bg-state-active"
              >
                {Glyph && <Glyph aria-hidden="true" className="size-3.5" />}
                {label}
              </TabsTab>
            ))
          }
        </TabsList>
        <CloseAction />
      </div>
      {items.map((item) => (
        <TabsPanel
          key={item.value}
          value={item.value}
          className="grid min-h-0 flex-1 content-start gap-3 overflow-y-auto rounded-none p-4 [scrollbar-width:thin]"
        >
          {item.content}
        </TabsPanel>
      ))}
    </Tabs>
  )
}

type SidePanelToggleProps = Omit<
  IconActionProps,
  "label" | "icon" | "pressed" | "onPressedChange"
> & { label?: string }

/* O botão do topo da conversa: abre e fecha, e recebe o foco quando o painel fecha. */
function SidePanelToggle({
  label = "Painel lateral",
  ref,
  ...props
}: SidePanelToggleProps) {
  const { open, setOpen, toggleRef, panelId } = useSidePanel()
  const mergedRef = useMergedRef(toggleRef, ref)
  return (
    <IconAction
      ref={mergedRef}
      label={label}
      icon={IconLayoutSidebarRight}
      side="bottom"
      pressed={open}
      aria-controls={panelId}
      onPressedChange={setOpen}
      {...props}
    />
  )
}

export type {
  SidePanelItem,
  SidePanelLayoutProps,
  SidePanelPresentation,
  SidePanelProps,
  SidePanelToggleProps,
}
export {
  SidePanel,
  SidePanelLayout,
  SidePanelToggle,
  useOptionalSidePanel,
  useSidePanel,
}
