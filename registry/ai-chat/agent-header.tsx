"use client"

import {
  type Icon,
  IconDotsVertical,
  IconHistory,
  IconInfoCircle,
  IconLayoutSidebarRight,
  IconMessagePlus,
  IconPencil,
  IconStar,
  IconStarFilled,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu"

import {
  AgentAbout,
  type AgentProfile,
  type AgentStatus,
} from "./agent-header.about"
import { ConversationTitle } from "./agent-header.title"
import { useControllableState, useMergedRef } from "./chat-hooks"
import { useChatScreenLayout } from "./chat-screen"
import { IconAction } from "./icon-action"
import { SidePanelToggle, useOptionalSidePanel } from "./side-panel"

const FOLD_BELOW = 480

/* Os botões do topo entram no ⋯ abaixo de 480px do próprio topo ou com a `ChatScreen` no celular. */
function useFolded(ref: React.RefObject<HTMLElement | null>, forced?: boolean) {
  const { mobile } = useChatScreenLayout()
  const [measured, setMeasured] = React.useState(false)
  React.useLayoutEffect(() => {
    const header = ref.current
    if (!header || forced !== undefined) return
    const measure = () => setMeasured(header.offsetWidth < FOLD_BELOW)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(header)
    return () => observer.disconnect()
  }, [ref, forced])
  return forced ?? (mobile || measured)
}

type HeaderAction = {
  key: string
  label: string
  icon: Icon
  iconClassName?: string
  strokeWidth?: number
  /** Com valor, o botão alterna e anuncia `aria-pressed`. */
  pressed?: boolean
  onPress: () => void
  /** Ligado a um `SidePanelLayout`: o botão é o `SidePanelToggle`, e `notify` só avisa a troca. */
  linked?: { notify?: (open: boolean) => void }
}

type MoreMenuProps = {
  folded: boolean
  actions: HeaderAction[]
  onAbout: () => void
  onRename?: () => void
  /** Dobrado, o ⋯ recebe o foco que voltaria ao botão do painel. */
  triggerRef?: React.Ref<HTMLButtonElement>
  children?: React.ReactNode
}

/* O primeiro span do item é o indicador do kit: o check vai para a direita e o ícone fica alinhado. */
const toggleItemClass =
  "pr-8 pl-2 [&>span:first-child]:right-2 [&>span:first-child]:left-auto"

/* "Sobre" e "Renomear" esperam o menu fechar: senão a volta do foco ao ⋯ fecha o popover. */
function MoreMenu({
  folded,
  actions,
  onAbout,
  onRename,
  triggerRef,
  children,
}: MoreMenuProps) {
  const afterClose = React.useRef<(() => void) | undefined>(undefined)
  const item = (key: string, label: string, Glyph: Icon, run: () => void) => (
    <MenuItem key={key} onSelect={run}>
      <MenuItemIcon>
        <Glyph stroke={1.75} />
      </MenuItemIcon>
      {label}
    </MenuItem>
  )
  const action = ({
    key,
    label,
    icon: Glyph,
    pressed,
    onPress,
  }: HeaderAction) =>
    pressed === undefined ? (
      item(key, label, Glyph, onPress)
    ) : (
      <MenuCheckboxItem
        key={key}
        value={key}
        checked={pressed}
        onCheckedChange={onPress}
        closeOnSelect
        className={toggleItemClass}
      >
        <MenuItemIcon>
          <Glyph stroke={1.75} />
        </MenuItemIcon>
        {label}
      </MenuCheckboxItem>
    )
  return (
    <Menu
      onOpenChangeComplete={(open) => {
        if (open) return
        afterClose.current?.()
        afterClose.current = undefined
      }}
    >
      <MenuTrigger
        render={
          <IconAction
            ref={triggerRef}
            label="Mais opções"
            icon={IconDotsVertical}
            side="bottom"
            iconClassName="size-3.5"
            strokeWidth={1.25}
            className="aria-expanded:bg-accent aria-expanded:text-foreground"
          />
        }
      />
      <MenuContent align="end" className="w-58">
        {folded && actions.map(action)}
        {folded && actions.length > 0 && <MenuSeparator />}
        {item("about", "Sobre este agente", IconInfoCircle, () => {
          afterClose.current = onAbout
        })}
        {onRename &&
          item("rename", "Renomear conversa", IconPencil, () => {
            afterClose.current = onRename
          })}
        {children}
      </MenuContent>
    </Menu>
  )
}

type SidePanelState = ReturnType<typeof useOptionalSidePanel>

type PanelHandlers = {
  panelOpen: boolean
  onPanelOpenChange?: (open: boolean) => void
  /** O `SidePanelLayout` em volta: manda no estado e liga o botão ao painel. */
  layout: SidePanelState
}

function panelAction({
  panelOpen,
  onPanelOpenChange,
  layout,
}: PanelHandlers): HeaderAction | null {
  if (!layout && !onPanelOpenChange) return null
  const shown = layout ? layout.open : panelOpen
  return {
    key: "panel",
    label: "Painel lateral",
    icon: IconLayoutSidebarRight,
    pressed: shown,
    linked: layout ? { notify: onPanelOpenChange } : undefined,
    onPress: () => {
      layout?.setOpen(!shown)
      onPanelOpenChange?.(!shown)
    },
  }
}

type ActionHandlers = PanelHandlers & {
  onNewConversation?: () => void
  /** Sem efeito quando o histórico vem pelo slot `history`. */
  onOpenHistory?: () => void
  favorite?: boolean
  defaultFavorite?: boolean
  onFavoriteChange?: (favorite: boolean) => void
}

function useHeaderActions(handlers: ActionHandlers) {
  const { onNewConversation, onOpenHistory } = handlers
  const [starred, setStarred] = useControllableState({
    value: handlers.favorite,
    defaultValue: handlers.defaultFavorite ?? false,
    onChange: handlers.onFavoriteChange,
  })
  const starrable = [
    handlers.favorite,
    handlers.defaultFavorite,
    handlers.onFavoriteChange,
  ].some((value) => value !== undefined)
  const actions: HeaderAction[] = []
  if (onNewConversation)
    actions.push({
      key: "new",
      label: "Nova conversa",
      icon: IconMessagePlus,
      onPress: onNewConversation,
    })
  if (onOpenHistory)
    actions.push({
      key: "history",
      label: "Conversas anteriores",
      icon: IconHistory,
      onPress: onOpenHistory,
    })
  const panel = panelAction(handlers)
  if (panel) actions.push(panel)
  if (starrable)
    actions.push({
      key: "favorite",
      label: "Favoritar",
      icon: starred ? IconStarFilled : IconStar,
      iconClassName: "size-3.5",
      strokeWidth: 2,
      pressed: starred,
      onPress: () => setStarred(!starred),
    })
  return actions
}

type HeaderActionsProps = {
  folded: boolean
  actions: HeaderAction[]
  history?: React.ReactNode
  children: React.ReactNode
}

/* O histórico do slot fica no lugar do botão, logo depois de "Nova conversa"; dobrado, fica ao lado do ⋯, porque um popover não entra no menu. */
function HeaderActions({
  folded,
  actions,
  history,
  children,
}: HeaderActionsProps) {
  const lead = actions[0]?.key === "new" ? 1 : 0
  const button = ({
    key,
    onPress,
    pressed,
    linked,
    ...action
  }: HeaderAction) =>
    linked ? (
      <SidePanelToggle
        key={key}
        side="bottom"
        className="aria-pressed:bg-accent"
        onClick={() => linked.notify?.(!pressed)}
      />
    ) : (
      <IconAction
        key={key}
        {...action}
        side="bottom"
        className="aria-pressed:bg-accent"
        pressed={pressed}
        onPressedChange={pressed === undefined ? undefined : onPress}
        onClick={pressed === undefined ? onPress : undefined}
      />
    )
  return (
    <div className="ml-auto flex shrink-0 items-center">
      {!folded && actions.slice(0, lead).map(button)}
      {history}
      {!folded && actions.slice(lead).map(button)}
      {children}
    </div>
  )
}

type AgentHeaderProps = Omit<React.ComponentProps<"header">, "title"> & {
  agent: AgentProfile
  status?: AgentStatus
  /** O título da conversa. Renomeia com `onTitleChange` ou `defaultTitle`. */
  title?: string
  defaultTitle?: string
  onTitleChange?: (title: string) => void
  aboutOpen?: boolean
  defaultAboutOpen?: boolean
  onAboutOpenChange?: (open: boolean) => void
  /** Com um dos três, aparece a estrela. */
  favorite?: boolean
  defaultFavorite?: boolean
  onFavoriteChange?: (favorite: boolean) => void
  onNewConversation?: () => void
  onOpenHistory?: () => void
  /** O histórico (`ConversationHistory`), com o próprio botão, no lugar do botão de `onOpenHistory`. */
  history?: React.ReactNode
  /** Com `onPanelOpenChange`, ou dentro de um `SidePanelLayout`, aparece o botão do painel lateral. */
  panelOpen?: boolean
  onPanelOpenChange?: (open: boolean) => void
  onOpenSettings?: () => void
  /** Antes do agente, como o botão que abre a sidebar no celular. */
  leading?: React.ReactNode
  /** Itens a mais no menu ⋯ (`MenuItem` do kit). */
  menu?: React.ReactNode
  /** Força as ações dentro do menu ⋯; sem ele, a largura do topo decide. */
  folded?: boolean
}

function AgentHeader({
  agent,
  status = "idle",
  title: titleProp,
  defaultTitle,
  onTitleChange,
  aboutOpen: aboutOpenProp,
  defaultAboutOpen = false,
  onAboutOpenChange,
  favorite,
  defaultFavorite,
  onFavoriteChange,
  onNewConversation,
  onOpenHistory,
  history,
  panelOpen = false,
  onPanelOpenChange,
  onOpenSettings,
  leading,
  menu,
  folded: foldedProp,
  className,
  ref,
  ...props
}: AgentHeaderProps) {
  const headerRef = React.useRef<HTMLElement>(null)
  const mergedRef = useMergedRef(headerRef, ref)
  const folded = useFolded(headerRef, foldedProp)
  const [title, setTitle] = useControllableState({
    value: titleProp,
    defaultValue: defaultTitle ?? "",
    onChange: onTitleChange,
  })
  const [aboutOpen, setAboutOpen] = useControllableState({
    value: aboutOpenProp,
    defaultValue: defaultAboutOpen,
    onChange: onAboutOpenChange,
  })
  const [renaming, setRenaming] = React.useState(false)
  const renamable = titleProp === undefined || onTitleChange !== undefined
  const layout = useOptionalSidePanel()
  const actions = useHeaderActions({
    onNewConversation,
    onOpenHistory: history ? undefined : onOpenHistory,
    panelOpen,
    onPanelOpenChange,
    layout,
    favorite,
    defaultFavorite,
    onFavoriteChange,
  })
  return (
    <header
      ref={mergedRef}
      data-slot="agent-header"
      data-folded={folded || undefined}
      className={cn(
        "@container flex h-12 min-w-0 shrink-0 items-center gap-2 border-b bg-background pr-[11.5px] pl-4 text-sm",
        leading !== undefined && "gap-1.5 pl-2.5",
        className,
      )}
      {...props}
    >
      {leading}
      <AgentAbout
        agent={agent}
        status={status}
        open={aboutOpen}
        onOpenChange={setAboutOpen}
        onOpenSettings={onOpenSettings}
      />
      {title && (
        <ConversationTitle
          title={title}
          renamable={renamable}
          renaming={renaming && renamable}
          onRenamingChange={setRenaming}
          onTitleChange={setTitle}
        />
      )}
      <HeaderActions folded={folded} actions={actions} history={history}>
        <MoreMenu
          folded={folded}
          actions={actions}
          onAbout={() => setAboutOpen(true)}
          onRename={title && renamable ? () => setRenaming(true) : undefined}
          triggerRef={folded ? layout?.toggleRef : undefined}
        >
          {menu}
        </MoreMenu>
      </HeaderActions>
    </header>
  )
}

export type { AgentHeaderProps, AgentProfile, AgentStatus }
export { AgentHeader }
