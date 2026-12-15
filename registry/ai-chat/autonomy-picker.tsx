"use client"

import {
  type Icon,
  IconAlertTriangle,
  IconListCheck,
  IconLock,
  IconMessageCircle,
  IconShieldCheck,
} from "@tabler/icons-react"
import { cn } from "cn"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuRadioGroup,
  MenuTrigger,
} from "@/components/ui/menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

import { formatCurrency } from "./chat-format"
import { useControllableState } from "./chat-hooks"
import {
  FooterChevron,
  FooterConfirm,
  FooterRadioItem,
  footerLabelClass,
  footerMenuClass,
  footerTriggerClass,
} from "./composer-footer.menu"

type AutonomyLevel = "ask" | "reply" | "solo"

const levels: Record<
  AutonomyLevel,
  { icon: Icon; short: string; title: string; description: string }
> = {
  ask: {
    icon: IconShieldCheck,
    short: "Pede aprovação",
    title: "Pede aprovação",
    description: "Pergunta antes de publicar, responder ou gastar",
  },
  reply: {
    icon: IconMessageCircle,
    short: "Responde sozinho",
    title: "Responde comentários sozinho",
    description: "Publicar e gastar continuam pedindo aprovação",
  },
  solo: {
    icon: IconAlertTriangle,
    short: "Age sozinho",
    title: "Age sozinho",
    description: "Publica e ajusta orçamento até o limite, sem perguntar",
  },
}

const order: AutonomyLevel[] = ["ask", "reply", "solo"]

type MenuPresentation = React.ComponentProps<typeof Menu>["presentation"]

type AutonomyPickerProps = {
  value?: AutonomyLevel
  defaultValue?: AutonomyLevel
  onValueChange?: (value: AutonomyLevel) => void
  /** Nome do agente, com artigo, na confirmação de agir sozinho: "a Mídia paga". */
  agentName?: string
  /** Teto diário de gasto sem perguntar, em reais. */
  dailyLimit?: number
  /** O modo planejamento trava o seletor em "Planejando". */
  planning?: boolean
  /** Com texto, o seletor fica desabilitado e o tooltip diz por quê. */
  disabledReason?: string
  confirmTitle?: string
  confirmDescription?: string
  confirmLabel?: string
  /** `auto` abre o menu como folha em tela pequena de toque. */
  presentation?: MenuPresentation
  className?: string
  /** Classes do menu (ou da folha), como a largura da folha num quadro de celular. */
  contentClassName?: string
}

function lower(text: string) {
  return text.charAt(0).toLocaleLowerCase("pt-BR") + text.slice(1)
}

function TriggerFace({
  icon: Glyph,
  label,
  end,
  warning,
}: {
  icon: Icon
  label: string
  end?: React.ReactNode
  warning?: boolean
}) {
  return (
    <>
      <Glyph aria-hidden="true" stroke={1.75} className="size-3.5" />
      <span className={footerLabelClass}>{label}</span>
      {end ?? (
        <FooterChevron className={warning ? "text-current" : undefined} />
      )}
    </>
  )
}

/* Travado ou sem permissão: continua focável para o tooltip dizer o motivo. */
function LockedTrigger({
  label,
  reason,
  planning,
  className,
  children,
}: {
  label: string
  reason: string
  planning?: boolean
  className?: string
  children: React.ReactNode
}) {
  return (
    <Tooltip type="description">
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="xs"
            disabled
            hoverableWhenDisabled
            aria-label={label}
            data-slot="autonomy-picker"
            data-locked={planning || undefined}
            className={cn(
              footerTriggerClass,
              "hover:text-muted-foreground",
              planning && "data-disabled:opacity-100",
              className,
            )}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent side="top" align="end" className="px-2 py-1 font-medium">
        {reason}
      </TooltipContent>
    </Tooltip>
  )
}

