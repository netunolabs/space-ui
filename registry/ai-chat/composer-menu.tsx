"use client"

import {
  type Icon,
  IconAt,
  IconClipboardList,
  IconFolder,
  IconListCheck,
  IconPaperclip,
  IconPhoto,
  IconPlus,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
} from "@/components/ui/menu"

import { useComposer } from "./composer"
import { keepEditorFocus, useChoiceFocus } from "./composer.hooks"
import { menuPanel, sheetItem } from "./composer.parts"
import {
  ReasonTip,
  type ReasonTipController,
  ReasonTipTrigger,
  useReasonTip,
} from "./composer-menu.reason-tip"

type ComposerMenuAction =
  | "file"
  | "media"
  | "brand"
  | "mention"
  | "briefing"
  | "plan"

type ActionInfo = { label: string; icon: Icon; group: "attach" | "insert" }

const catalog: Record<ComposerMenuAction, ActionInfo> = {
  file: { label: "Anexar arquivo", icon: IconPaperclip, group: "attach" },
  media: { label: "Foto ou vídeo", icon: IconPhoto, group: "attach" },
  brand: { label: "Do banco da marca", icon: IconFolder, group: "attach" },
  mention: {
    label: "Citar uma campanha ou post",
    icon: IconAt,
    group: "insert",
  },
  briefing: {
    label: "Começar um briefing",
    icon: IconClipboardList,
    group: "insert",
  },
  plan: { label: "Pedir um plano antes", icon: IconListCheck, group: "insert" },
}

const allActions = Object.keys(catalog) as ComposerMenuAction[]

/* O que cada ação põe no editor quando o menu está dentro de um Composer. */
const snippets: Partial<
  Record<ComposerMenuAction, [string, "caret" | "start"]>
> = {
  mention: ["@", "caret"],
  briefing: ["/briefing ", "start"],
  plan: ["/plano ", "start"],
}

type ComposerMenuProps = {
  /** Quais ações aparecem, na ordem do catálogo. */
  actions?: ComposerMenuAction[]
  /** O motivo de cada ação indisponível ("Limite de 10 anexos por mensagem"). */
  disabledReasons?: Partial<Record<ComposerMenuAction, string>>
  onSelect?: (action: ComposerMenuAction) => void
  /** Os arquivos escolhidos no seletor do sistema. Dentro de um Composer, vão para o `onFiles` dele. */
  onFiles?: (files: File[]) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** No celular vira uma folha que sobe de baixo. */
  presentation?: React.ComponentProps<typeof Menu>["presentation"]
  touch?: boolean
  className?: string
}

const item = cn(
  "h-8 gap-2 rounded-lg py-0 font-medium data-disabled:pointer-events-auto data-disabled:hover:bg-transparent data-disabled:data-highlighted:bg-transparent [&_svg:not([class*='text-'])]:text-icon",
  sheetItem,
)

type ActionItemProps = {
  action: ComposerMenuAction
  reason?: string
  tip: ReasonTipController
}

function ActionItem({ action, reason, tip }: ActionItemProps) {
  const { label, icon: Glyph } = catalog[action]
  const entry = (
    <MenuItem value={action} disabled={Boolean(reason)} className={item}>
      <Glyph aria-hidden="true" stroke={1.75} />
      {label}
      {reason && <span className="sr-only">. {reason}</span>}
    </MenuItem>
  )
  if (!reason) return entry
  return <ReasonTipTrigger tip={tip} reason={reason} render={entry} />
}

type ActionListProps = {
  actions: ComposerMenuAction[]
  disabledReasons?: ComposerMenuProps["disabledReasons"]
  tip: ReasonTipController
}

function ActionList({ actions, disabledReasons, tip }: ActionListProps) {
  const shown = allActions.filter((action) => actions.includes(action))
  const groups = (["attach", "insert"] as const)
    .map((group) => shown.filter((action) => catalog[action].group === group))
    .filter((group) => group.length > 0)
  return groups.map((group, index) => (
    <React.Fragment key={group[0]}>
      {index > 0 && <MenuSeparator />}
      {group.map((action) => (
        <ActionItem
          key={action}
          action={action}
          reason={disabledReasons?.[action]}
          tip={tip}
        />
      ))}
    </React.Fragment>
  ))
}

/* Os seletores do sistema: abrem no mesmo clique do item, que é o gesto que o navegador exige. */
function useFilePickers(onFiles: (files: File[]) => void) {
  const file = React.useRef<HTMLInputElement>(null)
  const media = React.useRef<HTMLInputElement>(null)
  const pick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? [])
    event.target.value = ""
    if (files.length > 0) onFiles(files)
  }
  const inputs = (
    <>
      <input ref={file} type="file" multiple hidden onChange={pick} />
      <input
        ref={media}
        type="file"
        accept="image/*,video/*"
        multiple
        hidden
        onChange={pick}
      />
    </>
  )
  return {
    inputs,
    open: (kind: "file" | "media") =>
      (kind === "file" ? file : media).current?.click(),
  }
}

/* O "+" do composer: anexar e começar pedidos. Escolher devolve o foco ao editor; Esc, ao "+". */
function ComposerMenu({
  actions = allActions,
  disabledReasons,
  onSelect,
  onFiles,
  open,
  defaultOpen,
  onOpenChange,
  presentation,
  touch,
  className,
}: ComposerMenuProps) {
  const composer = useComposer()
  const tip = useReasonTip()
  const focus = useChoiceFocus(composer?.editor)
  const pickers = useFilePickers((files) =>
    onFiles ? onFiles(files) : composer?.addFiles(files),
  )
  const run = (action: ComposerMenuAction) => {
    if (action === "file" || action === "media") pickers.open(action)
    const snippet = snippets[action]
    if (snippet) composer?.insert(...snippet)
    onSelect?.(action)
  }
  return (
    <>
      <Menu
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={(next) => {
          if (next) focus.opened()
          onOpenChange?.(next)
        }}
        onAction={(value) => {
          focus.chosen()
          run(value as ComposerMenuAction)
        }}
        presentation={presentation}
      >
        <MenuTrigger
          render={
            <Button
              variant="quiet"
              size={touch ? "icon-lg" : "icon-sm"}
              data-slot="composer-menu"
            />
          }
          aria-label="Adicionar ao pedido"
          onMouseDown={keepEditorFocus}
          className={cn(
            "-ml-0.5 rounded-lg data-open:bg-state-active data-open:text-foreground",
            className,
          )}
        >
          <IconPlus
            aria-hidden="true"
            stroke={1.75}
            className={touch ? "size-5" : "size-4"}
          />
        </MenuTrigger>
        <MenuContent
          side="top"
          align="start"
          sideOffset={6}
          finalFocus={focus.finalFocus}
          grabber
          className={menuPanel}
        >
          <div
            aria-hidden="true"
            className="hidden px-3 pt-1 pb-2 text-base font-semibold in-data-[presentation=sheet]:block"
          >
            Adicionar
          </div>
          <ActionList
            actions={actions}
            disabledReasons={disabledReasons}
            tip={tip}
          />
        </MenuContent>
      </Menu>
      {disabledReasons && <ReasonTip tip={tip} />}
      {pickers.inputs}
    </>
  )
}

export type { ComposerMenuAction, ComposerMenuProps }
export { ComposerMenu }
