"use client"

import { type Icon, IconAlertCircle } from "@tabler/icons-react"
import {
  createTriggerMenuController,
  type TextEditorAdapter,
  type TriggerDefinition,
  TriggerMenu,
  TriggerMenuContent,
  TriggerMenuEmpty,
  type TriggerMenuEmptyState,
  TriggerMenuGroup,
  TriggerMenuGroupLabel,
  TriggerMenuInput,
  TriggerMenuItem,
  TriggerMenuItemIcon,
  TriggerMenuList,
  type TriggerMenuSelectDetails,
  TriggerMenuStatus,
  type TriggerMenuStatusState,
} from "@ui-sdk/react/trigger-menu"
import { cn } from "cn"
import * as React from "react"

import { Spinner } from "./activity-motion"
import { AgentAvatar, type AgentHue } from "./agent-avatar"
import { useAnnouncer } from "./announcer"
import { formatCount } from "./chat-format"
import { textLink } from "./chat-prose"
import { IconBox } from "./icon-box"
import { PersonAvatar } from "./person-avatar"
import { StatusDot, type StatusTone } from "./status-dot"

type MentionItem = {
  value: string
  /** O nome mostrado, buscado e inserido depois do gatilho. */
  label: string
  /** Ao lado do nome, apagado: "ativa · R$ 1.200/dia", "qui, 3 dez". */
  context?: string
  /** O tipo no título da linha: "Campanha" vira "Campanha: Natal 2026". */
  kind?: string
  icon?: Icon
  /** O ponto no canto do ícone, como o estado de uma campanha. */
  status?: StatusTone
  /** A miniatura de um post ou criativo, no lugar do ícone. */
  image?: string
  avatar?: "agent" | "person"
  hue?: AgentHue
  keywords?: string[]
  disabled?: boolean
}

type MentionGroup = { id: string; label: string; items: MentionItem[] }

type MentionSearchStatus = "idle" | "loading" | "error"

type MentionMenuProps = {
  /** O resultado da busca de quem chama para o texto depois do @. */
  groups?: MentionGroup[]
  /** Os comandos do /, filtrados aqui pelo que se digita. */
  commands?: MentionItem[]
  status?: MentionSearchStatus
  /** O que aparece com o @ sozinho, antes de digitar. */
  hint?: string
  onQueryChange?: (query: string, details: { trigger: string }) => void
  /** A menção entra no campo como texto; a pílula (`MentionPill`) é da mensagem enviada, que um textarea não desenha. */
  onSelect?: (item: MentionItem, details: TriggerMenuSelectDetails) => void
  onRetry?: () => void
  /** Liga o menu a um campo próprio, como o editor do Composer (`textFieldAdapter`); sem ele, use `MentionMenuInput`. */
  editor?: TextEditorAdapter
  /** A caixa do composer: o menu abre acima dela, da mesma largura. */
  anchor?: Element | null
  className?: string
  children: React.ReactNode
}

const NO_ITEMS: MentionItem[] = []
const NO_GROUPS: MentionGroup[] = []
const RETRY = "__mention-menu-retry"

/* O ui-sdk sempre põe um espaço depois do nome; com um já no cursor, ficariam dois (vercel-labs/ui#2278). */
const spacedInsert =
  (
    field: () => Element | null | undefined,
  ): NonNullable<TriggerDefinition["insert"]> =>
  (item, { match }) => {
    const node = field()
    const next =
      node instanceof HTMLTextAreaElement || node instanceof HTMLInputElement
        ? node.value.charAt(match.end)
        : ""
    return `${match.trigger}${item.label}${/\s/.test(next) ? "" : " "}`
  }

/* Sem `commands`, a barra fica como texto: abrir mostraria só a dica das menções. */
function useTriggers(editor: TextEditorAdapter | undefined, slash: boolean) {
  return React.useMemo(() => {
    const insert = editor?.tokens
      ? undefined
      : spacedInsert(() => editor?.element ?? document.activeElement)
    const mention = { char: "@", filter: false as const, spaces: 2, insert }
    if (!slash) return [mention]
    return [mention, { char: "/", boundary: "start" as const, insert }]
  }, [editor, slash])
}

const stateClass =
  "flex items-center gap-2 px-3 py-2.5 text-[0.8125rem] leading-[1.125rem] text-muted-foreground"