/* O texto padrão não tem gênero; quem quer a concordância com o agente passa o próprio texto. */
function confirmCopy(agentName?: string, dailyLimit?: number) {
  const limit =
    dailyLimit === undefined
      ? "até o limite"
      : `até ${formatCurrency(dailyLimit)} por dia`
  return {
    title: `Deixar ${agentName ?? "o agente"} agir sem perguntar?`,
    description: `Vai publicar e ajustar o orçamento ${limit} sem perguntar. Cada ação deixa um recibo na conversa, com desfazer.`,
  }
}

function AutonomyMenu({
  current,
  presentation,
  className,
  contentClassName,
  onPick,
}: {
  current: AutonomyLevel
  presentation?: MenuPresentation
  className?: string
  contentClassName?: string
  onPick: (level: AutonomyLevel) => void
}) {
  const level = levels[current]
  return (
    <Menu presentation={presentation}>
      <MenuTrigger
        render={
          <Button
            variant="ghost"
            size="xs"
            aria-label={`Autonomia: ${lower(level.short)}`}
            data-slot="autonomy-picker"
            data-level={current}
            className={cn(
              footerTriggerClass,
              current === "solo" &&
                "text-status-warning-text hover:text-status-warning-text aria-expanded:text-status-warning-text",
              className,
            )}
          />
        }
      >
        <TriggerFace
          icon={level.icon}
          label={level.short}
          warning={current === "solo"}
        />
      </MenuTrigger>
      <MenuContent
        side="top"
        align="end"
        grabber
        className={cn("w-72", footerMenuClass, contentClassName)}
      >
        <MenuGroup>
          <MenuGroupLabel className="px-2 pt-1.5 pb-1 leading-4">
            O que o agente pode fazer sozinho
          </MenuGroupLabel>
          <MenuRadioGroup
            value={current}
            onValueChange={(next) => onPick(next)}
          >
            {order.map((key) => (
              <FooterRadioItem
                key={key}
                value={key}
                label={levels[key].title}
                className="min-h-11"
              >
                <span className="block leading-5">{levels[key].title}</span>
                <span className="block text-xs leading-4 font-normal text-muted-foreground">
                  {levels[key].description}
                </span>
              </FooterRadioItem>
            ))}
          </MenuRadioGroup>
        </MenuGroup>
      </MenuContent>
    </Menu>
  )
}

function AutonomyPicker({
  value,
  defaultValue = "ask",
  onValueChange,
  agentName,
  dailyLimit,
  planning,
  disabledReason,
  confirmTitle,
  confirmDescription,
  confirmLabel = "Deixar agir sem perguntar",
  presentation = "auto",
  className,
  contentClassName,
}: AutonomyPickerProps) {
  const [current, commit] = useControllableState({
    value,
    defaultValue,
    onChange: onValueChange,
  })
  const [confirming, setConfirming] = React.useState(false)
  const level = levels[current]
  const copy = confirmCopy(agentName, dailyLimit)

  if (planning)
    return (
      <LockedTrigger
        planning
        label="Autonomia travada: planejando"
        reason="Saia do modo planejamento para mudar"
        className={className}
      >
        <TriggerFace
          icon={IconListCheck}
          label="Planejando"
          end={
            <IconLock
              aria-hidden="true"
              stroke={1.75}
              className="size-3 text-faint-foreground"
            />
          }
        />
      </LockedTrigger>
    )
  if (disabledReason)
    return (
      <LockedTrigger
        label={`Autonomia: ${lower(level.short)}`}
        reason={disabledReason}
        className={className}
      >
        <TriggerFace icon={level.icon} label={level.short} />
      </LockedTrigger>
    )

  return (
    <>
      <AutonomyMenu
        current={current}
        presentation={presentation}
        className={className}
        contentClassName={contentClassName}
        onPick={(picked) => {
          if (picked === "solo" && current !== "solo") setConfirming(true)
          else commit(picked)
        }}
      />
      <FooterConfirm
        open={confirming}
        onOpenChange={setConfirming}
        title={confirmTitle ?? copy.title}
        description={confirmDescription ?? copy.description}
        confirmLabel={confirmLabel}
        onConfirm={() => commit("solo")}
      />
    </>
  )
}

export type { AutonomyLevel, AutonomyPickerProps }
export { AutonomyPicker }
