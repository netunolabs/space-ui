"use client"

import {
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconHelpCircle,
  IconHelpCircleFilled,
} from "@tabler/icons-react"
import { CollapsibleTrigger } from "@ui-sdk/react/collapsible"
import type * as React from "react"

import { Button } from "@/components/ui/button"

import { ShineText, Spinner } from "./activity-motion"
import { AgentAvatar, type AgentHue } from "./agent-avatar"
import { formatCount } from "./chat-format"
import { IconAction } from "./icon-action"

type ActiveAgent = {
  id: string
  name: string
  hue?: AgentHue
  /** O que faz agora, em minúscula: "conferindo a reserva de dezembro". */
  activity: string
}

type AgentQuestion = {
  id: string
  /** O `id` do agente que pergunta. */
  agentId: string
  text: string
}

function regionLabel(agents: number, questions: number) {
  const working = `${formatCount(agents, "agente trabalhando", "agentes trabalhando")}`
  if (!questions) return working
  if (questions === 1) return `${working}, 1 precisa de você`
  return `${working}, ${formatCount(questions, "pergunta", "perguntas")} para você`
}

type AvatarsProps = { agents: ActiveAgent[]; asking?: string }

function AgentStack({ agents, asking }: AvatarsProps) {
  return (
    <span aria-hidden="true" className="flex shrink-0 items-center">
      {agents.slice(0, 3).map((agent) => (
        <span
          key={agent.id}
          className="relative block rounded-full ring-2 ring-surface-raised not-first:-ml-1"
        >
          <AgentAvatar hue={agent.hue} size={14} className="block" />
          {agent.id === asking && (
            <IconHelpCircleFilled className="absolute -right-1.5 -bottom-[5px] z-1 size-3 rounded-full bg-surface-raised text-status-warning" />
          )}
        </span>
      ))}
    </span>
  )
}

type HeaderProps = {
  agents: ActiveAgent[]
  first?: AgentQuestion
  triggerRef: React.RefObject<HTMLButtonElement | null>
}

function Header({ agents, first, triggerRef }: HeaderProps) {
  const asking = agents.find((agent) => agent.id === first?.agentId)
  return (
    <CollapsibleTrigger
      ref={triggerRef}
      render={(part) => <button {...part} data-slot="active-agents-trigger" />}
      className="group/aa flex min-h-9 w-full min-w-0 items-center gap-2 py-1 pr-1.5 pl-3 text-left text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
    >
      <AgentStack agents={agents} asking={asking?.id} />
      {asking && first ? (
        <span className="min-w-0 truncate text-foreground">
          {asking.name}:{" "}
          <span className="text-muted-foreground">{first.text}</span>
        </span>
      ) : (
        <ShineText className="min-w-0 truncate">Agentes trabalhando</ShineText>
      )}
      <span
        aria-hidden="true"
        className="h-4 min-w-4 shrink-0 rounded-full bg-surface-recessed px-1 text-center text-[11px] leading-4 text-faint-foreground tabular-nums"
      >
        {agents.length}
      </span>
      <span
        aria-hidden="true"
        className="ml-auto grid size-6 shrink-0 place-items-center rounded-md text-icon group-hover/aa:bg-accent group-hover/aa:text-foreground"
      >
        <IconChevronDown
          stroke={1.75}
          className="size-3.5 transition-[rotate] duration-150 group-data-open/aa:rotate-180 reduced-motion:transition-none"
        />
      </span>
    </CollapsibleTrigger>
  )
}

type ListProps = {
  agents: ActiveAgent[]
  questions: AgentQuestion[]
  rows: React.RefObject<Map<string, HTMLButtonElement>>
  onOpenQuestion: (id: string) => void
}

function AgentList({ agents, questions, rows, onOpenQuestion }: ListProps) {
  return (
    <ul className="grid max-h-40 gap-0.5 overflow-auto py-1.5 pr-1.5 pl-3">
      {agents.map((agent) => {
        const ask = questions.find((item) => item.agentId === agent.id)
        if (!ask)
          return (
            <li
              key={agent.id}
              className="flex min-h-7 min-w-0 items-center gap-2 text-[13px] text-muted-foreground"
            >
              <Spinner className="size-3.5 text-faint-foreground" />
              <span className="shrink-0 text-foreground">{agent.name}</span>{" "}
              <span className="min-w-0 truncate">{agent.activity}</span>
            </li>
          )
        return (
          <li key={agent.id} className="min-w-0">
            <button
              type="button"
              ref={(node) => {
                if (node) rows.current.set(agent.id, node)
                else rows.current.delete(agent.id)
              }}
              onClick={() => onOpenQuestion(ask.id)}
              className="group/row -ml-1.5 flex min-h-7 w-[calc(100%+6px)] min-w-0 items-center gap-2 rounded-lg px-1.5 text-left text-[13px] text-muted-foreground outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
            >
              <IconHelpCircle
                aria-hidden="true"
                stroke={1.75}
                className="size-3.5 shrink-0 text-status-warning-text"
              />
              <span className="shrink-0 text-foreground underline-offset-3 group-hover/row:underline">
                {agent.name}
              </span>{" "}
              <span className="min-w-0 truncate">{ask.text}</span>{" "}
              <span className="ml-auto shrink-0 text-xs text-status-warning-text">
                Responder
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

type QuestionViewProps = {
  question: AgentQuestion
  agent?: ActiveAgent
  index: number
  total: number
  backRef: React.RefObject<HTMLButtonElement | null>
  formRef: React.RefObject<HTMLDivElement | null>
  onBack: () => void
  onStep: (dir: 1 | -1) => void
  children?: React.ReactNode
}

function QuestionView({
  question,
  agent,
  index,
  total,
  backRef,
  formRef,
  onBack,
  onStep,
  children,
}: QuestionViewProps) {
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: o Esc sobe de qualquer controle de dentro da pergunta
    <div
      data-slot="active-agents-question"
      className="px-3 pt-1 pb-3"
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.defaultPrevented) return
        event.preventDefault()
        onBack()
      }}
    >
      <div className="-mx-1.5 flex h-8 items-center gap-1">
        <Button
          ref={backRef}
          size="compact"
          variant="quiet"
          className="gap-1 px-1.5 font-normal has-[>svg]:px-1.5"
          onClick={onBack}
        >
          <IconChevronLeft aria-hidden="true" stroke={1.75} />
          Agentes trabalhando
        </Button>
        {total > 1 && (
          <div className="ml-auto flex items-center gap-0.5 text-xs text-muted-foreground tabular-nums">
            <IconAction
              size="xs"
              label="Pergunta anterior"
              icon={IconChevronLeft}
              disabled={index === 0}
              focusableWhenDisabled
              onClick={() => onStep(-1)}
            />
            <span aria-live="polite">
              {index + 1} de {total}
            </span>
            <IconAction
              size="xs"
              label="Próxima pergunta"
              icon={IconChevronRight}
              disabled={index === total - 1}
              focusableWhenDisabled
              onClick={() => onStep(1)}
            />
          </div>
        )}
      </div>
      <fieldset className="min-w-0 border-0 p-0">
        <legend className="mt-1 flex items-start gap-2 text-[13px] leading-[18px] text-foreground">
          <AgentAvatar hue={agent?.hue} size={14} className="mt-0.5" />
          <span>
            {agent?.name ?? "Agente"}: {question.text}
          </span>
        </legend>
        <div ref={formRef} className="min-w-0">
          {children}
        </div>
      </fieldset>
    </div>
  )
}

export type { ActiveAgent, AgentQuestion }
export { AgentList, AgentStack, Header, QuestionView, regionLabel }