function Lead({ item }: { item: MentionItem }) {
  if (item.image)
    return (
      <img
        src={item.image}
        alt=""
        className="-mx-1 size-6 max-w-none rounded-sm object-cover"
      />
    )
  if (item.avatar === "agent")
    return <AgentAvatar hue={item.hue} size={14} className="mx-px" />
  if (item.avatar === "person")
    return <PersonAvatar name={item.label} hue={item.hue} size={16} />
  if (!item.icon) return null
  return (
    <span className="relative inline-grid size-4 place-items-center">
      <IconBox icon={item.icon} />
      {item.status && (
        <StatusDot
          tone={item.status}
          className="absolute -right-px bottom-0 size-1.5 ring-[1.5px] ring-popover"
        />
      )}
    </span>
  )
}

function MentionRow({ item, prefix }: { item: MentionItem; prefix: string }) {
  return (
    <TriggerMenuItem
      value={item.value}
      label={item.label}
      keywords={item.keywords}
      disabled={item.disabled}
      title={item.kind ? `${item.kind}: ${item.label}` : undefined}
      className="group/mention flex h-8 cursor-default items-center gap-2 rounded-lg px-2 text-sm outline-none select-none data-disabled:opacity-50 data-highlighted:bg-state-active"
    >
      <TriggerMenuItemIcon className="inline-grid w-4 shrink-0 place-items-center">
        <Lead item={item} />
      </TriggerMenuItemIcon>
      <span className="shrink-0 font-medium">
        {prefix}
        {item.label}
      </span>
      {/* O espaço separa o nome do contexto no texto da opção: sem ele, os dois spans se colam. */}{" "}
      {item.context && (
        <span className="min-w-0 flex-1 truncate text-xs font-normal text-faint-foreground group-data-highlighted/mention:text-muted-foreground">
          {item.context}
        </span>
      )}
    </TriggerMenuItem>
  )
}

function Group({
  label,
  items,
  prefix = "",
}: {
  label: string
  items: MentionItem[]
  prefix?: string
}) {
  if (items.length === 0) return null
  return (
    <TriggerMenuGroup>
      <TriggerMenuGroupLabel className="sticky -top-1 z-1 bg-popover px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">
        {label}
      </TriggerMenuGroupLabel>
      {items.map((item) => (
        <MentionRow key={item.value} item={item} prefix={prefix} />
      ))}
    </TriggerMenuGroup>
  )
}

type EmptyLineProps = {
  state: TriggerMenuEmptyState
  status: MentionSearchStatus
  hint: string
}

function ErrorText() {
  return (
    <>
      <IconBox icon={IconAlertCircle} tone="inherit" />
      Não deu para buscar.
    </>
  )
}

/* O "Tentar de novo" é uma opção da lista: o foco fica no campo, e Enter ou Tab o acionam. */
function RetryLine({ onRetry }: { onRetry: () => void }) {
  return (
    <TriggerMenuGroup
      className={cn(stateClass, "px-2 py-1.5 text-status-danger-text")}
    >
      <TriggerMenuGroupLabel className="flex items-center gap-2">
        <ErrorText />
      </TriggerMenuGroupLabel>
      <TriggerMenuItem
        value={RETRY}
        label="Tentar de novo"
        onSelect={(_, details) => {
          details.preventDefault()
          onRetry()
        }}
        className={cn(
          textLink,
          "ml-1 cursor-default font-medium data-highlighted:decoration-current",
        )}
      >
        Tentar de novo
      </TriggerMenuItem>
    </TriggerMenuGroup>
  )
}

function EmptyLine({ state, status, hint }: EmptyLineProps) {
  if (state.loading)
    return (
      <p className={stateClass}>
        <IconBox tone="inherit">
          <Spinner />
        </IconBox>
        Buscando…
      </p>
    )
  if (status === "error")
    return state.empty ? (
      <p className={cn(stateClass, "text-status-danger-text")}>
        <ErrorText />
      </p>
    ) : null
  if (!state.empty) return null
  return (
    <p className={stateClass}>
      {state.query ? `Nada encontrado para “${state.query}”` : hint}
    </p>
  )
}

/* O vazio já é uma região polite; com o erro, a lista só tem o retry e não é um resultado. */
function spoken(retryable: boolean) {
  return (state: TriggerMenuStatusState) => {
    if (state.status === "error")
      return retryable ? "Não deu para buscar. Enter tenta de novo." : ""
    return state.count > 0
      ? `${formatCount(state.count, "resultado", "resultados")}. Use as setas e Enter para escolher.`
      : ""
  }
}

function ListBody({
  trigger,
  commands,
  groups,
  status,
  onRetry,
}: {
  trigger: string | null
  commands: MentionItem[]
  groups: MentionGroup[]
  status: MentionSearchStatus
  onRetry?: () => void
}) {
  if (trigger === "/")
    return <Group label="Comandos" items={commands} prefix="/" />
  if (status === "error")
    return onRetry ? <RetryLine onRetry={onRetry} /> : null
  return groups.map((group) => (
    <Group key={group.id} label={group.label} items={group.items} />
  ))
}

/* O foco fica no campo, que segue textbox (o ARIA só aceita combobox num input): o destaque vai por
   aria-controls e aria-activedescendant, e Enter ou Tab inserem. */
function MentionMenu({
  groups = NO_GROUPS,
  commands = NO_ITEMS,
  status = "idle",
  hint = "Digite para buscar campanhas, posts, arquivos, agentes e pessoas",
  onQueryChange,
  onSelect,
  onRetry,
  editor,
  anchor,
  className,
  children,
}: MentionMenuProps) {
  const { announce, region } = useAnnouncer()
  const [controller] = React.useState(createTriggerMenuController)
  /* O `status` é da busca do @: os comandos do / são locais e não herdam o erro nem a espera. */
  const [trigger, setTrigger] = React.useState<string | null>(null)
  const search = trigger === "/" ? "idle" : status
  const triggers = useTriggers(editor, commands.length > 0)
  /* Escolher uma opção sempre fecha o menu: depois do retry, ele reabre na mesma busca. */
  const retry = onRetry
    ? () => {
        onRetry()
        queueMicrotask(() => controller.setOpen(true))
      }
    : undefined
  return (
    <TriggerMenu
      editor={editor}
      status={search}
      triggers={triggers}
      controller={controller}
      onOpenChange={(open, details) => {
        if (open) setTrigger(details.trigger)
      }}
      onQueryChange={(next, details) =>
        onQueryChange?.(next, { trigger: details.trigger })
      }
      /* Um texto inserido por código num campo não é lido: a região diz o que entrou. */
      onSelect={(value, details) => {
        const command = details.trigger === "/"
        const pool = command ? commands : groups.flatMap((group) => group.items)
        const item = pool.find((entry) => entry.value === value)
        if (!item) return
        announce(`Inserido: ${command ? "/" : ""}${item.label}`)
        onSelect?.(item, details)
      }}
    >
      {children}
      {region}
      <TriggerMenuContent
        side="top"
        align="start"
        sideOffset={8}
        alignOffset={anchor ? -1 : 0}
        anchor={anchor}
        className={cn(
          "z-20 overflow-hidden rounded-xl bg-popover text-popover-foreground shadow-popover outline-none transition-[opacity,translate] duration-150 ease-out data-ending-style:opacity-0 data-starting-style:translate-y-1 data-starting-style:opacity-0 reduced-motion:transition-none",
          anchor ? "w-[calc(var(--anchor-width)+2px)]" : "w-90",
          className,
        )}
      >
        <TriggerMenuStatus className="sr-only">
          {spoken(!!retry)}
        </TriggerMenuStatus>
        <TriggerMenuEmpty>
          {(state) => <EmptyLine state={state} status={search} hint={hint} />}
        </TriggerMenuEmpty>
        <TriggerMenuList
          aria-label="Sugestões"
          tabIndex={0}
          onMouseDown={(event) => event.preventDefault()}
          className="max-h-60 scroll-py-1 overflow-y-auto p-1 transition-opacity empty:hidden aria-busy:opacity-60 reduced-motion:transition-none"
        >
          {(state) => (
            <ListBody
              trigger={state.trigger}
              commands={commands}
              groups={groups}
              status={search}
              onRetry={retry}
            />
          )}
        </TriggerMenuList>
      </TriggerMenuContent>
    </TriggerMenu>
  )
}

const MentionMenuInput = TriggerMenuInput

export type { MentionGroup, MentionItem, MentionMenuProps, MentionSearchStatus }
export { MentionMenu, MentionMenuInput }
